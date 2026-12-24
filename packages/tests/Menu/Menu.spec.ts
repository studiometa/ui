import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { getInstance, registerComponents } from '@studiometa/js-toolkit';
import { mount, resetDom, settle } from '@studiometa/js-toolkit/test';
import { Menu } from '#private/Menu/Menu.js';
import { MenuBtn } from '#private/Menu/MenuBtn.js';
import { MenuList } from '#private/Menu/MenuList.js';

registerComponents(Menu, MenuBtn, MenuList);

afterEach(resetDom);

function menuMarkup(mode?: string): string {
  return `
    <div data-component="Menu" ${mode ? `data-option-mode="${mode}"` : ''}>
      <button data-component="MenuBtn" id="btn">Toggle</button>
      <ul data-component="MenuList" id="list" data-option-enter-to="open" data-option-leave-to="closed">
        <li><a href="#">Item</a></li>
      </ul>
    </div>`;
}

// Off-screen: this test environment's real Chromium can deliver a genuine
// `mouseenter` wherever the cursor happens to rest by default, and content
// rendered at the top of `document.body` is where it lands.
async function render(mode?: string): Promise<{ root: HTMLElement; menu: Menu }> {
  const root = document.createElement('div');
  root.setAttribute('style', 'position:absolute;top:300vh;left:0');
  root.innerHTML = menuMarkup(mode);
  document.body.append(root);
  await settle();
  return { root, menu: getInstance<Menu>(root.querySelector('[data-component="Menu"]'), 'Menu')! };
}

/** A menu with one submenu, between two buttons. */
async function renderNested(mode = 'click') {
  const root = await mount(`
    <button id="before">Before</button>
    <div data-component="Menu" data-option-mode="${mode}" id="top">
      <button data-component="MenuBtn" id="top-btn">Top</button>
      <ul data-component="MenuList">
        <li><a href="#" id="top-link">Link</a></li>
        <li>
          <div data-component="Menu" data-option-mode="${mode}" id="sub">
            <button data-component="MenuBtn" id="sub-btn">Sub</button>
            <ul data-component="MenuList"><li><a href="#" id="sub-link">Deep</a></li></ul>
          </div>
        </li>
      </ul>
    </div>
    <button id="outside">Outside</button>`);
  if (mode === 'hover') {
    // Only the synthetic events of the tests: the cursor may rest on the menu.
    root.style.pointerEvents = 'none';
  }
  return {
    root,
    top: getInstance<Menu>(root.querySelector('#top')!, 'Menu')!,
    sub: getInstance<Menu>(root.querySelector('#sub')!, 'Menu')!,
    focus: (id: string) => root.querySelector<HTMLElement>(`#${id}`)!.focus(),
  };
}

