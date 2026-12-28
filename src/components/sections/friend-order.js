// Runs immediately after the list. Reorder the actual links before paint,
// so keyboard traversal, filters and the visible grid all agree.
(() => {
  const list = document.currentScript?.previousElementSibling;
  const mode = list?.getAttribute('data-friend-order');
  if (!list || (mode !== 'daily' && mode !== 'visit') || list.children.length < 2) return;
  const links = Array.from(list.children);
  const today = new Date();
  const day = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  function dailySeed() {
    const key = 'awai:friends:daily:' + location.pathname.replace(/\/$/, '');
    try {
      const saved = localStorage.getItem(key)?.split('.');
      if (saved && Number(saved[0]) === day && /^\d{1,10}$/.test(saved[1])) return Number(saved[1]);
      const seed = Math.floor(Math.random() * 4294967296);
      localStorage.setItem(key, day + '.' + seed);
      return seed;
    } catch {
      // A stable order for the day even if storage is disabled.
      return day;
    }
  }
  let seed = mode === 'daily' ? dailySeed() : 0;
  function random() {
    if (mode === 'visit') return Math.random();
    // Mulberry32. One local seed per day, no list of visited sites.
    seed = (seed + 0x6d2b79f5) >>> 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  }
  // The server already put equal weights next to one another.
  let start = 0;
  while (start < links.length) {
    let end = start + 1;
    const weight = links[start].getAttribute('data-weight');
    while (end < links.length && links[end].getAttribute('data-weight') === weight) end++;
    for (let i = end - 1; i > start; i--) {
      const j = start + Math.floor(random() * (i - start + 1));
      [links[i], links[j]] = [links[j], links[i]];
    }
    start = end;
  }
  list.replaceChildren(...links);
})();
