import { showcase, siteLink } from '../../vendor/showcase';
import { ui } from '~/utils/ui';
import { SITE, METADATA } from 'astrowind:config';
import { publishedEntries, postPath } from '~/utils/blog';
import { getPermalink } from '~/utils/permalinks';
import { enabledSections, sectionTitles } from '~/utils/section-labels';
export async function GET() {
  const absolute = (url: string) => new URL(url, SITE.site).href;
  const entries = (await publishedEntries())
    .filter((p) => !p.data.password)
    .sort((a, b) => +b.data.published - +a.data.published);
  const articles = entries.map((p) => '- [' + p.data.title + '](' + absolute(getPermalink(postPath(p), 'post')) + ')');
  const links = enabledSections.map((s) => {
    const href = showcase && s === 'guide' ? siteLink('docs') : absolute(getPermalink(s));
    return '- [' + sectionTitles[s] + '](' + href + ')';
  });
  return new Response(
    [
      '# ' + SITE.name,
      '',
      METADATA.description,
      '',
      ui('## 文章', '## Posts'),
      '',
      ...articles,
      '',
      ui('## 栏目', '## Pages'),
      '',
      ...links,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
}
