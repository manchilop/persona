import { credit } from './components.mjs';
import { html, raw } from './html.mjs';
import { prettyUrl } from './view-model.mjs';

/**
 * The page at `qr/`, built for the moment you hold your phone out to someone:
 * the QR code as large as the screen allows, with your photo or initials so they
 * know whose it is. Name, code and link sit together on a card that is always
 * white (scanners need dark on light) and makes a clean screenshot; the page
 * around it follows the system's dark mode so it doesn't dazzle at night.
 *
 * Self-contained (inline CSS and JS) and works without JS: the script only keeps
 * the screen awake while the code is shown.
 */
const CSS = `
*,*::before,*::after{box-sizing:border-box}
:root{--page:#f4f4f5;--fg:#111113;--muted:#5f5f68;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--page:#0c0c0e;--fg:#f2f2f3;--muted:#9a9aa3}}
html{font-family:system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;align-items:center;background:var(--page);color:var(--fg);line-height:1.5;-webkit-font-smoothing:antialiased}
main{flex:1;width:100%;max-width:28rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.25rem;padding:1.5rem .75rem 0}
.card{width:100%;display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:1.5rem .75rem 1.25rem;background:#fff;color:#111113;border-radius:1.5rem;border-top:6px solid var(--accent);box-shadow:0 1px 2px rgb(0 0 0/.06),0 8px 24px rgb(0 0 0/.08);text-align:center}
.avatar{width:4rem;height:4rem;border-radius:50%;object-fit:cover;flex-shrink:0}
.avatar--initials{display:grid;place-items:center;background:var(--accent);color:var(--on-accent);font-weight:700;font-size:1.375rem;user-select:none}
h1{margin:.25rem 0 0;font-size:1.375rem;line-height:1.2;overflow-wrap:anywhere}
p{margin:0}
.hint{color:#5f5f68;font-size:.9375rem}
.qr{width:min(100%,62vh);aspect-ratio:1}
.qr svg{display:block;width:100%;height:100%}
.url{font-size:1.0625rem;font-weight:600;color:inherit;text-decoration:none;overflow-wrap:anywhere}
.url:hover{text-decoration:underline}
.downloads{display:flex;flex-wrap:wrap;justify-content:center;gap:.25rem 1.25rem;font-size:.9375rem}
.downloads a{display:inline-flex;align-items:center;min-height:2.75rem;color:var(--muted);text-underline-offset:.2em}
.downloads a:hover{color:var(--fg)}
.credit{padding:2rem 1rem 1.5rem;font-size:.8125rem;color:var(--muted)}
.credit a{color:inherit;text-decoration:none}
.credit a:hover{text-decoration:underline}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
@media (max-height:32rem) and (orientation:landscape){main{padding-top:.75rem}.card{gap:.25rem;padding-top:.75rem}.avatar,.hint{display:none}.qr{width:min(100%,78vh)}}
@media print{body{background:#fff}.downloads,.credit{display:none}.card{box-shadow:none;border:1px solid #d4d4d8}}
`.trim();

/** Keeps the screen on while the page is visible (Screen Wake Lock API, where supported). */
const WAKE_LOCK_JS = `
if ('wakeLock' in navigator) {
  const lock = () => document.visibilityState === 'visible' && navigator.wakeLock.request('screen').catch(() => {});
  document.addEventListener('visibilitychange', lock);
  lock();
}
`.trim();

function identity(vm) {
  if (vm.avatar) {
    return html`<img class="avatar" src="../${vm.avatar}" alt="" width="64" height="64" decoding="async">`;
  }
  return html`<div class="avatar avatar--initials" aria-hidden="true">${vm.initials}</div>`;
}

export function renderQrPage(vm, svg) {
  const qrUrl = new URL('qr/', vm.pageUrl).href;
  const shown = prettyUrl(vm.pageUrl);
  return html`<!doctype html>
<html lang="${vm.lang}" style="--accent: ${vm.accent}; --on-accent: ${vm.onAccent}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${vm.name} — QR</title>
  <meta name="robots" content="noindex">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#f4f4f5" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0c0c0e" media="(prefers-color-scheme: dark)">
  <link rel="canonical" href="${qrUrl}">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <style>${raw(CSS)}</style>
  <script type="module">${raw(WAKE_LOCK_JS)}</script>
</head>
<body>
<main>
  <section class="card" aria-labelledby="qr-name">
    ${identity(vm)}
    <h1 id="qr-name">${vm.name}</h1>
    <p class="hint">${vm.t.qrScan}</p>
    <div class="qr" role="img" aria-label="${vm.t.qrAlt} ${shown}">${raw(svg)}</div>
    <a class="url" href="../">${shown}</a>
  </section>
  <div class="downloads">
    <a href="../qr.png" download="${vm.slug}-qr.png">${vm.t.downloadPng}</a>
    <a href="../qr.svg" download="${vm.slug}-qr.svg">${vm.t.downloadSvg}</a>
  </div>
</main>
${credit(vm)}
</body>
</html>
`.toString();
}
