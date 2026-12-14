import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  constants,
  mkdirSync,
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// The input consists of Markdown and assets only. Run the receiving blog's
// own doctor in a disposable copy, never commands from the old site.
export function verify({ root, out }, ready) {
  const temp = mkdtempSync(path.join(tmpdir(), 'Awai import '));
  try {
    for (const item of [
      'src',
      'site',
      'public',
      'vendor',
      'docs',
      'astro.config.ts',
      'tsconfig.json',
      'package.json',
    ]) {
      const source = path.join(root, item);
      if (existsSync(source)) cpSync(source, path.join(temp, item), { recursive: true, dereference: true });
    }
    const additions = new Set(ready.flatMap((post) => [post.output, ...post.files.keys()]));
    for (const entry of additions) {
      const file = path.join(temp, entry);
      mkdirSync(path.dirname(file), { recursive: true });
      copyFileSync(path.join(out, entry), file, constants.COPYFILE_EXCL);
    }
    symlinkSync(
      path.join(root, 'node_modules'),
      path.join(temp, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir'
    );
    try {
      execFileSync(process.execPath, [path.join(root, 'scripts/doctor.mjs')], {
        cwd: temp,
        encoding: 'utf8',
        stdio: 'pipe',
        maxBuffer: 16 * 1024 * 1024,
        env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
        windowsHide: true,
      });
    } catch (error) {
      throw new Error(
        '迁移副本构建失败，请核对输出目录里的 migration-report.json。\n' +
          [error.stdout, error.stderr].map((s) => s?.slice(-1700)).join('\n'),
        { cause: error }
      );
    }
    const read = (file) => readFileSync(path.join(temp, 'dist', file), 'utf8');
    const paths = (matches) =>
      new Set(Array.from(matches, (m) => decodeURIComponent(new URL(m[1]).pathname).replace(/\/$/, '')));
    const rss = paths(read('rss.xml').matchAll(/<item>\s*[\s\S]*?<link>([^<]+)<\/link>/g));
    const atom = paths(read('atom.xml').matchAll(/<entry>[\s\S]*?<link rel="alternate" href="([^"]+)"/g));
    const published = new Map(JSON.parse(read('api/allPostMeta.json')).map((post) => [post.id, post.published]));
    for (const { data, id, targetPath } of ready) {
      const key = targetPath.replace(/\/$/, '');
      if ([published.has(id), rss.has(key), atom.has(key)].some((isPresent) => isPresent === data.draft)) {
        throw new Error('请检查发布状态、文章目录和订阅 ' + targetPath);
      }
      if (!data.draft && published.get(id) !== Date.parse(data.published))
        throw new Error('文章日期不符 ' + targetPath);
    }
    return true;
  } finally {
    rmSync(temp, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
}
