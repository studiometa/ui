import type { BaseConfig, BaseProps } from '@studiometa/js-toolkit';
import { AbstractFigureDynamic, type AbstractFigureDynamicProps } from './AbstractFigureDynamic.js';
import { normalizeSize } from './utils.js';

export type FigureGlideProps = AbstractFigureDynamicProps & {
  $options: AbstractFigureDynamicProps['$options'] & {
    maxSize: number;
    fit: string;
    fm: string;
  };
};

/**
 * Dynamic image figure that rewrites its source for a League Glide server,
 * sized to the rendered element.
 *
 * The rendered size is multiplied by the device pixel ratio, then rounded up
 * to a multiple of `step`, so each URL stays on a grid of sizes that the
 * server can cache. A size larger than `maxSize` is scaled down with its
 * ratio and rounded to the grid again, never above `maxSize`.
 *
 * @link https://glide.thephpleague.com/3.0/api/size/
 * @link https://ui.studiometa.dev/reference/items/FigureGlide/
 */
export class FigureGlide<T extends BaseProps = BaseProps> extends AbstractFigureDynamic<
  FigureGlideProps & T
> {
  static config: BaseConfig = {
    ...AbstractFigureDynamic.config,
    name: 'FigureGlide',
    options: {
      ...AbstractFigureDynamic.config.options,
      step: { type: Number, default: 100 },
      maxSize: { type: Number, default: 2600 },
      fit: String,
      fm: String,
    },
  };

  /** Format the source for the Glide API. */
  formatSrc(src: string): string {
    const { step, maxSize, fit, fm } = this.$options;

    const url = new URL(src, window.location.href);
    const width = normalizeSize(this.$refs.img.offsetWidth * window.devicePixelRatio, step);
    const height = normalizeSize(this.$refs.img.offsetHeight * window.devicePixelRatio, step);

    // The largest size on the grid that is not above `maxSize`.
    const limit = Math.floor(maxSize / step) * step;
    const scale = Math.min(1, limit / Math.max(width, height));

    url.searchParams.set('w', String(Math.min(limit, normalizeSize(width * scale, step))));
    url.searchParams.set('h', String(Math.min(limit, normalizeSize(height * scale, step))));

    if (fit) {
      url.searchParams.set('fit', fit);
    }

    if (fm) {
      url.searchParams.set('fm', fm);
    }

    return url.toString();
  }
}
