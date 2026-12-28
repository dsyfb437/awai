---
title: 'Compatibility'
description: 'Check a new version against a copy of your blog.'
order: 16
group: Reference
---

## Runtime

Awai 1.9.0 requires Node.js 22.23.4 or later to build. We recommend Node.js 24 and the lockfile in the theme. Run `npm ci` again after switching versions. Production is a directory of static files. Your web host does not need a Node process to serve them.

## Existing sites

Awai 1.5 keeps the original addresses when no additional locales are configured. A single post’s `lang` field still describes its text. Add `i18n.locales` only if you want a second edition. Keep your existing settings under `site/`.

Version 1.9 reads [music and companion settings](widgets.md) from the optional `site/widgets.ts` file. Older sites can leave it out. Both features stay off.

## Check the result

Try `npm run doctor` on a copy. Open an old article and check the canonical URL, comments, math, code and RSS. After changing the public address run `npm run doctor -- --production`. Report reproducible problems on [GitHub](https://github.com/dsyfb437/awai/issues).
