import type { ActiveWidgets } from '~/utils/widgets';

const root = document.querySelector<HTMLElement>('#aw-widgets')!;
const panel = root.querySelector<HTMLElement>('#aw-widget-panel')!;
const button = () => document.querySelector<HTMLButtonElement>('[data-widget-button]');
const config: ActiveWidgets = JSON.parse(root.dataset.config!);
const labels = JSON.parse(root.dataset.i18n!);
const list = root.querySelector<HTMLElement>('#aw-queue');
const listButton = root.querySelector<HTMLButtonElement>('[data-queue-toggle]');
const options = panel.querySelector<HTMLElement>('#aw-widget-options')!;
const gear = panel.querySelector<HTMLButtonElement>('[data-options]');
const memory = new Map<string, string>();

function preference(name: string, value?: string) {
  const key = config.key + name;
  if (value !== undefined) memory.set(key, value);
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return memory.get(key) ?? localStorage.getItem(key) ?? undefined;
  } catch {
    return memory.get(key);
  }
}

function align() {
  const control = button();
  const rect = (control?.closest('.nav-tools') ?? control)?.getBoundingClientRect();
  const margin = 12;
  const right = rect ? Math.max(margin, innerWidth - rect.right) : margin;
  panel.style.setProperty(
    '--aw-panel-offset',
    Math.min(right, Math.max(margin, innerWidth - panel.offsetWidth - margin)) + 'px'
  );
  panel.style.top = Math.max(margin, (rect?.bottom ?? 0) + 6) + 'px';
}

function close(restore = false) {
  if (panel.hidden) return;
  panel.hidden = true;
  button()?.setAttribute('aria-expanded', 'false');
  if (restore) button()?.focus({ preventScroll: true });
}

function showOptions(show: boolean) {
  if (show && list) {
    list.hidden = true;
    listButton?.setAttribute('aria-expanded', 'false');
  }
  options.hidden = !show;
  gear?.setAttribute('aria-expanded', String(show));
}

gear?.addEventListener('click', () => showOptions(options.hidden));
panel.querySelector('[data-close]')?.addEventListener('click', () => close(true));
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  if (event.target.closest('[data-widget-button]')) {
    if (!panel.hidden) return close(true);
    showOptions(!config.music);
    panel.hidden = false;
    if (config.music) void prepareMusic(config.music);
    button()?.setAttribute('aria-expanded', 'true');
    align();
    panel.focus({ preventScroll: true });
  } else if (!panel.contains(event.target)) close();
});
document.addEventListener('focusin', (event) => {
  if (event.target instanceof Node && !panel.contains(event.target) && !button()?.contains(event.target)) close();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !panel.hidden) {
    event.preventDefault();
    close(true);
  }
});
window.addEventListener('resize', () => {
  if (!panel.hidden) align();
});
document.addEventListener('astro:before-swap', () => close());
const connect = () => button()?.removeAttribute('disabled');
connect();
document.addEventListener('astro:after-swap', connect);

let playerReady = false;
async function prepareMusic(music: NonNullable<ActiveWidgets['music']>) {
  if (playerReady || panel.hasAttribute('aria-busy')) return;
  const deck = panel.querySelector<HTMLElement>('[data-deck]')!;
  const volume = panel.querySelector<HTMLElement>('.aw-loudness')!;
  const error = panel.querySelector<HTMLElement>('[data-player-error]')!;
  panel.setAttribute('aria-busy', 'true');
  deck.inert = volume.inert = true;
  error.hidden = true;
  try {
    const { initPlayer } = await import('./player');
    initPlayer(root, music, labels, preference, showOptions);
    playerReady = true;
    deck.inert = volume.inert = false;
  } catch {
    error.textContent = labels.error;
    error.hidden = false;
  } finally {
    panel.removeAttribute('aria-busy');
  }
}

if (config.companion) {
  const buddy = config.companion;
  const target = root.querySelector<HTMLElement>('.aw-buddy')!;
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const hint = root.querySelector<HTMLElement>('[data-model-status]')!;
  const speech = root.querySelector<HTMLElement>('.aw-speech')!;
  const enable = root.querySelector<HTMLInputElement>('[data-enable-companion]')!;
  const option = root.querySelector<HTMLElement>('[data-companion-option]')!;
  const narrow = matchMedia('(max-width: 767px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let model: import('./companion').Renderer | undefined;
  let request: AbortController | undefined;
  let timer = 0;
  let index = 0;
  enable.checked = preference('buddy') ? preference('buddy') === 'on' : !buddy.startHidden;

  const syncMotion = () => model?.pause(document.hidden || reduced.matches);
  async function refresh() {
    const hidden = buddy.hideOnMobile && narrow.matches;
    option.hidden = hidden;
    target.hidden = hint.hidden = speech.hidden = true;
    if (hidden && !config.music) close();
    request?.abort();
    request = undefined;
    model?.destroy();
    model = undefined;
    stage.replaceChildren();
    if (hidden || !enable.checked) return;
    target.hidden = false;
    target.style.visibility = 'hidden';
    const job = new AbortController();
    request = job;
    hint.textContent = labels.loading;
    hint.hidden = false;
    try {
      const { createCompanion } = await import('./companion');
      if (job.signal.aborted) return;
      const result = await createCompanion(stage, buddy, job.signal);
      if (job.signal.aborted) {
        result.destroy();
        return;
      }
      model = result;
      syncMotion();
      target.style.removeProperty('visibility');
      hint.hidden = true;
    } catch {
      if (job.signal.aborted) return;
      stage.replaceChildren();
      target.hidden = true;
      enable.checked = false;
      hint.textContent = labels.companionError;
      hint.hidden = false;
    }
  }

  enable.addEventListener('change', () => {
    preference('buddy', enable.checked ? 'on' : 'off');
    void refresh();
  });
  root.querySelector('[data-dismiss]')?.addEventListener('click', () => {
    enable.checked = false;
    enable.dispatchEvent(new Event('change'));
    button()?.focus({ preventScroll: true });
  });
  root.querySelector('[data-greet]')?.addEventListener('click', () => {
    if (!reduced.matches) model?.greet();
    if (!buddy.messages.length) return;
    speech.textContent = buddy.messages[index++ % buddy.messages.length];
    speech.hidden = false;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      speech.hidden = true;
    }, 4200);
  });
  if (buddy.hideOnMobile) narrow.addEventListener('change', refresh);
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  void refresh();
}
