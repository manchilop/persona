# Persona guide

Everything beyond the [quick start](../README.md#quick-start).

- [Configuration](#configuration)
- [Avatar](#avatar)
- [Custom domain](#custom-domain)
- [NFC tag](#nfc-tag)
- [QR code](#qr-code)
- [Local development](#local-development)
- [Architecture](#architecture)

## Configuration

Everything lives in [`config.yml`](../config.yml). In VS Code with the [YAML extension](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml) you get autocompletion and inline errors. The build also validates the file and explains what is wrong.

| Key            | Description                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `template`     | `minimal`, `professional` or `creative`                                                                                           |
| `site.lang`    | Interface language: `en` or `es`                                                                                                  |
| `site.url`     | Public URL. Only needed if you build outside GitHub Actions; there it is detected automatically                                   |
| `site.credit`  | Show the small "Made with Persona" footer link (default `true`)                                                                   |
| `profile.*`    | `first_name` (required), `last_name`, `title`, `company`, `location`, `bio`, `avatar`                                             |
| `contact.*`    | `email`, `phone` (international format) and `website`. All of them go into the vCard                                             |
| `links[]`      | `type` (`linkedin`, `github`, `x`, `instagram`, `youtube`, `calendar`, `website`, `link`), `url`, optional `label` and `featured` |
| `theme.accent` | Accent color as hex, e.g. `"#2563eb"`                                                                                             |

Mark a link as `featured: true` to show it as a big button next to **Save contact**. LinkedIn is the usual choice.

> [!WARNING]
> If your repository is public, `config.yml` is public too. Only add contact details you are happy to see on the open web.

## Avatar

Put a square photo of about 400×400 px and under 100 KB in `assets/`, and set `avatar: assets/avatar.jpg`. Use JPEG or PNG so it can also be embedded in the contact card. Leave it empty to show your initials.

## Custom domain

1. In **Settings → Pages → Custom domain**, enter your domain, e.g. `card.example.com`, and save.
2. At your DNS provider, add a `CNAME` record from `card` to `<your-username>.github.io`. For an apex domain like `example.com`, use the `A`/`AAAA` records listed in [GitHub's docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
3. Once the certificate is issued, tick **Enforce HTTPS**, then re-run the **Deploy** workflow so link previews use the new URL.

You don't need a `CNAME` file: deployment through Actions takes the domain from the repository settings.

## NFC tag

1. Get **NTAG213** (or any NTAG21x) stickers or cards: 144 bytes is plenty for a URL, and they work with every NFC phone. Avoid MIFARE Classic, which iPhones can't read.
2. With an app such as *NFC Tools* (iOS/Android), write a single **URL record** with your page's address.
3. **Lock the tag** (make it read-only) so nobody can overwrite it with a malicious link.

Tips:

- **Write your final URL.** Once locked and handed out, a tag can't be changed. If you might move to a custom domain later, set the domain up first.
- **Keep the [QR page](#qr-code) handy** for people with NFC turned off.
- iPhones read NFC tags natively (iPhone XS and newer); on Android, NFC must be enabled.

## QR code

Every build also creates a QR code of your card's URL:

- **`/qr/`** (e.g. `https://<your-username>.github.io/<repository>/qr/`): a page with your photo or initials, your name, the code as large as the screen allows and the link it opens. Bookmark it or add it to your home screen, and show it when someone can't tap the NFC tag. The code always sits on a white card, even in dark mode, so phones scan it reliably, and the screen stays on while it is shown.
- **Save image** (PNG, over 1000 px, goes straight to a phone's photos) and **Print version** (SVG, sharp at any size) links below the card.

Tips:

- **Print it at least 2 cm wide** and test it with a couple of phones before ordering stickers or cards.
- **Set your final URL first**, as with the NFC tag: a printed code can't be changed.
- The QR is only generated when the public URL is known, which on GitHub Actions is always. To preview it locally, set `site.url` in `config.yml`.

## Local development

Requires Node.js 20 or newer.

```bash
npm install
npm run dev            # build and serve at http://localhost:4173
npm run dev -- --host  # also expose it on your network to test on your phone
npm test               # unit and build tests
```

## Architecture

```
config.yml ──► validate (config.schema.json) ──► view model ──► template ──► dist/
                                                                             ├─ index.html
                                                                             ├─ style.css
                                                                             ├─ contact.vcf
                                                                             ├─ favicon.svg
                                                                             ├─ share.js
                                                                             ├─ qr.svg, qr.png
                                                                             └─ qr/index.html
```

```
├── config.yml            # your data, the only file you need to touch
├── config.schema.json    # single source of truth for validation and autocompletion
├── src/                  # build: config loading, view model, vCard, safe HTML templating
├── templates/<name>/     # template.mjs (markup) + style.css (look)
├── static/               # shared CSS foundation and the progressive-enhancement script
├── scripts/              # CLI entry points: build and local server
└── tests/                # node:test suites, no test framework needed
```

The only dependencies are [`yaml`](https://github.com/eemeli/yaml) and [`uqr`](https://github.com/unjs/uqr), both used at build time only: the generated site ships no third-party code. HTML is produced with a tagged-template helper that **escapes every interpolated value by default**, and URLs are restricted to `http(s)`, so data from `config.yml` can't inject markup or `javascript:` links.
