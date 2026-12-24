import { Base } from '@studiometa/js-toolkit/Base';
import { emitExtendable } from '@studiometa/js-toolkit/emitExtendable';
import { withKey } from '@studiometa/js-toolkit/withKey';
import type { ChildrenCollection, ExtendableDetail, KeyProps } from '@studiometa/js-toolkit';
import { Transition, type Transitionable } from '../Transition/Transition.js';
import { ViewTransition } from '../ViewTransition/ViewTransition.js';
import { Sheet } from '../Sheet/Sheet.js';
import { onEscape } from '@studiometa/js-toolkit/utils/onEscape';
import { saveActiveElement } from '@studiometa/js-toolkit/utils/saveActiveElement';
import { trapFocus } from '@studiometa/js-toolkit/utils/trapFocus';
import { untrapFocus } from '@studiometa/js-toolkit/utils/untrapFocus';
import { lockScroll } from '@studiometa/js-toolkit/utils/lockScroll';

export interface DialogProps {
  $el: HTMLDialogElement;
  $options: {
    /**
     * Open as a modal (`showModal()`) or not (`show()`). A modal dialog gets
     * a native focus trap, background `inert` and focus restore for free.
     */
    modal: boolean;
    /**
     * Trap the focus by hand and close on Escape — only meaningful on the
     * non-modal path, where the platform does neither.
     */
    trapFocus: boolean;
    /** Lock the document scroll while open. */
    scrollLock: boolean;
  };
  /**
   * Both lifecycle events are **extendable**: they bubble, and their `detail`
   * carries the `waitUntil()` of core's {@link emitExtendable}. They are
   * dispatched by that helper rather than by `$emit()`, so they are declared
   * here for their payload rather than to widen what `$emit()` accepts.
   */
  $emits: { open: ExtendableDetail; close: ExtendableDetail };
}

/**
 * Headless native dialog with optional modality, focus trapping, scroll lock,
 * and child transitions.
 *
 * ## The two things that hold the dialog open
 *
 * 1. **Declared children.** Every `Transition`, `ViewTransition` and `Sheet`
 *    inside the dialog gets `enter()` on open and `leave()` on close.
 * 2. **The extendable `open`/`close` events.** Any listener can register work
 *    with `event.detail.waitUntil()`, which is how a component that is not a
 *    declared child — or plain JavaScript — joins the choreography.
 *
 * The two never overlap. The events are dispatched on the dialog element and
 * **bubble upwards**, so a declared child never receives them and cannot
 * register itself twice. Both mechanisms start in the same tick and are
 * awaited by a single `Promise.all`, so they run concurrently rather than in
 * sequence, and neither can outrun the other.
 */
export class Dialog extends withKey(Base)<DialogProps> {
  static config = {
    name: 'Dialog',
    components: { Transition, ViewTransition, Sheet },
    options: {
      modal: { type: Boolean, default: true },
      trapFocus: { type: Boolean, default: true },
      scrollLock: { type: Boolean, default: true },
    },
  };

  /**
   * Releases this dialog's hold on the page scroll.
   *
   * A field rather than a style write, because the page scroll is shared: a
   * dialog opened from inside a drawer must not put the scroll back when it
   * closes while the drawer is still open. It is released on close and again
   * on unmount — the release is idempotent, and a dialog unmounted while open
   * would otherwise leak its lock for the life of the page.
   */
  __releaseScroll: (() => void) | null = null;

  /**
   * Takes this dialog out of the shared Escape order. Idempotent, like the
   * release of the scroll.
   * @private
   */
  __releaseEscape: (() => void) | null = null;

  /**
   * Whether `open()` ran and nothing has cleaned up after it yet.
   * @private
   */
  __needsCleanUp = false;

  /**
   * What had the focus when `open()` started to trap it by hand.
   * @private
   */
  __focusedBefore: Element | null = null;

  /**
   * The in-flight `close()` run, so concurrent calls await the same
   * choreography instead of racing it.
   *
   * The window is wide now that an extension can hold the close open for as
   * long as it likes: without this, a second `close()` — the Escape key while
   * a button click is still animating out — would emit `close` again, run
   * every `leave()` again and release the scroll twice.
   * @private
   */
  __closing: Promise<void> | null = null;

  /**
   * Stop waiting for the choreography of the in-flight `close()` run.
   * @private
   */
  __abandonClosing: (() => void) | null = null;

  transitionChildren: ChildrenCollection<Transition> =
    this.$watchChildren<Transition>('Transition');

  viewTransitionChildren: ChildrenCollection<ViewTransition> =
    this.$watchChildren<ViewTransition>('ViewTransition');

  sheetChildren: ChildrenCollection<Sheet> = this.$watchChildren<Sheet>('Sheet');

  get transitions(): Transitionable[] {
    return [
      ...this.transitionChildren.items,
      ...this.viewTransitionChildren.items,
      ...this.sheetChildren.items,
    ];
  }

  get isOpen(): boolean {
    return this.$el.open;
  }

  /** Trap the tabulation by hand: a modal dialog gets the trap natively. */
  keyed({ event, isDown }: KeyProps): void {
    if (!event || !isDown || this.$options.modal || !this.$options.trapFocus || !this.$el.open) {
      return;
    }
    trapFocus(this.$el, event);
  }

  /**
   * Route native cancellation through `close()` so cleanup and transitions run.
   *
   * Escape gets here through `__requestClose()`. The browser still sends its own
   * event for the requests that have no key, like the back gesture on Android.
   *
   * Only the event of the dialog itself is a request to close: a file input
   * sends a bubbling `cancel` when the user dismisses its picker.
   */
  onCancel(event: Event): void {
    if (event.target !== this.$el) {
      return;
    }

    event.preventDefault();
    void this.close();
  }

