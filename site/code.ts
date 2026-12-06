// 配色用 Shiki 主题名。浅色和深色主题分别随站点模式切换。
export const codeConfig = {
  lightTheme: 'one-light',
  darkTheme: 'one-dark-pro',
  showLineNumbers: true, // 终端记录（shellsession）仍采用无行号排版
  showCopyButton: true, // 复制整段代码，折叠部分也会一起复制
  pluginCollapsible: {
    enable: true, // 自动折叠长代码；作者仍可用 collapse={3-8} 指定范围
    lineThreshold: 15, // 达到这个行数才自动折叠
    previewLines: 8, // 折叠后保留开头几行
    defaultCollapsed: true, // false 会让可折叠的代码块初始展开
  },
  pluginLanguageBadge: { enable: true }, // 没有显式 title 时用语言名作标题
};
