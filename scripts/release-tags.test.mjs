// Exercise the real tag reader without contacting GitHub or touching the checkout.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runUpgrade } from './upgrade.mjs';

test('a blog can follow annotated beta, RC and stable tags and roll back without network access', (t) => {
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
  git('init', '--quiet');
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
  const run = (action) => runUpgrade({ root, action, temp: dir, stateBase: join(dir, 'state'), log: () => {} });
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
