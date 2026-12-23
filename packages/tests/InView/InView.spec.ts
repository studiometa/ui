import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  Base,
  getInstance,
  registerComponents,
  registerManifest,
  type BaseConfig,
} from '@studiometa/js-toolkit';
import {
  captureDiagnostics,
  recordEvents,
  resetDom,
  settle,
  waitFor,
} from '@studiometa/js-toolkit/test';
import { Action } from '#private/Action/Action.js';
import { InView } from '#private/InView/InView.js';
import { InViewOnce } from '#private/InView/InViewOnce.js';

const OFFSCREEN = 'position:absolute;top:300vh;left:0;width:50px;height:50px';
const ONSCREEN = 'position:absolute;top:0;left:0;width:50px;height:50px';

/** Subclass that relies on the inherited mount strategy. */
class InViewSubclass extends InView {
  static config: BaseConfig = { name: 'InViewSubclass' };
}

registerComponents(InView, InViewOnce, InViewSubclass);

afterEach(resetDom);

/**
 * A bounded quiet period. Every *positive* wait in this file polls for the
 * event it expects, but an absence cannot be polled for — so the assertions
 * that nothing was emitted, and that nothing was instantiated, still need a
 * span long enough for the observer to have spoken if it were going to.
 */
async function quiet(): Promise<void> {
  for (let i = 0; i < 6; i += 1) {
    await settle();
  }
}

function render(name: string, style: string, attributes: Record<string, string> = {}) {
  const el = document.createElement('div');
  el.setAttribute('data-component', name);
  el.setAttribute('style', style);
  for (const [key, value] of Object.entries(attributes)) {
    el.setAttribute(key, value);
  }
  document.body.append(el);
  return el;
}

// Recorded on `document`, because the component may not exist before entry.
let log: ReturnType<typeof recordEvents>;

/** Only the order of the names is asserted here, so the payloads drop out. */
const types = () => log.events.map(({ type }) => type);

beforeEach(() => {
  log = recordEvents(document, 'in-view', 'out-of-view');
});

afterEach(() => {
  log.stop();
});

describe('InView', () => {
  it('emits `in-view` when the element enters the viewport', async () => {
    const el = render('InView', OFFSCREEN);
    await quiet();
    expect(types()).toEqual([]);

    el.setAttribute('style', ONSCREEN);
    await waitFor(() => log.events.length > 0);

    expect(types()).toEqual(['in-view']);
  });

  it('emits `out-of-view` when the element leaves the viewport', async () => {
    const el = render('InView', ONSCREEN);
    await waitFor(() => log.events.length > 0);

    el.setAttribute('style', OFFSCREEN);
    await waitFor(() => log.events.length > 1);

    expect(types()).toEqual(['in-view', 'out-of-view']);
  });

  it('re-emits `in-view` on each re-entry, from the same instance', async () => {
    const el = render('InView', ONSCREEN);
    await waitFor(() => log.events.length > 0);
    const instance = getInstance(el, 'InView');

    el.setAttribute('style', OFFSCREEN);
    await waitFor(() => log.events.length > 1);
    el.setAttribute('style', ONSCREEN);
    await waitFor(() => log.events.length > 2);

    expect(types()).toEqual(['in-view', 'out-of-view', 'in-view']);
    expect(getInstance(el, 'InView')).toBe(instance);
  });

  it('does not instantiate the component until it is first seen', async () => {
    const el = render('InView', OFFSCREEN);
    await quiet();

    expect(getInstance(el, 'InView')).toBeUndefined();
  });
});

describe('InViewOnce', () => {
  it('emits `in-view` when the element enters the viewport', async () => {
    const el = render('InViewOnce', OFFSCREEN);
    await quiet();

    el.setAttribute('style', ONSCREEN);
    await waitFor(() => log.events.length > 0);

    expect(types()).toEqual(['in-view']);
  });

  it('never emits `out-of-view`, and does not re-emit on a later entry', async () => {
    const el = render('InViewOnce', ONSCREEN);
    await waitFor(() => log.events.length > 0);

    el.setAttribute('style', OFFSCREEN);
    await quiet();
    el.setAttribute('style', ONSCREEN);
    await quiet();

    expect(types()).toEqual(['in-view']);
  });

  it('stays mounted after leaving the viewport', async () => {
    const el = render('InViewOnce', ONSCREEN);
    const instance = await waitFor(() => getInstance(el, 'InViewOnce'));

    el.setAttribute('style', OFFSCREEN);
    await quiet();

    expect(instance?.$isMounted).toBe(true);
  });

  it('still emits `out-of-view` never, when the element is removed from the DOM', async () => {
    const el = render('InViewOnce', ONSCREEN);
    await waitFor(() => log.events.length > 0);

    el.remove();
    await quiet();

    expect(types()).toEqual(['in-view']);
  });
});

