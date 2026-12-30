import type { PageContext } from '~/scripts/site-extensions';

type Tracker = { track: (name: string, data?: Record<string, string>) => Promise<unknown> };
const tracker = () => (window as Window & { umami?: Tracker }).umami;
const consentKey = 'awai:demo:replay';
const invitationKey = 'awai:demo:replay-invited';
let recording = false;

// A recorder in this Umami version lives as long as the document. Never carry it
// through an Astro swap into the wizard, search, comments or other private input.
function replayPage(url: URL, base: string) {
  if (url.origin !== location.origin || !url.pathname.startsWith(base)) return false;
  // The recorder sees the full URL. Only accept the same campaign tags as pageviews.
  for (const [key, value] of url.searchParams) {
    if (!['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].includes(key)) return false;
    if (url.searchParams.getAll(key).length !== 1 || !/^[\p{L}\p{N} ._-]{1,80}$/u.test(value)) return false;
  }
  const route = url.pathname.slice(base.length).replace(/^en\//, '');
  return /^(?:\d+\/|guide\/(?:(?!preview\/|reference\/)[a-z0-9-]+\/)?)?$/.test(route);
}

function stopRecording() {
  // Unload the recorder without counting this technical reload as another visit.
  try {
    history.replaceState({ ...history.state, awaiResumeView: location.pathname }, '');
  } finally {
    location.reload();
  }
}

function replayControls(footer: HTMLElement, script: HTMLScriptElement, { url, signal }: PageContext) {
  const base = (footer.dataset.base || '/').replace(/\/?$/, '/');
  const eligible =
    replayPage(url, base) && !document.querySelector('aw-tryout, aw-search, aw-reference, #post-comments');
  const invite = footer.querySelector<HTMLElement>('[data-invite]')!;
  const manage = footer.querySelector<HTMLElement>('[data-manage]')!;
  const allow = footer.querySelector<HTMLButtonElement>('[data-allow]')!;
  const decline = footer.querySelector<HTMLButtonElement>('[data-decline]')!;
  const settings = footer.querySelector<HTMLButtonElement>('[data-settings]')!;
  const stop = footer.querySelector<HTMLButtonElement>('[data-stop]')!;
  let allowed: boolean;
  let source = 'invite';
  try {
    if (localStorage.getItem('umami.disabled')) return;
    allowed = sessionStorage.getItem(consentKey) === 'yes';
    if (allowed) localStorage.setItem(invitationKey, '1');
  } catch {
    return;
  }

  function render(asking = false) {
    footer.hidden = !eligible && !allowed;
    invite.hidden = !asking;
    manage.hidden = asking;
    settings.hidden = allowed;
    stop.hidden = !allowed;
    footer.querySelector<HTMLElement>('[data-summary]')!.hidden = allowed;
    footer.querySelector<HTMLElement>('[data-allowed]')!.hidden = !allowed;
    if (!allowed || !eligible || recording) return;
    const recorder = document.createElement('script');
    recorder.src = new URL('recorder.js', script.src).href;
    recorder.dataset.websiteId = script.dataset.websiteId;
    recording = true;
    document.addEventListener('astro:before-preparation', (e) => {
      if (!replayPage((e as Event & { to: URL }).to, base)) e.preventDefault();
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted && sessionStorage.getItem(consentKey) !== 'yes') stopRecording();
    });
    document.head.append(recorder);
  }

  // Remember that we asked, never a permanent grant. A later visit can still
  // opt in from the footer, even if the first invitation was ignored.
  const start = window.scrollY;
  function passBy() {
    if (Math.abs(window.scrollY - start) < window.innerHeight || invite.matches(':focus-within')) return;
    window.removeEventListener('scroll', passBy);
    render();
  }
  function offerOnce() {
    if (!eligible || allowed || document.hidden) return;
    try {
      if (localStorage.getItem(invitationKey)) return;
      localStorage.setItem(invitationKey, '1');
    } catch {
      return;
    }
    render(true);
    window.addEventListener('scroll', passBy, { passive: true, signal });
    void tracker()?.track('回放邀请展示');
  }

  function choose(event: Event) {
    if (!event.isTrusted) return;
    const enable = event.currentTarget === allow;
    if (enable && (!eligible || invite.hidden)) return;
    window.removeEventListener('scroll', passBy);
    try {
      if (enable) sessionStorage.setItem(consentKey, 'yes');
      else sessionStorage.removeItem(consentKey);
    } catch {
      if (recording) stopRecording();
      footer.hidden = true;
      return;
    }
    allowed = enable;
    if (allowed) void tracker()?.track('开启回放', { source });
    if (!allowed && recording) stopRecording();
    else render();
  }

  for (const button of [allow, decline, stop]) button.addEventListener('click', choose, { signal });
  settings.addEventListener(
    'click',
    () => {
      source = 'settings';
      render(true);
      allow.focus({ preventScroll: true });
    },
    { signal }
  );
  document.addEventListener(
    'keydown',
    (event) => {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        !invite.hidden &&
        !document.querySelector('dialog[open], #header.expanded')
      )
        choose(event);
    },
    { signal }
  );
  render();
  if (document.hidden) document.addEventListener('visibilitychange', offerOnce, { once: true, signal });
  else offerOnce();
}

export default function setup(page: PageContext) {
  const { signal } = page;
  const script = document.querySelector<HTMLScriptElement>('script[data-website-id][data-auto-pageview="false"]');
  const footer = document.querySelector<HTMLElement>('[data-demo-privacy]');
  if (!script?.dataset.websiteId || script.dataset.domains !== location.hostname || !footer) return;
  if (
    navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
  )
    return;
  const track = (name: string, data?: Record<string, string>) => {
    const send = () => {
      void tracker()?.track(name, data);
    };
    // A direct link can finish rendering before the async tracker has loaded.
    if (tracker()) send();
    else script.addEventListener('load', send, { once: true, signal });
  };
  if (tracker()) replayControls(footer, script, page);
  else script.addEventListener('load', () => replayControls(footer, script, page), { once: true, signal });

  // Only known controls and fixed choices. Never read a manuscript, form value,
  // file name, search query or the text of a link inside the preview.
  const wizard = document.querySelector<HTMLDialogElement>('aw-tryout dialog');
  if (wizard) {
    let opened = false;
    const ready = () => {
      if (!wizard.open) return;
      // Loading the default preview is not a visitor choosing to try it.
      if (wizard.dataset.source === 'starter') {
        track('示例首页已加载');
        return;
      }
      if (!opened) track('打开建站向导');
      opened = true;
      switch (wizard.dataset.source) {
        case 'files':
          track('成功导入文章');
          break;
        case 'article':
          track('试排公开文章');
          break;
        case 'sample':
          track('试用示例');
          break;
      }
    };
    wizard.addEventListener('awai:preview-ready', ready, { signal });
    // Once per visit to this page, only when the link actually came into view.
    const feedback = wizard.querySelector<HTMLAnchorElement>('[data-zip-feedback] a');
    if (feedback && 'IntersectionObserver' in window) {
      const observe = () => {
        if (document.hidden) observer.disconnect();
        else observer.observe(feedback);
      };
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (document.hidden || !entry.isIntersecting || entry.intersectionRatio < 0.5) return;
          observer.disconnect();
          document.removeEventListener('visibilitychange', observe);
          track('向导反馈入口展示');
        },
        { threshold: 0.5 }
      );
      signal.addEventListener('abort', () => observer.disconnect(), { once: true });
      document.addEventListener('visibilitychange', observe, { signal });
      observe();
    }
    wizard.addEventListener(
      'close',
      () => {
        opened = false;
      },
      { signal }
    );
    ready();
  }

  document.addEventListener(
    'click',
    (e) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>('a,button') : null;
      if (!el || el.closest('[data-canvas],#post-comments')) return;
      if (el.matches('aw-tryout a[download="awai-blog.zip"]')) return track('生成博客 ZIP');
      if (el.matches('aw-tryout a[download="awai-style.yaml"]')) return track('导出外观');
      if (!e.isTrusted) return;
      if (el.matches('.layout-options [data-view]') && el.getAttribute('aria-pressed') !== 'true') {
        const layout = el.dataset.view!;
        if (['list', 'grid', 'columns'].includes(layout)) track('切换首页布局', { layout });
      } else if (el.matches('aw-tryout [data-pick]')) track('选择本地文章');
      else if (el.matches('aw-tryout [data-review]')) track('查看下载内容');
      else if (el.matches('aw-tryout [data-zip]')) track('请求生成 ZIP');
      else if (el.matches('aw-tryout [data-zip-feedback] a')) track('打开向导反馈');
      else if (el.matches('aw-tryout [data-preset]')) {
        const preset = ['journal', 'technical', 'portfolio'][Number(el.dataset.preset)];
        if (preset) track('切换博客类型', { preset });
      } else if (el.closest('aw-tryout')) return;
      else if (el.matches('[data-aw-locale]')) track('切换语言');
      else if (el.matches('[data-aw-toggle-color-scheme]')) track('切换明暗');
      else if (el.matches('aw-search a')) track('打开搜索结果');
      else if (
        el instanceof HTMLAnchorElement &&
        el.origin === 'https://github.com' &&
        /^\/dsyfb437\/awai(?:\/|$)/.test(el.pathname)
      ) {
        track(
          el.pathname.endsWith('.zip')
            ? '下载主题源码'
            : el.pathname === '/dsyfb437/awai/generate'
              ? '使用 GitHub 模板'
              : '前往 GitHub'
        );
      }
    },
    { signal, capture: true }
  );

  document.addEventListener(
    'change',
    (e) => {
      const input = e.target;
      if (
        !(input instanceof HTMLInputElement) ||
        !input.checked ||
        !input.matches('aw-appearance [name=layout],aw-tryout [name=try-layout]')
      )
        return;
      if (['list', 'grid', 'columns'].includes(input.value)) track('试排布局', { layout: input.value });
    },
    { signal }
  );

  // Count viewport milestones once per navigation, using the body, not the
  // full page (comments and related posts can be much longer than the text).
  const body = document.querySelector('aw-post-body .post-prose > [data-pagefind-body]');
  if (!body) return;
  const steps = [50, 90];
  // Returning with Back/Forward can scroll to the previous position by itself.
  let started = false;
  const start = () => {
    started = true;
  };
  for (const event of ['wheel', 'touchmove']) {
    window.addEventListener(event, start, { signal, passive: true, once: true });
  }
  window.addEventListener(
    'pointerdown',
    (event) => {
      if (event.clientX >= document.documentElement.clientWidth) start();
    },
    { signal, passive: true }
  );
  window.addEventListener(
    'keydown',
    (event) => {
      if (['ArrowDown', 'End', 'PageDown', ' '].includes(event.key)) start();
    },
    { signal }
  );
  const measure = () => {
    if (!started || !steps.length || document.hidden) return;
    const rect = body.getBoundingClientRect();
    if (rect.height <= 0 || rect.top > innerHeight || rect.bottom < 0) return;
    const visible = ((innerHeight - rect.top) * 100) / rect.height;
    while (steps.length && visible >= steps[0]) track('正文滚动 ' + steps.shift() + '%');
  };
  window.addEventListener('scroll', measure, { signal, passive: true });
}
