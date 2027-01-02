import { copyText } from './copy.ts';
import { languages } from '../../../i18n/locales.ts';
import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate';
import { dump, load, JSON_SCHEMA } from 'js-yaml';
import { parseDocument, isScalar, isSeq, Scalar } from 'yaml';
import { destination, imageName, imagePattern, type Starter, type SourcePost } from './files.ts';

const photo = /\.(?:avif|gif|png|webp|jpe?g)$/i;
const windowsName = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
function articleName(post: SourcePost, used: Set<string>) {
  const stem = post.file.replace(/\.m(?:ark)?d(?:own)?$/i, '').toLowerCase();
  const base =
    /^[a-z0-9][a-z0-9_-]{0,62}$/.test(stem) && !windowsName.test(stem) && !['examples', 'index'].includes(stem)
      ? stem
      : 'post';
  let id = base;
  for (let number = 2; used.has(id); number++) id = base + '-' + number;
  used.add(id);
  return id;
}

function filesafe(value: string) {
  const path = value.replace(/^\.\//, '');
  if (
    path.length > 96 ||
    !photo.test(path) ||
    path
      .split('/')
      .some((s) => !/^[\p{L}\p{M}\p{N}_-][\p{L}\p{M}\p{N}._ -]*$/u.test(s) || /[ .]$/.test(s) || windowsName.test(s))
  )
    return;
  return path;
}

function applySettings(source: string, data: Starter) {
  const config = parseDocument(source);
  if (config.errors.length || config.getIn(['site', 'preset']) !== 'demo')
    throw new Error(copyText('模板配置不完整，请刷新后重试。', 'Incomplete template. Refresh and try again.'));
  const style = load(data.appearance, { schema: JSON_SCHEMA }) as Record<string, unknown>;
  const set = (path: string[], value: unknown) => {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      for (const [key, child] of Object.entries(value)) set([...path, key], child);
    } else {
      if (!config.hasIn(path))
        throw new Error(copyText('模板版本已更新，请刷新后重试。', 'The template has changed. Refresh and try again.'));
      config.setIn(path, Array.isArray(value) ? config.createNode(value) : value);
      // Keep the setup CLI's single-line contract, including YAML-looking names.
      const node = config.getIn(path, true);
      if (isSeq(node)) node.flow = true;
      if (isScalar(node) && typeof value === 'string') node.type = Scalar.QUOTE_DOUBLE;
    }
  };
  set([], style);
  if (data.language) {
    if (!Object.hasOwn(languages, data.language)) throw new Error('Invalid language');
    set(['i18n', 'language'], data.language);
  }
  set(['site'], {
    ...destination(data.address),
    name: data.name,
    author: data.author,
    preset: 'minimal',
    sections: data.sections,
  });
  set(['metadata', 'description'], data.description);
  set(['apps', 'blog', 'list', 'showDescription'], false);
  if (data.avatar) set(['ui', 'avatar'], 'images/avatar.png');
  return config.toString({ lineWidth: 0 });
}

