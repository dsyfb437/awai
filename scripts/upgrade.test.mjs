import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { plan, runUpgrade, selectRelease } from './upgrade.mjs';

const from = 'v0.1.0-beta.9';
const next = 'v0.1.0-beta.10';
const pkg = (tag) => JSON.stringify({ name: 'awai', version: tag.substring(1) });
const files = (rows) => new Map(Object.entries(rows).map(([file, value]) => [file, Buffer.from(value)]));

function fixture(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'awai-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const root = path.join(dir, '我的 blog'),
    stateBase = path.join(dir, 'state');
  function put(file, data) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), data);
  }
  const read = (file) => readFileSync(path.join(root, file), 'utf8');
  const old = {
    'astro.config.ts': 'ok',
    'src/a.ts': 'a\nb',
    'src/b.ts': 'b',
    'src/keep.ts': 'keep',
    'package.json': pkg(from),
  };
  for (const [file, data] of Object.entries(old)) put(file, data);
  const base = files(old),
    upstream = files({ ...old, 'src/a.ts': 'A', 'src/c.ts': 'C', 'package.json': pkg(next) });
  upstream.delete('src/b.ts');
  const reader = () => ({ next, base, upstream });
  const run = (action, opts = {}) => runUpgrade({ root, action, reader, log: () => {}, stateBase, ...opts });
  return { root, base, upstream, put, read, run, stateBase };
}

test('a custom package name and homepage survive a manifest and lock update', (t) => {
  const { base, upstream, put, read, run } = fixture(t);
  const lock = (name, tag) =>
    JSON.stringify({ name, version: tag.slice(1), packages: { '': { name, version: tag.slice(1) } } });
  base.set('package-lock.json', Buffer.from(lock('awai', from)));
  upstream.set('package-lock.json', Buffer.from(lock('awai', next)));
  const original = JSON.stringify({ name: 'notebook', version: from.slice(1), homepage: 'https://example.org/' });
  put('package.json', original);
  put('package-lock.json', lock('notebook', from));
  run('apply');
  assert.deepEqual(JSON.parse(read('package.json')), {
    name: 'notebook',
    version: next.slice(1),
    homepage: 'https://example.org/',
  });
  assert.deepEqual(JSON.parse(read('package-lock.json')), JSON.parse(lock('notebook', next)));
  run('rollback');
  assert.equal(read('package.json'), original);
  assert.equal(read('package-lock.json'), lock('notebook', from));
});

test('a locally added dependency is a conflict, even in a renamed project', (t) => {
  const { run, put, read } = fixture(t);
  const custom = JSON.stringify({ name: 'notebook', version: from.slice(1), dependencies: { private: '1.0.0' } });
  put('package.json', custom);
  assert.throws(() => run('apply'), /package.json/);
  assert.equal(read('package.json'), custom);
  assert.equal(read('src/a.ts'), 'a\nb');
});

test('no-op upgrades do not consume a previous backup', (t) => {
  const { run, read, upstream } = fixture(t);
  run('apply');
  run('apply', {
    reader: () => ({ base: upstream, upstream, next }),
    hooks: { verify: () => assert.fail('unnecessary build') },
  });
  run('rollback');
  assert.equal(read('package.json'), pkg(from));
});

test('tags use numeric beta order, and stable sites stay on stable by default', () => {
  const tags = new Set([next, from, 'v0.1.0-beta.2', 'nightly']);
  assert.equal(selectRelease(tags, from), next);
  tags.add('v0.1.0');
  assert.equal(selectRelease(tags, from), 'v0.1.0');
  tags.add('v0.2.0-beta.1');
  assert.equal(selectRelease(tags, 'v0.1.0'), 'v0.1.0');
  assert.equal(selectRelease(tags, 'v0.1.0', '0.2.0-beta.1'), 'v0.2.0-beta.1');
  assert.throws(() => selectRelease(tags, next, from), /降级/);
  assert.throws(() => selectRelease(tags, next, 'main'));
  assert.throws(() => selectRelease(tags, 'v1.0.0'));
});

test('candidates follow betas, stable releases follow candidates and explicit pins are respected', () => {
  const beta = 'v1.0.0-beta.18';
  const rc = 'v1.0.0-rc.1';
  const tags = new Set([from, beta, rc, 'v1.0.0-rc.01', 'v1.0.0-rc', 'v1.0.0-pre.5']);
  assert.equal(selectRelease(tags, from), rc);
  assert.equal(selectRelease(tags, beta, '1.0.0-rc.1'), rc);
  assert.throws(() => selectRelease(tags, rc, beta), /降级/);
  assert.throws(() => selectRelease(tags, rc, '1.0.0-rc.01'), /无法识别/);
  tags.add('v1.0.0-rc.10').add('v1.0.0-rc.2').add('v1.1.0-beta.1');
  assert.equal(selectRelease(tags, rc), 'v1.0.0-rc.10');
  assert.equal(selectRelease(tags, beta, 'v1.0.0-rc.2'), 'v1.0.0-rc.2');
  tags.add('v1.0.0');
  assert.equal(selectRelease(tags, rc), 'v1.0.0');
  tags.add('v1.1.0-rc.1');
  assert.equal(selectRelease(tags, 'v1.0.0'), 'v1.0.0');
  assert.equal(selectRelease(tags, 'v1.0.0', '1.1.0-rc.1'), 'v1.1.0-rc.1');
});

