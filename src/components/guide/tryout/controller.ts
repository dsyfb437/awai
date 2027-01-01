import { copyText, isEnglish } from './copy.ts';
import { accentStyle, readingStyle, appearanceYaml, fontStacks, type Appearance } from '~/utils/appearance';
import { sharedArticle } from './shared-article';
import { workbench } from './workbench';
import { imageName, imagePattern as picture } from './files';
import type { TrialPost } from './parse';
import { article, element, listItem } from './render';

const markdown = /\.(?:mdx?|markdown)$/i;
const maxBytes = 32 * 1024 * 1024;

function examples() {
  return [
    [
      'by-the-sea',
      copyText('坐哪边能看见海？', 'Which side faces the sea?'),
      copyText('随笔', 'Notes'),
      '2026-12-07',
      copyText('攻略是对的，我坐的是反方向的车。', 'The guide was right. My train was going the other way.'),
      copyText(
        '上车之前特意查了一下，靠左坐能看到海。挑了个左边靠窗的位置，一路上全是山。\n\n对面的人开始拍照的时候我才想起来看了一眼，攻略写的是回程。\n\n好在中途下去了不少人，挪到对面，刚好赶上下一段。\n\n回来的时候倒是记得坐左边了。\n\n天黑了。',
        'I’d looked this up specially before I got on. Sit on the left for a view of the sea. I found a window seat on the left and spent the next half hour looking at mountains.\n\nWhen everyone across the aisle got their cameras out, I checked the guide again. It was for the return trip.\n\nQuite a few people got off at the next stop. I moved across just in time for the next stretch of coast.\n\nOn the way back I remembered to sit on the left.\n\nIt was dark.'
      ),
    ],
    [
      'rss-reader',
      copyText('用 RSS 看博客', 'Reading blogs with RSS'),
      copyText('博客', 'Blogging'),
      '2026-12-06',
      copyText(
        '点开页脚那个小图标，怎么是一整页 XML？',
        'I clicked the little icon in the footer. Why did I get a whole page of XML?'
      ),
      copyText(
        '博客页脚那个带两道弧线的小图标，一般就是 RSS。它指向一份给阅读器看的文章列表。订阅几个博客以后，打开阅读器就能一起看它们最近发了什么。\n\n## 添加订阅地址\n\n在阅读器里选「添加订阅」，粘贴博客的订阅地址。有些阅读器也认识首页地址，会自己找到页面里的订阅源。',
        'The little icon with two arcs usually links to an RSS feed. The XML is a list of posts for your feed reader. I subscribe to a few blogs and read their latest posts in one place.\n\n## Adding a feed\n\nChoose “Add feed” in your reader and paste the address. Some readers will also accept the blog’s home page and find the feed for you.'
      ),
    ],
    [
      'last-train',
      copyText('末班车', 'The last train'),
      copyText('随笔', 'Notes'),
      '2026-11-27',
      copyText('还好赶上了。', 'Made it.'),
      copyText(
        '跑到站台的时候，车还停在那里。上车以后才有空看一眼时间。\n\n还有七分钟发车。\n\n对面坐着一个刚跑上来的人，也在看表。过了一会儿又上来一个。大家好像都觉得自己是最后一个。\n\n真到开车的时候，门口反而一个人也没有。',
        'I ran onto the platform. The train was still there. Once I was on board I had time to look at my watch.\n\nSeven minutes to go.\n\nSomeone opposite me had just run in too. He was looking at his watch. A little later someone else came running. I think each of us thought we were the last one.\n\nWhen the train finally left, there was no one at the door.'
      ),
    ],
  ].map(
    ([slug, title, category, date, description, body], i) =>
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
        slug + '.md'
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
  let loading: AbortController | undefined;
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
    loading?.abort();
    loading = undefined;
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
    coverOptions.querySelector('legend')!.textContent = stacked
      ? copyText('封面', 'Covers')
      : copyText('封面位置', 'Cover position');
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
  function scrollToPosts() {
    const gap = display.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
    canvas.scrollTop += gap - 24;
  }
  function draw(changed?: string) {
    const listChange = changed === 'try-layout' || changed === 'try-cover';
    if (listChange || changed === 'opening') {
      // Reveal the setting the reader just changed without stealing focus from the control.
      selected = -1;
      canvas.scrollTop = 0;
    }
    const style = settings();
    adaptCover();
    const archive = selected === -2;
    canvas.style.cssText = [accentStyle(style.accent), style.reading ? readingStyle(style.reading) : ''].join(';');
    canvas.toggleAttribute('data-home', selected === -1);
    wizard.format();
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
      const back = element(
        'button',
        'try-back',
        returnToArchive ? copyText('← 归档', '← Archive') : copyText('← 文章', '← Posts')
      );
      back.type = 'button';
      back.dataset.back = '';
      display.replaceChildren(back, article(posts[selected], resolveImage, wizard.nav()));
    } else {
      const list = element('ul', 'journal-list');
      const block = element('div', 'journal-index');
      block.dataset.mode = archive ? 'archive' : style.layout;
      for (const [index, post] of posts.entries()) list.append(listItem(post, index, resolveImage));
      block.append(list);
      display.replaceChildren(block);
    }
    if (listChange && !get('[data-profile]').hidden) scrollToPosts();
    const missing = posts.filter((p) => p.image && !resolveImage(p.image)).length;
    note(
      [
        message,
        missing && !sample && style.cover !== 'none'
          ? copyText('有 ', 'Missing covers: ') +
            missing +
            copyText(
              ' 张封面未载入。可补选同名本地图片，外链不会请求。',
              '. Choose matching local files. Remote images are never requested.'
            )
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
  // A native close event can arrive after the next preview has started.
  // Clear the previous source once, before starting that preview's worker.
  function clearClosedPreview() {
    if (!dialog.open && dialog.dataset.source) clear();
  }
  function open(
    files: File[],
    source: 'files' | 'sample' | 'article' | 'starter' = 'files',
    { shared, initialFile }: { shared?: Map<string, string>; initialFile?: string } = {}
  ) {
    clearClosedPreview();
    cancel();
    const documents = files.filter((f) => markdown.test(f.name));
    const pictures = files.filter((f) => picture.test(f.name));
    if (new Set(pictures.map((file) => imageName(file.name))).size !== pictures.length)
      return note(
        copyText(
          '有同名图片，请将它们改成不同的文件名再选择。',
          'Two images have the same name. Rename one before importing.'
        )
      );
    const size = [...documents, ...pictures].reduce((n, f) => n + f.size, 0);
    if (documents.length > 20 || pictures.length > 40 || size > maxBytes || documents.some((f) => f.size > 1024 * 1024))
      return note(
        copyText(
          '一次可选 20 篇文章、40 张图片，共 32 MB。每篇文章不能超过 1 MB。',
          'Select up to 20 posts and 40 images, 32 MB in total and 1 MB per post.'
        )
      );
    if (!documents.length) {
      if (!pictures.length || !posts.length || sample)
        return note(
          copyText(
            '请先选择 .md、.mdx 或 .markdown 文件，可以同时选择配图。',
            'Choose a .md, .mdx or .markdown file. You can include images.'
          )
        );
      const next = new Map(originals);
      for (const file of pictures) next.set(imageName(file.name), file);
      if (next.size > 40 || Array.from(next.values()).reduce((sum, n) => sum + n.size, documentBytes) > maxBytes)
        return note(
          copyText(
            '最多 40 张图片，连同文章共 32 MB。请把文章和需要的图片一起重新选择。',
            'Choose the posts and up to 40 images together, 32 MB in total.'
          )
        );
      addImages(pictures);
      wizard.refresh(posts, sample, originals, false);
      draw();
      return;
    }
    note(copyText('正在读取文章…', 'Reading posts…'));
    root.setAttribute('aria-busy', 'true');
    const fail = () => {
      cancel();
      note(
        copyText(
          '读不完这些文件，请试试单篇较短的 Markdown。',
          'Could not read these files. Try a shorter Markdown post.'
        )
      );
    };
    try {
      worker = new Worker(new URL('./parse.worker.ts', import.meta.url), { type: 'module' });
      timeout = window.setTimeout(fail, 12000);
      worker.onerror = fail;
      worker.onmessage = ({ data }: { data: { posts: TrialPost[]; errors: string[] } }) => {
        cancel();
        message = data.errors.slice(0, 2).join(' ');
        if (!data.posts.length) return note(message || copyText('没有可试排的文章。', 'No posts to preview.'));
        release();
        documentBytes = documents.reduce((n, f) => n + f.size, 0);
        posts = data.posts.sort((a, b) => b.date.localeCompare(a.date));
        sample = source !== 'files';
        if (shared) {
          for (const [key, path] of shared) images.set(key, path);
        } else if (sample) {
          document.querySelectorAll<HTMLImageElement>('aw-appearance .cover img').forEach((img, i) => {
            const src = new URL(img.currentSrc || img.src, document.baseURI);
            if (src.origin === location.origin) images.set(i + '.webp', src.href);
          });
        } else addImages(pictures);
        wizard.refresh(posts, sample, originals, true);
        get('[data-count]').textContent =
          (sample ? copyText('示例 · ', 'Sample · ') : '') +
          posts.length +
          copyText(' 篇文章', posts.length === 1 ? ' post' : ' posts');
        get('[data-outside]').textContent = '';
        instructions.hidden = true;
        if (!dialog.open) {
          if (source !== 'starter') wizard.panel('look');
          options.setAttribute('aria-expanded', String(source === 'starter'));
          dialog.showModal();
        }
        resize.observe(canvas);
        returnToArchive = false;
        previousScroll = 0;
        show(source === 'article' ? 0 : posts.findIndex((post) => post.file === initialFile));
        dialog.dataset.source = source;
        dialog.dispatchEvent(new Event('awai:preview-ready'));
      };
      worker.postMessage({ english: isEnglish(), files: documents });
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
    delete dialog.dataset.source;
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
      if ('pick' in data) {
        cancel();
        note('');
        picker.click();
      } else if ('examples' in data) open(examples(), 'sample');
      else if ('close' in data) dialog.close();
      else if ('export' in data) download();
      else if ('dismiss' in data) instructions.hidden = true;
      else if ('adjust' in data)
        options.setAttribute('aria-expanded', String(options.getAttribute('aria-expanded') !== 'true'));
      else if ('homepage' in data) {
        show(-1);
        if ('list' in data && !get('[data-profile]').hidden) scrollToPosts();
      } else if ('posts' in data) {
        scrollToPosts();
        canvas.focus({ preventScroll: true });
      } else if ('archive' in data) show(-2);
      else if ('back' in data) show(-3);
      else if ('post' in data) show(Number(data.post));
      else if ('reset' in data) {
        wizard.preset(0, false);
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
  dialog.addEventListener('close', clearClosedPreview, { signal });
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
  async function fromLink() {
    if (dialog.open || signal.aborted) return;
    clearClosedPreview();
    if (loading) {
      cancel();
      note('');
    }
    if (location.hash === '#try-sample') {
      // Select an existing sample after sorting. An unknown name opens the list.
      const slug = new URLSearchParams(location.search).get('post');
      return open(examples(), 'sample', { initialFile: slug ? slug + '.md' : undefined });
    }
    if (location.hash !== '#try-article' || !root.dataset.article) return;
    cancel();
    const pending = new AbortController();
    loading = pending;
    root.setAttribute('aria-busy', 'true');
    note(copyText('正在读取示例文章…', 'Loading the sample post…'));
    try {
      const { file, pictures } = await sharedArticle(root.dataset.article, pending.signal);
      if (!pending.signal.aborted) open([file], 'article', { shared: pictures });
    } catch {
      if (pending.signal.aborted) return;
      cancel();
      note(
        copyText(
          '这篇文章暂时打不开。可以先看看示例，或选择自己的文件。',
          'This post is unavailable. Try a sample or choose your own files.'
        )
      );
    }
  }
  root.hidden = false;
  window.addEventListener('hashchange', fromLink, { signal });
  // Start on the blog itself. Leave deep links to the guide, including #start,
  // alone. Clearing a fragment after closing the preview must not reopen it.
  if (!location.hash) open(examples(), 'starter');
  else void fromLink();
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