  async open(): Promise<void> {
    if (this.$el.open) {
      return;
    }

    // The browser can have closed the dialog without its `close` event having
    // arrived yet: what the previous `open()` holds would leak.
    this.__onNativeClose();

    if (this.$options.modal) {
      this.$el.showModal();
    } else {
      if (this.$options.trapFocus) {
        this.__focusedBefore = document.activeElement;
        saveActiveElement();
      }
      this.$el.show();
    }

    // A non-modal dialog that does not trap the focus is a part of the page like
    // any other: the user can leave it, and Escape may be for something else.
    if (this.$options.modal || this.$options.trapFocus) {
      this.__releaseEscape = onEscape(
        () => this.__requestClose(),
        () => this.$el.open,
      );
    }

    if (this.$options.scrollLock) {
      this.__releaseScroll = lockScroll();
    }

    // Not an `onClose()` method: a subclass that declares one for the
    // extendable event would silently replace the clean-up.
    this.$el.addEventListener('close', this.__onNativeClose);
    this.__needsCleanUp = true;

    // The native dialog is already painted: only this promise waits. The
    // helper dispatches synchronously, so both mechanisms start in this tick.
    await Promise.all([
      emitExtendable(this.$el, 'open'),
      ...this.transitions.map((transition) => transition.enter()),
    ]);
  }

  async close(): Promise<void> {
    if (!this.$el.open) {
      return;
    }

    // From here the next press is for the surface behind this one.
    this.__releaseEscape?.();

    if (!this.__closing) {
      const closing = this.__close().finally(() => {
        // A native close can have let a later run start before this one ends.
        if (this.__closing === closing) {
          this.__closing = null;
        }
      });
      this.__closing = closing;
    }

    return this.__closing;
  }

  /**
   * Run the closing choreography: announce the extendable `close` event and
   * run every transition child's `leave()`, await both — the dialog stays
   * painted while they play — then hide the native dialog and clean up.
   *
   * When the browser closes the dialog in the meantime, there is nothing left
   * to wait for: a CSS transition in a hidden dialog never ends.
   * @private
   */
  async __close(): Promise<void> {
    if (this.$options.modal) {
      window.addEventListener('keydown', this.__keepClosing);
    }

    let isAbandoned = false;
    const abandoned = new Promise<void>((resolve) => {
      this.__abandonClosing = () => {
        isAbandoned = true;
        resolve();
      };
    });

    await Promise.race([
      abandoned,
      Promise.all([
        emitExtendable(this.$el, 'close'),
        ...this.transitions.map((transition) => transition.leave()),
      ]),
    ]);

    // `__onNativeClose()` has cleaned up, and the dialog may be open again.
    if (isAbandoned) {
      return;
    }

    this.$el.close();

    if (!this.$options.modal && this.$options.trapFocus) {
      untrapFocus();
    }

    this.__cleanUp();
  }

  /**
   * Close on Escape, the way the browser asks a modal dialog to close.
   *
   * The shared order takes the key, so the browser does not send its `cancel`
   * event. A listener on that event, or a subclass that overrides `onCancel()`
   * to stay open, must still get it.
   * @private
   */
  __requestClose(): void {
    if (this.$options.modal) {
      this.$el.dispatchEvent(new Event('cancel', { cancelable: true }));
    } else {
      void this.close();
    }
  }

  /**
   * Stop Escape from cutting the closing choreography short.
   *
   * This dialog has left the shared order but is still painted, so the browser
   * would close it at once on another press or on the repeats of a held key. On
   * the window, after the shared order on the document: another surface can
   * still take the key.
   * @private
   */
  __keepClosing = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.__closing && this.$el.open) {
      event.preventDefault();
    }
  };

  /**
   * Clean up when the browser has closed the dialog without `close()`: a
   * `<form method="dialog">`, a direct `el.close()` or a forced close request.
   *
   * The state tells the native `close` event from the extendable one, which has
   * the same name: this dialog is still open when `close()` dispatches its
   * event or when a dialog inside this one bubbles its own, and closed when the
   * native event arrives. After `close()`, there is nothing left to clean up.
   * @private
   */
  __onNativeClose = (): void => {
    if (this.$el.open || !this.__needsCleanUp) {
      return;
    }

    this.__cleanUp();

    // The browser gives the focus back itself. This forgets the saved element,
    // and must not take the focus from where the page has moved it since.
    if (
      !this.$options.modal &&
      this.$options.trapFocus &&
      [this.__focusedBefore, document.body, null].includes(document.activeElement)
    ) {
      untrapFocus();
    }

    if (this.__closing) {
      this.__abandonClosing?.();
      this.__closing = null;
      return;
    }

    // Too late to be seen, but the children must not stay in their entered
    // state: the next `open()` enters them again.
    for (const transition of this.transitions) {
      void transition.leave();
    }
  };

  /**
   * Release what `open()` holds on the page.
   * @private
   */
  __cleanUp(): void {
    this.__needsCleanUp = false;
    this.$el.removeEventListener('close', this.__onNativeClose);
    window.removeEventListener('keydown', this.__keepClosing);
    this.__releaseEscape?.();
    this.__releaseEscape = null;
    this.__releaseScroll?.();
    this.__releaseScroll = null;
  }

  /** A dialog unmounted while open still owes the page its scroll. */
  unmounted(): void {
    this.__cleanUp();
  }

  toggle(): Promise<void> {
    return this.$el.open ? this.close() : this.open();
  }
}

/**
 * The main component of a family is also its default export, which is how its
 * own subpath (`@studiometa/ui/Dialog`) has always exposed it. Family members
 * and sub-components carry only their named export.
 */
export default Dialog;
