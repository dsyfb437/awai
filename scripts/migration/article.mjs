import path from 'node:path';
import { slug } from 'github-slugger';
import { CORE_SCHEMA, load } from 'js-yaml';
import { calendarParts } from '../../src/utils/post-date.ts';
import { postPermalink } from '../../src/utils/blog-routes.ts';

// Never echo a YAML parser's source excerpt into the migration report.
export function yamlObject(source) {
  try {
    const value = load(source, { schema: CORE_SCHEMA });
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {
    // The input can include credentials, even in comments.
  }
  throw new Error('无法读取 YAML，请检查字段、日期和缩进');
}

function split(source, hexo) {
  const text = source.replace(/^\uFEFF/, '');
  const marker = hexo && /^;;;[ \t]*\r?\n/.test(text) ? ';;;' : '---';
  const open = text.match(/^(---|;;;)[ \t]*\r?\n/);
  if ((!open && !hexo) || (open && open[1] !== marker)) throw new Error('缺少文章头或格式不受支持');
  const rest = open ? text.slice(open[0].length) : text;
  const end = (marker === ';;;' ? /^;;;[ \t]*(?:\r?\n|$)/m : /^---[ \t]*(?:\r?\n|$)/m).exec(rest);
  if (!end) throw new Error('文章头缺少结束标记');
  let head = rest.slice(0, end.index);
  if (marker === ';;;' && !head.trim().startsWith('{')) head = '{' + head + '}';
  return { meta: yamlObject(head), body: rest.slice(end.index + end[0].length) };
}

const day = /^\d{4}-\d\d-\d\d$/;
function wallClock(date, zone) {
  const { year, month, day, hour, minute, second } = calendarParts(date, zone);
  return year + '-' + month + '-' + day + 'T' + hour + ':' + minute + ':' + second;
}

// Offset-free Hexo dates are wall-clock times in the source blog's time zone.
// Test the offsets on both sides of a possible daylight-saving transition.
function dateValue(raw, zone) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  const match = /^(\d{4}-\d\d-\d\d)(?:[ T](\d\d:\d\d)(?::(\d\d)(\.\d+)?)?(?:\s*(Z|[+-]\d\d:?\d\d))?)?$/i.exec(value);
  const bad = new Error('日期不明确或无效，请补上日期或带时区的时间');
  if (!match || !Number.isFinite(Date.parse(match[1])) || new Date(match[1]).toISOString().slice(0, 10) !== match[1])
    throw bad;
  if (day.test(value)) return value;
  const stamp = match[1] + 'T' + match[2] + ':' + (match[3] ?? '00');
  const time = stamp + (match[4] ?? '');
  const ms = Date.parse(time + (match[5] || 'Z'));
  if (!Number.isFinite(ms) || match[2].startsWith('24:')) throw bad;
  if (match[5]) return new Date(ms).toISOString();
  const candidates = new Set();
  for (const delta of [-86400000, 0, 86400000]) {
    const anchor = Math.floor((ms + delta) / 1000) * 1000;
    const offset = Date.parse(wallClock(new Date(anchor), zone) + 'Z') - anchor;
    const instant = new Date(ms - offset);
    if (wallClock(instant, zone) === stamp) candidates.add(instant.toISOString());
  }
  if (candidates.size !== 1) throw bad;
  return [...candidates][0];
}

function checkVisibility(meta, hexo, folder) {
  for (const key of Object.keys(meta)) {
    const name = key.replace(/[-_]/g, '').toLowerCase();
    if (
      /^(?:password|passwd|encrypt|protected|private|hidden|hide|secret|unlisted|locked|access|restricted|isprivate|ishidden|confidential|decrypt)/.test(
        name
      ) &&
      ![false, '', null].includes(meta[key])
    )
      throw new Error('可能有口令、加密或可见性限制，保留在原站等待核对');
    if (
      /^(?:draft|isdraft|publish|published|ispublished|visible|visibility|status)$/.test(name) &&
      !['draft', 'isDraft', 'publish', 'published', 'isPublished', 'visible', 'visibility', 'status'].includes(key)
    )
      throw new Error('请检查发布状态字段的拼写');
  }
  if (Object.hasOwn(meta, 'status') && !['published', 'public', 'draft'].includes(meta.status))
    throw new Error('发布状态不明确');
  if (Object.hasOwn(meta, 'visibility') && meta.visibility !== 'public') throw new Error('可见范围不明确');
  for (const key of ['draft', 'published', 'publish', 'isDraft', 'isPublished', 'visible']) {
    if (!Object.hasOwn(meta, key) || (!hexo && key === 'published')) continue;
    if (typeof meta[key] !== 'boolean') throw new Error(key + ' 必须是明确的布尔值');
  }
  if (meta.visible === false) throw new Error('原文设置为不可见');
  return (
    folder === '_drafts' ||
    meta.status === 'draft' ||
    meta.draft === true ||
    meta.isDraft === true ||
    meta.publish === false ||
    meta.isPublished === false ||
    (hexo && meta.published === false)
  );
}

