# Changelog

All notable changes to this project will be documented in this file. Each pull request adds a fragment in `.changelog/`; the `release` workflow folds them in here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 2.1.1 - 2026-12-24

### Fixed

- **Dialog:** stay open when the user cancels the file picker of an `<input type="file">` inside the dialog ([#779])

[#779]: https://github.com/studiometa/ui/pull/779

## 2.1.0 - 2026-12-24

### Added

- **Dialog, Menu:** share one `Escape` order with every open surface of the page, through `onEscape()` of `@studiometa/js-toolkit`: one press closes only the last opened one, and your own surfaces can join the order ([#778])

### Changed

- **Menu:** close only the innermost open level on `Escape` instead of every nested level at once, one press per level ([#775])
- **Menu:** close the menu when `Tab` or `Shift+Tab` moves the focus out of it, without moving the focus back ([#775])
- **Menu:** act on `Escape` when the key goes down instead of when it is released ([#778])
- **Menu:** close only the last opened of several independent menus on `Escape` ([#778])
- **Dialog, Menu:** close an open menu before the modal dialog that contains it, and close a dialog opened over a menu without closing the menu ([#778])
- **Dialog:** play the leave transitions of a modal dialog to the end when `Escape` is held or pressed again ([#778])

### Fixed

- **Tabs:** skip the disabled tabs with the arrow keys, `Home`, `End`, `goNext()` and `goPrev()`, ignore them in `goTo()` and `focusTab()`, and always keep an enabled tab in the tab sequence ([#774])
- **Menu, MenuList:** return the focus to the menu button when a list closes with the focus inside it, instead of dropping it on `<body>` ([#774])
- **MenuList:** restore the authored `tabindex` of the items when the list opens instead of removing it ([#774])
- **Dialog:** close a non-modal dialog that traps the focus on `Escape`, through `close()`. A non-modal dialog with `data-option-no-trap-focus` still ignores the key ([#775])
- **Tabs:** follow the reading direction with the horizontal arrow keys: in a right to left list, `ArrowLeft` goes to the next tab and `ArrowRight` to the previous one ([#775])
- **Dialog:** unlock the page scroll, release the focus trap and reset the transition children when the browser closes the dialog without `close()`, for example with a `<form method="dialog">` ([#777])
- **Dialog:** keep `close()` working after the browser closes the dialog during its leave transitions ([#777])

### Dependencies

- Require `@studiometa/js-toolkit` `^4.2.0` ([#778])

[#774]: https://github.com/studiometa/ui/pull/774
[#775]: https://github.com/studiometa/ui/pull/775
[#777]: https://github.com/studiometa/ui/pull/777
[#778]: https://github.com/studiometa/ui/pull/778

## 2.0.2 - 2026-12-23

### Fixed

- **Timer, TimerProgress, CarouselPlay, Toast:** emit the `timer-start` of an automatic start once the DOM has settled, so an `Action` on the same element no longer misses it; the countdown still starts on mount, and `timer-start` still comes before the other events ([#771])
- **Sticky:** read the position of the sentinel on mount, so an instance that mounts on a page that is already scrolled is sticky at once instead of after the next crossing ([#772])

[#771]: https://github.com/studiometa/ui/pull/771
[#772]: https://github.com/studiometa/ui/pull/772

## 2.0.1 - 2026-12-23

### Fixed

- **InView, InViewOnce:** emit `in-view` once the DOM has settled, so an `Action` on the same element and the components it calls no longer miss it when the element is in the viewport at page load; an `InView` that leaves the viewport before that emits neither `in-view` nor `out-of-view` ([#769])

[#769]: https://github.com/studiometa/ui/pull/769

## 2.0.0 - 2026-12-23

### Changed

- ⚠️ First stable release of 2.x, on the `latest` dist-tag: read [the migration guide](https://ui.studiometa.dev/migration-guides/1.0-2.0/) before you upgrade from 1.x; the changes since 1.11 are listed under the `2.0.0-alpha` and `2.0.0-rc` versions below ([#767])

### Dependencies

- Update `@studiometa/js-toolkit` to 4.0.0, the first stable release of 4.x ([#767])

[#767]: https://github.com/studiometa/ui/pull/767

## 2.0.0-rc.5 - 2026-12-23

### Changed

- **CarouselPlay:** hold the rotation while the mouse is over the carousel and carry on when it leaves, instead of pausing it for good ([#765])

### Fixed

- **CarouselPlay:** stop the rotation on a tap or on the first mouse click on the button, which started it again ([#765])

[#765]: https://github.com/studiometa/ui/pull/765

## 2.0.0-rc.4 - 2026-12-02

### Added

- **FigureGlide:** add a `FigureGlide` component that sets the `w` and `h` parameters of a League Glide URL to the rendered size of the image, rounded up to a grid of `step` (`100` by default) and not above `maxSize` (`2600` by default), with `fit` and `fm` options ([#764])
- **@studiometa/eslint-plugin-ui:** recognize `FigureGlide` as a component of `@studiometa/ui` ([#764])

[#764]: https://github.com/studiometa/ui/pull/764

## 2.0.0-rc.3 - 2026-11-18

### Dependencies

- Update docs devdependencies (main) ([#744])

[#744]: https://github.com/studiometa/ui/pull/744

## 2.0.0-rc.2 - 2026-11-18

### Dependencies

- Update dependency symfony/runtime to 7.4.* [security] (main) ([#737])
- Update dependency squizlabs/php_codesniffer to v3.13.6 [security] (main) ([#736])
- Update dependency @oxlint/plugins to v1.93.0 (main) ([#746])

[#736]: https://github.com/studiometa/ui/pull/736
[#737]: https://github.com/studiometa/ui/pull/737
[#746]: https://github.com/studiometa/ui/pull/746

## 2.0.0-rc.1 - 2026-11-18

### Changed

- **@studiometa/ui:** list the `@studiometa/ui-mapbox`, `@studiometa/ui-motion` and `@studiometa/ui-gsap` companion packages in the `studiometa-ui` agent skill, with the need each one covers, its peer dependencies and how to install it and link its skill ([#747])

[#747]: https://github.com/studiometa/ui/pull/747

## 2.0.0-rc.0 - 2026-11-18

### Fixed

- **Menu:** set `aria-expanded` on the `MenuBtn` and keep it in sync when the `MenuList` opens or closes ([#729])
- **MenuList:** set `aria-hidden="true"` on mount, so the initial closed state is exposed to assistive technologies ([#729])

### Dependencies

- Require `@studiometa/js-toolkit` `^4.0.0-rc.0` ([#739])

[#729]: https://github.com/studiometa/ui/pull/729
[#739]: https://github.com/studiometa/ui/pull/739

## 2.0.0-alpha.4 - 2026-11-16

### Dependencies

- Pin dependency deepmerge to 4.3.1 [SECURITY] (2.x) ([#721])
- Update dependency esbuild to v0.28.1 [SECURITY] (2.x) ([#704])
- Update dependency symfony/yaml to 7.4.* [SECURITY] (2.x) ([#707])
- Update dependency twig/twig to v3.27.0 [security] (2.x) ([#705])
- Update dependency composer/composer to v2.10.3 [security] (2.x) ([#703])

[#703]: https://github.com/studiometa/ui/pull/703
[#704]: https://github.com/studiometa/ui/pull/704
[#705]: https://github.com/studiometa/ui/pull/705
[#707]: https://github.com/studiometa/ui/pull/707
[#721]: https://github.com/studiometa/ui/pull/721

## 2.0.0-alpha.3 - 2026-10-28

### Added

- **@studiometa/ui-gsap:** add the package, with the `Gsap`, `GsapTimeline` and `GsapStep` components to declare GSAP tweens, timelines and ScrollTrigger animations in HTML ([#718])

[#718]: https://github.com/studiometa/ui/pull/718

## 2.0.0-alpha.2 - 2026-10-15

### Added

- **@studiometa/ui:** ship the `studiometa-ui` agent skill, linked with `npx skills experimental_sync` ([#708])
- **@studiometa/ui-mapbox:** ship the `studiometa-ui-mapbox` agent skill ([#708])
- **@studiometa/ui-motion:** ship the `studiometa-ui-motion` agent skill ([#708])
- **@studiometa/eslint-plugin-ui:** ship the `studiometa-eslint-plugin-ui` agent skill ([#708])

[#708]: https://github.com/studiometa/ui/pull/708

## v2.0.0-alpha.1 - 2026-10-12

### Added

- **@studiometa/ui-mapbox:** let `MapboxGeocoder` work without a parent `MapboxMap`, with its own `accessToken` option ([#665](https://github.com/studiometa/ui/pull/665))
- **Action:** add the reserved `mounted` pseudo-event ([#658](https://github.com/studiometa/ui/pull/658))
- **Sheet:** add a swipeable `Dialog` child driven by native scroll snapping and a CSS view timeline, in preview ([#670](https://github.com/studiometa/ui/pull/670))
- **Track:** add `$event.<path>` placeholders in every payload source, with `$detail.<path>` as a shortcut ([#658](https://github.com/studiometa/ui/pull/658))
- **Fetch:** add the `params` option, which adds query parameters to every request built from the destination [[#669]]
- **Fetch:** add the `historyMode` option, `push` by default or `replace` [[#669]]
- **Fetch:** add the `FetchRequest`, `FetchResponseDetail`, `FetchLoadResult`, `FetchOutcome` and `RestoreRecipe` types [[#669]]
- **Fetch:** add the `fetch.file-not-uploaded`, `fetch.invalid-history-mode` and `fetch.src-copy-of-page` diagnostics [[#669]]

### Changed

- ⚠️ **Track:** rename `resolveDetailPlaceholders` to `resolveEventPlaceholders`, which takes the event instead of its detail ([#658](https://github.com/studiometa/ui/pull/658))
- **@studiometa/ui-mapbox:** mount `MapboxMap`, `StoreLocator` and `MapboxGeocoder` when they near the viewport, also when registered directly ([#655](https://github.com/studiometa/ui/pull/655))
- **Track:** read the inherited context and both payload sources at dispatch time instead of caching them per mount cycle ([#658](https://github.com/studiometa/ui/pull/658))
- **Track:** resolve placeholders with the `.detail` modifier, and merge the detail last ([#658](https://github.com/studiometa/ui/pull/658))
- **Action:** resolve targets when a debounced effect runs, not when the event fires ([#658](https://github.com/studiometa/ui/pull/658))
- ⚠️ **Fetch:** restore back and forward navigation through one history coordinator per page, with a recipe under the `fetch` key of `history.state` [[#669]]
- ⚠️ **Fetch:** make `src` a fixed endpoint that gives the origin and the path, with the query of the destination folded on [[#669]]
- ⚠️ **Fetch:** emit `fetch-after` last, after the DOM change, exactly once, with an `outcome` [[#669]]
- ⚠️ **Fetch:** remove the `fetch-fetch` and `fetch-update` events, and `FETCH_EVENTS.FETCH` and `FETCH_EVENTS.UPDATE` [[#669]]
- ⚠️ **Fetch:** replace `url` and `requestInit` in the event details with `request`, and give `response` as plain data [[#669]]
- ⚠️ **Fetch:** resolve `fetch(destination?)` with the outcome, without a `requestInit` argument [[#669]]
- ⚠️ **Fetch:** call the `client` with the request URL as a string and an upper-case method [[#669]]
- ⚠️ **Fetch:** remove the `url`, `historyUrl` and `requestInit` getters, replaced by the request in `fetch-before` [[#669]]
- ⚠️ **Fetch:** replace `update()`, `updateDOM()`, `error()`, `mergeRequestInit()` and `onWindowPopstate()` with the `__load()` and `__apply()` steps [[#669]]
- ⚠️ **Fetch:** give `request` to the `response` expression and to `parseResponse()`, instead of `url` and `requestInit` [[#669]]
- ⚠️ **Fetch:** write history for a POST only after a redirect [[#669]]
- ⚠️ **Fetch:** send a URL-encoded POST body by default, and the file itself only with `enctype="multipart/form-data"` [[#669]]
- ⚠️ **Fetch:** replace the query of the `action` of a GET form with its fields, as a native submission does [[#669]]
- ⚠️ **Fetch:** leave a link or a form with a `target` other than `_self` to the browser [[#669]]
- ⚠️ **Fetch:** remove the `FetchEventBase` type and the `headerEntries`, `headerNames` and `headerValue` helpers [[#669]]
- ⚠️ **Fetch:** give `request`, `response` and `content` in the `js-toolkit:dom:update` detail, instead of `url`, `requestInit` and `fragment` [[#669]]
- ⚠️ **Fetch:** let `abort()` leave a request that has started its DOM change or has failed [[#669]]
- ⚠️ **Fetch:** set `document.title` only when an entry is written or restored [[#669]]
- ⚠️ **Fetch:** write no history entry for an element that is neither a link nor a form, unless `fetch()` gets a destination [[#669]]
- ⚠️ **Fetch:** restore `append` and `prepend` content with `replace` [[#669]]
- ⚠️ **Fetch:** remove `HEADER_NAMES.ACCEPT` and `HEADER_NAMES.X_REQUESTED_BY`, which the component does not send [[#669]]
- ⚠️ **FetchShopifySection:** remove the `url` getter and the `fetch()`, `update()` and `__appendSections()` overrides, as `sections` now sets `params` [[#669]]
- ⚠️ **FetchShopifyPartial:** remove the `fetch()` override, `canUsePartials()` and `applyPartials()`, and give the partials update as the `content` of `fetch-update-before` [[#669]]

### Fixed

- **@studiometa/ui-mapbox:** autoload map children declared on a `hidden` element ([#655](https://github.com/studiometa/ui/pull/655))
- **@studiometa/ui-motion:** mount every motion component as soon as its element is on the page ([#667](https://github.com/studiometa/ui/pull/667))
- **Track:** wait for the DOM to settle before a `data-track:mounted` dispatch, so a `TrackContext` loaded lazily is included ([#658](https://github.com/studiometa/ui/pull/658))
- **Fetch:** restore the right content on back and forward with `src`, with pagination and with Shopify sections [[#669]]
- **Fetch:** send one request for one `popstate`, however many elements write history [[#669]]
- **Fetch:** keep the `history.state` keys of other scripts, and ignore their entries [[#669]]
- **Fetch:** write the hash of the destination instead of keeping the current one [[#669]]
- **Fetch:** send the name and value of the submitter, and follow `formaction`, `formmethod`, `formenctype` and `dialog` [[#669]]
- **Fetch:** report a failed DOM change as `fetch-error`, also inside a view transition [[#669]]
- **Fetch:** never apply a superseded response [[#669]]
- **Fetch:** emit no `fetch-abort` for a request that has ended [[#669]]
- **Fetch:** read the `action`, `method` and `enctype` of a form that has controls with those names [[#669]]
- **Fetch:** leave links and forms to the browser under `<base target>` [[#669]]
- **Fetch:** send the line breaks of form fields as CRLF, as natively [[#669]]
- **Fetch:** replace the entry, instead of pushing one, for a navigation to the URL of the page [[#669]]
- **Fetch:** send no request on back to an anchor of the same page [[#669]]
- **FetchShopifyPartial:** stop the webpack warning on the import of `@shopify/partial-rendering` [[#669]]

[#669]: https://github.com/studiometa/ui/pull/669

## [v2.0.0-alpha.0](https://github.com/studiometa/ui/compare/1.11.1..2.0.0-alpha.0) (2026-09-03)

This is the first release of the v2 line. It moves every package onto [`@studiometa/js-toolkit` v4](https://js-toolkit-v4.studiometa.dev/), removes six component families that a newer component already covers, renames three components, merges `LargeText` and `CircularMarquee` into `Marquee`, rewrites `Tabs` on the WAI-ARIA Tabs pattern, redesigns `Cursor` around published CSS hooks, completes the `Carousel` family and gives it an accessibility contract, and changes the shape of every event payload. There is no compatibility layer.

Read [the v1 → v2 migration guide](https://ui.studiometa.dev/migration-guides/1.0-2.0/) before upgrading: it lists every replacement, every renamed ref, option and event, and the markup and CSS each one needs.

This is an alpha. The API may still change before `2.0.0`, and the packages install from the `next` dist-tag — `npm install @studiometa/ui@next`.

### Removed

- **@studiometa/ui:** remove `Accordion` and `AccordionItem` — use `DisclosureGroup` and `Disclosure`. `autoclose` was off by default and its replacement `multiple` is on by default, so the two are inverted rather than renamed ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove the `Frame` family (`Frame`, `FrameAnchor`, `FrameForm`, `FrameLoader`, `FrameTarget`, `FrameTriggerLoader`) and `AbstractFrameTrigger` — use `Fetch`, declared on the anchor or the form itself; `FrameTarget` becomes a plain `id` and the `frame-*` events become the `fetch-*` set ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove `Modal`, `ModalWithTransition` and `Panel` — use `Dialog`, whose root element must be a native `<dialog>` ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove the `ScrollAnimation` family, the `animationScrollWithEase` helper and the `withScrollAnimationDebug` decorator — use the `Motion` and `MotionScrollTimeline` components from `@studiometa/ui-motion` ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove the `Slider` family (`Slider`, `SliderBtn`, `SliderCount`, `SliderDots`, `SliderDrag`, `SliderItem`, `SliderProgress`) and `AbstractSliderChild` — use the `Carousel` family. `Carousel` moves the slides with native scrolling and `scroll-snap` instead of a transform, so the overflow moves from the root to the track and every v1 stylesheet has to follow ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove the `ImageGrid`, `Reinsurance`, `StyledModal` and `StyledPanel` Twig templates — copy the template into your project if you still need it ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove the `withDeprecation` decorator ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove the `Tabs` `styles` option and the `Transition` `group` option — style `[aria-selected="true"]` or nest a `Transition`, and give one component a list target to replace a group ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove the `@studiometa/ui/scheduler` subpath — `viewTransition` is exported by `@studiometa/js-toolkit` now — and the `@studiometa/ui/types` subpath, which went with the `Frame` family. Every dropped or renamed component takes its own subpath with it ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove the `CarouselStore`, `SliderStore`, `IndexableInstructions`, `TransitionConstructor`, `FetchConstructor`, `FetchShopifyPartialConstructor` and `FetchShopifySectionConstructor` types, along with the props types of the components that declare none; `Disclosure` and `DisclosureGroup` lose their props type parameter ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui-motion, @studiometa/ui:** remove `MotionView`'s `toggle` event and `withTransition`'s `transition-toggle` event — listen for the enter and leave events instead ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** remove every runtime dependency. `alien-signals`, `compute-scroll-into-view`, `deepmerge` and `morphdom` are all unreferenced since the port, so the package declares its runtime needs entirely through its `@studiometa/js-toolkit` peer ([#642](https://github.com/studiometa/ui/pull/642))

### Changed

- **@studiometa/ui, @studiometa/ui-mapbox, @studiometa/ui-motion:** require `@studiometa/js-toolkit` `^4.0.0-alpha.1` as a peer dependency. v4 is a major of its own — `createApp()` is removed, `$parent` and `$children` are removed, `destroyed()` becomes `unmounted()`, `$options` is read-only, every option is responsive, a boolean option reads presence and a handler payload is one object. See [the js-toolkit v3 → v4 migration guide](https://js-toolkit-v4.studiometa.dev/guide/migration/v3-to-v4.html) ([#642](https://github.com/studiometa/ui/pull/642))
- **Events:** `event.detail` is the payload object, or `null` when there is none, where v1 passed an array of the positional arguments. Every `event.detail[0]` becomes a named read, in `@studiometa/ui` and in `@studiometa/ui-mapbox` alike; `Fetch` and `Draggable` were `[{ … }]` and are `{ … }` ([#642](https://github.com/studiometa/ui/pull/642))
- **Disclosure, DisclosureGroup, Tabs:** namespace the shared event names, since `$emit()` bubbles in v4 and a listener on a group heard its children under the old names — `open`/`close`/`after-open`/`after-close` become `disclosure-*`, the group's `open`/`close`/`change` become `disclosure-group-*`, and `enable`/`disable` become `tabs-enable`/`tabs-disable` ([#642](https://github.com/studiometa/ui/pull/642))
- **Defer:** rename `LazyInclude` to `Defer`, with its `content`, `error` and `always` events renamed to `defer-content`, `defer-error` and `defer-always` ([#642](https://github.com/studiometa/ui/pull/642))
- **ScrollTo:** rename `AnchorScrollTo` to `ScrollTo`; `AnchorNavLink` extends it and follows the rename with no change of its own ([#642](https://github.com/studiometa/ui/pull/642))
- **PrefetchOnInteraction:** rename `PrefetchWhenOver` to `PrefetchOnInteraction`, which prefetches on the first of `pointerenter`, `pointerdown` or `focusin` instead of the `mouseenter` that never fired for touch or keyboard ([#642](https://github.com/studiometa/ui/pull/642))
- **Marquee:** merge `LargeText` and `CircularMarquee` into a single `Marquee` component that publishes `--marquee-progress`, `--marquee-offset` and `--marquee-velocity` and lets the stylesheet decide whether the travel is a translation, a rotation or a skew, instead of writing one hardcoded transform. `speed`, `sensitivity` and `damping` replace the old option set in units that say what they mean, the idle travel stops under `prefers-reduced-motion: reduce`, and `CircularMarquee.twig` survives as a Twig-only helper at `@ui/Marquee/CircularMarquee.twig` ([#642](https://github.com/studiometa/ui/pull/642))
- **Cursor:** redesign around published CSS hooks. The eight visual options become `states` and `damping`, and the component publishes `--cursor-x`, `--cursor-y`, `data-cursor-state` and `data-cursor-down` on its own element so a stylesheet draws the cursor. The position is written into `translate` rather than `transform`, so an author `scale` composes instead of multiplying the position ([#642](https://github.com/studiometa/ui/pull/642))
- **Tabs:** rewrite on the [WAI-ARIA Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) — a new required `list` ref carries `role="tablist"` and the name, panels hide with the `hidden` property instead of `aria-hidden`, `enableItem()` and `disableItem()` become `goTo()`, `goNext()` and `goPrev()`, the open tab is the `btn` carrying `aria-selected="true"`, and arrow, <kbd>Home</kbd> and <kbd>End</kbd> keys drive a roving `tabindex`. `Tabs.twig` follows, with new `label` and `list_attr` parameters ([#642](https://github.com/studiometa/ui/pull/642))
- **Carousel:** ship an accessibility contract — an `aria-label` or `aria-labelledby` on the root and a name on every `CarouselBtn` are required and diagnosed, `role="group"` is written on the root and on every slide, a slide that does not intersect the track is `inert`, the current picker carries `aria-current="true"` instead of `disabled`, and a `slide-label` option names each slide ([#642](https://github.com/studiometa/ui/pull/642))
- **Carousel:** read the scroll alignment from each slide's own `scroll-snap-align` rather than hardcoding `center`, so `goTo()` lands exactly where a native snap would. `Slider`'s `mode` option becomes that CSS declaration: `left` is `scroll-snap-align: start`, `center` is `center` and `right` is `end` ([#642](https://github.com/studiometa/ui/pull/642))
- **CarouselDrag:** let the track's own `scroll-snap-type` decide whether a drop snaps — on `none` the drag coasts to the projected position and stops between slides, which is what `fitBounds: false` did ([#642](https://github.com/studiometa/ui/pull/642))
- **CarouselDrag:** carry the pointer's velocity into the drag settle. The track now leaves the pointer at the speed the hand had and decays at the drag service's own rate, instead of `behavior: 'smooth'` easing in from a standstill. The projection comes from the service too, so the same flick throws the same distance on every device ([#642](https://github.com/studiometa/ui/pull/642))
- **Disclosure:** stop writing the open state back to the DOM — a stylesheet selecting `[data-option-open]` after the first render must select `[aria-expanded="true"]` instead ([#642](https://github.com/studiometa/ui/pull/642))
- **Dialog:** look up a duck-typed `waitUntil()` extension by the event's own name (`open()`, `close()`) instead of v1's `enter()`/`leave()` pair, built on js-toolkit v4's `emitExtendable()`. Thenables are unaffected ([#642](https://github.com/studiometa/ui/pull/642))
- **Indexable:** read `reverse` and `boundary` from `this.isReverse` and `this.boundary` — `$options` is read-only in v4, so `this.$options.reverse = true` no longer works ([#642](https://github.com/studiometa/ui/pull/642))

### Added

- **Carousel:** add the `CarouselDots`, `CarouselThumbnails`, `CarouselCount`, `CarouselProgress` and `CarouselPlay` controls, each on its own element and each optional. `Carousel` declares its whole family, so `registerComponent(Carousel)` is enough to register every child ([#642](https://github.com/studiometa/ui/pull/642))
- **Carousel:** publish a `progress` event and a `--carousel-progress` custom property that follow the scroll offset continuously, plus `--carousel-item-active` on each slide in place of an `.is-active` class ([#642](https://github.com/studiometa/ui/pull/642))
- **@studiometa/ui:** add the `/AbstractFigure`, `/AbstractFigureDynamic`, `/AbstractTrack`, `/ActionEvent`, `/TrackEvent` and `/DataRegistry` subpaths ([#642](https://github.com/studiometa/ui/pull/642))

## [v1.11.1](https://github.com/studiometa/ui/compare/1.11.0..1.11.1) (2026-09-01)

This patch extends the `historyUrl` separation introduced in `1.11.0` to the declarative link and form handlers, which still bypassed it.

### Fixed

- **Fetch:** apply the `historyUrl` separation to a link click and a form submit, not only to a bare `fetch()` call — the declarative handlers passed the resolved URL on, which read as a caller naming a destination and kept a `src` in the address bar ([#646](https://github.com/studiometa/ui/pull/646))

## [v1.11.0](https://github.com/studiometa/ui/compare/1.10.0..1.11.0) (2026-09-01)

This release is led by `@studiometa/ui-motion`, a new package for declarative animation with [Motion](https://motion.dev), and by the `dom-update` protocol event — a shared announcement that lets a component substitute how an imminent DOM change is applied, which `DataBind`, `Dialog` and `Fetch` all now speak.

### Added

- **@studiometa/ui-motion:** add a new `@studiometa/ui-motion` package with the `Motion`, `MotionScrollTimeline`, `MotionSequence` and `MotionView` components to animate elements declaratively with [Motion](https://motion.dev) ([#628](https://github.com/studiometa/ui/pull/628), [#629](https://github.com/studiometa/ui/pull/629), [#630](https://github.com/studiometa/ui/pull/630), [#633](https://github.com/studiometa/ui/pull/633), [#636](https://github.com/studiometa/ui/pull/636), [#637](https://github.com/studiometa/ui/pull/637), [#638](https://github.com/studiometa/ui/pull/638), [#640](https://github.com/studiometa/ui/pull/640), [#641](https://github.com/studiometa/ui/pull/641))
- **DataBind:** add the `data-bind:if` virtual binding to render `<template>` content conditionally, announcing each change with the bubbling `dom-update` protocol event ([#626](https://github.com/studiometa/ui/pull/626), [#634](https://github.com/studiometa/ui/pull/634))

### Fixed

- **Fetch:** send every value of a repeated GET form field instead of the last one, so a checkbox group or a `<select multiple>` no longer reaches the server with one of its values ([#643](https://github.com/studiometa/ui/pull/643))
- **Fetch:** push the element's own destination in history rather than the fetched URL, so a `src` pointing at a lighter endpoint no longer leaks into the address bar — see the new `historyUrl` getter ([#643](https://github.com/studiometa/ui/pull/643))

### Changed

- **Dialog:** make the `open` and `close` events bubble and extendable with `event.detail.waitUntil()`, which also accepts a transitioner ([#627](https://github.com/studiometa/ui/pull/627), [#635](https://github.com/studiometa/ui/pull/635))
- **Fetch:** announce content updates with the bubbling `dom-update` protocol event and route the default view transition through the shared `viewTransition` scheduler ([#632](https://github.com/studiometa/ui/pull/632))

## [v1.10.0](https://github.com/studiometa/ui/compare/1.9.0..1.10.0) (2026-08-11)

This release promotes the `1.10.0` beta line to stable. It bundles every change published across `1.10.0-beta.0` through `1.10.0-beta.6`, see the sections below for the per-beta breakdown and pull request references. The bespoke browser CDN and the `@studiometa/ui-autoload` package explored during the beta line were both superseded before stable: load the packages from an ESM CDN such as [esm.sh](https://esm.sh) with the built-in `/autoload` entries instead, see the [Autoloading guide](https://ui.studiometa.dev/guide/autoloading/).

### Added

- **@studiometa/ui-mapbox:** add a new `@studiometa/ui-mapbox` package with `MapboxMap`, `MapboxMarker`, `MapboxPopup`, `MapboxCluster`, `MapboxSource`, `MapboxLayer`, `MapboxImage`, the control components, `MapboxGeocoder` and `StoreLocator` components ([#561](https://github.com/studiometa/ui/pull/561), [#620](https://github.com/studiometa/ui/pull/620))
- **Autoloading:** add the `@studiometa/ui/autoload` and `@studiometa/ui-mapbox/autoload` side-effect entries, registering each package's manifest with the `@studiometa/js-toolkit` autoload runtime for declarative, no-build usage ([#598](https://github.com/studiometa/ui/pull/598), [#614](https://github.com/studiometa/ui/pull/614), [#617](https://github.com/studiometa/ui/pull/617))
- **Toaster:** add the `Toaster` and `Toast` components — a headless notifications region built on two `aria-live` regions, each toast a `Timer`-based `Toast` with a pausable auto-dismiss countdown ([#572](https://github.com/studiometa/ui/pull/572))

### Changed

- Require `@studiometa/js-toolkit` `^3.9.0` as a peer dependency ([#617](https://github.com/studiometa/ui/pull/617))
- Replace every `export *` barrel re-export with explicit named exports so the public surface is statically analyzable ([#611](https://github.com/studiometa/ui/pull/611))
- Import js-toolkit values from their per-symbol subpaths instead of the package barrel, shrinking every component's esm.sh footprint ([#619](https://github.com/studiometa/ui/pull/619))
- Move sources under `src/`, build to `dist/`, and publish the package folder with a single root `package.json` ([#620](https://github.com/studiometa/ui/pull/620))
- **Build:** migrate the library builds from esbuild to tsdown ([#585](https://github.com/studiometa/ui/pull/585))

## [v1.10.0-beta.6](https://github.com/studiometa/ui/compare/1.10.0-beta.5..1.10.0-beta.6) (2026-08-10)

### Added

- **@studiometa/ui-mapbox:** expose each component at its own explicit subpath, e.g. `@studiometa/ui-mapbox/MapboxMap` ([#620](https://github.com/studiometa/ui/pull/620))

### Changed

- **@studiometa/ui, @studiometa/ui-mapbox:** import js-toolkit values from their per-symbol subpaths instead of the package barrel, shrinking every component's esm.sh footprint ([#619](https://github.com/studiometa/ui/pull/619))
- **@studiometa/ui-mapbox:** move sources under `src/`, build to `dist/`, and publish the package folder with a single root `package.json` ([#620](https://github.com/studiometa/ui/pull/620))
- **@studiometa/ui:** move sources under `src/`, build to `dist/`, and publish the package folder with a single root `package.json`; in-repo tooling resolves the `.ts` sources through a `typescript` export condition ([#620](https://github.com/studiometa/ui/pull/620))

### Removed

- **@studiometa/ui, @studiometa/ui-mapbox:** remove the redundant `.js` subpath exports; use the extensionless subpaths instead ([#620](https://github.com/studiometa/ui/pull/620))

## [v1.10.0-beta.5](https://github.com/studiometa/ui/compare/1.10.0-beta.4..1.10.0-beta.5) (2026-08-06)

### Changed

- **@studiometa/ui, @studiometa/ui-mapbox:** the declarative autoload engine moved to `@studiometa/js-toolkit`, now a `>= 3.9.0-beta.0` peer dependency. Each package ships its own side-effect entry — `import '@studiometa/ui/autoload'` and `import '@studiometa/ui-mapbox/autoload'` — that registers the package manifest with the js-toolkit autoload runtime, replacing the removed `@studiometa/ui-autoload/{ui,ui-mapbox}` entries. The eager `<meta>` name is now `js-toolkit:eager` and the failure event is now `js-toolkit:error`. The programmatic API (`autoload`, `registerManifests`, `defineManifest`, `fromMetaGlob`, `fromWebpackContext`) is imported from `@studiometa/js-toolkit` ([#617](https://github.com/studiometa/ui/pull/617))

### Removed

- **@studiometa/ui-autoload:** remove the package. Its engine now lives in `@studiometa/js-toolkit` (`>= 3.9.0-beta.0`) and its per-package side-effect entries were replaced by `@studiometa/ui/autoload` and `@studiometa/ui-mapbox/autoload` ([#617](https://github.com/studiometa/ui/pull/617))

## [v1.10.0-beta.4](https://github.com/studiometa/ui/compare/1.10.0-beta.3..1.10.0-beta.4) (2026-08-06)

### Added

- **@studiometa/ui-autoload:** add helpers to build and register a custom component manifest, so an application can autoload its own js-toolkit components alongside the packaged ones. `defineManifest({ modules, … })` turns a record of lazy importers into a manifest (it derives each `data-component` token from the module path and resolves the matching export), `fromMetaGlob()` and `fromWebpackContext()` adapt a Vite `import.meta.glob` or a webpack `import.meta.webpackContext` into that record, and `registerManifests(…)` registers several manifests at once with the shared runtime (the last manifest wins on token collisions). The informational `packageName`, `subpath`, `exportName` and `group` fields of a manifest entry are now optional ([#614](https://github.com/studiometa/ui/pull/614))

### Changed

- **@studiometa/ui, @studiometa/ui-mapbox:** replace every `export *` barrel re-export with explicit named `export { ... }` (values and `type`-only specifiers) so the public surface is statically analyzable. This lets bundlers and esm.sh keep every export name and tree-shake reliably, matching the same change made in `@studiometa/js-toolkit` 3.8.1. The exported API is unchanged — a type-checker snapshot of each barrel's full surface guards against regressions ([#611](https://github.com/studiometa/ui/pull/611))

### Removed

- **Browser CDN:** drop the bespoke browser CDN (the private `@studiometa/ui-cdn` Cloudflare Worker + R2 package, its `cdn:*` scripts, and the `cdn-*` CI workflows) along with the `guide/browser-cdn/` documentation. Load `@studiometa/ui-autoload` from an ESM CDN such as [esm.sh](https://esm.sh) instead — `import 'https://esm.sh/@studiometa/ui-autoload@next/ui'` — which serves the package as native ES modules and resolves its peer dependencies. See the new [Autoloading guide](https://ui.studiometa.dev/guide/autoloading/)

## [v1.10.0-beta.3](https://github.com/studiometa/ui/compare/1.10.0-beta.2..1.10.0-beta.3) (2026-08-05)

### Fixed

- **Browser CDN:** declaration files now re-export through `.d.ts` chunk specifiers (e.g. `./chunks/Action-<hash>.d.ts`) instead of `.js`, matching esm.sh, so a cross-origin TypeScript language server — such as the playground editor (modern-monaco) — resolves real types and JSDoc from the CDN instead of falling back to `any` ([#608](https://github.com/studiometa/ui/pull/608))

### Added

- **Browser CDN:** serve a static `Link: rel=modulepreload` header advertising each entry's bootstrap dependencies (the autoload runtime chunk and the package manifest) so they load in parallel; component chunks stay lazy and are never preloaded ([#606](https://github.com/studiometa/ui/pull/606))

### Changed

- **@studiometa/ui-autoload:** declare `@studiometa/ui` and `@studiometa/ui-mapbox` as exact-version, optional peer dependencies, kept in lockstep on every release, so consumers (and esm.sh) resolve the matching component manifest version ([#607](https://github.com/studiometa/ui/pull/607))

## [v1.10.0-beta.2](https://github.com/studiometa/ui/compare/1.10.0-beta.1..1.10.0-beta.2) (2026-08-05)

### Added

- **@studiometa/ui-autoload:** add per-package side-effect entries — `import '@studiometa/ui-autoload/ui'` and `import '@studiometa/ui-autoload/ui-mapbox'` register a package's manifest and start the autoloader, coalescing into a single loader when both are imported; the same entries work bundled from npm or loaded from the CDN. Expose the pure `autoload({ manifests, root?, eager? })` and `composeManifests()` API for custom composition ([#598](https://github.com/studiometa/ui/pull/598))
- **@studiometa/ui-autoload:** declare eager components with a `<meta name="studiometa-ui:eager" content="Accordion, Action, Modal">` element (comma-separated tokens, concatenated across metas, trimmed and de-duplicated) instead of a query string ([#598](https://github.com/studiometa/ui/pull/598))
- **Browser CDN:** publish `@studiometa/ui-autoload` as its own versioned tree (`/ui-autoload@<version>/ui`, `/ui-autoload@<version>/ui-mapbox`), versioned in lockstep with `ui` and `ui-mapbox`, and expose each package's manifest at `/ui@<version>/manifest.js` and `/ui-mapbox@<version>/manifest.js` ([#599](https://github.com/studiometa/ui/pull/599), [#600](https://github.com/studiometa/ui/pull/600), [#601](https://github.com/studiometa/ui/pull/601))

### Removed

- **Browser CDN:** remove the bespoke `/ui@<version>/autoload.js` entry and its `?components=` query in favour of the `@studiometa/ui-autoload` tree and the `<meta name="studiometa-ui:eager">` declaration. This is a breaking change to a days-old beta surface: replace the marked `<script … data-studiometa-ui>` with `import 'https://cdn.studiometa.dev/ui-autoload@<version>/ui'` ([#598](https://github.com/studiometa/ui/pull/598))

## [v1.10.0-beta.1](https://github.com/studiometa/ui/compare/1.10.0-beta.0..1.10.0-beta.1) (2026-08-05)

### Changed

- **Browser CDN:** align the `next` distribution tag with the latest prerelease (npm parity), decoupled from the rolling `main` channel — `latest` names the latest stable release, `next` the latest prerelease, and `main` the rolling `main-<sha>` channel ([#588](https://github.com/studiometa/ui/pull/588), [#589](https://github.com/studiometa/ui/pull/589))

## [v1.10.0-beta.0](https://github.com/studiometa/ui/compare/1.9.0..1.10.0-beta.0) (2026-08-04)

### Added

- **Browser CDN:** add an official browser CDN (`cdn.studiometa.dev`) — one `<script type="module">` with declarative `data-component` autoloading, immutable versioned releases, per-component subpath imports (`/ui@<version>/Action.js`) mirroring the npm subpaths, a JSON registry at the root, and per-PR previews; `mapbox-gl` is consumer-provided via an import map ([#573](https://github.com/studiometa/ui/pull/573), [#578](https://github.com/studiometa/ui/pull/578), [#579](https://github.com/studiometa/ui/pull/579))
- **@studiometa/ui-autoload:** add a generic, side-effect-free declarative autoloader package; `@studiometa/ui` and `@studiometa/ui-mapbox` each expose a `./manifest` (token → lazy `import()`) that the autoloader composes, and the CDN builds on it instead of a bespoke loader ([#580](https://github.com/studiometa/ui/pull/580))
- **Browser CDN:** ship a TypeScript declaration (`.d.ts`) for every entry with an `X-TypeScript-Types` response header, so consumers importing from the CDN keep editor autocomplete ([#581](https://github.com/studiometa/ui/pull/581))
- **Browser CDN:** serve `@studiometa/ui-mapbox` from its own `/ui-mapbox@<version>/` tree (barrel plus per-component subpaths), mirroring `ui` and `js-toolkit` ([#583](https://github.com/studiometa/ui/pull/583))
- **Mapbox:** provide `mapbox-gl` (and the optional geocoder) dynamically — add `provideMapboxGl` / `provideMapboxGeocoder` injection and `resolveMapboxGl` / `resolveMapboxGeocoder` resolvers so a host can supply its own instance; `mapbox-gl` is otherwise resolved with a lazy `import()` on first map build instead of a bundled static import ([#575](https://github.com/studiometa/ui/pull/575))
- **Toaster:** add the `Toaster` and `Toast` components — a headless notifications region built on two `aria-live` regions so toasts are announced without moving focus, each toast a `Timer`-based `Toast` with a pausable auto-dismiss countdown, and stacking animated through the `viewTransition` scheduler ([#572](https://github.com/studiometa/ui/pull/572))

### Changed

- **Playground:** load `@studiometa/js-toolkit`, `@studiometa/ui` and `@studiometa/ui-mapbox` from the browser CDN instead of esm.sh and locally bundled sources ([#584](https://github.com/studiometa/ui/pull/584))
- **Build:** migrate every library build from esbuild to tsdown, and build `@studiometa/ui` into `packages/ui/dist` for parity with the other packages ([#585](https://github.com/studiometa/ui/pull/585))
- **Release:** publish the npm packages with tokenless trusted publishing (OIDC provenance, no token) and publish the new `@studiometa/ui-autoload` package ([#586](https://github.com/studiometa/ui/pull/586))

## [v1.9.0](https://github.com/studiometa/ui/compare/1.8.0..1.9.0) (2026-07-29)

This release promotes the `1.9.0` beta line to stable. It bundles every change published across `1.9.0-beta.0` through `1.9.0-beta.5` — see the sections below for the per-beta breakdown and pull request references.

### Added

- **Carousel:** add the `Carousel` component (`CarouselWrapper`, `CarouselItem`, `CarouselBtn`, `CarouselDrag`) built on the `Indexable` primitive, using native scroll-snap on touch devices and pointer drag on fine-pointer devices, with `clamp`, `loop` and `bounce` boundary modes ([#553](https://github.com/studiometa/ui/pull/553))
- **Dialog:** add the `Dialog` component for accessible modal and drawer patterns ([#538](https://github.com/studiometa/ui/pull/538))
- **Timer:** add the `Timer` and `TimerProgress` primitives — a headless countdown emitting bubbling lifecycle events with a `requestAnimationFrame`-driven progress signal ([#545](https://github.com/studiometa/ui/pull/545))
- **InView:** add the `InView` primitive emitting directional `in-view`/`out-of-view` viewport events, together with an `InViewOnce` variant ([#535](https://github.com/studiometa/ui/pull/535))
- **ViewTransition:** add the `ViewTransition` component and its `viewTransition` helper ([#537](https://github.com/studiometa/ui/pull/537))
- **ClickOutside:** add the `ClickOutside` primitive that dispatches a `click-outside` event when a click lands outside its element, pairing with `Action` to react declaratively ([#557](https://github.com/studiometa/ui/pull/557))
- **Track:** add `Track`, `TrackShopify` and `TrackContext` components for declarative analytics tracking (dataLayer/GTM and Shopify providers, ancestor-merged context) ([#508](https://github.com/studiometa/ui/pull/508))
- **Data:** add the `DataScope` component for scoped reactive groups, together with data mutation helpers, virtual bindings and form-control (input) bindings ([#511](https://github.com/studiometa/ui/pull/511), [#513](https://github.com/studiometa/ui/pull/513), [#514](https://github.com/studiometa/ui/pull/514), [#515](https://github.com/studiometa/ui/pull/515))
- **Indexable:** add the `Indexable` primitive and the `withIndex` decorator, with a `total` option so it can be used standalone from HTML without subclassing ([#491](https://github.com/studiometa/ui/pull/491), [#526](https://github.com/studiometa/ui/pull/526))
- **Fetch:** add a `src` option and no-argument `fetch()` call, plus `FetchShopifyPartial` and `FetchShopifySection` adapters for Shopify's Section Rendering API ([#536](https://github.com/studiometa/ui/pull/536), [#529](https://github.com/studiometa/ui/pull/529), [#550](https://github.com/studiometa/ui/pull/550))
- **ESLintPluginUi:** add the `@studiometa/eslint-plugin-ui` package with ESLint/Oxlint rules to help discover and use `@studiometa/ui` components ([#503](https://github.com/studiometa/ui/pull/503))

### Changed

- Require `@studiometa/js-toolkit` `^3.8.0` as a peer dependency ([#546](https://github.com/studiometa/ui/pull/546))
- **Data:** refactor reactivity onto signals with globally-shared channels ([#515](https://github.com/studiometa/ui/pull/515))
- **Fetch:** `FetchShopifyPartial`'s `partials` option now takes a comma-separated string instead of a JSON array ([#550](https://github.com/studiometa/ui/pull/550))
- **Docs:** standardise component registration on `registerComponent` across the usage guide and story files ([#542](https://github.com/studiometa/ui/pull/542), [#543](https://github.com/studiometa/ui/pull/543))

### Deprecated

- **Modal / Panel:** deprecate the `Modal` and `Panel` components in favour of `Dialog` ([#540](https://github.com/studiometa/ui/pull/540), [#541](https://github.com/studiometa/ui/pull/541))

### Fixed

- **Figure / FigureVideo:** stop hanging forever when an image or poster fails to load — the failed load is now caught and logged ([#518](https://github.com/studiometa/ui/issues/518))
- **Fetch:** let the `src` option take precedence over a `<form>`'s `action` or an `<a>`'s `href` when explicitly set ([#555](https://github.com/studiometa/ui/pull/555))
- **Slider:** fix `SliderBtn`, `SliderCount`, `SliderDots` and `SliderProgress` crashing when mounted before their parent `Slider` ([#507](https://github.com/studiometa/ui/pull/507))
- **Accordion:** fix `AccordionItem` option inheritance relying on the deprecated `$parent` accessor ([#507](https://github.com/studiometa/ui/pull/507))

## [v1.9.0-beta.5](https://github.com/studiometa/ui/compare/1.9.0-beta.4..1.9.0-beta.5) (2026-07-29)

### Added

- **ClickOutside:** add the `ClickOutside` primitive that dispatches a `click-outside` event when a click lands outside its element, pairing with `Action` to react declaratively ([#557](https://github.com/studiometa/ui/pull/557))

## [v1.9.0-beta.4](https://github.com/studiometa/ui/compare/1.9.0-beta.3..1.9.0-beta.4) (2026-07-28)

### Added

- **Carousel:** add the `Carousel` component (with `CarouselWrapper`, `CarouselItem`, `CarouselBtn` and `CarouselDrag`) built on the `Indexable` primitive, using native scroll-snap on touch devices and pointer drag on fine-pointer devices, with support for the `clamp`, `loop` and `bounce` boundary modes ([#553](https://github.com/studiometa/ui/pull/553))

### Fixed

- **Fetch:** let the `src` option take precedence over a `<form>`'s `action` or an `<a>`'s `href` when explicitly set, instead of being ignored on those elements ([#555](https://github.com/studiometa/ui/pull/555))

## [v1.9.0-beta.3](https://github.com/studiometa/ui/compare/1.9.0-beta.2..1.9.0-beta.3) (2026-07-27)

### Added

- **Fetch:** add `FetchShopifySection`, an adapter for Shopify's stable Section Rendering API ([#550](https://github.com/studiometa/ui/pull/550))

### Changed

- **Fetch:** `FetchShopifyPartial`'s `partials` option now takes a comma-separated string instead of a JSON array ([#550](https://github.com/studiometa/ui/pull/550))

## [v1.9.0-beta.2](https://github.com/studiometa/ui/compare/1.9.0-beta.1..1.9.0-beta.2) (2026-07-23)

### Added

- **InView:** add the `InView` primitive emitting directional `in-view`/`out-of-view` viewport events, together with an `InViewOnce` variant ([#535](https://github.com/studiometa/ui/pull/535))
- **Fetch:** add a `src` option and a no-argument `fetch()` call ([#536](https://github.com/studiometa/ui/pull/536))
- **ViewTransition:** add the `ViewTransition` component and its `viewTransition` helper ([#537](https://github.com/studiometa/ui/pull/537))
- **Dialog:** add the `Dialog` component for accessible modal and drawer patterns ([#538](https://github.com/studiometa/ui/pull/538))
- **Fetch:** add `FetchShopifyPartial`, an adapter targeting the Shopify Section Rendering API ([#529](https://github.com/studiometa/ui/pull/529), [#531](https://github.com/studiometa/ui/pull/531))
- **Timer:** add the `Timer` and `TimerProgress` primitives — a headless countdown emitting bubbling lifecycle events, with a `requestAnimationFrame`-driven progress signal ([#545](https://github.com/studiometa/ui/pull/545))

### Changed

- Bump `@studiometa/js-toolkit` to `3.8.0` ([#546](https://github.com/studiometa/ui/pull/546))
- **Docs:** standardise component registration on `registerComponent` across the usage guide and story files ([#542](https://github.com/studiometa/ui/pull/542), [#543](https://github.com/studiometa/ui/pull/543))

### Deprecated

- **Modal / Panel:** deprecate the `Modal` and `Panel` components in favour of `Dialog` ([#540](https://github.com/studiometa/ui/pull/540), [#541](https://github.com/studiometa/ui/pull/541))

## [v1.9.0-beta.1](https://github.com/studiometa/ui/compare/1.9.0-beta.0..1.9.0-beta.1) (2026-07-21)

### Added

- Add an Indexable primitive component and a withIndex decorator ([#491](https://github.com/studiometa/ui/pull/491), [0394a1df](https://github.com/studiometa/ui/commit/0394a1df))
- **Track:** add `Track`, `TrackShopify` and `TrackContext` components for declarative analytics tracking (dataLayer/GTM and Shopify providers, ancestor-merged context) ([#508](https://github.com/studiometa/ui/pull/508))
- **Data:** add the `DataScope` component for scoped reactive groups, together with data mutation helpers, virtual bindings and form-control (input) bindings ([#511](https://github.com/studiometa/ui/pull/511), [#513](https://github.com/studiometa/ui/pull/513), [#514](https://github.com/studiometa/ui/pull/514), [#515](https://github.com/studiometa/ui/pull/515))
- **Indexable:** add a `total` option so the primitive can be used standalone from HTML (e.g. `data-option-total="3"`) without subclassing to set `length` ([#526](https://github.com/studiometa/ui/pull/526))

### Changed

- **Data / Indexable:** align private and protected class members to the `__` prefix convention (with `@private`/`@protected` docblocks), dropping the erasable-only TypeScript `private`/`protected` keywords in favour of runtime-discoverable internals
- **Data:** refactor reactivity onto signals with globally-shared channels ([#515](https://github.com/studiometa/ui/pull/515))
- **DataScope:** resolve scoped groups through the `withGroup` decorator's new `getScope`/`getGroup` options and `getScopedGroups` helper, and require `@studiometa/js-toolkit` `^3.7.0`
- **Indexable:** reflect the `bounce` boundary through the new `fold` math util and require `@studiometa/js-toolkit` `^3.7.0`
- **Slider:** require `@studiometa/js-toolkit` `^3.6.0` and share the current index through a per-instance store instead of the deprecated `$parent` accessor ([#507](https://github.com/studiometa/ui/pull/507))
- **Figure / FigureVideo:** delegate image loading to the `@studiometa/js-toolkit` `loadImage` util and drop the local re-implementation, deduplicate the `normalizeSize` helper, and replace the hand-rolled kebab→camelCase regex in `Data` form controls with the toolkit's memoized `camelCase` ([#518](https://github.com/studiometa/ui/issues/518))

### Fixed

- **Figure / FigureVideo:** stop hanging forever when an image or poster fails to load — the failed load is now caught and logged instead of leaving the component stuck ([#518](https://github.com/studiometa/ui/issues/518))
- **Slider:** fix `SliderBtn`, `SliderCount`, `SliderDots` and `SliderProgress` crashing when mounted before their parent `Slider` ([#507](https://github.com/studiometa/ui/pull/507))
- **Accordion:** fix `AccordionItem` option inheritance relying on the deprecated `$parent` accessor ([#507](https://github.com/studiometa/ui/pull/507))

## [v1.9.0-beta.0](https://github.com/studiometa/ui/compare/1.8.0..1.9.0-beta.0) (2026-05-11)

### Added

- **ESLintPluginUi:** add a new `@studiometa/eslint-plugin-ui` package with ESLint/Oxlint rules to help developers discover and use components from `@studiometa/ui` ([#503](https://github.com/studiometa/ui/pull/503))

### Fixed

- **Config:** fix deprecated `moduleResolution: node` value in root `tsconfig.json` ([#503](https://github.com/studiometa/ui/pull/503))

## [v1.8.0](https://github.com/studiometa/ui/compare/1.7.0..1.8.0) (2026-03-25)

### Added

- **ScrollAnimation:** add a `withScrollAnimationDebug` decorator ([#494](https://github.com/studiometa/ui/pull/494))
- **TwigExtension:** add a Composer plugin for build-time icon fetching ([#498](https://github.com/studiometa/ui/issues/498), [#499](https://github.com/studiometa/ui/pull/499))

### Changed

- **TwigExtension:** bump minimum PHP version from `^8.1` to `^8.3` ([#499](https://github.com/studiometa/ui/pull/499))
- **TwigExtension:** change package type to `composer-plugin`, users will be prompted to allow the plugin on `composer install` ([#499](https://github.com/studiometa/ui/pull/499))
- **TwigExtension:** the Composer plugin makes HTTP requests to the Iconify API on `composer install`/`update`, disable with `"enabled": false` in offline environments ([#499](https://github.com/studiometa/ui/pull/499))
- **TwigExtension:** move `iconify/json` and `iconify/json-tools` from `require` to `require-dev`, the new Composer plugin fetches only the icons used in templates from the Iconify API ([#498](https://github.com/studiometa/ui/issues/498), [#499](https://github.com/studiometa/ui/pull/499))
- **ScrollAnimation:** refactor components into `ScrollAnimationTimeline` and `ScrollAnimationTarget` ([#441](https://github.com/studiometa/ui/issues/441) [#494](https://github.com/studiometa/ui/pull/494), [a5d0e29](https://github.com/studiometa/ui/commit/a5d0e29))
- **Playground:** update `@studiometa/playground` from 0.2.1 to 0.3.6 and replace custom preview components with `@studiometa/playground-preview` web component ([#500](https://github.com/studiometa/ui/pull/500), [56a873f](https://github.com/studiometa/ui/commit/56a873f))

### Fixed

- **ScrollAnimation:** complete animation to nearest boundary on destroy ([#444](https://github.com/studiometa/ui/issues/444), [#496](https://github.com/studiometa/ui/pull/496), [ecb63dd](https://github.com/studiometa/ui/commit/ecb63dd))

## [v1.7.0](https://github.com/studiometa/ui/compare/1.6.0..1.7.0) (2025-11-11)

### Added

- **Transition:** add events ([#484](https://github.com/studiometa/ui/pull/484), [e213ee1](https://github.com/studiometa/ui/commit/e213ee1))
- **Transition:** add a `toggle()` method ([#381](https://github.com/studiometa/ui/issues/381), [#484](https://github.com/studiometa/ui/pull/484), [6cd23a1](https://github.com/studiometa/ui/commit/6cd23a1))

### Changed

- Serve `.md` files as plain text if requested ([7e7d17e](https://github.com/studiometa/ui/commit/7e7d17e))
- Remove the `/-/` prefix from the docs ([dbc2654](https://github.com/studiometa/ui/commit/dbc2654))

## [v1.6.0](https://github.com/studiometa/ui/compare/1.5.1..1.6.0) (2025-11-11)

### Added

- **Fetch:** add a `response` option to allow changing body extraction ([#477](https://github.com/studiometa/ui/issues/477), [#478](https://github.com/studiometa/ui/pull/478), [09cefc7](https://github.com/studiometa/ui/commit/09cefc7))
- **Fetch:** add a `fetch-response` event ([#476](https://github.com/studiometa/ui/issues/476), [#478](https://github.com/studiometa/ui/pull/478), [1e4ca10](https://github.com/studiometa/ui/commit/1e4ca10))

### Fixed

- **Fetch:** fix `viewTransition` option missing ([#478](https://github.com/studiometa/ui/pull/478), [ae9374f](https://github.com/studiometa/ui/commit/ae9374f))
- **Fetch:** fix using the correct `requestInit` in events ([#478](https://github.com/studiometa/ui/pull/478), [a4e0ae5](https://github.com/studiometa/ui/commit/a4e0ae5))

## [v1.5.1](https://github.com/studiometa/ui/compare/1.5.0..1.5.1) (2025-11-06)

### Fixed

- **Fetch:** fix fetch GET request having a body ([#473](https://github.com/studiometa/ui/pull/473), [f8e9a15](https://github.com/studiometa/ui/commit/f8e9a15))

## [v1.5.0](https://github.com/studiometa/ui/compare/1.4.0..1.5.0) (2025-11-06)

### Added

- **Action:** add support for `this` and `$el` parameters in effects (#468, [#471](https://github.com/studiometa/ui/pull/471), [9605b7b](https://github.com/studiometa/ui/commit/9605b7b))
- **Fetch:** add an `abort(reason?: any)` method ([#470](https://github.com/studiometa/ui/pull/470), [8aaf46f](https://github.com/studiometa/ui/commit/8aaf46f))
- **Action:** expose instances from the action element to the effect function ([#468](https://github.com/studiometa/ui/issues/468), [#471](https://github.com/studiometa/ui/pull/471), [0e56735](https://github.com/studiometa/ui/commit/0e56735))

### Changed

- **Fetch:** improve error handling ([#470](https://github.com/studiometa/ui/pull/470), [028e4ca](https://github.com/studiometa/ui/commit/028e4ca))
- **Fetch:** remove an unnecessary check ([#469](https://github.com/studiometa/ui/pull/469), [74f8b9c](https://github.com/studiometa/ui/commit/74f8b9c))
- **Fetch:** improve performance ([#469](https://github.com/studiometa/ui/pull/469), [8a389ae](https://github.com/studiometa/ui/commit/8a389ae))
- **Fetch:** skip already updated elements ([#469](https://github.com/studiometa/ui/pull/469), [8aef550](https://github.com/studiometa/ui/commit/8aef550))

### Fixed

- **Action:** fix a bug where empty effects were created ([#471](https://github.com/studiometa/ui/pull/471), [c222e2d](https://github.com/studiometa/ui/commit/c222e2d))
- **Fetch:** fix default client ([#470](https://github.com/studiometa/ui/pull/470), [6aa32e0](https://github.com/studiometa/ui/commit/6aa32e0))

## [v1.4.0](https://github.com/studiometa/ui/compare/1.3.0..1.4.0) (2025-11-04)

### Added

- Add a [`Fetch` component](https://ui.studiometa.dev/components/Fetch/) ([#448](https://github.com/studiometa/ui/issues/448), [#465](https://github.com/studiometa/ui/pull/465), [0b67c03](https://github.com/studiometa/ui/commit/0b67c03))

### Fixed

- Fix compatibility with Tailwind v4 ([#466](https://github.com/studiometa/ui/pull/466), [94b4e05](https://github.com/studiometa/ui/commit/94b4e05))

## [v1.3.0](https://github.com/studiometa/ui/compare/1.2.0..1.3.0) (2025-10-29)

### Added

- **DataBind:** add support for immediate propagation on mount ([#280](https://github.com/studiometa/ui/issues/280), [#461](https://github.com/studiometa/ui/pull/461), [71b0225](https://github.com/studiometa/ui/commit/71b0225))
- **DataBind:** add a namespace to groups ([#461](https://github.com/studiometa/ui/pull/461), [2557c81](https://github.com/studiometa/ui/commit/2557c81))
- **FrameTarget:** add support for `<script>` element injection ([#449](https://github.com/studiometa/ui/pull/449), [a597952](https://github.com/studiometa/ui/commit/a597952))

### Fixed

- **Slider:** fix a bug where the slider can get stuck when dragging vertically ([#451](https://github.com/studiometa/ui/pull/451), [6955e5a](https://github.com/studiometa/ui/commit/6955e5a))

### Changed

- **DataBind:** improve default types for values on `<input type="number">` and `<input type="date">` ([#266](https://github.com/studiometa/ui/issues/266), [#450](https://github.com/studiometa/ui/pull/450), [70ba74c](https://github.com/studiometa/ui/commit/70ba74c))
- Migrate to tsgo ([#460](https://github.com/studiometa/ui/pull/460), [4a8a565](https://github.com/studiometa/ui/commit/4a8a565))

### Removed

- Remove demos from the documentation ([#452](https://github.com/studiometa/ui/pull/452), [954cb04](https://github.com/studiometa/ui/commit/954cb04))

### Dependencies

- Update @studiometa/playground v0.1.5 → v0.2.1 ([#460](https://github.com/studiometa/ui/pull/460), [119d2cb](https://github.com/studiometa/ui/commit/119d2cb))
- Update @studiometa/js-toolkit v3.1.1 → v3.3.0 ([#457](https://github.com/studiometa/ui/pull/457), [a310b09](https://github.com/studiometa/ui/commit/a310b09), [#461](https://github.com/studiometa/ui/pull/461), [1cdcbbd](https://github.com/studiometa/ui/commit/1cdcbbd))

## [v1.2.0](https://github.com/studiometa/ui/compare/1.1.1..1.2.0) (2025-08-20)

### Added

- **ScrollAnimation:** add support for staggered play range ([#438](https://github.com/studiometa/ui/pull/438), [90da410](https://github.com/studiometa/ui/commit/90da410))

### Changed

- **ScrollAnimation:** refactor for better performance ([#438](https://github.com/studiometa/ui/pull/438), [60c4647](https://github.com/studiometa/ui/commit/60c4647))
- Update devDependencies ([#430](https://github.com/studiometa/ui/pull/430), [d5edf66](https://github.com/studiometa/ui/commit/d5edf66))
- Update docs devDependencies ([#432](https://github.com/studiometa/ui/pull/432), [02599f9](https://github.com/studiometa/ui/commit/02599f9))

### Fixed

- **ScrollAnimation:** fix a bug where children could be out of sync ([#439](https://github.com/studiometa/ui/issues/439), [#438](https://github.com/studiometa/ui/pull/438), [e7790e6](https://github.com/studiometa/ui/commit/e7790e6))

## [v1.1.1](https://github.com/studiometa/ui/compare/1.1.0..1.1.1) (2025-08-14)

### Fixed

- Fix accordion triggering submit when used inside a form ([#433](https://github.com/studiometa/ui/issues/433), [#434](https://github.com/studiometa/ui/pull/434), [37617c1](https://github.com/studiometa/ui/commit/37617c1))

## [v1.1.0](https://github.com/studiometa/ui/compare/1.0.1..1.1.0) (2025-08-01)

### Added

- **Draggable:**
  - Add a `margin` option ([#429](https://github.com/studiometa/ui/pull/429), [fa243ae](https://github.com/studiometa/ui/commit/fa243ae))
  - Add progress information ([#429](https://github.com/studiometa/ui/pull/429), [02fb7d7](https://github.com/studiometa/ui/commit/02fb7d7))
  - Add a `strictFitBounds` option to prevent overflow ([#429](https://github.com/studiometa/ui/pull/429), [fec07f3](https://github.com/studiometa/ui/commit/fec07f3))

### Changed

- **Draggable:** improve bounds read performance ([#429](https://github.com/studiometa/ui/pull/429), [5cd76d2](https://github.com/studiometa/ui/commit/5cd76d2))
- **Slider:** update demos to use `flex` instead of `inline-block` ([8327203](https://github.com/studiometa/ui/commit/8327203))
- Disable editors by default for the documentation previews ([3e22d57](https://github.com/studiometa/ui/commit/3e22d57))
- Update devDependencies ([#419](https://github.com/studiometa/ui/pull/419), [5c66eda](https://github.com/studiometa/ui/commit/5c66eda))
- Update docs devDependencies ([#420](https://github.com/studiometa/ui/pull/420), [be70089](https://github.com/studiometa/ui/commit/be70089))

### Fixed

- **Draggable:** fix the name of the component ([#429](https://github.com/studiometa/ui/pull/429), [c498d5b](https://github.com/studiometa/ui/commit/c498d5b))

## [v1.0.1](https://github.com/studiometa/ui/compare/1.0.0..1.0.1) (2025-07-24)

### Fixed

- **FrameTarget:** fix a bug where the new root was inserted as a child of the current one ([167064a](https://github.com/studiometa/ui/commit/167064a))

## [v1.0.0](https://github.com/studiometa/ui/compare/1.0.0-rc.7..1.0.0) (2025-07-24)

### Added

- **Action:** add support for a `debounce[<delay>]` modifier ([#424](https://github.com/studiometa/ui/issues/424), [#425](https://github.com/studiometa/ui/pull/425), [428b8de](https://github.com/studiometa/ui/commit/428b8de))

### Changed

- **FrameTarget**: differentiate `morph` and `replace` modes ([#394](https://github.com/studiometa/ui/issues/394), [#423](https://github.com/studiometa/ui/pull/423), [65315b8](https://github.com/studiometa/ui/commit/65315b8))
- Update @studiometa/js-toolkit v3.0.4 → v3.0.5 ([23b798d](https://github.com/studiometa/ui/commit/23b798d))

## [v1.0.0-rc.7](https://github.com/studiometa/ui/compare/1.0.0-rc.6..1.0.0-rc.7) (2025-06-19)

### Added

- **Figure:** add support for fallback images ([#196](https://github.com/studiometa/ui/pull/196), [4e64628](https://github.com/studiometa/ui/commit/4e64628))

### Changed

- Update studiometa/twig-toolkit v2.0 → v2.1 ([#196](https://github.com/studiometa/ui/pull/196), [83ec85a](https://github.com/studiometa/ui/commit/83ec85a))

### Fixed

- **Sticky:** fix usage of deleted `merge_html_attributes` filter ([85a8a9e](https://github.com/studiometa/ui/commit/85a8a9e))

## [v1.0.0-rc.6](https://github.com/studiometa/ui/compare/1.0.0-rc.5..1.0.0-rc.6) (2025-06-05)

### Added

- **ImageGrid:** add an `image` block ([#411](https://github.com/studiometa/ui/pull/411), [f128a88](https://github.com/studiometa/ui/commit/f128a88))

### Fixed

- **ImageGrid:** fix responsive ([#411](https://github.com/studiometa/ui/pull/411), [dffda1e](https://github.com/studiometa/ui/commit/dffda1e))
- Fix some Twig JS incompatibilities ([#416](https://github.com/studiometa/ui/pull/416), [60c7faa](https://github.com/studiometa/ui/commit/60c7faa))

## [v1.0.0-rc.5](https://github.com/studiometa/ui/compare/1.0.0-rc.4..1.0.0-rc.5) (2025-05-28)

### Added

- **Prefetch:** add a `prefetched` event ([#409](https://github.com/studiometa/ui/pull/409), [27c91a8](https://github.com/studiometa/ui/commit/27c91a8))

### Modified

- **Prefetch:** refactor the prefetch components `AbstractPrefetch`, `PrefetchWhenOver` and `PrefetchWhenVisible` ([#409](https://github.com/studiometa/ui/pull/409), [fbf5a25](https://github.com/studiometa/ui/commit/fbf5a25))

### Fixed

- **Menu:** fix a bug when the Menu is extended ([#406](https://github.com/studiometa/ui/pull/406), [c9d083d](https://github.com/studiometa/ui/commit/c9d083d))

## [v1.0.0-rc.4](https://github.com/studiometa/ui/compare/1.0.0-rc.3..1.0.0-rc.4) (2025-05-27)

### Fixed

- **Menu:**
  - Fix detection of ancestor ([#403](https://github.com/studiometa/ui/pull/403), [a99610c](https://github.com/studiometa/ui/commit/a99610c))
  - Fix closing of menu on click outside ([#403](https://github.com/studiometa/ui/pull/403), [923566e](https://github.com/studiometa/ui/commit/923566e))

## [v1.0.0-rc.3](https://github.com/studiometa/ui/compare/1.0.0-rc.2..1.0.0-rc.3) (2025-05-23)

### Added

- Add a new `Hoverable` component ([#401](https://github.com/studiometa/ui/pull/401), [2bced85](https://github.com/studiometa/ui/commit/2bced85))

## [v1.0.0-rc.2](https://github.com/studiometa/ui/compare/1.0.0-rc.1..1.0.0-rc.2) (2025-05-12)

### Changed

- ⚠️ **Draggable:** refactor component to add support for bounds, axis options and events ([#388](https://github.com/studiometa/ui/pull/388))

### Fixed

- **Frame:** fix accessing refs and components if they are not present ([#393](https://github.com/studiometa/ui/pull/393), [c997008](https://github.com/studiometa/ui/commit/c997008))

### Dependencies

- Update dependency [@studiometa/js-toolkit](https://github.com/studiometa/js-toolkit) to v3.0.4 ([#395](https://github.com/studiometa/ui/pull/395), [8819913](https://github.com/studiometa/ui/commit/8819913))

## [v1.0.0-rc.1](https://github.com/studiometa/ui/compare/1.0.0-rc.0..1.0.0-rc.1) (2025-05-05)

### Added

- **StyledButton:** add a `size` parameter ([#378](https://github.com/studiometa/ui/pull/378), [9f24dee](https://github.com/studiometa/ui/commit/9f24dee))

### Fixed

- **Slider:** fix a bug where dots transition were triggered without changing slide ([#382](https://github.com/studiometa/ui/pull/382), [21c552a](https://github.com/studiometa/ui/commit/21c552a))
- **DataBind:** fix binding on textarea ([#378](https://github.com/studiometa/ui/pull/378), [9d8879f](https://github.com/studiometa/ui/commit/9d8879f))

### Changed

- **Slider:** improve performance of the `SliderCount` component ([#382](https://github.com/studiometa/ui/pull/382), [ddecd7d](https://github.com/studiometa/ui/commit/ddecd7d), [da7e5b6](https://github.com/studiometa/ui/commit/da7e5b6))
- ⚠️ **Frame:** refactor components for better usability ([#378](https://github.com/studiometa/ui/pull/378))
- **Transition:** refactor group syncing to fix flickering ([#378](https://github.com/studiometa/ui/pull/378), [902cd6c](https://github.com/studiometa/ui/commit/902cd6c))
- **Draggable:** improve performance by preventing layout thrashing ([#378](https://github.com/studiometa/ui/pull/378), [83c2095](https://github.com/studiometa/ui/commit/83c2095))
- **StyledButton:** change default size of styled button ([#378](https://github.com/studiometa/ui/pull/378), [d4d975d](https://github.com/studiometa/ui/commit/d4d975d))

### Removed

- ⚠️ **Slider:** remove complex calculation from the Slider component ([#382](https://github.com/studiometa/ui/pull/382), [74e2638](https://github.com/studiometa/ui/commit/74e2638))
- ⚠️ **Button:** remove the `icon_classes` parameter ([#378](https://github.com/studiometa/ui/pull/378), [42bb524](https://github.com/studiometa/ui/commit/42bb524))

## [v1.0.0-rc.0](https://github.com/studiometa/ui/compare/1.0.0-beta.1..1.0.0-rc.0) (2025-04-16)

### Changed

- ⚠️ Switch LICENSE from MIT to FSL ([dd01b91](https://github.com/studiometa/ui/commit/dd01b91))
- ⚠️ Implement `attr` API for all Twig components ([#70](https://github.com/studiometa/ui/issues/70), [#374](https://github.com/studiometa/ui/pull/374), [d3ba69c](https://github.com/studiometa/ui/commit/d3ba69c))

### Removed

- **Docs:** remove deprecated demos ([#369](https://github.com/studiometa/ui/issues/369), [#375](https://github.com/studiometa/ui/pull/375), [b442195](https://github.com/studiometa/ui/commit/b442195))
- ⚠️ Remove the deprecated TableOfContent component ([#372](https://github.com/studiometa/ui/issues/372), [#373](https://github.com/studiometa/ui/pull/373), [14d2c34](https://github.com/studiometa/ui/commit/14d2c34))

## [v1.0.0-beta.1](https://github.com/studiometa/ui/compare/1.0.0-beta.0..1.0.0-beta.1) (2025-04-14)

### Fixed

- Fix a dependency conflit ([#371](https://github.com/studiometa/ui/pull/371), [3c0b290](https://github.com/studiometa/ui/commit/3c0b290))

### Dependencies

- Update dependency oxlint to v0.15.12 ([#366](https://github.com/studiometa/ui/pull/366), [75fc0ad](https://github.com/studiometa/ui/commit/75fc0ad))
- Update dependency oxlint to v0.15.11 ([#362](https://github.com/studiometa/ui/pull/362), [86f532e](https://github.com/studiometa/ui/commit/86f532e))
- Update dependency @iconify-json/octicon to v1.2.5 ([#361](https://github.com/studiometa/ui/pull/361), [d023417](https://github.com/studiometa/ui/commit/d023417))
- Update dependency @iconify-json/octicon to v1.2.4 ([#359](https://github.com/studiometa/ui/pull/359), [c664631](https://github.com/studiometa/ui/commit/c664631))
- Update dependency @iconify-json/octicon to v1.2.3 ([#356](https://github.com/studiometa/ui/pull/356), [7562ee1](https://github.com/studiometa/ui/commit/7562ee1))
- Update dependency oxlint to v0.15.10 ([#357](https://github.com/studiometa/ui/pull/357), [fc6bdcf](https://github.com/studiometa/ui/commit/fc6bdcf))
- Update dependency oxlint to v0.15.8 ([#355](https://github.com/studiometa/ui/pull/355), [6491759](https://github.com/studiometa/ui/commit/6491759))
- Update dependency twig/twig to v3.19.0 [SECURITY] ([#354](https://github.com/studiometa/ui/pull/354), [e278502](https://github.com/studiometa/ui/commit/e278502))
- Update dependency vitepress to v1.6.3 ([#352](https://github.com/studiometa/ui/pull/352), [e514f1c](https://github.com/studiometa/ui/commit/e514f1c))
- Update vueuse monorepo to v12.5.0 ([#353](https://github.com/studiometa/ui/pull/353), [86f24be](https://github.com/studiometa/ui/commit/86f24be))

## [v1.0.0-beta.0](https://github.com/studiometa/ui/compare/1.0.0-alpha.14..1.0.0-beta.0) (2025-01-21)

### Added

- **Icon:** add support for icon sets ([#344](https://github.com/studiometa/ui/pull/344), [090b1b1](https://github.com/studiometa/ui/commit/090b1b1))
- **TwigExtension:** add a `meta_icon('collection:icon')` Twig function ([#223](https://github.com/studiometa/ui/issues/223), [#344](https://github.com/studiometa/ui/pull/344), [7dfb635](https://github.com/studiometa/ui/commit/7dfb635))
- Add support for PHP 8.4 ([#348](https://github.com/studiometa/ui/pull/348))

### Changed

- ⚠️ Remove the atomic folders ([#343](https://github.com/studiometa/ui/pull/343), [a61d8e6](https://github.com/studiometa/ui/commit/a61d8e6))
- ⚠️ Upgrade twig/twig to ^3.0 ([#348](https://github.com/studiometa/ui/pull/348), [c8e3830](https://github.com/studiometa/ui/commit/c8e3830))
- ⚠️ Upgrade studiometa/twig-toolkit to ^2.0 ([#348](https://github.com/studiometa/ui/pull/348), [39b43c8](https://github.com/studiometa/ui/commit/39b43c8))
- Upgrade @studiometa/js-toolkit to ^3.0 ([#350](https://github.com/studiometa/ui/pull/350), [439288a](https://github.com/studiometa/ui/commit/439288a))

### Removed

- ⚠️ **Icon:** remove the deprecated version ([#344](https://github.com/studiometa/ui/pull/344), [c8a4001](https://github.com/studiometa/ui/commit/c8a4001))
- Remove component specific package.json file ([#343](https://github.com/studiometa/ui/pull/343), [6c29694](https://github.com/studiometa/ui/commit/6c29694))

## [v1.0.0-alpha.14](https://github.com/studiometa/ui/compare/1.0.0-alpha.13..1.0.0-alpha.14) (2025-01-15)

### Fixed

- **Frame:** fix compatibility with latest @studiometa/js-toolkit beta version ([#341](https://github.com/studiometa/ui/pull/341), [4595aff](https://github.com/studiometa/ui/commit/4595aff))
- **CircularMarquee:** fix a potential Twig error ([#341](https://github.com/studiometa/ui/pull/341), [3714905](https://github.com/studiometa/ui/commit/3714905))
- **IconList:** fix a potential Twig error ([#341](https://github.com/studiometa/ui/pull/341), [6b1d3ec](https://github.com/studiometa/ui/commit/6b1d3ec))

### Changed

- Update dependencies ([#341](https://github.com/studiometa/ui/pull/341), [e2e8514](https://github.com/studiometa/ui/commit/e2e8514), [d2f9714](https://github.com/studiometa/ui/commit/d2f9714))

## [v1.0.0-alpha.13](https://github.com/studiometa/ui/compare/1.0.0-alpha.12..1.0.0-alpha.13) (2024-11-14)

### Changed

- ⚠️ Bump minimum PHP version for the package to 8.1 ([#318](https://github.com/studiometa/ui/pull/318), [512f076](https://github.com/studiometa/ui/commit/512f076))

## [v1.0.0-alpha.12](https://github.com/studiometa/ui/compare/1.0.0-alpha.11..1.0.0-alpha.12) (2024-11-11)

### Fixed

- Fix composer dependencies [e0a2e02](https://github.com/studiometa/ui/commit/e0a2e02)

## [v1.0.0-alpha.11](https://github.com/studiometa/ui/compare/1.0.0-alpha.10..1.0.0-alpha.11) (2024-11-11)

### Fixed

- Fix version number [d539eea](https://github.com/studiometa/ui/commit/d539eea)

## [v1.0.0-alpha.10](https://github.com/studiometa/ui/compare/1.0.0-alpha.9..1.0.0-alpha.10) (2024-11-07)

### Added

- Add the administration of demos from the back-office [4d534ca](https://github.com/studiometa/ui/commit/4d534ca)
- Add user authentification [27b68b5](https://github.com/studiometa/ui/commit/27b68b5)

## [v1.0.0-alpha.9](https://github.com/studiometa/ui/compare/1.0.0-alpha.8..1.0.0-alpha.9) (2024-10-15)

### Added

- Add a [FigureShopify](https://ui.studiometa.dev/components/FigureShopify/) component ([#303](https://github.com/studiometa/ui/pull/303))
- **Transition:** add support for grouped transitions ([#305](https://github.com/studiometa/ui/issues/305), [#306](https://github.com/studiometa/ui/pull/306), [be85501](https://github.com/studiometa/ui/commit/be85501))

## [v1.0.0-alpha.8](https://github.com/studiometa/ui/compare/1.0.0-alpha.7..1.0.0-alpha.8) (2024-09-25)

### Added

- **Action:** add support for handling multiple events ([#298](https://github.com/studiometa/ui/issues/298), [#299](https://github.com/studiometa/ui/pull/299), [b739f2b](https://github.com/studiometa/ui/commit/b739f2b))

### Changed

- ⚠️ **DataBind:** rename the `name` option to `group` ([#288](https://github.com/studiometa/ui/issues/288), [#297](https://github.com/studiometa/ui/pull/297), [5ea37c9](https://github.com/studiometa/ui/commit/5ea37c9))

## [v1.0.0-alpha.7](https://github.com/studiometa/ui/compare/1.0.0-alpha.6..1.0.0-alpha.7) (2024-09-10)

### Fixed

- **DataBind:** fix inconsistencies with removed DOM elements ([#293](https://github.com/studiometa/ui/issues/293), [#294](https://github.com/studiometa/ui/pull/294), [de945b1](https://github.com/studiometa/ui/commit/de945b1))

### Changed

- Update @studiometa/js-toolkit 3.0.0-alpha.9 → 3.0.0-alpha.10 ([3adbebc](https://github.com/studiometa/ui/commit/3adbebc))

## [v1.0.0-alpha.6](https://github.com/studiometa/ui/compare/1.0.0-alpha.5..1.0.0-alpha.6) (2024-08-27)

### Added

- Add support for targeting self by default ([#290](https://github.com/studiometa/ui/issues/290), [#291](https://github.com/studiometa/ui/pull/291), [2951299](https://github.com/studiometa/ui/commit/2951299))
- Add support for self reference in the effect ([#290](https://github.com/studiometa/ui/issues/290), [#291](https://github.com/studiometa/ui/pull/291), [0eac076](https://github.com/studiometa/ui/commit/0eac076))

### Changed

- Update [@studiometa/js-toolkit](https://github.com/studiometa/js-toolkit) to 3.0.0-alpha.9 ([6c1a8c7](https://github.com/studiometa/ui/commit/6c1a8c7))

## [v1.0.0-alpha.5](https://github.com/studiometa/ui/compare/1.0.0-alpha.4..1.0.0-alpha.5) (2024-08-06)

### Fixed

- Fix publication with GitHub actions ([cb6381f](https://github.com/studiometa/ui/commit/cb6381f))

## [v1.0.0-alpha.4](https://github.com/studiometa/ui/compare/1.0.0-alpha.3..1.0.0-alpha.4) (2024-08-05)

### Fixed

- Fix release and publish GitHub Action ([173aff6](https://github.com/studiometa/ui/commit/173aff6))

### Changed

- Update @studiometa/playground 0.1.3 → 0.1.4 ([e82f93a](https://github.com/studiometa/ui/commit/e82f93a))

## [v1.0.0-alpha.3](https://github.com/studiometa/ui/compare/1.0.0-alpha.2..1.0.0-alpha.3) (2024-08-02)

### Changed

- Migrate tests to Vitest ([#283](https://github.com/studiometa/ui/pull/283), [b76a444](https://github.com/studiometa/ui/commit/b76a444))
- ⚠️ Update @studiometa/js-toolkit 3.0.0-alpha.5 → 3.0.0-alpha.6 ([#284](https://github.com/studiometa/ui/pull/284), [c6f5dd7](https://github.com/studiometa/ui/commit/c6f5dd7))

## [v1.0.0-alpha.2](https://github.com/studiometa/ui/compare/1.0.0-alpha.1..1.0.0-alpha.2) (2024-08-01)

### Changed

- **DataBind:** add support for more reactivity ([#279](https://github.com/studiometa/ui/issues/279), [#281](https://github.com/studiometa/ui/pull/281), [dbe37a3](https://github.com/studiometa/ui/commit/dbe37a3))

### Removed

- ⚠️ Remove the .cjs files from the package ([#282](https://github.com/studiometa/ui/pull/282), [6574212](https://github.com/studiometa/ui/commit/6574212))

## [v1.0.0-alpha.1](https://github.com/studiometa/ui/compare/1.0.0-alpha.0..1.0.0-alpha.1) (2024-07-31)

### Fixed

- **DataBind:** fix tracking values for multiple checkboxes ([#275](https://github.com/studiometa/ui/issues/275), [#276](https://github.com/studiometa/ui/pull/276), [d8c8c69](https://github.com/studiometa/ui/commit/d8c8c69))

## [v1.0.0-alpha.0](https://github.com/studiometa/ui/compare/0.2.53..1.0.0-alpha.0) (2024-07-29)

### Added

- **DataBind:** add `value` getter and setter as alias for the `get()` and `set(value)` methods ([#265](https://github.com/studiometa/ui/pull/265), [de1e36b](https://github.com/studiometa/ui/commits/de1e36b))
- **Action:** add a `Target` bare component for easy reference ([#261](https://github.com/studiometa/ui/pull/261))

### Changed

- ⚠️ Update @studiometa/js-toolkit 2.12.0 → 3.0.0-alpha.5 ([#264](https://github.com/studiometa/ui/pull/264), [27684a2](https://github.com/studiometa/ui/commits/27684a2))
- ⚠️ **Action:** add support for effect and improve target resolution ([#258](https://github.com/studiometa/ui/issues/258), [#261](https://github.com/studiometa/ui/pull/261))

### Fixed

- **Button:** fix an error where a variable might not be defined ([2b00b60](https://github.com/studiometa/ui/commits/2b00b60))
- **IconInline:** fix an error where a variable might not be defined ([72153ce](https://github.com/studiometa/ui/commits/72153ce))

### Removed

- ⚠️ **Action:** remove `method` and `selector` options ([#258](https://github.com/studiometa/ui/issues/258), [#261](https://github.com/studiometa/ui/pull/261), [6b1ab86](https://github.com/studiometa/ui/commits/6b1ab86))

## [v0.2.53](https://github.com/studiometa/ui/compare/0.2.52..0.2.53) (2024-07-16)

### Added

- Add `DataBind`, `DataModel`, `DataEffect` and `DataComputed` components ([#256](https://github.com/studiometa/ui/pull/256))

### Changed

- Update Node 20 → 22 ([#257](https://github.com/studiometa/ui/pull/257), 4f2d947)
- Add a Dockerfile for easy deployment of the documentation ([#257](https://github.com/studiometa/ui/pull/257), 016a509)

## [v0.2.52](https://github.com/studiometa/ui/compare/0.2.51..0.2.52) (2024-07-03)

### Added

- Add support for advanced TwicPics placeholder ([#251](https://github.com/studiometa/ui/pull/251))

### Dependencies

- Lock file maintenance ([dc4606e](https://github.com/studiometa/ui/commits/dc4606e), [d72d430](https://github.com/studiometa/ui/commits/d72d430))
- Update dependency @iconify-json/octicon to v1.1.55 ([f00c80f](https://github.com/studiometa/ui/commits/f00c80f))
- Update dependency esbuild to v0.21.5 ([1a19693](https://github.com/studiometa/ui/commits/1a19693))
- Update dependency oxlint to v0.4.3 ([1f8a90a](https://github.com/studiometa/ui/commits/1f8a90a))
- Update dependency oxlint to v0.4.4 ([d443a78](https://github.com/studiometa/ui/commits/d443a78))
- Update dependency oxlint to v0.5.0 ([cc971c2](https://github.com/studiometa/ui/commits/cc971c2))
- Update dependency unplugin-vue-components to v0.27.2 ([0f05cec](https://github.com/studiometa/ui/commits/0f05cec))

## [v0.2.51](https://github.com/studiometa/ui/compare/0.2.50..0.2.51) (2024-06-24)

### Fixed

- Fix the condition for displaying the Reinsurance molecule icon ([#247](https://github.com/studiometa/ui/pull/247))

## [v0.2.50](https://github.com/studiometa/ui/compare/0.2.49..0.2.50) (2024-06-10)

### Fixed

- Replace `twitter.svg` symlink by a svg file because it is not supported by TailwindCSS during the compilation ([#238](https://github.com/studiometa/ui/pull/238))

## [v0.2.49](https://github.com/studiometa/ui/compare/0.2.48..0.2.49) (2024-05-27)

### Added

- **Demos:** Add a Navbar component ([#198](https://github.com/studiometa/ui/pull/198))
- Add a `IconList` molecule who displays a list of clickable icons ([#201](https://github.com/studiometa/ui/pull/201))
- Add a `ignore_missing` option to the `IconInline` and `IconInlineImg` components to avoid empty tag printing ([#201](https://github.com/studiometa/ui/pull/201))
- Add the `icon_attr` option on the `Button` to pass attr directly to the `IconInline` component ([#201](https://github.com/studiometa/ui/pull/201))
- Add some brand new 24x24 svg icons : at, copy, instagram, link, linkedin, mail, phone, pinterest, tiktok, whatsapp, x ([#201](https://github.com/studiometa/ui/pull/201))

### Changed

- `Button` component now use `IconInline` instead of the deprecated `Icon` component. ([#201](https://github.com/studiometa/ui/pull/201))
- Globe and Facebook svg icons have now a dimension of 24x24 ([#201](https://github.com/studiometa/ui/pull/201))
- Twitter svg icon is now a symlink to X and have a dimension of 24x24 ([#201](https://github.com/studiometa/ui/pull/201))

### Dependencies

- Update dependency @iconify-json/octicon to v1.1.54 ([6599061](https://github.com/studiometa/ui/commits/6599061))
- Update dependency esbuild to ^0.21.0 ([777f416](https://github.com/studiometa/ui/commits/777f416))
- Update dependency oxlint to ^0.4.0 ([f3905cb](https://github.com/studiometa/ui/commits/f3905cb))
- Update dependency studiometa/twig-toolkit to v1.3.6 ([63b6ce8](https://github.com/studiometa/ui/commits/63b6ce8))
- Update dependency twig/twig to v3.10.2 ([99164e3](https://github.com/studiometa/ui/commits/99164e3))
- Update dependency twig/twig to v3.10.3 ([1bbdf25](https://github.com/studiometa/ui/commits/1bbdf25))
- Update dependency unplugin-icons to ^0.19.0 ([f0f7833](https://github.com/studiometa/ui/commits/f0f7833))
- Update dependency vitepress to v1.1.4 ([c0d951e](https://github.com/studiometa/ui/commits/c0d951e))
- Update dependency vitepress to v1.2.2 ([37afc6f](https://github.com/studiometa/ui/commits/37afc6f))

## [v0.2.48](https://github.com/studiometa/ui/compare/0.2.47..0.2.48) (2024-04-17)

### Added

- Add a `ui.ease` Twig global object to the Twig extension ([#195](https://github.com/studiometa/ui/pull/195))
- Add `AnchorNav`, `AnchorNavLink` and `AnchorNavTarget` JavaScript components ([#185](https://github.com/studiometa/ui/pull/185))
- Add JS and Twig `FigureVideo` and `FigureVideoTwicpics` components ([#193](https://github.com/studiometa/ui/pull/193))
- Add handling of POST requests for the `Frame` component ([#194](https://github.com/studiometa/ui/pull/194))
- Add documentaion for the `Frame` component ([#194](https://github.com/studiometa/ui/pull/194))

## [v0.2.47](https://github.com/studiometa/ui/compare/0.2.46..0.2.47) (2024-03-22)

### Added

- Add a `withDeprecation` decorator ([40d2ffe](https://github.com/studiometa/ui/commits/40d2ffe))

### Fixed

- Update docs dependencies ([93a4aaf](https://github.com/studiometa/ui/commits/93a4aaf))
- Update dependencies ([62f139d](https://github.com/studiometa/ui/commits/62f139d))
- Remove a dumped variable from the doc ([0df567f](https://github.com/studiometa/ui/commits/0df567f))
- Fix dependency installation ([c5c40ae](https://github.com/studiometa/ui/commits/c5c40ae))

### Changed

- Deprecate the `TableOfContent...` components ([2fcd95f](https://github.com/studiometa/ui/commits/2fcd95f))
- Replace ESLint by oxlint ([e774114](https://github.com/studiometa/ui/commits/e774114))

## [v0.2.46](https://github.com/studiometa/ui/compare/0.2.45..0.2.46) (2024-03-22)

### Fixed

- Fix docs playground preview displaying nothing ([#189](https://github.com/studiometa/ui/pull/189), [fa59c05](https://github.com/studiometa/ui/commit/fa59c05))
- Update doc with correct syntax highlighting ([#189](https://github.com/studiometa/ui/pull/189), [1154d19](https://github.com/studiometa/ui/commit/1154d19))

## [v0.2.45](https://github.com/studiometa/ui/compare/0.2.44..0.2.45) (2024-03-22)

### Added

- Add a **Demo** section inside the documentation to provide **copy/paste** ready components and a collection of experiments ([#178](https://github.com/studiometa/ui/pull/178))
- Add a Twig `MapboxStaticMap` component ([#175](https://github.com/studiometa/ui/pull/175))
- Add a Twig `Reinsurance` component ([#181](https://github.com/studiometa/ui/pull/181))
- **Slider:** add accessibility attributes to mounted hook for `Slider` and `SliderItem` components ([#136](https://github.com/studiometa/ui/pull/136))
- **FigureTwicpics:** add `disable` option ([#176](https://github.com/studiometa/ui/pull/176))
- **Demos:** add a section with sticky cards and a 3D effect while scrolling ([#187](https://github.com/studiometa/ui/pull/187))

### Fixed

- **SliderItem:** fix accessibility issue were screen readers could not access all slides as the ones out of view had an `aria-hidden="true"` attribute ([#136](https://github.com/studiometa/ui/pull/136))
- Fix potential errors in development with mismatch in Node versions ([#179](https://github.com/studiometa/ui/pull/179))

## [v0.2.44](https://github.com/studiometa/ui/compare/0.2.43..0.2.44) (2024-02-29)

### Added

- Add the **Action** atom ([#161](https://github.com/studiometa/ui/issues/161), [#165](https://github.com/studiometa/ui/pull/165))
- Add the **CircularMarquee** atom ([#171](https://github.com/studiometa/ui/pull/171))
- Add the device pixel ratio support for **FigureTwicpics** atom ([#173](https://github.com/studiometa/ui/pull/173))

## [v0.2.43](https://github.com/studiometa/ui/compare/0.2.42..0.2.43) (2024-02-14)

### Changed

- Improve the DX of the documentation and playground ([#167](https://github.com/studiometa/ui/pull/167))

## [v0.2.42](https://github.com/studiometa/ui/compare/0.2.41..0.2.42) (2024-02-13)

### Fixed

- Fix the docs production build ([2676812](https://github.com/studiometa/ui/commit/2676812), [d29c08d](https://github.com/studiometa/ui/commit/d29c08d))
- Fix the monaco-editor patch for Twig ([262754c](https://github.com/studiometa/ui/commit/262754c))

## [v0.2.41](https://github.com/studiometa/ui/compare/0.2.40..0.2.41) (2024-02-13)

### Changed

- **Docs:** use the playground to render examples ([#152](https://github.com/studiometa/ui/pull/152))

## [v0.2.40](https://github.com/studiometa/ui/compare/0.2.39..0.2.40) (2023-10-23)

### Fixed

- **Playground:** fix Twig syntax highlighting in playground ([91f5b93](https://github.com/studiometa/ui/commit/91f5b93))

## [v0.2.39](https://github.com/studiometa/ui/compare/0.2.38..0.2.39) (2023-10-23)

### Changed

- **Docs:** update NPM dependencies ([bc15cc4](https://github.com/studiometa/ui/commit/bc15cc4))
- **Docs:** add sitemap ([69835fb](https://github.com/studiometa/ui/commit/69835fb))
- **Playground:** update NPM dependencies ([b0c196e](https://github.com/studiometa/ui/commit/b0c196e))

## [v0.2.38](https://github.com/studiometa/ui/compare/0.2.37..0.2.38) (2023-10-21)

### Changed

- **Playground:** add ability to mask the header ([#149](https://github.com/studiometa/ui/pull/149))
- **Playground:** add right and bottom layouts ([#149](https://github.com/studiometa/ui/pull/149))
- **Playground:** add support for controlling editors display from URL ([#149](https://github.com/studiometa/ui/pull/149))

## [v0.2.37](https://github.com/studiometa/ui/compare/0.2.36..0.2.37) (2023-09-22)

### Fixed

- Fix a package-lock conflict blocking GitHub Actions ([4a25aff](https://github.com/studiometa/ui/commit/4a25aff))

## [v0.2.36](https://github.com/studiometa/ui/compare/0.2.35..0.2.36) (2023-09-21)

### Fixed

- **IconImgInline:** fix accessibility issues ([#143](https://github.com/studiometa/ui/pull/143))

### Removed

- **Playground:** remove previews ([8afde76](https://github.com/studiometa/ui/commit/8afde76))

## [v0.2.35](https://github.com/studiometa/ui/compare/0.2.34..0.2.35) (2023-07-18)

### Fixed

- Update `package-lock.json` ([388284c](https://github.com/studiometa/ui/commit/388284c))

## [v0.2.34](https://github.com/studiometa/ui/compare/0.2.33..0.2.34) (2023-07-17)

### Changed

- **Figure**: improve Figure image loading ([#133](https://github.com/studiometa/ui/pull/133), [59df52f](https://github.com/studiometa/ui/commit/59df52f))
- **FigureTwicpics**: improve FigureTwicpics image swap on resize ([#133](https://github.com/studiometa/ui/pull/133), [9eae6b0](https://github.com/studiometa/ui/commit/9eae6b0))

### Fixed

- **Playground**: fix init of monaco-editor ([#137](https://github.com/studiometa/ui/pull/137))

## [v0.2.33](https://github.com/studiometa/ui/compare/0.2.32..0.2.33) (2023-05-17)

### Fixed

- Always use https for TwicPics URLs ([#130](https://github.com/studiometa/ui/pull/130))

### Changed

- Update NPM dependencies ([#117](https://github.com/studiometa/ui/pull/117))
- Update Composer dependencies ([#129](https://github.com/studiometa/ui/pull/129))

## [v0.2.32](https://github.com/studiometa/ui/compare/0.2.31..0.2.32) (2023-04-26)

### Fixed

- Fix playground build ([af997ab](https://github.com/studiometa/ui/commit/af997ab))

### Changed

- Update NPM dependencies ([7faf168](https://github.com/studiometa/ui/commit/7faf168))
- Update playground NPM dependencies ([b8999c4](https://github.com/studiometa/ui/commit/b8999c4))
- Add favicon to the playground ([a318af7](https://github.com/studiometa/ui/commit/a318af7))
- Update all Composer dependencies ([#126](https://github.com/studiometa/ui/pull/126))

## [v0.2.31](https://github.com/studiometa/ui/compare/0.2.30..0.2.31) (2023-03-24)

### Fixed

- **Slider:** fix buttons ([1460eb2](https://github.com/studiometa/ui/commit/1460eb2))

## [v0.2.30](https://github.com/studiometa/ui/compare/0.2.29..0.2.30) (2023-03-02)

### Fixed

- **Docs:** fix build and deployment ([1caef03](https://github.com/studiometa/ui/commit/1caef03))

## [v0.2.29](https://github.com/studiometa/ui/compare/0.2.28..0.2.29) (2023-03-02)

### Added

- Add `IconInlineImg` template ([#118](https://github.com/studiometa/ui/pull/118))
- Add `IconInline` template to replace `Icon` ([#118](https://github.com/studiometa/ui/pull/118))

### Changed

- **Icon:** deprecate the `Icon` atom, use `IconInline` instead ([#118](https://github.com/studiometa/ui/pull/118))

### Fixed

- **FigureTwicpics:** fix TwicPics path being added twice ([#120](https://github.com/studiometa/ui/pull/120))

## [v0.2.28](https://github.com/studiometa/ui/compare/0.2.27..0.2.28) (2023-02-08)

### Added

- **Playground:**
  - add support for Twig and JS snippets autocompletion ([#114](https://github.com/studiometa/ui/pull/114), [54322cb](https://github.com/studiometa/ui/commit/54322cb))
  - add support for Emmet in the HTML editor ([#114](https://github.com/studiometa/ui/pull/114), [883e039](https://github.com/studiometa/ui/commit/883e039))
  - add support for import maps for the `@studiometa/` namespace ([#114](https://github.com/studiometa/ui/pull/114), [25052fd](https://github.com/studiometa/ui/commit/25052fd))

### Fixed

- **Playground:**
  - fix Twig auto-indent not working for HTML elements ([#114](https://github.com/studiometa/ui/pull/114), [de6e560](https://github.com/studiometa/ui/commit/de6e560))
  - fix a bug where HTML content was sometimes `undefined` ([#114](https://github.com/studiometa/ui/pull/114), [f542fb9](https://github.com/studiometa/ui/commit/f542fb9))
  - improve layout on small screens ([#114](https://github.com/studiometa/ui/pull/114), [d178ce8](https://github.com/studiometa/ui/commit/d178ce8))

## [v0.2.27](https://github.com/studiometa/ui/compare/0.2.26..0.2.27) (2023-02-02)

### Added

- Add the playground to the NPM workspace ([#112](https://github.com/studiometa/ui/pull/112))

## [v0.2.26](https://github.com/studiometa/ui/compare/0.2.25..0.2.26) (2023-01-30)

### Fixed

- Fix playground access to the API ([a90aef2](https://github.com/studiometa/ui/commit/a90aef2))

## [v0.2.25](https://github.com/studiometa/ui/compare/0.2.24..0.2.25) (2023-01-27)

### Fixed

- Fix production Dockerfile ([a1c74c2](https://github.com/studiometa/ui/commit/a1c74c2))

### Changed

- Update @studiometa/js-toolkit to 2.9.0 ([366f3b1](https://github.com/studiometa/ui/commit/366f3b1))

## [v0.2.24](https://github.com/studiometa/ui/compare/0.2.23..0.2.24) (2023-01-27)

### Added

- **Slider:** add the `contain` option to SliderBtn ([#105](https://github.com/studiometa/ui/pull/105), [#101](https://github.com/studiometa/ui/issues/101))
- **Figure:** add the `placeholder_color` param ([#104](https://github.com/studiometa/ui/pull/104), [#100](https://github.com/studiometa/ui/issues/100))
- **Hero:** add hero components `hero` ([#99](https://github.com/studiometa/ui/pull/99))
- **Button:** add rounded styled button ([4c7a05d](https://github.com/studiometa/ui/commit/4c7a05d))

### Changed

- **Doc:** add a link to the playground in the demo ([a835135](https://github.com/studiometa/ui/commit/a835135))
- **Doc:** authorize requests from the playground ([b4e75b9](https://github.com/studiometa/ui/commit/b4e75b9))
- Update vitepress ([1a27f4a](https://github.com/studiometa/ui/commit/1a27f4a), [148a91a](https://github.com/studiometa/ui/commit/148a91a))
- Update @studiometa/js-toolkit ([54a39c3](https://github.com/studiometa/ui/commit/54a39c3))

### Fixed

- **Slider:** fix SliderItem.rect being sometimes undefined ([09a4073](https://github.com/studiometa/ui/commit/09a4073))

## [v0.2.23](https://github.com/studiometa/ui/compare/0.2.22..0.2.23) (2022-11-17)

### Added

- **FigureTwicpics:**
  - Add support for Twicpics placeholders ([6c55dbe](https://github.com/studiometa/ui/commit/6c55dbe))

### Fixed

- Fix dead links in the docs preventing build ([e10257b](https://github.com/studiometa/ui/commit/e10257b))
- **FigureTwicpics:**
  - Fix a bug where image were loaded multiple times ([a3480ca](https://github.com/studiometa/ui/commit/a3480ca))

## [v0.2.22](https://github.com/studiometa/ui/compare/0.2.21..0.2.22) (2022-11-17)

### Fixed

- **FigureTwicpics:**
  - Fix potential infinite loop in Twig template ([90e3a6e](https://github.com/studiometa/ui/commit/90e3a6e))

### Changed

- Update studiometa/twig-toolkit 1.3.0 → 1.3.1 ([ed74555](https://github.com/studiometa/ui/commit/ed74555))

## [v0.2.21](https://github.com/studiometa/ui/compare/0.2.20..0.2.21) (2022-11-17)

### Fixed

- Fix test failing following renaming of `FigureTwicPics` in `FigureTwicpics` ([#92](https://github.com/studiometa/ui/pull/92))

## [v0.2.20](https://github.com/studiometa/ui/compare/0.2.19..0.2.20) (2022-11-17)

### Added

- **FigureTwicpics**
  - Add a Twig template to enable usage of Twicpics API without lazyload ([#91](https://github.com/studiometa/ui/pull/91))
- **Twig Extension**
  - Add a `twig_toolkit_url` function from [studiometa/twig-toolkit@1.3.0](https://github.com/studiometa/twig-toolkit/releases/tag/1.3.0) ([#91](https://github.com/studiometa/ui/pull/91))

### Fixed

- **FigureTwicpics**
  - Fix the source not updating on window resize ([#91](https://github.com/studiometa/ui/pull/91))
