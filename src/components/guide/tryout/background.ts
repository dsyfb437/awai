import { copyText } from './copy';
import type { Starter } from './files';

// Decode locally and export the same pixels we preview, without file names or camera metadata.
async function prepare(file: File) {
  if (!/^image\/(png|jpe?g|webp|avif)$/i.test(file.type) || file.size > 12 * 1024 * 1024)
    throw new Error(
      copyText(
        '请选择 12 MB 以内的 JPG、PNG、WebP 或 AVIF 图片。',
        'Choose a JPG, PNG, WebP or AVIF image up to 12 MB.'
      )
    );
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((result) => (result ? resolve(result) : reject(new Error())), 'image/webp', 0.9)
    );
  } finally {
    bitmap.close();
  }
}

export function backgrounds(root: HTMLElement, signal: AbortSignal, changed: (dark?: boolean) => void) {
  const controls = root.querySelector<HTMLElement>('[data-background-images]')!;
  const message = controls.querySelector<HTMLElement>('[data-picture-error]')!;
  const picture = root.querySelector<HTMLElement>('[data-profile-picture]')!;
  const preview = picture.querySelector('img')!;
  const select = root.querySelector<HTMLSelectElement>('[name=background]')!;

  function slot(kind: 'day' | 'night') {
    const row = controls.querySelector<HTMLElement>(`[data-picture=${kind}]`)!;
    const input = row.querySelector('input')!;
    const pick = row.querySelector<HTMLButtonElement>('[data-pick-picture]')!;
    const remove = row.querySelector<HTMLButtonElement>('[data-remove-picture]')!;
    const thumb = pick.querySelector('img')!;
    const [add, replace] = pick.querySelectorAll('span');
    let image: Blob | undefined;
    let ticket = 0;

    function set(value?: Blob) {
      ticket++;
      row.removeAttribute('aria-busy');
      if (image) URL.revokeObjectURL(thumb.src);
      image = value;
      if (image) thumb.src = URL.createObjectURL(image);
      else thumb.removeAttribute('src');
      thumb.hidden = replace.hidden = remove.hidden = !image;
      pick.querySelector('svg')!.style.display = image ? 'none' : '';
      add.hidden = !!image;
      message.textContent = '';
    }

    async function choose(file: File) {
      const request = ++ticket;
      row.setAttribute('aria-busy', 'true');
      message.textContent = '';
      try {
        const result = await prepare(file);
        if (request !== ticket || signal.aborted) return;
        set(result);
        if (!controls.hidden) changed(kind === 'night' ? true : night.image ? false : undefined);
      } catch (err) {
        if (request !== ticket || signal.aborted) return;
        row.removeAttribute('aria-busy');
        message.textContent =
          err instanceof Error && /^(?:请|Choose )/.test(err.message)
            ? err.message
            : copyText('读不到这张图片，请换一张。', 'Could not read this image. Try another file.');
      }
    }

    pick.addEventListener('click', () => input.click(), { signal });
    input.addEventListener(
      'change',
      () => {
        const file = input.files?.[0];
        input.value = '';
        if (file) void choose(file);
      },
      { signal }
    );
    row.addEventListener(
      'drop',
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        root.removeAttribute('data-drag');
        const file = event.dataTransfer?.files[0];
        if (file) void choose(file);
      },
      { signal }
    );
    remove.addEventListener(
      'click',
      () => {
        set();
        changed();
        if (!row.hidden) pick.focus();
      },
      { signal }
    );
    return {
      row,
      pick,
      set,
      get image() {
        return image;
      },
      get src() {
        return thumb.getAttribute('src');
      },
    };
  }
  const day = slot('day');
  const night = slot('night');
  return {
    render(framed: boolean, dark: boolean) {
      controls.hidden = !framed || select.value !== 'image';
      night.row.hidden = !day.image && !night.image;
      const src = !controls.hidden && day.src ? (dark && night.src) || day.src : null;
      picture.hidden = !src;
      if (!src) preview.removeAttribute('src');
      else if (preview.getAttribute('src') !== src) preview.src = src;
    },
    valid() {
      if (controls.hidden) return true;
      if (controls.querySelector('[aria-busy=true]'))
        message.textContent = copyText('正在处理图片，请稍候。', 'The image is still loading. Try again in a moment.');
      else if (!day.image) message.textContent = copyText('请先选择一张背景图。', 'Choose a background image first.');
      else return true;
      return false;
    },
    focus: () => day.pick.focus(),
    value(): Starter['background'] {
      if (select.value === 'sea' || select.value === 'sky') return select.value;
      if (!controls.hidden && day.image) return { image: day.image, dark: night.image };
      return 'plain';
    },
    clear() {
      day.set();
      night.set();
      picture.hidden = controls.hidden = true;
      preview.removeAttribute('src');
    },
  };
}
