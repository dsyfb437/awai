/** Follow the same headings and scroll margin used by the article's native fragment links. */
export function trackOutline(outline: HTMLElement, prose: HTMLElement) {
  const sections = Array.from(outline.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')).flatMap((link) => {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    return heading && prose.contains(heading) ? [{ heading, link }] : [];
  });
  if (!sections.length) return;

  const details = outline.querySelector('details');
  function close(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !details?.open) return;
    details.open = false;
    details.querySelector('summary')?.focus();
  }
  outline.addEventListener('keydown', close);

  let active: HTMLAnchorElement | undefined;
  let frame = 0;
  let readingLine = 0;

  function update() {
    frame = 0;
    let next: HTMLAnchorElement | undefined;
    // A short last section may never reach the reading line, even at the end of the page.
    const atEnd =
      window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    for (const { heading, link } of sections) {
      if (heading.hidden) continue;
      next ??= link;
      if (!atEnd && heading.getBoundingClientRect().top > readingLine) break;
      next = link;
    }
    if (next === active) return;
    active?.removeAttribute('aria-current');
    active = next;
    if (!next) return;
    next.setAttribute('aria-current', 'location');

    if (outline.scrollHeight > outline.clientHeight) {
      const item = next.getBoundingClientRect();
      const menu = outline.getBoundingClientRect();
      if (item.top < menu.top) outline.scrollTop += item.top - menu.top;
      else if (item.bottom > menu.bottom) outline.scrollTop += item.bottom - menu.bottom;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function resize() {
    readingLine = (parseFloat(getComputedStyle(sections[0].heading).scrollMarginTop) || 0) + 2;
    schedule();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(prose);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', resize);
  resize();
  return () => {
    observer.disconnect();
    outline.removeEventListener('keydown', close);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', resize);
    cancelAnimationFrame(frame);
    active?.removeAttribute('aria-current');
  };
}
