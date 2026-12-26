import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from 'js-yaml';
import { languageOf, prefixFor, validateLocales } from '../src/i18n/locales.ts';
import { dictionary, messages } from '../src/i18n/messages.ts';
import build from '../vendor/integration/utils/configBuilder.ts';
import { selectEdition } from '../vendor/locales.ts';

const read = (file) => readFileSync(file, 'utf8');
test('translations preserve parameters and every guide chapter has an English counterpart', () => {
  for (const [source, texts] of Object.entries(messages)) {
    for (const [column, text] of texts.entries()) {
      // The English count phrases put the qualifier after the number.
      if (column !== 0 || !['建站 ', '约 '].includes(source)) assert.ok(text.length, source);
      const tokens = (s) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();
      assert.deepEqual(tokens(text), tokens(source), source);
    }
  }
  assert.equal(dictionary('ja')['归档'], 'アーカイブ');
  assert.equal(dictionary('zh-Hant')['标签'], '標籤');
  assert.equal(languageOf('en-GB'), 'en');
  assert.deepEqual(
    readdirSync('docs/guide')
      .filter((n) => n.endsWith('.md'))
      .sort(),
    readdirSync('docs/en/guide')
      .filter((n) => n.endsWith('.md'))
      .sort()
  );
  const keys = (f) =>
    [...read(f).matchAll(/^\|\s*`([\w.]+)`\s*\|\s*`([^`]+)`\s*\|(.+)\|\s*$/gm)]
      .map(([, key, value]) => [key, load(value)])
      .sort();
  assert.deepEqual(keys('docs/en/guide/reference.md'), keys('docs/guide/reference.md'));
});
test('a language directory is a fixed identifier, never a path or a duplicate of the primary locale', () => {
  for (const bad of [['en', 'en'], ['../x'], [{}], ['zh-TW'], ['constructor'], null, 'ja'])
    assert.throws(() => validateLocales('zh-Hant', bad));
  assert.equal(prefixFor('/notes/', 'en/'), '/notes/en');
  assert.equal(prefixFor('/', ''), '/');
});
test('a second edition retains the root URL and the old single-language configuration still works', (t) => {
  const value = load(read('site/config.yaml'));
  const original = process.env.AWAI_EDITION;
  t.after(() => {
    if (original == null) delete process.env.AWAI_EDITION;
    else process.env.AWAI_EDITION = original;
  });
  value.i18n = { language: 'zh-CN', textDirection: 'ltr' };
  value.site.base = '/notes/';
  const single = build(value);
  delete process.env.AWAI_EDITION;
  selectEdition(single);
  assert.equal(single.SITE.base, '/notes/');
  assert.deepEqual(single.I18N.locales, []);
  process.env.AWAI_EDITION = 'en';
  assert.throws(() => selectEdition(single));
  value.i18n.locales = ['en', 'ja'];
  value.metadata.openGraph.images = [{ url: '/notes/cover-{lang}.png' }];
  const localized = build(value);
  selectEdition(localized);
  assert.equal(localized.SITE.base, '/notes/en');
  assert.equal(localized.METADATA.openGraph.images[0].url, '/notes/cover-en.png');
  assert.equal(localized.I18N.language, 'en');
  assert.equal(localized.I18N.primary, 'zh-CN');
  assert.equal(localized.I18N.rootBase, '/notes');
});
