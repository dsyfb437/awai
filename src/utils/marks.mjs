// All the still drawings and the frames between them use the same paths.
// Coordinates are local to each viewBox. Nothing here depends on a font.
export const defaultBend = 25;
export const clampBend = (raw) =>
  raw !== null && raw !== '' && Number.isFinite(+raw) ? Math.min(100, Math.max(0, Math.round(+raw))) : defaultBend;

const w = [
  [
    7, 47, 24, 47, 26, 60, 43, 60, 59, 60, 64, 42, 80, 42, 96, 42, 101, 60, 117, 60, 134, 60, 136, 47, 153, 47, 117, 34,
    8, 7,
  ],
  [
    15, 34, 22, 48, 25, 75, 46, 75, 64, 75, 69, 40, 80, 40, 92, 40, 96, 75, 114, 75, 135, 75, 138, 48, 145, 34, 114, 31,
    10, 9.2,
  ],
  [
    30, 26, 20, 53, 26, 79, 51, 79, 70, 79, 80, 62, 80, 42, 80, 62, 90, 79, 109, 79, 134, 79, 140, 53, 130, 26, 109, 27,
    11, 10.5,
  ],
];
function draw(paths, point, colorIndex, stroke) {
  const lines = paths
    .map(
      (d, i) =>
        '<path d="' +
        d +
        '"' +
        (i === colorIndex ? ' class="aw-blue"' : '') +
        (stroke ? ' stroke-width="' + stroke + '"' : '') +
        '/>'
    )
    .join('');
  return lines + (point ? '<circle cx="' + point[0] + '" cy="' + point[1] + '" r="' + point[2] + '"/>' : '');
}
export function geometry(name, bend, press = 0) {
  const b = clampBend(bend) / 100,
    k = press;
  switch (name) {
    case 'home': {
      const n = b > 0.5 ? 1 : 0,
        f = 2 * b - n;
      const p = w[n].map((v, i) => v + (w[n + 1][i] - v) * f);
      p[17] += 5 * k;
      p[19] += 6 * k;
      p[21] += 5 * k;
      return draw(
        ['M' + p.slice(0, 2).join(' ') + ' C' + p.slice(2, 26).join(' ')],
        [p[26], p[27] + 9 * k, p[28]],
        -1,
        p[29]
      );
    }
    case 'archive': {
      const layer = (y, h) => 'M15 ' + y + ' C34 ' + y + ' 34 ' + (y + h) + ' 44 ' + (y + h) + ' S54 ' + y + ' 73 ' + y;
      return draw(
        [layer(42, 11 + 4 * b), layer(30 - 2 * k, 11 + 4 * b), layer(18 - 6 * k, 11 + 4 * b - 2 * k)],
        null,
        2
      );
    }
    case 'categories': {
      const r = 4 + 5 * b;
      const tile = (x, y) =>
        'M' +
        (x + r) +
        ' ' +
        y +
        ' h' +
        (19 - 2 * r) +
        ' q' +
        r +
        ' 0 ' +
        r +
        ' ' +
        r +
        ' v' +
        (19 - 2 * r) +
        ' q0 ' +
        r +
        ' ' +
        -r +
        ' ' +
        r +
        ' h' +
        (2 * r - 19) +
        ' q' +
        -r +
        ' 0 ' +
        -r +
        ' ' +
        -r +
        ' v' +
        (2 * r - 19) +
        ' q0 ' +
        -r +
        ' ' +
        r +
        ' ' +
        -r +
        'Z';
      // A page slips back into the group. The other three stay in place.
      return draw([tile(20, 12) + tile(20, 40) + tile(48, 40), tile(51 - 3 * k, 8 + 4 * k)], null, 1);
    }
    case 'tags': {
      const r = 6 + 5 * b;
      return draw(
        [
          'M47 12 H' +
            (20 + r) +
            ' Q20 12 20 ' +
            (12 + r) +
            ' V34 Q20 38 23 41 L41 59 Q46 64 51 59 L68 42 Q73 37 68 32 L54 18',
        ],
        [34 + 2 * k, 26 + 2 * k, 4.2 + b * 0.45]
      );
    }
    case 'search': {
      const d = 3 * k;
      return draw(
        [
          'M' + (58 + b) + ' 35 A' + (21 + b) + ' ' + (21 + b) + ' 0 1 0 43 ' + (50 + b),
          'M' + (52 - d) + ' ' + (44 - d) + ' L' + (68 - d) + ' ' + (60 - d),
        ],
        null,
        1
      );
    }
    case 'dynamic': {
      const tip = 48 + 4 * b - 3 * k;
      return draw(
        [
          'M18 55 Q27 ' + tip + ' 36 54 T54 54 Q59 52 68 55',
          'M' +
            (34 + 4 * k) +
            ' ' +
            (41 - 4 * k) +
            ' l3 -11 L58 9 Q62 5 66 9 L68 11 Q72 15 68 19 L47 40 Z M53 14 L63 24',
        ],
        null,
        0
      );
    }
    case 'bookmarks': {
      const r = 7 + 7 * b,
        y = 40 + 6 * b + 6 * k;
      return draw(
        [
          'M64 40 V' +
            (11 + r) +
            ' Q64 11 ' +
            (64 - r) +
            ' 11 H' +
            (24 + r) +
            ' Q24 11 24 ' +
            (11 + r) +
            ' V56 Q24 61 29 58 L44 ' +
            y +
            ' L59 58 Q64 61 64 56 V51',
          'M36 25 H' + (50 + 3 * k),
        ],
        null,
        1
      );
    }
    case 'bangumi': {
      const r = 8 + 7 * b;
      return draw(
        [
          'M' +
            (15 + r) +
            ' 21 H' +
            (73 - r) +
            ' Q73 21 73 ' +
            (21 + r) +
            ' V' +
            (58 - r) +
            ' Q73 58 ' +
            (73 - r) +
            ' 58 H' +
            (15 + r) +
            ' Q15 58 15 ' +
            (58 - r) +
            ' V' +
            (21 + r) +
            ' Q15 21 ' +
            (15 + r) +
            ' 21 Z',
          'M' + (31 + 3 * k) + ' 9 L43 21 L' + (56 - 3 * k) + ' 9',
          'M' + (40 + 3 * k) + ' 33 l11 6.5 -11 6.5Z',
        ],
        null,
        2
      );
    }
    case 'friends': {
      const f = 35 + 1.75 * k,
        y = 8 + 1.5 * b;
      const curve = (x, end) =>
        'M' +
        x +
        ' ' +
        (35 - y) +
        ' C' +
        end +
        ' ' +
        (-2 - 12 * b) +
        ' ' +
        end +
        ' ' +
        (72 + 12 * b) +
        ' ' +
        x +
        ' ' +
        (35 + y);
      return draw([curve(f, 0), curve(88 - f, 88)], [44, 35, 4.3 + 0.4 * b - 0.55 * k]);
    }
    case 'projects': {
      const pts = [
        [44, 9],
        [67, 22],
        [67, 48],
        [44, 61],
        [21, 48],
        [21, 22],
      ];
      const r = 0.1 + 0.28 * b;
      const toward = (p, q, t) => p.map((x, j) => x + t * (q[j] - x)).join(' ');
      const hull =
        pts
          .map(
            (p, i) =>
              (i ? ' L' : 'M') +
              toward(p, pts[(i + 5) % 6], r) +
              ' Q' +
              p.join(' ') +
              ' ' +
              toward(p, pts[(i + 1) % 6], r)
          )
          .join(' ') + ' Z';
      const center = [44, 35 - 4 * k];
      const arms = [1, 3, 5]
        .map((i) => 'M' + toward(pts[i], center, 0.04 + b * 0.11) + ' L' + toward(pts[i], center, 0.61 + 0.025 * k))
        .join(' ');
      return draw([hull, arms], [...center, 4.4 + 0.6 * b]);
    }
    case 'message': {
      const x = 29 + 12 * b,
        y = 26 + 6 * b,
        low = 52 + 2 * b;
      const bubble =
        'M42 ' +
        low +
        ' H' +
        (88 - x) +
        ' Q73 ' +
        low +
        ' 73 ' +
        (66 - y) +
        ' V' +
        y +
        ' Q73 13 ' +
        (88 - x) +
        ' 13 H' +
        x +
        ' Q15 13 15 ' +
        y +
        ' V' +
        (66 - y) +
        ' Q15 ' +
        (47 + b * 2) +
        ' 25 ' +
        (51 + b * 2) +
        ' L24 59 Q31 57 34 53';
      return draw([bubble, 'M33 ' + (32 - 2 * k) + ' Q44 ' + (32 + 8 * b + 8 * k) + ' 55 ' + (32 - 2 * k)], null, 1);
    }
    case 'about':
      return draw(
        [
          'M' + (40 - 2 * b) + ' 11 A24 24 0 1 0 66 25',
          'M38 ' +
            (28 + 2 * b) +
            ' Q' +
            (48 + 2 * k) +
            ' ' +
            (28 - 5 * b) +
            ' ' +
            (47 + 2 * k) +
            ' 31 L42 44 Q' +
            (40 - 4 * b) +
            ' ' +
            (50 + 3 * b) +
            ' 52 45',
        ],
        [51 + 2 * k, 14 + 2 * k, 4.6 + 0.4 * b]
      );
    case 'page': {
      const r = 6 + 10 * b;
      return draw(
        [
          'M24 4 H' +
            (4 + r) +
            ' Q4 4 4 ' +
            (4 + r) +
            ' V' +
            (36 - r) +
            ' Q4 36 ' +
            (4 + r) +
            ' 36 H' +
            (36 - r) +
            ' Q36 36 36 ' +
            (36 - r) +
            ' V16',
        ],
        [33 - 2 * b, 7 + 2 * b, 3]
      );
    }
    case 'end':
      return draw(
        [
          'M11 10 C21 10 25 ' +
            (14 + 4 * b) +
            ' 34 ' +
            (14 + 4 * b) +
            ' M53 ' +
            (14 + 4 * b) +
            ' C63 ' +
            (14 + 4 * b) +
            ' 65 10 76 10',
        ],
        [43.5, 10 - b * 2, 3.15]
      );
    case 'seam':
      return draw(['M0 8 C21 8 27 8 39 ' + (10 + 3 * b) + ' M53 ' + (10 + 3 * b) + ' C65 8 71 8 92 8']);
    default:
      throw new Error(name);
  }
}
const measures = { home: '-8 -16 176 140', page: '0 0 40 40', end: '0 0 87 24', seam: '0 0 92 16' };
export function mark(name, bend = defaultBend) {
  return (
    '<svg class="aw-mark" data-mark="' +
    name +
    '" viewBox="' +
    (measures[name] || '0 0 88 70') +
    '" aria-hidden="true" focusable="false">' +
    geometry(name, bend) +
    '</svg>'
  );
}
export function rail(height, center, bend) {
  if (!Number.isFinite(center)) return draw(['M14 1 V' + (height - 1)]);
  const b = bend / 100,
    left = 7 - 3 * b,
    reach = Math.min(center - 1, height - center - 1, 13 + 3 * b);
  const top = center - reach,
    bottom = center + reach,
    inner = reach * 0.54;
  return draw(
    [
      'M14 1 V' + top + ' M14 ' + bottom + ' V' + (height - 1),
      'M14 ' +
        top +
        ' C14 ' +
        (center - inner) +
        ' ' +
        left +
        ' ' +
        (center - inner) +
        ' ' +
        left +
        ' ' +
        center +
        ' S14 ' +
        (center + inner) +
        ' 14 ' +
        bottom,
    ],
    [17, center, 3.5]
  );
}
