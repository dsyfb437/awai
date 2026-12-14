import { ui } from '~/utils/ui';
// Accept both :spoiler[...] and Firefly's inline <spoiler>...</spoiler>.
// Bind to the rendered nodes, including the ones inserted after unlocking a post.
export function enableSpoilers(prose: HTMLElement) {
  function prepare() {
    for (const item of prose.querySelectorAll<HTMLElement>('spoiler:not([aria-expanded])')) {
      const content = document.createElement('span');
      content.append(...item.childNodes);
      item.append(content);
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      const toggle = (show: boolean) => {
        content.inert = !show;
        item.setAttribute('aria-expanded', String(show));
        if (show) item.removeAttribute('aria-label');
        else item.setAttribute('aria-label', ui('展开剧透', 'Reveal spoiler'));
      };
      toggle(false);
      item.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('a, button')) return;
        toggle(content.inert);
      });
      item.addEventListener('keydown', (event) => {
        if (event.target !== item || event.repeat || !['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        toggle(content.inert);
      });
    }
  }

  prepare();
  document.addEventListener('password:decrypted', prepare);
  return () => document.removeEventListener('password:decrypted', prepare);
}