test('check is read-only, preserves personal files, and rollback restores exact CRLF bytes offline', (t) => {
  const { root, stateBase, base, upstream, run, put, read } = fixture(t);
  const personal = [
    'site/config.yaml',
    'src/content/posts/hello.md',
    'src/content/dynamic/x.md',
    'public/p.png',
    '.env',
    '.github/workflows/pages.yml',
    'README.md',
    'docs/guide.md',
  ];
  for (const file of personal) {
    put(file, 'mine');
    base.set(file, Buffer.from('old'));
    upstream.set(file, Buffer.from('example'));
  }
  put('src/a.ts', 'a\r\nb');
  put('src/keep.ts', 'local');
  put('src/extra.ts', 'local');
  const report = run('check');
  assert.deepEqual(report.settings, ['site/config.yaml']);
  assert.deepEqual(report.overrides, ['src/keep.ts']);
  assert.equal(report.changes.length, 4);
  assert.equal(read('package.json'), pkg(from));
  assert.ok(!existsSync(stateBase));
  run('apply');
  assert.equal(read('src/a.ts'), 'A');
  assert.equal(read('src/c.ts'), 'C');
  assert.ok(!existsSync(path.join(root, 'src/b.ts')));
  assert.equal(read('package.json'), pkg(next));
  for (const file of personal) assert.equal(read(file), 'mine');
  put('src/content/posts/hello.md', 'new draft');
  run('rollback', { reader: () => assert.fail('rollback went online') });
  assert.equal(read('src/content/posts/hello.md'), 'new draft');
  assert.equal(read('src/a.ts'), 'a\r\nb');
  assert.equal(read('src/b.ts'), 'b');
  assert.ok(!existsSync(path.join(root, 'src/c.ts')));
  assert.equal(read('package.json'), pkg(from));
  assert.equal(read('src/keep.ts'), 'local');
  assert.equal(read('src/extra.ts'), 'local');
  assert.throws(() => run('rollback'));
});

test('upstream deletion, a locally missing file and a new name collision block the entire change', (t) => {
  const { root, run, put, read } = fixture(t);
  put('src/b.ts', 'keep');
  put('src/c.ts', 'local');
  rmSync(path.join(root, 'src/a.ts'));
  assert.throws(() => run('apply'), /src\/a.ts.*src\/b.ts.*src\/c.ts/s);
  assert.equal(read('package.json'), pkg(from));
  assert.equal(read('src/b.ts'), 'keep');
  assert.equal(read('src/c.ts'), 'local');
});

test('a file already merged before the update is never overwritten or rolled back', (t) => {
  const { run, put, read } = fixture(t);
  put('src/a.ts', 'A');
  run('apply');
  run('rollback');
  assert.equal(read('src/a.ts'), 'A');
});

test('an interrupted write cannot silently clobber a simultaneous edit', (t) => {
  const { run, put, read } = fixture(t);
  assert.throws(() => run('apply', { hooks: { before: () => put('src/b.ts', 'editor') } }), /未完成/);
  assert.equal(read('src/b.ts'), 'editor');
  assert.throws(() => run('apply'), /中断/);
  assert.throws(() => run('rollback'), /修改/);
  put('src/b.ts', 'b');
  run('rollback');
  assert.equal(read('package.json'), pkg(from));
  assert.equal(read('src/a.ts'), 'a\nb');
});

test('failed validation undoes all writes, releases the lock and restores dependencies', (t) => {
  const { root, read, run } = fixture(t);
  const calls = [];
  const hooks = {
    before() {
      assert.throws(() => run('apply'), /正在运行/);
      calls.push('before');
    },
    verify() {
      assert.equal(read('package.json'), pkg(next));
      throw new Error('invalid build');
    },
    restore() {
      assert.equal(read('package.json'), pkg(from));
      calls.push('restore');
    },
    finish() {
      calls.push('finish');
    },
  };
  assert.throws(() => run('apply', { hooks }), /invalid build/);
  assert.ok(!existsSync(path.join(root, 'src/c.ts')));
  assert.equal(read('src/b.ts'), 'b');
  assert.deepEqual(calls, ['before', 'restore', 'finish']);
  run('apply');
  assert.throws(
    () =>
      run('rollback', {
        hooks: {
          verify() {
            throw new Error('invalid rollback');
          },
        },
      }),
    /invalid rollback/
  );
  assert.equal(read('package.json'), pkg(next));
  run('rollback');
  assert.equal(read('package.json'), pkg(from));
});

test('rollback refuses to overwrite a post-upgrade edit, even on a new file', (t) => {
  const { run, put, read } = fixture(t);
  run('apply');
  put('src/c.ts', 'later');
  assert.throws(() => run('rollback'), /src\/c.ts/);
  assert.equal(read('src/c.ts'), 'later');
  assert.equal(read('src/a.ts'), 'A');
  assert.equal(read('package.json'), pkg(next));
});

test('unsafe paths, case collisions and directory links cannot escape the site', (t) => {
  const { root } = fixture(t);
  for (const name of [
    'src/../.env',
    'src/.git/config',
    'src//bad',
    'src/NUL.txt',
    'src/..\\secret',
    'src/.env.local',
    'src/bad\npath',
    'src/test:stream',
  ]) {
    assert.throws(() => plan(root, new Map(), files({ [name]: 'bad' })));
  }
  assert.throws(() => plan(root, files({ 'src/a.ts': 'a' }), files({ 'src/A.ts': 'new' })));
  symlinkSync(path.dirname(root), path.join(root, 'src/link'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => plan(root, new Map(), files({ 'src/link/file': 'bad' })), /链接/);
});

test('an external profile may update bundled defaults but always protects content and public files', (t) => {
  const { root } = fixture(t);
  const target = files({ 'site/config.yaml': 'ok', 'public/logo.svg': 'x', 'src/content/posts/test.md': 'x' });
  assert.deepEqual(
    plan(root, new Map(), target, true).changes.map((c) => c.file),
    ['site/config.yaml']
  );
});
