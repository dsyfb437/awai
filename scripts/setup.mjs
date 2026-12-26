import { randomUUID } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { load, dump } from 'js-yaml';
import { parseDocument, isScalar, isSeq } from 'yaml';
import configBuilder from '../vendor/integration/utils/configBuilder.ts';
import { checkSiteAddress, checkProductionAddress } from '../vendor/integration/utils/config-keys.ts';
import { sectionNames, sitePreset } from '../vendor/integration/utils/presets.ts';
import { languages } from '../src/i18n/locales.ts';
import { planAppearance } from './appearance.mjs';

let english = false;
const label = (zh, en) => (english ? en : zh);
const section = (id) => (english ? id : sectionNames[id]);
const options = Object.fromEntries(
  ['name', 'author', 'description', 'url', 'sections', 'time-zone', 'language'].map((name) => [
    name,
    { type: 'string' },
  ])
);
const menu = Object.keys(sectionNames).filter((key) => key !== 'guide');
const help = [
  'npm run setup',
  'npm run setup -- --language en  Set the language and continue in English.',
  'npm run setup -- --appearance awai-style.yaml  只导入试排的外观设置，保留站点预设和内容。',
  'npm run setup -- --name "我的博客" --author "署名" --url https://blog.example.cn/notes/ --sections about,projects --dry-run',
  '--description "简介"    --time-zone Asia/Shanghai',
  '--sections ' + menu.join(',') + '（用 none 关闭全部可选栏目）',
  '--dry-run 只预览，--yes 使用给定选项直接写入。省略的设置保留原值。',
].join('\n');

