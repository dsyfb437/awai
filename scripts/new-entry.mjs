import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Run from the author’s site, which can be separate from the theme.
const [kind, ...args] = process.argv.slice(2);
const now = new Date();
const iso = now.toISOString();
const day = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const dynamic = kind === 'dynamic';
const folder = path.resolve('src/content', dynamic ? 'dynamic' : 'posts');

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!existsSync('src/content')) fail('请在站点根目录运行。');
if (!dynamic && kind !== 'post') fail('请选择 post 或 dynamic。');
const text = args.join(' ').trim();
if (!text) fail(dynamic ? '请提供动态正文。' : '请提供文章文件名。');
const name = dynamic ? iso.replace(/[-:.]/g, '').slice(0, 18) : args[0];
const slug = name.replace(/\.mdx?$/u, '');
if (!/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(slug) || /^(?:con|prn|aux|nul|com\d|lpt\d)$/i.test(slug)) {
  fail('文件名只接受汉字、字母、数字、下划线或连字符，扩展名可用 .md 或 .mdx。');
}
const file = path.join(folder, slug + (name.endsWith('.mdx') ? '.mdx' : '.md'));
if (['.md', '.mdx'].some((ext) => existsSync(path.join(folder, slug + ext)))) fail('文件已存在：' + slug);
const title = args.slice(1).join(' ').trim() || slug;
const contents = dynamic
  ? ['---', 'published: ' + iso, 'draft: true', '---', '', text, '']
  : [
      '---',
      'title: ' + JSON.stringify(title),
      'slug: ' + JSON.stringify(slug),
      'published: ' + day,
      "description: ''",
      'tags: []',
      'draft: true',
      '---',
      '',
      '',
    ];
mkdirSync(folder, { recursive: true });
writeFileSync(file, contents.join('\n'), { flag: 'wx' });
console.log('草稿已创建  ' + path.relative(process.cwd(), file));
if (!dynamic) console.log('运行 npm run dev:drafts，在终端的「草稿入口」打开文章。要发布时，把 draft 改为 false。');
