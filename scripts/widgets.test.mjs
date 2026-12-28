import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveWidgets } from '../src/utils/widgets.ts';
import { lyricAt, parseLyrics } from '../src/utils/lyrics.ts';

const music = {
  enabled: true,
  tracks: [
    {
      title: ' A ',
      artist: 'Artist',
      src: '/test.mp3',
      lyrics: 'test.lrc',
      cover: 'https://example.com/art.webp',
      duration: 27,
    },
  ],
};

test('old sites, empty configurations and disabled widgets add nothing', () => {
  assert.equal(resolveWidgets(), undefined);
  assert.equal(resolveWidgets({}), undefined);
  assert.equal(
    resolveWidgets({ music: { ...music, enabled: false }, companion: { enabled: false, kind: 'gull' } }),
    undefined
  );
  const widget = resolveWidgets({ music, companion: { enabled: false, kind: 'spine', player: 'private.js' } });
  assert.equal(widget.companion, undefined);
  assert.ok(!JSON.stringify(widget).includes('private.js'));
});
test('deployment prefix, typed public fields and volume limits', () => {
  const config = resolveWidgets({ music: { ...music, volume: 2, token: 'private' } }, '/demo/');
  assert.equal(config.music.volume, 1);
  assert.equal(config.music.repeat, 'all');
  assert.equal(config.music.token, undefined);
  assert.deepEqual(config.music.tracks[0], {
    title: 'A',
    artist: 'Artist',
    src: '/demo/test.mp3',
    lyrics: '/demo/test.lrc',
    cover: 'https://example.com/art.webp',
    duration: 27,
  });
  assert.equal(resolveWidgets({ music }).music.tracks[0].src, '/test.mp3');
  assert.notEqual(config.key, resolveWidgets({ music }).key);
});
test('validate enabled tracks and runtime URLs at build time', () => {
  for (const src of [
    '',
    'javascript:x',
    'data:,x',
    '//example.net/file',
    '../escape',
    'safe/%2E./x',
    'http://example.net/x',
    'https://user:pw@example.net/x',
    'a\\b',
    'a\nb',
  ]) {
    assert.throws(() => resolveWidgets({ music: { enabled: true, tracks: [{ title: 'A', src }] } }));
  }
  assert.throws(() => resolveWidgets({ music: { enabled: true, tracks: [] } }));
  assert.throws(() => resolveWidgets({ music: { ...music, repeat: 'typo' } }));
  assert.throws(() => resolveWidgets({ music: { enabled: true, tracks: [{ title: ' ', src: '/x' }] } }));
  assert.throws(() => resolveWidgets({ companion: { enabled: true, kind: 'bad' } }));
  assert.throws(() => resolveWidgets({ companion: { enabled: true, kind: 'spine', idle: '  ' } }));
});
test('companion mode loads only its own configuration', () => {
  const resolve = (extra) => resolveWidgets({ companion: { enabled: true, ...extra } }, '/blog').companion;
  const gull = resolve({ kind: 'gull', messages: ['', 'Hi'], width: 999, position: 'left', model: 'not-shipped' });
  assert.equal(gull.width, 400);
  assert.equal(gull.model, undefined);
  assert.equal(gull.hideOnMobile, true);
  assert.deepEqual(gull.messages, ['Hi']);
  const live = resolve({
    kind: 'live2d',
    pixi: 'pixi.js',
    core: '/core.js',
    display: 'display.js',
    model: 'a.model3.json',
  });
  assert.equal(live.model, '/blog/a.model3.json');
  const spine = resolve({
    kind: 'spine',
    player: 's.js',
    css: 's.css',
    skeleton: 'm.skel',
    atlas: 'm.atlas',
    idle: 'rest',
    premultipliedAlpha: false,
  });
  assert.equal(spine.skeleton, '/blog/m.skel');
  assert.equal(spine.premultipliedAlpha, false);
});
test('LRC handles offsets, repeated lines, fractional seconds and seeking backwards', () => {
  const lines = parseLyrics(
    '[ti:Song]\r\n[offset:100]\r\n[00:12.345][00:01.1]Here\n[00:03.60]There\n[00:04]\n[00:77]x'
  );
  assert.equal(lines.length, 4);
  assert.equal(lyricAt(lines, 0), '');
  assert.equal(lyricAt(lines, 1), 'Here');
  assert.equal(lyricAt(lines, 4), '');
  assert.equal(lyricAt(lines, 12.25), 'Here');
  assert.equal(lyricAt(lines, 3.5), 'There');
  assert.equal(lyricAt(parseLyrics('[offset:-1000]\n[00:00]x'), 0.5), '');
  assert.equal(lyricAt([], 1), '');
});
