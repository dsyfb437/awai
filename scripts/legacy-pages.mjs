// GitHub Pages still serves old bookmarks and subscriptions. This is only
// used by the upstream repository, never by a site made from the template.
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { siteOrigin } from '../vendor/showcase.ts';

const out = 'dist-legacy';
const demo = siteOrigin('demo');
const docs = siteOrigin('docs');
assert.ok(demo.startsWith('https://') && docs.startsWith('https://') && demo !== docs);
assert.ok(!existsSync(out), 'Build legacy Pages in a clean checkout.');
const put = (name) => {
  const target = join(out, name);
  mkdirSync(dirname(target), { recursive: true });
  return target;
};
const entries = readdirSync('dist-demo', { recursive: true, withFileTypes: false });
let redirects = 0;
for (const name of entries) {
  // /awai/foo/ was the original Chinese URL. Point it directly to /zh/foo/.
  const route = name.replaceAll('\\', '/');
  const path = route.replace(/^zh\//, '');
  const src = join('dist-demo', name);
  if (/^(?:en\/)?guide\/(?:[^/]+\/)?index\.html$/.test(path)) {
    // The demo's bridge distinguishes the wizard from its help article and
    // keeps the original fragment when a section moved to a different page.
    assert.ok(readFileSync(src, 'utf8').includes('location.replace('), path);
    copyFileSync(src, put(path));
    redirects++;
  } else if (/(?:^|\/)index\.html$/.test(path)) {
    const target = new URL('/' + route.slice(0, -10), demo);
    assert.equal(target.origin, demo);
    const lang = path.startsWith('en/') ? 'en' : 'zh-CN';
    const title = lang === 'en' ? 'Continue to Awai' : '前往 Awai';
    const href = target.href;
    writeFileSync(
      put(path),
      `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="robots" content="noindex"><link rel="canonical" href="${href}">
<script>location.replace(${JSON.stringify(href)}+location.search+location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${href}"></noscript><a href="${href}">${title}</a></html>`
    );
    redirects++;
  } else if (/\.(?:xml|xsl|json|svg|png|webp|avif|jpe?g|ico|txt)$/i.test(path)) {
    // RSS readers and shared social previews do not follow HTML redirects.
    if (path === route || !existsSync(join('dist-demo', path))) copyFileSync(src, put(path));
  }
}
for (const slug of ['', 'en/']) {
  for (const path of ['index.html', 'guide/index.html', 'guide/preview/index.html', 'rss.xml', 'atom.xml']) {
    assert.ok(existsSync(join(out, slug, path)), slug + path);
  }
}
writeFileSync(
  put('404.html'),
  `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>404 · Awai</title><p>404</p><a href="${demo}/">Awai</a> · <a href="${docs}/">Docs</a>`
);
console.log(redirects, 'Pages redirects and both feeds in each language are ready.');
