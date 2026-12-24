import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { getInstance, registerComponent, type ExtendableDetail } from '@studiometa/js-toolkit';
import { captureDiagnostics, mount, resetDom, settle, waitFor } from '@studiometa/js-toolkit/test';
import { Transition } from '#private/Transition/Transition.js';
import { Dialog } from '#private/Dialog/Dialog.js';
import { Menu } from '#private/Menu/Menu.js';

registerComponent(Dialog);
registerComponent(Menu);

/** A promise plus the handle that settles it, so a test controls the timing. */
function deferred() {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

/** The `waitUntil()` of an extendable event, or `null` for any other event. */
function detailOf(event: Event): ExtendableDetail | null {
  const { detail } = event as CustomEvent<ExtendableDetail | null>;
  // `<dialog>` fires its own native `close` event once hidden, queued as a
  // task, so it lands after the choreography and shares the name. It carries
  // no detail: every listener on these names has to tell the two apart.
  return typeof detail?.waitUntil === 'function' ? detail : null;
}

/** Listeners to release after each test, since they outlive the dialog. */
const listeners: Array<() => void> = [];

/** Register an extension on one lifecycle event, for the rest of the test. */
function extend(target: EventTarget, event: 'open' | 'close', extension: unknown): void {
  function listener(dispatched: Event) {
    detailOf(dispatched)?.waitUntil(extension as never);
  }
  target.addEventListener(event, listener);
  listeners.push(() => target.removeEventListener(event, listener));
}

afterEach(async () => {
  document.documentElement.style.overflow = '';
  while (listeners.length > 0) {
    listeners.pop()!();
  }
  await resetDom();
});

function render({ modal = true, withTransition = true } = {}): HTMLDialogElement {
  const el = document.createElement('dialog');
  el.setAttribute('data-component', 'Dialog');
  // A boolean is presence: `String(modal)` would read `true` either way.
  if (!modal) {
    el.setAttribute('data-option-no-modal', '');
  }
  el.innerHTML = `
    ${
      withTransition
        ? `<div data-component="Transition" data-option-enter-to="is-open" data-option-enter-keep="" data-option-leave-to="is-closed" data-option-leave-keep="">panel</div>`
        : ''
    }
    <button type="button" id="first">first</button>
    <button type="button" id="last">last</button>
  `;
  document.body.append(el);
  return el;
}

describe('Dialog', () => {
  it('opens and closes the native dialog', async () => {
    const el = render();
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;

    await dialog.open();
    expect(el.open).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');

    await dialog.close();
    expect(el.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('is a no-op when already in the requested state', async () => {
    const el = render();
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;

    await dialog.close();
    expect(el.open).toBe(false);
    await dialog.open();
    await dialog.open();
    expect(el.open).toBe(true);
  });

  it('runs the transition children on open and close', async () => {
    const el = render();
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const panel = el.querySelector('[data-component="Transition"]') as HTMLElement;

    expect(dialog.transitions).toHaveLength(1);
    expect(getInstance(panel, 'Transition')!).toBeInstanceOf(Transition);

    await dialog.open();
    expect(panel.classList.contains('is-open')).toBe(true);

    await dialog.close();
    expect(panel.classList.contains('is-open')).toBe(false);
    expect(panel.classList.contains('is-closed')).toBe(true);
  });

  it('picks up a transition child inserted after mount', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    expect(dialog.transitions).toHaveLength(0);

    const added = document.createElement('div');
    added.setAttribute('data-component', 'Transition');
    added.setAttribute('data-option-enter-to', 'is-open');
    added.setAttribute('data-option-enter-keep', '');
    el.prepend(added);
    await settle();

    expect(dialog.transitions).toHaveLength(1);
    await dialog.open();
    expect(added.classList.contains('is-open')).toBe(true);
  });

  it('closes through the component when Escape cancels the native dialog', async () => {
    const el = render();
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const panel = el.querySelector('[data-component="Transition"]') as HTMLElement;

    await dialog.open();
    expect(el.open).toBe(true);

    const close = vi.spyOn(dialog, 'close');
    el.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(close).toHaveBeenCalledOnce();
    await close.mock.results[0].value;

    expect(el.open).toBe(false);
    expect(panel.classList.contains('is-closed')).toBe(true);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('traps the tab key on the non-modal path only', async () => {
    const el = render({ modal: false, withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    await dialog.open();

    const last = el.querySelector('#last') as HTMLButtonElement;
    const first = el.querySelector('#first') as HTMLButtonElement;
    last.focus();
    expect(document.activeElement).toBe(last);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }));
    expect(document.activeElement).toBe(first);
  });

  it('releases the keydown listener on unmount', async () => {
    const el = render({ modal: false, withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    await dialog.open();

    const last = el.querySelector('#last') as HTMLButtonElement;
    last.focus();
    dialog.$unmount();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }));
    expect(document.activeElement).toBe(last);
  });
});

describe('Dialog — the keyboard', () => {
  it('closes on Escape and returns the focus to the element that had it', async () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    const el = render({ withTransition: false });
    await settle();
    trigger.focus();
    await getInstance<Dialog>(el, 'Dialog')!.open();
    expect(el.contains(document.activeElement)).toBe(true);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => !el.open);

    expect(document.activeElement).toBe(trigger);
  });
});

describe('Dialog — Escape on the non-modal path', () => {
  /** Mount dialogs after a trigger that has the focus. */
  async function renderDialogs(html: string) {
    const root = await mount(`<button id="trigger">Trigger</button>${html}`);
    root.querySelector<HTMLElement>('#trigger')!.focus();
    return {
      root,
      get: (id: string) => getInstance<Dialog>(root.querySelector(`#${id}`)!, 'Dialog')!,
      /** The ids of the open dialogs. */
      opened: () => [...root.querySelectorAll('dialog[open]')].map((el) => el.id),
    };
  }

  function dialogHtml(id: string, attributes = '', content = ''): string {
    return `<dialog data-component="Dialog" id="${id}" ${attributes}><button>${id}</button>${content}</dialog>`;
  }

  const nonModal = 'data-option-no-modal';

  it('closes through `close()` and restores the focus and the scroll', async () => {
    const { root, get, opened } = await renderDialogs(dialogHtml('a', nonModal));
    const { promise, resolve } = deferred();
    extend(get('a').$el, 'close', promise);
    await get('a').open();

    await userEvent.keyboard('{Escape}');
    expect(opened()).toEqual(['a']);
    expect(document.documentElement.style.overflow).toBe('hidden');

    resolve();
    await waitFor(() => opened().length === 0);
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.activeElement).toBe(root.querySelector('#trigger'));
  });

  it('leaves Escape alone when it does not trap the focus', async () => {
    const { get, opened } = await renderDialogs(
      dialogHtml('a', `${nonModal} data-option-no-trap-focus`),
    );
    await get('a').open();

    await userEvent.keyboard('{Escape}');
    await settle();

    expect(opened()).toEqual(['a']);
  });

  it('leaves Escape to a widget that has already handled it', async () => {
    const { get, opened } = await renderDialogs(dialogHtml('a', nonModal));
    await get('a').open();
    get('a').$el.addEventListener('keydown', (event) => event.preventDefault(), { once: true });

    await userEvent.keyboard('{Escape}');
    await settle();
    expect(opened()).toEqual(['a']);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => opened().length === 0);
  });

  it('closes a modal dialog once', async () => {
    const { get, opened } = await renderDialogs(dialogHtml('a'));
    await get('a').open();
    const close = vi.spyOn(get('a'), 'close');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => opened().length === 0);

    expect(close).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a modal dialog opened on top of it', dialogHtml('a', nonModal) + dialogHtml('b')],
    ['a modal dialog inside it', dialogHtml('a', nonModal, dialogHtml('b'))],
    ['a non-modal dialog inside it', dialogHtml('a', nonModal, dialogHtml('b', nonModal))],
    ['itself when it is inside a modal dialog', dialogHtml('a', '', dialogHtml('b', nonModal))],
  ])('closes only %s on the first press', async (_, html) => {
    const { get, opened } = await renderDialogs(html);
    await get('a').open();
    await get('b').open();
    expect(opened()).toEqual(['a', 'b']);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => opened().length < 2);
    await settle();
    expect(opened()).toEqual(['a']);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => opened().length === 0);
  });

  it('closes an open menu inside it first', async () => {
    const { root, get, opened } = await renderDialogs(
      dialogHtml(
        'a',
        nonModal,
        `<div data-component="Menu" id="menu">
          <button data-component="MenuBtn" id="btn">Menu</button>
          <ul data-component="MenuList"><li><a href="#" id="item">Item</a></li></ul>
        </div>`,
      ),
    );
    const menu = getInstance<Menu>(root.querySelector('#menu')!, 'Menu')!;
    await get('a').open();
    menu.open();
    root.querySelector<HTMLElement>('#item')!.focus();

    await userEvent.keyboard('{Escape}');
    await settle();
    expect(menu.menuList?.isOpen).toBe(false);
    expect(opened()).toEqual(['a']);
    expect(document.activeElement?.id).toBe('btn');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => opened().length === 0);
  });

  it('closes an open menu when its focus trap moves the focus out of it', async () => {
    const { root, get } = await renderDialogs(
      dialogHtml(
        'a',
        nonModal,
        `<div data-component="Menu" id="menu">
          <button data-component="MenuBtn">Menu</button>
          <ul data-component="MenuList"><li><a href="#" id="item">Item</a></li></ul>
        </div>`,
      ),
    );
    const menu = getInstance<Menu>(root.querySelector('#menu')!, 'Menu')!;
    await get('a').open();
    menu.open();
    root.querySelector<HTMLElement>('#item')!.focus();

    await userEvent.keyboard('{Tab}');

    expect(document.activeElement?.textContent).toBe('a');
    expect(menu.menuList?.isOpen).toBe(false);
  });
});

