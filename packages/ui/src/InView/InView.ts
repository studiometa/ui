import { Base } from '@studiometa/js-toolkit/Base';
import type { BaseConfig, BaseProps, Unsubscribe } from '@studiometa/js-toolkit';
import { whenMounted } from '../utils/mounted-event.js';

export type InViewProps = BaseProps & {
  $emits: {
    'in-view': void;
    'out-of-view': void;
  };
};

/**
 * With the default mount strategy, emits `in-view` on viewport entry and `out-of-view` on exit.
 * Use `in-view:<rootMargin>` to configure early mounting.
 *
 * `in-view` waits for the DOM to settle. The components of one element mount in
 * no fixed order, so an event emitted from `mounted()` could fire before the
 * `Action` sharing the element listens to it.
 */
export class InView extends Base<InViewProps> {
  static config: BaseConfig = {
    name: 'InView',
    mountStrategy: 'in-view',
  };

  /** The cancel of the pending `in-view`. */
  __cancelInView?: Unsubscribe;

  /** Whether `in-view` was emitted and `out-of-view` is due. */
  __isInView = false;

  mounted(): void {
    // Cancelled here as well as on unmount, because a subclass can override
    // `unmounted()` without calling `super`, as `InViewOnce` does.
    this.__cancelInView?.();
    this.__cancelInView = whenMounted(this, () => {
      this.__isInView = true;
      this.$emit('in-view');
    });
  }

  unmounted(): void {
    this.__cancelInView?.();

    // Gone before the DOM settled: `in-view` was never emitted.
    if (!this.__isInView) {
      return;
    }

    this.__isInView = false;
    this.$emit('out-of-view');
  }
}

/**
 * The main component of a family is also its default export, which is how its
 * own subpath (`@studiometa/ui/InView`) has always exposed it. Family members
 * and sub-components carry only their named export.
 */
export default InView;
