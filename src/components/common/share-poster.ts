import QRCode from 'qrcode';
import { ui } from '~/utils/ui';

type Context = CanvasRenderingContext2D;
const font = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';

// Measure actual glyphs. Prefer whole words and keep emoji/combining marks together.
function lines(ctx: Context, source: string, width: number, limit: number) {
  const text = source.replace(/\s+/g, ' ').trim();
  if (!text) return [];
  const glyphs =
    typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (s) => s.segment)
      : Array.from(text);
  const rows: string[] = [];
  while (glyphs.length && rows.length < limit) {
    let end = 1;
    while (end < glyphs.length && ctx.measureText(glyphs.slice(0, end + 1).join('')).width <= width) end++;
    if (end < glyphs.length) {
      const truncate = rows.length === limit - 1;
      if (truncate) {
        while (end > 1 && ctx.measureText(glyphs.slice(0, end).join('') + '…').width > width) end--;
      }
      // A closing mark belongs to the preceding word. Move them together.
      const split = end;
      while (end > 1 && (/^[，。！、？；：）》」”.,!?:;)]/.test(glyphs[end]) || /[“「《（(]$/.test(glyphs[end - 1]))) {
        end--;
      }
      const word = /^[\p{Script=Latin}\d_'-]/u;
      while (end > 0 && word.test(glyphs[end - 1]) && word.test(glyphs[end])) end--;
      if (!end) end = split; // a single unbreakable word wider than the canvas
      if (truncate) {
        rows.push(glyphs.slice(0, end).join('').trimEnd() + '…');
        break;
      }
    }
    rows.push(glyphs.splice(0, end).join('').trimEnd());
    while (glyphs[0] === ' ') glyphs.shift();
  }
  return rows;
}

// Fit short titles on one line. For multi-line titles, find a smaller
// measure that keeps the same line count without stranding the last word.
function titleLines(ctx: Context, text: string) {
  let rows: string[] = [];
  let chosen = 60;
  for (const size of [75, 70, 65, 60, 55]) {
    ctx.font = 'bold ' + size + 'px ' + font;
    const trial = lines(ctx, text, 928, 5);
    if (trial.length === 1) return trial;
    if (size > 60 && trial.length > 2) continue;
    if (!rows.length || trial.length < rows.length) {
      rows = trial;
      chosen = size;
    }
  }
  ctx.font = 'bold ' + chosen + 'px ' + font;
  if (rows.length > 4) return lines(ctx, text, 928, 4);
  let low = 480;
  let high = 928;
  while (high - low > 10) {
    const width = (low + high) / 2;
    const trial = lines(ctx, text, width, 5);
    if (trial.length > rows.length) low = width;
    else {
      high = width;
      rows = trial;
    }
  }
  return rows;
}

// Draw directly into the export. Remote covers cannot taint the canvas or
// disclose the article to an image proxy.
function landscape(ctx: Context, dark: boolean) {
  const sky = ctx.createLinearGradient(0, 0, 0, 466);
  sky.addColorStop(0, dark ? '#121d40' : '#c3e3fc');
  sky.addColorStop(1, dark ? '#686194' : '#fff0d7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1080, 466);
  ctx.fillStyle = dark ? '#fff6cf' : '#fff9e7';
  ctx.beginPath();
  ctx.arc(763, 192, 89, 0, 2 * Math.PI);
  ctx.fill();
  if (dark) {
    for (const [x, y, r] of [
      [95, 73, 3],
      [162, 126, 2],
      [242, 58, 2],
      [384, 170, 3],
      [567, 93, 2],
      [868, 64, 2],
      [944, 149, 3],
      [619, 193, 3],
      [312, 99, 2],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  for (const [fill, path] of [
    [dark ? '#464c83' : '#afcae5', 'M0 290 Q190 150 433 272 T784 248 T1080 161V466H0Z'],
    [dark ? '#313863' : '#6f98bd', 'M0 204 Q180 210 440 318 T910 290 T1080 250V466H0Z'],
    [dark ? '#1a2545' : '#365a80', 'M0 380 Q198 297 495 398 T1080 289V466H0Z'],
  ]) {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(path));
  }
  ctx.strokeStyle = dark ? '#eee7fe' : '#2c435e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke(
    new Path2D('M320 139q17 -5 27 9q9 -17 24 -19 M395 107q12 -4 18 4q5 -11 18 -12 M246 92q11 -2 17 5q6 -10 17 -12')
  );
}

export async function renderPoster(canvas: HTMLCanvasElement, data: DOMStringMap, dark: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !data.url || !data.title) throw new Error('Missing poster data');
  const url = new URL(data.url);
  const ink = dark ? '#f8fafc' : '#182b44';
  const muted = dark ? '#b7c7df' : '#445d74';
  ctx.fillStyle = dark ? '#121929' : '#fdfcf9';
  ctx.fillRect(0, 0, 1080, 1440);
  landscape(ctx, dark);

  ctx.fillStyle = muted;
  ctx.font = '500 31px ' + font;
  ctx.fillText(data.date || '', 76, 565, 920);
  ctx.fillStyle = ink;
  const title = titleLines(ctx, data.title);
  const leading = title.length > 2 ? 81 : 98;
  title.forEach((row, i) => ctx.fillText(row, 76, 679 + i * leading, 928));
  const bodyTop = 679 + (title.length - 1) * leading + 96;
  ctx.fillStyle = muted;
  ctx.font = '400 40px ' + font;
  const summary = data.summary === data.title ? '' : data.summary || '';
  lines(ctx, summary, 920, Math.min(4, Math.floor((1080 - bodyTop) / 61) + 1)).forEach((row, i) =>
    ctx.fillText(row, 78, bodyTop + i * 61, 920)
  );
  ctx.fillStyle = dark ? '#38455b' : '#d8e0e8';
  ctx.fillRect(76, 1122, 928, 2);
  ctx.fillStyle = ink;
  ctx.font = 'bold 44px ' + font;
  ctx.fillText(lines(ctx, data.site || url.hostname, 625, 1)[0], 76, 1237, 625);
  ctx.fillStyle = muted;
  ctx.font = '400 31px ' + font;
  ctx.fillText(url.host, 77, 1293, 620);
  ctx.font = '400 28px ' + font;
  ctx.fillText(ui('扫码阅读原文', 'Scan to read'), 77, 1360);
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, url.href, { width: 240, margin: 4, errorCorrectionLevel: 'M' });
  ctx.drawImage(qr, 764, 1160);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Cannot generate PNG'))), 'image/png')
  );
}
