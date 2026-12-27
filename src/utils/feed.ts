import { ui } from '~/utils/ui';
import { APP_BLOG } from 'astrowind:config';
import { loadRenderers } from 'astro:container';
import type { CollectionEntry } from 'astro:content';
import { render } from 'astro:content';
import { getPostExcerpt } from './post-excerpt';
import { getAsset, getHomePermalink, getPermalink } from './permalinks';
import { postAuthor, postPath, publishedEntries } from './blog';
import { getContainerRenderer as getMDXRenderer } from '@astrojs/mdx/container-renderer';
import { getContainerRenderer as getSvelteRenderer } from '@astrojs/svelte/container-renderer';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { wikiContent } from './wiki-content';
import sanitizeHtml from 'sanitize-html';

/**
 * 归一化后的 feed 条目，供 RSS 与 Atom 共用。
 */
export type FeedEntry = {
  post: CollectionEntry<'posts'>;
  title: string;
  /** BASE_URL 感知的相对路径，如 "/posts/foo/" */
  link: string;
  published: Date;
  updated: Date;
  description: string;
  /** 已 sanitize 的 HTML 正文，或加密文章提示文案 */
  content: string;
  isPasswordProtected: boolean;
};

/**
 * 移除 XML 非法字符（W3C 字符集规定外），避免 feed 文件解析失败。
 */
export function stripInvalidXmlChars(str: string): string {
  return str.replace(
    // eslint-disable-next-line no-control-regex -- XML 1.0 excludes these characters.
    /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\uFDD0-\uFDEF\uFFFE\uFFFF]/g,
    ''
  );
}

/**
 * XML 文本转义；先剥离非法字符再转义 5 个 XML 特殊字符。
 */
