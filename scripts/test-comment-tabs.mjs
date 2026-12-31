// Optional browser checks for the multilingual fixture in test-sites.mjs.
// No provider accounts or credentials. Only files from the built fixture can be served.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';

const { chromium, firefox, webkit } = createRequire(new URL('../.astro/browser/package.json', import.meta.url))(
  'playwright-core'
);

export async function checkCommentTabs(dist) {
  const origin = 'https://journal.awai.cn';
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({
        viewport: { width: 390, height: 780 },
        serviceWorkers: 'block',
        reducedMotion: 'reduce',
      });
      page.setDefaultTimeout(6000);
      const requests = [];
      await page.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        if (url.origin === origin && url.pathname.startsWith('/notes/')) {
          const file = resolve(dist, decodeURIComponent(url.pathname.slice('/notes/'.length)));
          if (!file.startsWith(dist + sep)) return route.abort();
          const path = existsSync(file + '/index.html') ? file + '/index.html' : file;
          return existsSync(path) ? route.fulfill({ path }) : route.abort();
        }
        const script = (body) =>
          route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body });
        if (url.origin === 'https://esm.sh' && url.pathname === '/giscus') {
          requests.push(url.href);
          if (requests.length === 1) return route.abort();
          return script("customElements.define('giscus-widget', class extends HTMLElement {})");
        }
        if (url.pathname.endsWith('/twikoo.min.js')) return script('window.twikoo = {init() {}}');
        return route.abort();
      });

      await page.goto(origin + '/notes/en/writing/2025/crossing');
      const tab = (id) => page.locator('[data-comment-tab="' + id + '"]');
      await tab('twikoo').scrollIntoViewIfNeeded();
      assert.equal(await page.locator('[data-comment-tab]').count(), 5);
      for (const width of [320, 390, 540, 1280]) {
        await page.setViewportSize({ width, height: 780 });
        await page.evaluate(() => document.fonts.ready.then(() => true));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        const last = await tab('disqus').boundingBox();
        assert.ok(last && last.x + last.width <= width + 1);
      }
      assert.equal(requests.length, 0);
      await tab('twikoo').press('ArrowRight');
      assert.equal(await tab('giscus').getAttribute('aria-selected'), 'true');
      await page.locator('firefly-giscus [data-comment-retry]').click();
      await page.locator('[data-giscus-mount] giscus-widget[lang="en"]').waitFor({ state: 'attached' });
      assert.equal(requests.length, 2);
      assert.notEqual(requests[0], requests[1]);
      console.log(engine.name(), '评论页签、键盘切换和 Giscus 首次加载失败后重试通过');
    } finally {
      await browser.close();
    }
  }
}
