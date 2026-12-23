### Fixed

- **Timer, TimerProgress, CarouselPlay, Toast:** emit the `timer-start` of an automatic start once the DOM has settled, so an `Action` on the same element no longer misses it; the countdown still starts on mount, and `timer-start` still comes before the other events
