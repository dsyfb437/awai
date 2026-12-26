import type { RehypePlugin } from '@astrojs/markdown-remark';
import { visit } from 'unist-util-visit';

export function encodedMail(href: string) {
  if (!/^mailto:/i.test(href) || /[\r\n]/.test(href)) return;
  let address: string;
  try {
    address = decodeURIComponent(href.slice(7).split('?')[0]);
  } catch {
    return;
  }
  if (!/^[^@\s,<>]+@[^@\s,<>]+$/.test(address)) return;
  return { address, readable: address.replace('@', ' [at] '), encoded: Buffer.from(href, 'utf8').toString('base64') };
}

// Only process actual email anchors. Examples inside code and other URLs
// keep their spelling. Plain-text addresses are not a secret.
export const emailLinks: RehypePlugin = () => (tree, file) => {
  if (!/(?:^|\/)src\/content\/(?:locales\/[^/]+\/)?(?:posts|spec)\//.test(file.path.replaceAll('\\', '/'))) return;
  visit(tree, 'element', (node) => {
    const props = node.properties;
    if (node.tagName !== 'a' || typeof props.href !== 'string') return;
    const mail = encodedMail(props.href);
    if (!mail) return;
    delete props.href;
    props['data-awai-mail'] = mail.encoded;
    let visible = false;
    visit(node, 'text', (text) => {
      if (!text.value.includes(mail.address)) return;
      visible = true;
      text.value = text.value.replaceAll(mail.address, mail.readable);
    });
    // Feed readers strip CSS and scripts, so the fallback must be actual text.
    if (!visible)
      node.children.push({
        type: 'element',
        tagName: 'span',
        properties: { 'data-mail-hint': '' },
        children: [{ type: 'text', value: '（' + mail.readable + '）' }],
      });
  });
};
