---
title: InView JS API
---

# JS API

The `InView` class is a plain [`Base`](https://js-toolkit.studiometa.dev) component declaring the `in-view` mount strategy. The registry owns the observer, so the class only emits: `in-view` after the mount and `out-of-view` on unmount.

## Events

### `in-view`

Emitted when the element enters the viewport, which is when the `in-view` mount strategy mounts the component.

The event waits until the DOM has settled, which means that every pending import and mount has finished. An [`Action`](/reference/items/Action/) on the same element therefore receives it, and its effect can reach the other components of the element, even when they are loaded lazily through a manifest.

Two limits apply:

- A component that waits for a `visible`, `in-view`, `idle`, `interaction` or `media:` mount strategy is not awaited, and neither is a component registered after the DOM has settled.
- The wait covers the whole page, so a slow import elsewhere delays the event.

```js
onInViewInView() {
  // the element entered the viewport
}
```

### `out-of-view`

Emitted when the element leaves the viewport, which is when the `in-view` mount strategy unmounts the component. The strategy is reversible, so `in-view` and `out-of-view` re-fire on each re-entry and leave.

It always follows an `in-view`: an element that leaves the viewport or the document before the DOM has settled emits neither event.

If you only care about the first entry, use the [`InViewOnce` variant](/reference/items/InViewOnce/) instead, which emits `in-view` a single time and never emits `out-of-view`.

```js
onInViewOutOfView() {
  // the element left the viewport
}
```

## Options

`InView` declares none. The viewport margin belongs to the mount strategy, not to the component, so it is written on the `data-mount` attribute as the strategy's suffix — the value becomes the [`IntersectionObserver`](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver/IntersectionObserver#options) `rootMargin`:

```html
<div data-component="InView" data-mount="in-view:100px">...</div>
```

## See also

- The [`Sentinel` primitive](/reference/items/Sentinel/) emits a single, non-directional `intersected` event on both enter and leave. `InView` is its directional counterpart.