export function escapeXml(str: string): string {
  return stripInvalidXmlChars(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * 用 CDATA 包裹 HTML 内容，并安全处理内容中可能出现的 "]]>"（如代码块），
 * 使正文原样保留、不被二次转义。
 */
export function cdataWrapped(text: string): string {
  return `<![CDATA[${text.replace(/\]\]>/g, ']]]]><![CDATA[>')}]]>`;
}

/**
 * 折叠正文里超长的连续空白换行，使 feed 源码更整洁；同时保护 <pre>/<code>
 * 内的空白（代码缩进/空行有语义），避免被破坏。空行在 HTML 渲染中会被浏览器折叠，
 */
function collapseFeedWhitespace(html: string): string {
  const protectedBlocks: string[] = [];
  const masked = html.replace(/<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>/gi, (match) => {
    protectedBlocks.push(match);
    return `@@PRE_BLOCK_${protectedBlocks.length - 1}@@`;
  });
  // 3+ 个连续换行（即 2+ 个空行）折叠为一个空行，保留单个空行作为段落分隔
  const collapsed = masked.replace(/\n[ \t]*\n[ \t]*\n+/g, '\n\n');
  return collapsed.replace(/@@PRE_BLOCK_(\d+)@@/g, (_, index) => {
    return protectedBlocks[Number(index)];
  });
}

/**
 * 把路径解析成绝对 URL（Atom 规范强制要求绝对 IRI）。
 * path 为相对路径时直接相对 site 求绝对。
 */
export function toAbsoluteUrl(site: URL, path: string): string {
  return new URL(path.startsWith('/') ? path : `/${path}`, site).href;
}

/**
 * 去掉 KaTeX 输出里那份「藏起来给读屏软件用的」MathML 副本。
 *
 * KaTeX 每个公式都会输出两份：
 *   <span class="katex">
 *     <span class="katex-mathml"><math>…<annotation>1e9</annotation></math></span>  ← 靠 CSS 藏起来
 *     <span class="katex-html" aria-hidden="true">…真正看得见的那份…</span>
 *   </span>
 * 站上有 KaTeX 的样式表把 .katex-mathml 裁成 1px，所以看着还是一份。
 * 但 feed 里没有样式表，而且下面 sanitize-html 会把 class 剥掉、
 * 同时把 <math>/<mn>/<mi>/<annotation> 这些 MathML 标签当成不认识的标签删掉 ——
 * 标签没了、文字留下，于是 $1e9$ 在阅读器里会显示成「1e91e9」。
 *
 * 所以这里在 sanitize 之前先把 MathML 整段删掉，只留 katex-html 那份。
 * 阅读器里上下标的位置会差一点（KaTeX 的排版靠行内 style，而 style 也会被 sanitize 剥掉），
 * 但至少文字是对的。
 */
function stripKatexMathml(html: string): string {
  // MathML 整段包在 <span class="katex-mathml"> 里，且里面只有一个 <math>，没有嵌套 span
  return html.replace(/<span class="katex-mathml">[\s\S]*?<\/math><\/span>/g, '');
}

/**
 * 把正文里站内绝对路径（/xxx）的 src / href 补成完整 URL。
 * feed 的读者是在阅读器里看的，那里没有「本站」这个概念，
 * 相对路径会直接裂掉（尤其是图片）。
 */
function makeAbsolute(value: string, site: URL): string {
  if (!value || /^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//')) {
    return value;
  }
  return new URL(value, site).href;
}

/**
 * 渲染全部文章正文为 feed 条目。
 *
 * 复用 AstroContainer + 渲染器（MDX/Svelte），密码文章跳过渲染改用提示文案。
 * 保持「先剥离 XML 非法字符、后 sanitize」的顺序，确保 RSS 输出与旧版逐字节一致。
 */
export async function renderFeedEntries(
  posts: CollectionEntry<'posts'>[],
  opts: { includeContent?: boolean; site?: URL } = {}
): Promise<FeedEntry[]> {
  const { includeContent = true, site } = opts;
  const container = includeContent
    ? await AstroContainer.create({ renderers: await loadRenderers([getMDXRenderer(), getSvelteRenderer()]) })
    : undefined;
  const entries: FeedEntry[] = [];
  for (const post of posts) {
    const link = getPermalink(postPath(post), 'post');
    const updated = post.data.updated ?? post.data.published;
    const rendered = includeContent && !post.data.password ? await render(post) : undefined;
    const base: Omit<FeedEntry, 'content' | 'isPasswordProtected'> = {
      post,
      title: post.data.title,
      link,
      published: post.data.published,
      updated,
      description: await getPostExcerpt(post, rendered?.remarkPluginFrontmatter),
    };
    if (post.data.password) {
      entries.push({
        ...base,
        content: includeContent ? ui('这篇文章受密码保护。', 'This post is password protected.') : '',
        isPasswordProtected: true,
      });
      continue;
    }
    // 摘要模式跳过正文渲染，仅保留描述，避免昂贵的 AstroContainer 开销
    if (!rendered || !container) {
      entries.push({ ...base, content: '', isPasswordProtected: false });
      continue;
    }
    const renderedHtml = await wikiContent(await container.renderToString(rendered.Content), false);
    // Readers strip theme CSS. Link to the diagram instead of shipping two embedded images.
    const rawContent = renderedHtml.replace(
      /<figure\b[^>]*\bid="(aw-(?:mermaid|plantuml)-\d+)"[^>]*>[\s\S]*?<\/figure>/gi,
      (_, id) => '<a href="#' + id + '">' + ui('在原文查看图表', 'View the diagram in the original post') + '</a>'
    );
    const cleanedContent = stripInvalidXmlChars(stripKatexMathml(rawContent));
    // Feed readers discard CSS. Keep the prompt instead of exposing hidden text.
    const feedContent = APP_BLOG.post.spoilers
      ? cleanedContent.replace(
          /<spoiler\b[^>]*>[\s\S]*?<\/spoiler>/gi,
          ui('（剧透请到原文展开）', '(Open the post to reveal the spoiler.)')
        )
      : cleanedContent;
    entries.push({
      ...base,
      content: collapseFeedWhitespace(
        sanitizeHtml(feedContent, {
          allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
          // 正文里有站内绝对路径的图片；阅读器没有 base URL，补成完整地址
          ...(site
            ? {
                transformTags: {
                  img: (tagName: string, attribs: Record<string, string>) => ({
                    tagName,
                    attribs: {
                      ...attribs,
                      ...(attribs.src ? { src: makeAbsolute(attribs.src, new URL(link, site)) } : {}),
                      ...(attribs.srcset
                        ? {
                            srcset: attribs.srcset
                              .split(',')
                              .map((part) =>
                                part.trim().replace(/^(\S+)/, (u: string) => makeAbsolute(u, new URL(link, site)))
                              )
                              .join(', '),
                          }
                        : {}),
                    },
                  }),
                  a: (tagName: string, attribs: Record<string, string>) => ({
                    tagName,
                    attribs: {
                      ...attribs,
                      ...(attribs.href ? { href: makeAbsolute(attribs.href, new URL(link, site)) } : {}),
                    },
                  }),
                },
              }
            : {}),
        })
      ),
      isPasswordProtected: false,
    });
  }
  return entries;
}

/**
 * 构建 Atom 1.0（RFC 4287）feed 字符串。
 */
export function buildAtomFeed(opts: {
  site: URL;
  title: string;
  subtitle: string;
  entries: FeedEntry[];
  authorName: string;
  generator: string;
  home?: string;
  self?: string;
  includeContent?: boolean;
}): string {
  const { site, title, subtitle, entries, authorName, generator, includeContent = true } = opts;
  const siteRoot = toAbsoluteUrl(site, opts.home ?? getHomePermalink());
  const selfLink = toAbsoluteUrl(site, opts.self ?? getAsset('atom.xml'));
  const feedUpdated =
    entries.reduce<Date | null>((latest, e) => (latest === null || e.updated > latest ? e.updated : latest), null) ??
    new Date();

  const entryXml = entries
    .map((e) => {
      const entryUrl = toAbsoluteUrl(site, e.link);
      const entryAuthor = postAuthor(e.post, authorName);
      const contentXml = includeContent ? `\n      <content type="html">${cdataWrapped(e.content)}</content>` : '';
      return `    <entry>
      <id>${escapeXml(entryUrl)}</id>
      <title type="text">${escapeXml(e.title)}</title>
      <published>${e.published.toISOString()}</published>
      <updated>${e.updated.toISOString()}</updated>
      <author><name>${escapeXml(entryAuthor)}</name></author>
      <link rel="alternate" href="${escapeXml(entryUrl)}"/>
      <summary type="text">${escapeXml(e.description)}</summary>${contentXml}
    </entry>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${escapeXml(opts.home && opts.home !== getHomePermalink() ? selfLink : siteRoot)}</id>
  <title type="text">${escapeXml(title)}</title>
  <subtitle type="text">${escapeXml(subtitle)}</subtitle>
  <updated>${feedUpdated.toISOString()}</updated>
  <author><name>${escapeXml(authorName)}</name></author>
  <link rel="alternate" href="${escapeXml(siteRoot)}"/>
  <link rel="self" href="${escapeXml(selfLink)}"/>
  <generator>${escapeXml(generator)}</generator>
${entryXml}
</feed>
`;
}

let builtEntries: Promise<FeedEntry[]> | undefined;
export const includeFeedContent = APP_BLOG.feed.contentMode === 'full';
export function feedEntries(site: URL) {
  const load = async () => {
    const posts = await publishedEntries();
    posts.sort((a, b) => +b.data.published - +a.data.published);
    return renderFeedEntries(posts, { includeContent: includeFeedContent, site });
  };
  if (import.meta.env.DEV) return load();
  return (builtEntries ??= load());
}
