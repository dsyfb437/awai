import type { UserOptions } from 'rehype-callouts';

export const calloutThemes = ['github', 'obsidian', 'vitepress', 'docusaurus'] as const;

export function calloutOptions(
  theme: (typeof calloutThemes)[number],
  english = false,
  messages: Record<string, string> = {}
): UserOptions {
  return {
    theme,
    callouts: english
      ? {}
      : {
          note: { title: messages['备注'] ?? '备注' },
          tip: { title: messages['提示'] ?? '提示' },
          important: { title: messages['重要'] ?? '重要' },
          warning: { title: messages['警告'] ?? '警告' },
          caution: { title: messages['注意'] ?? '注意' },
        },
    tags: { titleIconTagName: 'span', titleTextTagName: 'span', foldIconTagName: 'span' },
  };
}
