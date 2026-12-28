<div align="center">

# Persona

**Your contact card, one tap away.**

Tap an NFC tag, get a fast page with a **Save contact** button.<br>
One YAML file. Hosted on GitHub Pages. No server, no tracking.

[![Deploy](https://github.com/manchilop/persona/actions/workflows/deploy.yml/badge.svg)](https://github.com/manchilop/persona/actions/workflows/deploy.yml)
[![CI](https://github.com/manchilop/persona/actions/workflows/ci.yml/badge.svg)](https://github.com/manchilop/persona/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[**Live demo**](https://manchilop.github.io/persona/) · [Guide](docs/guide.md) · [Contributing](CONTRIBUTING.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.png">
  <img alt="The minimal, professional and creative templates on a phone" src=".github/assets/hero-light.png" width="860">
</picture>

<img alt="A phone taps an NFC card, opens the Persona page and saves the contact in one tap" src=".github/assets/demo.gif" width="560">

<sub>Tap the tag → open the card → <b>Save contact</b>. That's it.</sub>

</div>

## Quick start

1. **[Use this template](https://github.com/new?template_name=persona&template_owner=manchilop)** to create your repository.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Edit [`config.yml`](config.yml) and push to `main`.

Your card is live at `https://<username>.github.io/<repository>/` about a minute later.

```yaml
template: professional
profile:
  first_name: Ada
  last_name: Lovelace
  title: Software Engineer
links:
  - type: linkedin
    url: https://www.linkedin.com/in/your-handle
    featured: true
theme:
  accent: "#2563eb"
```

## Features

|                     |                                                                      |
| ------------------- | -------------------------------------------------------------------- |
| **Save contact**    | vCard with your photo, imported in one tap on iOS and Android.       |
| **QR fallback**     | A `/qr/` page for phones with NFC off, plus PNG and SVG downloads.   |
| **Three templates** | `minimal`, `professional` and `creative`, with automatic dark mode.  |
| **Rich previews**   | Open Graph rendered at build time for LinkedIn, WhatsApp and Slack.  |
| **Fast anywhere**   | Static HTML, system fonts, inline icons. Works without JavaScript.   |
| **Private**         | No cookies, no analytics, no third-party requests. No cookie banner. |

## Under the hood

- **Two dependencies**, [`yaml`](https://github.com/eemeli/yaml) and [`uqr`](https://github.com/unjs/uqr), used only at build time. The site ships no third-party code.
- **Validated config.** [`config.schema.json`](config.schema.json) drives both editor autocompletion and build-time errors.
- **Safe by default.** Every interpolated value is HTML-escaped and links are restricted to `http(s)`.
- **Accessible.** Semantic HTML, visible focus, `prefers-reduced-motion`, and text contrast computed against your accent color.
- **Tested** with `node:test` on every push.

```
config.yml ─► schema validation ─► view model ─► template ─► dist/  (HTML · CSS · vCard · QR)
```

## Documentation

The [guide](docs/guide.md) covers every config key, avatars, [custom domains](docs/guide.md#custom-domain), [writing the NFC tag](docs/guide.md#nfc-tag), the [QR page](docs/guide.md#qr-code) and [local development](docs/guide.md#local-development).

> [!WARNING]
> In a public repository, `config.yml` is public too. Only add details you are happy to see on the open web.

## License

[MIT](LICENSE) © Manuel Chica López. Icons from [Lucide](https://lucide.dev) (ISC), see [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). Brand names and logos belong to their respective owners.
