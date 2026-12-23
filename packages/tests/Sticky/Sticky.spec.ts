import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from '@vitest/browser/context';
import {
  getInstance,
  registerComponents,
  type InViewProps,
  type ScrollProps,
} from '@studiometa/js-toolkit';
import {
  captureDiagnostics,
  mount,
  recordEvents,
  resetDom,
  settle,
  waitFor,
} from '@studiometa/js-toolkit/test';
import { Sentinel } from '#private/Sentinel/index.js';
import { Sticky } from '#private/Sticky/Sticky.js';

registerComponents(Sticky, Sentinel);

afterEach(resetDom);

// A `Sentinel` is positioned out of flow in real markup (`absolute bottom-full`),
// so its programmatically set height never adds to the `Sticky` element's own size.
const SENTINEL = '<div data-component="Sentinel" style="position:absolute;bottom:100%"></div>';

function sticky(): string {
  return `
    <div data-component="Sticky">
      ${SENTINEL}
      <div data-ref="inner" style="height:50px"></div>
    </div>`;
}

function dispatchIntersected(sentinelEl: Element, isInView: boolean, y: number): void {
  const props: InViewProps = {
    isInView,
    entry: {
      isIntersecting: isInView,
      boundingClientRect: { y } as DOMRectReadOnly,
    } as IntersectionObserverEntry,
  };
  sentinelEl.dispatchEvent(new CustomEvent('intersected', { detail: props, bubbles: true }));
}

const BASE_SCROLL_PROPS: ScrollProps = {
  x: 0,
  y: 0,
  deltaX: 0,
  deltaY: 0,
  maxX: 0,
  maxY: 0,
  progressX: 0,
  progressY: 0,
  directionX: 0,
  directionY: 0,
  isScrolling: true,
};

describe('Sticky', () => {
  it('sizes its sentinel from the earlier instances sharing its relative ancestor', async () => {
    const root = await mount(`<div style="position:relative">${sticky()}${sticky()}</div>`);
    const [first, second] = root.querySelectorAll('[data-component="Sticky"]');
    const firstInstance = getInstance<Sticky>(first, 'Sticky')!;
    const secondInstance = getInstance<Sticky>(second, 'Sticky')!;

    expect(firstInstance.sentinel?.$el.style.height).toBe('1px');
    expect((first as HTMLElement).style.top).toBe('0px');
    expect((first as HTMLElement).style.zIndex).toBe('100');

    expect(secondInstance.sentinel?.$el.style.height).toBe('51px');
    expect((second as HTMLElement).style.top).toBe('50px');
    expect((second as HTMLElement).style.zIndex).toBe('99');
  });

  it('sets `isSticky` from the sentinel entry and clears the transform once it is not sticky', async () => {
    const root = await mount(sticky());
    const el = root.querySelector('[data-component="Sticky"]') as HTMLElement;
    const sentinelEl = root.querySelector('[data-component="Sentinel"]') as HTMLElement;
    const instance = getInstance<Sticky>(el, 'Sticky')!;
    const inner = el.querySelector('[data-ref="inner"]') as HTMLElement;

    dispatchIntersected(sentinelEl, true, -5);
    expect(instance.isSticky).toBe(true);

    dispatchIntersected(sentinelEl, false, -5);
    expect(instance.isSticky).toBe(false);
    expect(inner.style.transform).toBe('translateY(0px) translateZ(0px)');
  });

  it('does not consider a sentinel intersecting from below sticky, only one that has scrolled past the top', async () => {
    const root = await mount(sticky());
    const sentinelEl = root.querySelector('[data-component="Sentinel"]') as HTMLElement;
    const el = root.querySelector('[data-component="Sticky"]') as HTMLElement;
    const instance = getInstance<Sticky>(el, 'Sticky')!;

    // Still fully visible, entering from below: `y` is positive.
    dispatchIntersected(sentinelEl, true, 5);
    expect(instance.isSticky).toBe(false);
  });

  it('stacks onto an earlier instance that hid itself on scroll, and unstacks once it reappears', async () => {
    const root = await mount(`<div style="position:relative">${sticky()}${sticky()}</div>`);
    const [firstEl, secondEl] = [
      ...root.querySelectorAll('[data-component="Sticky"]'),
    ] as HTMLElement[];
    const [firstSentinel, secondSentinel] = [
      ...root.querySelectorAll('[data-component="Sentinel"]'),
    ] as HTMLElement[];
    const first = getInstance<Sticky>(firstEl, 'Sticky')!;
    const second = getInstance<Sticky>(secondEl, 'Sticky')!;
    const secondInner = secondEl.querySelector('[data-ref="inner"]') as HTMLElement;

    dispatchIntersected(firstSentinel, true, -5);
    dispatchIntersected(secondSentinel, true, -5);
    expect(first.isSticky).toBe(true);
    expect(second.isSticky).toBe(true);

    // `applyVisibility()` carries `@write`, so the DOM work lands in the next
    // write phase rather than synchronously — the scroll service emits from
    // the read phase, and a write from there is the gap 43 bug. `isVisible`
    // itself stays synchronous.
    first.hide();
    await settle();
    expect(firstEl.classList.contains('pointer-events-none')).toBe(true);
    expect(secondInner.style.transform).toBe('translateY(-50px) translateZ(0px)');

    first.show();
    await settle();
    expect(firstEl.classList.contains('pointer-events-none')).toBe(false);
    expect(secondInner.style.transform).toBe('translateY(0px) translateZ(0px)');
  });

  it('hides on scroll direction when `hideWhenDown` is set, and shows again on the way up', async () => {
    const root = await mount(`
      <div data-component="Sticky" data-option-hide-when-down="true">
        ${SENTINEL}
        <div data-ref="inner" style="height:50px"></div>
      </div>`);
    const el = root.querySelector('[data-component="Sticky"]') as HTMLElement;
    const sentinelEl = root.querySelector('[data-component="Sentinel"]') as HTMLElement;
    const instance = getInstance<Sticky>(el, 'Sticky')!;

    dispatchIntersected(sentinelEl, true, -5);
    expect(instance.isSticky).toBe(true);

    instance.scrolled({ ...BASE_SCROLL_PROPS, deltaY: 10, directionY: 1 });
    expect(instance.isVisible).toBe(false);

    instance.scrolled({ ...BASE_SCROLL_PROPS, deltaY: -10, directionY: -1 });
    expect(instance.isVisible).toBe(true);
  });

  it('ignores a scroll update with no movement', async () => {
    const root = await mount(sticky());
    const el = root.querySelector('[data-component="Sticky"]') as HTMLElement;
    const sentinelEl = root.querySelector('[data-component="Sentinel"]') as HTMLElement;
    const instance = getInstance<Sticky>(el, 'Sticky')!;

    dispatchIntersected(sentinelEl, true, -5);
    instance.scrolled({ ...BASE_SCROLL_PROPS, deltaY: 0, directionY: 0 });

    expect(instance.isVisible).toBe(true);
  });
});

