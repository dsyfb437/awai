---
title: 'Links, diagrams and MDX'
description: 'Refer to another post, draw a diagram and embed components.'
order: 4
group: Writing
---

## Post links

Use `[[river|the ferry]]` for a link and `[[river#on-the-other-bank|the bus]]` for a section. A standalone `[[river]]` can become a card. Use the post slug when two titles match. References resolve within the current language.

## Diagrams and callouts

```markdown
:::tip[File paths]
Keep pictures next to your post.
:::
```

[Compare the four callout styles](https://azusaaa.com/awai/en/guide/preview/#callouts).

A fenced block marked `mermaid` turns the following lines into a flowchart.

```mermaid
flowchart LR
  A[Draft] --> B[Preview] --> C[Publish]
```

For sequence diagrams use `plantuml` and wrap the description in `@startuml` and `@enduml`. Check the generated page after building. Source code remains readable if rendering fails.

## MDX

Save the file with an `.mdx` extension. Keep imports after the front matter.

```mdx
import { Badge, Steps, StepItem } from '~/components/awai-mdx';

<Badge type="tip">Before leaving</Badge>

<Steps>
  <StepItem title="Tickets">Download a copy of your ticket.</StepItem>
  <StepItem title="Platform">Check the departure board.</StepItem>
</Steps>
```

The same module exports `Timeline`, `TimelineItem`, `TabGroup`, `Showcase`, `ShowcaseItem` and `GithubStats`. Only import MDX from sources you trust. It can execute code during the build.
