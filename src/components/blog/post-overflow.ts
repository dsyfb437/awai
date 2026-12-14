// Only overflowing regions need a keyboard stop. A font swap, a new width or
// opening an MDX tab can turn a fitting line into a scrollable one.
export function focusOverflow(prose: HTMLElement) {
  const selector = 'pre, .aw-table-scroll, .katex-display, :not(.katex-display) > .katex';
  const managed = new Set<HTMLElement>();
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      if (!(target instanceof HTMLElement)) continue;
      if (target.clientWidth > 0 && target.scrollWidth > target.clientWidth + 1) target.tabIndex = 0;
      else target.removeAttribute('tabindex');
    }
  });
  const observe = () => {
    for (const item of prose.querySelectorAll<HTMLElement>(selector)) {
      if (managed.has(item) || item.hasAttribute('tabindex')) continue;
      managed.add(item);
      observer.observe(item);
    }
  };
  observe();
  document.addEventListener('password:decrypted', observe);
  return () => {
    document.removeEventListener('password:decrypted', observe);
    observer.disconnect();
    for (const item of managed) item.removeAttribute('tabindex');
  };
}
