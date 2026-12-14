// Migration is deliberately a separate, opt-in command. No project scripts
// from the source blog are loaded. The default operation is a read-only plan.
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { dump } from 'js-yaml';
import buildConfig from '../vendor/integration/utils/configBuilder.ts';
import { postPermalink } from '../src/utils/blog-routes.ts';
import { readSource } from '../src/utils/post-sources.ts';
import { article, fileId, normalized, yamlObject, pathName } from './migration/article.mjs';
import { inside, inputStat, linkIndex, relative, rewrite } from './migration/links.mjs';
import { verify } from './migration/verify.mjs';

const help =
  'npm run migrate -- --from hexo|firefly|fuwari --source <旧站目录> [--old-base /目录/] [--timezone Asia/Shanghai] [--out <全新目录> [--check]] [--json]\n默认只列出计划。--out 仅写入站点以外的新目录。--check 在临时副本中构建。';
const read = (file) => new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file));

function options(args) {
  if (!['hexo', 'firefly', 'fuwari'].includes(args.from) || !args.source) throw new Error(help);
  if (args.check && !args.out) throw new Error('--check 需要指定 --out');
  const source = realpathSync(args.source);
  const root = realpathSync(args.root ?? process.cwd());
  const target = buildConfig(yamlObject(read(path.join(root, 'site/config.yaml'))));
  if (!target.APP_BLOG.isEnabled || !target.APP_BLOG.post.isEnabled) throw new Error('请先启用 Awai 博客和文章页');
  const hexo = args.from === 'hexo';
  const conf = path.join(source, '_config.yml');
  const hexoConfig = hexo && inputStat(source, conf)?.isFile() ? yamlObject(read(conf)) : {};
  const sourceDir = hexo ? hexoConfig.source_dir || 'source' : 'src/content';
  const url =
    typeof hexoConfig.url === 'string' && /^https?:\/\//.test(hexoConfig.url) ? new URL(hexoConfig.url) : null;
  const base = args['old-base'] ?? hexoConfig.root ?? url?.pathname ?? '/';
  if (typeof base !== 'string' || !base.startsWith('/') || /[?#\\]|(?:^|\/)\.\.?(?:\/|$)/.test(base))
    throw new Error('旧站子目录请填写 / 或 /notes/ 这样的路径');
  const zone = args.timezone || hexoConfig.timezone || (hexo ? target.SITE.timeZone : 'UTC');
  new Intl.DateTimeFormat('en', { timeZone: zone });
  let out;
  if (args.out) {
    const dest = path.resolve(args.out);
    out = path.join(realpathSync(path.dirname(dest)), path.basename(dest));
    if (lstatSync(out, { throwIfNoEntry: false }) || inside(source, out) || inside(root, out))
      throw new Error('输出目录必须在两个站点以外，并且尚不存在');
  }
  return {
    ...args,
    source,
    root,
    hexoConfig,
    sourceDir,
    base: pathName('', base),
    origin: url?.origin,
    zone,
    target,
    out,
  };
}

function scan(opt) {
  const { from, source, sourceDir } = opt;
  const result = [];
  const walk = (folder, dir, top) => {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      const file = path.join(dir, entry.name);
      const info = { folder, name: relative(top, file), file: relative(source, file) };
      if (entry.isSymbolicLink() || entry.name.startsWith('.')) {
        result.push({ ...info, errors: ['略过隐藏路径或符号链接'] });
        continue;
      }
      if (entry.isDirectory()) {
        walk(folder, file, top);
        continue;
      }
      if (!entry.isFile() || !/\.(?:mdx?|markdown)$/i.test(entry.name)) continue;
      try {
        if (!/\.md$/i.test(entry.name)) throw new Error('仅自动处理 .md，请检查组件或文件扩展名');
        if (lstatSync(file).size > 16 * 1024 * 1024) throw new Error('文章超过 16 MiB，请单独检查');
        const item = article(read(file), info, opt);
        result.push({ ...item, output: 'src/content/posts/' + item.id + '/index.md', errors: [] });
      } catch (e) {
        result.push({ ...info, errors: [e.message] });
      }
    }
  };
  let found = false;
  for (const folder of from === 'hexo' ? ['_posts', '_drafts'] : ['posts']) {
    const start = path.resolve(source, sourceDir, folder);
    if (!inputStat(source, start)?.isDirectory()) continue;
    found = true;
    walk(folder, start, start);
  }
  if (!found) throw new Error('没有找到文章目录，请将 --source 指向旧博客根目录');
  return result;
}

async function collisions(posts, opt) {
  const owners = new Map();
  const reserve = (kind, name, post) => {
    const key = kind + normalized(name);
    const other = owners.get(key);
    if (!other) {
      owners.set(key, post);
      return;
    }
    if (!post.existing) post.errors.push(kind + '冲突 ' + other.file);
    if (!other.existing) other.errors.push(kind + '冲突 ' + post.file);
  };
  const targetDir = path.join(opt.root, 'src/content/posts');
  if (existsSync(targetDir)) {
    for (const file of readdirSync(targetDir, { recursive: true })) {
      if (typeof file !== 'string' || !/\.mdx?$/i.test(file)) continue;
      const { meta, dates } = await readSource(path.resolve(targetDir, file));
      const id = String(meta.slug || fileId(file.split(path.sep).join('/')));
      const entry = { file: '当前站 ' + file, existing: true };
      reserve('slug', id, entry);
      const route = postPermalink(opt.target.APP_BLOG.post.permalink, opt.target.SITE.timeZone, id, {
        ...dates,
        category: meta.category,
      });
      reserve('网址', route, entry);
    }
  }
  for (const post of posts) {
    reserve('slug', post.id, post);
    reserve('网址', post.route, post);
    if (post.oldPath && !post.data.draft) reserve('原网址', post.oldPath, post);
    if (lstatSync(path.resolve(opt.root, post.output), { throwIfNoEntry: false })) post.errors.push('目标文件已存在');
  }
}

function prepare(posts, opt) {
  const index = linkIndex(posts);
  for (const post of posts) {
    if (post.errors.length) continue;
    try {
      Object.assign(post, rewrite(post, opt, index));
      for (const { dest } of post.files.values()) {
        if (lstatSync(path.resolve(opt.root, dest), { throwIfNoEntry: false }))
          post.errors.push('附件目标已存在 ' + dest);
      }
    } catch {
      post.errors.push('正文或附件无法处理，请核对原文');
    }
  }
  // Resolve dependencies after all posts have been inspected, including cycles.
  let changed;
  do {
    changed = false;
    for (const post of posts) {
      if (post.errors.length) continue;
      const blocked = [...post.dependencies].filter((other) => other.errors.length);
      for (const other of blocked) post.errors.push('依赖待核对的文章 ' + other.file);
      if (blocked.length) changed = true;
    }
  } while (changed);
}

function writeStage(ready, opt) {
  mkdirSync(opt.out);
  const write = (name, bytes) => {
    const file = path.resolve(opt.out, name);
    if (!inside(opt.out, file)) throw new Error('输出路径无效');
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, bytes, { flag: 'wx' });
  };
  const files = new Set();
  for (const post of ready) {
    const head = dump(post.data, { lineWidth: -1, noRefs: true, quotingType: "'" });
    write(post.output, '---\n' + head + '---\n' + post.body);
    for (const { dest, data } of post.files.values()) {
      if (!files.has(dest)) write(dest, data);
      files.add(dest);
    }
  }
}

