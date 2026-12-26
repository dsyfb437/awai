import { readPost } from './parse';

self.onmessage = async ({ data: files }: MessageEvent<File[]>) => {
  const posts = [];
  const errors: string[] = [];
  for (const file of files) {
    try {
      posts.push(readPost(file.name, new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())));
    } catch (error) {
      const reason =
        error instanceof Error && error.message.startsWith('请') ? error.message : '无法读取，请检查编码和文件大小。';
      errors.push(file.name + ' · ' + reason);
    }
  }
  self.postMessage({ posts, errors });
};
