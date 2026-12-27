import { copyText, setEnglish } from './copy.ts';
import { highlight } from './syntax';
import { readPost } from './parse';

self.onmessage = async ({ data }: MessageEvent<{ files: File[]; english: boolean }>) => {
  setEnglish(data.english);
  const { files } = data;
  const posts = [];
  const errors: string[] = [];
  for (const file of files) {
    try {
      const post = readPost(file.name, new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()));
      highlight(post.tokens);
      posts.push(post);
    } catch (error) {
      const reason =
        error instanceof Error && /^(?:请|Choose |Check |Try )/.test(error.message)
          ? error.message
          : copyText('无法读取，请检查编码和文件大小。', 'Could not read the file. Check its encoding and size.');
      errors.push(file.name + ' · ' + reason);
    }
  }
  self.postMessage({ posts, errors });
};
