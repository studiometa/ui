---
title: Dialog JS API
outline: deep
---

# JS API

## Options

### `modal`

- Type: `Boolean`
- Default: `true`

Open the dialog as a true modal with [`showModal()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal): the platform then handles the focus trap, makes the rest of the page [`inert`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/inert), restores focus on close and paints the dialog in the top layer. Set it to `false` (via `data-option-no-modal`) to use [`show()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/show) instead, which keeps the rest of the page interactive (useful for a slide-in nav).

<!-- prettier-ignore-start -->
```html {2}
<dialog data-component="Action Dialog"
  data-option-no-modal>
  ...
</dialog>
```
<!-- prettier-ignore-end -->

### `trapFocus`

- Type: `Boolean`
- Default: `true`

Trap the tabulation inside the dialog. This is **only meaningful on the non-modal path** (`modal: false`): `showModal()` already traps focus natively, so the option is a no-op when `modal` is `true`. On the non-modal path it saves the active element on open, keeps <kbd>Tab</kbd> inside the dialog while open, closes on <kbd>Esc</kbd>, and restores focus on close. See [Closing with Esc](#closing-with-esc).

<!-- prettier-ignore-start -->
```html {3}
<dialog data-component="Action Dialog"
  data-option-no-modal
  data-option-no-trap-focus>
  ...
</dialog>
```
<!-- prettier-ignore-end -->

### `scrollLock`

- Type: `Boolean`
- Default: `true`

Lock the scroll on the document element while the dialog is open by toggling `document.documentElement.style.overflow`. Set it to `false` with `data-option-no-scroll-lock` to leave the page scrollable.

## Closing with Esc

| `modal` | `trapFocus` | <kbd>Esc</kbd>                                                                                                     |
| ------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| `true`  | —           | The component dispatches a `cancel` event on the element, as the browser does, and turns this event into `close()` |
| `false` | `true`      | The component calls `close()`                                                                                      |
| `false` | `false`     | Nothing                                                                                                            |

Both `close()` paths run the leave transitions and the extendable `close` event, then restore the focus. Another press does not cut the leave transitions of a modal dialog short.

A non-modal dialog that does not trap the focus is a part of the page like any other: the user can leave it with <kbd>Tab</kbd>, and <kbd>Esc</kbd> may be meant for something else. Call `close()` from your own listener if it should close too.

To keep a modal dialog open on <kbd>Esc</kbd>, override `onCancel()` in a subclass. The browser also sends `cancel` for close requests that have no key, for example the back gesture on Android.

A file input inside the dialog also sends a `cancel` event, which bubbles, when the user closes its file picker without a new choice. The dialog ignores it and stays open. An `onCancel()` override receives this event too: compare `event.target` with `this.$el` to tell them apart.

### One press closes one surface

The dialog uses [`onEscape()`](https://js-toolkit.studiometa.dev/utils/escape.html) from `@studiometa/js-toolkit`, like [`Menu`](/reference/items/Menu/). All open surfaces share one order, and a press closes only the last one that was opened with `open()`:

- a `Menu` opened inside a dialog closes first, and the dialog on the next press;
- a dialog opened over a `Menu` or over another dialog closes alone.

Your own surfaces can join this order: call `onEscape()` when they open. A widget inside the dialog that uses <kbd>Esc</kbd> for itself calls `preventDefault()` on the `keydown` event, and then nothing closes.

::: warning The order is the opening order
A menu that is already open inside a dialog before this dialog opens is behind it, and closes after it.
:::

## When the browser closes the dialog

Some closes do not go through `close()`:

- a `<form method="dialog">` inside the dialog is submitted;
- a script calls the native `dialog.close()` on the element;
- the browser forces a close request. Chromium does this when the user has not interacted with the page since the dialog opened: its `cancel` event cannot be prevented.

The component then cleans up when the native `close` event arrives: it unlocks the scroll, releases the focus trap, and calls `leave()` on the transition children so that the next `open()` can enter them again. The browser restores the focus.

This close is instant. The dialog is already hidden, so **the leave transitions cannot be seen, and the extendable `close` event is not emitted**. A [`Sheet`](/reference/items/Sheet/) keeps its scroll position while it is hidden, so it is in place at once on the next `open()`. To play the leave transitions with a form, close through the component instead:

<!-- prettier-ignore-start -->
```html {2}
<dialog data-component="Action Dialog"
  data-on:submit.prevent="Dialog.close()">
  <form method="dialog">
    <button>Close</button>
  </form>
</dialog>
```
<!-- prettier-ignore-end -->

## Properties

### `dialog`

- Type: `HTMLDialogElement`

A getter returning the native `<dialog>` element (`this.$el`).

### `transitions`

- Type: `Transitionable[]`

A getter returning every [`Transition`](/reference/items/Transition/), [`ViewTransition`](/reference/items/ViewTransition/) and [`Sheet`](/reference/items/Sheet/) child the dialog orchestrates.

## Methods

### `open`

- Returns `Promise<void>`

Open the dialog: call `showModal()` (or `show()` when `modal` is `false`), lock the scroll, emit the extendable `open` event and run every transition child's `enter()`. A no-op if the dialog is already open. Resolves once every enter transition **and** every registered extension has finished — the dialog itself is painted before any of that.

### `close`

- Returns `Promise<void>`

Close the dialog: emit the extendable `close` event and run every transition child's `leave()`, await both, **then** call `dialog.close()`, release the focus trap (non-modal path) and unlock the scroll. A no-op if the dialog is already closed. Two overlapping calls share one run rather than closing twice. Resolves once closed.

### `toggle`

- Returns `Promise<void>`

Call `close()` if the dialog is open, `open()` otherwise.

## Events

Both lifecycle events are **extendable**: they bubble up the DOM tree, so ancestors can route them, and their `detail` carries a `waitUntil()` function any listener can call to hold the dialog's choreography open. They are dispatched with the toolkit's [`emitExtendable()`](https://js-toolkit.studiometa.dev/api/dom/emitExtendable.html), modelled on the Service Worker [`ExtendableEvent`](https://developer.mozilla.org/en-US/docs/Web/API/ExtendableEvent/waitUntil).

### `open`

- Detail: `{ waitUntil(extension) }`

Emitted when the dialog starts opening, after the native dialog is painted and before the enter transitions run.

### `close`

- Detail: `{ waitUntil(extension) }`

Emitted when the dialog starts closing, before the leave transitions run and before the native dialog hides.

::: warning A `<dialog>` also fires a native `close`
The platform fires its own `close` event on the element once it has hidden, with no `detail`. It shares the name of the extendable one and arrives **after** the choreography. It is the only one of the two when [the browser closes the dialog](#when-the-browser-closes-the-dialog). A listener that reads `detail.waitUntil` has to check it is there — a plain `event.detail?.waitUntil` guard is enough.
:::

## Extending the lifecycle with `waitUntil`

`waitUntil()` registers work the dialog must wait for. It is what lets a component that is **not** a declared child — or plain JavaScript — join the choreography:

```js
dialog.$on('close', (event) => {
  event.detail?.waitUntil(fadeOut(panel));
});
```

On `open` the registration holds `open()`'s promise pending; the native dialog is painted first, so nothing delays the dialog appearing. On `close` the dialog stays **painted and scroll-locked** until every registration settles, and only then hides.

### What it accepts

| Shape                     | Example                         |
| ------------------------- | ------------------------------- |
| a thenable                | `waitUntil(view.leave())`       |
| a function                | `waitUntil(() => view.leave())` |
| an object with the method | `waitUntil({ close() { … } })`  |

The duck-typed method has the name of **the event** — `open()` on open, `close()` on close.

::: warning Changed from v1
v1 duck-typed a _transitioner_: an object with `enter()` and `leave()`, `enter()` awaited on `open` and `leave()` on `close`. v2 delegates to the shared `emitExtendable()` primitive, whose lookup keys on the event name instead. A component implementing [`Transitionable`](/reference/items/Transition/) joins with the function form:

```js
// v1
event.detail.waitUntil(view);
// v2
event.detail.waitUntil(event.type === 'open' ? () => view.enter() : () => view.leave());
```

:::

### The rules

- **A registration is only valid while the event dispatches.** Keeping `waitUntil` and calling it later is refused and reported as `protocol.late-registration`.
- **Every registration is awaited**, not just the last: any number of components can animate one dialog without knowing about each other.
- **The step happens anyway.** An extension that rejects is reported as `callback.extendable-event-extension-failed` and swallowed — a failing extension must never leave the dialog painted and the page locked.

## What the dialog waits for

Two mechanisms hold the dialog open, and they never overlap:

1. **The declared children.** `open()` and `close()` fan `enter()` and `leave()` out to every [`Transition`](/reference/items/Transition/), [`ViewTransition`](/reference/items/ViewTransition/) and [`Sheet`](/reference/items/Sheet/) child.
2. **The extendable events.** Anything registered with `waitUntil()`, from anywhere.

The events are dispatched on the dialog element and bubble **upwards**, so a declared child never receives them and cannot register itself a second time. Both start in the same tick and are awaited by a single `Promise.all`, so they run concurrently: a slow extension does not delay the children, and the children do not delay it. On `close`, the native dialog stays painted until the last of them settles.

A listener's own effect is not awaited **unless it registers**. An [`Action`](/reference/items/Action/) bound to `open` or `close` runs while the dialog carries on:

<!-- prettier-ignore-start -->
```html {3,4}
<dialog
  data-component="Action Dialog"
  data-on:open="Motion(#box)->target.play()"
  data-on:close="Motion(#box)->target.reverse()"
  data-on:cancel.prevent="Dialog.close()">
  …
</dialog>
```
<!-- prettier-ignore-end -->

The entrance plays as expected. The exit is cut off, because `dialog.close()` fires as soon as the transition children settle — and a `Motion` is not one of them. Put the animation on a `Transition` or `ViewTransition` child of the dialog, or register it with `waitUntil()`, whenever the dialog has to wait for it.