// Imported content is never a file path into the template. Each document owns
// a fresh folder. Only explicitly approved local photographs can enter it.
async function articleFiles(post: SourcePost, id: string, data: Starter, out: Zippable, remaining: number) {
  if (post.restriction || !/\.(md|markdown)$/i.test(post.file))
    throw new Error(post.file + copyText(' 请在本地导入。', ' must be imported locally.'));
  const folder = 'src/content/posts/' + id + '/';
  const published = post.date || data.today;
  if (!Number.isFinite(Date.parse(published)) || new Date(published).toISOString().slice(0, 10) !== published)
    throw new Error(post.file + copyText(' 的日期无效。', ' has an invalid date.'));
  const pictures = new Set<string>();
  const take = (href: string) => {
    const key = imageName(href);
    const path = filesafe(href);
    if (!path || !key || !data.pictures.has(key))
      throw new Error(
        post.file +
          copyText(' 的 ', ' references ') +
          href.slice(0, 88) +
          copyText(
            ' 未匹配。请补选图片，使用相对路径，或取消勾选该文章。',
            ' which could not be found. Choose the image, use a relative path or deselect this post.'
          )
      );
    pictures.add(path);
    return './' + path;
  };
  for (const { href } of post.pictures) {
    if (!/^https?:\/\//i.test(href)) take(href);
  }
  const meta = {
    title: post.title,
    ...(post.lang ? { lang: post.lang } : {}),
    ...(post.translationKey ? { translationKey: post.translationKey } : {}),
    published,
    slug: id,
    draft: post.draft || !data.publish,
    ...(post.category ? { category: post.category } : {}),
    ...(post.summary ? { description: post.summary } : {}),
    ...(post.tags.length ? { tags: post.tags } : {}),
    ...(post.image ? { image: /^https?:\/\//i.test(post.image) ? post.image : take(post.image) } : {}),
  };
  for (const path of pictures) {
    const file = data.pictures.get(imageName(path))!;
    if (!imagePattern.test(file.name))
      throw new Error(copyText('请选择常用图片格式。', 'Choose a supported image type.'));
    const key = folder + path;
    if (!Object.hasOwn(out, key)) {
      remaining -= file.size;
      if (remaining < 0)
        throw new Error(
          copyText(
            '随文图片合计超过 40 MB。多篇文章共用的图片按篇计入，请减少勾选的文章。',
            'Attached images exceed 40 MB. Images used by more than one post count once per copy. Select fewer posts.'
          )
        );
      out[key] = [new Uint8Array(await file.arrayBuffer()), { level: 0 }];
    }
  }
  out[folder + 'index.md'] = strToU8(
    '---\n' +
      dump(meta, { lineWidth: -1, forceQuotes: true, noRefs: true }) +
      '---\n\n' +
      post.body.replace(/^(?:[ \t]*\n)+/, '')
  );
  return remaining;
}

export async function makeBlog(bytes: Uint8Array, version: string, data: Starter) {
  if (!data.name.trim()) throw new Error(copyText('请先填站名。', 'Enter a site name.'));
  if (bytes.length > 8 * 1024 * 1024 || bytes[0] !== 80 || bytes[1] !== 75)
    throw new Error(copyText('没有取得源码模板，请稍后重试。', 'Could not retrieve the starter. Try again later.'));
  let expanded = 0;
  const template = unzipSync(bytes, {
    filter: ({ name, originalSize }) => {
      expanded += originalSize;
      if (expanded > 20 * 1024 * 1024 || /(?:^|\/)\.\.(?:\/|$)|^\/|[\\:]/.test(name))
        throw new Error(copyText('模板文件有误，请重新下载。', 'Invalid template. Download another copy.'));
      return !name.endsWith('/');
    },
  });
  if (
    JSON.parse(strFromU8(template['package.json'])).version !== version ||
    !template['.github/workflows/pages.yml'] ||
    !template['package-lock.json']
  )
    throw new Error(
      copyText('源码版本不一致，请刷新后重试。', 'The template version has changed. Refresh and try again.')
    );
  const out: Zippable = { ...template };
  const config = 'site/config.yaml';
  out[config] = strToU8(applySettings(strFromU8(template[config]), data));
  if (data.opening && data.opening !== 'none') {
    const profile = data.opening === 'full' || data.opening === 'half';
    if (profile && !template['src/components/blog/ProfileOpening.astro'])
      throw new Error(
        copyText(
          '此模板不支持个人首屏，请刷新后重试。',
          'The starter is missing profile headers. Refresh and try again.'
        )
      );
    if (data.opening === 'shoreline' && !template['src/components/blog/Shoreline.astro'])
      throw new Error(
        copyText('此模板没有海景插画，请刷新后重试。', 'The starter is missing the shoreline. Refresh and try again.')
      );
    const background = profile ? data.background : undefined;
    async function saveBackground(blob: Blob, name: string) {
      const path = '/images/' + name + (blob.type === 'image/webp' ? '.webp' : '.png');
      out['public' + path] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
      return path;
    }
    const intro = dump(
      {
        title: data.author || data.name,
        description: data.description,
        ...(data.opening === 'shoreline' && { illustration: 'shoreline' }),
        ...(profile && {
          height: data.opening,
          ...(typeof background === 'object'
            ? {
                background: await saveBackground(background.image, 'home'),
                ...(background.dark && { backgroundDark: await saveBackground(background.dark, 'home-dark') }),
              }
            : background && background !== 'plain' && { background }),
          ...(data.avatar && { avatar: '/images/avatar.png' }),
        }),
      },
      { lineWidth: -1, forceQuotes: true, noRefs: true, quotingType: '"' }
    );
    out['site/home.md'] = strToU8('---\n' + intro + '---\n');
  }
  if (data.avatar) out['public/images/avatar.png'] = [new Uint8Array(await data.avatar.arrayBuffer()), { level: 0 }];
  const used = new Set<string>();
  let remaining = 40 * 1024 * 1024;
  let firstDraft: string | undefined;
  for (const post of data.posts) {
    const id = articleName(post, used);
    remaining = await articleFiles(post, id, data, out, remaining);
    if (!data.publish || post.draft) firstDraft ??= id;
  }
  out['START.md'] = strToU8(startGuide(data, firstDraft));
  return zipSync({ awai: out }, { level: 5 });
}

// Show one path through the downloaded site. Only use the generated, safe
// folder name here, never the title or original filename from an import.
function startGuide(data: Starter, firstDraft?: string) {
  const empty = data.posts.length === 0;
  const previewDrafts = empty || !!firstDraft;
  const draft = firstDraft ? 'src/content/posts/' + firstDraft + '/index.md' : 'src/content/posts/hello.md';
  return [
    copyText('# 在本机打开博客', '# Open your blog locally'),
    '',
    copyText(
      '站点设置已保存。在这个目录打开终端，用 [Node.js 24](https://nodejs.org/) 运行以下命令。',
      'Your settings are saved. Open a terminal in this folder and run these commands with [Node.js 24](https://nodejs.org/).'
    ),
    '',
    '~~~sh',
    'npm ci',
    ...(empty ? [copyText('npm run new-post -- hello "第一篇文章"', 'npm run new-post -- hello "First post"')] : []),
    previewDrafts ? 'npm run dev:drafts' : 'npm run dev',
    '~~~',
    '',
    previewDrafts
      ? copyText(
          '打开终端里以 `/__drafts/` 结尾的地址。编辑 `' +
            draft +
            '`，准备发表时把 `draft` 改为 `false`。公开仓库里的草稿和图片也能被读到。',
          'Open the address ending in `/__drafts/`. Edit `' +
            draft +
            '` and set `draft: false` when you’re ready. Drafts and pictures are visible in a public repository.'
        )
      : copyText(
          '打开终端里的地址，从首页点进文章。源稿在 `src/content/posts/` 下，每篇文章都有自己的文件夹。',
          'Open the address printed in the terminal and select a post on the home page. Each post has its own folder in `src/content/posts/`.'
        ),
    '',
    ...(data.opening && data.opening !== 'none'
      ? [
          copyText(
            '首页介绍和首屏样式在 `site/home.md` 里，站名和署名在 `site/config.yaml` 里。',
            'Edit your home page in `site/home.md`. The site name and author are in `site/config.yaml`.'
          ),
          '',
        ]
      : []),
    copyText(
      '按 Ctrl+C 停止预览，运行 `npm run doctor`，再按[部署指南](docs/guide/deployment.md)发布。',
      'Press Ctrl+C to stop the server. Run `npm run doctor`, then follow the [deployment guide](docs/en/guide/deployment.md).'
    ),
    '',
  ].join('\n');
}
