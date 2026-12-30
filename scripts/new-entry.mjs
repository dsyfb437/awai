import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Run from the author’s site, which can be separate from the theme.
const [kind, ...args] = process.argv.slice(2);
const now = new Date();
const iso = now.toISOString();
const day = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const dynamic = kind === 'dynamic';
const folder = path.resolve('src/content', dynamic ? 'dynamic' : 'posts');
// Keep draft creation usable before npm ci or while the site config is being edited.
let english = false;
try {
  const { load } = await import('js-yaml');
  english = /^en(?:-|$)/i.test(load(readFileSync('site/config.yaml', 'utf8'))?.i18n?.language ?? '');
} catch {
  // The language only affects terminal hints.
}
const label = (zh, en) => (english ? en : zh);

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!existsSync('src/content')) fail(label('请在站点根目录运行。', 'Run this command from the root of your blog.'));
if (!dynamic && kind !== 'post') fail(label('请选择 post 或 dynamic。', 'Choose post or dynamic.'));
const text = args.join(' ').trim();
if (!text)
  fail(
    dynamic
      ? label('请提供动态正文。', 'Enter the text of your update.')
      : label('请提供文章文件名。', 'Enter a filename for the post.')
  );
const name = dynamic ? iso.replace(/[-:.]/g, '').slice(0, 18) : args[0];
const slug = name.replace(/\.mdx?$/u, '');
if (!/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(slug) || /^(?:con|prn|aux|nul|com\d|lpt\d)$/i.test(slug)) {
  fail(
    label(
      '文件名只接受汉字、字母、数字、下划线或连字符，扩展名可用 .md 或 .mdx。',
      'Choose a filename using letters, numbers, underscores or hyphens. Start with a letter or number. You can add .md or .mdx.'
    )
  );
}
const file = path.join(folder, slug + (name.endsWith('.mdx') ? '.mdx' : '.md'));
if (['.md', '.mdx'].some((ext) => existsSync(path.join(folder, slug + ext))))
  fail(label('文件已存在：', 'File already exists: ') + slug);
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
console.log(label('草稿已创建  ', 'Draft created  ') + path.relative(process.cwd(), file));
if (!dynamic)
  console.log(
    label(
      '运行 npm run dev:drafts，在终端的「草稿入口」打开文章。要发布时，把 draft 改为 false。',
      'Run npm run dev:drafts and open the Drafts URL. Set draft: false when you’re ready to publish.'
    )
  );
