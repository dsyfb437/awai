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
  set(['apps', 'blog', 'list', 'showDescription'], !data.intro && !!data.description);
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
  if (data.intro) {
    const intro = dump(
      { title: data.author || data.name, description: data.description },
      { lineWidth: -1, forceQuotes: true, noRefs: true, quotingType: '"' }
    );
    out['site/home.md'] = strToU8('---\n' + intro + '---\n');
  }
  if (data.avatar) out['public/images/avatar.png'] = [new Uint8Array(await data.avatar.arrayBuffer()), { level: 0 }];
  const used = new Set<string>();
  let remaining = 40 * 1024 * 1024;
  for (const post of data.posts) remaining = await articleFiles(post, articleName(post, used), data, out, remaining);
  out['START.md'] = strToU8(
    [
      copyText('# 在本机打开博客', '# Open your blog locally'),
      '',
      copyText(
        '请使用 Node.js 24。在这个目录打开终端，依次运行以下命令。',
        'Use Node.js 24. In this directory, open a terminal and run these commands.'
      ),
      '',
      '~~~sh',
      'npm ci',
      data.posts.some((p) => !data.publish || p.draft) ? 'npm run dev:drafts' : 'npm run dev',
      '~~~',
      '',
      copyText(
        '已经应用在线向导的设置，可以直接预览。文章放在 src/content/posts/，配图就在文章的目录里。',
        'Your site is ready to preview. Posts live in src/content/posts/ with their images.'
      ),
      copyText(
        '普通预览用 npm run dev。草稿要发表时，在文章开头把 draft 改为 false。公开仓库中的草稿源码和图片也能被别人看到。',
        'Run npm run dev for ordinary previews. Change draft to false in a post to publish it. Drafts and pictures in a public repository are visible in the source.'
      ),
      copyText(
        '发布前运行 npm run doctor，按[部署指南](docs/guide/deployment.md)核对域名、文章链接和订阅。',
        'Run npm run doctor and follow the [deployment guide](docs/en/guide/deployment.md). Check your public address, article links and feeds.'
      ),
      copyText(
        'GitHub Pages 可以自动读取域名，其他平台请先在 site/config.yaml 填好 site.site 和 site.base。',
        'GitHub Pages reads its own domain. For other hosts fill in site.site and site.base in site/config.yaml first.'
      ),
      '',
    ].join('\n')
  );
  return zipSync({ awai: out }, { level: 5 });
}
