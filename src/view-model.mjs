import { messages, linkLabels } from './i18n.mjs';

const DEFAULT_ACCENT = '#2563eb';

const clean = (v) => (typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined);

function expandHex(hex) {
  const h = hex.replace('#', '');
  return h.length === 3 ? [...h].map((c) => c + c).join('') : h;
}

/** WCAG relative luminance of a hex color. */
export function luminance(hex) {
  const h = expandHex(hex);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Picks black or white text, whichever has the higher contrast on `hex`. */
export function readableOn(hex) {
  const l = luminance(hex);
  return (l + 0.05) / 0.05 > 1.05 / (l + 0.05) ? '#000000' : '#ffffff';
}

/** Turns "https://www.github.com/ada/" into "github.com/ada". */
export function prettyUrl(url) {
  const { hostname, pathname } = new URL(url);
  return (hostname.replace(/^www\./, '') + pathname).replace(/\/$/, '');
}

/** Ensures a base URL ends with exactly one slash. */
export function normalizeBaseUrl(url) {
  return url ? url.replace(/\/+$/, '') + '/' : undefined;
}

function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function labelFor(link, lang) {
  if (clean(link.label)) return clean(link.label);
  const label = linkLabels[link.type] ?? linkLabels.link;
  return typeof label === 'string' ? label : label[lang];
}

/**
 * Builds the data object every template receives. Templates should only
 * read from this object, never from the raw config.
 */
export function createViewModel(config, { siteUrl } = {}) {
  const lang = config.site?.lang ?? 'en';
  const t = messages[lang];
  const p = config.profile;
  const contact = config.contact ?? {};

  const firstName = clean(p.first_name);
  const lastName = clean(p.last_name);
  const name = [firstName, lastName].filter(Boolean).join(' ');
  const title = clean(p.title);
  const company = clean(p.company);
  const headline = [title, company].filter(Boolean).join(' · ') || undefined;
  const accent = config.theme?.accent ? `#${expandHex(config.theme.accent)}`.toLowerCase() : DEFAULT_ACCENT;
  const pageUrl = normalizeBaseUrl(siteUrl ?? clean(config.site?.url));

  const allLinks = (config.links ?? []).map((link) => ({
    type: link.type,
    url: link.url,
    label: labelFor(link, lang),
    icon: link.type === 'website' ? 'globe' : link.type,
    featured: link.featured === true,
  }));

  const email = clean(contact.email);
  const phone = clean(contact.phone);
  const website = clean(contact.website);

  // Everything that is not a featured button ends up in the link list.
  const list = [
    email && { icon: 'mail', label: t.email, detail: email, href: `mailto:${email}` },
    phone && { icon: 'phone', label: t.phone, detail: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    website && { icon: 'globe', label: t.website, detail: prettyUrl(website), href: website, external: true },
    ...allLinks
      .filter((l) => !l.featured)
      .map((l) => ({ icon: l.icon, label: l.label, detail: prettyUrl(l.url), href: l.url, external: true })),
  ].filter(Boolean);

  return {
    lang,
    t,
    name,
    firstName,
    lastName,
    initials: [firstName, lastName]
      .filter(Boolean)
      .map((n) => [...n][0].toUpperCase())
      .join(''),
    title,
    company,
    headline,
    location: clean(p.location),
    bio: clean(p.bio),
    email,
    phone,
    website,
    socialLinks: allLinks,
    featured: allLinks.filter((l) => l.featured),
    list,
    accent,
    onAccent: readableOn(accent),
    credit: config.site?.credit !== false,
    pageUrl,
    pageTitle: headline ? `${name} — ${headline}` : name,
    description: clean(p.bio) ?? headline ?? name,
    slug: slugify(name) || 'contact',
    vcardFilename: `${slugify(name) || 'contact'}.vcf`,
    // Filled in by the build once assets are processed:
    avatar: undefined,
    ogImage: undefined,
  };
}