describe('mount strategy gaps found by the port', () => {
  /** The root margin is part of the strategy string used before instantiation. */
  it('accepts a rootMargin in the per-element strategy', async () => {
    const el = render('InView', OFFSCREEN, { 'data-mount': 'in-view:400px' });
    await quiet();
    expect(types()).toEqual([]);

    el.setAttribute('style', ONSCREEN);
    await waitFor(() => log.events.length > 0);

    expect(types()).toEqual(['in-view']);
    expect(getInstance(el, 'InView')?.$isMounted).toBe(true);
  });

  /** Subclasses must inherit the resolved mount strategy. */
  it('inherits the mount strategy in a subclass that declares its own config', async () => {
    const el = render('InViewSubclass', OFFSCREEN);
    await quiet();

    expect(getInstance(el, 'InViewSubclass')).toBeUndefined();
  });
});

describe('the strategy is per element, which the decorator never was', () => {
  class Eager extends Base {
    static config: BaseConfig = { name: 'InViewEagerProbe' };
    mounts = 0;
    mounted(): void {
      this.mounts += 1;
    }
  }
  registerComponents(Eager);

  it('lets `data-mount` override the class default on one element', async () => {
    const el = render('InView', OFFSCREEN, { 'data-mount': 'eager' });
    await waitFor(() => getInstance(el, 'InView')?.$isMounted);

    expect(getInstance(el, 'InView')?.$isMounted).toBe(true);
    expect(types()).toEqual(['in-view']);
  });

  it('lets `data-mount="in-view"` give the strategy to a component that never asked', async () => {
    const el = render('InViewEagerProbe', OFFSCREEN, { 'data-mount': 'in-view' });
    await quiet();
    expect(getInstance(el, 'InViewEagerProbe')).toBeUndefined();

    el.setAttribute('style', ONSCREEN);
    await waitFor(() => getInstance(el, 'InViewEagerProbe'));
    expect((getInstance(el, 'InViewEagerProbe') as Eager | undefined)?.mounts).toBe(1);
  });
});

describe('the components sharing the element', () => {
  let count = 0;

  /**
   * An `Action` and a component to call, both imported through a manifest when
   * the test decides. The imports stand for the arbitrary order in which the
   * components of one element mount: holding one back is what makes the order
   * certain. The names are new each time, because a name registers only once.
   */
  function defineLazyPair() {
    count += 1;
    const actionName = `LazyAction${count}`;
    const probeName = `LazyProbe${count}`;

    class LazyAction extends Action {
      static config: BaseConfig = { name: actionName };
    }
    class LazyProbe extends Base {
      static config: BaseConfig = { name: probeName };
      calls = 0;
      fn(): void {
        this.calls += 1;
      }
    }

    const action = Promise.withResolvers<typeof LazyAction>();
    const probe = Promise.withResolvers<typeof LazyProbe>();
    registerManifest({ [actionName]: () => action.promise, [probeName]: () => probe.promise });

    return {
      actionName,
      probeName,
      importAction: () => action.resolve(LazyAction),
      importProbe: () => probe.resolve(LazyProbe),
      callsOn: (el: Element) => getInstance<LazyProbe>(el, probeName)?.calls,
    };
  }

  describe.each(['InView', 'InViewOnce'])('%s', (name) => {
    it('reaches an `Action` and its target that both mount after it', async () => {
      const pair = defineLazyPair();
      const diagnostics = captureDiagnostics();

      try {
        const el = render(`${pair.actionName} ${name} ${pair.probeName}`, ONSCREEN, {
          'data-on:in-view': `${pair.probeName}.fn()`,
        });
        await waitFor(() => getInstance(el, name)?.$isMounted);
        expect(getInstance(el, pair.actionName)).toBeUndefined();

        pair.importAction();
        pair.importProbe();
        await waitFor(() => pair.callsOn(el), { message: 'Expected the effect to run.' });
        await quiet();

        expect(pair.callsOn(el)).toBe(1);
        expect(types()).toEqual(['in-view']);
        expect(diagnostics.codes).toEqual([]);
      } finally {
        diagnostics.stop();
      }
    });

    it('reaches a target that mounts after both it and the `Action`', async () => {
      const pair = defineLazyPair();
      const diagnostics = captureDiagnostics();

      try {
        pair.importAction();
        const el = render(`${pair.actionName} ${name} ${pair.probeName}`, OFFSCREEN, {
          'data-on:in-view': `${pair.probeName}.fn()`,
        });
        await waitFor(() => getInstance(el, pair.actionName)?.$isMounted);
        el.setAttribute('style', ONSCREEN);
        await waitFor(() => getInstance(el, name)?.$isMounted);
        expect(getInstance(el, pair.probeName)).toBeUndefined();

        pair.importProbe();
        await waitFor(() => pair.callsOn(el), { message: 'Expected the effect to run.' });
        await quiet();

        expect(pair.callsOn(el)).toBe(1);
        expect(types()).toEqual(['in-view']);
        expect(diagnostics.codes).toEqual([]);
      } finally {
        diagnostics.stop();
      }
    });
  });
});

