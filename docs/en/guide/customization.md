---
title: Custom styles and components
description: Add styles, scripts and components to your site.
order: 23
group: Extras
---

## Small changes

Keep site-specific CSS in `site/site.css`. Check both color schemes, narrow screens and keyboard focus. For built-in options, see the [settings reference](reference.md) and [animated navigation icons](icons.md).

## Home page

For text and links, start with [the Markdown introduction](site-and-navigation.md#a-short-introduction). To add a custom element, create `site/extensions/Home.astro`. It renders once on the first page, below the optional introduction and above the posts. Read `Astro.props.language` to choose text for each edition.

```astro
---
const { language } = Astro.props;
---

<p lang={language}>{language === 'en' ? 'Reading lately' : '最近在读'} · Kafka on the Shore</p>
```

## Components and scripts

Use `site/extensions/Footer.astro` above the footer, or `site/extensions/AfterPost.astro` below a post. This example adds a button at the end of each article to copy its title and URL.

```astro title="site/extensions/AfterPost.astro"
---
const { title, url } = Astro.props;
---

<button type="button" data-copy-note data-title={title} data-url={url} hidden>Copy title and link</button>
<span role="status" data-copy-result></span>
```

Bind the button in `site/extensions/post.js`. Awai calls the default function on each post and aborts the signal on navigation, removing the listener.

```js title="site/extensions/post.js"
export default function ({ article, signal }) {
  const button = article.querySelector('[data-copy-note]');
  const result = article.querySelector('[data-copy-result]');
  if (!button || !result || !navigator.clipboard?.writeText) return;
  button.hidden = false;

  async function copy() {
    const { title, url } = button.dataset;
    try {
      await navigator.clipboard.writeText(title + '\n' + url);
      if (!signal.aborted) result.textContent = 'Copied';
    } catch {
      if (!signal.aborted) result.textContent = 'Copy the URL from the address bar instead.';
    }
  }
  button.addEventListener('click', copy, { signal });
}
```

Restart the dev server after adding the files. Open a post on localhost or HTTPS. Paste into an editor to check the second line, which uses your configured site address. Password-protected posts skip both files.

For scripts that run on every page, use `site/extensions/client.js` instead. You can use `.ts` in place of `.js` for either module. Return a cleanup function if you start a timer or an observer.

## Before updating

The [theme updater](compatibility.md) keeps your files in `site/`. If you replace the source manually, copy your extensions along with the rest of your settings.
