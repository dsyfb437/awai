export interface Lyric {
  at: number;
  text: string;
}

/** LRC supports [mm:ss.xx], multiple timestamps on a line, and an optional millisecond offset. */
export function parseLyrics(source: string): Lyric[] {
  const result: Lyric[] = [];
  const offset = Number(/\[offset:\s*([+-]?\d+)\]/i.exec(source)?.[1] || 0) / 1000;
  for (const row of source.split(/\r?\n/)) {
    const stamp = /\[(\d{1,4}):([0-5]?\d)(?:[.:](\d{1,3}))?\]/g;
    const text = row.replace(stamp, '').trim();
    for (const [, m, s, f] of row.matchAll(stamp)) {
      result.push({ at: Number(m) * 60 + Number(s) + Number('0.' + (f || 0)) - offset, text });
    }
  }
  return result.sort((a, b) => a.at - b.at);
}

export function lyricAt(lines: Lyric[], seconds: number) {
  let from = 0,
    to = lines.length;
  while (from < to) {
    const mid = (from + to) >>> 1;
    if (lines[mid].at <= seconds) from = mid + 1;
    else to = mid;
  }
  return lines[from - 1]?.text ?? '';
}
