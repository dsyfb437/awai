---
title: Updating Awai
description: Theme updates, rollback and 1.x compatibility.
order: 4
group: Getting started
---

## Update the theme

Run `npm run theme:check` from the blog directory. This uses Git to compare the original theme, your local files and the target [release](https://github.com/dsyfb437/awai/releases). It lists changes without writing to the project.

A GitHub template or wizard download can include commits made after the tag. The updater checks those revisions before flagging a file as edited. Only a tagged release can be installed.

**Already on 1.11.0?** If the check lists files you never edited, save the [standalone updater](https://awai-demo.vercel.app/setup/awai-upgrade.mjs) in the blog folder and run `node awai-upgrade.mjs check`. When a release is available and the check passes, use `node awai-upgrade.mjs apply` in place of the first command below. To undo it, run `node awai-upgrade.mjs rollback`.

Review the file list and commit or back up your work. Then run the following commands.

```sh
npm run theme:update
npm ci
npm run doctor
npm run preview
```

- The updater leaves `site/`, `src/content/`, `public/` and `docs/` alone. If a sample setting has changed, compare it with your copy before adopting it.
- If both sides changed the same theme file, the update stops before writing files. Resolve the conflicts and run the check again.
- To undo the most recent update, run `npm run theme:rollback` from the same folder, then `npm ci` and `npm run doctor`. Rollback stops if you have since edited an affected file.

## Comment languages

If your previous configuration selected a fixed language, updating keeps that choice. To follow the page language, set `lang` to `'auto'` for Twikoo, Giscus or Waline in `site/services.ts`. Artalk uses `locale`. If you host its scripts yourself, check the [client version and language packs](services.md). Choose the Disqus language in its dashboard.

## Runtime

Use Node.js 22.23.4 or later. We recommend Node.js 24. The output in `dist/` is static. Your web host does not need Node.js.

## Existing sites

Awai 1.x keeps the original YAML keys and their defaults. A value in the template can differ from the default when the key is absent. For instance, the template sets `site.trailingSlash` to `true`, but omitting it gives `false`. Check the [settings index](reference.md) before changing your URLs.

Keep existing posts in `src/content/posts/`. A post’s `lang` describes its text. Set `i18n.locales` only when you want [another edition](languages.md). The default language stays at the original address.

The [widget settings](widgets.md) in `site/widgets.ts` and the [extensions directory](customization.md) are optional.

## Check the result

Open an old article and check the canonical URL, comments, math, code and RSS. After changing the public address, run `npm run doctor -- --production`. Report reproducible problems on [GitHub](https://github.com/dsyfb437/awai/issues).
