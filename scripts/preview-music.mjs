// Read local preview tracks on demand. Neither the build nor the starter ZIP
// needs access to the listener's music folder.
import { closeSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { parse, parseFragment, serializeOuter } from 'parse5';
import sirv from 'sirv';

const prefix = '/__awai-audio/';
const clean = (name) =>
  name
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s、,._-]/gu, '');

function hasAudioHeader(file, ext) {
  const fd = openSync(file, 'r');
  const head = Buffer.alloc(12);
  try {
    if (readSync(fd, head) !== 12) return false;
  } finally {
    closeSync(fd);
  }
  const tag = head.toString('latin1');
  if (ext === '.mp3' || ext === '.aac') return tag.startsWith('ID3') || (head[0] === 255 && (head[1] & 224) === 224);
  if (ext === '.wav') return tag.startsWith('RIFF') && tag.endsWith('WAVE');
  if (ext === '.m4a') return tag.slice(4, 8) === 'ftyp';
  if (ext === '.flac') return tag.startsWith('fLaC');
  return ['.ogg', '.opus'].includes(ext) && tag.startsWith('OggS');
}

function readPlaylist(folder, covers) {
  const list = JSON.parse(readFileSync(join(folder, 'playlist.json'), 'utf8').replace(/^\uFEFF/, ''));
  const files = readdirSync(folder, { withFileTypes: true }).filter(
    (file) => file.isFile() && /\.(mp3|m4a|aac|flac|wav|ogg|opus)$/i.test(file.name)
  );
  const tracks = new Map();
  for (const [index, { title, artist = '', aliases = [], cover }] of list.entries()) {
    const names = [title, artist + title, title + artist, ...aliases].map(clean);
    const match = files.findIndex(({ name }) => {
      const ext = extname(name);
      return names.includes(clean(name.slice(0, -ext.length))) && hasAudioHeader(join(folder, name), ext.toLowerCase());
    });
    if (match === -1) continue;
    const [{ name }] = files.splice(match, 1);
    const src = prefix + String(index + 1).padStart(2, '0') + extname(name).toLowerCase();
    tracks.set(src, { name, track: { title, artist, src, cover: covers.get(cover) } });
  }
  return tracks;
}

function find(el, attr, value) {
  if (el.attrs?.some((a) => a.name === attr && (value === undefined || a.value === value))) return el;
  for (const child of el.childNodes || []) {
    const hit = find(child, attr, value);
    if (hit) return hit;
  }
}

// Preserve the rest of the Astro document byte for byte, including inline scripts.
function withTracks(html, tracks) {
  const root = find(parse(html, { sourceCodeLocationInfo: true }), 'id', 'aw-widgets');
  const data = root?.attrs.find((a) => a.name === 'data-config');
  const queue = root && find(root, 'id', 'aw-queue');
  if (!queue || !data) return html;
  const config = JSON.parse(data.value);
  config.music.tracks = tracks;
  data.value = JSON.stringify(config);
  find(root, 'data-title').childNodes[0].value = tracks[0].title;
  find(root, 'data-artist').childNodes[0].value = tracks[0].artist;
  const template = serializeOuter(queue.childNodes.find((el) => el.tagName === 'li'));
  queue.childNodes = tracks.map(({ title, artist }, i) => {
    const item = parseFragment(template).childNodes[0];
    item.parentNode = queue;
    const button = find(item, 'data-queue-index');
    button.attrs.find((a) => a.name === 'data-queue-index').value = String(i);
    const cells = button.childNodes.filter((el) => el.tagName === 'span');
    for (const [j, text] of [String(i + 1).padStart(2, '0'), title, artist].entries())
      cells[j].childNodes[0].value = text;
    return item;
  });
  const { startOffset, endOffset } = root.sourceCodeLocation;
  return html.slice(0, startOffset) + serializeOuter(root) + html.slice(endOffset);
}

export function previewMusic(site, folder, origin) {
  const audio = sirv(folder, { dev: true, extensions: [] });
  const covers = new Map();
  for (const dir of ['media', '_astro']) {
    for (const name of readdirSync(join(site, 'zh', dir))) {
      const key = name.split('.')[0];
      if (name.endsWith('.webp') && !covers.has(key)) covers.set(key, '/zh/' + dir + '/' + name);
    }
  }
  return (req, res, pathname) => {
    const song = pathname.startsWith(prefix);
    if (!song && !/\/(?:index\.html)?$/.test(pathname)) return false;
    if (req.headers.host !== origin.host || !['GET', 'HEAD'].includes(req.method)) return false;
    if (song && req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site']))
      return false;
    try {
      const playlist = readPlaylist(folder, covers);
      if (!playlist.size) return false;
      if (song) {
        const entry = playlist.get(pathname);
        if (!entry) return false;
        res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        req.url = '/' + encodeURIComponent(entry.name);
        audio(req, res);
        return true;
      }
      const page = resolve(site, '.' + decodeURIComponent(pathname).replace(/\/$/, '/index.html'));
      if (!page.startsWith(site + sep) || !statSync(page, { throwIfNoEntry: false })?.isFile()) return false;
      const html = withTracks(
        readFileSync(page, 'utf8'),
        Array.from(playlist.values(), (x) => x.track)
      );
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : html);
      return true;
    } catch (error) {
      if (error.code !== 'ENOENT') console.warn('Local playlist:', error.message);
      return false;
    }
  };
}
