import { ui } from '~/utils/ui';
import { publishedEntries } from '~/utils/blog';
import { SITE } from 'astrowind:config';
import { articleStats } from '~/utils/stats';
import { enabledSections } from '~site/sections';
export function getStaticPaths() {
  return enabledSections.includes('about') ? ['writing', 'shelf'].map((kind) => ({ params: { kind } })) : [];
}
const escape = (text: string) =>
  text.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!);
export async function GET({ params }: { params: { kind: string } }) {
  const writing = params.kind === 'writing';
  const posts = (await publishedEntries()).filter(({ data }) => !data.password);
  const stats = await articleStats();
  const categories = new Set(posts.map((p) => p.data.category).filter(Boolean));
  const series = new Set(posts.map((p) => p.data.series).filter(Boolean));
  const title = writing ? ui('公开文章', 'Published posts') : ui('文章分类', 'Categories');
  const metric = writing ? stats.posts + ui(' 篇', ' posts') : categories.size + ui(' 类', ' categories');
  const note = writing
    ? stats.characters.toLocaleString('zh-CN') + ui(' 字', ' characters')
    : series.size + ui(' 个系列', ' series');
  const accent = writing ? '#c6e1ee' : '#ffd9a1';
  const motif = writing
    ? '<path d="M307 146l25-34 22 8 35-55 29 22 35-50" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<path d="M312 141V70h16v71m10 0V57h19v84m16 0-13-79 17-3 13 79m17 3V71h14v70"/>';
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="200" viewBox="0 0 480 200" role="img"><title>' +
    escape(SITE.name + ' · ' + title) +
    '</title><rect width="480" height="200" rx="18" fill="' +
    (writing ? '#294754' : '#58432e') +
    '"/><g stroke="' +
    accent +
    '" stroke-width="3" fill="none" opacity=".6">' +
    motif +
    '</g><g fill="' +
    accent +
    '" font-family="system-ui,sans-serif"><text x="27" y="45" font-size="18">' +
    title +
    '</text><text x="26" y="117" fill="white" font-size="48" font-weight="650">' +
    metric +
    '</text><text x="28" y="165" font-size="17">' +
    note +
    '</text></g></svg>';
  return new Response(svg, { headers: { 'content-type': 'image/svg+xml; charset=utf-8' } });
}
