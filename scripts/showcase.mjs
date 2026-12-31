// Separate static roots for the official demo and handbook. An ordinary
// "npm run build" still follows the blog owner's site/config.yaml.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { unzipSync, zipSync } from 'fflate';
import sirv from 'sirv';
import { siteOrigin } from '../vendor/showcase.ts';
import { configureDemo, copyPublishedArticle } from './showcase-services.mjs';
import { previewMusic } from './preview-music.mjs';

const action = process.argv[2];
const repo = process.cwd();
const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
const cli = resolve('node_modules/astro/bin/astro.mjs');

async function starter() {
  // An official build ships the committed, unconfigured starter, never local
  // settings, ignored files, deployment variables or the populated demo.
  if (existsSync('.git')) {
    return execFileSync('git', ['archive', '--format=zip', 'HEAD'], { maxBuffer: 8 * 1024 * 1024 });
  }
  const sha = process.env.VERCEL_GIT_COMMIT_SHA || '';
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('Build the demo in a Git checkout or a Vercel Git deployment.');
  const res = await fetch('https://codeload.github.com/dsyfb437/awai/zip/' + sha);
  if (!res.ok) throw new Error('Cannot read source for ' + sha);
  const files = unzipSync(new Uint8Array(await res.arrayBuffer()));
  const prefix = 'awai-' + sha + '/';
  const contents = Object.entries(files).filter(([key]) => key.startsWith(prefix) && !key.endsWith('/'));
  return zipSync(Object.fromEntries(contents.map(([key, bytes]) => [key.slice(prefix.length), bytes])), { level: 6 });
}

function build(kind, cwd) {
  const output = join(repo, 'dist-' + kind);
  execFileSync(process.execPath, [cli, 'build', '--force', '--outDir', output], {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, AWAI_EDITION: '', AWAI_SHOWCASE: kind, AWAI_LOCAL_TEMPLATE: '1', AWAI_TRY_ARTICLE: '' },
  });
  for (const lang of ['zh-CN', 'en']) {
    const asset = (kind === 'docs' ? 'docs' : 'awai') + (lang === 'en' ? '-en' : '') + '.png';
    cpSync(join(cwd, 'docs/preview', asset), join(output, 'awai-' + lang + '.png'));
  }
  cpSync(join(output, 'awai-zh-CN.png'), join(output, 'awai.png'));
  return output;
}

async function demo() {
  const zip = await starter();
  const files = unzipSync(zip);
  if (
    JSON.parse(new TextDecoder().decode(files['package.json'])).version !== version ||
    !files['.github/workflows/pages.yml'] ||
    !files['package-lock.json']
  ) {
    throw new Error('The starter and working tree must be from the same version. Commit the release first.');
  }
  const cache = resolve('.astro');
  mkdirSync(cache, { recursive: true });
  const sandbox = mkdtempSync(join(cache, 'official-demo-'));
  try {
    for (const [path, content] of Object.entries(files)) {
      if (path.endsWith('/')) continue;
      const where = resolve(sandbox, path);
      if (!where.startsWith(sandbox + sep)) throw new Error('Invalid source path');
      mkdirSync(dirname(where), { recursive: true });
      writeFileSync(where, content);
    }
    symlinkSync(resolve('node_modules'), join(sandbox, 'node_modules'), 'junction');
    configureDemo(sandbox);
    for (const [from, to] of [
      ['widgets.ts', 'site/widgets.ts'],
      ['audio', 'public/audio'],
      ['AfterPost.astro', 'site/extensions/AfterPost.astro'],
    ])
      cpSync(join(sandbox, 'scripts/demo-widgets', from), join(sandbox, to), { recursive: true });
    const out = build('demo', sandbox);
    await copyPublishedArticle(out);
    writeFileSync(join(out, 'setup', 'awai-v' + version + '.zip'), zip);
    return out;
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
}

function serve(kind) {
  const origin = new URL(siteOrigin(kind));
  if (origin.protocol !== 'http:' || !origin.port) throw new Error('Use local HTTP addresses with ports for preview.');
  const dir = resolve('dist-' + kind);
  if (!existsSync(join(dir, 'index.html'))) throw new Error('Run npm run build:' + kind + ' first.');
  const files = sirv(dir, { dev: true, etag: true });
  const music =
    kind === 'demo' && process.env.AWAI_PREVIEW_MUSIC
      ? previewMusic(dir, resolve(process.env.AWAI_PREVIEW_MUSIC), origin)
      : undefined;
  const app = createServer((req, res) => {
    const pathname = new URL(req.url, origin).pathname;
    if (!pathname.endsWith('/') && !pathname.includes('.') && existsSync(join(dir, pathname, 'index.html'))) {
      res.writeHead(308, { Location: pathname + '/' + new URL(req.url, origin).search }).end();
      return;
    }
    if (music?.(req, res, pathname)) return;
    files(req, res, () => {
      res.writeHead(404, { 'Content-Type': 'text/html;charset=utf-8' });
      res.end(readFileSync(join(dir, pathname.startsWith('/en/') ? 'en/404.html' : '404.html')));
    });
  });
  app.listen(Number(origin.port), origin.hostname.replace(/^\[|\]$/g, ''), () => console.log(kind, origin.href));
}

// These routes belong only to the two official sites. A root vercel.json
// would also change the routing of every blog created from the template.
function vercelOutput(out) {
  const dir = resolve('.vercel/output');
  rmSync(join(dir, 'static'), { recursive: true, force: true });
  cpSync(out, join(dir, 'static'), { recursive: true });
  const routes = [
    {
      src: '^/(?:en/)?_astro/(.*)$',
      headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
      continue: true,
    },
    ...(action === 'demo'
      ? [
          {
            src: '^/setup/awai-v[^/]+[.]zip$',
            headers: { 'Access-Control-Allow-Origin': '*', 'Content-Disposition': 'attachment' },
            continue: true,
          },
        ]
      : []),
    { handle: 'filesystem' },
    { src: '^/en/(.*)$', status: 404, dest: '/en/404.html' },
    { src: '^/(.*)$', status: 404, dest: '/404.html' },
  ];
  writeFileSync(join(dir, 'config.json'), JSON.stringify({ version: 3, routes }));
}

if (action === 'demo' || action === 'docs') {
  const out = action === 'demo' ? await demo() : build('docs', repo);
  if (process.env.VERCEL === '1') vercelOutput(out);
} else if (action === 'preview') {
  serve('demo');
  serve('docs');
} else throw new Error('Choose demo, docs or preview.');
