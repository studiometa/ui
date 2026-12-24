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

## Focus management

When a `MenuList` closes with the focus inside it, for example with <kbd>Escape</kbd>, the focus goes to the `MenuBtn` of the `Menu` that owns the list. When nested menus close together, it goes to the button of the outermost one that closes. A focus that is already outside the list does not move. A `MenuList` without a button to give the focus to only releases it.

A closed `MenuList` sets `tabindex="-1"` on its focusable elements. Opening it restores the `tabindex` each one had in the markup, or removes the attribute when there was none: an element with an authored `tabindex="-1"` stays out of the tab sequence while the list is open.
