// Configure only the isolated demo checkout. No service address is kept in
// the repository, the handbook, the starter ZIP or ordinary blog builds.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function checkURL(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('The demo requires a public HTTPS service URL');
  }
  return url.href;
}

export function configureDemo(folder) {
  const path = join(folder, 'site/services.ts');
  let services = readFileSync(path, 'utf8');
  const replace = (key, value) => {
    if (services.split(key).length !== 2) throw new Error('Missing or ambiguous demo setting: ' + key);
    services = services.replace(key, () => value);
  };
  const endpoint = process.env.AWAI_DEMO_TWIKOO?.trim();
  if (endpoint) {
    checkURL(endpoint);
    replace("envId: ''", 'envId: ' + JSON.stringify(endpoint));
    // Ship the same verified SDK as the old Pages guestbook.
    const version = '2.0.17';
    const archive = execFileSync(
      'curl',
      [
        '--fail',
        '--silent',
        '--show-error',
        '--retry',
        '3',
        '--max-time',
        '30',
        'https://registry.npmjs.org/twikoo/-/twikoo-' + version + '.tgz',
      ],
      { maxBuffer: 2 * 1024 * 1024 }
    );
    const expected = 'f61f3c0b393bbc99c1a434000610b1253afc163d6c639aafc8627cb0015bf46f';
    if (createHash('sha256').update(archive).digest('hex') !== expected) throw new Error('Unexpected Twikoo package');
    const dir = 'vendor/twikoo/' + version;
    const target = join(folder, 'public', dir);
    mkdirSync(target, { recursive: true });
    for (const file of ['dist/twikoo.min.js', 'LICENSE']) {
      writeFileSync(
        join(target, file.split('/').pop()),
        execFileSync('tar', ['-xzOf', '-', 'package/' + file], { input: archive })
      );
    }
    replace('https://cdn.jsdelivr.net/npm/twikoo@' + version + '/dist/twikoo.min.js', '/' + dir + '/twikoo.min.js');
  }
  const analytics = process.env.AWAI_DEMO_UMAMI?.trim();
  if (analytics) {
    const { scriptUrl, websiteId } = JSON.parse(analytics);
    if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(websiteId)) throw new Error('Invalid Umami website ID');
    const options = {
      scriptUrl: checkURL(scriptUrl),
      websiteId,
      excludeSearch: true,
      keepCampaigns: true,
      doNotTrack: true,
      performance: true,
      errors: true,
    };
    replace("scriptUrl: '', websiteId: ''", '...' + JSON.stringify(options));
    cpSync(join(folder, 'scripts/demo-insights'), join(folder, 'site/extensions'), {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
  }
  writeFileSync(path, services);
}

// A linked article is a small, explicit export from a published site. Keep it
// out of the Git archive, and keep the browser's same-origin restriction.
export function copyPublishedArticle(out) {
  const root = process.env.AWAI_DEMO_ARTICLE_DIR;
  if (!root) return;
  const base = realpathSync(root);
  const published = (path) => {
    const file = join(base, path);
    if (realpathSync(file) !== file) throw new Error('Expected a regular file inside the published site');
    return readFileSync(file);
  };
  const { markdown, images = {} } = JSON.parse(published('api/awai-preview.json').toString('utf8'));
  if (typeof markdown !== 'string' || !markdown.trim() || Object.keys(images).length > 40)
    throw new Error('Invalid public sample');
  const dir = 'media/linked-post';
  mkdirSync(join(out, dir), { recursive: true });
  const local = Object.create(null);
  for (const [name, src] of Object.entries(images)) {
    if (
      typeof src !== 'string' ||
      !/^\/_astro\/[\w.-]+\.webp$/.test(src) ||
      !/^[\w.-]+\.(?:webp|png|jpe?g|avif|gif)$/i.test(name)
    )
      throw new Error('Only selected, built images can be shared');
    const file = src.split('/').pop();
    const bytes = published(src.slice(1));
    if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP')
      throw new Error('Expected WebP');
    writeFileSync(join(out, dir, file), bytes);
    local[name] = '/' + dir + '/' + file;
  }
  writeFileSync(join(out, 'api/awai-preview.json'), JSON.stringify({ markdown, images: local }));
}
