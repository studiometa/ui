---
title: Menu JS API
---

# JS API

## Options

### `mode`

- Type: `'click' | 'hover'`
- Default: `click`

Configures by which event the menu is opened and closed.

## Methods

### `open()`

Open the menu first `MenuList` child and close any other `MenuList` already opened.

### `close()`

Close the menu first `MenuList` child. See [Focus management](#focus-management) for where the focus goes.

### `toggle()`

Open or close the menu first `MenuList` child.

## Keyboard interaction

| Key                                   | Action                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| <kbd>Enter</kbd> / <kbd>Space</kbd>   | Open or close the menu of the focused `MenuBtn`. `Enter` only in `hover` mode |
| <kbd>Escape</kbd>                     | Close the last opened level only. Press it again to close its parent          |
| <kbd>Tab</kbd> / <kbd>Shift+Tab</kbd> | Move through the open menu, and close it when the focus goes out of it        |

<kbd>Tab</kbd> keeps the menu open while the focus moves between its button, its list and its nested menus. A nested menu closes when the focus goes back to the list of its parent, which stays open. The focus is never pulled back.

<kbd>Escape</kbd> acts when the key goes down. The menu uses [`onEscape()`](https://js-toolkit.studiometa.dev/utils/escape.html) from `@studiometa/js-toolkit`, like [`Dialog`](/reference/items/Dialog/): all open surfaces share one order, and a press closes only the last one that was opened. An open menu inside a dialog closes before the dialog. When two independent menus are open, only the last opened one closes.

Only a focus moved by <kbd>Tab</kbd> closes the menu. A click outside closes it in `click` mode, and a script that moves the focus calls `close()` itself. In `hover` mode, a menu under the pointer stays open until the pointer leaves it.

## Focus management

When a `MenuList` closes with the focus inside it, for example with <kbd>Escape</kbd>, the focus goes to the `MenuBtn` of the `Menu` that owns the list. When nested menus close together, it goes to the button of the outermost one that closes. A focus that is already outside the list does not move. A `MenuList` without a button to give the focus to only releases it.

A closed `MenuList` sets `tabindex="-1"` on its focusable elements. Opening it restores the `tabindex` each one had in the markup, or removes the attribute when there was none: an element with an authored `tabindex="-1"` stays out of the tab sequence while the list is open.
