import { Base } from '@studiometa/js-toolkit/Base';
import { getInstances } from '@studiometa/js-toolkit/getInstances';
import type { BaseConfig, BaseProps, ChildrenCollection } from '@studiometa/js-toolkit';
import type { TransitionOptions } from '@studiometa/js-toolkit/utils';
import { withTransition, type TransitionProps } from '../decorators/withTransition.js';
import type { Menu } from './Menu.js';

const FOCUSABLE_ELEMENTS = [
  'a[href]:not([inert])',
  'area[href]:not([inert])',
  'input:not([disabled]):not([inert])',
  'select:not([disabled]):not([inert])',
  'textarea:not([disabled]):not([inert])',
  'button:not([disabled]):not([inert])',
  'iframe:not([inert])',
  'audio:not([inert])',
  'video:not([inert])',
  '[contenteditable]:not([inert])',
  '[tabindex]:not([inert])',
].join(',');

/**
 * The `tabindex` each element had before a closed list replaced it with `-1`,
 * `null` when it had none. An element is in here only while a list closes it.
 *
 * Shared by every list rather than kept per instance: a nested list can mount
 * after its parent has already closed its items, and it would otherwise record
 * the parent's `-1` as the authored value.
 */
const authoredTabIndexes = new WeakMap<HTMLElement, string | null>();

export type MenuListProps = BaseProps &
  TransitionProps & {
    $emits: TransitionProps['$emits'] & {
      'items-open': void;
      'items-close': void;
    };
  };

/** The nearest `MenuList` instance at or above `el`, or `null`. */
function closestMenuList(el: Element | null): MenuList | null {
  let node = el;
  while (node) {
    const instance = getInstances<MenuList>(node).find((i) => i.$config.name === 'MenuList');
    if (instance) {
      return instance;
    }
    node = node.parentElement;
  }
  return null;
}

/**
 * The collapsible list child of a `Menu`. It mixes in `withTransition` to
 * animate its reveal, exposes `open()`, `close()` and `toggle()`, keeps
 * `aria-hidden` and the `tabindex` of its focusable elements in sync with
 * its visibility, recursively closes nested lists, and emits
 * `items-open`/`items-close`. When it closes with the focus inside, it gives
 * the focus back to the button of its `Menu`.
 *
 * A menu left open must stay visible, so `enterKeep`/`leaveKeep` are forced
 * rather than read from the markup. `$options` is a read-only view over
 * attributes with no override point, so the override lands on
 * `transitionOptions`, the declaration the mixin reads.
 *
 * @link https://ui.studiometa.dev/reference/items/Menu/
 */
export class MenuList<T extends BaseProps = BaseProps> extends withTransition(Base)<
  MenuListProps & T
> {
  static config: BaseConfig = {
    name: 'MenuList',
    components: { MenuList },
  };

  isOpen = false;

  isHover = false;

  __lists: ChildrenCollection<MenuList> = this.$watchChildren<MenuList>('MenuList');

  /** Keep both end states, whatever the markup asked for. */
  get transitionOptions(): TransitionOptions {
    return { ...super.transitionOptions, enterKeep: true, leaveKeep: true };
  }

  mounted(): void {
    this.$el.setAttribute('aria-hidden', 'true');
    this.__updateTabIndexes('close');
  }

  onMouseenter(): void {
    this.isHover = true;
  }

  onMouseleave(): void {
    this.isHover = false;
  }

  /** Display the menu items. */
  open(): void {
    if (this.isOpen) {
      return;
    }

    this.__updateTabIndexes('open');
    this.$el.setAttribute('aria-hidden', 'false');
    this.isOpen = true;
    void this.enter();
    this.$emit('items-open');
  }

  /** Hide the menu items. */
  close(): void {
    if (!this.isOpen) {
      return;
    }

    // Before the nested lists close, so the focus goes straight to the button
    // that stays visible rather than through one inside this list.
    this.__releaseFocus();

    for (const list of this.__lists) {
      list.close();
    }

    this.$el.setAttribute('aria-hidden', 'true');
    this.__updateTabIndexes('close');
    this.isOpen = false;
    void this.leave();
    this.$emit('items-close');
  }

  toggle(): Promise<void> {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
    return Promise.resolve();
  }

  /**
   * Move the focus out of the list, to the button of the `Menu` that owns it.
   * The focus is only dropped when there is no such button or when it cannot
   * take the focus: it must never stay in an `aria-hidden` list.
   * @private
   */
  __releaseFocus(): void {
    if (!this.$el.contains(document.activeElement)) {
      return;
    }

    this.$closest<Menu>('Menu')?.menuBtn?.$el.focus();

    if (this.$el.contains(document.activeElement)) {
      (document.activeElement as HTMLElement).blur();
    }
  }

  /**
   * Take this list's own focusable elements out of the tab sequence, or give
   * them their authored `tabindex` back, nested lists excluded.
   * @private
   */
  __updateTabIndexes(mode: 'open' | 'close' = 'open'): void {
    for (const item of this.$el.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENTS)) {
      if (closestMenuList(item.parentElement) !== this) {
        continue;
      }

      const current = item.getAttribute('tabindex');

      if (mode === 'close') {
        // A list can close items that are already closed: our own `-1` is not
        // an authored value.
        if (!authoredTabIndexes.has(item) || current !== '-1') {
          authoredTabIndexes.set(item, current);
        }
        item.setAttribute('tabindex', '-1');
        continue;
      }

      const authored = authoredTabIndexes.get(item);
      authoredTabIndexes.delete(item);

      // `undefined` is an item added since the list closed, and another value
      // than `-1` was written since then: both are the author's.
      if (authored === undefined || current !== '-1') {
        continue;
      }

      if (authored === null) {
        item.removeAttribute('tabindex');
      } else {
        item.setAttribute('tabindex', authored);
      }
    }
  }
}
