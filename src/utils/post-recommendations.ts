import type { Post } from '~/types';

const key = (text = '') => text.normalize('NFKC').trim().toLowerCase();
const segmenter = new Intl.Segmenter('zh', { granularity: 'word' });
const ignore = new Set([
  '的',
  '了',
  '和',
  '是',
  '一个',
  '如何',
  '什么',
  '为什么',
  'and',
  'the',
  'for',
  'with',
  'from',
  'how',
  'to',
]);
function terms(text: string) {
  const words = new Set<string>();
  for (const { segment, isWordLike } of segmenter.segment(key(text))) {
    if (isWordLike && segment.length > 1 && !ignore.has(segment) && !/^\d+$/.test(segment)) words.add(segment);
  }
  return words;
}
function overlap(a: Set<string>, b: Set<string>) {
  let shared = 0;
  for (const item of a) if (b.has(item)) shared++;
  return shared;
}

export function eligiblePosts(posts: Post[], current: Post) {
  return posts.filter((post) => post.id !== current.id && !post.protection && !post.draft);
}

// Freshness breaks close ties. It cannot make unrelated posts eligible.
export function rankPosts(posts: Post[], current: Post, count: number, mode: 'smart' | 'taxonomy', now = Date.now()) {
  if (count <= 0) return [];
  const normalize = mode === 'smart' ? key : (value = '') => value.trim();
  const tags = (post: Post) => new Set(post.tags?.map((tag) => normalize(tag.title)).filter(Boolean));
  const category = normalize(current.category?.title);
  const currentTags = tags(current);
  const title = mode === 'smart' ? terms(current.title) : new Set<string>();
  const matches: { post: Post; score: number }[] = [];
  for (const post of eligiblePosts(posts, current)) {
    const same = Number(!!category && normalize(post.category?.title) === category);
    const otherTags = tags(post);
    const common = overlap(currentTags, otherTags);
    let score = same * 5 + common;
    if (mode === 'smart') {
      const other = terms(post.title);
      const commonWords = overlap(title, other);
      if (!same && !common && !commonWords) continue;
      const age = Math.max(0, (now - +post.publishDate) / 86400000);
      score =
        same +
        (4 * common) / (currentTags.size + otherTags.size - common || 1) +
        (3 * commonWords) / (title.size + other.size - commonWords || 1) +
        0.35 * 2 ** (-age / 180);
    }
    if (score > 0) matches.push({ post, score });
  }
  return matches
    .sort(
      (a, b) => b.score - a.score || +b.post.publishDate - +a.post.publishDate || a.post.id.localeCompare(b.post.id)
    )
    .slice(0, count)
    .map(({ post }) => post);
}
