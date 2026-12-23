import { afterEach, describe, expect, it } from 'vitest';
import {
  Base,
  getInstance,
  registerComponents,
  registerManifest,
  type BaseConfig,
} from '@studiometa/js-toolkit';
import { recordEvents, resetDom, settle, waitFor } from '@studiometa/js-toolkit/test';
import { Action } from '#private/Action/Action.js';
import { CarouselPlay } from '#private/Carousel/CarouselPlay.js';
import { TimerProgress } from '#private/Timer/TimerProgress.js';
import { Timer } from '#private/Timer/Timer.js';

registerComponents(Timer, TimerProgress, CarouselPlay);

afterEach(resetDom);

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Creates the element and starts recording events on it before mounting
 * settles: the `timer-start` of the autostart fires as soon as the DOM has
 * settled, which a listener attached only after `await settle()` could miss.
 */
function renderUnmounted(attributes = ''): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = `<div data-component="Timer" ${attributes}></div>`;
  document.body.append(root);
  return root.firstElementChild as HTMLElement;
}

async function render(attributes = ''): Promise<{ el: HTMLElement; instance: Timer }> {
  const el = renderUnmounted(attributes);
  await settle();
  return { el, instance: getInstance<Timer>(el, 'Timer')! };
}

/** Only the order of the names is asserted here, so the payloads drop out. */
function record(el: HTMLElement, ...types: string[]): () => string[] {
  const log = recordEvents(el, ...types);
  return () => log.events.map(({ type }) => type);
}

describe('Timer', () => {
  it('starts on mount by default, then ends after the delay', async () => {
    const el = renderUnmounted('data-option-delay="0.02"');
    const events = record(el, 'timer-start', 'timer-end');
    await settle();

    await wait(60);

    expect(events()).toEqual(['timer-start', 'timer-end']);
  });

  it('does not start on mount when autostart is disabled', async () => {
    const { el, instance } = await render('data-option-delay="0.02" data-option-no-autostart');
    const events = record(el, 'timer-start', 'timer-end');

    await wait(60);
    expect(events()).toEqual([]);

    instance.start();
    await wait(60);
    expect(events()).toEqual(['timer-start', 'timer-end']);
  });

  it('pauses and resumes, preserving the remaining time', async () => {
    const { el, instance } = await render('data-option-delay="0.1" data-option-no-autostart');
    const events = record(el, 'timer-pause', 'timer-resume', 'timer-end');

    instance.start();
    await wait(30);
    instance.pause();
    const remainingAtPause = instance.remaining;

    await wait(50);
    expect(events()).toEqual(['timer-pause']);
    expect(instance.timerId).toBeNull();

    instance.resume();
    expect(events()).toEqual(['timer-pause', 'timer-resume']);
    expect(instance.remaining).toBeCloseTo(remainingAtPause, 0);

    await wait(120);
    expect(events()).toEqual(['timer-pause', 'timer-resume', 'timer-end']);
  });

  it('is a no-op to pause an idle timer or resume a running one', async () => {
    const { el, instance } = await render('data-option-delay="0.1"');
    const events = record(el, 'timer-pause', 'timer-resume');

    instance.resume();
    expect(events()).toEqual([]);

    instance.stop();
    instance.pause();
    expect(events()).toEqual([]);
  });

  it('stops without completing', async () => {
    const { el, instance } = await render('data-option-delay="0.02"');
    const events = record(el, 'timer-stop', 'timer-end');

    instance.stop();
    await wait(60);

    expect(events()).toEqual(['timer-stop']);
    expect(instance.remaining).toBe(0);
  });

  it('restarts from the beginning', async () => {
    const { el, instance } = await render('data-option-delay="0.1" data-option-no-autostart');
    const events = record(el, 'timer-start');

    instance.start();
    await wait(30);
    instance.restart();

    expect(events()).toEqual(['timer-start', 'timer-start']);
    expect(instance.remaining).toBeCloseTo(100, 0);
  });

  it('re-arms itself and emits timer-tick when repeat is set', async () => {
    // Assert the shape of one cycle, not how many fit in a fixed wait. A timer
    // set to repeat keeps going, so counting on a wall-clock window means the
    // result depends on machine speed: this asserted an exact four events and
    // saw seven on a CI runner roughly eight times slower than a laptop.
    const el = renderUnmounted('data-option-delay="0.15" data-option-repeat="true"');
    const events = record(el, 'timer-start', 'timer-end', 'timer-tick');
    await settle();

    await waitFor(() => events().length >= 4);

    expect(events().slice(0, 4)).toEqual(['timer-start', 'timer-end', 'timer-tick', 'timer-start']);
  });

  it('cancels the pending countdown when unmounted', async () => {
    const { el, instance } = await render('data-option-delay="0.02"');
    const events = record(el, 'timer-end');

    instance.$unmount();
    await wait(60);

    expect(events()).toEqual([]);
  });
});

