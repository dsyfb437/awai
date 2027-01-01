// Fixed seeds keep the roofs and windows in place between builds.
function random(seed: number) {
  return (min: number, max: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return min + Math.floor(((max - min) * seed) / 4294967296);
  };
}

export function skyline() {
  const pick = random(123);
  return ['far', 'town', 'near'].map((layer, i) => {
    let x = -1;
    let roofs = 'M-1 330';
    let lights = '';
    while (x < 1441) {
      const y = Math.round(127 + 60 * (1 - Math.abs(x - 720) / 720) + 33 * i - pick(0, 26 + 4 * i));
      const width = pick(10 + i * 8, 26 + i * 24);
      roofs += 'V' + y;
      const top = pick(0, 100);
      if (top < 24) roofs += 'h' + Math.floor(width / 3) + 'v-6h' + Math.floor(width / 3) + 'v6';
      else if (top < 35 && i)
        roofs += 'l' + Math.floor(width / 2) + ' ' + Math.floor(-width / 4) + 'L' + (x + width) + ' ' + y;
      else if (top < 42) roofs += 'h4v-15h1v15';
      roofs += 'H' + (x + width);
      for (let col = x + 4; col < x + width - 4; col += 6 + i * 3) {
        for (let row = y + 6; row < Math.min(247, y + 51); row += 8 + i * 2) {
          if (pick(0, 100) < 24)
            lights += 'M' + col + ' ' + row + 'h' + (2 + 2 * i) + 'v' + (2 + i) + 'h-' + (2 + 2 * i) + 'z';
        }
      }
      x += width;
    }
    return { fill: 'var(--' + layer + ')', roofs: roofs + 'V340H-1Z', lights };
  });
}

export function stars() {
  const pick = random(826);
  return Array.from({ length: 110 }, () => {
    const x = pick(0, 1000) / 10;
    const y = pick(12, 73);
    return { x, y, r: pick(5, 13) / 10 };
  }).filter(({ x, y }) => x < 21 || x > 79 || y < 21);
}
