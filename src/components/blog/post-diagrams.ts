import { ui } from '~/utils/ui';
import Panzoom from '@panzoom/panzoom';

export function enableDiagram(figure: HTMLElement) {
  const viewport = document.createElement('div');
  viewport.className = 'diagram-viewport';
  const plane = document.createElement('div');
  viewport.append(plane);
  plane.append(...figure.childNodes);
  const tools = document.createElement('div');
  tools.className = 'diagram-tools';
  tools.setAttribute('role', 'group');
  tools.setAttribute('aria-label', ui('图表缩放', 'Diagram zoom'));
  figure.append(viewport, tools);

  // Leave touch scrolling and the ordinary lightbox link alone at 100%.
  const zoom = Panzoom(plane, {
    noBind: true,
    minScale: 1,
    maxScale: 5,
    contain: 'outside',
    cursor: '',
    touchAction: 'auto',
  });
  let bound = false;
  function button(label: string, text: string, action: () => void) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = text;
    el.title = label;
    el.setAttribute('aria-label', label);
    el.addEventListener('click', action);
    tools.append(el);
    return el;
  }
  const less = button(ui('缩小', 'Zoom out'), '−', () => zoom.zoom(zoom.getScale() - 0.5));
  const reset = button(ui('复位', 'Reset zoom'), '100%', () => zoom.reset());
  const more = button(ui('放大', 'Zoom in'), '+', () => zoom.zoom(zoom.getScale() + 0.5));
  function update() {
    const scale = zoom.getScale();
    const active = scale > 1;
    more.disabled = scale >= 5;
    less.disabled = !active;
    reset.textContent = Math.round(scale * 100) + '%';
    reset.setAttribute('aria-label', ui('复位', 'Reset zoom') + ', ' + reset.textContent);
    if (active === bound) return;
    if (active) zoom.bind();
    else zoom.destroy();
    zoom.setOptions({ touchAction: active ? 'none' : 'auto', cursor: active ? 'grab' : '' });
    bound = active;
    viewport.classList.toggle('is-zoomed', active);
  }
  function move(event: KeyboardEvent) {
    if (!bound || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') zoom.reset();
    else {
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [1, 0],
        ArrowRight: [-1, 0],
        ArrowUp: [0, 1],
        ArrowDown: [0, -1],
      };
      const direction = moves[event.key];
      if (!direction) return;
      event.preventDefault();
      const distance = 60 / zoom.getScale();
      zoom.pan(direction[0] * distance, direction[1] * distance, { relative: true });
    }
  }
  function preventDragClick(event: MouseEvent) {
    if (bound && event.detail) event.preventDefault();
  }
  plane.addEventListener('panzoomchange', update);
  viewport.addEventListener('click', preventDragClick);
  figure.addEventListener('keydown', move);
  update();
  return () => {
    zoom.destroy();
    plane.removeEventListener('panzoomchange', update);
    viewport.removeEventListener('click', preventDragClick);
    figure.removeEventListener('keydown', move);
    viewport.replaceWith(...plane.childNodes);
    tools.remove();
  };
}
