### Fixed

- **Tabs:** skip the disabled tabs with the arrow keys, `Home`, `End`, `goNext()` and `goPrev()`, ignore them in `goTo()` and `focusTab()`, and always keep an enabled tab in the tab sequence
- **Menu, MenuList:** return the focus to the menu button when a list closes with the focus inside it, instead of dropping it on `<body>`
- **MenuList:** restore the authored `tabindex` of the items when the list opens instead of removing it