describe('Dialog — the extendable open and close events', () => {
  it('dispatches both events bubbling, with a `waitUntil()` in the detail', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const seen: CustomEvent[] = [];
    function listener(event: Event) {
      if (detailOf(event)) {
        seen.push(event as CustomEvent);
      }
    }
    // On the document: the events have to bubble out of the dialog for a
    // component that is not a declared child to hear them.
    document.addEventListener('open', listener);
    document.addEventListener('close', listener);
    listeners.push(
      () => document.removeEventListener('open', listener),
      () => document.removeEventListener('close', listener),
    );

    await dialog.open();
    await dialog.close();

    expect(seen.map(({ type }) => type)).toEqual(['open', 'close']);
    for (const event of seen) {
      expect(event.target).toBe(el);
      expect(event.bubbles).toBe(true);
      expect(event.detail.waitUntil).toBeTypeOf('function');
    }
  });

  it('holds the native dialog open until a `close` extension settles', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const gate = deferred();
    extend(el, 'close', gate.promise);

    await dialog.open();
    const closing = dialog.close();

    // The extension is pending: the dialog is still painted and still owns
    // the page scroll.
    await Promise.resolve();
    expect(el.open).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');

    gate.resolve();
    await closing;
    expect(el.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('keeps `open()` pending on an `open` extension without delaying the paint', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const gate = deferred();
    extend(el, 'open', gate.promise);

    let opened = false;
    const opening = dialog.open().then(() => {
      opened = true;
    });

    // The native dialog shows immediately; only the promise waits.
    expect(el.open).toBe(true);
    await Promise.resolve();
    expect(opened).toBe(false);

    gate.resolve();
    await opening;
    expect(opened).toBe(true);
  });

  it('accepts a function and an object with a method named for the event', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const called: string[] = [];
    const fn = vi.fn(async () => {
      called.push('function');
    });
    // The duck-typed method has the name of the *event*, which is what
    // `emitExtendable()` looks up.
    const extension = {
      open: vi.fn(async () => {
        called.push('open');
      }),
      close: vi.fn(async () => {
        called.push('close');
      }),
    };
    extend(el, 'open', fn);
    extend(el, 'open', extension);
    extend(el, 'close', extension);

    await dialog.open();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(extension.open).toHaveBeenCalledTimes(1);
    expect(extension.close).not.toHaveBeenCalled();

    await dialog.close();
    expect(extension.close).toHaveBeenCalledTimes(1);
    expect(called).toEqual(['function', 'open', 'close']);
  });

  it('awaits every registration, not just the last one', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const first = deferred();
    const second = deferred();
    extend(el, 'close', first.promise);
    extend(document.body, 'close', second.promise);

    await dialog.open();
    const closing = dialog.close();

    first.resolve();
    await Promise.resolve();
    // One of the two is still pending: the dialog must not hide yet.
    expect(el.open).toBe(true);

    second.resolve();
    await closing;
    expect(el.open).toBe(false);
  });

  it('runs the extensions alongside the declared transition children', async () => {
    const el = render();
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const panel = el.querySelector('[data-component="Transition"]') as HTMLElement;
    const gate = deferred();
    extend(el, 'close', gate.promise);

    await dialog.open();
    const closing = dialog.close();

    // The child ran without waiting for the extension — the two are
    // concurrent, not sequential — and the dialog waits for both.
    await settle();
    expect(panel.classList.contains('is-closed')).toBe(true);
    expect(el.open).toBe(true);

    gate.resolve();
    await closing;
    expect(el.open).toBe(false);
  });

  it('never receives a registration from a declared transition child', async () => {
    const el = render();
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const panel = el.querySelector('[data-component="Transition"]') as HTMLElement;
    const heard = vi.fn();
    // The events are dispatched on the dialog and bubble upwards: a child
    // cannot hear them, so it cannot register itself a second time.
    panel.addEventListener('open', heard);
    panel.addEventListener('close', heard);

    await dialog.open();
    await dialog.close();
    expect(heard).not.toHaveBeenCalled();
  });

  it('completes the choreography when an extension fails', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const log = captureDiagnostics();
    extend(el, 'close', Promise.reject(new Error('extension failed')));

    await dialog.open();
    await dialog.close();

    expect(log.codes).toContain('callback.extendable-event-extension-failed');
    log.stop();

    // A failing extension must never leave the dialog painted and the page
    // locked.
    expect(el.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('ignores and reports a registration made after the event dispatched', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const log = captureDiagnostics();
    const gate = deferred();
    let waitUntil: ExtendableDetail['waitUntil'] | undefined;
    function listener(event: Event) {
      waitUntil = detailOf(event)?.waitUntil ?? waitUntil;
    }
    el.addEventListener('close', listener);
    listeners.push(() => el.removeEventListener('close', listener));

    await dialog.open();
    await dialog.close();

    // The dialog already closed; a late hold on it is refused.
    waitUntil?.(gate.promise);
    expect(log.codes).toContain('protocol.late-registration');
    log.stop();
    gate.resolve();
  });

  it('shares one choreography between concurrent `close()` calls', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const gate = deferred();
    const extension = vi.fn(() => gate.promise);
    extend(el, 'close', extension);

    await dialog.open();
    const first = dialog.close();
    const second = dialog.close();

    gate.resolve();
    await Promise.all([first, second]);

    // One `close` event, one extension run, one native close.
    expect(extension).toHaveBeenCalledTimes(1);
    expect(el.open).toBe(false);
  });
});

