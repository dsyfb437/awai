---
title: 'Moving from Hexo'
description: 'Preserve permalinks and asset folders.'
order: 12
group: Migration
---

## Inspect the source

Save the old permalink format from `_config.yml`. Check `source/_posts/`, `source/_drafts/` and the folders holding local images. An asset tag may rely on a Hexo plugin.

```sh
npm run migrate -- --from hexo --source ../hexo
```

## Try an isolated import

```sh
npm run migrate -- --from hexo --source ../hexo --out ../trial-hexo --check
```

Test an old dated URL, a slug containing spaces and a local image. Resolve template tags that the report could not convert. Review the [migration checklist](migration.md) before publishing.
