// The masthead can survive Astro navigation. Keep the article references local
// to this header and refresh them when the reading surface changes.
export function trackReading(header: HTMLElement, signal: AbortSignal, schedule: () => void) {
  const label = header.querySelector<HTMLButtonElement>('.reading-label');
  if (!label) return;

  const nav = header.querySelector<HTMLElement>('.navigation')!;
  const brand = header.querySelector<HTMLElement>('.brand')!;
  const category = label.querySelector<HTMLElement>('.reading-category')!;
  const title = label.querySelector<HTMLElement>('.reading-title')!;
  const mobile = header.querySelector<HTMLElement>('.reading-mobile')!;
  const progress = header.querySelector<HTMLElement>('.reading-progress span')!;
  let heading: HTMLElement | null = null;
  let prose: HTMLElement | null = null;
  const resize = new ResizeObserver(schedule);

  function bind() {
    resize.disconnect();
    const article = document.querySelector<HTMLElement>('.reader > article[data-post-id]:not([data-post-locked])');
    heading = article?.querySelector<HTMLElement>(':scope > header h1') ?? null;
    prose = article?.querySelector<HTMLElement>('aw-post-body > .post-prose') ?? null;
    title.textContent = mobile.textContent = heading?.textContent?.trim() ?? '';
    category.textContent = article?.dataset.readingCategory ?? '';
    header.removeAttribute('data-reading');
    if (article && heading && prose) {
      // Covers, diagrams, code folds and webfonts can all move the end of a post.
      resize.observe(article);
      resize.observe(prose);
      resize.observe(heading);
    }
  }

  bind();
  document.addEventListener(
    'astro:page-load',
    () => {
      bind();
      schedule();
    },
    { signal }
  );
  signal.addEventListener('abort', () => resize.disconnect(), { once: true });
  window.addEventListener('resize', schedule, { passive: true, signal });
  window.addEventListener('pageshow', schedule, { signal });
  label.addEventListener(
    'click',
    () => {
      // Focusing a real link also restores the menu for keyboard and touch users.
      nav.querySelector<HTMLElement>('a[href], button')?.focus({ preventScroll: true });
    },
    { signal }
  );

  return () => {
    if (!heading || !prose) return;
    const distance = brand.getBoundingClientRect().bottom - heading.getBoundingClientRect().bottom;
    const reading = distance > 0;
    const left = reading ? prose.getBoundingClientRect().bottom - window.innerHeight : 0;
    header.toggleAttribute('data-reading', reading);
    if (reading) {
      // Finish when the last line becomes visible, regardless of comments or footer height.
      const fraction = distance / (distance + Math.max(0, left));
      progress.style.transform = 'scaleX(' + fraction + ')';
    }
  };
}