describe('the `timer-start` of an automatic start', () => {
  let count = 0;

  /** Import an `Action` on `release()`, which keeps the DOM unsettled until then. */
  function defineLazyAction() {
    count += 1;
    const name = `LazyAction${count}`;
    class LazyAction extends Action {
      static config: BaseConfig = { name };
    }
    const action = Promise.withResolvers<typeof LazyAction>();
    registerManifest({ [name]: () => action.promise });
    return { name, release: () => action.resolve(LazyAction) };
  }

  async function renderHeld(component: string, delay: number, attributes = '') {
    const { name, release } = defineLazyAction();
    const root = document.createElement('div');
    root.innerHTML = `
      <div data-component="${name} ${component}" data-option-delay="${delay}" ${attributes}></div>`;
    const el = root.firstElementChild as HTMLElement;
    const events = record(
      el,
      'timer-start',
      'timer-progress',
      'timer-pause',
      'timer-resume',
      'timer-stop',
      'timer-end',
    );
    document.body.append(root);
    const instance = await waitFor(() => {
      const timer = getInstance<Timer>(el, component);
      return timer?.$isMounted ? timer : undefined;
    });

    return {
      el,
      events,
      instance: instance as Timer,
      async release() {
        release();
        await waitFor(() => getInstance<Base>(el, name)?.$isMounted);
        await settle();
        await settle();
      },
    };
  }

  it.each(['Timer', 'TimerProgress', 'CarouselPlay'])(
    'reaches an `Action` that mounts after a %s',
    async (component) => {
      const { el, release, events } = await renderHeld(
        component,
        10,
        'data-on:timer-start="$el.dataset.started = \'true\'"',
      );

      await release();
      await waitFor(() => el.dataset.started, { message: 'Expected the effect to run.' });

      expect(events().filter((type) => type === 'timer-start')).toHaveLength(1);
      expect(events()[0]).toBe('timer-start');
    },
  );

  it('does not hold the countdown back', async () => {
    const { events, instance, release } = await renderHeld('Timer', 10);

    expect(events()).toEqual([]);
    expect(instance.timerId).not.toBeNull();
    const { armedAt } = instance;

    await release();
    expect(events()).toEqual(['timer-start']);
    expect(instance.armedAt).toBe(armedAt);
  });

  it('comes before the `timer-end` of a delay that ends first', async () => {
    const { events, release } = await renderHeld('Timer', 0.01);
    await waitFor(() => events().includes('timer-end'));

    await release();
    expect(events()).toEqual(['timer-start', 'timer-end']);
  });

  it('comes before the first `timer-progress`', async () => {
    const { events, release } = await renderHeld('TimerProgress', 0.05);
    await waitFor(() => events().includes('timer-end'));

    await release();
    expect(events()).toEqual(['timer-start', 'timer-progress', 'timer-end']);
  });

  it.each([
    ['pause', ['timer-start', 'timer-pause']],
    ['stop', ['timer-start', 'timer-stop']],
    ['start', ['timer-start', 'timer-start']],
  ] as const)('comes before the event of a call to `%s()`', async (method, expected) => {
    const { events, instance, release } = await renderHeld('Timer', 10);

    instance[method]();
    expect(events()).toEqual(expected);

    await release();
    expect(events()).toEqual(expected);
  });

  it('keeps the remaining time of a countdown paused before the event', async () => {
    const { events, instance, release } = await renderHeld('Timer', 10);

    instance.pause();
    await release();
    expect(instance.paused).toBe(true);
    expect(instance.remaining).toBeGreaterThan(0);

    instance.resume();
    expect(events()).toEqual(['timer-start', 'timer-pause', 'timer-resume']);
  });

  it('is dropped when the timer unmounts first, and emitted once after a remount', async () => {
    const { el, events, instance, release } = await renderHeld('Timer', 10);

    const root = el.parentElement as HTMLElement;
    root.remove();
    await waitFor(() => !instance.$isMounted);
    expect(events()).toEqual([]);

    document.body.append(root);
    await waitFor(() => instance.$isMounted);

    await release();
    expect(events()).toEqual(['timer-start']);
  });

  it('is not emitted for a timer that stays unmounted', async () => {
    const { events, instance, release } = await renderHeld('Timer', 10);

    instance.$unmount();
    await release();

    expect(events()).toEqual([]);
  });
});
