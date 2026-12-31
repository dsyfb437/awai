// Exercise the real tag reader without contacting GitHub or touching the checkout.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runUpgrade } from './upgrade.mjs';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'Awai tags '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, 'tags');
  const root = join(dir, 'blog');
  mkdirSync(repo);
  mkdirSync(root);
  const config = join(dir, 'gitconfig');
  writeFileSync(
    config,
    '[url "' + pathToFileURL(repo).href + '"]\n  insteadOf = https://github.com/dsyfb437/awai.git\n'
  );
  // node --test runs this file in its own process.
  Object.assign(process.env, { GIT_CONFIG_GLOBAL: config, GIT_CONFIG_COUNT: '0', GIT_ALLOW_PROTOCOL: 'file' });
  const git = (...args) =>
    execFileSync(
      'git',
      ['-c', 'user.name=Awai Test', '-c', 'user.email=awai@example.org', '-c', 'core.autocrlf=false', ...args],
      {
        cwd: repo,
        windowsHide: true,
      }
    );
  git('init', '--quiet', '--initial-branch=main');
  const run = (action, log = () => {}) => runUpgrade({ root, action, temp: dir, stateBase: join(dir, 'state'), log });
  return { git, repo, root, run };
}

test('a blog can follow annotated beta, RC and stable tags and roll back without network access', (t) => {
  const { git, repo, root, run } = fixture(t);
  function write(folder, version) {
    writeFileSync(join(folder, 'package.json'), JSON.stringify({ name: 'awai', version }));
    writeFileSync(join(folder, 'astro.config.ts'), '// ' + version + '\n');
  }
  function tag(version) {
    write(repo, version);
    git('add', 'package.json', 'astro.config.ts');
    git('commit', '--quiet', '-m', version);
    git('tag', '-a', 'v' + version, '-m', version);
  }
  const beta = '0.1.0-beta.16';
  const rc = '1.0.0-rc.1';
  const stable = '1.0.0';
  tag(beta);
  write(root, beta);
  const version = () => JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
  tag(rc);
  assert.equal(run('check').version, 'v' + rc);
  assert.equal(version(), beta);
  run('apply');
  assert.equal(version(), rc);
  tag(stable);
  run('apply');
  assert.equal(version(), stable);
  tag('1.1.0-rc.1');
  tag('1.1.0-beta.2');
  assert.equal(run('check').version, 'v' + stable);
  run('rollback');
  assert.equal(version(), rc);
  assert.equal(readFileSync(join(root, 'astro.config.ts'), 'utf8'), '// ' + rc + '\n');
});

test('template and wizard snapshots can upgrade, without installing unreleased files or replacing user edits', (t) => {
  const { git, repo, root, run } = fixture(t);
  const save = (dir, name, value) => writeFileSync(join(dir, name), value);
  const read = (name) => readFileSync(join(root, name), 'utf8');
  const commit = (message) => {
    git('add', '.');
    git('commit', '--quiet', '-m', message);
  };
  const pkg = (version, check = version, name = 'awai') => JSON.stringify({ name, version, scripts: { check } });
  mkdirSync(join(repo, 'src'));
  mkdirSync(join(root, 'src'));
  save(repo, 'package.json', pkg('1.0.0'));
  save(repo, 'astro.config.ts', 'release\n');
  commit('release');
  git('tag', '-a', 'v1.0.0', '-m', 'release');

  for (const dir of [repo, root]) {
    save(dir, 'package.json', pkg('1.0.0', 'wizard', dir === root ? 'my-blog' : 'awai'));
    save(dir, 'astro.config.ts', dir === root ? 'wizard\r\n' : 'wizard\n');
    save(dir, 'src/new.ts', 'wizard file\n');
  }
  commit('wizard');
  save(repo, 'astro.config.ts', 'unreleased\n');
  commit('later template');
  const messages = [];
  const current = run('apply', (line) => messages.push(line));
  assert.deepEqual(current.changes, []);
  assert.deepEqual(current.overrides, ['package.json'], messages.join('\n'));
  assert.equal(read('astro.config.ts'), 'wizard\r\n');

  save(repo, 'package.json', pkg('1.1.0'));
  save(repo, 'astro.config.ts', 'next release\n');
  save(repo, 'src/new.ts', 'new file updated\n');
  commit('next release');
  git('tag', '-a', 'v1.1.0', '-m', 'next release');
  save(repo, 'src/new.ts', 'not released yet\n');
  commit('after the target tag');
  save(root, 'src/new.ts', 'not released yet\n');
  assert.throws(() => run('apply'), /src\/new\.ts/);
  assert.equal(read('astro.config.ts'), 'wizard\r\n');
  save(root, 'src/new.ts', 'wizard file\n');
  save(root, 'package.json', pkg('1.0.0', 'my script'));
  assert.throws(() => run('apply'), /package\.json/);
  save(root, 'package.json', pkg('1.0.0', 'wizard', 'my-blog'));
  const report = run('check');
  assert.equal(report.changes.length, 3);
  assert.equal(read('src/new.ts'), 'wizard file\n');
  run('apply');
  assert.deepEqual(JSON.parse(read('package.json')), JSON.parse(pkg('1.1.0', '1.1.0', 'my-blog')));
  assert.equal(read('astro.config.ts'), 'next release\n');
  assert.equal(read('src/new.ts'), 'new file updated\n');
  run('rollback');
  assert.equal(read('astro.config.ts'), 'wizard\r\n');
  assert.equal(read('src/new.ts'), 'wizard file\n');
  assert.equal(read('package.json'), pkg('1.0.0', 'wizard', 'my-blog'));
});
