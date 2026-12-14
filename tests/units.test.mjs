import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';
import { validate } from '../src/config.mjs';
import { html, raw } from '../src/html.mjs';
import { escapeText, foldLine } from '../src/vcard.mjs';
import { createViewModel, normalizeBaseUrl, prettyUrl, readableOn } from '../src/view-model.mjs';

const schema = JSON.parse(await readFile(new URL('../config.schema.json', import.meta.url), 'utf8'));
const minimal = { template: 'minimal', profile: { first_name: 'Ada' } };

describe('html', () => {
  it('escapes interpolated values', () => {
    const out = html`<p title="${'"><script>'}">${'<b>&</b>'}</p>`.toString();
    assert.equal(out, '<p title="&quot;&gt;&lt;script&gt;">&lt;b&gt;&amp;&lt;/b&gt;</p>');
  });

  it('does not double-escape nested templates or raw values', () => {
    assert.equal(html`<div>${html`<i>${'&'}</i>`}${raw('<br>')}</div>`.toString(), '<div><i>&amp;</i><br></div>');
  });

  it('renders arrays and skips null, undefined and false', () => {
    assert.equal(html`${['a', 'b']}${null}${undefined}${false}`.toString(), 'ab');
  });
});

describe('config validation', () => {
  it('accepts a minimal valid config', () => {
    assert.deepEqual(validate(minimal, schema), []);
  });

  it('reports missing required fields', () => {
    assert.match(validate({ template: 'minimal', profile: {} }, schema).join(), /profile\.first_name: is required/);
  });

  it('rejects unknown templates', () => {
    assert.match(validate({ ...minimal, template: 'fancy' }, schema).join(), /template: must be one of/);
  });

  it('catches typos in keys', () => {
    assert.match(validate({ ...minimal, profil: {} }, schema).join(), /config\.profil: unknown option/);
  });

  it('only allows http(s) URLs, blocking javascript: links', () => {
    const errors = validate({ ...minimal, links: [{ type: 'link', url: 'javascript:alert(1)' }] }, schema);
    assert.match(errors.join(), /links\[0\]\.url/);
  });

  it('validates email, phone and accent color', () => {
    const errors = validate(
      { ...minimal, contact: { email: 'nope', phone: 'call me' }, theme: { accent: 'blue' } },
      schema,
    );
    assert.equal(errors.length, 3);
  });

  it('treats empty optional strings as unset', () => {
    assert.deepEqual(validate({ ...minimal, contact: { email: '', website: '' }, profile: { first_name: 'Ada', avatar: '' } }, schema), []);
  });
});

describe('vCard', () => {
  it('escapes special characters in text values', () => {
    assert.equal(escapeText('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne');
  });

  it('folds long lines at 75 octets without splitting multi-byte characters', () => {
    const folded = foldLine(`NOTE:${'ñ'.repeat(100)}`);
    const encoder = new TextEncoder();
    for (const line of folded.split('\r\n')) assert.ok(encoder.encode(line).length <= 75);
    assert.equal(folded.replace(/\r\n /g, ''), `NOTE:${'ñ'.repeat(100)}`);
  });
});

describe('view model', () => {
  it('picks readable text color for the accent', () => {
    assert.equal(readableOn('#000000'), '#ffffff');
    assert.equal(readableOn('#ffffff'), '#000000');
    assert.equal(readableOn('#facc15'), '#000000');
    assert.equal(readableOn('#1d4ed8'), '#ffffff');
  });

  it('formats URLs for display', () => {
    assert.equal(prettyUrl('https://www.github.com/ada/'), 'github.com/ada');
    assert.equal(normalizeBaseUrl('https://ada.github.io/persona'), 'https://ada.github.io/persona/');
  });

  it('splits featured links from the list and builds initials', () => {
    const vm = createViewModel({
      ...minimal,
      profile: { first_name: 'Ángel', last_name: 'López' },
      links: [
        { type: 'linkedin', url: 'https://linkedin.com/in/a', featured: true },
        { type: 'github', url: 'https://github.com/a' },
      ],
    });
    assert.equal(vm.initials, 'ÁL');
    assert.deepEqual(vm.featured.map((l) => l.type), ['linkedin']);
    assert.deepEqual(vm.list.map((l) => l.label), ['GitHub']);
    assert.equal(vm.vcardFilename, 'angel-lopez.vcf');
  });
});
