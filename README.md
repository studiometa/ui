# @studiometa/ui

[![NPM Version](https://img.shields.io/npm/v/@studiometa/ui.svg?style=flat&colorB=3e63dd&colorA=414853)](https://www.npmjs.com/package/@studiometa/ui/)
[![Downloads](https://img.shields.io/npm/dm/@studiometa/ui?style=flat&colorB=3e63dd&colorA=414853)](https://www.npmjs.com/package/@studiometa/ui/)
[![Size](https://img.shields.io/bundlephobia/minzip/@studiometa/ui?style=flat&colorB=3e63dd&colorA=414853&label=size)](https://bundlephobia.com/package/@studiometa/ui)
![Codecov](https://img.shields.io/codecov/c/github/studiometa/ui?style=flat&colorB=3e63dd&colorA=414853)

> A set of JS and Twig components powered by [@studiometa/js-toolkit](https://github.com/studiometa/js-toolkit), [Tailwind CSS](https://tailwindcss.com/) and
[studiometa/twig-toolkit](https://github.com/studiometa/twig-toolkit).

## Installation

Install the latest version via NPM:

```bash
npm install @studiometa/ui@1
```

If you need the Twig templates as well, install the Twig extension via Composer and load it in your application:

```bash
composer require studiometa/ui:^1.0
```

## Usage

Import the components from the package as needed:

```js
import { registerComponents } from '@studiometa/js-toolkit';
import { Action, Dialog, Frame, ScrollAnimation, ScrollReveal, Slider } from '@studiometa/ui';

registerComponents(Action, Dialog, Frame, ScrollAnimation, ScrollReveal, Slider);
```

Heads up to [v1-ui.studiometa.dev](https://v1-ui.studiometa.dev) for more informations.

## Contributing

Please read the [contribution docs](https://v1-ui.studiometa.dev/guide/contributing/).

[![Open in Gitpod](https://gitpod.io/button/open-in-gitpod.svg)](https://gitpod.io/#https://github.com/studiometa/ui)
