import { watchCommentActivation } from '~/utils/comment-client';
import { dynamicCommentPath } from '~/utils/comment-path';

type Instance = { destroy(): void; setDarkMode?(dark: boolean): void };
type Init = (options: Record<string, unknown>) => Instance | null;
type Configure = (this: { page: { identifier: string; url: string; title: string } }) => void;
type DisqusWindow = Window & {
  DISQUS?: { reset(options: { reload: true; config: Configure }): void };
  disqus_config?: Configure;
};

function mountDisqus(container: HTMLElement, shortname: string, path: string, signal: AbortSignal) {
  if (!/^[a-z\d](?:[a-z\d-]{0,48}[a-z\d])?$/i.test(shortname)) throw new Error('Invalid Disqus shortname');
  const host = window as DisqusWindow;
  container.id = 'disqus_thread';
  const origin = document.querySelector<HTMLLinkElement>('link[rel=canonical]')?.href || location.href;
  const configure: Configure = function () {
    this.page.identifier = path.replace(/^\/+|\/+$/g, '') || 'index';
    this.page.url = new URL(path, origin).href;
    this.page.title = document.title;
  };
  if (host.DISQUS) {
    host.DISQUS.reset({ reload: true, config: configure });
    return;
  }
  host.disqus_config = configure;
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://' + shortname + '.disqus.com/embed.js';
    script.async = true;
    script.dataset.timestamp = String(Date.now());
    script.onload = () => (host.DISQUS ? resolve() : reject(new Error('Disqus failed')));
    script.onerror = () => reject(new Error('Disqus failed'));
    signal.addEventListener(
      'abort',
      () => {
        if (host.disqus_config === configure) delete host.disqus_config;
        script.remove();
        resolve();
      },
      { once: true }
    );
    container.append(script);
  });
}

function loadStyle(source: string, signal: AbortSignal) {
  const url = new URL(source, document.baseURI);
  return new Promise<void>((resolve, reject) => {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = url.href;
    sheet.onload = () => resolve();
    sheet.onerror = () => reject(new Error('Stylesheet failed'));
    signal.addEventListener(
      'abort',
      () => {
        sheet.remove();
        resolve();
      },
      { once: true }
    );
    document.head.append(sheet);
  });
}

// Artalk bundles English and Simplified Chinese. Its other ESM packs register
// themselves when imported. Keep the SDK and translations on the same host/version.
async function artalkLocale(sdk: URL, locale: unknown) {
  const pack = locale === 'ja-JP' ? 'ja' : locale;
  if (pack !== 'ja' && pack !== 'zh-TW') return locale;
  const url = new URL('./i18n/' + pack + '.mjs', sdk);
  try {
    await import(/* @vite-ignore */ url.href);
    return pack;
  } catch {
    // Self-hosted clients may omit the optional language files.
    return pack === 'zh-TW' ? 'zh-CN' : 'en';
  }
}

class ExtraComments extends HTMLElement {
  private unwatch?: () => void;
  private controller?: AbortController;
  private retries = 0;

  connectedCallback() {
    this.unwatch?.();
    this.unwatch = watchCommentActivation(this, this.activate);
    this.querySelector<HTMLButtonElement>('[data-comment-retry]')!.onclick = this.activate;
  }
  disconnectedCallback() {
    this.unwatch?.();
    this.controller?.abort();
    this.controller = undefined;
  }
  private activate = async () => {
    if (this.controller || !this.isConnected) return;
    const controller = (this.controller = new AbortController());
    const { signal } = controller;
    const panel = this.querySelector<HTMLElement>('[data-comment-mount]')!;
    const status = this.querySelector<HTMLElement>('[data-comment-status]')!;
    const retry = this.querySelector<HTMLButtonElement>('[data-comment-retry]')!;
    const path = dynamicCommentPath() || this.dataset.path!;
    const timer = setTimeout(() => fail(), 15000);
    const fail = () => {
      if (signal.aborted) return;
      controller.abort();
      this.controller = undefined;
      this.retries++;
      status.textContent = status.dataset.failed!;
      retry.hidden = false;
    };
    status.textContent = status.dataset.pending!;
    retry.hidden = true;
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        panel.replaceChildren();
      },
      { once: true }
    );
    // Use a fresh mount point on retry. A late SDK response cannot overwrite a new thread.
    const mount = document.createElement('div');
    panel.replaceChildren(mount);
    try {
      const { sdkUrl, cssUrl, ...config } = JSON.parse(this.dataset.options!);
      if (this.dataset.provider === 'disqus') {
        await mountDisqus(mount, config.shortname.trim(), path, signal);
      } else {
        const url = new URL(sdkUrl, document.baseURI);
        if (this.retries) url.searchParams.set('retry', String(this.retries));
        const moduleUrl = url.href;
        const [sdk, locale]: [{ init: Init }, unknown, void] = await Promise.all([
          import(/* @vite-ignore */ moduleUrl),
          this.dataset.provider === 'artalk' ? artalkLocale(url, config.locale) : undefined,
          loadStyle(cssUrl, signal),
        ]);
        if (signal.aborted) return;
        const dark = () => document.documentElement.classList.contains('dark');
        const instance =
          this.dataset.provider === 'waline'
            ? sdk.init({
                ...config,
                el: mount,
                serverURL: config.serverURL.trim(),
                path,
                dark: 'html.dark',
                comment: false,
                pageview: false,
              })
            : sdk.init({
                ...config,
                el: mount,
                locale,
                server: config.server.trim(),
                site: config.site?.trim() || this.dataset.site,
                pageKey: path,
                pageTitle: document.title,
                darkMode: dark(),
                pvAdd: false,
              });
        if (!instance) throw new Error('Could not mount comments');
        const observer = new MutationObserver(() => instance.setDarkMode?.(dark()));
        if (instance.setDarkMode)
          observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        signal.addEventListener(
          'abort',
          () => {
            observer.disconnect();
            instance.destroy();
          },
          { once: true }
        );
      }
      if (!signal.aborted) status.textContent = '';
    } catch {
      fail();
    } finally {
      clearTimeout(timer);
    }
  };
}

if (!customElements.get('aw-extra-comments')) customElements.define('aw-extra-comments', ExtraComments);
