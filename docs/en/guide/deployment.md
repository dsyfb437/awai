---
title: 'Deploy the blog'
description: 'Set the public address, check the build and upload dist/.'
order: 2
group: Getting started
---

## Pick the address first

Use the origin for `site.site` and put any path in `site.base`. For `https://alex.github.io/notes/` set `site.site: https://alex.github.io` and `site.base: /notes/`. A custom domain at its root uses `/`.

```sh
npm run doctor -- --production
npm run preview
```

Open the preview at the configured base. Check a nested article, an image and the search page. When you enable [other languages](languages.md), this build includes them all.

## GitHub Pages

Push the project, including `.github/workflows/pages.yml`, to the main branch. In **Settings → Pages** select **GitHub Actions**. The workflow reads the Pages domain and base path on each deploy. Look at the Pages job in Actions if the site doesn't update. Forks do not inherit the official demo's comment server.

## Cloudflare Pages and Vercel

Import the repository as a static site. Set Node.js to 24, the install command to `npm ci`, the build command to `npm run doctor -- --production` and the output directory to `dist`. Use the domain assigned to this project in your site configuration. For a custom domain update the URL, rebuild and verify the canonical link and feeds.

## Other hosts

Upload the contents of `dist/`, including `_astro/` and the search index. Keep nested directories intact. Serve `404.html` when a page does not exist. Test a real missing URL as well as a working one.
