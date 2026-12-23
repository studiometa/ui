import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { getInstance, registerComponents, type ExtendableDetail } from '@studiometa/js-toolkit';
import { mount, resetDom, settle, waitFor } from '@studiometa/js-toolkit/test';
import { Dialog } from '#private/Dialog/Dialog.js';
import { Menu } from '#private/Menu/Menu.js';
import { MenuBtn } from '#private/Menu/MenuBtn.js';
import { MenuList } from '#private/Menu/MenuList.js';

/** A dialog that the user can only leave with a choice. */
class StubbornDialog extends Dialog {
  static config = { ...Dialog.config, name: 'StubbornDialog' };

  onCancel(event: Event): void {
    event.preventDefault();
  }
}

registerComponents(Dialog, StubbornDialog, Menu, MenuBtn, MenuList);

afterEach(resetDom);

const nonModal = 'data-option-no-modal';

function dialogHtml(id: string, attributes = '', content = ''): string {
  return `<dialog data-component="Dialog" id="${id}" aria-label="${id}" ${attributes}>
    <button>${id}</button>${content}
  </dialog>`;
}

function menuHtml(id: string, content = ''): string {
  return `<div data-component="Menu" id="${id}">
    <button data-component="MenuBtn">${id}</button>
    <div data-component="MenuList"><a href="#">Item</a>${content}</div>
  </div>`;
}

/** Mount surfaces, and open them or read which ones are open by their id. */
async function render(html: string) {
  const root = await mount(html);
  await settle();

  function dialog(id: string) {
    return getInstance<Dialog>(root.querySelector(`#${id}`)!, 'Dialog');
  }
  function menu(id: string) {
    return getInstance<Menu>(root.querySelector(`#${id}`)!, 'Menu');
  }

  return {
    root,
    dialog: (id: string) => dialog(id)!,
    menu: (id: string) => menu(id)!,
    async open(...ids: string[]) {
      for (const id of ids) {
        await (dialog(id) ?? menu(id))!.open();
      }
    },
    opened: () =>
      [...root.querySelectorAll('[id]')]
        .filter(({ id }) => dialog(id)?.isOpen || menu(id)?.menuList?.isOpen)
        .map(({ id }) => id),
  };
}

async function escape(): Promise<void> {
  await userEvent.keyboard('{Escape}');
  await settle();
}

describe('Escape across components', () => {
  it.each([
    ['a menu inside a modal dialog', dialogHtml('back', '', menuHtml('front'))],
    ['a menu inside a non-modal dialog', dialogHtml('back', nonModal, menuHtml('front'))],
    ['a modal dialog inside a menu', menuHtml('back', dialogHtml('front'))],
    ['a non-modal dialog inside a menu', menuHtml('back', dialogHtml('front', nonModal))],
    ['a modal dialog opened over a menu', menuHtml('back') + dialogHtml('front')],
    ['a non-modal dialog opened over a menu', menuHtml('back') + dialogHtml('front', nonModal)],
    ['a modal dialog opened over a modal dialog', dialogHtml('back') + dialogHtml('front')],
  ])('closes only %s, then the surface behind it', async (_, html) => {
    const { open, opened } = await render(html);
    await open('back', 'front');

    await escape();
    expect(opened()).toEqual(['back']);

    await escape();
    expect(opened()).toEqual([]);
  });

  it('follows the opening order, not the DOM', async () => {
    const { open, opened } = await render(dialogHtml('dialog', '', menuHtml('menu')));
    // A known limit: the menu was open before the dialog that contains it.
    await open('menu', 'dialog');

    await escape();
    expect(opened()).toEqual(['menu']);
  });

  it('closes one surface for a held key', async () => {
    const { open, opened } = await render(dialogHtml('dialog', '', menuHtml('menu')));
    await open('dialog', 'menu');

    await userEvent.keyboard('{Escape>5/}');
    await settle();
    expect(opened()).toEqual(['dialog']);
  });

  it('leaves the key to a field that handles it in a modal dialog', async () => {
    const { root, open, opened } = await render(dialogHtml('dialog', '', '<input id="field">'));
    const field = root.querySelector<HTMLInputElement>('#field')!;
    field.addEventListener('keydown', (event) => event.preventDefault());
    await open('dialog');
    field.focus();

    await escape();
    expect(opened()).toEqual(['dialog']);
  });

  it('skips a non-modal dialog that does not trap the focus', async () => {
    const { open, opened } = await render(
      menuHtml('menu') + dialogHtml('dialog', `${nonModal} data-option-no-trap-focus`),
    );
    await open('menu', 'dialog');

    await escape();
    expect(opened()).toEqual(['dialog']);
  });

  it('gives the key to the surface behind a dialog that the browser has closed', async () => {
    const { root, open, opened } = await render(
      dialogHtml('back', nonModal) +
        dialogHtml('front', '', '<form method="dialog"><button id="submit">OK</button></form>'),
    );
    await open('back', 'front');
    await userEvent.click(root.querySelector('#submit')!);
    await waitFor(() => !opened().includes('front'));
    expect(opened()).toEqual(['back']);

    await escape();
    expect(opened()).toEqual([]);
  });

  it('gives the key to the surface behind a dialog unmounted while open', async () => {
    const { root, open, opened } = await render(
      menuHtml('menu') + dialogHtml('dialog', nonModal),
    );
    await open('menu', 'dialog');
    root.querySelector('#dialog')!.remove();
    await settle();

    await escape();
    expect(opened()).toEqual([]);
  });

  describe('while a modal dialog plays its close', () => {
    /** Open a dialog whose close waits for `finish()`. */
    async function renderSlow(html: string) {
      const context = await render(html);
      const el = context.root.querySelector<HTMLDialogElement>('#slow')!;
      let finish!: () => void;
      const pending = new Promise<void>((resolve) => {
        finish = resolve;
      });
      el.addEventListener('close', (event) => {
        (event as CustomEvent<ExtendableDetail | null>).detail?.waitUntil?.(pending);
      });
      return { ...context, finish };
    }

    it('does not cut it short on a held key or on other presses', async () => {
      const { open, opened, finish } = await renderSlow(dialogHtml('slow'));
      await open('slow');

      await userEvent.keyboard('{Escape>5/}');
      expect(opened()).toEqual(['slow']);
      await escape();
      await escape();
      expect(opened()).toEqual(['slow']);

      finish();
      await waitFor(() => opened().length === 0);
    });

    it('gives the next press to the surface behind it', async () => {
      const { open, opened, finish } = await renderSlow(dialogHtml('back') + dialogHtml('slow'));
      await open('back', 'slow');

      await escape();
      expect(opened()).toEqual(['back', 'slow']);
      await escape();
      expect(opened()).toEqual(['slow']);

      finish();
      await waitFor(() => opened().length === 0);
    });
  });

  describe('the `cancel` event of a modal dialog', () => {
    it('is still dispatched, once', async () => {
      const { root, open, opened } = await render(dialogHtml('dialog'));
      const cancelled = vi.fn();
      root.querySelector('#dialog')!.addEventListener('cancel', cancelled);
      await open('dialog');

      await escape();
      expect(cancelled).toHaveBeenCalledTimes(1);
      expect(opened()).toEqual([]);
    });

    it('lets a subclass stay open', async () => {
      const root = await mount(
        '<dialog data-component="StubbornDialog" aria-label="Choice"><button>OK</button></dialog>',
      );
      const el = root.querySelector('dialog')!;
      await getInstance<StubbornDialog>(el, 'StubbornDialog')!.open();

      await escape();
      await escape();
      expect(el.open).toBe(true);
    });
  });
});
