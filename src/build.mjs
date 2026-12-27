import { copyFile, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadConfig } from './config.mjs';
import { escapeHtml } from './html.mjs';
import { qrMatrix, qrPng, qrSvg } from './qr.mjs';
import { renderQrPage } from './qr-page.mjs';
import { createVCard } from './vcard.mjs';
import { createViewModel } from './view-model.mjs';

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const AVATAR_WARN_BYTES = 150 * 1024;
const VCARD_PHOTO_TYPES = { '.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG' };

function favicon(vm) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${vm.accent}"/><text x="32" y="32" dy=".35em" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="26" font-weight="700" fill="${vm.onAccent}">${escapeHtml(vm.initials)}</text></svg>\n`;
}

/** The QR code of the card's URL as qr.svg and qr.png, and the page that shows it at qr/. */
async function writeQr(vm, outDir) {
  const matrix = qrMatrix(vm.pageUrl);
  await mkdir(join(outDir, 'qr'), { recursive: true });
  await Promise.all([
    writeFile(join(outDir, 'qr.svg'), qrSvg(matrix, { title: vm.pageUrl })),
    writeFile(join(outDir, 'qr.png'), qrPng(matrix)),
    writeFile(join(outDir, 'qr', 'index.html'), renderQrPage(vm, qrSvg(matrix))),
  ]);
}

/**
 * Builds the static site.
 *
 * @param {object} [options]
 * @param {string} [options.configPath] Path to config.yml (defaults to the project root).
 * @param {string} [options.outDir]     Output directory, wiped on every build.
 * @param {string} [options.siteUrl]    Public base URL; overrides `site.url` (set by CI).
 */
export async function build({
  configPath = join(PROJECT_ROOT, 'config.yml'),
  outDir = join(PROJECT_ROOT, 'dist'),
  siteUrl = process.env.SITE_URL || undefined,
} = {}) {
  const warnings = [];
  const config = await loadConfig(configPath, join(PROJECT_ROOT, 'config.schema.json'));
  const vm = createViewModel(config, { siteUrl });
  const templateDir = join(PROJECT_ROOT, 'templates', config.template);

  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  // Avatar: copied next to index.html and embedded in the vCard when possible.
  let photo;
  const avatarPath = config.profile.avatar?.trim();
  if (avatarPath) {
    const source = resolve(dirname(configPath), avatarPath);
    let size;
    try {
      ({ size } = await stat(source));
    } catch {
      throw new Error(`Avatar not found: "${avatarPath}" (resolved to ${source})`);
    }
    if (size > AVATAR_WARN_BYTES) {
      warnings.push(
        `Avatar is ${Math.round(size / 1024)} KB. Resize it to ~400x400 px / <100 KB: it is embedded in the contact card and slows down the page on mobile data.`,
      );
    }
    const ext = extname(source).toLowerCase();
    const fileName = `avatar${ext}`;
    await copyFile(source, join(outDir, fileName));
    vm.avatar = fileName;
    if (vm.pageUrl) vm.ogImage = new URL(fileName, vm.pageUrl).href;
    if (VCARD_PHOTO_TYPES[ext]) {
      photo = { type: VCARD_PHOTO_TYPES[ext], base64: (await readFile(source)).toString('base64') };
    } else {
      warnings.push(`Avatar format ${ext} can't be embedded in the contact card; use .jpg or .png for that.`);
    }
  }

  if (!vm.pageUrl) {
    warnings.push(
      'No site URL known (set site.url or SITE_URL): link previews on LinkedIn/WhatsApp will lack URL and image, and the QR page (qr/) is not generated.',
    );
  }

  const { default: render } = await import(pathToFileURL(join(templateDir, 'template.mjs')).href);
  const [baseCss, templateCss] = await Promise.all([
    readFile(join(PROJECT_ROOT, 'static', 'base.css'), 'utf8'),
    readFile(join(templateDir, 'style.css'), 'utf8'),
  ]);

  await Promise.all([
    writeFile(join(outDir, 'index.html'), render(vm)),
    writeFile(join(outDir, 'style.css'), `${baseCss}\n${templateCss}`),
    writeFile(join(outDir, 'contact.vcf'), createVCard(vm, { photo })),
    writeFile(join(outDir, 'favicon.svg'), favicon(vm)),
    copyFile(join(PROJECT_ROOT, 'static', 'share.js'), join(outDir, 'share.js')),
    vm.pageUrl && writeQr(vm, outDir),
  ]);

  return { outDir, template: config.template, warnings };
}
