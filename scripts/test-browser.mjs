// Run against a local, built demo. Playwright lives in the maintainer's
// test environment, so installing Awai does not download browser binaries.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { tryout } from './test-tryout.mjs';

const local = new URL(process.argv[2] ?? 'http://127.0.0.1:4321/');
if (local.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(local.hostname)) {
  throw new Error('请提供本地演示站网址。');
}
if (!local.pathname.endsWith('/')) local.pathname += '/';
const { chromium, firefox, webkit } = createRequire(new URL('../.astro/browser/package.json', import.meta.url))(
  'playwright-core'
);
const engines = { chromium, firefox, webkit };
const origin = local.origin;
const url = (path) => new URL(path, local).href;
const viewport = (width) => ({ width, height: width === 640 ? 420 : 840 });
const focus = (page, selector) => page.waitForSelector(selector + ':focus', { state: 'attached' });
const noOverflow = async (page) => {
  const size = await page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollWidth]);
  assert.ok(size[1] <= size[0] + 1, page.url() + ' ' + size.join(' → '));
};

async function probe(browser, enabled) {
  const context = await browser.newContext({
    viewport: viewport(320),
    colorScheme: 'dark',
    reducedMotion: 'reduce',
    javaScriptEnabled: enabled,
    serviceWorkers: 'block',
    locale: 'zh-CN',
  });
  const failed = new Set();
  // Keep this test offline, including clipboard writes and profile lookups.
  await context.route('**/*', async (route) => {
    const target = new URL(route.request().url());
    if (target.origin === origin) return route.continue();
    failed.add('外部请求 ' + target.hostname);
    await route.abort();
  });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('Clipboard unavailable');
        },
      },
    });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  page.on('pageerror', (e) => failed.add(e.message));
  page.on('console', (message) => {
    if (message.text().includes('hydration_mismatch')) failed.add(page.url() + ' hydration_mismatch');
  });
  page.on('response', (response) => {
    if (response.status() >= 400) failed.add(response.status() + ' ' + response.url());
  });
  const go = async (path) => {
    await page.goto(url(path), { waitUntil: 'load' });
    if (enabled) await page.evaluate(() => document.fonts.ready.then(() => true));
    await noOverflow(page);
  };
  const first = (css) => page.locator(css).first();
  const press = (css, key = 'Enter') => first(css).press(key);
  const visible = (css) => first(css).waitFor({ state: 'visible' });
  const hidden = (css) => first(css).waitFor({ state: 'hidden' });
  try {
    await go('friends/');
    const languages = page.locator('details[data-languages]');
    if (await languages.count()) {
      const trigger = '[data-languages] summary';
      const selected = '[data-languages] [aria-current="true"]';
      await press(trigger);
      await visible(selected);
      assert.equal(await first(selected).getAttribute('lang'), 'zh-CN');
      await noOverflow(page);
      if (enabled) {
        await page.keyboard.press('Escape');
        await hidden(selected);
        await focus(page, trigger);
        await press(trigger, 'Space');
      }
      await languages.locator('a[hreflang="en"]').click();
      await page.waitForURL(url('en/friends/'));
      await press(trigger);
      assert.equal(await first(selected).innerText(), 'English');
      await noOverflow(page);
      await languages.locator('a[hreflang="zh-CN"]').click();
      await page.waitForURL(url('friends/'));
    }
    const friends = page.locator('[data-friend-order="daily"]');
    const titles = () => friends.locator('li:not([hidden]) strong').allTextContents();
    const all = await titles();
    assert.equal(new Set(all).size, 6);
    if (enabled) {
      await page.reload({ waitUntil: 'load' });
      assert.deepEqual(await titles(), all);
      const filters = page.locator('aw-filter-list');
      await filters.locator('[data-filter="开发"]').click();
      const dev = all.filter((title) => ['Astro', 'MDN Web Docs', 'Leaflet'].includes(title));
      assert.deepEqual(await titles(), dev);
      await filters.locator('input').fill('地图');
      assert.deepEqual(await titles(), ['Leaflet']);
      await filters.locator('input').fill('no-such-friend');
      await visible('[data-empty]');
      await filters.locator('input').fill('');
      await filters.locator('[data-filter=""]').click();
      assert.deepEqual(await titles(), all);
    }
    await go('booknav/');
    assert.equal(await page.locator('[data-friend-columns],[data-friend-order]').count(), 0);
    assert.equal(await page.locator('.section-directory li').count(), 3);
    if (!enabled) {
      await go('posts/markdown/');
      await visible('header nav a[href*="archive"]');
      await visible('.post-prose h2');
      await press('.post-outline summary');
      await visible('.post-outline a');
      await go('search/');
      await visible('aw-search a[href*="archive"]');
      await hidden('aw-search input');
      assert.deepEqual([...failed], []);
      return;
    }
    await go('');
    const covers = page.locator('.journal-list .cover img');
    assert.equal(await page.locator('.journal-list > li').count(), 5);
    assert.equal(await covers.count(), 3);
    assert.equal(await covers.first().getAttribute('fetchpriority'), 'high');
    assert.equal(await covers.first().getAttribute('loading'), 'eager');
    for (const cover of await covers.all()) {
      await cover.scrollIntoViewIfNeeded();
      await cover.evaluate((img) => img.decode());
      assert.ok(await cover.getAttribute('alt'));
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await press('.skip-link');
    await focus(page, '#aw-main');
    const menu = '[data-aw-toggle-menu]';
    const group = 'header nav button[aria-controls]';
    await press(menu);
    await visible(group);
    const groups = page.locator(group);
    await groups.first().click();
    await groups.nth(1).click();
    assert.equal(await groups.first().getAttribute('aria-expanded'), 'false');
    assert.equal(await groups.nth(1).getAttribute('aria-expanded'), 'true');
    await press(group, 'ArrowDown');
    await focus(page, 'header nav .dropdown-menu a');
    await page.keyboard.press('Escape');
    await focus(page, group);
    await page.keyboard.press('Escape');
    await focus(page, menu);
    await hidden('header nav');
    const scheme = '[data-aw-toggle-color-scheme]';
    assert.ok(await page.locator('html.dark').count());
    await press(scheme);
    await visible('html:not(.dark)');

    await go('2/');
    assert.equal(await page.locator('.journal-list > li').count(), 5);
    assert.equal(await page.locator('.journal-list .cover').count(), 0);
    assert.ok((await first('article:has(a[href*="/posts/old-links/"]) .copy p').innerText()).length > 55);
    await go('3/');
    assert.equal(await page.locator('.journal-list > li').count(), 2);
    assert.match(await first('article:has(a[href*="/posts/inbox/"]) .copy p').innerText(), /inbox\.md/);

    await go('posts/markdown/');
    const outline = '.post-outline summary';
    await press(outline);
    await press('.post-outline a', 'Escape');
    await focus(page, outline);
    await hidden('.post-outline a');
    await press(outline);
    await press('.post-outline a');
    await focus(page, '.post-prose :target');
    await hidden('.post-outline a');
    const picture = 'a[data-post-image]';
    await press(picture);
    await visible('.pswp');
    await page.keyboard.press('Escape');
    await hidden('.pswp');
    await focus(page, picture);

    const poster = 'aw-share-poster > button';
    await press(poster);
    const download = 'aw-share-poster dialog[open] a[download]';
    await visible(download);
    assert.equal(await first(download).getAttribute('download'), 'markdown.png');
    assert.ok((await first(download).getAttribute('href')).startsWith('blob:'));
    await noOverflow(page);
    await page.keyboard.press('Escape');
    await hidden('aw-share-poster dialog');
    await focus(page, poster);
    await press('aw-social-share button');
    await focus(page, 'aw-social-share input');
    assert.match(await first('aw-social-share input').inputValue(), /\/posts\/markdown\/?$/);

    // Type into the server-rendered form before the search module is ready.
    const input = 'aw-search input';
    const pending = Promise.withResolvers();
    await page.route(
      /\/_astro\/search\.astro[^/]*\.js$/,
      async (route) => {
        await pending.promise;
        await route.continue();
      },
      { times: 1 }
    );
    try {
      await page.goto(url('search/'), { waitUntil: 'commit' });
      await first(input).fill('showToc');
    } finally {
      pending.resolve();
    }
    await page.waitForLoadState('load');
    await noOverflow(page);
    assert.equal(await first(input).inputValue(), 'showToc');
    await visible('aw-search .section-row a');
    await press(input, 'ArrowDown');
    await focus(page, 'aw-search .section-row a');
    await page.keyboard.press('Escape');
    await focus(page, input);
    await page.keyboard.press('Escape');
    await hidden('aw-search .section-row');
    assert.equal(new URL(page.url()).search, '');
    await first(input).fill('no-match-987zx654');
    await page.getByText('没有找到相关结果。').waitFor();
    await first(input).fill('site.timeZone');
    await visible('aw-search .section-row a[href*="/guide/"]');
    await first(input).fill('反方向');
    await visible('aw-search .section-row a[href*="/posts/by-the-sea/"]');

    for (const path of ['dynamic/', 'bangumi/']) {
      await go(path);
      await page.locator('astro-island:not([ssr])').first().waitFor({ state: 'attached' });
      await noOverflow(page);
    }
    await page.setViewportSize(viewport(1280));
    await go('posts/markdown/');
    await hidden('.reading-label');
    await page.evaluate(() => window.scrollTo({ top: 650, behavior: 'instant' }));
    await visible('.reading-label');
    assert.equal(await first('.reading-title').textContent(), (await first('.reader h1').textContent()).trim());
    const progress = () =>
      first('.reading-progress span').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    const part = await progress();
    assert.ok(part > 0 && part < 1);
    await press('.reading-label');
    await focus(page, '.navigation :is(a, button)');
    await hidden('.reading-label');
    const readingPosition = await page.evaluate(() => window.scrollY);
    await press(group, 'ArrowDown');
    await focus(page, 'header nav .dropdown-menu a');
    await page.keyboard.press('Escape');
    await focus(page, group);
    assert.equal(await page.evaluate(() => window.scrollY), readingPosition, 'Menu focus moved the article');
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await page.waitForFunction(() => document.querySelector('.reading-progress span')?.style.transform === 'scaleX(1)');
    await page.setViewportSize(viewport(320));
    await go('guide/preview/');
    await hidden('.reading-progress');
    await tryout(page);
    for (const width of [320, 640, 1152, 1440]) {
      await page.setViewportSize(viewport(width));
      for (const path of [
        '',
        '2/',
        '3/',
        'archive/',
        'posts/by-the-sea/',
        'posts/markdown/',
        'guide/reference/',
        'guide/preview/',
        'guide/customization/',
        'gallery/',
        'friends/',
        'booknav/',
      ])
        await go(path);
    }
    assert.deepEqual([...failed], []);
  } finally {
    await context.close();
  }
}

for (const [engine, type] of Object.entries(engines)) {
  const channel = engine === 'chromium' ? process.env.AWAI_CHROMIUM_CHANNEL : undefined;
  const browser = await type.launch({ channel });
  try {
    for (const enabled of [true, false]) await probe(browser, enabled);
    console.log(engine, browser.version(), '通过');
  } finally {
    await browser.close();
  }
}
