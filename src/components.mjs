import { html, raw } from './html.mjs';
import { icon } from './icons.mjs';

const PROJECT_URL = 'https://github.com/manchilop/persona';

/** schema.org Person, for search engines. `<` is escaped so data can't close the script tag. */
function jsonLd(vm) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: vm.name,
    givenName: vm.firstName,
    familyName: vm.lastName,
    jobTitle: vm.title,
    worksFor: vm.company ? { '@type': 'Organization', name: vm.company } : undefined,
    description: vm.bio,
    email: vm.email ? `mailto:${vm.email}` : undefined,
    url: vm.pageUrl,
    image: vm.ogImage,
    sameAs: vm.socialLinks.length ? vm.socialLinks.map((l) => l.url) : undefined,
  };
  return raw(JSON.stringify(data).replace(/</g, '\\u003c'));
}

/** Full HTML document: metadata, Open Graph tags and assets shared by every template. */
export function documentShell(vm, body, { bodyClass } = {}) {
  return html`<!doctype html>
<html lang="${vm.lang}" style="--accent: ${vm.accent}; --on-accent: ${vm.onAccent}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${vm.pageTitle}</title>
  <meta name="description" content="${vm.description}">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="${vm.accent}">
  ${vm.pageUrl && html`<link rel="canonical" href="${vm.pageUrl}">`}
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="style.css">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="${vm.pageTitle}">
  <meta property="og:description" content="${vm.description}">
  <meta property="profile:first_name" content="${vm.firstName}">
  ${vm.lastName && html`<meta property="profile:last_name" content="${vm.lastName}">`}
  ${vm.pageUrl && html`<meta property="og:url" content="${vm.pageUrl}">`}
  ${vm.ogImage && html`<meta property="og:image" content="${vm.ogImage}">`}
  <meta name="twitter:card" content="summary">
  <script type="application/ld+json">${jsonLd(vm)}</script>
  <script type="module" src="share.js"></script>
</head>
<body${bodyClass ? html` class="${bodyClass}"` : ''}>
${body}
</body>
</html>
`.toString();
}

export function avatar(vm, { size = 192 } = {}) {
  if (vm.avatar) {
    return html`<img class="avatar" src="${vm.avatar}" alt="${vm.name}" width="${size}" height="${size}" decoding="async">`;
  }
  return html`<div class="avatar avatar--initials" aria-hidden="true">${vm.initials}</div>`;
}

export function meta(vm) {
  if (!vm.company && !vm.location) return '';
  return html`<ul class="meta" role="list">
    ${vm.company && html`<li>${icon('briefcase')}<span>${vm.company}</span></li>`}
    ${vm.location && html`<li>${icon('mapPin')}<span>${vm.location}</span></li>`}
  </ul>`;
}

/** "Save contact" (vCard), featured links and the Web Share button. */
export function actions(vm) {
  return html`<div class="actions">
    <a class="btn btn-primary" href="contact.vcf" download="${vm.vcardFilename}">${icon('userPlus')}<span>${vm.t.saveContact}</span></a>
    ${vm.featured.map(
      (l) => html`<a class="btn btn-secondary" href="${l.url}" rel="me noopener">${icon(l.icon)}<span>${l.label}</span></a>`,
    )}
    <button class="btn btn-ghost" type="button" data-share data-copied-label="${vm.t.copied}" hidden>${icon('share')}<span>${vm.t.share}</span></button>
  </div>`;
}

export function linkList(vm, { className = 'links' } = {}) {
  if (!vm.list.length) return '';
  return html`<ul class="${className}" role="list">
    ${vm.list.map(
      (item) => html`<li><a class="link" href="${item.href}"${item.external ? raw(' rel="me noopener"') : ''}>
        ${icon(item.icon)}<span class="link-label">${item.label}</span>${item.detail && html`<span class="link-detail">${item.detail}</span>`}
      </a></li>`,
    )}
  </ul>`;
}

export function credit(vm) {
  if (!vm.credit) return '';
  return html`<footer class="credit"><a href="${PROJECT_URL}">${vm.t.madeWith} Persona</a></footer>`;
}
