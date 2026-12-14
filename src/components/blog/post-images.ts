import { ui } from '~/utils/ui';
export function enablePostImages(prose: HTMLElement) {
  const selector = 'a[data-post-image]';
  let opening = false;
  let viewer: ReturnType<typeof import('~/components/blog/post-image-viewer').openViewer>;

  function prepare() {
    for (const image of prose.querySelectorAll('img')) {
      if (
        image.closest(
          'a, button, summary, [role="button"], [role="presentation"], [aria-hidden="true"], [data-live-badge], .katex'
        )
      )
        continue;
      const src = image.currentSrc || image.src;
      if (!/^(https?:|blob:|data:image\/)/i.test(src)) continue;

      const target = image.closest('picture') || image;
      const link = document.createElement('a');
      link.href = src;
      link.dataset.postImage = '';
      if (image.closest('.post-mermaid')) link.dataset.type = 'image';
      link.dataset.astroReload = '';
      link.dataset.astroPrefetch = 'false';
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute(
        'aria-label',
        image.alt ? ui(`放大图片，${image.alt}`, `Enlarge image, ${image.alt}`) : ui('放大图片', 'Enlarge image')
      );
      target.replaceWith(link);
      link.append(target);
      if (target !== image || image.srcset) {
        image.addEventListener('load', () => {
          if (image.currentSrc) link.href = image.currentSrc;
        });
      }
    }
  }

  async function onClick(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>(selector);
    if (!link) return;
    event.preventDefault();
    if (opening) return;
    opening = true;
    try {
      const { openViewer } = await import('~/components/blog/post-image-viewer');
      if (!prose.isConnected) return;
      // Keep diagrams out of photo galleries and skip hidden themes / inactive MDX tabs.
      const diagram = Boolean(link.closest('.post-mermaid'));
      const images = Array.from(prose.querySelectorAll<HTMLAnchorElement>(selector)).filter(
        (item) => Boolean(item.closest('.post-mermaid')) === diagram && item.getClientRects().length > 0
      );
      if (images.includes(link)) viewer = openViewer(images, link);
    } catch {
      if (prose.isConnected) window.location.assign(link.href);
    } finally {
      opening = false;
    }
  }

  prepare();
  document.addEventListener('password:decrypted', prepare);
  prose.addEventListener('click', onClick);
  return () => {
    prose.removeEventListener('click', onClick);
    document.removeEventListener('password:decrypted', prepare);
    viewer?.destroy();
  };
}
