---
slug: sealed
published: 2026-12-01
title: "A post with a password"
description: "The title and summary stay visible. Enter the password to read the post."
category: Writing
tags: ["Password"]
password: paper
passwordHint: The password for this demo is paper.
---

## Adding a password to a post

Add these two fields to the front matter. The hint is visible before you unlock the article.

```yaml
password: 'paper'
passwordHint: 'The password for this demo is paper.'
```

The published page contains the encrypted body. The original Markdown file still contains both the text and the password. Keep the source private if the post is private.
