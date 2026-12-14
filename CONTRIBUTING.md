# Contributing

Thanks for helping improve Persona! Issues and pull requests are welcome.

## Development setup

```bash
npm install
npm run dev   # http://localhost:4173
npm test
```

## Adding a template

1. Create `templates/<name>/template.mjs`. It exports a default `render(vm)` function that returns the full document, built with `documentShell` and the shared components in [`src/components.mjs`](src/components.mjs).
2. Create `templates/<name>/style.css`. It is appended to [`static/base.css`](static/base.css), so only add the visual identity: colors, type, spacing.
3. Add `<name>` to the `template` enum in [`config.schema.json`](config.schema.json) and to the template lists in [`tests/build.test.mjs`](tests/build.test.mjs) and [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
4. Check it on a real phone (`npm run dev -- --host`), in light and dark mode.

Every template must:

- read only from the view model (`vm`), never from the raw config;
- use `html` from [`src/html.mjs`](src/html.mjs) for markup, and never `raw()` with user data;
- look right from 320 px wide, support `prefers-color-scheme` and keep WCAG AA contrast;
- load nothing from third-party servers (fonts, scripts, images).

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Keep pull requests focused, and add an entry under **Unreleased** in [CHANGELOG.md](CHANGELOG.md).
- `npm test` must pass.
