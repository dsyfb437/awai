import { copyText } from './copy.ts';
import type { Token, MarkedToken } from 'marked';
import type { TrialPost } from './parse';

type ResolveImage = (path: string) => string | undefined;

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

// The preview deliberately has no HTML renderer or active links. The only
// fetchable attributes we set are URLs from the selected-image map.
export function renderTokens(target: HTMLElement, tokens: Token[], image: ResolveImage, depth = 0) {
  if (depth > 32) return;
  for (const token of tokens as MarkedToken[]) {
    function nested(node: HTMLElement, children: Token[]) {
      target.append(node);
      renderTokens(node, children, image, depth + 1);
    }
    switch (token.type) {
      case 'paragraph':
        nested(element('p'), token.tokens);
        break;
      case 'text':
        if (token.tokens) renderTokens(target, token.tokens, image, depth + 1);
        else target.append(token.text);
        break;
      case 'html':
      case 'escape':
        target.append(token.text);
        break;
      case 'br':
      case 'hr':
        target.append(element(token.type));
        break;
      case 'link':
        nested(element('span', 'trial-link'), token.tokens);
        break;
      case 'strong':
      case 'em':
      case 'del':
      case 'blockquote':
        nested(element(token.type), token.tokens);
        break;
      case 'heading':
        nested(element((['h2', 'h2', 'h2', 'h3', 'h4', 'h5', 'h6'] as const)[token.depth] || 'h2'), token.tokens);
        break;
      case 'code': {
        const pre = element('pre');
        pre.append(element('code', '', token.text));
        target.append(pre);
        break;
      }
      case 'codespan':
        target.append(element('code', '', token.text));
        break;
      case 'list':
        nested(element(token.ordered ? 'ol' : 'ul'), token.items);
        break;
      case 'list_item':
        nested(element('li'), token.tokens);
        break;
      case 'checkbox':
        target.append(token.checked ? '☑ ' : '☐ ');
        break;
      case 'image': {
        const src = image(token.href);
        if (!src) target.append(element('span', 'trial-missing', token.text || copyText('图片', 'Image')));
        else {
          const img = element('img');
          img.alt = token.text;
          img.loading = 'lazy';
          img.decoding = 'async';
          img.src = src;
          target.append(img);
        }
        break;
      }
      case 'table': {
        const box = element('div', 'trial-table'),
          table = element('table');
        for (const [index, cells] of [token.header, ...token.rows].entries()) {
          const row = element('tr');
          for (const cell of cells) {
            const item = element(index ? 'td' : 'th');
            renderTokens(item, cell.tokens, image, depth + 1);
            row.append(item);
          }
          table.append(row);
        }
        box.append(table);
        target.append(box);
      }
    }
  }
}

function meta(post: TrialPost) {
  const block = element('div', 'entry-meta');
  if (post.category) block.append(element('span', 'entry-category', post.category));
  if (post.date) block.append(element('time', '', post.date.replaceAll('-', '·')));
  if (post.draft) block.append(element('span', '', copyText('草稿', 'Draft')));
  return block;
}

export function listItem(post: TrialPost, index: number, image: ResolveImage) {
  const item = element('li');
  const copy = element('div', 'copy');
  const heading = element('h2'),
    link = element('button', 'entry-title', post.title);
  link.type = 'button';
  link.dataset.post = String(index);
  heading.append(link);
  if (post.category || post.date || post.draft) copy.append(meta(post));
  copy.append(heading);
  if (post.description) copy.append(element('p', '', post.description));
  const src = image(post.image);
  const entry = element('article', 'entry');
  if (src) {
    entry.classList.add('has-cover');
    const cover = element('div', 'cover'),
      frame = element('div'),
      img = element('img');
    img.src = src;
    img.alt = '';
    img.addEventListener(
      'error',
      () => {
        entry.classList.remove('has-cover');
        cover.remove();
      },
      { once: true }
    );
    frame.append(img);
    cover.append(frame);
    entry.append(cover);
  }
  entry.append(copy);
  item.append(entry);
  return item;
}

export function article(post: TrialPost, image: ResolveImage) {
  const section = element('article', 'trial-article');
  const heading = element('h1', '', post.title);
  const body = element('div', 'post-prose prose dark:prose-invert');
  renderTokens(body, post.tokens, image);
  section.append(meta(post), heading, body);
  return section;
}
