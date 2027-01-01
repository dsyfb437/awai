// Local calendar minutes avoid UTC date shifts and keep weather stable on reload.
export type Weather = 'clear' | 'drizzle' | 'shower' | 'snow';

function value(n: number) {
  let x = n | 0;
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
  return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
}

function spell(slot: number) {
  const seed = slot * 7;
  if (value(seed) >= 0.46) return;
  const start = slot * 480 + Math.floor(value(seed + 1) * 405);
  const length = 85 + Math.floor(value(seed + 2) * 111);
  return { start, end: start + length, seed, length };
}

function winter(localMinute: number) {
  const month = new Date(localMinute * 60000).getUTCMonth();
  return month === 11 || month < 2;
}

export function weatherAt(date: Date): Weather {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const local = day * 1440 + date.getHours() * 60 + date.getMinutes();
  const slot = Math.floor(local / 480);
  // A spell may run past midnight. Choose once for the whole spell, preserving
  // the existing dry intervals. Keep touching spells and season boundaries rainy.
  for (const i of [slot - 1, slot]) {
    const event = spell(i);
    if (!event || local < event.start || local >= event.end) continue;
    const { start, end, seed, length } = event;
    if (value(seed + 6) < 0.25 && winter(start) && winter(end - 1)) {
      const prev = spell(i - 1);
      const next = spell(i + 1);
      if ((!prev || prev.end < start) && (!next || next.start > end)) return 'snow';
    }
    const elapsed = local - start;
    const peak = Math.floor(length * (0.32 + 0.25 * value(seed + 3)));
    const duration = 14 + Math.floor(value(seed + 4) * 32);
    return value(seed + 5) < 0.59 && elapsed >= peak && elapsed < peak + duration ? 'shower' : 'drizzle';
  }
  return 'clear';
}
