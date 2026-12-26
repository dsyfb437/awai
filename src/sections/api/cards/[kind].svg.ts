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
  const ink = writing ? '#155375' : '#235e55';
  const wash = writing ? '#e4f4fb' : '#e7f6ef';
  const motif = writing
    ? '<circle cx="391" cy="63" r="27" fill="#fffaf0"/><path d="M204 200q70-16 127-76t149-40v116" fill="#bce1ef"/><path d="M97 200c130 0 161-78 265-45q61 20 118-39v84" fill="#7ec8de"/><path d="M247 200c64-15 97-57 166-53q45 5 67-6v59" fill="#4098bb"/><path d="m291 74 12 4 10-8m-34 24 8 3 6-5" stroke="#4084a4" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<g transform="translate(273 47)"><rect x="0" y="31" width="27" height="86" rx="5" fill="#a4d7bd"/><rect x="31" width="31" height="117" rx="5" fill="#4c9b8b"/><path stroke="#fff" stroke-width="3" d="M35 13h23M35 19h23M35 99h23"/><rect x="66" y="16" width="21" height="101" rx="4" fill="#89c2c1"/><g transform="rotate(-18 119 117)"><rect x="119" y="21" width="30" height="96" rx="5" fill="#e4b976"/><circle cx="134" cy="42" r="6" fill="#fff9ec"/></g><path stroke="#39816b" stroke-width="3" stroke-linecap="round" d="M-17 118h186"/></g>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="200" viewBox="0 0 480 200" role="img">
    <title>${escape(SITE.name + ' · ' + title)}</title>
    <defs><clipPath id="frame"><rect width="480" height="200" rx="14"/></clipPath></defs>
    <g clip-path="url(#frame)"><rect width="480" height="200" fill="${wash}"/>${motif}</g>
    <g fill="${ink}" font-family="system-ui,sans-serif">
      <text x="28" y="46" font-size="20">${title}</text>
      <text x="26" y="117" font-size="${metric.length > 9 ? 34 : 46}" font-weight="650">${metric}</text>
      <text x="28" y="165" font-size="18">${note}</text>
    </g>
  </svg>`;
  return new Response(svg, { headers: { 'content-type': 'image/svg+xml; charset=utf-8' } });
}
