import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { glob, mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import type { UIConfig } from '../../vendor/integration/utils/configBuilder';

type Fonts = UIConfig['fonts'];

// Work from rendered pages only. Drafts, protected bodies and the contents
// of inline scripts must never affect the glyphs shipped to readers.
export function pageGlyphs(html: string, chars: Set<string>) {
  function add(text: string) {
    for (const char of text) chars.add(char);
  }
  function scan(node: DefaultTreeAdapterMap['node']) {
    if ('value' in node && node.nodeName === '#text') add(node.value);
    if ('tagName' in node) {
      if (['script', 'style', 'svg', 'template', 'noscript'].includes(node.tagName)) return;
      for (const attr of node.attrs)
        if (['placeholder', 'title', 'alt', 'aria-label'].includes(attr.name)) add(attr.value);
    }
    if ('childNodes' in node) node.childNodes.forEach(scan);
  }
  scan(parse(html));
}

const mime: Record<string, string> = {
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
};
export async function fontAssets(profile: string, fonts: Fonts, output?: string) {
  const assets = new Map<string, { type: string; data: Buffer }>();
  const chars = new Set('　，。、；：？！“”‘’（）「」《》…—·↗←→©');
  const useSubset = output && fonts.subset;
  if (useSubset) {
    for (let c = 32; c < 127; c++) chars.add(String.fromCodePoint(c));
    for await (const file of glob('**/*.html', { cwd: output }))
      pageGlyphs(await readFile(join(output, file), 'utf8'), chars);
  }
  const root = join(profile, 'fonts');
  const sources = new Map<string, string>();
  let css = '';
  for (const slot of ['body', 'heading'] as const) {
    const name = fonts[slot];
    if (!name.includes('.')) continue;
    let dest = sources.get(name);
    if (!dest) {
      const ext = extname(name).toLowerCase();
      const file = await realpath(join(root, name)).catch(() => {
        throw new Error('ui.fonts.' + slot + ' 找不到文件 ' + join(root, name));
      });
      if (!Object.hasOwn(mime, ext) || dirname(file) !== (await realpath(root)))
        throw new Error('ui.fonts.' + slot + ' 只能使用 fonts 目录内的字体文件');
      let data: Buffer = await readFile(file);
      if (useSubset) {
        // Lazy CJS loading here avoids loading HarfBuzz during default builds.
        const subset = createRequire(import.meta.url)('subset-font') as typeof import('subset-font');
        data = await subset(data, Array.from(chars).sort().join(''), { targetFormat: 'woff2' });
      }
      const suffix = useSubset ? '.woff2' : ext;
      dest = createHash('sha256').update(data).digest('hex').slice(0, 16) + suffix;
      sources.set(name, dest);
      assets.set(dest, { type: mime[suffix], data });
    }
    css += '@font-face{font-family:"Awai ' + slot + '";src:url("./' + dest + '");font-display:swap;}';
  }
  assets.set('fonts.css', { type: 'text/css; charset=utf-8', data: Buffer.from(css) });
  return assets;
}

export function localFonts(profile: string, fonts: Fonts): AstroIntegration {
  const active = fonts.body.includes('.') || fonts.heading.includes('.');
  return {
    name: 'awai-local-fonts',
    hooks: {
      'astro:server:setup': async ({ server }) => {
        if (!active) return;
        const assets = await fontAssets(profile, fonts);
        server.middlewares.use((req, res, next) => {
          const key = req.url?.split('?')[0].match(/(?:^|\/)_awai\/([^/]+)$/)?.[1];
          const asset = key && assets.get(key);
          if (!asset) return next();
          res.setHeader('Content-Type', asset.type);
          res.setHeader('Cache-Control', 'no-store');
          res.end(asset.data);
        });
      },
      'astro:build:done': async ({ dir }) => {
        if (!active) return;
        const root = fileURLToPath(dir);
        const assets = await fontAssets(profile, fonts, root);
        const target = join(root, '_awai');
        await mkdir(target, { recursive: true });
        for (const [key, { data }] of assets) await writeFile(join(target, key), data);
      },
    },
  };
}
