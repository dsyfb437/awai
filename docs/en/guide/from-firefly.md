---
title: 'Moving from Firefly'
description: 'Review protected posts and callouts.'
order: 13
group: Migration
---

## Inspect the source

Check which posts are drafts, hidden or password-protected. Save a list of old URLs and the names of your comment threads. Keep the original files until you have reviewed every private entry.

```sh
npm run migrate -- --from firefly --source ../firefly
```

## Try an isolated import

```sh
npm run migrate -- --from firefly --source ../firefly --out ../trial-firefly --check
```

Preview a nested callout, a password hint and a long code block. Check that the unlisted files you wanted to keep private did not enter the published collection. Review the [migration checklist](migration.md) before publishing.
