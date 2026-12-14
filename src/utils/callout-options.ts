import type { UserOptions } from 'rehype-callouts';

export const calloutThemes = ['github', 'obsidian', 'vitepress', 'docusaurus'] as const;

export function calloutOptions(theme: (typeof calloutThemes)[number], english = false): UserOptions {
  return {
    theme,
    callouts: english
      ? {}
      : {
          note: { title: '备注' },
          tip: { title: '提示' },
          important: { title: '重要' },
          warning: { title: '警告' },
          caution: { title: '注意' },
        },
    tags: { titleIconTagName: 'span', titleTextTagName: 'span', foldIconTagName: 'span' },
  };
}
