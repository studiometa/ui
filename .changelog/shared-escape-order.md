### Added

- **Dialog, Menu:** share one `Escape` order with every open surface of the page, through `onEscape()` of `@studiometa/js-toolkit`: one press closes only the last opened one, and your own surfaces can join the order

### Changed

- **Menu:** act on `Escape` when the key goes down instead of when it is released
- **Menu:** close only the last opened of several independent menus on `Escape`
- **Dialog, Menu:** close an open menu before the modal dialog that contains it, and close a dialog opened over a menu without closing the menu
- **Dialog:** play the leave transitions of a modal dialog to the end when `Escape` is held or pressed again

### Dependencies

- Require `@studiometa/js-toolkit` `^4.2.0`
