# Persona

**Your contact card, one tap away.** Put the link on an NFC tag, tap it with a phone at a networking event, and people get a fast, good-looking page with a **Save contact** button and your LinkedIn, ready to go.

Edit one YAML file. GitHub Actions builds and deploys it to GitHub Pages. No framework, no server, no tracking.

[![Deploy](https://github.com/manchilop/persona/actions/workflows/deploy.yml/badge.svg)](https://github.com/manchilop/persona/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Live demo →](https://manchilop.github.io/persona/)**

## Features

- **One-tap "Save contact"**: generates a vCard (`.vcf`) with your photo, which iOS and Android import directly into the address book.
- **Three templates**: `minimal`, `professional` and `creative`, with automatic dark mode.
- **One config file** with validation and autocompletion in VS Code, from a JSON Schema.
- **Good link previews** on LinkedIn, WhatsApp and Slack: Open Graph tags are rendered at build time, not by JavaScript.
- **Fast on bad event Wi-Fi**: static HTML, system fonts, inline icons, no third-party requests. The page works without JavaScript.
- **Accessible**: semantic HTML, keyboard focus styles, `prefers-reduced-motion` and automatic text contrast on your accent color.
- **Privacy-friendly**: no cookies, no analytics, no external CDNs, so no cookie banner.

## Quick start

1. Click **Use this template → Create a new repository**. A template gives you a clean history and lets you make the repository private. A fork can't be private.
2. In your new repository, go to **Settings → Pages** and under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Edit [`config.yml`](config.yml) with your details and commit it to `main`.

Your card goes live at `https://<your-username>.github.io/<repository>/` within about a minute. Check progress in the **Actions** tab.

## Configuration

Everything lives in [`config.yml`](config.yml). In VS Code with the [YAML extension](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml) you get autocompletion and inline errors. The build also validates the file and explains what is wrong.

| Key                    | Description                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `template`             | `minimal`, `professional` or `creative`                                                         |
| `site.lang`            | Interface language: `en` or `es`                                                                |
| `site.url`             | Public URL. Only needed if you build outside GitHub Actions; there it is detected automatically |
| `site.credit`          | Show the small "Made with Persona" footer link (default `true`)                                 |
| `profile.*`            | `first_name` (required), `last_name`, `title`, `company`, `location`, `bio`, `avatar`           |
| `contact.*`            | `email`, `phone` (international format) and `website`. All of them go into the vCard            |
| `links[]`              | `type` (`linkedin`, `github`, `x`, `instagram`, `youtube`, `calendar`, `website`, `link`), `url`, optional `label` and `featured` |
| `theme.accent`         | Accent color as hex, e.g. `"#2563eb"`                                                           |

Mark a link as `featured: true` to show it as a big button next to **Save contact**. LinkedIn is the usual choice.

**Avatar**: put a square photo of about 400×400 px and under 100 KB in `assets/`, and set `avatar: assets/avatar.jpg`. Use JPEG or PNG so it can also be embedded in the contact card. Leave it empty to show your initials.

> [!WARNING]
> If your repository is public, `config.yml` is public too. Only add contact details you are happy to see on the open web.

## Using a custom domain

1. In **Settings → Pages → Custom domain**, enter your domain, e.g. `card.example.com`, and save.
2. At your DNS provider, add a `CNAME` record from `card` to `<your-username>.github.io`. For an apex domain like `example.com`, use the `A`/`AAAA` records listed in [GitHub's docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
3. Once the certificate is issued, tick **Enforce HTTPS**, then re-run the **Deploy** workflow so link previews use the new URL.

You don't need a `CNAME` file: deployment through Actions takes the domain from the repository settings.

## Writing the NFC tag

1. Get **NTAG215** or **NTAG216** stickers or cards. They are cheap and work with every NFC phone.
2. With an app such as *NFC Tools* (iOS/Android), write a single **URL record** with your page's address.
3. **Lock the tag** (make it read-only) so nobody can overwrite it with a malicious link.

Tips:

- **Write your final URL.** Once locked and handed out, a tag can't be changed. If you might move to a custom domain later, set the domain up first.
- **Add a QR code** with the same URL for people with NFC turned off.
- iPhones read NFC tags natively (iPhone XS and newer); on Android, NFC must be enabled.

## Local development

Requires Node.js 20 or newer.

```bash
npm install
npm run dev            # build and serve at http://localhost:4173
npm run dev -- --host  # also expose it on your network to test on your phone
npm test               # unit and build tests
```

## How it works

```
config.yml ──► validate (config.schema.json) ──► view model ──► template ──► dist/
                                                                             ├─ index.html
                                                                             ├─ style.css
                                                                             ├─ contact.vcf
                                                                             ├─ favicon.svg
                                                                             └─ share.js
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

The only runtime dependency is [`yaml`](https://github.com/eemeli/yaml). HTML is produced with a tagged-template helper that **escapes every interpolated value by default**, and URLs are restricted to `http(s)`, so data from `config.yml` can't inject markup or `javascript:` links.

## Contributing

Contributions are welcome, especially new templates. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © Manuel Chica López. Icons from [Lucide](https://lucide.dev) (ISC), see [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). Brand names and logos belong to their respective owners.
