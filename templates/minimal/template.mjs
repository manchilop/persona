import { actions, avatar, credit, documentShell, linkList, meta } from '../../src/components.mjs';
import { html } from '../../src/html.mjs';

/** Minimal: a single centered column, lots of whitespace, hairline dividers. */
export default function render(vm) {
  return documentShell(
    vm,
    html`<main class="page">
  <header class="profile">
    ${avatar(vm)}
    <h1 class="name">${vm.name}</h1>
    ${vm.title && html`<p class="title">${vm.title}</p>`}
    ${meta(vm)}
  </header>
  ${vm.bio && html`<p class="bio">${vm.bio}</p>`}
  ${actions(vm)}
  ${linkList(vm)}
</main>
${credit(vm)}`,
    { bodyClass: 'minimal' },
  );
}
