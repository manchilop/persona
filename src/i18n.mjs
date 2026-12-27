/** Interface strings. Add a language here and to the `site.lang` enum in config.schema.json. */
export const messages = {
  en: {
    greeting: "Hi, I'm",
    saveContact: 'Save contact',
    share: 'Share',
    copied: 'Link copied',
    contact: 'Contact',
    email: 'Email',
    phone: 'Phone',
    website: 'Website',
    madeWith: 'Made with',
    qrScan: 'Scan to open my card',
    qrAlt: 'QR code that opens',
    downloadPng: 'Save image',
    downloadSvg: 'Print version (SVG)',
  },
  es: {
    greeting: 'Hola, soy',
    saveContact: 'Guardar contacto',
    share: 'Compartir',
    copied: 'Enlace copiado',
    contact: 'Contacto',
    email: 'Email',
    phone: 'Teléfono',
    website: 'Web',
    madeWith: 'Hecho con',
    qrScan: 'Escanea para ver mi tarjeta',
    qrAlt: 'Código QR que abre',
    downloadPng: 'Guardar imagen',
    downloadSvg: 'Versión para imprimir (SVG)',
  },
};

/** Default labels per link type. Brand names are not translated. */
export const linkLabels = {
  linkedin: 'LinkedIn',
  github: 'GitHub',
  x: 'X',
  instagram: 'Instagram',
  youtube: 'YouTube',
  calendar: { en: 'Book a meeting', es: 'Agendar reunión' },
  website: { en: 'Website', es: 'Web' },
  link: { en: 'Link', es: 'Enlace' },
};