describe('Sticky — the state on mount', () => {
  // Vitest scales the frame of a test down when it is higher than the window.
  // The sentinel only touches the edge of the viewport, and at a scale other than
  // 1 the observer rounds that contact to a miss at some scroll positions.
  beforeEach(() => page.viewport(400, 600));

  afterEach(() => window.scrollTo(0, 0));

  /** The markup of `Sticky.twig`: the sentinel is 1px high, above the element. */
  function item({ component = 'Sticky', sentinel = 'Sentinel', attributes = '' } = {}): string {
    return `
      <div class="item" data-component="${component}" ${attributes} style="position:sticky;top:0">
        <div class="sentinel" data-component="${sentinel}"
          style="position:absolute;bottom:100%;width:100%;height:1px"></div>
        <div data-ref="inner" style="height:50px"></div>
      </div>`;
  }

  /**
   * Render in a tall page and scroll it. Real layout and a real observer: the
   * element sticks at the top between the scroll positions 200 and 1150.
   */
  async function renderScrolled(html: string, scroll: number) {
    const root = document.createElement('div');
    root.innerHTML = `
      <div style="height:200px"></div>
      <div style="position:relative;height:1000px">${html}</div>
      <div style="height:3000px"></div>`;
    document.body.style.margin = '0';
    document.body.append(root);
    window.scrollTo(0, scroll);
    const intersected = recordEvents(root, 'intersected');
    await quiet();
    return {
      root,
      intersected,
      items: [...root.querySelectorAll<HTMLElement>('.item')],
      sentinels: [...root.querySelectorAll<HTMLElement>('.sentinel')],
    };
  }

  /** Long enough for several frames, so for the observer and the scheduler. */
  async function quiet(): Promise<void> {
    for (let i = 0; i < 6; i += 1) {
      await settle();
    }
  }

  function instanceOf(el: Element): Sticky | undefined {
    return getInstance<Sticky>(el, 'Sticky');
  }

  /** Declare the component now, once its sentinel has already reported. */
  async function declare(el: HTMLElement, name = 'Sticky'): Promise<void> {
    el.setAttribute('data-component', name);
    await waitFor(() => getInstance(el, name)?.$isMounted);
    await quiet();
  }

  it.each([
    ['sticks when the page is scrolled to it', 600, true],
    ['does not stick when the page is not scrolled', 0, false],
    ['does not stick when the page is scrolled past its container', 1500, false],
  ])('%s, when it mounts after the first event', async (_label, scroll, expected) => {
    const { items, intersected } = await renderScrolled(item({ component: '' }), scroll);
    expect(intersected.events).toHaveLength(1);

    await declare(items[0]);

    expect(instanceOf(items[0])?.isSticky).toBe(expected);
    // The state comes from the mount, not from another crossing.
    expect(intersected.events).toHaveLength(1);
  });

  it('does not stick when it mounts below the viewport', async () => {
    const { items } = await renderScrolled(
      `<div style="height:900px"></div>${item({ component: '' })}`,
      0,
    );
    await declare(items[0]);

    expect(instanceOf(items[0])?.isSticky).toBe(false);
  });

  it('hides on the first scroll down after a late mount', async () => {
    const { items } = await renderScrolled(
      item({ component: '', attributes: 'data-option-hide-when-down' }),
      600,
    );
    await declare(items[0]);

    window.scrollTo(0, 650);
    await waitFor(() => instanceOf(items[0])?.isVisible === false);
    await quiet();

    expect(items[0].classList.contains('pointer-events-none')).toBe(true);
  });

  it('keeps the state of the usual mount order, with one event and one measure', async () => {
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect');
    const { items, sentinels, intersected } = await renderScrolled(item(), 600);
    const measures = spy.mock.contexts.filter((el) => el === sentinels[0]);
    spy.mockRestore();

    expect(instanceOf(items[0])?.isSticky).toBe(true);
    expect(intersected.events).toHaveLength(1);
    expect(measures).toHaveLength(1);
    expect(items[0].querySelector<HTMLElement>('[data-ref="inner"]')?.style.transform).toBe(
      'translateY(0px) translateZ(0px)',
    );
  });

  it('stacks several instances that all mount late', async () => {
    const { items } = await renderScrolled(item({ component: '' }).repeat(3), 600);
    for (const el of items) {
      el.setAttribute('data-component', 'Sticky');
    }
    await waitFor(() => items.every((el) => instanceOf(el)?.$isMounted));
    await quiet();

    expect(items.map((el) => instanceOf(el)?.isSticky)).toEqual([true, true, true]);
    expect(items.map((el) => el.style.top)).toEqual(['0px', '50px', '100px']);

    instanceOf(items[0])?.hide();
    await quiet();
    expect(
      items.map((el) => el.querySelector<HTMLElement>('[data-ref="inner"]')?.style.transform),
    ).toEqual([
      'translateY(-50px) translateZ(0px)',
      'translateY(-50px) translateZ(0px)',
      'translateY(-50px) translateZ(0px)',
    ]);
  });

  it('reads the state again on a remount', async () => {
    const { items } = await renderScrolled(item(), 600);
    const instance = instanceOf(items[0])!;
    expect(instance.isSticky).toBe(true);

    instance.$unmount();
    window.scrollTo(0, 0);
    await quiet();
    instance.$mount();
    await quiet();
    expect(instance.isSticky).toBe(false);

    instance.$unmount();
    window.scrollTo(0, 600);
    await quiet();
    instance.$mount();
    await quiet();
    expect(instance.isSticky).toBe(true);
  });

  it('keeps its place in the stack when the element is removed and inserted again', async () => {
    const { items, sentinels } = await renderScrolled(item().repeat(2), 600);
    const parent = items[1].parentElement as HTMLElement;

    items[1].remove();
    await waitFor(() => instanceOf(items[1])?.$isMounted === false);
    parent.append(items[1]);
    await waitFor(() => instanceOf(items[1])?.$isMounted);
    await quiet();

    expect(instanceOf(items[1])?.isSticky).toBe(true);
    expect(items[1].style.top).toBe('50px');
    expect(sentinels[1].style.height).toBe('51px');
  });

  it('sticks when its sentinel mounts after it', async () => {
    const { items, sentinels } = await renderScrolled(item({ sentinel: '' }), 600);
    expect(instanceOf(items[0])?.isSticky).toBe(false);

    await declare(sentinels[0], 'Sentinel');

    expect(instanceOf(items[0])?.isSticky).toBe(true);
  });

  it('mounts without a sentinel', async () => {
    const diagnostics = captureDiagnostics();
    const { items } = await renderScrolled(item({ sentinel: '' }), 600);
    diagnostics.stop();

    expect(instanceOf(items[0])?.$isMounted).toBe(true);
    expect(instanceOf(items[0])?.isSticky).toBe(false);
    expect(diagnostics.codes).toEqual([]);
  });
});
