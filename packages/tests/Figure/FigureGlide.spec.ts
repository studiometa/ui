import { afterEach, describe, expect, it, vi } from 'vitest';
import { getInstance, registerComponents } from '@studiometa/js-toolkit';
import { resetDom, settle } from '@studiometa/js-toolkit/test';
import { FigureGlide } from '#private/Figure/FigureGlide.js';

registerComponents(FigureGlide);

afterEach(() => {
  vi.unstubAllGlobals();
  resetDom();
});

const SRC = 'https://example.com/img/photo.jpg';

// `lazy` disabled for the same reason as the FigureShopify spec: `formatSrc`
// is tested as a pure function, and mounting must not fetch a fabricated URL.
async function render(attributes = '', style = 'width:120px;height:250px'): Promise<FigureGlide> {
  const root = document.createElement('div');
  root.innerHTML = `
    <div data-component="FigureGlide" data-option-no-lazy ${attributes}>
      <img data-ref="img" style="display:block;${style}" data-src="${SRC}" />
    </div>`;
  document.body.append(root);
  await settle();
  return getInstance<FigureGlide>(root.firstElementChild, 'FigureGlide')!;
}

function format(instance: FigureGlide, src = SRC): URL {
  return new URL(instance.formatSrc(src));
}

describe('FigureGlide', () => {
  it('rounds the rendered size up to a step of 100 by default', async () => {
    vi.stubGlobal('devicePixelRatio', 1);
    const url = format(await render());

    expect(url.searchParams.get('w')).toBe('200');
    expect(url.searchParams.get('h')).toBe('300');
  });

  it('multiplies by the device pixel ratio before it rounds to the step', async () => {
    vi.stubGlobal('devicePixelRatio', 2);
    const url = format(await render());

    // 120 × 2 = 240 -> 300 and 250 × 2 = 500 -> 500, not (200 × 2) × (300 × 2).
    expect(url.searchParams.get('w')).toBe('300');
    expect(url.searchParams.get('h')).toBe('500');
  });

  it('rounds to the given step', async () => {
    vi.stubGlobal('devicePixelRatio', 1);
    const url = format(await render('data-option-step="50"'));

    expect(url.searchParams.get('w')).toBe('150');
    expect(url.searchParams.get('h')).toBe('250');
  });

  it('scales a size larger than maxSize down with its ratio, on the grid', async () => {
    vi.stubGlobal('devicePixelRatio', 2);
    const url = format(await render('', 'width:1000px;height:1500px'));

    // 2000 × 3000 -> 1733.3 × 2600 -> 1800 × 2600.
    expect(url.searchParams.get('w')).toBe('1800');
    expect(url.searchParams.get('h')).toBe('2600');
  });

  it('never goes above maxSize, rounded down to the grid', async () => {
    vi.stubGlobal('devicePixelRatio', 1);
    const url = format(await render('data-option-max-size="950"', 'width:2000px;height:1990px'));

    expect(url.searchParams.get('w')).toBe('900');
    expect(url.searchParams.get('h')).toBe('900');
  });

  it('sets fit and fm when the options are given', async () => {
    const url = format(await render('data-option-fit="crop" data-option-fm="webp"'));

    expect(url.searchParams.get('fit')).toBe('crop');
    expect(url.searchParams.get('fm')).toBe('webp');
  });

  it('keeps the other parameters of the source', async () => {
    const url = format(await render(), `${SRC}?w=1200&h=800&fit=contain&q=80&s=signature`);

    expect(url.searchParams.get('fit')).toBe('contain');
    expect(url.searchParams.get('q')).toBe('80');
    expect(url.searchParams.get('s')).toBe('signature');
    expect(url.searchParams.get('w')).not.toBe('1200');
    expect(url.searchParams.has('fm')).toBe(false);
  });

  it('resolves a relative source against the page', async () => {
    const url = format(await render(), '/img/photo.jpg');

    expect(url.origin).toBe(window.location.origin);
    expect(url.pathname).toBe('/img/photo.jpg');
  });

  it('bypasses formatSrc when disabled', async () => {
    const instance = await render('data-option-disable');

    expect(instance.original).toBe(SRC);
  });
});
