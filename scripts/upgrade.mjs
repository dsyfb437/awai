// Standalone so a checkout from before the updater existed can bootstrap it with just Node and Git.
import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const origin = 'https://github.com/dsyfb437/awai.git';
const hash = (data) => createHash('sha256').update(data).digest('hex');
const managed = new Set([
  'package.json',
  'package-lock.json',
  'astro.config.ts',
  'tsconfig.json',
  'eslint.config.js',
  '.prettierrc.mjs',
  '.prettierignore',
  'LICENSE.md',
]);
const versionPattern = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(beta|rc)\.(0|[1-9]\d*))?$/;

function version(tag) {
  const parts = versionPattern.exec(tag);
  if (!parts) throw new Error('无法识别 Awai 版本 ' + tag);
  // This script can be run from a source archive before npm ci.
  const [, major, minor, patch, channel, serial] = parts;
  const rank = channel === 'beta' ? 0 : channel === 'rc' ? 1 : 2;
  return [Number(major), Number(minor), Number(patch), rank, Number(serial ?? 0)];
}

function compare(a, b) {
  const left = version(a),
    right = version(b);
  for (let i = 0; i < left.length; i++) if (left[i] !== right[i]) return left[i] - right[i];
  return 0;
}

export function selectRelease(tags, current, target) {
  if (!tags.has(current)) throw new Error('没有找到对应的官方标签 ' + current + '，请检查 package.json 中的 version。');
  if (target) {
    const next = target.startsWith('v') ? target : 'v' + target;
    version(next);
    if (!tags.has(next)) throw new Error('尚未发布 ' + next);
    if (compare(next, current) < 0) throw new Error('升级不能降级，请使用 rollback 回退上一次更新。');
    return next;
  }
  const minimumRank = version(current)[3];
  return [...tags.keys()]
    .filter((t) => versionPattern.test(t) && version(t)[3] >= minimumRank)
    .reduce((a, b) => (compare(a, b) > 0 ? a : b), current);
}

