---
title: From Firefly
description: Protected posts, series, callouts and images.
order: 26
group: Migration
---

## Inspect the source

Check which posts are drafts, hidden or password-protected. Save a list of old URLs and the paths used by your comments. Run these commands from Awai, with `../firefly` pointing to the old project root.

```sh
npm run migrate -- --from firefly --source ../firefly
```

## Try an isolated import

```sh
npm run migrate -- --from firefly --source ../firefly --out ../trial-firefly --check
```

The importer keeps `draft: true`. Posts with a password, password hint or visibility restriction go into the review list. They are not imported. Check these files before moving any of them to your new site.

If you served Firefly under `/blog/`, append `--old-base /blog/` to both commands. Use `--timezone Asia/Shanghai` for local timestamps without an offset. Otherwise the importer treats them as UTC.

Compare the generated paths with your [migration report](migration.md). The importer keeps common fields including `pinned`, `series` and `seriesOrder`. Review [callouts](extensions.md), code groups and any custom MDX separately. Set up comments, profile cards, links and albums in Awai.
