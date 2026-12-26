import { accentStyle, readingStyle, appearanceYaml, fontStacks, type Appearance } from '~/utils/appearance';
import { workbench } from './workbench';
import { imageName, imagePattern as picture } from './files';
import type { TrialPost } from './parse';
import { article, element, listItem } from './render';

const markdown = /\.(?:mdx?|markdown)$/i;
const maxBytes = 32 * 1024 * 1024;

function examples() {
  return [
    [
      '坐哪边能看见海？',
      '随笔',
      '2026-12-07',
      '攻略是对的，我坐的是反方向的车。',
      '上车之前特意查了一下，靠左坐能看到海。挑了个左边靠窗的位置，一路上全是山。\n\n对面的人开始拍照的时候我才想起来看了一眼，攻略写的是回程。\n\n好在中途下去了不少人，挪到对面，刚好赶上下一段。\n\n回来的时候倒是记得坐左边了。\n\n天黑了。',
    ],
    [
      '用 RSS 看博客',
      '博客',
      '2026-12-06',
      '点开页脚那个小图标，怎么是一整页 XML？',
      '博客页脚那个带两道弧线的小图标，一般就是 RSS。它指向一份给阅读器看的文章列表。订阅几个博客以后，打开阅读器就能一起看它们最近发了什么。\n\n## 添加订阅地址\n\n在阅读器里选「添加订阅」，粘贴博客的订阅地址。有些阅读器也认识首页地址，会自己找到页面里的订阅源。',
    ],
    [
      '末班车',
      '随笔',
      '2026-11-27',
      '还好赶上了。',
      '跑到站台的时候，车还停在那里。上车以后才有空看一眼时间。\n\n还有七分钟发车。\n\n对面坐着一个刚跑上来的人，也在看表。过了一会儿又上来一个。大家好像都觉得自己是最后一个。\n\n真到开车的时候，门口反而一个人也没有。',
    ],
  ].map(
    ([title, category, date, description, body], i) =>
      new File(
        [
          [
            '---',
            'title: ' + title,
            'category: ' + category,
            'published: ' + date,
            'description: ' + description,
            'image: ' + i + '.webp',
            '---',
            body,
          ].join('\n'),
        ],
        i + '.md'
      )
  );
}

