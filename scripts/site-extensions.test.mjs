import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { setImmediate as tick } from 'node:timers/promises';
import { install } from '../src/scripts/site-extensions.ts';
import { siteExtensions } from '../vendor/site-extensions.ts';

test('an unmodified profile ships no extension script, and ambiguous entries stop the build', (t) => {
  const profile = mkdtempSync(join(tmpdir(), 'awai-profile-'));
  t.after(() => rmSync(profile, { recursive: true, force: true }));
  const injections = [];
  const setup = () =>
    siteExtensions(profile).hooks['astro:config:setup']({
      injectScript: (scope, code) => injections.push({ scope, code }),
    });
  setup();
  assert.equal(injections.length, 0);
  const dir = join(profile, 'extensions');
  mkdirSync(dir);
  writeFileSync(join(dir, 'style.css'), '');
  setup();
  assert.equal(injections.length, 0);
  writeFileSync(join(dir, 'post.ts'), '');
  setup();
  assert.equal(injections[0].scope, 'page');
  assert.match(injections[0].code, /import\("~site\/extensions\/post\.ts"\)/);
  assert.doesNotMatch(injections[0].code, /client/);
  writeFileSync(join(dir, 'post.js'), '');
  assert.throws(setup, /post\.js.*post\.ts/);
});

function fixture(t) {
  const doc = new EventTarget();
  const body = new EventTarget();
  const article = { dataset: { postId: encodeURIComponent('笔记/一') }, querySelector: () => body };
  const load = (isPost = false) => {
    doc.querySelector = () => (isPost ? article : null);
    doc.dispatchEvent(new Event('astro:page-load'));
  };
  const leave = () => doc.dispatchEvent(new Event('astro:before-swap'));
  globalThis.document = doc;
  globalThis.location = new URL('https://example.org/notes/');
  t.after(() => {
    leave();
    delete globalThis.document;
    delete globalThis.location;
  });
  return { body, article, load, leave };
}

test('only article pages load post code, listeners and callbacks end at the next page', async (t) => {
  const { body, article, load, leave } = fixture(t);
  const events = [];
  const observed = [];
  install({
    client: async () => ({
      default: ({ url, signal }) => {
        observed.push([url.pathname, signal]);
        return () => events.push('unmount');
      },
    }),
    post: async () => {
      events.push('import');
      return {
        default: (context) => {
          assert.equal(context.article, article);
          assert.equal(context.body, body);
          body.addEventListener('example', () => events.push(context.id), { signal: context.signal });
        },
      };
    },
  });
  load();
  await tick();
  assert.deepEqual(events, []);
  assert.equal(observed[0][0], '/notes/');
  leave();
  assert.ok(observed[0][1].aborted);
  load(true);
  await tick();
  body.dispatchEvent(new Event('example'));
  leave();
  body.dispatchEvent(new Event('example'));
  assert.deepEqual(events, ['unmount', 'import', '笔记/一', 'unmount']);
});

test('leaving during an import skips setup, leaving during async setup still runs its cleanup', async (t) => {
  const { load, leave } = fixture(t);
  const loading = Promise.withResolvers();
  const working = Promise.withResolvers();
  const events = [];
  install({
    post: () => loading.promise,
    client: async () => ({
      default: async () => {
        events.push('start');
        await working.promise;
        return () => events.push('cleanup');
      },
    }),
  });
  load(true);
  await tick();
  leave();
  loading.resolve({ default: () => events.push('late') });
  working.resolve();
  await tick();
  assert.deepEqual(events, ['start', 'cleanup']);
});
