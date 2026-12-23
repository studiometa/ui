### Fixed

- **Dialog:** unlock the page scroll, release the focus trap and reset the transition children when the browser closes the dialog without `close()`, for example with a `<form method="dialog">`
- **Dialog:** keep `close()` working after the browser closes the dialog during its leave transitions
