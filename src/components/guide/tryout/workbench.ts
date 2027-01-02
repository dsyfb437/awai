import { backgrounds } from './background';
import { copyText, isEnglish } from './copy.ts';
import {
  type Appearance,
  type Reading,
  type Measure,
  metrics,
  openingTitleSize,
  inheritReading,
  appearanceYaml,
  isAccent,
} from '~/utils/appearance';
import { sectionNames, type Section } from '../../../../vendor/integration/utils/presets';
import { element } from './render';
import type { TrialPost } from './parse';
import { listedPictures, destination, type Starter } from './files';

const presets: (Appearance & { pages: Section[]; intro: boolean })[] = [
  { layout: 'list', font: 'inter', accent: 'default', icons: false, cover: 'right', pages: ['about'], intro: false },
  {
    layout: 'list',
    font: 'system',
    accent: 'jade',
    pages: ['projects', 'about'],
    intro: false,
    icons: false,
    cover: 'none',
    reading: { width: 48, size: 18, leading: 1.9 },
  },
  {
    layout: 'grid',
    font: 'system',
    accent: 'violet',
    pages: ['projects', 'gallery', 'about'],
    intro: true,
    icons: true,
    cover: 'right',
    reading: { width: 47, size: 17, leading: 1.8 },
  },
];

function photo(file: File) {
  if (!/^image\/(png|jpe?g|webp|avif)$/i.test(file.type) || file.size > 6 * 1024 * 1024)
    throw new Error(
      copyText(
        '请选择不超过 6 MB 的 JPG、PNG、WebP 或 AVIF 头像。',
        'Choose a JPG, PNG, WebP or AVIF avatar under 6 MB.'
      )
    );
  return crop(file);
}
async function crop(file: File) {
  const img = await createImageBitmap(file);
  try {
    const edge = Math.min(img.width, img.height);
    const c = element('canvas');
    c.width = c.height = Math.min(edge, 192);
    c.getContext('2d')!.drawImage(
      img,
      (img.width - edge) / 2,
      (img.height - edge) / 2,
      edge,
      edge,
      0,
      0,
      c.width,
      c.height
    );
    return await new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error())), 'image/png'));
  } finally {
    img.close();
  }
}

