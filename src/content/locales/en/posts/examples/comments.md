---
slug: comments
published: 2026-12-02
title: "Adding comments to a static blog"
description: "Keep replies in GitHub Discussions or connect your own Twikoo service."
category: Setup
tags: ["Giscus","Twikoo"]
---

The web host serves HTML. A separate service stores the conversation. Awai reads the connection settings from `site/services.ts`.

## GitHub Discussions

Enable Discussions on a public repository, install the giscus app and give it access to the repository. Pick that repository and a category in the [giscus configurator](https://giscus.app/). Copy the repository and category names and IDs into the matching fields in the Giscus section.

## Twikoo

If you already run Twikoo, set `envId` to your service address. Check the allowed origins there before you try the form on the deployed site.

## After a move

Open an older post that has a reply. If its address changed, check which path the comment service uses to look up the thread before you start a new one.
