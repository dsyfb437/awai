export interface PageContext {
  url: URL;
  signal: AbortSignal;
}
export interface PostContext extends PageContext {
  id: string;
  article: HTMLElement;
  body: HTMLElement;
}

type Cleanup = () => void;
type Setup<T> = (context: T) => void | Cleanup | Promise<void | Cleanup>;
type Loader<T> = () => Promise<{ default: Setup<T> }>;
interface Entries {
  client?: Loader<PageContext>;
  post?: Loader<PostContext>;
}

function safely(cleanup: Cleanup) {
  try {
    cleanup();
  } catch (error) {
    console.error('[Awai] extension cleanup', error);
  }
}

async function mount<T extends PageContext>(name: string, load: Loader<T>, context: T) {
  const { signal } = context;
  try {
    const module = await load();
    if (signal.aborted) return;
    if (typeof module.default !== 'function') throw new TypeError('Expected a default function in ' + name);
    const cleanup = await module.default(context);
    if (typeof cleanup !== 'function') return;
    if (signal.aborted) safely(cleanup);
    else signal.addEventListener('abort', () => safely(cleanup), { once: true });
  } catch (error) {
    if (!signal.aborted) console.error('[Awai] site/extensions/' + name, error);
  }
}

export function install({ client, post }: Entries) {
  let active: AbortController | undefined;
  function leave() {
    active?.abort();
    active = undefined;
  }
  function enter() {
    leave();
    active = new AbortController();
    const signal = active.signal;
    if (client) void mount('client', client, { signal, url: new URL(location.href) });
    if (!post) return;
    const article = document.querySelector<HTMLElement>('article[data-post-id]:not([data-post-locked])');
    const body = article?.querySelector<HTMLElement>('aw-post-body .post-prose > [data-pagefind-body]');
    if (!article || !body) return;
    void mount('post', post, {
      signal,
      url: new URL(location.href),
      article,
      body,
      id: decodeURIComponent(article.dataset.postId!),
    });
  }
  document.addEventListener('astro:before-swap', leave);
  document.addEventListener('astro:page-load', enter);
  if (import.meta.hot)
    import.meta.hot.dispose(() => {
      document.removeEventListener('astro:before-swap', leave);
      document.removeEventListener('astro:page-load', enter);
      leave();
    });
}
