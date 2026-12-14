import { actions, avatar, credit, documentShell, linkList, meta } from '../../src/components.mjs';
import { html } from '../../src/html.mjs';

/** Creative: oversized type, a soft animated gradient and links as chips. */
export default function render(vm) {
  return documentShell(
    vm,
    html`<div class="backdrop" aria-hidden="true"><span></span><span></span><span></span></div>
<main class="stage">
  <header class="hero">
    ${avatar(vm)}
    <p class="greeting">${vm.t.greeting}</p>
    <h1 class="name">${vm.firstName}${vm.lastName && html` <span>${vm.lastName}</span>`}</h1>
    ${vm.title && html`<p class="title">${vm.title}</p>`}
    ${meta(vm)}
  </header>
  <div class="panel">
    ${vm.bio && html`<p class="bio">${vm.bio}</p>`}
    ${actions(vm)}
    ${linkList(vm, { className: 'links chips' })}
  </div>
</main>
${credit(vm)}`,
    { bodyClass: 'creative' },
  );
}
