---
title: Deployment
description: GitHub Pages, Cloudflare Pages, Vercel and other hosts.
order: 3
group: Getting started
---

Run `npm run doctor` from the folder with `package.json`. This builds your site into `dist/` and checks the generated pages, links and images. Run `npm run preview` to try a post and search its text before publishing.

## GitHub Pages

The included workflow reads your Pages address and subdirectory at build time. You can leave the local URL unchanged.

1. Push the source to your own repository on `main`. Include `package-lock.json` and the hidden `.github/workflows/pages.yml`. If you used the wizard, push the contents of `awai/`, with `package.json` at the repository root. Check for private drafts and pictures first.
2. Under **Settings → Pages → Build and deployment**, [select **GitHub Actions** as the source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). The workflow is already in your repository.
3. Open **Actions → Deploy to GitHub Pages → Run workflow**. When both jobs finish, open the URL shown by the deploy job. Future pushes to `main` publish automatically.

If you change domains later, run the workflow again.

## Pick the address first

For other hosts, edit the existing `site` block in `site/config.yaml`. Split your public URL at the first slash after the hostname.

| Blog URL                     | `site.site`           | `site.base` |
| ---------------------------- | --------------------- | ----------- |
| `https://example.org/`       | `https://example.org` | `/`         |
| `https://example.org/notes/` | `https://example.org` | `/notes/`   |

Use your own domain. The production check rejects placeholders and localhost. If the host assigns a URL on the first build, run `npm run doctor` once, set the assigned URL, then rebuild with `npm run doctor -- --production`.

## Cloudflare Pages and Vercel

Import your repository with the Astro preset. Choose the folder containing `package.json` as the project root.

| Setting          | Value                            |
| ---------------- | -------------------------------- |
| Node.js          | 24                               |
| Build command    | `npm run doctor -- --production` |
| Output directory | `dist`                           |

### Cloudflare Pages

On [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/build-image/), set `NODE_VERSION` to `24`.

### Vercel

On [Vercel](https://vercel.com/docs/frameworks/frontend/astro), select Node.js 24.x in project settings. You can disable **Deploy to GitHub Pages** in Actions if you only publish elsewhere.

## Other hosts

Build with `npm run doctor -- --production`. Upload the **contents** of `dist/` to the configured path, including `_astro/` and `pagefind/`. If the site lives at `/notes/`, serve `dist/index.html` at `/notes/`.

## Check the live site

Open an article directly and reload it. Search for a sentence, then check that `rss.xml` links to your public domain and includes the base path exactly once. If only the home page works, see [Troubleshooting](faq.md).