export async function migrate(args) {
  const opt = options(args);
  const all = scan(opt);
  const posts = all.filter((entry) => entry.data);
  await collisions(posts, opt);
  prepare(posts, opt);
  const ready = posts.filter((post) => !post.errors.length);
  const drafts = ready.filter((post) => post.data.draft).length;
  const report = {
    from: opt.from,
    sourceBase: opt.base,
    timeZone: opt.zone,
    total: all.length,
    public: ready.length - drafts,
    drafts,
    review: all.length - ready.length,
    entries: all.map((post) => ({
      file: post.file,
      status: post.errors.length ? 'review' : post.data.draft ? 'draft' : 'public',
      ...(post.data
        ? { oldPath: post.oldPath, newPath: post.targetPath, output: post.errors.length ? null : post.output }
        : {}),
      errors: [...new Set(post.errors)],
      notes: [...new Set(post.notes)],
      assets: post.errors.length ? [] : [...post.files.values()].map(({ source, dest }) => ({ source, dest })),
    })),
  };
  if (opt.out) {
    writeStage(ready, opt);
    try {
      if (opt.check) report.verified = ready.length > 0 && verify(opt, ready);
    } finally {
      writeFileSync(path.join(opt.out, 'migration-report.json'), JSON.stringify(report, null, 2) + '\n', {
        flag: 'wx',
      });
    }
  }
  return report;
}

function print(report, out) {
  console.log(
    (out ? '已生成迁移目录' : '只读预检') +
      ' · ' +
      report.total +
      ' 项，公开 ' +
      report.public +
      '，草稿 ' +
      report.drafts +
      '，待核对 ' +
      report.review +
      '，原站时区 ' +
      report.timeZone
  );
  for (const item of report.entries) {
    console.log('[' + item.status + '] ' + item.file + '  ' + (item.oldPath ?? '?') + ' → ' + (item.newPath ?? '?'));
    for (const detail of [...item.errors, ...item.notes]) console.log('  ' + detail);
    for (const asset of item.assets) console.log('  ' + asset.source + ' → ' + asset.dest);
  }
  if (report.verified) console.log('临时站构建和文章地址检查通过');
  if (out)
    console.log('输出 ' + path.resolve(out) + '。核对 migration-report.json 后只合入 src/ 和 public/ 中需要的文件。');
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      options: Object.fromEntries([
        ...['from', 'source', 'old-base', 'timezone', 'out'].map((k) => [k, { type: 'string' }]),
        ...['check', 'json', 'help'].map((k) => [k, { type: 'boolean' }]),
      ]),
    });
    if (values.help) console.log(help);
    else {
      const report = await migrate(values);
      if (values.json) console.log(JSON.stringify(report, null, 2));
      else print(report, values.out);
      if (report.review) process.exitCode = 2;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
