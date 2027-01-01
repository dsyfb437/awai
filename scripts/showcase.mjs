// Separate static roots for the official demo and handbook. An ordinary
// "npm run build" still follows the blog owner's site/config.yaml.
import { execFileSync, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { unzipSync, zipSync } from 'fflate';
import sirv from 'sirv';
import { siteOrigin, publishedStarter } from '../vendor/showcase.ts';
import { configureDemo, copyPublishedArticle } from './showcase-services.mjs';
import { homeHeaders, homeLocale, legacySource, siteRoutes, starterHeaders } from './showcase-routes.mjs';
import { previewMusic } from './preview-music.mjs';

const action = process.argv[2];
const repo = process.cwd();
const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
const cli = resolve('node_modules/astro/bin/astro.mjs');

async function sourceZip(revision = '') {
  // Never include local settings, ignored files or deployment variables.
  if (existsSync('.git') && (!revision || spawnSync('git', ['cat-file', '-e', revision]).status === 0)) {
    return execFileSync('git', ['-c', 'core.autocrlf=false', 'archive', '--format=zip', revision || 'HEAD'], {
      env: { ...process.env, TZ: 'UTC' },
      maxBuffer: 8 * 1024 * 1024,
    });
  }
  // Shallow checkouts may omit the published starter even when HEAD is present.
  const sha = revision || process.env.VERCEL_GIT_COMMIT_SHA || '';
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('Build the demo in a Git checkout or a Vercel Git deployment.');
  const res = await fetch('https://codeload.github.com/dsyfb437/awai/zip/' + sha);
  if (!res.ok) throw new Error('Cannot read source for ' + sha);
  const files = unzipSync(new Uint8Array(await res.arrayBuffer()));
  const prefix = 'awai-' + sha + '/';
  const contents = Object.entries(files).filter(([key]) => key.startsWith(prefix) && !key.endsWith('/'));
  return zipSync(Object.fromEntries(contents.map(([key, bytes]) => [key.slice(prefix.length), bytes])), { level: 6 });
}

function sharedFiles(output, kind) {
  // Keep the original public feeds, widget assets and SDK usable by readers
  // with saved URLs. HTML pages themselves only live under /zh/ and /en/.
  const zh = join(output, 'zh');
  if (kind === 'demo') {
    for (const name of ['favicon.svg', 'rss.xml', 'atom.xml', 'feeds', 'audio', 'media', 'vendor', 'llms.txt']) {
      if (existsSync(join(zh, name))) cpSync(join(zh, name), join(output, name), { recursive: true });
    }
  }
  const sitemap = (lang) => readFileSync(join(output, lang, 'sitemap-index.xml'), 'utf8');
  const entries = sitemap('en').match(/<sitemap>[\s\S]*?<\/sitemap>/g) ?? [];
  writeFileSync(
    join(output, 'sitemap-index.xml'),
    sitemap('zh').replace('</sitemapindex>', () => entries.join('') + '</sitemapindex>')
  );
  const robots = readFileSync(join(zh, 'robots.txt'), 'utf8')
    .replace(/^Sitemap:.*$/gm, '')
    .trimEnd();
  writeFileSync(join(output, 'robots.txt'), robots + '\n\nSitemap: ' + siteOrigin(kind) + '/sitemap-index.xml\n');
}

function build(kind, cwd) {
  const output = join(repo, 'dist-' + kind);
  rmSync(output, { recursive: true, force: true });
  for (const lang of ['zh', 'en']) {
    execFileSync(process.execPath, [cli, 'build', '--force', '--outDir', join(output, lang)], {
      cwd,
      stdio: 'inherit',
      env: {
        ...process.env,
        AWAI_EDITION: lang === 'en' ? lang : '',
        AWAI_SHOWCASE: kind,
        AWAI_LOCAL_TEMPLATE: '1',
        AWAI_TRY_ARTICLE: '',
      },
    });
  }
  sharedFiles(output, kind);
  for (const lang of ['zh-CN', 'en']) {
    const asset = (kind === 'docs' ? 'docs' : 'awai') + (lang === 'en' ? '-en' : '') + '.png';
    cpSync(join(cwd, 'docs/preview', asset), join(output, 'awai-' + lang + '.png'));
  }
  cpSync(join(output, 'awai-en.png'), join(output, 'awai.png'));
  return output;
}

async function demo() {
  const source = await sourceZip();
  const files = unzipSync(source);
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
    await copyPublishedArticle(join(out, 'zh'), process.env, '/zh');
    mkdirSync(join(out, 'setup'), { recursive: true });
    const download = publishedStarter ? await sourceZip(publishedStarter) : source;
    writeFileSync(join(out, 'setup', 'awai-v' + version + '.zip'), download);
    // Keep tagged starter URLs immutable. Only the opt-in preview needs newer files.
    if (publishedStarter) writeFileSync(join(out, 'setup', 'awai-main.zip'), source);
    writeFileSync(join(out, 'setup', 'awai-upgrade.mjs'), files['scripts/upgrade.mjs']);
    return out;
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
}

function serve(kind) {
  const origin = new URL(siteOrigin(kind));
  if (origin.protocol !== 'http:' || !origin.port) throw new Error('Use local HTTP addresses with ports for preview.');
  const dir = resolve('dist-' + kind);
  for (const lang of ['zh', 'en']) {
    if (!existsSync(join(dir, lang, 'index.html'))) throw new Error('Run npm run build:' + kind + ' first.');
  }
  const legacy = new RegExp(legacySource(dir));
  const files = sirv(dir, { dev: true, etag: true });
  const music =
    kind === 'demo' && process.env.AWAI_PREVIEW_MUSIC
      ? previewMusic(dir, resolve(process.env.AWAI_PREVIEW_MUSIC), origin)
      : undefined;
  const app = createServer((req, res) => {
    const { pathname, search } = new URL(req.url, origin);
    if (pathname === '/' || pathname === '/index.html') {
      const lang = homeLocale(req.headers['accept-language']);
      res.writeHead(307, { ...homeHeaders, Location: '/' + lang + '/' + search }).end();
      return;
    }
    if (kind === 'demo' && pathname === '/setup/awai.zip') {
      res.writeHead(307, starterHeaders).end();
      return;
    }
    if (!pathname.endsWith('/') && !pathname.includes('.') && existsSync(join(dir, pathname, 'index.html'))) {
      res.writeHead(308, { Location: pathname + '/' + search }).end();
      return;
    }
    if (music?.(req, res, pathname)) return;
    files(req, res, () => {
      if (legacy.test(pathname)) {
        res.writeHead(308, { Location: '/zh' + pathname + search }).end();
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/html;charset=utf-8' });
      res.end(readFileSync(join(dir, pathname.startsWith('/zh/') ? 'zh/404.html' : 'en/404.html')));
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
  const routes = siteRoutes(out, action);
  writeFileSync(join(dir, 'config.json'), JSON.stringify({ version: 3, routes }));
}

if (action === 'demo' || action === 'docs') {
  const out = action === 'demo' ? await demo() : build('docs', repo);
  if (process.env.VERCEL === '1') vercelOutput(out);
} else if (action === 'preview') {
  serve('demo');
  serve('docs');
} else throw new Error('Choose demo, docs or preview.');
