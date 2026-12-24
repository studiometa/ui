import { afterEach, describe, expect, it } from 'vitest';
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
    menu.keyed({ ESC: true, ENTER: false, isUp: true } as never);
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

  it('closes on Escape', async () => {
    const { menu } = await render();
    menu.open();

    menu.keyed({ ESC: true, ENTER: false, isUp: true } as never);

    expect(menu.menuList?.isOpen).toBe(false);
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
    async function renderNested() {
      const root = await mount(`
        <div data-component="Menu" id="top">
          <button data-component="MenuBtn" id="top-btn">Top</button>
          <ul data-component="MenuList">
            <li><a href="#" id="top-link">Link</a></li>
            <li>
              <div data-component="Menu" id="sub">
                <button data-component="MenuBtn" id="sub-btn">Sub</button>
                <ul data-component="MenuList"><li><a href="#" id="sub-link">Deep</a></li></ul>
              </div>
            </li>
          </ul>
        </div>
        <button id="outside">Outside</button>`);
      return {
        root,
        top: getInstance<Menu>(root.querySelector('#top')!, 'Menu')!,
        sub: getInstance<Menu>(root.querySelector('#sub')!, 'Menu')!,
        focus: (id: string) => root.querySelector<HTMLElement>(`#${id}`)!.focus(),
      };
    }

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

      await userEvent.keyboard('{Escape}');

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
});
