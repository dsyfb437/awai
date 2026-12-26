import { copyText, setEnglish } from './copy.ts';
import type { Starter } from './files';
import { makeBlog } from './starter';

self.onmessage = async ({
  data,
}: {
  data: { english: boolean; url: string; fallback?: string; version: string; site: Starter };
}) => {
  setEnglish(data.english);
  try {
    const request = (url: string) => fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
    let response = await request(data.url);
    // A local Astro preview doesn't normally include the release archive.
    if (data.fallback && (response.status === 404 || response.headers.get('content-type')?.includes('text/html'))) {
      response = await request(data.fallback);
    }
    if (!response.ok)
      throw new Error(copyText('模板下载失败，请稍后重试。', 'Could not download the template. Try again later.'));
    const zip = await makeBlog(new Uint8Array(await response.arrayBuffer()), data.version, data.site);
    self.postMessage({ zip }, { transfer: [zip.buffer] });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : copyText('请稍后再次下载。', 'Try downloading again later.'),
    });
  }
};