function mount(root: HTMLElement) {
  const events = new AbortController();
  const { signal } = events;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const picker = get<HTMLInputElement>('[data-picker]');
  const dialog = get<HTMLDialogElement>('dialog');
  const canvas = get('[data-canvas]');
  const display = get('[data-display]');
  const options = get('[data-adjust]');
  const instructions = get('[data-instructions]');
  const images = new Map<string, string>();
  const originals = new Map<string, File>();
  let documentBytes = 0;
  let posts: TrialPost[] = [];
  let sample = false;
  let selected = -1;
  let worker: Worker | undefined;
  let timeout: number;
  let previousScroll = 0;
  let returnToArchive = false;
  let message = '';
  const note = (text: string) => {
    get(dialog.open ? '[data-info]' : '[data-outside]').textContent = text;
  };
  function release() {
    for (const url of images.values()) if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    images.clear();
    originals.clear();
    documentBytes = 0;
  }
  function cancel() {
    clearTimeout(timeout);
    worker?.terminate();
    worker = undefined;
    root.removeAttribute('aria-busy');
  }
  const choose = (name: string) => get<HTMLInputElement>('input[name="try-' + name + '"]:checked').value;
  const coverOptions = get('[data-option=cover]');
  const adaptCover = () => {
    const stacked = canvas.clientWidth < 544 || choose('layout') !== 'list';
    coverOptions.toggleAttribute('data-stacked', stacked);
    coverOptions.querySelector('legend')!.textContent = stacked ? '封面' : '封面位置';
  };
  const resize = new ResizeObserver(adaptCover);
  const wizard = workbench(root, signal, {
    draw,
    read: () => show(selected >= 0 ? selected : 0),
    invalid: note,
    style: settings,
  });
  function settings(): Appearance {
    return {
      layout: choose('layout') as Appearance['layout'],
      cover: choose('cover') as Appearance['cover'],
      accent: choose('accent') === 'custom' ? wizard.color() : (choose('accent') as Appearance['accent']),
      reading: wizard.reading(),
      font: choose('font') as Appearance['font'],
      icons: get<HTMLInputElement>('input[name=icons]').checked,
    };
  }
  function draw() {
    const style = settings();
    adaptCover();
    const archive = selected === -2;
    canvas.style.cssText = [accentStyle(style.accent), style.reading ? readingStyle(style.reading) : ''].join(';');
    wizard.format();
    get('[data-blurb]').hidden = selected !== -1;
    if (style.font !== 'inter') {
      for (const key of [
        '--aw-display',
        '--copy',
        '--ui',
        '--aw-text',
        '--font-heading',
        '--aw-prose-font',
        '--aw-font-sans',
      ])
        canvas.style.setProperty(key, fontStacks[style.font]);
    }
    canvas.toggleAttribute('data-icons', style.icons);
    canvas.dataset.cover = style.cover;
    const resolveImage = (path: string) => images.get(imageName(path));
    if (selected >= 0) {
      const back = element('button', 'try-back', returnToArchive ? '← 归档' : '← 文章');
      back.type = 'button';
      back.dataset.back = '';
      display.replaceChildren(back, article(posts[selected], resolveImage));
    } else {
      const list = element('ul', 'journal-list');
      const block = element('div', 'journal-index');
      block.dataset.mode = archive ? 'archive' : style.layout;
      for (const [index, post] of posts.entries()) list.append(listItem(post, index, resolveImage));
      block.append(list);
      display.replaceChildren(block);
    }
    const missing = posts.filter((p) => p.image && !resolveImage(p.image)).length;
    note(
      [
        message,
        missing && !sample && style.cover !== 'none'
          ? '有 ' + missing + ' 张封面未载入。可补选同名本地图片，外链不会请求。'
          : '',
      ]
        .filter(Boolean)
        .join(' ')
    );
  }
  function show(index: number) {
    const back = index === -3;
    if (selected < 0 && index >= 0) {
      previousScroll = canvas.scrollTop;
      returnToArchive = selected === -2;
    }
    selected = back ? (returnToArchive ? -2 : -1) : index;
    draw();
    canvas.scrollTop = back ? previousScroll : 0;
    canvas.focus({ preventScroll: true });
  }
  function addImages(files: File[]) {
    for (const file of files) {
      const key = imageName(file.name);
      const old = images.get(key);
      if (old?.startsWith('blob:')) URL.revokeObjectURL(old);
      images.set(key, URL.createObjectURL(file));
      originals.set(key, file);
    }
  }
  function open(files: File[], isExample = false) {
    cancel();
    const documents = files.filter((f) => markdown.test(f.name));
    const pictures = files.filter((f) => picture.test(f.name));
    if (new Set(pictures.map((file) => imageName(file.name))).size !== pictures.length)
      return note('有同名图片，请将它们改成不同的文件名再选择。');
    const size = [...documents, ...pictures].reduce((n, f) => n + f.size, 0);
    if (documents.length > 20 || pictures.length > 40 || size > maxBytes || documents.some((f) => f.size > 1024 * 1024))
      return note('一次可选 20 篇文章、40 张图片，共 32 MB。每篇文章不能超过 1 MB。');
    if (!documents.length) {
      if (!pictures.length || !posts.length || sample)
        return note('请先选择 .md、.mdx 或 .markdown 文件，可以同时选择配图。');
      const next = new Map(originals);
      for (const file of pictures) next.set(imageName(file.name), file);
      if (next.size > 40 || Array.from(next.values()).reduce((sum, n) => sum + n.size, documentBytes) > maxBytes)
        return note('最多 40 张图片，连同文章共 32 MB。请把文章和需要的图片一起重新选择。');
      addImages(pictures);
      wizard.refresh(posts, sample, originals, false);
      draw();
      return;
    }
    note('正在读取文章…');
    root.setAttribute('aria-busy', 'true');
    const fail = () => {
      cancel();
      note('读不完这些文件，请试试单篇较短的 Markdown。');
    };
    try {
      worker = new Worker(new URL('./parse.worker.ts', import.meta.url), { type: 'module' });
      timeout = window.setTimeout(fail, 12000);
      worker.onerror = fail;
      worker.onmessage = ({ data }: { data: { posts: TrialPost[]; errors: string[] } }) => {
        cancel();
        message = data.errors.slice(0, 2).join(' ');
        if (!data.posts.length) return note(message || '没有可试排的文章。');
        release();
        documentBytes = documents.reduce((n, f) => n + f.size, 0);
        posts = data.posts.sort((a, b) => b.date.localeCompare(a.date));
        sample = isExample;
        if (sample) {
          document.querySelectorAll<HTMLImageElement>('aw-appearance .cover img').forEach((img, i) => {
            const src = new URL(img.currentSrc || img.src, document.baseURI);
            if (src.origin === location.origin) images.set(i + '.webp', src.href);
          });
        } else addImages(pictures);
        wizard.refresh(posts, sample, originals, true);
        get('[data-count]').textContent = (sample ? '示例 · ' : '') + posts.length + ' 篇文章';
        get('[data-outside]').textContent = '';
        instructions.hidden = true;
        options.setAttribute('aria-expanded', 'false');
        if (!dialog.open) dialog.showModal();
        resize.observe(canvas);
        show(-1);
      };
      worker.postMessage(documents);
    } catch {
      fail();
    }
  }
  function clear() {
    resize.disconnect();
    cancel();
    release();
    wizard.clear();
    posts = [];
    selected = -1;
    message = '';
    sample = false;
    picker.value = '';
    display.replaceChildren();
    get('[data-info]').textContent = '';
    get('[data-outside]').textContent = '';
    root.removeAttribute('data-drag');
  }
  function download() {
    const url = URL.createObjectURL(new Blob([appearanceYaml(settings())], { type: 'application/yaml' }));
    const link = element('a');
    link.href = url;
    link.download = 'awai-style.yaml';
    dialog.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    instructions.hidden = false;
  }
  root.addEventListener(
    'click',
    (event) => {
      const button = (event.target as Element).closest('button');
      if (!button) return;
      const data = button.dataset;
      if ('pick' in data) picker.click();
      else if ('examples' in data) open(examples(), true);
      else if ('close' in data) dialog.close();
      else if ('export' in data) download();
      else if ('dismiss' in data) instructions.hidden = true;
      else if ('adjust' in data)
        options.setAttribute('aria-expanded', String(options.getAttribute('aria-expanded') !== 'true'));
      else if ('homepage' in data) show(-1);
      else if ('archive' in data) show(-2);
      else if ('back' in data) show(-3);
      else if ('post' in data) show(Number(data.post));
      else if ('reset' in data) {
        wizard.preset(0);
      }
    },
    { signal }
  );
  picker.addEventListener(
    'change',
    () => {
      const files = Array.from(picker.files || []);
      picker.value = '';
      if (files.length) open(files);
    },
    { signal }
  );
  dialog.addEventListener('close', clear, { signal });
  root.addEventListener(
    'dragover',
    (event) => {
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      root.setAttribute('data-drag', '');
    },
    { signal }
  );
  root.addEventListener(
    'dragleave',
    (event) => {
      if (!root.contains(event.relatedTarget as Node | null)) root.removeAttribute('data-drag');
    },
    { signal }
  );
  root.addEventListener(
    'drop',
    (event) => {
      event.preventDefault();
      root.removeAttribute('data-drag');
      if (event.dataTransfer?.files.length) open(Array.from(event.dataTransfer.files));
    },
    { signal }
  );
  window.addEventListener(
    'pagehide',
    () => {
      dialog.close();
      clear();
    },
    { signal }
  );
  root.hidden = false;
  return () => {
    events.abort();
    dialog.close();
    clear();
  };
}

class Trial extends HTMLElement {
  private cleanup?: () => void;
  connectedCallback() {
    this.cleanup = mount(this);
  }
  disconnectedCallback() {
    this.cleanup?.();
  }
}
if (!customElements.get('aw-tryout')) customElements.define('aw-tryout', Trial);
