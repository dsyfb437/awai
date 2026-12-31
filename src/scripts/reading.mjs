import { defaultBend as bend, geometry, rail } from '../utils/marks.mjs';
const one = (selector, node = document) => node.querySelector(selector);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const timers = new WeakMap();

function tween(el, ms, callback) {
  cancelAnimationFrame(timers.get(el));
  if (reduce.matches) {
    callback(1);
    return;
  }
  const start = performance.now();
  const frame = (now) => {
    const t = reduce.matches ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
    callback(t);
    if (t < 1) timers.set(el, requestAnimationFrame(frame));
  };
  timers.set(el, requestAnimationFrame(frame));
}

function mountTrack(box) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  path.setAttribute('class', 'aw-mark aw-track');
  path.setAttribute('aria-hidden', 'true');
  if (box.tagName === 'UL') {
    const item = document.createElement('li');
    item.setAttribute('aria-hidden', 'true');
    item.style.cssText = 'position:absolute;inset:0;pointer-events:none;padding:0;margin:0';
    item.append(path);
    box.prepend(item);
  } else box.prepend(path);
  let previous;
  function sync(immediate = false) {
    const active = one('[aria-current="location"]', box);
    const h = box.offsetHeight;
    if (!active || !h) {
      previous = undefined;
      path.replaceChildren();
      return;
    }
    const el = active.getBoundingClientRect();
    const target = el.top - box.getBoundingClientRect().top + el.height / 2;
    const start = previous;
    const render = (y) => {
      previous = y;
      path.innerHTML = rail(h, y, bend);
    };
    if (immediate || start === undefined) {
      cancelAnimationFrame(timers.get(path));
      render(target);
    } else tween(path, 220, (t) => render(target + (start - target) * (1 - t) ** 3));
  }
  const changed = new MutationObserver(() => sync());
  changed.observe(box, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  const resized = new ResizeObserver(() => sync(true));
  resized.observe(box);

  sync(true);
  return () => {
    changed.disconnect();
    resized.disconnect();
    cancelAnimationFrame(timers.get(path));
    path.parentElement.remove();
  };
}

function respond(svg) {
  tween(svg, 360, (t) => {
    const phase = t === 1 ? 0 : Math.sin(Math.PI * t) ** 2;
    svg.innerHTML = geometry(svg.dataset.mark, bend, phase);
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.defaultPrevented || e.isComposing || e.metaKey || e.altKey || e.ctrlKey) return;
  if (
    e.target.closest('input,textarea,select,[contenteditable],dialog,[role=dialog],.dropdown-menu') ||
    one('dialog[open]')
  )
    return;
  const target = one('aw-search input,[data-search-link]');
  if (!target) return;
  e.preventDefault();
  if (target.matches('input')) target.focus();
  else target.click();
});
// Keep the list destination for a trip into a post, including client-side navigation.
let returnTo;
document.addEventListener('astro:before-preparation', ({ from, to }) => {
  if (one('.journal-index'))
    returnTo = Array.from(document.querySelectorAll('.entry-title[href], [data-featured] a[href]')).some(
      (a) => a.pathname === to.pathname
    )
      ? from.pathname
      : undefined;
  else if (!one('.reader')) returnTo = undefined;
});
let visits = 0;
document.addEventListener('astro:page-load', () => {
  const box = one('.reader .post-outline ul');
  if (box) document.addEventListener('astro:before-swap', mountTrack(box), { once: true });
  const symbol = one('.aw-page-label .aw-mark');
  const restored = !visits++ && performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  if (symbol && !restored && !location.hash && !location.search && !reduce.matches) respond(symbol);
  const back = one('.reader a[data-list]');
  if (back && returnTo) back.href = returnTo;
  if (!location.search && !location.hash && matchMedia('(pointer:fine)').matches)
    one('aw-search input')?.focus({ preventScroll: true });
});