describe('Menu', () => {
  it('wires up aria-controls on the button and the id on the list', async () => {
    const { root, menu } = await render();
    const btn = root.querySelector('#btn') as HTMLElement;

    expect(btn.getAttribute('aria-controls')).toBe(menu.$id);
    // Menu overwrites the list's own id with its own.
    expect(menu.menuList?.$el.getAttribute('id')).toBe(menu.$id);
  });

  it('sets aria-expanded="false" on the button on mount', async () => {
    const { root } = await render();
    expect(root.querySelector('#btn')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('syncs aria-expanded on the button on open and close', async () => {
    const { root, menu } = await render();
    const btn = root.querySelector('#btn') as HTMLElement;

    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(btn.getAttribute('aria-expanded')).toBe('true');

    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(btn.getAttribute('aria-expanded')).toBe('false');

    menu.open();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    menu.close();
    expect(btn.getAttribute('aria-expanded')).toBe('false');
  });

  it('sets aria-expanded="false" when closed by an outside click or Escape', async () => {
    const { root, menu } = await render();
    const btn = root.querySelector('#btn') as HTMLElement;

    menu.open();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(btn.getAttribute('aria-expanded')).toBe('false');

    menu.open();
    await userEvent.keyboard('{Escape}');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes its list on mount', async () => {
    const { menu } = await render();
    expect(menu.menuList?.isOpen).toBe(false);
  });

  it('toggles the list on button click in click mode (the default)', async () => {
    const { root, menu } = await render();
    const btn = root.querySelector('#btn') as HTMLElement;

    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(menu.menuList?.isOpen).toBe(true);

    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(menu.menuList?.isOpen).toBe(false);
  });

  it('closes on a document click outside, in click mode', async () => {
    const { menu } = await render();
    menu.open();
    expect(menu.menuList?.isOpen).toBe(true);

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(menu.menuList?.isOpen).toBe(false);
  });

  it('does not close on outside click in hover mode', async () => {
    const { menu } = await render('hover');
    menu.open();

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(menu.menuList?.isOpen).toBe(true);
  });

  it('opens on button mouseenter and closes on mouseleave, in hover mode', async () => {
    const { root, menu } = await render('hover');
    const btn = root.querySelector('#btn') as HTMLElement;

    // Real `mouseenter`/`mouseleave` do not bubble; the framework's own
    // delegation reaches them through the capture phase instead (they are
    // registered in `CAPTURED_EVENTS`), which fires regardless of `.bubbles`.
    btn.dispatchEvent(new MouseEvent('mouseenter'));
    expect(menu.menuList?.isOpen).toBe(true);

    btn.dispatchEvent(new MouseEvent('mouseleave'));
    await settle();

    expect(menu.menuList?.isOpen).toBe(false);
  });

  it('closes on Escape, when the key goes down', async () => {
    const { menu } = await render();
    menu.open();

    await userEvent.keyboard('{Escape>}');
    expect(menu.menuList?.isOpen).toBe(false);

    // The release of the key is not for a menu opened since.
    menu.open();
    await userEvent.keyboard('{/Escape}');
    expect(menu.menuList?.isOpen).toBe(true);
  });

  it('toggles on Enter when the button has focus, in hover mode', async () => {
    const { root, menu } = await render('hover');
    const btn = root.querySelector('#btn') as HTMLElement;
    btn.focus();

    menu.keyed({ ENTER: true, ESC: false, isUp: true } as never);

    expect(menu.menuList?.isOpen).toBe(true);
  });

  it('closes sibling submenus when one of them opens', async () => {
    const root = document.createElement('div');
    root.innerHTML = `
      <div data-component="Menu">
        <button data-component="MenuBtn"></button>
        <ul data-component="MenuList" id="top-list">
          <li>
            <div data-component="Menu" id="sub-a">
              <button data-component="MenuBtn"></button>
              <ul data-component="MenuList" id="list-a"><li><a href="#">a</a></li></ul>
            </div>
          </li>
          <li>
            <div data-component="Menu" id="sub-b">
              <button data-component="MenuBtn"></button>
              <ul data-component="MenuList" id="list-b"><li><a href="#">b</a></li></ul>
            </div>
          </li>
        </ul>
      </div>`;
    document.body.append(root);
    await settle();
    const subA = getInstance<Menu>(root.querySelector('#sub-a'), 'Menu')!;
    const subB = getInstance<Menu>(root.querySelector('#sub-b'), 'Menu')!;

    subA.open();
    expect(subA.menuList?.isOpen).toBe(true);

    subB.open();
    expect(subB.menuList?.isOpen).toBe(true);
    expect(subA.menuList?.isOpen).toBe(false);
  });

  it('keeps each button aria-expanded in sync with its own list only, in nested menus', async () => {
    const root = document.createElement('div');
    root.innerHTML = `
      <div data-component="Menu" id="top">
        <button data-component="MenuBtn" id="top-btn"></button>
        <ul data-component="MenuList">
          <li>
            <div data-component="Menu" id="sub-a">
              <button data-component="MenuBtn" id="btn-a"></button>
              <ul data-component="MenuList"><li><a href="#">a</a></li></ul>
            </div>
          </li>
          <li>
            <div data-component="Menu" id="sub-b">
              <button data-component="MenuBtn" id="btn-b"></button>
              <ul data-component="MenuList"><li><a href="#">b</a></li></ul>
            </div>
          </li>
        </ul>
      </div>`;
    document.body.append(root);
    await settle();
    const top = getInstance<Menu>(root.querySelector('#top'), 'Menu')!;
    const subA = getInstance<Menu>(root.querySelector('#sub-a'), 'Menu')!;
    const subB = getInstance<Menu>(root.querySelector('#sub-b'), 'Menu')!;
    function expanded(id: string): string | null | undefined {
      return root.querySelector(`#${id}`)?.getAttribute('aria-expanded');
    }

    top.open();
    subA.open();
    expect([expanded('top-btn'), expanded('btn-a'), expanded('btn-b')]).toEqual([
      'true',
      'true',
      'false',
    ]);

    // Opening a sibling closes the other one.
    subB.open();
    expect([expanded('top-btn'), expanded('btn-a'), expanded('btn-b')]).toEqual([
      'true',
      'false',
      'true',
    ]);

    // Closing the parent list closes the nested lists too.
    top.close();
    expect([expanded('top-btn'), expanded('btn-a'), expanded('btn-b')]).toEqual([
      'false',
      'false',
      'false',
    ]);
  });

  describe('focus on close', () => {
    it('returns the focus to the button on Escape from inside the list', async () => {
      const { top, focus } = await renderNested();
      focus('top-btn');
      await userEvent.keyboard('{Enter}');
      expect(top.menuList?.isOpen).toBe(true);
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement?.id).toBe('top-link');

      await userEvent.keyboard('{Escape}');

      expect(top.menuList?.isOpen).toBe(false);
      expect(document.activeElement?.id).toBe('top-btn');
    });

    it('returns the focus to the button that stays visible when nested lists close too', async () => {
      const { top, sub, focus } = await renderNested();
      top.open();
      sub.open();
      focus('sub-link');

      top.close();

      expect([top.menuList?.isOpen, sub.menuList?.isOpen]).toEqual([false, false]);
      expect(document.activeElement?.id).toBe('top-btn');
    });

    it('does not go through the button of a nested menu that closes with its parent', async () => {
      const { root, top, sub, focus } = await renderNested();
      top.open();
      sub.open();
      focus('sub-link');
      const visited: string[] = [];
      root.addEventListener('focusin', (event) => visited.push((event.target as HTMLElement).id));

      top.close();

      expect(visited).toEqual(['top-btn']);
    });

    it('returns the focus to the button of the nested menu when only that one closes', async () => {
      const { top, sub, focus } = await renderNested();
      top.open();
      sub.open();
      focus('sub-link');

      sub.close();

      expect(top.menuList?.isOpen).toBe(true);
      expect(document.activeElement?.id).toBe('sub-btn');
    });

    it('leaves the focus alone when it is already outside the list', async () => {
      const { root, top, focus } = await renderNested();
      top.open();
      focus('top-link');

      await userEvent.click(root.querySelector('#outside')!);
      expect(top.menuList?.isOpen).toBe(false);
      expect(document.activeElement?.id).toBe('outside');

      top.open();
      await userEvent.keyboard('{Escape}');
      expect(top.menuList?.isOpen).toBe(false);
      expect(document.activeElement?.id).toBe('outside');
    });

    it('releases the focus when the button cannot take it', async () => {
      const { root, top, focus } = await renderNested();
      top.open();
      focus('top-link');
      root.querySelector<HTMLButtonElement>('#top-btn')!.disabled = true;

      top.close();

      expect(document.activeElement).toBe(document.body);
    });

    it('does not reopen in hover mode when Enter on an item closes the menu', async () => {
      const root = await mount(`
        <div data-component="Menu" data-option-mode="hover">
          <button data-component="MenuBtn" id="btn">Toggle</button>
          <ul data-component="MenuList"><li><button id="item">Item</button></li></ul>
        </div>`);
      const menu = getInstance<Menu>(root.firstElementChild as HTMLElement, 'Menu')!;
      const item = root.querySelector<HTMLElement>('#item')!;
      item.addEventListener('click', () => menu.close());
      menu.open();
      item.focus();

      await userEvent.keyboard('{Enter}');
      expect(document.activeElement?.id).toBe('btn');
      expect(menu.menuList?.isOpen).toBe(false);

      await userEvent.keyboard('{Enter}');
      expect(menu.menuList?.isOpen).toBe(true);
    });
  });

  describe('Escape', () => {
    it('closes one level per press, from the innermost one', async () => {
      const { top, sub, focus } = await renderNested();
      top.open();
      sub.open();
      focus('sub-link');

      await userEvent.keyboard('{Escape}');
      expect([top.menuList?.isOpen, sub.menuList?.isOpen]).toEqual([true, false]);
      expect(document.activeElement?.id).toBe('sub-btn');

      await userEvent.keyboard('{Escape}');
      expect(top.menuList?.isOpen).toBe(false);
      expect(document.activeElement?.id).toBe('top-btn');
    });

    it('does not depend on the order the menus were mounted in', async () => {
      const { top, sub, focus } = await renderNested();
      // The parent is now mounted after its submenu.
      top.$unmount();
      await top.$mount();
      top.open();
      sub.open();
      focus('sub-link');

      await userEvent.keyboard('{Escape}');

      expect([top.menuList?.isOpen, sub.menuList?.isOpen]).toEqual([true, false]);
    });

    it('closes the submenu without moving a focus that is outside of it', async () => {
      const { top, sub, focus } = await renderNested();
      top.open();
      sub.open();
      focus('top-link');

      await userEvent.keyboard('{Escape}');

      expect([top.menuList?.isOpen, sub.menuList?.isOpen]).toEqual([true, false]);
      expect(document.activeElement?.id).toBe('top-link');
    });

    it('closes one level per press in hover mode', async () => {
      const { top, sub } = await renderNested('hover');
      top.open();
      sub.open();

      await userEvent.keyboard('{Escape}');
      expect([top.menuList?.isOpen, sub.menuList?.isOpen]).toEqual([true, false]);

      await userEvent.keyboard('{Escape}');
      expect(top.menuList?.isOpen).toBe(false);
    });

    it('closes the last opened of two independent menus', async () => {
      const a = await render();
      const b = await render();
      b.menu.open();
      a.menu.open();

      await userEvent.keyboard('{Escape}');
      expect([a.menu.menuList?.isOpen, b.menu.menuList?.isOpen]).toEqual([false, true]);

      await userEvent.keyboard('{Escape}');
      expect(b.menu.menuList?.isOpen).toBe(false);
    });

    it('gives the key to the menu behind one that is closed another way or unmounted', async () => {
      const a = await render();
      const b = await render();
      const c = await render();
      a.menu.open();
      b.menu.open();
      c.menu.open();
      b.menu.menuList?.close();
      c.menu.$unmount();

      await userEvent.keyboard('{Escape}');
      expect(a.menu.menuList?.isOpen).toBe(false);
    });

    it('returns to the front when it opens again', async () => {
      const a = await render();
      const b = await render();
      a.menu.open();
      b.menu.open();
      a.menu.close();
      a.menu.open();

      await userEvent.keyboard('{Escape}');
      expect([a.menu.menuList?.isOpen, b.menu.menuList?.isOpen]).toEqual([false, true]);
    });
  });

  describe('Tab', () => {
    it.each([
      ['Tab', 'sub-link', '{Tab}', 'outside'],
      ['Shift+Tab', 'top-btn', '{Shift>}{Tab}{/Shift}', 'before'],
    ])('closes every level when %s leaves the menu', async (_, from, keys, to) => {
      const { top, sub, focus } = await renderNested();
      top.open();
      sub.open();
      focus(from);

      await userEvent.keyboard(keys);

      expect([top.menuList?.isOpen, sub.menuList?.isOpen]).toEqual([false, false]);
      expect(document.activeElement?.id).toBe(to);
    });

    it('keeps the menu open while the focus moves inside it', async () => {
      const { top, sub, focus } = await renderNested();
      top.open();
      sub.open();
      focus('top-btn');

      const visited: string[] = [];
      for (let press = 0; press < 3; press += 1) {
        await userEvent.keyboard('{Tab}');
        visited.push(document.activeElement!.id);
        expect([top.menuList?.isOpen, sub.menuList?.isOpen]).toEqual([true, true]);
      }
      expect(visited).toEqual(['top-link', 'sub-btn', 'sub-link']);
    });

    it('closes a submenu, not its parent, when the focus goes back to the parent list', async () => {
      const { top, sub, focus } = await renderNested();
      top.open();
      sub.open();
      focus('sub-btn');

      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');

      expect(document.activeElement?.id).toBe('top-link');
      expect([top.menuList?.isOpen, sub.menuList?.isOpen]).toEqual([true, false]);
    });

    it('stays open when the focus leaves the page', async () => {
      const { top, focus } = await renderNested();
      top.open();
      focus('top-link');

      (document.activeElement as HTMLElement).blur();

      expect(top.menuList?.isOpen).toBe(true);
    });

    it('waits for the click when a pointer moves the focus out', async () => {
      const { root, top, focus } = await renderNested();
      const outside = root.querySelector<HTMLElement>('#outside')!;
      const onFocus = vi.fn(() => top.menuList?.isOpen);
      outside.addEventListener('focus', onFocus);
      top.open();
      focus('top-link');

      await userEvent.click(outside);

      expect(onFocus).toHaveReturnedWith(true);
      expect(top.menuList?.isOpen).toBe(false);
    });

    it('closes in hover mode, unless the pointer is still on the menu', async () => {
      const { top, sub, focus } = await renderNested('hover');
      top.open();
      sub.open();
      focus('sub-link');
      top.menuList!.$el.dispatchEvent(new MouseEvent('mouseenter'));

      await userEvent.keyboard('{Tab}');
      expect(document.activeElement?.id).toBe('outside');
      expect(top.menuList?.isOpen).toBe(true);

      top.menuList!.$el.dispatchEvent(new MouseEvent('mouseleave'));
      await settle();
      expect(top.menuList?.isOpen).toBe(false);

      top.open();
      focus('top-link');
      await userEvent.keyboard('{Shift>}{Tab}{Tab}{/Shift}');
      expect(document.activeElement?.id).toBe('before');
      expect(top.menuList?.isOpen).toBe(false);
    });
  });
});
