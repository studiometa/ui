import { afterEach, describe, expect, it } from 'vitest';
import { getInstance, registerComponents } from '@studiometa/js-toolkit';
import { mount, resetDom, settle, waitFor } from '@studiometa/js-toolkit/test';
import { MenuList } from '#private/Menu/MenuList.js';

registerComponents(MenuList);

afterEach(resetDom);

async function render(): Promise<{
  root: HTMLElement;
  outer: MenuList;
  nested: MenuList;
  outerLink: HTMLElement;
  nestedLink: HTMLElement;
}> {
  const root = await mount(`
    <ul data-component="MenuList" data-option-enter-to="open" data-option-leave-to="closed" id="outer-list">
      <li><a href="#" id="outer-link">Link 1</a></li>
      <li>
        <ul data-component="MenuList" data-option-enter-to="nested-open" data-option-leave-to="nested-closed" id="nested-list">
          <li><a href="#" id="nested-link">Nested link</a></li>
        </ul>
      </li>
    </ul>`);
  return {
    root,
    outer: getInstance<MenuList>(root.querySelector('#outer-list'), 'MenuList')!,
    nested: getInstance<MenuList>(root.querySelector('#nested-list'), 'MenuList')!,
    outerLink: root.querySelector('#outer-link') as HTMLElement,
    nestedLink: root.querySelector('#nested-link') as HTMLElement,
  };
}

describe('MenuList', () => {
  it('closes tabindex on its own focusable elements on mount, nested lists excluded from double-handling', async () => {
    const { outerLink, nestedLink } = await render();
    expect(outerLink.getAttribute('tabindex')).toBe('-1');
    expect(nestedLink.getAttribute('tabindex')).toBe('-1');
  });

  it('sets aria-hidden="true" on mount', async () => {
    const { outer, nested } = await render();
    expect(outer.$el.getAttribute('aria-hidden')).toBe('true');
    expect(nested.$el.getAttribute('aria-hidden')).toBe('true');
  });

  it('opens: restores tabindex on its own items only, sets aria-hidden, keeps the enter-to class, emits items-open', async () => {
    const { outer, outerLink, nestedLink } = await render();
    const events: string[] = [];
    outer.$el.addEventListener('items-open', () => events.push('items-open'));

    outer.open();
    // `open()`/`close()` start their transition and do not return it, and a
    // kept end state only lands a few frames later — after `nextFrame`, the
    // `from` and `active` states, and either a `transitionend` or one more
    // frame. A single `settle()` is generous, not a guarantee: under
    // full-suite load these assertions failed intermittently.
    await waitFor(() => outer.$el.classList.contains('open'));

    expect(outer.isOpen).toBe(true);
    expect(outer.$el.getAttribute('aria-hidden')).toBe('false');
    expect(outerLink.hasAttribute('tabindex')).toBe(false);
    // A nested list's own item is untouched by the outer list's open().
    expect(nestedLink.getAttribute('tabindex')).toBe('-1');
    expect(events).toEqual(['items-open']);
  });

  it('closes: re-applies tabindex, sets aria-hidden, keeps the leave-to class, emits items-close, and closes nested lists', async () => {
    const { outer, nested, outerLink } = await render();
    outer.open();
    nested.open();
    await settle();

    // Closing recursively closes the nested list too, which also emits
    // `items-close` and bubbles to this same listener: filter to the outer
    // list's own event.
    const events: string[] = [];
    outer.$el.addEventListener('items-close', (event) => {
      if (event.target === outer.$el) {
        events.push('items-close');
      }
    });

    outer.close();
    await waitFor(() => outer.$el.classList.contains('closed'));

    expect(outer.isOpen).toBe(false);
    expect(outer.$el.getAttribute('aria-hidden')).toBe('true');
    expect(outerLink.getAttribute('tabindex')).toBe('-1');
    expect(events).toEqual(['items-close']);
    // Closing the outer list recursively closes the nested one too.
    expect(nested.isOpen).toBe(false);
  });

  it('releases the focus within it when it closes without a menu button to give it to', async () => {
    const { outer, outerLink } = await render();
    outer.open();
    outerLink.focus();
    expect(document.activeElement).toBe(outerLink);

    outer.close();

    expect(document.activeElement).toBe(document.body);
  });

  it('restores the authored tabindex on open, across several cycles', async () => {
    const root = await mount(`
      <ul data-component="MenuList">
        <li><button id="removed" tabindex="-1">Out of the tab sequence</button></li>
        <li><button id="ordered" tabindex="2">Ordered</button></li>
        <li><button id="plain">Plain</button></li>
      </ul>`);
    const list = getInstance<MenuList>(root.querySelector('ul')!, 'MenuList')!;
    function tabIndexes(): Array<string | null> {
      return [...root.querySelectorAll('button')].map((btn) => btn.getAttribute('tabindex'));
    }

    for (let cycle = 0; cycle < 2; cycle += 1) {
      expect(tabIndexes()).toEqual(['-1', '-1', '-1']);
      // Closing a closed list again must not record our own `-1`.
      list.close();
      list.__updateTabIndexes('close');
      list.open();
      expect(tabIndexes()).toEqual(['-1', '2', null]);
      list.close();
    }
  });

  it('keeps the tabindex of items added after the mount', async () => {
    const { outer } = await render();
    function add(tabindex: string): HTMLElement {
      const item = document.createElement('button');
      item.setAttribute('tabindex', tabindex);
      outer.$el.append(item);
      return item;
    }

    const addedClosed = add('-1');
    outer.open();
    expect(addedClosed.getAttribute('tabindex')).toBe('-1');

    const addedOpen = add('3');
    outer.close();
    expect(addedOpen.getAttribute('tabindex')).toBe('-1');
    outer.open();
    expect(addedOpen.getAttribute('tabindex')).toBe('3');
  });

  it('keeps the authored tabindex when a nested list mounts after its parent', async () => {
    const root = await mount(`
      <ul data-component="MenuList" id="outer">
        <li><ul id="late"><li><button tabindex="2">Item</button></li></ul></li>
      </ul>`);
    const late = root.querySelector<HTMLElement>('#late')!;
    const button = root.querySelector('button')!;
    // The outer list owned the item until now, and has already closed it.
    expect(button.getAttribute('tabindex')).toBe('-1');

    late.setAttribute('data-component', 'MenuList');
    await waitFor(() => Boolean(getInstance(late, 'MenuList')));
    getInstance<MenuList>(late, 'MenuList')!.open();

    expect(button.getAttribute('tabindex')).toBe('2');
  });

  it('toggles between open and closed', async () => {
    const { outer } = await render();

    outer.toggle();
    expect(outer.isOpen).toBe(true);

    outer.toggle();
    expect(outer.isOpen).toBe(false);
  });

  it('is a no-op to close an already-closed list', async () => {
    const { outer } = await render();
    const events: string[] = [];
    outer.$el.addEventListener('items-close', () => events.push('items-close'));

    outer.close();

    expect(events).toEqual([]);
  });
});
