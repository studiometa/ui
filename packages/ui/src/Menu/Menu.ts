import { Base } from '@studiometa/js-toolkit/Base';
import { useKey } from '@studiometa/js-toolkit/useKey';
import { withKey } from '@studiometa/js-toolkit/withKey';
import type {
  BaseConfig,
  BaseProps,
  ChildrenCollection,
  DelegatedEvent,
  GlobalEvent,
  KeyProps,
} from '@studiometa/js-toolkit';
import { defaultScheduler } from '@studiometa/js-toolkit/defaultScheduler';
import { MenuBtn } from './MenuBtn.js';
import { MenuList } from './MenuList.js';

export type MenuProps = BaseProps & {
  $options: { mode: 'click' | 'hover' };
};

/**
 * A disclosure menu orchestrating a `MenuBtn` toggle button and a
 * collapsible `MenuList`. The `mode` option chooses whether it opens on
 * click or on hover, and it wires up ARIA attributes, keyboard handling
 * (Enter/Escape), dismissal when a click or Tab goes outside, and mutual closing
 * of sibling submenus.
 *
 * `menuBtn`/`menuList` filter their `$watchChildren` collections down to the
 * child whose nearest `Menu` ancestor is this one, because a nested submenu's
 * own button and list would otherwise match too.
 *
 * A child carries no ordering guarantee relative to its parent, so
 * `$watchChildren`'s `added` callback — not `mounted()` — is where the button
 * and the list are wired up, and a `Menu` with no list is inert rather than a
 * hard failure.
 *
 * @link https://ui.studiometa.dev/reference/items/Menu/
 */
export class Menu<T extends BaseProps = BaseProps> extends withKey(Base)<MenuProps & T> {
  static config: BaseConfig = {
    name: 'Menu',
    components: { MenuBtn, MenuList },
    options: { mode: { type: String, default: 'click' } },
  };

  /**
   * Whether the `Enter` being held was pressed away from the button. When it
   * closes the menu from inside the list, the focus is back on the button by
   * the time the key is released, and that release must not reopen the menu.
   * @private
   */
  __ignoreEnter = false;

  menuBtns: ChildrenCollection<MenuBtn> = this.$watchChildren<MenuBtn>('MenuBtn', {
    added: (btn) => {
      if (btn.$closest('Menu') === this) {
        btn.$el.setAttribute('aria-controls', this.$id);
        btn.$el.setAttribute('aria-expanded', String(Boolean(this.menuList?.isOpen)));
      }
    },
  });

  menuLists: ChildrenCollection<MenuList> = this.$watchChildren<MenuList>('MenuList', {
    added: (list) => {
      if (list.$closest('Menu') === this) {
        list.$el.setAttribute('id', this.$id);
        list.close();
      }
    },
  });

  /** The `MenuBtn` this `Menu` owns, a nested submenu's own button excluded. */
  get menuBtn(): MenuBtn | undefined {
    return this.menuBtns.items.find((btn) => btn.$closest('Menu') === this);
  }

  /** The `MenuList` this `Menu` owns, a nested submenu's own list excluded. */
  get menuList(): MenuList | undefined {
    return this.menuLists.items.find((list) => list.$closest('Menu') === this);
  }

  get shouldReactOnClick(): boolean {
    return this.$options.mode === 'click';
  }

  get isHover(): boolean {
    return Boolean(this.menuBtn?.isHover || this.menuList?.isHover);
  }

  keyed({ ENTER, ESC, isUp, triggered }: KeyProps): void {
    const isBtnFocused = document.activeElement === this.menuBtn?.$el;

    if (!isUp) {
      if (ENTER && triggered === 1) {
        this.__ignoreEnter = !isBtnFocused;
      }
      return;
    }

    if (ESC) {
      this.__closeInnermost();
      return;
    }

    if (!this.shouldReactOnClick && ENTER && isBtnFocused && !this.__ignoreEnter) {
      this.toggle();
    }
  }

  /**
   * Close when Tab moves the focus out of the whole menu, nested menus included.
   *
   * Only Tab: a pointer moves the focus on press, and closing the list there
   * could shift the page under it before the click lands. `onDocumentClick()`
   * closes the menu in that case. A `null` target is not a move, the focus left
   * the page. In hover mode a hovered menu stays open until the pointer leaves.
   */
  onFocusout({ relatedTarget }: FocusEvent): void {
    // Read from the service and not from `keyed()`: a focus trap can move the
    // focus before this instance has received the key.
    const { TAB, isDown } = useKey().props();

    if (
      TAB &&
      isDown &&
      relatedTarget &&
      !this.$el.contains(relatedTarget as Node) &&
      (this.shouldReactOnClick || !this.isHover)
    ) {
      this.close();
    }
  }

  onDocumentClick({ event }: GlobalEvent<MouseEvent>): void {
    if (this.shouldReactOnClick && !this.$el.contains(event.target as Node)) {
      this.close();
    }
  }

  onMenuBtnClick({ event, target }: DelegatedEvent<MenuBtn>): void {
    if (!this.shouldReactOnClick || target.$closest('Menu') !== this) {
      return;
    }
    event.preventDefault();
    this.toggle();
  }

  onMenuBtnMouseenter({ target }: DelegatedEvent<MenuBtn>): void {
    if (target === this.menuBtn && !this.shouldReactOnClick) {
      this.open();
    }
  }

  onMenuBtnMouseleave(): void {
    this.__closeIfNotHoveredOnNextTurn();
  }

  onMenuListMouseleave(): void {
    this.__closeIfNotHoveredOnNextTurn();
  }

  onMenuListItemsOpen({ target }: DelegatedEvent<MenuList>): void {
    this.__updateExpanded(target);

    for (const list of this.menuLists) {
      if (!list.$el.contains(target.$el)) {
        list.close();
      }
    }
  }

  onMenuListItemsClose({ target }: DelegatedEvent<MenuList>): void {
    this.__updateExpanded(target);
  }

  close(): void {
    this.menuList?.close();
  }

  open(): void {
    this.menuList?.open();
  }

  toggle(): void {
    void this.menuList?.toggle();
  }

  /**
   * Close the deepest open level only, so each Escape goes one level up.
   *
   * Every `Menu` receives the key, in no guaranteed order. Only the outermost
   * one acts, for its whole tree: a parent deciding for itself could see its
   * submenu already closed by the same press, and close too.
   * @private
   */
  __closeInnermost(): void {
    if (this.$closest('Menu')) {
      return;
    }

    const opened = [this, ...this.$query<Menu>('Menu')].filter((menu) => menu.menuList?.isOpen);

    for (const menu of opened) {
      if (!opened.some((other) => other !== menu && menu.$el.contains(other.$el))) {
        menu.close();
      }
    }
  }

  /**
   * Sync `aria-expanded` on the button when `list` is this `Menu`'s own list.
   * The list emits on every open and close, whatever closed it: Escape, an
   * outside click, a sibling or a parent list.
   * @private
   */
  __updateExpanded(list: MenuList): void {
    if (list.$closest('Menu') === this) {
      this.menuBtn?.$el.setAttribute('aria-expanded', String(list.isOpen));
    }
  }

  /** @private */
  __closeIfNotHoveredOnNextTurn(): void {
    if (this.shouldReactOnClick) {
      return;
    }

    defaultScheduler.background(() => {
      if (this.$isMounted && !this.isHover) {
        this.close();
      }
    });
  }
}

/**
 * The main component of a family is also its default export, which is how its
 * own subpath (`@studiometa/ui/Menu`) has always exposed it. Family members
 * and sub-components carry only their named export.
 */
export default Menu;
