### Changed

- **Menu:** close only the innermost open level on `Escape` instead of every nested level at once, one press per level
- **Menu:** close the menu when `Tab` or `Shift+Tab` moves the focus out of it, without moving the focus back

### Fixed

- **Dialog:** close a non-modal dialog that traps the focus on `Escape`, through `close()`. A non-modal dialog with `data-option-no-trap-focus` still ignores the key
- **Tabs:** follow the reading direction with the horizontal arrow keys: in a right to left list, `ArrowLeft` goes to the next tab and `ArrowRight` to the previous one