export function safeId(value) {
  if (
    typeof value !== 'string' ||
    !value ||
    value
      .split('/')
      .some(
        (part) => !part || /^[.]|[.]$|[\s\\%?:*"<>\p{Cc}|#]|^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/iu.test(part)
      ) ||
    /^examples(?:\/|$)/i.test(value)
  )
    throw new Error('slug 不能安全地作为文件路径，或落在保留的 examples 目录中');
  return value;
}
export const fileId = (file) =>
  file
    .replace(/\.mdx?$/i, '')
    .split('/')
    .map((part) => slug(part))
    .join('/')
    .replace(/\/index$/, '');
export const normalized = (name) => name.normalize('NFC').toLowerCase().replace(/\/+$/, '');
export function pathName(base, route, slash = true) {
  const result = '/' + [base, route].join('/').split('/').filter(Boolean).join('/');
  return result === '/' || !slash ? result : result + '/';
}

function hexoPath(meta, options, stem, data) {
  const template = meta.permalink ?? options.hexoConfig.permalink ?? ':year/:month/:day/:title/';
  if (typeof template !== 'string' || !template || /[?#\\]|^\w+:\/\//.test(template)) return null;
  const p = calendarParts(new Date(data.published), options.zone, day.test(data.published));
  const values = {
    ...p,
    i_month: String(+p.month),
    i_day: String(+p.day),
    title: meta.slug || stem,
    name: path.posix.basename(stem),
    lang: meta.lang,
    abbrlink: meta.abbrlink,
  };
  let unknown = false;
  const route = template.replace(/:([a-zA-Z_]\w*)/g, (_, name) => {
    if (!Object.hasOwn(values, name) || !['number', 'string'].includes(typeof values[name])) {
      unknown = true;
      return '';
    }
    return String(values[name]);
  });
  if (unknown || /(?:^|\/)\.\.?(?:\/|$)/.test(route)) return null;
  return pathName(options.base, route, route.endsWith('/'));
}

function names(value, key) {
  const items = value == null ? [] : Array.isArray(value) ? value : [value];
  if (items.some((item) => !['number', 'string'].includes(typeof item))) throw new Error(key + ' 应为文字或列表');
  return [...new Set(items.map((item) => String(item).trim()).filter(Boolean))];
}

const strings = ['author', 'description', 'imageAlt', 'lang', 'series', 'licenseName', 'licenseUrl', 'sourceLink'];
const flags = ['comment', 'pinned', 'imageCaptions'];
const known = new Set([
  ...strings,
  ...flags,
  'published',
  'date',
  'updated',
  'slug',
  'title',
  'tags',
  'category',
  'categories',
  'draft',
  'publish',
  'isDraft',
  'isPublished',
  'password',
  'passwordHint',
  'cover',
  'image',
  'seriesOrder',
  'comments',
  'permalink',
  'abbrlink',
  'layout',
  'outdatedAfterDays',
  'sticky',
  'top',
  'excerpt',
]);
export function article(source, entry, options) {
  const hexo = options.from === 'hexo';
  const { meta, body } = split(source, hexo);
  const draft = checkVisibility(meta, hexo, entry.folder);
  if (typeof meta.title !== 'string' || !meta.title.trim()) throw new Error('缺少标题');
  if (hexo && meta.layout && !['post', 'draft'].includes(meta.layout))
    throw new Error('只迁移文章，其他布局请单独处理');
  const stem = entry.name.replace(/\.md$/i, '');
  const id = safeId(meta.slug ?? fileId(entry.name));
  const data = {
    title: meta.title,
    slug: id,
    published: dateValue(hexo ? meta.date : meta.published, options.zone),
    draft: draft || meta.layout === 'draft',
  };
  // Awai publishes every non-draft, including future-dated posts.
  if (
    !data.draft &&
    (day.test(data.published)
      ? data.published > wallClock(new Date(), options.zone).slice(0, 10)
      : Date.parse(data.published) > Date.now())
  )
    throw new Error('发布日期尚未到，请核对原站定时发布设置，或先标为草稿');
  if (meta.updated != null) data.updated = dateValue(meta.updated, options.zone);
  if (meta.tags != null) data.tags = names(meta.tags, 'tags');
  const category = meta.category ?? meta.categories;
  if (category != null) {
    if (Array.isArray(category) && category.some(Array.isArray)) throw new Error('有多条分类路径，请选定一个主分类');
    data.category = names(category, 'category').join('/');
  }
  const fields = {
    ...meta,
    comment: meta.comment ?? meta.comments,
    description: meta.description ?? meta.excerpt,
    pinned: meta.pinned ?? (meta.sticky != null || meta.top != null ? Boolean(meta.sticky ?? meta.top) : undefined),
  };
  for (const key of [...strings, ...flags, 'seriesOrder', 'outdatedAfterDays']) {
    const value = fields[key];
    if (value == null || value === '') continue;
    if (
      strings.includes(key)
        ? typeof value !== 'string'
        : flags.includes(key)
          ? typeof value !== 'boolean'
          : !Number.isSafeInteger(value)
    )
      throw new Error(key + ' 的类型需要核对');
    data[key] = value;
  }
  if (data.sourceLink && !/^https?:\/\//i.test(data.sourceLink)) throw new Error('请将 sourceLink 写成完整网址');
  const image = meta.image || meta.cover;
  if (image && typeof image !== 'string') throw new Error('封面字段不是单个路径');
  if (image) data.image = image;
  const oldPath = hexo ? hexoPath(meta, options, stem, data) : pathName(options.base, 'posts/' + id);
  const target = options.target;
  const route = postPermalink(target.APP_BLOG.post.permalink, target.SITE.timeZone, id, {
    published: new Date(data.published),
    publishedDay: day.test(data.published),
    category: data.category,
  });
  const notes = [];
  if (!oldPath) notes.push('旧站使用了无法推导的固定链接，请对照原站网址');
  if (!hexo && meta.permalink) notes.push('自定义 permalink 请按原站实际地址核对');
  const extra = Object.keys(meta).filter((key) => !known.has(key));
  if (extra.length) notes.push('未自动迁移的字段 ' + extra.join('、'));
  return {
    ...entry,
    data,
    body,
    id,
    oldPath,
    notes,
    route,
    targetPath: pathName(target.SITE.base, route, target.SITE.trailingSlash),
  };
}
