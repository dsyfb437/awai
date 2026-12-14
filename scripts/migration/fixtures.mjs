import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export function put(root, file, body) {
  const dest = path.join(root, file);
  mkdirSync(path.dirname(dest), { recursive: true });
  writeFileSync(dest, body);
}
export function makeSource(source, from) {
  const hexo = from === 'hexo';
  const dir = hexo ? 'source/_posts/' : 'src/content/posts/';
  const putPost = (file, meta, body) => put(source, dir + file, '---\n' + meta + '\n---\n' + body);
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  );
  const calendar = hexo ? 'date: 2026-01-01 00:30:00' : 'published: 2026-01-01T00:30:00+08:00';
  const cover = hexo ? 'cover: 窗.png' : 'image: ./窗.png';
  const name = hexo ? '窗.md' : '窗/index.md';
  const next = hexo ? '手记/路上.md' : '../手记/路上.md';
  put(source, dir + '窗/窗.png', png);
  put(source, dir + '窗/notes.pdf', 'fixture pdf');
  if (hexo)
    put(
      source,
      '_config.yml',
      'url: https://old.example/diary/\ntimezone: Asia/Shanghai\npost_asset_folder: true\npermalink: :year/:month/:day/:title/\n'
    );
  const content = [
    '一段原文。',
    '',
    '[下一篇](' + next + '#清晨 "原来的标题")',
    '',
    hexo ? '{% asset_img 窗.png 车窗 %}' : '![车窗](./窗.png)',
    '',
    '[下载](notes.pdf)',
    '',
    '`[下一篇](not-a-post.md)`',
    '',
    '```md',
    '![原样](missing.png)',
    '```',
    '',
    ...(hexo ? ['{% post_link 手记/路上 %}', ''] : []),
  ].join('\n');
  putPost(
    name,
    'title: 车窗\n' +
      calendar +
      '\n' +
      cover +
      '\ntags: [旅途, 日记]\n' +
      (hexo ? 'categories: [生活, 出行]\ncomments: false' : 'category: 生活\ncomment: false') +
      (from === 'firefly' ? '\npinned: true\nseries: 沿途\nseriesOrder: 1' : ''),
    content
  );
  putPost(
    '手记/路上.md',
    'title: 路上\n' + (hexo ? 'date' : 'published') + ': 2025-12-31',
    '## 清晨\n\n[返回](' + (hexo ? '/diary/2026/01/01/窗/' : '/posts/窗/') + ')\n'
  );
  if (hexo) put(source, 'source/_drafts/未写完.md', '---\ntitle: 未写完\n' + calendar + '\n---\n草稿内容。\n');
  else putPost('未写完.md', 'title: 未写完\n' + calendar + '\ndraft: true', '草稿内容。\n');
}
