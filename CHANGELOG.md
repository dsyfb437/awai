# 更新记录

## [v1.0.0-rc.1](https://github.com/dsyfb437/awai/releases/tag/v1.0.0-rc.1) · 2026-12-14

从 [beta.15](https://github.com/dsyfb437/awai/compare/v0.1.0-beta.15...v1.0.0-rc.1) 升级的博客，先装 beta.18，再装 RC1。[更新已有博客](docs/guide/deployment.md#更新已有博客)里有分步命令。回退只能撤销最后一次更新，升级前请先保留整站副本。

- [配置速查](docs/guide/reference.md)可以按键名和用途查询 91 个设置，同时列出模板值和省略时的行为。[排版预览](docs/guide/preview.md)可以切换首页布局和提示框。
- 从 [Hexo、Firefly 或 Fuwari](docs/guide/migration.md) 搬文章时可以先看报告，再输出到独立目录试构建。旧网址、评论标识和未识别语法仍需自己核对。
- 窄屏上长标题可以换行，宽表格、公式和代码块能在各自的区域滚动。键盘可以跳至正文、进入目录和搜索结果，并在关闭灯箱后回到原图。
- [1.0 兼容范围](docs/guide/compatibility.md)列出了旧文章和站点设置的保留规则。发布测试会检查旧配置、两套 MDX 导入路径、文章地址、口令文章、草稿和订阅。

### 试用时请留意

浏览器测试覆盖 Chrome、Firefox 和 WebKit，尚缺手机真机试用反馈。Cloudflare Pages 与 Vercel 只验证静态构建和网址，平台控制台与线上路由尚待实测。详见[版本验证记录](docs/verification.md)。

已有自己的手册或自动部署脚本时，升级器会保留这些文件。需要新章节时，请对照 `docs/guide/` 合并改动。第一次安装或更新遇到问题，可以[附上复现步骤](https://github.com/dsyfb437/awai/issues/new/choose)。

## 开发版本

| 标签                                                            | 主要改动                           |
| --------------------------------------------------------------- | ---------------------------------- |
| [beta.18](https://github.com/dsyfb437/awai/tree/v0.1.0-beta.18) | 窄屏阅读、键盘操作、浏览器回归测试 |
| [beta.17](https://github.com/dsyfb437/awai/tree/v0.1.0-beta.17) | 文章迁移、附件检查、试构建         |
| [beta.16](https://github.com/dsyfb437/awai/tree/v0.1.0-beta.16) | 配置速查、排版预览、识别 RC 版本   |

[更早的发行记录](https://github.com/dsyfb437/awai/releases)
