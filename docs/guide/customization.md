---
title: 自定义样式与组件
description: 修改样式，给首页、页脚和文章添加组件。
order: 23
group: 扩展功能
aliases: [个人扩展, 自定义样式]
---

字体和主题色见[站点配置](site-and-navigation.md)，导航图标见[动态图标](icons.md)。想自己写一点 CSS 或 JavaScript，从 Awai 1.3 开始可以新建 `site/extensions/`。只建你要用的文件。

| 文件                       | 生效位置                                   |
| -------------------------- | ------------------------------------------ |
| `style.css`                | 全站样式。已有的 `site/site.css` 仍然生效  |
| `Home.astro`               | 首页介绍之后、文章列表之前，只在第一页显示 |
| `Footer.astro`             | 正文区域结束、原页脚之前                   |
| `client.js` 或 `client.ts` | 首次打开和每次站内换页                     |
| `AfterPost.astro`          | 文章正文之后，标签和分享之前               |
| `post.js` 或 `post.ts`     | 进入普通文章时，才加载文章脚本             |

文件名区分大小写。每种脚本选一种后缀即可。新增、改名或移除文件后，重启 `npm run dev`。不加脚本的站点不会加载扩展脚本。

## 只在首页显示

[首页介绍和精选文章](site-and-navigation.md#在首页写几句话)用 Markdown 就能写。想在介绍下面加一行自定义内容，新建 `site/extensions/Home.astro`。不写介绍也能单独用这个组件。

```astro
---
const { language } = Astro.props;
---

<p lang={language}>{language === 'en' ? 'Reading lately' : '最近在读'} · 《海边的卡夫卡》</p>
```

需要交互时，把事件监听放在 `client.ts` 里，进入其他页面时记得清理。可以先从首页翻到第二页，再返回，看看组件有没有重复出现。

## 在页脚放一只钟

先在 `site/extensions/Footer.astro` 给小钟留个位置。这里显示访客当地的时间，所以等浏览器读到时间再显示。

```astro
<div class="local-clock" data-clock hidden>
  <span aria-hidden="true">◷</span>
  <time></time>
</div>
```

在 `site/extensions/style.css` 调整间距，固定每个数字占的宽度，分钟变化时小钟就不会左右挪动。

```css
.local-clock {
  margin-block: 2rem 1rem;
  text-align: center;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  color: var(--aw-color-link);
}
```

在 `site/extensions/client.js` 里写一个默认导出的函数。离开页面时，Awai 会调用它返回的清理函数。

```js
export default function () {
  const clock = document.querySelector('[data-clock]');
  if (!clock) return;
  const time = clock.querySelector('time');
  const format = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' });

  function update() {
    const now = new Date();
    time.dateTime = now.toISOString();
    time.textContent = format.format(now);
    clock.hidden = false;
  }

  update();
  const timer = setInterval(update, 10000);
  return () => clearInterval(timer);
}
```

在首页和归档之间来回点几次。每页都只有一只钟，之前那页的定时器已经停了。如果只想放一张静态插画，写 `Footer.astro` 就够了。

## 复制文章标题和链接

在 `site/extensions/AfterPost.astro` 里写按钮。可以从 `Astro.props` 取到文章的 `id`、`title` 和完整的 `url`。只想给某篇文章加按钮，可以用 `id` 判断。

```astro
---
const { title, url } = Astro.props;
---

<button type="button" data-copy-note data-title={title} data-url={url} hidden> 复制标题和链接 </button>
<span role="status" data-copy-result></span>
```

在 `site/extensions/post.js` 里给按钮加上点击事件。使用 `signal` 后，离开这篇文章时，浏览器会自动移除这个监听。

```js
export default function ({ article, signal }) {
  const button = article.querySelector('[data-copy-note]');
  const result = article.querySelector('[data-copy-result]');
  if (!button || !result || !navigator.clipboard?.writeText) return;
  button.hidden = false;

  async function copy() {
    const { title, url } = button.dataset;
    try {
      await navigator.clipboard.writeText(title + '\n' + url);
      if (!signal.aborted) result.textContent = '已复制';
    } catch {
      if (!signal.aborted) result.textContent = '复制失败，请从地址栏复制链接。';
    }
  }
  button.addEventListener('click', copy, { signal });
}
```

用本机地址或 HTTPS 打开文章，点击按钮，粘贴到文本编辑器里检查。第二行会使用站点配置生成的正式网址。口令文章跳过 `AfterPost.astro` 和 `post.js`，解锁后也一样。文末组件不写进 RSS、Atom 或站内搜索正文。

## 换页和清理

站内换页时浏览器可能复用同一个文档。模块顶层的语句通常只执行一次，请把查询元素和绑定事件的代码放到默认导出的函数里。函数可以是异步的。

- 全站函数收到 `url`（当前页面的 `URL` 对象）和 `signal`（本次访问的 `AbortSignal`）。
- 文章函数还会收到 `id`（文章标识）、`article`（整篇文章）和 `body`（正文容器）。可以直接用 `body.querySelector(...)` 找到正文里的元素。
- 监听事件或请求数据可以传入 `signal`。定时器、观察器等资源在返回的清理函数中释放。如果等待期间切换了页面，写回结果之前先检查 `signal.aborted`。
- 使用 TypeScript 时，可以从 `~/scripts/site-extensions` 导入 `PageContext` 和 `PostContext` 类型。

## 更新主题时

使用[主题更新命令](compatibility.md#更新主题)时，`site/` 里的个人文件会保留。扩展也要和文章一起提交到你自己的仓库。手动换源码包时，记得一并带上 `site/extensions/`。浏览器能读到脚本和渲染后的内容，请不要在其中填写密钥。
