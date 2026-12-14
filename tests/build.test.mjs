import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { build } from '../src/build.mjs';
import { ConfigError } from '../src/config.mjs';

const config = (template) => `
template: ${template}
site:
  lang: es
profile:
  first_name: Ada
  last_name: "<Lovelace>"
  title: Engineer
contact:
  email: ada@example.com
links:
  - type: linkedin
    url: https://www.linkedin.com/in/ada
    featured: true
`;

describe('build', () => {
  let dir;
  before(async () => {
    dir = await mkdtemp(join(tmpdir(), 'persona-'));
  });
  after(() => rm(dir, { recursive: true, force: true }));

  for (const template of ['minimal', 'professional', 'creative']) {
    it(`builds the "${template}" template`, async () => {
      const configPath = join(dir, `${template}.yml`);
      const outDir = join(dir, template);
      await writeFile(configPath, config(template));

      await build({ configPath, outDir, siteUrl: 'https://ada.github.io/persona' });

      const page = await readFile(join(outDir, 'index.html'), 'utf8');
      assert.match(page, /^<!doctype html>/);
      assert.match(page, /<html lang="es"/);
      assert.match(page, /Guardar contacto/);
      assert.match(page, /&lt;Lovelace&gt;/, 'user data must be escaped');
      assert.doesNotMatch(page, /<Lovelace>/);
      assert.match(page, /<meta property="og:url" content="https:\/\/ada\.github\.io\/persona\/">/);
      assert.match(page, /href="contact\.vcf"/);

      const vcard = await readFile(join(outDir, 'contact.vcf'), 'utf8');
      assert.match(vcard, /^BEGIN:VCARD\r\nVERSION:3\.0\r\n/);
      assert.match(vcard, /EMAIL;TYPE=INTERNET,PREF:ada@example\.com/);
      assert.match(vcard, /END:VCARD\r\n$/);

      for (const file of ['style.css', 'share.js', 'favicon.svg']) {
        await assert.doesNotReject(readFile(join(outDir, file)));
      }
    });
  }

  it('fails with a readable error for an invalid config', async () => {
    const configPath = join(dir, 'invalid.yml');
    await writeFile(configPath, 'template: nope\nprofile: {}\n');
    await assert.rejects(build({ configPath, outDir: join(dir, 'invalid') }), (error) => {
      assert.ok(error instanceof ConfigError);
      assert.equal(error.errors.length, 2);
      return true;
    });
  });

  it('fails clearly when the avatar file is missing', async () => {
    const configPath = join(dir, 'avatar.yml');
    await writeFile(configPath, 'template: minimal\nprofile:\n  first_name: Ada\n  avatar: missing.jpg\n');
    await assert.rejects(build({ configPath, outDir: join(dir, 'avatar') }), /Avatar not found/);
  });
});
