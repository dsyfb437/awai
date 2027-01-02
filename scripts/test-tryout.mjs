import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { load } from 'js-yaml';
import { strFromU8, unzipSync } from 'fflate';

// Exercise the actual picker, Worker, file drop and exported preset. No fixture is served.
export async function tryout(page) {
  const root = page.locator('aw-tryout');
  const canvas = root.locator('[data-canvas]');
  const option = (value) =>
    root.locator('[data-sheet=look] input[value="' + value + '"]').evaluate((input) => input.click());
  const enter = () => root.locator('[data-post="0"]').click();
  const fit = async () => {
    for (const box of [root.locator('dialog'), canvas, root.locator('.try-options')]) {
      assert.ok(await box.evaluate((e) => e.scrollWidth <= e.clientWidth + 1), await box.getAttribute('class'));
    }
  };
  // The trial stays opt-in for template users. Present a configured public post
  // only to this browser, without shipping an example endpoint in the template.
  const preview = page.url().split('#')[0];
  const dialog = root.locator('dialog');
  const feedback = root.locator('[data-zip-feedback]');
  const downloadBlog = async () => {
    assert.equal(await feedback.isVisible(), false);
    const ready = page.waitForEvent('download', { timeout: 20000 });
    await root.locator('[data-zip]').click();
    const bundle = await ready;
    assert.equal(bundle.suggestedFilename(), 'awai-blog.zip');
    if (await feedback.count()) {
      await feedback.locator('a').waitFor();
      assert.equal(
        await feedback.locator('a').getAttribute('href'),
        new URL('../../guestbook/#post-comments', preview).pathname + '#post-comments'
      );
    }
    const files = unzipSync(await readFile(await bundle.path()));
    const settings = load(strFromU8(files['awai/site/config.yaml']));
    assert.equal(settings.site.preset, 'minimal');
    return { files, settings };
  };
  await root.locator('dialog[data-source="starter"] [data-post="0"]').waitFor();
  assert.equal(await canvas.locator('li').count(), 3);
  assert.equal(await root.locator('input[data-include]').count(), 0);
  const picker = root.locator('.try-import');
  await picker.waitFor();
  assert.equal(await root.locator('[data-sheet=site]').isVisible(), true);
  assert.equal(await root.locator('[name=height]:checked').inputValue(), 'none');
  await fit();
  if (process.env.AWAI_TEST_STARTER === '1') {
    await root.locator('[data-review]').click();
    const { files } = await downloadBlog();
    assert.match(strFromU8(files['awai/START.md']), /npm run new-post -- hello .*\nnpm run dev:drafts/);
    // The template keeps its example sources, but the wizard must not import
    // any of them as visitor posts, even when the sample opens automatically.
    assert.ok(!Object.keys(files).some((k) => /^awai\/src\/content\/posts\/(?!examples\/).+\.mdx?$/.test(k)));
    await root.locator('[data-review]').click();
  }
  await root.locator('[data-panel=look]').click();
  await root.locator('[data-preset="1"]').click();
  if (await feedback.count()) assert.equal(await feedback.evaluate((el) => el.hidden), true);
  await root.locator('[data-adjust]').click();
  const picked = page.waitForEvent('filechooser');
  await picker.click();
  await (await picked).setFiles({ name: 'note.md', mimeType: 'text/markdown', buffer: Buffer.from('# My note') });
  await root.locator('dialog[data-source="files"] [data-post="0"]').waitFor();
  assert.equal(await canvas.locator('li').count(), 1);
  assert.match(await canvas.innerText(), /My note/);
  assert.equal(await root.locator('[data-preset="1"]').getAttribute('aria-pressed'), 'true');
  await fit();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.goto(preview + '#start');
  await root.locator('.try-intro').waitFor();
  assert.equal(await dialog.isVisible(), false);
  const sample = '/test-public-article.json';
  await page.route('**' + sample, (route) =>
    route.fulfill({ json: { markdown: '---\ntitle: From the blog\npublished: 2026-12-18\n---\n\nA short post.' } })
  );
  await root.evaluate((element, path) => (element.dataset.article = path), sample);
  await page.goto(preview + '#try-article');
  await canvas.locator('h1').waitFor();
  assert.equal(await canvas.locator('h1').textContent(), 'From the blog');
  assert.equal(await root.locator('dialog').getAttribute('data-source'), 'article');
  assert.equal(await root.locator('input[data-include]').count(), 0);
  await page.keyboard.press('Escape');
  await root.locator('dialog').waitFor({ state: 'hidden' });
  await page.unroute('**' + sample);
  await page.goto(preview + '?post=last-train#try-sample');
  await canvas.locator('h1').waitFor();
  assert.match(await canvas.locator('h1').innerText(), /末班车|The last train/);
  assert.equal(await root.locator('input[data-include]').count(), 0);
  await option('grid');
  assert.equal(await canvas.locator('[data-mode="grid"] li').count(), 3);
  await page.goto(preview + '?post=unknown#try-sample');
  await canvas.locator('[data-post="0"]').waitFor();
  assert.equal(await canvas.locator('li').count(), 3);
  await page.goto(preview + '#try-sample');
  await canvas.locator('[data-post="0"]').waitFor();
  // Reopen in the same turn, before the native close event has fired.
  await root.evaluate((element) => {
    element.querySelector('dialog').close();
    element.querySelector('[data-examples]').click();
  });
  await root.locator('dialog[open] [data-post="0"]').waitFor();
  await enter();
  await canvas.locator('h1').waitFor();
  await option('serif');
  assert.equal(await canvas.locator('h1').count(), 1);
  await option('grid');
  assert.equal(await canvas.locator('[data-mode="grid"] li').count(), 3);
  await page.keyboard.press('Escape');
  await root.locator('dialog').waitFor({ state: 'hidden' });
  // The bare URL opens the wizard automatically. The button is on the instructions page.
  await page.goto(preview + '#start');
  await dialog.waitFor({ state: 'hidden' });
  await root.locator('[data-examples]').click();
  await canvas.locator('[data-post="0"]').waitFor();
  assert.equal(await canvas.locator('li').count(), 3);
  await fit();
  assert.ok((await root.locator('[data-night] svg:visible').count()) === 1);
  assert.ok(
    await root
      .locator('[data-export]')
      .evaluate(
        (e) => parseFloat(getComputedStyle(e).fontSize) > 0 || !!e.querySelector('svg')?.getClientRects().length
      )
  );
  await root.locator('[data-adjust]').click();
  await root.locator('[data-panel=look]').click();
  await fit();
  await option('none');
  assert.equal(await canvas.locator('.cover:visible').count(), 0);
  await root.locator('[data-reset]').click();
  await root.locator('[data-adjust]').click();
  await enter();
  await canvas.locator('h1').waitFor();
  await root.locator('[data-back]').click();
  await page.keyboard.press('Escape');
  await root.locator('dialog').waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 1280, height: 830 });
  const attempts = [];
  const watch = (request) => {
    const target = new URL(request.url());
    if (!['GET', 'HEAD'].includes(request.method()) || /PRIVATE_DEMO|reader-test\.invalid/i.test(target.href))
      attempts.push(request.url());
  };
  page.on('request', watch);
  const text = (name, source) => ({ name, mimeType: 'text/markdown', buffer: Buffer.from(source) });
  const choose = async (selector, files) => {
    const picked = page.waitForEvent('filechooser');
    await root.locator(selector).click();
    await (await picked).setFiles(files);
  };
  await choose('.try-intro [data-pick]', [
    text('second.md', '# Second\n\n没有摘要，只有正文。'),
    text(
      'PRIVATE_DEMO.md',
      [
        '---',
        'title: PRIVATE_DEMO',
        'category: 记录',
        'published: 2026-02-05',
        'image: ./img/cover.png',
        'draft: true',
        '---',
        '第一段 **粗体**。',
        '',
        '## 小标题',
        '',
        '> [!TIP]',
        '> 这是一段提示。',
        '',
        '行内 $x^2$。保留代码里的美元符号。' + ' `$a$`',
        '',
        '$$',
        '\\frac{1}{2}',
        '$$',
        '',
        '$\\href{https://reader-test.invalid}{no}$',
        '',
        '- 列表一',
        '- 列表二',
        '',
        '![本地图](cover.png)',
        '',
        '![外部图](https://reader-test.invalid/banner.png)',
        '',
        '<img src="/PRIVATE_DEMO.png">',
        '',
        '[外链](https://reader-test.invalid/link)',
        '',
        '| A | B |',
        '|---|---|',
        '| 1 | 2 |',
        '',
        '```ts',
        'let count = 11;',
        '// ' + 'x'.repeat(500),
        '```',
      ].join('\n')
    ),
    text('broken.md', '---\ntitle: [\n---\n'),
  ]);
  await canvas.getByText('PRIVATE_DEMO', { exact: true }).waitFor();
  assert.match(await root.locator('[data-info]').innerText(), /broken\.md/);
  assert.match(await canvas.innerText(), /没有摘要，只有正文/);
  assert.match(await canvas.innerText(), /草稿/);
  assert.equal(await canvas.locator('.entry').count(), 2);
  await choose('.try-files [data-pick]', [
    {
      name: 'cover.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        await page.evaluate(() => document.createElement('canvas').toDataURL().split(',')[1]),
        'base64'
      ),
    },
  ]);
  await canvas.locator('img[src^="blob:"]').waitFor();
  await canvas.locator('img[src]').evaluate((img) => img.decode());
  await option('left');
  const x = await canvas
    .locator('.has-cover')
    .evaluate((e) => [
      e.querySelector('.cover').getBoundingClientRect().left,
      e.querySelector('h2').getBoundingClientRect().left,
    ]);
  assert.ok(x[0] < x[1]);
  await option('grid');
  await option('serif');
  await option('violet');
  await root.locator('input[name="icons"]').check();
  assert.equal(await canvas.locator('.try-nav svg:visible').count(), 2);
  await enter();
  await canvas.locator('table').waitFor();
  assert.equal(await canvas.locator('img[src]').count(), 1);
  assert.equal(await canvas.locator('h1').innerText(), 'PRIVATE_DEMO');
  assert.equal(await canvas.locator('strong').innerText(), '粗体');
  assert.match(await canvas.locator('pre').innerText(), /count = 11/);
  await canvas.locator('.trial-math .katex-display').waitFor();
  assert.equal(await canvas.locator('span.trial-math .katex annotation').first().textContent(), 'x^2');
  assert.equal(await canvas.locator('.trial-callout.tip .trial-callout-title').innerText(), '提示');
  assert.match(await canvas.locator('.trial-callout.tip').innerText(), /这是一段提示/);
  assert.equal(await canvas.locator('.trial-syntax .tok-keyword').first().textContent(), 'let');
  assert.equal(await canvas.locator('.trial-math a, .trial-math img').count(), 0);
  assert.equal(await canvas.locator('p code').first().textContent(), '$a$');
  assert.match(await canvas.locator('.trial-missing').innerText(), /外部图/);
  assert.equal(await canvas.locator('a[href],script,iframe').count(), 0);
  await fit();
  const download = page.waitForEvent('download');
  await root.locator('[data-export]').click();
  const file = await download;
  assert.equal(file.suggestedFilename(), 'awai-style.yaml');
  const yaml = await readFile(await file.path(), 'utf-8');
  assert.doesNotMatch(yaml, /PRIVATE_DEMO|cover\.png|draft|记录|title/);
  assert.deepEqual(load(yaml), {
    ui: { accent: 'violet', navIcons: true, fonts: { body: 'serif', heading: 'inherit' } },
    apps: { blog: { list: { layout: 'grid', mobileLayout: 'inherit', showCovers: true, coverPosition: 'left' } } },
  });
  await root.locator('[data-archive]').click();
  await enter();
  await root.getByText('← 归档').click();
  await root.locator('[data-close]').click();
  await canvas.locator('[data-post]').first().waitFor({ state: 'detached' });
  assert.ok(!(await root.textContent()).includes('PRIVATE_DEMO'));
  assert.ok(
    !(await page.evaluate(() =>
      [JSON.stringify(localStorage), JSON.stringify(sessionStorage), location.href].some((v) =>
        v.includes('PRIVATE_DEMO')
      )
    ))
  );
  const drop = async (content) =>
    root.evaluate((el, source) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File([source], '投稿.md'));
      el.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true }));
    }, content);
  await drop('# 拖入的文章\n\n是这一篇。');
  await canvas.getByText('拖入的文章').waitFor();
  await root.locator('[data-preset="2"]').click();
  assert.equal(await root.locator('[name=blurb]').inputValue(), 'compact');
  await root.locator('[data-preset="1"]').click();
  assert.equal(await root.locator('[name=blurb]').inputValue(), 'none');
  await option('custom');
  await root.locator('[data-hex]').fill('#39c5bb');
  await root.locator('[data-panel=site]').click();
  await root.locator('[name=name]').fill('PRIVATE_DEMO');
  await root.locator('[name=author]').fill('作者 #1');
  await root.locator('[name=blurb]').selectOption('shoreline');
  await canvas.locator('[data-shore]').waitFor();
  await root.locator('[name=height][value=half]').check();
  await canvas.locator('aw-sky[data-scene=sea]').waitFor();
  assert.equal(await canvas.locator('[data-blurb]').isVisible(), false);
  const ratio = () => canvas.evaluate((c) => c.querySelector('[data-profile]').clientHeight / c.clientHeight);
  assert.ok((await ratio()) < 0.85);
  await root.locator('[name=background]').selectOption('sky');
  await canvas.locator('.utility').waitFor();
  await root.locator('[name=height][value=full]').check();
  assert.ok(Math.abs((await ratio()) - 1) < 0.02);
  await root.locator('[name=background]').selectOption('plain');
  assert.equal(await canvas.locator('aw-sky').count(), 0);
  const scene = root.locator('[name=background]');
  const image = canvas.locator('[data-profile-picture] img');
  const slot = (mode) => root.locator('[data-picture=' + mode + ']');
  const pickImage = async (mode) => {
    await choose('[data-picture=' + mode + '] [data-pick-picture]', [
      {
        name: 'PRIVATE_DEMO.png',
        mimeType: 'image/png',
        buffer: Buffer.from(
          await page.evaluate(() => document.createElement('canvas').toDataURL().split(',')[1]),
          'base64'
        ),
      },
    ]);
    await slot(mode).locator('img').waitFor();
    return slot(mode).locator('img').getAttribute('src');
  };
  await scene.selectOption('image');
  await root.locator('[data-review]').click();
  await root.locator('[data-picture-error]').waitFor();
  const day = await pickImage('day');
  await image.evaluate((img) => img.decode());
  assert.equal(await image.getAttribute('src'), day);
  await root.locator('[data-night]').click();
  assert.equal(await image.getAttribute('src'), day);
  const dark = await pickImage('night');
  assert.notEqual(dark, day);
  assert.equal(await image.getAttribute('src'), dark);
  if (process.env.AWAI_TEST_STARTER === '1') {
    await root.locator('[data-review]').click();
    const { files } = await downloadBlog();
    const meta = load(strFromU8(files['awai/site/home.md']).split('---')[1]);
    for (const src of [meta.background, meta.backgroundDark]) assert.ok(files['awai/public' + src]?.length);
    await root.locator('[data-review]').click();
  }
  await slot('night').locator('[data-remove-picture]').click();
  assert.equal(await image.getAttribute('src'), day);
  await scene.selectOption('sea');
  assert.equal(await image.getAttribute('src'), null);
  await root.locator('[data-panel=pages]').click();
  await root.locator('[name=section][value=friends]').check();
  await root.locator('button[data-width=phone]').click();
  await root.locator('[data-night]').click();
  assert.equal(await canvas.getAttribute('data-width'), 'phone');
  await fit();
  await root.locator('[data-review]').click();
  await root.locator('[name=address]').fill('https://example.org/notes/');
  const checkbox = root.locator('input[data-include]');
  assert.equal(await checkbox.isChecked(), false);
  await checkbox.check();
  assert.match(await root.locator('[data-scope]').innerText(), /草稿 1 篇/);
  if (process.env.AWAI_TEST_STARTER === '1') {
    const { files, settings } = await downloadBlog();
    assert.equal(settings.site.name, 'PRIVATE_DEMO');
    assert.equal(settings.site.base, '/notes/');
    assert.deepEqual(settings.site.sections, ['projects', 'about', 'friends']);
    assert.equal(settings.ui.accent, '#39c5bb');
    assert.equal(settings.ui.reading.width, 48);
    assert.equal(settings.apps.blog.list.showCovers, false);
    assert.equal(settings.apps.blog.list.showDescription, false);
    const header = load(strFromU8(files['awai/site/home.md']).split('---')[1]);
    assert.equal(header.title, '作者 #1');
    assert.equal(header.height, 'full');
    assert.match(strFromU8(files['awai/START.md']), /site\/home\.md/);
    assert.equal(header.background, 'sea');
    assert.ok(!Object.keys(files).some((key) => key.startsWith('awai/public/images/home')));
    assert.equal(header.illustration, undefined);
    const first = strFromU8(files['awai/src/content/posts/post/index.md']);
    assert.match(first, /draft: true/);
    assert.match(first, /是这一篇/);
    assert.ok(!Object.keys(files).some((k) => k.includes('PRIVATE_DEMO')));
  }
  await root.locator('[data-close]').click();
  await canvas.locator('[data-post]').first().waitFor({ state: 'detached' });
  await drop('a'.repeat(1048577));
  assert.match(await root.locator('[data-outside]').innerText(), /1 MB/);
  await drop('- item\n'.repeat(6000));
  await root
    .locator('[data-outside]')
    .filter({ hasText: /截取文章/ })
    .waitFor();
  assert.equal(await page.locator('aw-appearance input[name=layout]:checked').inputValue(), 'list');
  page.off('request', watch);
  assert.deepEqual(attempts, []);
}
