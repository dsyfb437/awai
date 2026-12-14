import { defineEcConfig, definePlugin, pluginFramesTexts } from 'astro-expressive-code';
import type { BundledShikiTheme } from 'astro-expressive-code';
import { addClassName, h, select, selectAll } from 'astro-expressive-code/hast';
import {
  pluginCollapsibleSections,
  pluginCollapsibleSectionsTexts,
} from '@expressive-code/plugin-collapsible-sections';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';
import { icons } from '@iconify-json/simple-icons';
import type { codeConfig } from '../../site/code';

const languageNames: Record<string, string> = { cpp: 'C++', sh: 'Shell', bash: 'Bash' };

pluginCollapsibleSectionsTexts.addLocale('zh', { collapsedLines: '展开 {lineCount} 行代码' });
pluginFramesTexts.addLocale('zh', {
  copyButtonTooltip: '复制代码',
  copyButtonCopied: '已复制',
  terminalWindowFallbackTitle: '终端',
});

// Reuse the project's icon set at build time. Only the selected glyph gets shipped.
const iconNames: Record<string, string> = {
  js: 'javascript',
  mjs: 'javascript',
  jsx: 'react',
  tsx: 'react',
  ts: 'typescript',
  py: 'python',
  sh: 'gnubash',
  bash: 'gnubash',
  shell: 'gnubash',
  zsh: 'zsh',
  shellsession: 'gnubash',
  cpp: 'cplusplus',
  'c++': 'cplusplus',
  cs: 'dotnet',
  html: 'html5',
  scss: 'sass',
  vue: 'vuedotjs',
  md: 'markdown',
  rs: 'rust',
  java: 'openjdk',
  kt: 'kotlin',
  yml: 'yaml',
  dockerfile: 'docker',
  sql: 'postgresql',
};

export function createPostCodeOptions(expressiveCodeConfig: typeof codeConfig, languageIcons = true, english = false) {
  const folding = expressiveCodeConfig.pluginCollapsible;
  const postCode = definePlugin({
    name: 'Blog code blocks',
    baseStyles: `
      figcaption .title .ec-lang-icon {
        display:inline-block;
        width:1.12em;
        height:1.12em;
        margin-inline-end:.55em;
        vertical-align:-.17em;
        background: currentColor;
      }
    details.ec-section.github[open] > summary { display: block; }
    details.ec-section.github .fold-open-label,
    details.ec-section.github[open] > summary :is(.expand, .text) { display: none; }
    details.ec-section.github[open] > summary :is(.collapse, .fold-open-label) {
      display: inline-block;
      visibility: visible;
    }
  `,
    hooks: {
      preprocessMetadata: ({ codeBlock }) => {
        const { language, metaOptions, props } = codeBlock;
        if (
          expressiveCodeConfig.pluginLanguageBadge?.enable &&
          !metaOptions.getBoolean('nobadge') &&
          language &&
          !['plaintext', 'text', 'txt'].includes(language)
        ) {
          props.title ??= languageNames[language] ?? language.toUpperCase();
        }

        // Author-specified ranges take precedence over the automatic tail fold.
        if (!folding?.enable || metaOptions.getBoolean('nocollapse') || metaOptions.getRanges('collapse').length)
          return;
        const lines = codeBlock.getLines().length;
        if (lines > folding.previewLines && (lines >= folding.lineThreshold || metaOptions.getBoolean('collapse'))) {
          props.collapse = `${folding.previewLines + 1}-${lines}`;
          props.collapsePreserveIndent = false;
        }
      },
      postprocessRenderedBlockGroup: ({ renderData, renderedGroupContents }) => {
        if (languageIcons)
          for (const { codeBlock, renderedBlockAst } of renderedGroupContents) {
            const lang = codeBlock.language.toLowerCase();
            if (!lang || codeBlock.metaOptions.getBoolean('nobadge')) continue;
            const title = select('figcaption .title', renderedBlockAst);
            const glyph = icons.icons[iconNames[lang] ?? lang];
            if (!title || !glyph?.body) continue;
            const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + glyph.body + '</svg>';
            const mask =
              'url("data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64') + '") center / contain no-repeat';
            title.children.unshift(h('span.ec-lang-icon', { ariaHidden: 'true', style: 'mask:' + mask }));
          }
        addClassName(renderData.groupAst, 'not-prose');
        // Keep the native summary operable and named in both states, including without JS.
        for (const details of selectAll('details.ec-section.github', renderData.groupAst)) {
          if (folding?.defaultCollapsed === false) details.properties.open = true;
          const summary = select('summary', details);
          if (summary) {
            summary.properties.dataPagefindIgnore = true;
            select('.code', summary)?.children.push(h('span.fold-open-label', english ? 'Collapse code' : '收起代码'));
          }
        }
      },
    },
  });

  return defineEcConfig({
    themes: [expressiveCodeConfig.lightTheme, expressiveCodeConfig.darkTheme] as BundledShikiTheme[],
    themeCssSelector: (theme) => (theme.type === 'dark' ? '.dark' : ':root:not(.dark)'),
    useDarkModeMediaQuery: false,
    // Preserve source for unsupported or disabled diagrams without asking
    // Shiki to load a language it does not bundle.
    shiki: { langAlias: { plantuml: 'text', puml: 'text' } },
    defaultLocale: english ? 'en' : 'zh',
    plugins: [postCode, pluginCollapsibleSections(), pluginLineNumbers()],
    defaultProps: {
      showLineNumbers: expressiveCodeConfig.showLineNumbers ?? true,
      frame: 'code',
      overridesByLang: { shellsession: { showLineNumbers: false } },
    },
    frames: {
      showCopyToClipboardButton: expressiveCodeConfig.showCopyButton ?? true,
      extractFileNameFromCode: false,
      removeCommentsWhenCopyingTerminalFrames: false,
    },
    styleOverrides: {
      borderRadius: '0.6rem',
      codeFontSize: '0.875rem',
      codeLineHeight: '1.5rem',
      collapsibleSections: {
        closedPaddingBlock: '0.55rem',
        closedFontFamily: 'system-ui, sans-serif',
        closedFontSize: '0.8125rem',
        closedLineHeight: '1.5rem',
        closedBackgroundColor: 'color-mix(in srgb, var(--aw-color-text-default) 5%, transparent)',
        closedTextColor: 'var(--aw-color-text-muted)',
      },
    },
  });
}
