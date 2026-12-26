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
import { planAppearance } from './appearance.mjs';

const options = Object.fromEntries(
  ['name', 'author', 'description', 'url', 'sections', 'time-zone'].map((name) => [name, { type: 'string' }])
);
const menu = Object.keys(sectionNames).filter((key) => key !== 'guide');
const help = [
  'npm run setup',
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
    throw new Error('网址请填写完整的 http 或 https 地址，不带用户名、密码、查询参数或锚点。');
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
      if (!found) throw new Error('栏目可填 ' + menu.join('、') + '，也可用 none。');
      return found;
    });
  if (!sections.length) throw new Error('请填写栏目名，或用 none 关闭可选栏目。');
  return sitePreset({ sections }).sections;
}

function requirePreset(site) {
  if (!site?.preset || !Array.isArray(site.sections))
    throw new Error('向导需要 site.preset 和 site.sections。旧站请保留原配置，继续使用原有栏目设置。未写入任何文件。');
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
        throw new Error('请手动设置 site/config.yaml 的 ' + group + '.' + key + '，向导只修改已有的单行值。');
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
  if (!isDeepStrictEqual(current, parsed)) throw new Error('配置含关联值，请手动修改，未写入文件。');
  configBuilder(parsed);
  return { after, fields: edits.map((e) => e.field), config: parsed };
}

function checkFile(file) {
  if (!lstatSync(file).isFile()) throw new Error(file + ' 应为普通文件，未写入。');
}

function writeSetup(root, file, before, after) {
  const folder = join(root, '.astro', 'setup');
  const id = new Date().toISOString().replace(/[:.]/g, '-') + '-' + randomUUID().slice(0, 8);
  for (const dir of [join(root, '.astro'), folder]) {
    if (!lstatSync(dir, { throwIfNoEntry: false })) mkdirSync(dir);
    if (!lstatSync(dir).isDirectory()) throw new Error('无法备份，请检查目录 ' + dir);
  }
  checkFile(file);
  if (readFileSync(file, 'utf8') !== before) throw new Error('配置已被其他程序修改，请重新运行向导。');
  const backup = join(folder, 'config-' + id + '.yaml');
  writeFileSync(backup, before, { flag: 'wx', mode: 0o600 });
  const temp = file + '.' + id + '.tmp';
  writeFileSync(temp, after, { flag: 'wx', mode: lstatSync(file).mode & 0o777 });
  try {
    if (readFileSync(file, 'utf8') !== before) throw new Error('配置已变化，已停止写入。');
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
  if (values.help) return console.log(help);
  const root = process.cwd(),
    file = join(root, 'site', 'config.yaml');
  if (!lstatSync(join(root, 'site'), { throwIfNoEntry: false })?.isDirectory())
    throw new Error('请在 Awai 站点根目录运行。');
  checkFile(file);
  const before = readFileSync(file, 'utf8');
  const { site, metadata } = load(before);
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
    if (cancelled || answer.done) throw new Error('已取消，配置未写入。');
    return answer.value.trim() || fallback;
  }
  try {
    if (values.appearance !== undefined) {
      if (Object.keys(options).some((key) => values[key] !== undefined))
        throw new Error('导入外观请单独运行，不要同时修改站点设置。');
      const input = resolve(root, values.appearance);
      checkFile(input);
      const { after, changes } = planAppearance(before, readFileSync(input, 'utf8'));
      if (!changes.length) return console.log('外观已经一致，无需修改。');
      console.log(changes.join('\n'));
      if (values['dry-run']) return console.log('仅预览，未写入。');
      if (!values.yes && !/^(?:y|yes|是)$/i.test(await prompt('保存以上外观设置？[y/N]')))
        return console.log('已取消，配置未写入。');
      const backup = writeSetup(root, file, before, after);
      return console.log('已保存。原配置备份在 ' + backup + '\n重启 npm run dev 查看效果。');
    }
    if (interactive) {
      console.log('Awai · 个人博客\n回车保留方括号中的值。最后确认前不会改动文件。');
      const fresh = site.preset === 'demo';
      if (fresh) console.log('保存后会隐藏示例文章。想先逛演示站，按 Ctrl+C 退出，再运行 npm run dev。');
      if (values.name === undefined) {
        do {
          values.name = await prompt('站名', fresh && site.name === 'Awai' ? '' : site.name);
        } while (!values.name);
      }
      values.author ??= await prompt('作者署名（可空）', site.author);
      values.description ??= await prompt(
        '站点简介（可空）',
        fresh && metadata?.description === '用 Markdown 和 MDX 写作。' ? '' : metadata?.description
      );
      if (values.url === undefined) {
        const current = site.site === 'https://example.org' ? '' : (site.site || '') + (site.base || '/');
        for (;;) {
          const url = await prompt('网站完整地址，含子目录（本地试用或使用 GitHub Pages 可留空）', current);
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
        console.log(menu.map((id, i) => i + 1 + ' ' + sectionNames[id]).join('  '));
        for (;;) {
          const entry = await prompt(
            '栏目编号或名称，用逗号分隔，0 表示只保留文章和归档',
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
      '\n站名  ' +
        next.name +
        '\n署名  ' +
        (next.author || '未填写') +
        '\n简介  ' +
        (config.metadata?.description || '未填写') +
        '\n网址  ' +
        next.site +
        next.base +
        '\n时区  ' +
        (next.timeZone || 'UTC') +
        '\n栏目  ' +
        ['文章', '归档', ...next.sections.map((k) => sectionNames[k])].join('、')
    );
    const warning = checkProductionAddress(next.site, false);
    if (warning) console.log(warning + ' GitHub Pages 工作流会自动填入站点地址。');
    if (fields.length) {
      console.log('仅修改 site/config.yaml  ' + fields.join('、'));
      if (values['dry-run']) return console.log('仅预览，未写入。');
      if (!values.yes && !/^(?:y|yes|是)$/i.test(await prompt('保存个人博客设置？[y/N]')))
        return console.log('已取消，配置未写入。');
      const backup = writeSetup(root, file, before, after);
      console.log('已保存。原配置备份在 ' + backup);
    } else {
      console.log('配置已经一致，无需修改。');
    }
    if (interactive) {
      console.log('\n预览公开文章  npm run dev');
      if (site.preset === 'demo')
        console.log('写第一篇文章  npm run new-post -- hello "第一篇文章"\n预览草稿      npm run dev:drafts');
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