function address(input) {
  const url = URL.parse(input);
  if (
    !url ||
    !/^https?:$/.test(url.protocol) ||
    url.username ||
    url.password ||
    /[?#\\\s]/.test(input) ||
    !/^https?:\/\/[^/]/i.test(input) ||
    /(?:\/|^)\.{1,2}(?:\/|$)/.test(input)
  )
    throw new Error(
      label(
        '网址请填写完整的 http 或 https 地址，不带用户名、密码、查询参数或锚点。',
        'Enter an HTTP or HTTPS URL without credentials, a query or a fragment.'
      )
    );
  const base = url.pathname.replace(/\/?$/, '/');
  checkSiteAddress(url.origin, base);
  return { site: url.origin, base };
}

function choose(input) {
  if (/^(?:none|无|0)$/i.test(input)) return [];
  const sections = input
    .split(/[,，、\s]+/)
    .filter(Boolean)
    .map((key) => {
      const found = menu.find((id, i) => key === id || key === String(i + 1) || key === sectionNames[id]);
      if (!found)
        throw new Error(
          label('栏目可填 ' + menu.join('、') + '，也可用 none。', 'Choose from ' + menu.join(', ') + ' or enter none.')
        );
      return found;
    });
  if (!sections.length) throw new Error(label('请填写栏目名，或用 none 关闭可选栏目。', 'Enter a page name or none.'));
  return sitePreset({ sections }).sections;
}

function requirePreset(site) {
  if (!site?.preset || !Array.isArray(site.sections))
    throw new Error(
      label(
        '向导需要 site.preset 和 site.sections。旧站请保留原配置，继续使用原有栏目设置。未写入任何文件。',
        'Setup needs site.preset and site.sections. Leave your existing configuration in place. No files changed.'
      )
    );
}

// Update just the chosen YAML values. Preserve the author's comments, ordering,
// quoting and line endings everywhere else. Reparse using the build's own loader.
export function planSetup(source, values) {
  const current = load(source);
  requirePreset(current?.site);
  const site = { preset: 'minimal' };
  for (const key of ['name', 'author', 'time-zone']) {
    if (values[key] !== undefined) site[key === 'time-zone' ? 'timeZone' : key] = values[key].trim();
  }
  if (values.url !== undefined) Object.assign(site, address(values.url.trim()));
  if (values.sections !== undefined) site.sections = choose(values.sections.trim());
  const update = { site };
  if (values.language !== undefined) {
    if (!Object.hasOwn(languages, values.language)) throw new Error('--language en|ja|zh-CN|zh-TW');
    update.i18n = { language: values.language };
  }
  if (values.description !== undefined) update.metadata = { description: values.description.trim() };
  const doc = parseDocument(source);
  if (doc.errors.length) throw doc.errors[0];
  const edits = [];
  for (const [group, entries] of Object.entries(update)) {
    for (const [key, value] of Object.entries(entries)) {
      if (isDeepStrictEqual(current[group]?.[key], value)) continue;
      const node = doc.getIn([group, key], true);
      if (
        !node?.range ||
        node.anchor ||
        !(isScalar(node) || (isSeq(node) && node.flow)) ||
        /[\r\n]/.test(source.slice(node.range[0], node.range[1]))
      ) {
        throw new Error(
          label(
            '请手动设置 site/config.yaml 的 ' + group + '.' + key + '，向导只修改已有的单行值。',
            'Edit ' +
              group +
              '.' +
              key +
              ' in site/config.yaml manually. Setup only changes existing single-line values.'
          )
        );
      }
      const [start, end] = node.range;
      const text = Array.isArray(value)
        ? '[' + value.join(', ') + ']'
        : dump(value, { forceQuotes: true, quotingType: value.includes("'") ? '"' : "'", lineWidth: -1 }).trimEnd();
      edits.push({ start, end, text, field: group + '.' + key });
      current[group][key] = value;
    }
  }
  let after = source;
  for (const { start, end, text } of edits.sort((a, b) => b.start - a.start))
    after = after.slice(0, start) + text + after.slice(end);
  const parsed = load(after);
  if (!isDeepStrictEqual(current, parsed))
    throw new Error(
      label(
        '配置含关联值，请手动修改，未写入文件。',
        'The configuration contains linked values. Edit it manually. No files changed.'
      )
    );
  configBuilder(parsed);
  return { after, fields: edits.map((e) => e.field), config: parsed };
}

function checkFile(file) {
  if (!lstatSync(file).isFile())
    throw new Error(file + label(' 应为普通文件，未写入。', ' must be a regular file. No changes made.'));
}

function writeSetup(root, file, before, after) {
  const folder = join(root, '.astro', 'setup');
  const id = new Date().toISOString().replace(/[:.]/g, '-') + '-' + randomUUID().slice(0, 8);
  for (const dir of [join(root, '.astro'), folder]) {
    if (!lstatSync(dir, { throwIfNoEntry: false })) mkdirSync(dir);
    if (!lstatSync(dir).isDirectory())
      throw new Error(label('无法备份，请检查目录 ', 'Cannot create backup in ') + dir);
  }
  checkFile(file);
  if (readFileSync(file, 'utf8') !== before)
    throw new Error(
      label('配置已被其他程序修改，请重新运行向导。', 'Another program changed the file. Run setup again.')
    );
  const backup = join(folder, 'config-' + id + '.yaml');
  writeFileSync(backup, before, { flag: 'wx', mode: 0o600 });
  const temp = file + '.' + id + '.tmp';
  writeFileSync(temp, after, { flag: 'wx', mode: lstatSync(file).mode & 0o777 });
  try {
    if (readFileSync(file, 'utf8') !== before)
      throw new Error(label('配置已变化，已停止写入。', 'The file changed. Stopped without saving.'));
    renameSync(temp, file);
  } finally {
    rmSync(temp, { force: true });
  }
  return backup;
}

async function run() {
  const { values } = parseArgs({
    options: {
      ...options,
      appearance: { type: 'string' },
      help: { type: 'boolean' },
      yes: { type: 'boolean' },
      'dry-run': { type: 'boolean' },
    },
  });
  english = values.language === 'en';
  if (values.help)
    return console.log(
      label(
        help,
        [
          'npm run setup -- --language en',
          'npm run setup -- --appearance awai-style.yaml',
          '--name "My blog" --author Alex --url https://example.org/notes/ --sections about,projects',
          '--description "Field notes" --time-zone UTC --language en|ja|zh-CN|zh-TW',
          '--sections ' + menu.join(',') + ' or none',
          '--dry-run previews changes. --yes writes them without prompting.',
        ].join('\n')
      )
    );
  const root = process.cwd(),
    file = join(root, 'site', 'config.yaml');
  if (!lstatSync(join(root, 'site'), { throwIfNoEntry: false })?.isDirectory())
    throw new Error(label('请在 Awai 站点根目录运行。', 'Run setup in the root of your Awai site.'));
  checkFile(file);
  const before = readFileSync(file, 'utf8');
  const { site, metadata, i18n } = load(before);
  english = /^en(?:-|$)/i.test(values.language ?? i18n?.language ?? '');
  if (values.appearance === undefined) requirePreset(site);
  const interactive = !values.yes && !values['dry-run'];
  const rl = interactive
    ? createInterface({ input: process.stdin, output: process.stdout, crlfDelay: Infinity })
    : null;
  const lines = rl?.[Symbol.asyncIterator]();
  let cancelled = false;
  rl?.on('SIGINT', () => {
    cancelled = true;
    rl.close();
  });
  async function prompt(message, fallback = '') {
    process.stdout.write(message + (fallback ? ' [' + fallback + ']' : '') + '  ');
    const answer = await lines.next();
    if (cancelled || answer.done) throw new Error(label('已取消，配置未写入。', 'Cancelled. No changes made.'));
    return answer.value.trim() || fallback;
  }
  try {
    if (values.appearance !== undefined) {
      if (Object.keys(options).some((key) => values[key] !== undefined))
        throw new Error(
          label('导入外观请单独运行，不要同时修改站点设置。', 'Import styles separately from site settings.')
        );
      const input = resolve(root, values.appearance);
      checkFile(input);
      const { after, changes } = planAppearance(before, readFileSync(input, 'utf8'));
      if (!changes.length) return console.log(label('外观已经一致，无需修改。', 'The style is already up to date.'));
      console.log(changes.join('\n'));
      if (values['dry-run']) return console.log(label('仅预览，未写入。', 'Dry run. No changes made.'));
      if (
        !values.yes &&
        !/^(?:y|yes|是)$/i.test(await prompt(label('保存以上外观设置？[y/N]', 'Save this style? [y/N]')))
      )
        return console.log(label('已取消，配置未写入。', 'Cancelled. No changes made.'));
      const backup = writeSetup(root, file, before, after);
      return console.log(
        label('已保存。原配置备份在 ', 'Saved. Previous configuration backed up at ') +
          backup +
          label('\n重启 npm run dev 查看效果。', '\nRestart npm run dev to see the changes.')
      );
    }
    if (interactive) {
      console.log(
        label(
          'Awai · 个人博客\n回车保留方括号中的值。最后确认前不会改动文件。',
          'Awai · Personal blog\nPress Enter to keep the value in brackets. Nothing changes until you confirm.'
        )
      );
      const fresh = site.preset === 'demo';
      if (fresh)
        console.log(
          label(
            '保存后会隐藏示例文章。想先逛演示站，按 Ctrl+C 退出，再运行 npm run dev。',
            'Saving hides the sample posts. To browse the demo first, press Ctrl+C and run npm run dev.'
          )
        );
      if (values.name === undefined) {
        do {
          values.name = await prompt(label('站名', 'Blog name'), fresh && site.name === 'Awai' ? '' : site.name);
        } while (!values.name);
      }
      values.author ??= await prompt(label('作者署名（可空）', 'Author (optional)'), site.author);
      values.description ??= await prompt(
        label('站点简介（可空）', 'Description (optional)'),
        fresh && metadata?.description === '用 Markdown 和 MDX 写作。' ? '' : metadata?.description
      );
      if (values.url === undefined) {
        const current = site.site === 'https://example.org' ? '' : (site.site || '') + (site.base || '/');
        for (;;) {
          const url = await prompt(
            label(
              '网站完整地址，含子目录（本地试用或使用 GitHub Pages 可留空）',
              'Site URL including any subpath (optional for local use or GitHub Pages)'
            ),
            current
          );
          if (!url) break;
          try {
            address(url);
            values.url = url;
            break;
          } catch (error) {
            console.log(error.message);
          }
        }
      }
      if (values.sections === undefined) {
        console.log(menu.map((id, i) => i + 1 + ' ' + section(id)).join('  '));
        for (;;) {
          const entry = await prompt(
            label(
              '栏目编号或名称，用逗号分隔，0 表示只保留文章和归档',
              'Choose pages by name or number, separated by commas. Enter 0 for posts and archives only.'
            ),
            site.sections.join(',') || '0'
          );
          if (entry === site.sections.join(',')) break;
          try {
            choose(entry);
            values.sections = entry;
            break;
          } catch (error) {
            console.log(error.message);
          }
        }
      }
    }
    const { after, fields, config } = planSetup(before, values);
    const next = config.site;
    console.log(
      label('\n站名  ', '\nName  ') +
        next.name +
        label('\n署名  ', '\nAuthor  ') +
        (next.author || label('未填写', '(empty)')) +
        label('\n简介  ', '\nDescription  ') +
        (config.metadata?.description || label('未填写', '(empty)')) +
        label('\n网址  ', '\nURL  ') +
        next.site +
        next.base +
        label('\n时区  ', '\nTime zone  ') +
        (next.timeZone || 'UTC') +
        label('\n栏目  ', '\nPages  ') +
        [label('文章', 'Posts'), label('归档', 'Archive'), ...next.sections.map(section)].join(label('、', ', '))
    );
    const warning = checkProductionAddress(next.site, false);
    if (warning)
      console.log(
        label(
          warning + ' GitHub Pages 工作流会自动填入站点地址。',
          'Set the public URL before deploying. The GitHub Pages workflow can fill it in for you.'
        )
      );
    if (fields.length) {
      console.log(label('仅修改 site/config.yaml  ', 'Changes to site/config.yaml  ') + fields.join(label('、', ', ')));
      if (values['dry-run']) return console.log(label('仅预览，未写入。', 'Dry run. No changes made.'));
      if (
        !values.yes &&
        !/^(?:y|yes|是)$/i.test(await prompt(label('保存个人博客设置？[y/N]', 'Save site settings? [y/N]')))
      )
        return console.log(label('已取消，配置未写入。', 'Cancelled. No changes made.'));
      const backup = writeSetup(root, file, before, after);
      console.log(label('已保存。原配置备份在 ', 'Saved. Previous configuration backed up at ') + backup);
    } else {
      console.log(label('配置已经一致，无需修改。', 'No changes needed.'));
    }
    if (interactive) {
      console.log(label('\n预览公开文章  npm run dev', '\nPreview public posts  npm run dev'));
      if (site.preset === 'demo')
        console.log(
          label(
            '写第一篇文章  npm run new-post -- hello "第一篇文章"\n预览草稿      npm run dev:drafts',
            'First post  npm run new-post -- hello "My first post"\nPreview drafts  npm run dev:drafts'
          )
        );
    }
  } finally {
    rl?.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
