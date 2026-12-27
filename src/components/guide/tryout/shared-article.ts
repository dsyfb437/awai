import { imageName, imagePattern } from './files.ts';

// Only an explicitly published, same-origin example is eligible. Nothing in
// location.hash, dropped Markdown or its image references becomes a request.
function asset(value: unknown, suffix: RegExp) {
  if (typeof value !== 'string' || !/^\/(?!\/)[\w./-]+$/.test(value) || !suffix.test(value) || value.includes('..'))
    throw new Error('Invalid sample path');
  return value;
}

export async function sharedArticle(path: string, signal: AbortSignal) {
  const response = await fetch(asset(path, /\.json$/), {
    mode: 'same-origin',
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
  });
  if (!response.ok || !/^application\/json\b/i.test(response.headers.get('content-type') ?? ''))
    throw new Error('Sample unavailable');
  const { markdown, images = {} } = await response.json();
  if (
    typeof markdown !== 'string' ||
    !markdown.trim() ||
    typeof images !== 'object' ||
    !images ||
    Array.isArray(images)
  )
    throw new Error('Invalid sample');
  const pictures = new Map<string, string>();
  for (const [name, url] of Object.entries(images)) {
    const key = imageName(name);
    if (pictures.size >= 40 || !imagePattern.test(name) || !key || pictures.has(key)) throw new Error('Invalid image');
    pictures.set(key, asset(url, imagePattern));
  }
  return { file: new File([markdown], 'sample.md'), pictures };
}