describe('Dialog — a file input inside it', () => {
  /** A file input sends a bubbling `cancel` when the user dismisses its picker. */
  for (const modal of [true, false]) {
    it(`stays open when the picker is cancelled, ${modal ? 'modal' : 'non-modal'}`, async () => {
      const el = render({ modal, withTransition: false });
      const input = document.createElement('input');
      input.type = 'file';
      el.append(input);
      await settle();
      await getInstance<Dialog>(el, 'Dialog')!.open();

      const event = new Event('cancel', { bubbles: true });
      const onClose = vi.fn();
      el.addEventListener('close', onClose);
      input.dispatchEvent(event);
      await settle();

      expect(el.open).toBe(true);
      expect(onClose).not.toHaveBeenCalled();
      expect(document.documentElement.style.overflow).toBe('hidden');

      await userEvent.keyboard('{Escape}');
      await waitFor(() => !el.open);
    });
  }
});

describe('Dialog — the page scroll', () => {
  it('keeps the page locked while a second dialog is still open', async () => {
    const first = render({ withTransition: false });
    const second = render({ withTransition: false });
    await settle();

    await getInstance<Dialog>(first, 'Dialog')!.open();
    await getInstance<Dialog>(second, 'Dialog')!.open();
    expect(document.documentElement.style.overflow).toBe('hidden');

    await getInstance<Dialog>(second, 'Dialog')!.close();

    // The first one is still open: the page is not its to give back.
    expect(document.documentElement.style.overflow).toBe('hidden');

    await getInstance<Dialog>(first, 'Dialog')!.close();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('gives the scroll back when a dialog is unmounted while open', async () => {
    const el = render({ withTransition: false });
    await settle();
    await getInstance<Dialog>(el, 'Dialog')!.open();
    expect(document.documentElement.style.overflow).toBe('hidden');

    el.remove();
    await settle();

    expect(document.documentElement.style.overflow).toBe('');
  });
});

describe('Dialog — closed by the browser', () => {
  /** Resolve once the native `close` event, which is queued, has fired. */
  function nativeClose(el: HTMLDialogElement): Promise<void> {
    return new Promise((resolve) => {
      el.addEventListener('close', function listener(event) {
        if (!detailOf(event)) {
          el.removeEventListener('close', listener);
          resolve();
        }
      });
    });
  }

  function renderForm(options: Parameters<typeof render>[0] = {}): HTMLDialogElement {
    const el = render({ withTransition: false, ...options });
    el.insertAdjacentHTML(
      'beforeend',
      '<form method="dialog"><button id="submit">Submit</button></form>',
    );
    return el;
  }

  it('gives the scroll back after a `<form method="dialog">`', async () => {
    const el = renderForm();
    await settle();
    await getInstance<Dialog>(el, 'Dialog')!.open();

    const closed = nativeClose(el);
    await userEvent.click(el.querySelector('#submit')!);
    await closed;

    expect(el.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('gives the scroll back after a direct `el.close()`, and locks it again', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;

    for (let i = 0; i < 2; i += 1) {
      await dialog.open();
      expect(document.documentElement.style.overflow).toBe('hidden');

      const closed = nativeClose(el);
      el.close();
      await closed;
      expect(document.documentElement.style.overflow).toBe('');
    }
  });

  it('does not leak the lock when it opens again before the native event', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    await dialog.open();

    const closed = nativeClose(el);
    el.close();
    await dialog.open();
    await closed;

    // The late event is about the previous opening.
    expect(el.open).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');

    await dialog.close();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('keeps the scroll locked when a dialog inside it closes', async () => {
    const outer = render({ withTransition: false });
    const inner = render({ withTransition: false });
    outer.append(inner);
    await settle();
    await getInstance<Dialog>(outer, 'Dialog')!.open();
    await getInstance<Dialog>(inner, 'Dialog')!.open();

    const closed = nativeClose(inner);
    await getInstance<Dialog>(inner, 'Dialog')!.close();
    await closed;

    expect(outer.open).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('runs the closing choreography once when `close()` closes it', async () => {
    const el = render();
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const leave = vi.spyOn(dialog.transitions[0], 'leave');
    const extension = vi.fn();
    extend(el, 'close', extension);
    await dialog.open();

    const closed = nativeClose(el);
    await dialog.close();
    await closed;
    await settle();

    expect(leave).toHaveBeenCalledTimes(1);
    expect(extension).toHaveBeenCalledTimes(1);
  });

  it('resets the transition children, without the extendable event', async () => {
    const el = render();
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const panel = el.querySelector<HTMLElement>('[data-component="Transition"]')!;
    const extension = vi.fn();
    extend(el, 'close', extension);
    await dialog.open();

    el.close();
    await waitFor(() => panel.classList.contains('is-closed'));
    expect(panel.classList.contains('is-open')).toBe(false);
    expect(extension).not.toHaveBeenCalled();

    await dialog.open();
    expect(panel.classList.contains('is-open')).toBe(true);
    expect(panel.classList.contains('is-closed')).toBe(false);
  });

  it('stays usable when the browser closes it during `close()`', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    // Like a CSS transition in a dialog that is hidden: it never ends.
    extend(el, 'close', new Promise(() => {}));
    await dialog.open();

    const closing = dialog.close();
    el.close();
    await closing;
    expect(document.documentElement.style.overflow).toBe('');

    listeners.pop()!();
    await dialog.open();
    expect(document.documentElement.style.overflow).toBe('hidden');
    await dialog.close();
    expect(el.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('does not close a dialog opened again during an interrupted `close()`', async () => {
    const el = render({ withTransition: false });
    await settle();
    const dialog = getInstance<Dialog>(el, 'Dialog')!;
    const gate = deferred();
    extend(el, 'close', gate.promise);
    await dialog.open();

    const closing = dialog.close();
    el.close();
    await dialog.open();
    gate.resolve();
    await closing;
    await settle();

    expect(el.open).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('gives the focus back in a non-modal dialog', async () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    const el = renderForm({ modal: false });
    await settle();
    trigger.focus();
    await getInstance<Dialog>(el, 'Dialog')!.open();

    const closed = nativeClose(el);
    await userEvent.click(el.querySelector('#submit')!);
    await closed;

    expect(document.activeElement).toBe(trigger);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('does not take the focus from where the page has moved it', async () => {
    const trigger = document.createElement('button');
    const field = document.createElement('input');
    document.body.append(trigger, field);
    const el = render({ modal: false, withTransition: false });
    await settle();
    trigger.focus();
    await getInstance<Dialog>(el, 'Dialog')!.open();

    const closed = nativeClose(el);
    el.close();
    field.focus();
    await closed;

    expect(document.activeElement).toBe(field);
  });
});