describe('while the DOM has not settled', () => {
  let count = 0;

  /** Keep the DOM unsettled with an eager import that ends on `release()`. */
  function holdSettlement() {
    count += 1;
    const name = `Held${count}`;
    class Held extends Base {
      static config: BaseConfig = { name };
    }
    const held = Promise.withResolvers<typeof Held>();
    registerManifest({ [name]: () => held.promise });
    const el = render(name, OFFSCREEN);

    return async () => {
      held.resolve(Held);
      await waitFor(() => getInstance(el, name)?.$isMounted);
      await quiet();
    };
  }

  function mounted(el: Element, name: string) {
    return waitFor(() => getInstance(el, name)?.$isMounted);
  }

  function unmounted(el: Element, name: string) {
    return waitFor(() => getInstance(el, name)?.$isMounted === false);
  }

  it.each(['InView', 'InViewOnce'])('holds the `in-view` of %s back', async (name) => {
    const release = holdSettlement();
    const el = render(name, ONSCREEN);
    await mounted(el, name);
    await quiet();
    expect(types()).toEqual([]);

    await release();
    expect(types()).toEqual(['in-view']);
  });

  it('emits neither event when the element leaves the viewport meanwhile', async () => {
    const release = holdSettlement();
    const el = render('InView', ONSCREEN);
    await mounted(el, 'InView');
    el.setAttribute('style', OFFSCREEN);
    await unmounted(el, 'InView');

    await release();
    expect(types()).toEqual([]);

    // The dropped crossing leaves nothing behind: the next one is complete.
    el.setAttribute('style', ONSCREEN);
    await waitFor(() => log.events.length > 0);
    el.setAttribute('style', OFFSCREEN);
    await waitFor(() => log.events.length > 1);
    expect(types()).toEqual(['in-view', 'out-of-view']);
  });

  it('emits `in-view` once when the element leaves and comes back meanwhile', async () => {
    const release = holdSettlement();
    const el = render('InView', ONSCREEN);
    await mounted(el, 'InView');
    el.setAttribute('style', OFFSCREEN);
    await unmounted(el, 'InView');
    el.setAttribute('style', ONSCREEN);
    await mounted(el, 'InView');

    await release();
    expect(types()).toEqual(['in-view']);
  });

  it.each(['InView', 'InViewOnce'])(
    'emits nothing for %s when the element is removed meanwhile',
    async (name) => {
      const release = holdSettlement();
      const el = render(name, ONSCREEN);
      await mounted(el, name);
      el.remove();
      await unmounted(el, name);

      await release();
      expect(types()).toEqual([]);
    },
  );

  it.each(['InView', 'InViewOnce'])(
    'emits `in-view` once for %s when the element is removed and inserted again meanwhile',
    async (name) => {
      const release = holdSettlement();
      const el = render(name, ONSCREEN);
      await mounted(el, name);
      el.remove();
      await unmounted(el, name);
      document.body.append(el);
      await mounted(el, name);

      await release();
      expect(types()).toEqual(['in-view']);
    },
  );

  it('still emits the `in-view` of an InViewOnce that has left the viewport', async () => {
    const release = holdSettlement();
    const el = render('InViewOnce', ONSCREEN);
    await mounted(el, 'InViewOnce');
    el.setAttribute('style', OFFSCREEN);

    await release();
    expect(types()).toEqual(['in-view']);
  });
});

describe('a remount after the event', () => {
  it.each([
    ['InView', ['in-view', 'out-of-view', 'in-view']],
    ['InViewOnce', ['in-view', 'in-view']],
  ])('starts a new cycle for %s', async (name, expected) => {
    const el = render(name, ONSCREEN);
    await waitFor(() => log.events.length > 0);

    // `out-of-view` is emitted on the detached element, out of reach of the
    // recorder on `document`.
    const detached: string[] = [];
    el.addEventListener('out-of-view', () => detached.push('out-of-view'));
    el.remove();
    await waitFor(() => getInstance(el, name)?.$isMounted === false);
    document.body.append(el);
    await waitFor(() => log.events.length > 1);
    await quiet();

    expect([types()[0], ...detached, ...types().slice(1)]).toEqual(expected);
  });
});