function isManaged(file, bundledSite) {
  return (
    managed.has(file) ||
    (/^(?:scripts|vendor|licenses|src)\//.test(file) && !/^src\/content(?:\/|$)/i.test(file)) ||
    (bundledSite && file.startsWith('site/'))
  );
}

function validPath(file) {
  if (
    !file ||
    file
      .split('/')
      .some(
        (s) =>
          !s ||
          /[<>:"\\|?*]|[. ]$/.test(s) ||
          [...s].some((c) => c.charCodeAt(0) < 32) ||
          /^(?:\.git(?:$|~)|\.env(?:\.|$)|(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$))/i.test(s)
      )
  )
    throw new Error('无效的主题路径 ' + file);
}

// No checkout, branch changes, upstream remotes or shared history in the user's repository.
function gitReader(cwd, git) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
  for (const key of [
    'GIT_DIR',
    'GIT_WORK_TREE',
    'GIT_INDEX_FILE',
    'GIT_COMMON_DIR',
    'GIT_OBJECT_DIRECTORY',
    'GIT_ALTERNATE_OBJECT_DIRECTORIES',
  ])
    delete env[key];
  return (args, input) => {
    const result = spawnSync(git, args, {
      cwd,
      env,
      input,
      windowsHide: true,
      timeout: 120000,
      maxBuffer: 64 * 1024 * 1024,
    });
    if (result.error) throw result.error;
    if (result.status !== 0)
      throw new Error('Git 读取主题失败。' + (result.stderr?.toString().trim() || '请检查网络。'));
    return result.stdout;
  };
}

function tree(run, tag, bundledSite, ref = 'refs/tags/' + tag, subset) {
  const files = new Map(),
    names = new Set();
  const objects = [];
  for (const line of run(['ls-tree', '-r', '-z', ref]).toString().split('\0').filter(Boolean)) {
    const [meta, file] = line.split(/\t(.*)/s);
    if (subset && !subset.has(file) && file !== 'package.json' && file !== 'astro.config.ts') continue;
    if (!isManaged(file, bundledSite) && !file.startsWith('site/')) continue;
    validPath(file);
    const [mode, type, id] = meta.split(' ');
    if (type !== 'blob' || !/^100(644|755)$/.test(mode) || names.has(file.toLowerCase()))
      throw new Error('不能安全地安装 ' + file);
    names.add(file.toLowerCase());
    objects.push([id, file]);
  }
  const data = run(['cat-file', '--batch'], Buffer.from(objects.map(([id]) => id + '\n').join('')));
  let start = 0;
  for (const [id, file] of objects) {
    const end = data.indexOf(10, start);
    const [oid, kind, size] = data.toString('ascii', start, end).split(' ');
    start = end + 1;
    if (id !== oid || kind !== 'blob' || !/^\d+$/.test(size) || data[start + Number(size)] !== 10)
      throw new Error('不完整的 Git 数据 ' + file);
    files.set(file, data.subarray(start, start + Number(size)));
    start += Number(size) + 1;
  }
  if ('v' + JSON.parse(files.get('package.json')).version !== tag || !files.has('astro.config.ts')) {
    if (subset) return null;
    throw new Error('标签和主题版本不匹配 ' + tag);
  }
  return files;
}

// GitHub templates and past wizard ZIPs can be snapshots between two tags.
// They are evidence of the installed bytes, never an update target. Only
// investigate files that would otherwise look like local edits or conflicts.
function recognizeSnapshots(run, current, tags, head, base, upstream, root, bundledSite) {
  const { conflicts, overrides } = plan(root, base, upstream, bundledSite);
  const pending = new Map();
  for (const file of [...conflicts, ...overrides]) {
    const actual = local(root, file);
    // A missing file is not proof an author wanted it restored.
    if (actual && !file.startsWith('site/')) pending.set(file, actual);
  }
  if (!pending.size) return base;

  const following = [...tags.keys()].filter((tag) => compare(tag, current) > 0).sort(compare)[0];
  const stop = following ? 'refs/tags/' + following : 'refs/heads/main';
  const expected = following ? tags.get(following) : head;
  const start = 'refs/tags/' + current;
  const startId = run(['rev-parse', start + '^{commit}'])
    .toString()
    .trim();
  if (!expected || expected === startId) return base;

  // Restrict the fetch to this release interval. A lookup failure leaves
  // the ordinary three-way conflict checks in force.
  const ref = 'refs/awai/snapshots';
  run([
    'fetch',
    '--quiet',
    '--no-tags',
    '--no-recurse-submodules',
    '--shallow-exclude=' + start,
    origin,
    stop + ':' + ref,
  ]);
  if (run(['rev-parse', ref]).toString().trim() !== expected) throw new Error('远程提交已变动。');
  const commits = run(['rev-list', '--first-parent', '--reverse', ref, '^' + start])
    .toString()
    .trim()
    .split(/\s+/);
  const result = new Map(base);
  for (const id of commits) {
    if (!id || !pending.size) break;
    const files = tree(run, current, bundledSite, id, pending);
    if (!files) break;
    for (const [file, installed] of pending) {
      const published = files.get(file);
      if (published && (equal(installed, published) || packageIdentity(file, published, installed, published))) {
        result.set(file, published);
        pending.delete(file);
      }
    }
  }
  return result;
}

export function readReleases(
  current,
  target,
  { git = 'git', temp = tmpdir(), bundledSite = false, root, log = console.log } = {}
) {
  const dir = mkdtempSync(path.join(temp, 'awai-tags-'));
  try {
    const run = gitReader(dir, git);
    run(['init', '--quiet', '--bare']);
    const tags = new Map();
    let head;
    for (const line of run(['ls-remote', '--refs', origin, 'refs/tags/v*', 'refs/heads/main'])
      .toString()
      .trim()
      .split(/\r?\n/)) {
      if (line.endsWith('\trefs/heads/main')) head = line.split('\t')[0];
      const [id, tag] = line.split('\trefs/tags/');
      if (versionPattern.test(tag)) tags.set(tag, id);
    }
    const next = selectRelease(tags, current, target);
    const versions = [...new Set([current, next])];
    run([
      'fetch',
      '--quiet',
      '--no-tags',
      '--depth=1',
      '--no-recurse-submodules',
      origin,
      ...versions.map((t) => 'refs/tags/' + t + ':refs/tags/' + t),
    ]);
    const releases = versions.map((tag) => {
      if (
        run(['rev-parse', 'refs/tags/' + tag])
          .toString()
          .trim() !== tags.get(tag)
      )
        throw new Error('标签已变动，请重新检查 ' + tag);
      return tree(run, tag, bundledSite);
    });
    let base = releases[0];
    const upstream = releases.at(-1);
    if (root) {
      try {
        base = recognizeSnapshots(run, current, tags, head, base, upstream, root, bundledSite);
      } catch (error) {
        log('未能核对同版本的模板来源，仍按发布标签检查。' + error.message);
      }
    }
    return { next, base, upstream: next === current ? base : upstream };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function local(root, file) {
  validPath(file);
  let dest = root,
    stat;
  const parts = file.split('/');
  for (const [i, segment] of parts.entries()) {
    dest = path.join(dest, segment);
    stat = lstatSync(dest, { throwIfNoEntry: false });
    if (!stat) return null;
    if (i < parts.length - 1 ? !stat.isDirectory() : !stat.isFile()) throw new Error('路径包含链接或类型冲突 ' + file);
  }
  return readFileSync(dest);
}

function equal(a, b) {
  if (a === null || b === null) return a === b;
  return (
    a.equals(b) ||
    (!a.includes(0) &&
      !b.includes(0) &&
      a.toString('latin1').replaceAll('\r\n', '\n') === b.toString('latin1').replaceAll('\r\n', '\n'))
  );
}

const encode = (bytes) => (bytes === null ? null : bytes.toString('base64'));
const decode = (text) => (text === null ? null : Buffer.from(text, 'base64'));

// A blog may have its own package identity. Do not merge dependencies, scripts, or lockfile internals.
function packageIdentity(file, from, actual, to) {
  if (!['package.json', 'package-lock.json'].includes(file) || !from || !actual || !to) return null;
  let old, user, next;
  try {
    [old, user, next] = [from, actual, to].map((bytes) => JSON.parse(bytes));
  } catch {
    return null;
  }
  const preserve = (base, local, target) => {
    for (const key of ['name', 'description', 'homepage', 'author', 'repository', 'keywords', 'bugs']) {
      if (isDeepStrictEqual(local[key], base[key])) continue;
      if (!isDeepStrictEqual(base[key], target[key]) && !isDeepStrictEqual(local[key], target[key])) return false;
      if (Object.hasOwn(local, key)) target[key] = local[key];
      else delete target[key];
      if (Object.hasOwn(base, key)) local[key] = base[key];
      else delete local[key];
    }
    return true;
  };
  const invalid = (value) => !value || typeof value !== 'object' || Array.isArray(value);
  if ([old, user, next].some(invalid) || !preserve(old, user, next)) return null;
  if (file === 'package-lock.json') {
    const entries = [old, user, next].map((pkg) => pkg.packages?.['']);
    if (entries.some(invalid) || !preserve(...entries)) return null;
  }
  if (!isDeepStrictEqual(old, user)) return null;
  const output = JSON.stringify(next, null, 2) + '\n';
  return Buffer.from(actual.includes('\r\n') ? output.replaceAll('\n', '\r\n') : output);
}

// Compare all files before writing, including deletions and new upstream files.
export function plan(root, base, upstream, bundledSite = false) {
  const changes = [],
    conflicts = [],
    overrides = [],
    settings = [],
    names = new Set();
  for (const file of new Set([...base.keys(), ...upstream.keys()])) {
    const from = base.get(file) ?? null,
      to = upstream.get(file) ?? null;
    if (!isManaged(file, bundledSite)) {
      if (file.startsWith('site/') && !equal(from, to)) settings.push(file);
      continue;
    }
    if (names.has(file.toLowerCase())) throw new Error('文件名仅大小写不同 ' + file);
    names.add(file.toLowerCase());
    const actual = local(root, file);
    if (equal(actual, to)) continue;
    if (equal(from, to)) {
      overrides.push(file);
      continue;
    }
    if (!equal(actual, from)) {
      const merged = packageIdentity(file, from, actual, to);
      if (!merged) conflicts.push(file);
      else changes.push({ file, before: encode(actual), after: encode(merged) });
      continue;
    }
    changes.push({ file, before: encode(actual), after: encode(to) });
  }
  return { changes, conflicts, overrides, settings };
}

function atomic(file, data) {
  if (data === null) return unlinkSync(file);
  const temp = file + '.' + randomUUID() + '.tmp';
  mkdirSync(path.dirname(file), { recursive: true });
  try {
    writeFileSync(temp, data, { flag: 'wx' });
    renameSync(temp, file);
  } finally {
    rmSync(temp, { force: true });
  }
}

function writeChanges(root, changes, reverse = false) {
  for (const { file, before, after } of changes) {
    const value = encode(local(root, file));
    const [expected, next] = reverse ? [after, before] : [before, after];
    if (value === next) continue;
    if (value !== expected) throw new Error('文件已被修改，保留现场 ' + file);
    atomic(path.join(root, file), decode(next));
  }
}

function cleanRecord(root, record, bundledSite) {
  if (
    record.root !== root ||
    record.bundledSite !== bundledSite ||
    record.format !== 1 ||
    !Array.isArray(record.changes)
  )
    throw new Error('备份不属于当前站点。');
  version(record.from);
  version(record.to);
  for (const { file, before, after } of record.changes) {
    if (!isManaged(file, bundledSite) || encode(decode(before)) !== before || encode(decode(after)) !== after)
      throw new Error('备份格式异常 ' + file);
    validPath(file);
  }
}

// Record the exact bytes before changing anything. A crashed writer can be undone offline.
function transaction(record, state, hooks) {
  const { root, changes } = record;
  const pending = path.join(state, 'pending.json'),
    saved = path.join(state, 'previous.json');
  atomic(pending, JSON.stringify(record));
  try {
    hooks.before?.(record);
    writeChanges(root, changes);
    hooks.verify?.(record);
    for (const { file, after } of changes)
      if (encode(local(root, file)) !== after) throw new Error('校验期间文件被修改 ' + file);
    renameSync(pending, saved);
  } catch (error) {
    try {
      writeChanges(root, changes, true);
      hooks.restore?.(record);
      unlinkSync(pending);
    } catch (recovery) {
      throw new Error(error.message + '\n自动恢复未完成，请保留 ' + pending + ' 并检查 ' + recovery.message, {
        cause: recovery,
      });
    }
    throw new Error(error.message + '\n本次操作已撤销，主题仍为 ' + record.from, { cause: error });
  } finally {
    hooks.finish?.(record);
  }
}

function inspect(root, action, target, options, state) {
  const { bundledSite = false, log = console.log, hooks = {}, reader = readReleases } = options;
  const pending = path.join(state, 'pending.json'),
    saved = path.join(state, 'previous.json');
  const interrupted = existsSync(pending);
  if (action === 'rollback') {
    const file = interrupted ? pending : saved;
    if (!existsSync(file)) throw new Error('没有可回退的主题备份。');
    const record = JSON.parse(readFileSync(file, 'utf8'));
    cleanRecord(root, record, bundledSite);
    if (!interrupted && record.rollback) throw new Error('上一次升级已经回退。');
    const changes = [];
    for (const { file, before, after } of record.changes) {
      const actual = encode(local(root, file));
      if (interrupted && actual === before) continue;
      if (actual !== after) throw new Error('升级后又修改了 ' + file + '，回退已停止。');
      changes.push({ file, before: after, after: before });
    }
    if (interrupted) {
      try {
        hooks.before?.(record);
        writeChanges(root, changes);
        hooks.recover?.(record);
        unlinkSync(pending);
      } finally {
        hooks.finish?.(record);
      }
    } else {
      transaction({ ...record, from: record.to, to: record.from, rollback: true, changes }, state, hooks);
    }
    log('已恢复 ' + record.from + '。');
    return;
  }
  if (interrupted) throw new Error('上一次更新中断，请先运行 rollback。备份在 ' + pending);
  const from = 'v' + JSON.parse(local(root, 'package.json')).version;
  version(from);
  const { next, base, upstream } = reader(from, target, { ...options, root });
  const report = { version: next, ...plan(root, base, upstream, bundledSite) };
  const { changes, conflicts, settings, overrides } = report;
  log('Awai ' + from + (next === from ? '  已是当前版本' : ' → ' + next));
  if (next !== from) {
    log('https://github.com/dsyfb437/awai/compare/' + from + '...' + next);
    log('版本记录 https://github.com/dsyfb437/awai/releases/tag/' + next);
  }
  for (const { file, before, after } of changes) log((before === null ? '+ ' : after === null ? '- ' : '~ ') + file);
  if (settings.length) log('以下配置示例有更新，请按需对照，原文件保留。\n  ' + settings.join('\n  '));
  if (overrides.length) log('保留本地改动\n  ' + overrides.join('\n  '));
  if (conflicts.length)
    throw new Error('以下文件两边都有改动，请先手动合并。未写入任何主题文件。\n  ' + conflicts.join('\n  '));
  if (action === 'check' || !changes.length) return report;
  transaction({ format: 1, root, bundledSite, from, to: next, changes }, state, hooks);
  log('已更新到 ' + next + '。回退备份 ' + saved);
  return report;
}

export function runUpgrade({ root = process.cwd(), action = 'check', target, ...options } = {}) {
  if (!['check', 'apply', 'rollback'].includes(action) || (action === 'rollback' && target))
    throw new Error('用法 node scripts/upgrade.mjs check|apply [v版本号] 或 rollback');
  root = realpathSync(root);
  if (!local(root, 'astro.config.ts') || !local(root, 'package.json')) throw new Error('请在 Awai 项目根目录运行。');
  const stateBase =
    options.stateBase ??
    process.env.XDG_STATE_HOME ??
    (process.platform === 'win32' ? process.env.LOCALAPPDATA : null) ??
    path.join(homedir(), '.local', 'state');
  const state = path.join(stateBase, 'awai', hash(root).slice(0, 24));
  if (action === 'check') return inspect(root, action, target, options, state);
  mkdirSync(state, { recursive: true, mode: 0o700 });
  const lock = path.join(state, 'updating.lock');
  if (existsSync(lock)) {
    const pid = Number(readFileSync(lock, 'utf8'));
    try {
      process.kill(pid, 0);
    } catch (error) {
      if (error.code === 'ESRCH') unlinkSync(lock);
    }
    if (existsSync(lock)) throw new Error('另一个升级进程正在运行。' + lock);
  }
  writeFileSync(lock, String(process.pid), { flag: 'wx' });
  try {
    return inspect(root, action, target, options, state);
  } finally {
    unlinkSync(lock);
  }
}

if (import.meta.main) {
  try {
    const [action = 'check', target, ...extra] = process.argv.slice(2);
    if (extra.length) throw new Error('一次只能指定一个目标版本。');
    const result = runUpgrade({ action, target });
    if (action === 'rollback' || (action === 'apply' && result.changes.length))
      console.log('请在预览和部署前运行 npm ci 和 npm run build。');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
