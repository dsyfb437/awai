// Run against the local bilingual demo, with the same opt-in configuration as Pages.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const base = new URL(process.argv[2] || 'http://127.0.0.1:4321/');
if (base.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) {
  throw new Error('请提供本地演示站网址。');
}
if (!base.pathname.endsWith('/')) base.pathname += '/';
const { chromium, firefox, webkit } = createRequire(new URL('../.astro/browser/package.json', import.meta.url))(
  'playwright-core'
);
const panel = '#aw-widget-panel';
const open = '[data-widget-button]';
const size = (width) => ({ width, height: width === 640 ? 380 : 828 });

async function testPlayer(browser) {
  const context = await browser.newContext({ viewport: size(1360), locale: 'zh-CN', serviceWorkers: 'block' });
  const errors = [];
  const media = [];
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  page.on('request', (request) => {
    if (/\.(mp3|lrc)($|\?)/.test(request.url())) media.push(request.url());
  });
  await page.route('**/*', (r) => (new URL(r.request().url()).origin === base.origin ? r.continue() : r.abort()));
  // Observe real media without replacing the browser's decoder or simulating play().
  await page.addInitScript(() => {
    const Original = window.Audio;
    window.decks = [];
    window.Audio = function (...args) {
      const audio = new Original(...args);
      window.decks.push(audio);
      return audio;
    };
  });
  const checkHeader = () =>
    page.evaluate(() => {
      const tools = document.querySelector('.nav-tools').getBoundingClientRect();
      const links = document.querySelectorAll('.navigation > ul > li > :first-child');
      return [...links].every((el) => el.getBoundingClientRect().right <= tools.left);
    });
  const wait = () => page.waitForFunction(() => window.decks.length === 1);
  const playing = () => page.waitForFunction(() => !window.decks[0].paused && window.decks[0].currentTime > 0.06);
  const click = (selector) => page.locator(selector).first().click();
  const visible = (selector) => page.locator(selector).first().waitFor({ state: 'visible' });
  const hidden = (selector) => page.locator(selector).first().waitFor({ state: 'hidden' });
  const seek = async (value) => page.locator('[data-seek]').fill(String(value));
  try {
    await page.goto(base.href);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.equal(await page.locator('[data-enable-music]').count(), 0);
    assert.equal(await page.locator('[data-stage] img, [data-stage] canvas').count(), 0);
    assert.ok(await checkHeader(), 'the menu must leave space for the tools');
    assert.equal(await page.evaluate(() => window.decks.length), 0);
    await click(open);
    await wait();
    await visible(panel);
    assert.deepEqual(media, []);
    assert.equal(await page.textContent('[data-total]'), '0:27');
    await click('[data-queue-toggle]');
    await visible('#aw-queue');
    await click('[data-options]');
    await hidden('#aw-queue');
    await page.locator('[data-volume]').fill('0.2');
    await click('[data-mute]');
    assert.ok(await page.evaluate(() => window.decks[0].muted));
    await click('[data-mute]');
    assert.equal(await page.evaluate(() => window.decks[0].muted), false);
    await click('[data-enable-companion]');
    await visible('.aw-buddy img');
    await click('[data-greet]');
    await visible('.aw-speech');
    await hidden(panel);
    await click(open);
    await click('[data-play]');
    await playing();
    await visible(open + '[data-playing]');
    await click('[data-next]');
    await page.waitForFunction(() => document.querySelector('[data-lyric]').textContent.includes('星期天'));
    await playing();
    await seek(9);
    await page.waitForFunction(() => document.querySelector('[data-lyric]').textContent.includes('窗户'));
    await click('[data-play]');
    await page.waitForFunction(() => window.decks[0].paused);
    await click('[data-prev]');
    await playing();
    await hidden('[data-lyric]');
    await click('[data-queue-toggle]');
    await click('[data-queue-index="1"]');
    await visible('[data-queue-index="1"][aria-current=true]');
    await playing();
    await seek(5);
    await page.keyboard.press('Escape');
    await hidden(panel);
    assert.ok(await page.locator(open).evaluate((el) => el === document.activeElement));
    await page.evaluate(() => {
      window.firstDeck = window.decks[0];
    });
    await click('.entry-title[href*="by-the-sea"]');
    await page.waitForURL('**/posts/by-the-sea/');
    await visible('.post-prose');
    await visible(open + '[data-playing]');
    assert.ok(
      await page.evaluate(
        () =>
          window.decks.length === 1 &&
          window.firstDeck === window.decks[0] &&
          !window.firstDeck.paused &&
          window.firstDeck.currentTime >= 5
      )
    );
    await visible('.aw-buddy img');
    await click(open);
    await click('[data-repeat=all]');
    await click('[data-repeat=one]');
    await visible('[data-repeat=off]');
    await page.evaluate(() => {
      window.decks[0].currentTime = window.decks[0].duration - 0.2;
    });
    await page.waitForFunction(() => window.decks[0].ended);
    await visible(open + ':not([data-playing])');
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    for (const width of [1024, 768, 640, 390, 320]) {
      await page.setViewportSize(size(width));
      if (width < 768) await hidden('.aw-buddy');
      const layout = await page.locator(panel).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return [
          r.left >= 0,
          r.right <= innerWidth,
          r.bottom <= innerHeight,
          el.scrollWidth <= el.clientWidth + 1,
          document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
        ];
      });
      assert.ok(layout.every(Boolean), width + 'px: ' + layout);
    }
    await page.setViewportSize(size(1360));
    await visible('.aw-buddy');
    await page.locator('.aw-buddy').hover();
    await click('[data-dismiss]');
    await hidden('.aw-buddy');
    const requests = media.length;
    await page.goto(new URL('en/', base).href);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.ok(await checkHeader(), 'the English menu must leave space for the tools');
    await click(open);
    await wait();
    await visible('[data-repeat=off]');
    assert.equal(await page.textContent('[data-title]'), 'Coastal Local');
    assert.equal(await page.getAttribute('[data-play]', 'aria-label'), 'Play');
    await hidden('.aw-buddy');
    assert.equal(media.length, requests);
    await click('[data-next]');
    await page.waitForFunction(() => document.querySelector('[data-lyric]').textContent.includes('Sundays'));
    await playing();

    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Storage blocked', 'SecurityError');
        },
      });
    });
    await page.goto(base.href);
    const dark = () => page.evaluate(() => document.documentElement.classList.contains('dark'));
    const initial = await dark();
    await click('aw-theme-toggle button');
    assert.equal(await dark(), !initial);
    await click(open);
    await wait();
    await visible(panel);
    await page.keyboard.press('Escape');
    await click('.entry-title[href*="by-the-sea"]');
    await page.waitForURL('**/posts/by-the-sea/');
    await visible('.post-prose');
    assert.equal(await dark(), !initial);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await engine.launch({ channel: name === 'chromium' ? process.env.AWAI_CHROMIUM_CHANNEL : undefined });
  try {
    await testPlayer(browser);
    console.log(name, browser.version(), '播放器、导航续播、看板娘通过');
  } finally {
    await browser.close();
  }
}