export function workbench(
  root: HTMLElement,
  signal: AbortSignal,
  callbacks: {
    draw: (changed?: string) => void;
    read: () => void;
    invalid: (reason: string) => void;
    style: () => Appearance;
  }
) {
  const get = <T extends HTMLElement = HTMLElement>(key: string) => root.querySelector<T>(key)!;
  const all = <T extends HTMLElement = HTMLElement>(key: string) => [...root.querySelectorAll<T>(key)];
  const input = (key: string) => get<HTMLInputElement>(key);
  const field = (name: string) =>
    get<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[name="' + name + '"]').value.trim();
  const setColor = (value: string) => {
    input('[data-color]').value = value;
    input('[data-hex]').value = value;
    input('[data-hex]').removeAttribute('aria-invalid');
  };
  const options = get('.try-options'),
    adjust = get('[data-adjust]'),
    dialog = get<HTMLDialogElement>('dialog');
  const canvas = get('[data-canvas]'),
    portrait = get<HTMLImageElement>('[data-portrait]');
  const files = get('[data-manifest]'),
    result = get('[data-result]'),
    feedback = root.querySelector<HTMLElement>('[data-zip-feedback]'),
    download = get<HTMLButtonElement>('[data-zip]');
  const scope = input('[name=publish]');
  const profile = get('[data-profile]');
  const height = () => input('[name=height]:checked').value;
  const opening = () => (height() === 'none' ? field('blurb') : height()) as NonNullable<Starter['opening']>;
  const previewStarter = () => (height() !== 'none' || opening() === 'shoreline') && root.dataset.previewStarter;
  let sections: Section[] = [];
  let reading: Reading = { ...inheritReading };
  let posts: TrialPost[] = [];
  const pictures = new Map<string, File>();
  let sample = false;
  let avatar: Blob | undefined;
  let faceId = 0;
  let worker: Worker | undefined;
  let timer: number | undefined;

  const backdrop = backgrounds(root, signal, (dark) => {
    cancel();
    if (dark !== undefined) night(dark);
    callbacks.draw('opening');
  });

  let editor = 'site';
  function panel(name: string) {
    if (name !== 'files') editor = name;
    adjust.setAttribute('aria-expanded', 'true');
    for (const el of all('[data-panel]')) el.setAttribute('aria-pressed', String(el.dataset.panel === name));
    for (const el of all('[data-sheet]')) el.hidden = el.dataset.sheet !== name;
    options.scrollTop = 0;
    get('[data-review]').setAttribute('aria-expanded', String(name === 'files'));
  }
  function chosen() {
    return all<HTMLInputElement>('input[data-include]:checked')
      .map((item) => posts[Number(item.dataset.include)])
      .filter(Boolean);
  }
  function cancel() {
    worker?.terminate();
    worker = undefined;
    clearTimeout(timer);
    download.disabled = listedPictures(chosen(), pictures).missing.length > 0;
    result.textContent = '';
    if (feedback) feedback.hidden = true;
  }
  function resetFace(image?: Blob) {
    ++faceId;
    if (portrait.src.startsWith('blob:')) URL.revokeObjectURL(portrait.src);
    avatar = image;
    const src = image ? URL.createObjectURL(image) : '';
    for (const img of [portrait, get<HTMLImageElement>('[data-profile-avatar]')]) {
      if (src) img.src = src;
      else img.removeAttribute('src');
      img.hidden = !image;
    }
    get('[data-remove-face]').hidden = !image;
    get('[data-avatar]').textContent = image
      ? copyText('更换头像', 'Change avatar')
      : copyText('选择头像', 'Pick avatar');
  }
  function mark(index: number) {
    all('[data-preset]').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  function numbers() {
    for (const slider of all<HTMLInputElement>('[data-metric]')) {
      const key = slider.dataset.metric as Measure;
      const value = reading[key];
      const { initial, unit } = metrics[key];
      slider.value = String(value === 'inherit' ? initial : value);
      get('[data-value="' + key + '"]').textContent = slider.value + unit;
      slider.setAttribute('aria-valuetext', slider.value + unit);
    }
  }
  let customPages = false;
  let customIntro = false;
  function applyPages(choice: (typeof presets)[number]) {
    if (!customPages) {
      sections = [...choice.pages];
      for (const box of all<HTMLInputElement>('[name=section]')) box.checked = sections.includes(box.value as Section);
    }
    if (!customIntro) get<HTMLSelectElement>('[name=blurb]').value = choice.intro ? 'compact' : 'none';
  }
  function preset(i: number, includePages = true, draw = true) {
    const choice = presets[i];
    if (includePages) applyPages(choice);
    for (const key of ['layout', 'cover', 'font', 'accent'] as const)
      input('[name=try-' + key + '][value="' + choice[key] + '"]').checked = true;
    input('input[name=icons]').checked = choice.icons;
    get('.try-picker').hidden = true;
    reading = { ...(choice.reading || inheritReading) };
    numbers();
    mark(includePages ? i : -1);
    get('[data-instructions]').hidden = true;
    cancel();
    if (draw) callbacks.draw();
  }
  const names = JSON.parse(root.dataset.navigation!) as Record<string, Record<string, string>>;
  const nav = () => names[field('language')] ?? names['zh-CN'];
  function format() {
    const site = field('name') || nav()['我的博客'];
    const title = field('author') || site;
    const layout = opening();
    const framed = layout === 'half' || layout === 'full';
    const home = canvas.hasAttribute('data-home');
    const landscape = field('background');
    get('[data-list-intro]').hidden = framed;
    get('[data-scene-option]').hidden = !framed;
    get('[data-source-hint]').hidden = !previewStarter();
    get('[data-source-label]').textContent = previewStarter() ? 'main' : root.dataset.version!;
    get('[data-post-label]').textContent = nav()['文章'];
    get('[data-archive-label]').textContent = nav()['归档'];
    get('[data-blog]').textContent = site;
    profile.hidden = !home || !framed;
    profile.dataset.height = height();
    get('[data-profile] h2').textContent = title;
    get('[data-profile] p').textContent = field('description');
    get('[data-posts]').hidden = layout !== 'full';
    // Keep the animated sky out of the document until a profile needs it.
    let sky = profile.querySelector('aw-sky');
    backdrop.render(framed, canvas.classList.contains('dark'));
    if (profile.hidden || (landscape !== 'sea' && landscape !== 'sky')) sky?.remove();
    else {
      if (!sky) {
        const template = get<HTMLTemplateElement>('[data-landscape]');
        profile.prepend(template.content.cloneNode(true));
        sky = profile.querySelector('aw-sky')!;
      }
      sky.setAttribute('data-scene', landscape);
    }
    const blurb = get('[data-blurb]');
    blurb.hidden = !home || framed || layout === 'none';
    get('[data-shore]').hidden = layout !== 'shoreline';
    const heading = get('[data-blurb] h2');
    heading.textContent = title;
    heading.dataset.titleSize = openingTitleSize(title);
    get('[data-blurb] p').textContent = field('description');
    const label = get('[name=height]:checked + span').textContent!.trim();
    const detail = get(framed ? '[name=background] :checked' : '[name=blurb] :checked').textContent!;
    get('[data-home-summary]').textContent = framed ? label + ' · ' + detail : detail;
    const bar = get('[data-nav]');
    bar.dataset.menuLabel = nav()['栏目'];
    const labels = sections.length > 3 ? [nav()['栏目']] : sections.map((key) => nav()[sectionNames[key]]);
    bar.replaceChildren(...labels.map((title) => element('span', '', title)));
    get('[data-summary]').textContent = site + (field('author') ? ' · ' + field('author') : '');
    get('.try-picker').hidden = !input('[value=custom]').checked;
  }

  function manifest() {
    const selected = chosen();
    const { selected: images, missing } = listedPictures(selected, pictures);
    const visible = scope.checked ? selected.filter((post) => !post.draft).length : 0;
    get('[data-post-rule]').hidden = !selected.some((post) => !post.draft);
    get('[data-images]').textContent = [
      images.size
        ? copyText('随文图片 · ', 'Images · ') +
          [...images.values()].map((file) => file.name).join(copyText('、', ', '))
        : '',
      missing.length ? copyText('请补选图片 · ', 'Missing images · ') + missing.join(copyText('、', ', ')) : '',
    ]
      .filter(Boolean)
      .join(copyText('。', '. '));
    get('[data-post-options]').hidden = sample;
    get('[data-scope]').textContent = sample
      ? copyText(
          '示例文章仅供预览，下载后可以直接写第一篇。',
          'Sample posts stay in this preview. Your blog starts empty.'
        )
      : selected.length
        ? copyText('正式站显示 ', 'Published: ') +
          visible +
          copyText(' 篇，草稿 ', '. Drafts: ') +
          (selected.length - visible) +
          copyText(' 篇。', '. ') +
          (visible === selected.length
            ? ''
            : copyText('用 npm run dev:drafts 预览草稿。', 'Use npm run dev:drafts to preview drafts.'))
        : copyText(
            '暂未选择文章，下载后可以新建第一篇。',
            'No posts selected. You can write your first post after downloading.'
          );
    get('[data-privacy]').hidden = !selected.length;
    download.disabled = !!worker || !!missing.length;
    return { selected, images };
  }
  function refresh(next: TrialPost[], isExample: boolean, images: Map<string, File>, reset: boolean) {
    cancel();
    posts = next;
    sample = isExample;
    pictures.clear();
    for (const [key, file] of images) pictures.set(key, file);
    if (reset) {
      files.replaceChildren();
      scope.checked = false;
      if (!sample)
        posts.forEach((post, i) => {
          const label = element('label'),
            item = element('input');
          item.type = 'checkbox';
          item.dataset.include = String(i);
          item.disabled = !!post.restriction;
          label.append(
            item,
            element(
              'span',
              '',
              post.file +
                (post.draft ? copyText(' · 草稿', ' · Draft') : '') +
                (post.restriction ? ' · ' + post.restriction : '')
            )
          );
          files.append(label);
        });
    }
    format();
    manifest();
  }

  function start() {
    if (worker) return;
    const { selected, images } = manifest();
    if (download.disabled) return;
    try {
      destination(field('address'));
    } catch (error) {
      const url = input('[name=address]');
      url.setCustomValidity((error as Error).message);
      url.reportValidity();
      url.focus();
      return;
    }
    const version = root.dataset.version!;
    // The template URL is independent of all input. Blog content never leaves this Worker.
    const filename = previewStarter() || 'awai-v' + version + '.zip';
    const upstream = root.dataset.upstream ? root.dataset.upstream + filename : undefined;
    const preview = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
    const url =
      !upstream || preview
        ? new URL((root.dataset.template || location.pathname.replace(/\/?$/, '/')) + filename, location.origin).href
        : upstream;
    const now = new Date();
    const site: Starter = {
      language: field('language'),
      name: field('name') || nav()['我的博客'],
      author: field('author'),
      address: field('address'),
      description: field('description'),
      sections,
      opening: opening(),
      background: backdrop.value(),
      avatar,
      appearance: appearanceYaml(callbacks.style()),
      posts: selected.map(({ tokens: _, ...post }) => post),
      pictures: images,
      publish: scope.checked,
      today: new Date(+now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    };
    if (feedback) feedback.hidden = true;
    result.textContent = copyText(
      '正在下载空白模板，随后在本机打包…',
      'Downloading the starter and preparing the ZIP locally…'
    );
    download.disabled = true;
    const finish = (message: string) => {
      cancel();
      result.textContent = message;
    };
    try {
      worker = new Worker(new URL('./starter.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => {
        if (!data.zip) return finish(data.error || copyText('下载失败，请重试。', 'Download failed. Try again.'));
        const link = element('a');
        link.href = URL.createObjectURL(new Blob([data.zip], { type: 'application/zip' }));
        link.download = 'awai-blog.zip';
        dialog.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(link.href), 15000);
        finish(
          copyText(
            '已生成 awai-blog.zip。解压后打开 awai/START.md。',
            'Created awai-blog.zip. Unzip it and open awai/START.md.'
          )
        );
        if (feedback) {
          feedback.hidden = false;
          // Don't move the panel if the visitor has scrolled away during export.
          const button = download.getBoundingClientRect();
          const panel = options.getBoundingClientRect();
          if (button.bottom > panel.top && button.top < panel.bottom) feedback.scrollIntoView({ block: 'nearest' });
        }
      };
      worker.onerror = () =>
        finish(copyText('打包失败，请刷新后重试。', 'Could not create the ZIP. Refresh and try again.'));
      timer = window.setTimeout(
        () =>
          finish(
            copyText('下载超时，请检查网络后再试。', 'The download timed out. Check your connection and try again.')
          ),
        65000
      );
      worker.postMessage({ english: isEnglish(), url, version, site, fallback: preview ? upstream : undefined });
    } catch {
      finish(
        copyText(
          '打包程序启动失败，可以先在「外观」里下载配置。',
          'Your browser could not start the ZIP builder. You can still save the style.'
        )
      );
    }
  }

  function night(dark: boolean) {
    canvas.classList.toggle('dark', dark);
    backdrop.render(height() !== 'none', dark);
    get('[data-night]').setAttribute('aria-pressed', String(dark));
    get('[data-night]').setAttribute(
      'title',
      dark ? copyText('切换到浅色', 'Switch to light mode') : copyText('切换到深色', 'Switch to dark mode')
    );
  }
  function device(mode: string) {
    canvas.dataset.width = mode;
    for (const b of all('[data-width]:is(button)')) b.setAttribute('aria-pressed', String(b.dataset.width === mode));
  }
  dialog.addEventListener(
    'click',
    (event) => {
      const button = (event.target as Element).closest('button');
      if (!button) return;
      const data = button.dataset;
      if (data.panel) {
        panel(data.panel);
        if (data.panel === 'site') callbacks.draw('opening');
        if (data.panel === 'pages') canvas.scrollTop = 0;
        if (data.panel === 'look' && !profile.hidden) callbacks.draw('try-layout');
      }
      if ('review' in data) {
        const back = !get('[data-sheet=files]').hidden;
        if (!back && !backdrop.valid()) {
          panel('site');
          callbacks.draw('opening');
          backdrop.focus();
          return;
        }
        panel(back ? editor : 'files');
        get(back ? '[data-panel][aria-pressed=true]' : '[data-summary]').focus({ preventScroll: true });
      }
      if (data.preset !== undefined) preset(Number(data.preset));
      if (data.width) device(data.width);
      if ('night' in data) night(!canvas.classList.contains('dark'));
      if ('avatar' in data) input('[data-face]').click();
      if ('removeFace' in data) {
        resetFace();
        cancel();
      }
      if ('read' in data) {
        callbacks.read();
        adjust.setAttribute('aria-expanded', 'false');
      }
      if ('zip' in data) start();
    },
    { signal }
  );
  input('[data-face]').addEventListener(
    'change',
    async (event) => {
      const pick = event.target as HTMLInputElement;
      const file = pick.files?.[0];
      pick.value = '';
      if (!file) return;
      const request = ++faceId;
      cancel();
      try {
        const image = await photo(file);
        if (request === faceId) {
          cancel();
          resetFace(image);
          callbacks.draw();
        }
      } catch (err) {
        if (request === faceId)
          callbacks.invalid(
            err instanceof Error && /^(?:请|Choose )/.test(err.message)
              ? err.message
              : copyText('请尝试其他头像图片。', 'Try another avatar.')
          );
      }
    },
    { signal }
  );
  dialog.addEventListener(
    'input',
    (event) => {
      const control = event.target as HTMLInputElement;
      if (control.type === 'file') return;
      cancel();
      get('[data-instructions]').hidden = true;
      if (control.matches('[name=height],[name=blurb],[name=background]')) {
        customIntro = true;
        callbacks.draw('opening');
        return;
      }
      if (control.name === 'section') {
        customPages = true;
        const id = control.value as Section;
        sections = sections.filter((key) => key !== id);
        if (control.checked) sections.push(id);
      }
      if (control.name === 'address') control.setCustomValidity('');
      if (control.hasAttribute('data-include') || control === scope) {
        manifest();
        return;
      }
      if ('metric' in control.dataset) {
        reading[control.dataset.metric as Measure] = control.valueAsNumber;
        numbers();
      }
      if (control.matches('[data-color],[data-hex]')) {
        if (!/^#[a-f0-9]{6}$/i.test(control.value)) {
          control.setAttribute('aria-invalid', 'true');
          return;
        }
        setColor(control.value);
      }
      if (control.closest('[data-sheet=look]')) mark(-1);
      format();
      manifest();
      if (control.matches('[data-field],[name=section],[name=language]')) return;
      callbacks.draw(control.name);
    },
    { signal }
  );
  input('[data-hex]').addEventListener('blur', () => setColor(input('[data-color]').value), { signal });

  function clear() {
    cancel();
    resetFace();
    pictures.clear();
    posts = [];
    sample = false;
    sections = [];
    for (const item of all<HTMLInputElement>('[data-field]')) {
      item.value = '';
      item.setCustomValidity('');
    }
    for (const item of all<HTMLInputElement>('[name=section],[name=publish]')) item.checked = false;
    const language = get<HTMLSelectElement>('[name=language]');
    language.value = language.querySelector('option[selected]')?.getAttribute('value') || 'zh-CN';
    files.replaceChildren();
    get('[data-images]').textContent = '';
    get('[data-nav]').replaceChildren();
    get('[data-blog]').textContent = 'Awai';
    get('[data-blurb] p').textContent = '';
    get('[data-blurb] h2').textContent = '';
    input('[name=height][value=none]').checked = true;
    get<HTMLSelectElement>('[name=background]').value = 'sea';
    backdrop.clear();
    profile.querySelector('aw-sky')?.remove();
    profile.hidden = true;
    get('[data-profile] h2').textContent = '';
    get('[data-profile] p').textContent = '';
    get('[data-home-summary]').textContent = '';
    customIntro = false;
    customPages = false;
    preset(0, true, false);
    get('[data-summary]').textContent = '';
    panel('site');
    adjust.setAttribute('aria-expanded', 'false');
    device('desktop');
    night(document.documentElement.classList.contains('dark'));
  }
  applyPages(presets[0]);
  numbers();
  night(document.documentElement.classList.contains('dark'));
  return {
    clear,
    panel,
    refresh,
    preset,
    nav,
    format,
    color: () => {
      const value = input('[data-color]').value;
      return isAccent(value) ? value : 'default';
    },
    reading: () => (Object.values(reading).every((value) => value === 'inherit') ? undefined : reading),
  };
}
