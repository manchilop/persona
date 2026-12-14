import { actions, avatar, credit, documentShell, linkList, meta } from '../../src/components.mjs';
import { html } from '../../src/html.mjs';

/** Professional: a business card with a cover band, serif name and a clear "Contact" section. */
export default function render(vm) {
  return documentShell(
    vm,
    html`<main class="card">
  <div class="cover" aria-hidden="true"></div>
  <header class="profile">
    ${avatar(vm)}
    <h1 class="name">${vm.name}</h1>
    ${vm.title && html`<p class="title">${vm.title}</p>`}
    ${meta(vm)}
  </header>
  ${vm.bio && html`<p class="bio">${vm.bio}</p>`}
  ${actions(vm)}
  ${vm.list.length > 0 &&
  html`<section class="contact" aria-labelledby="contact-heading">
    <h2 id="contact-heading">${vm.t.contact}</h2>
    ${linkList(vm)}
  </section>`}
</main>
${credit(vm)}`,
    { bodyClass: 'professional' },
  );
}
