import { afterEach, describe, expect, it } from 'vitest';
import { checkPattern } from '@ui-sdk/core/testing';
import { getInstance, registerComponents } from '@studiometa/js-toolkit';
import { mount, resetDom } from '@studiometa/js-toolkit/test';
import { Dialog } from '#private/Dialog/Dialog.js';
import { Disclosure } from '#private/Disclosure/Disclosure.js';
import { DisclosureGroup } from '#private/Disclosure/DisclosureGroup.js';
import { Menu, MenuBtn, MenuList } from '#private/Menu/index.js';
import { Tabs } from '#private/Tabs/Tabs.js';

registerComponents(Dialog, Disclosure, DisclosureGroup, Menu, MenuBtn, MenuList, Tabs);

afterEach(resetDom);

/**
 * `checkPattern()` reads the roles, states, names and id references of a
 * rendered widget, drives the keys of its WAI-ARIA Authoring Practices pattern
 * and throws one error listing every problem. It is a second opinion on the
 * whole contract: the behavior of each component is asserted in its own spec.
 *
 * The modal `Dialog` is left out on purpose. The check reports that
 * <kbd>Tab</kbd> from the last control reaches `<body>`, which is what the
 * native `showModal()` does: `Dialog.spec.ts` covers its keyboard instead.
 */

interface TabsOptions {
  attributes?: string;
  listAttributes?: string;
  disabled?: number;
}

function tabsHtml({ attributes = '', listAttributes = '', disabled = -1 }: TabsOptions = {}) {
  const names = ['Alpha', 'Beta', 'Gamma'];
  const buttons = names.map(
    (name, index) =>
      `<button type="button" data-ref="btn[]"${index === disabled ? ' disabled' : ''}>${name}</button>`,
  );
  const panels = names.map(
    (name, index) => `<div data-ref="content[]"${index === 0 ? '' : ' hidden'}>${name} panel</div>`,
  );

  return `
    <div data-component="Tabs" ${attributes}>
      <div data-ref="list" aria-label="Sections" ${listAttributes}>${buttons.join('')}</div>
      ${panels.join('')}
    </div>`;
}

function disclosureHtml(title: string): string {
  return `
    <section data-component="Disclosure">
      <h3><button type="button" data-ref="trigger">${title}</button></h3>
      <div data-ref="panel" hidden>${title} panel <a href="#">Link</a></div>
    </section>`;
}

describe('The tabs pattern', () => {
  it.each<[string, TabsOptions]>([
    ['automatic activation', {}],
    ['manual activation', { attributes: 'data-option-activation="manual"' }],
    ['a vertical list', { listAttributes: 'aria-orientation="vertical"' }],
    ['a right to left list', { listAttributes: 'dir="rtl"' }],
    ['a right to left list and a disabled tab', { listAttributes: 'dir="rtl"', disabled: 1 }],
    ['a disabled first tab', { disabled: 0 }],
    ['a disabled middle tab', { disabled: 1 }],
    ['a disabled last tab', { disabled: 2 }],
  ])('is followed by `Tabs` with %s', async (_, options) => {
    await expect(checkPattern(await mount(tabsHtml(options)), 'tabs')).resolves.toBeUndefined();
  });
});

describe('The dialog pattern', () => {
  it('is followed by a non-modal `Dialog`', async () => {
    const root = await mount(`
      <button type="button">Filters</button>
      <dialog data-component="Dialog" data-option-no-modal aria-label="Filters">
        <button type="button">Apply</button>
        <button type="button">Reset</button>
      </dialog>`);
    root.querySelector('button')!.focus();
    const dialog = root.querySelector('dialog')!;
    await getInstance<Dialog>(dialog, 'Dialog')!.open();
    await expect(checkPattern(dialog, 'dialog')).resolves.toBeUndefined();
  });
});

describe('The disclosure pattern', () => {
  it('is followed by `Disclosure`', async () => {
    await expect(
      checkPattern(await mount(disclosureHtml('One')), 'disclosure'),
    ).resolves.toBeUndefined();
  });

  it('is followed by a closed `Menu`', async () => {
    const root = await mount(`
      <div data-component="Menu">
        <button type="button" data-component="MenuBtn">Toggle</button>
        <ul data-component="MenuList">
          <li><a href="#">Item</a></li>
        </ul>
      </div>`);
    await expect(checkPattern(root, 'disclosure')).resolves.toBeUndefined();
  });
});

describe('The accordion pattern', () => {
  it('is followed by `DisclosureGroup`', async () => {
    const root = await mount(`
      <div data-component="DisclosureGroup">
        ${disclosureHtml('One')}
        ${disclosureHtml('Two')}
      </div>`);
    await expect(checkPattern(root, 'accordion')).resolves.toBeUndefined();
  });
});
