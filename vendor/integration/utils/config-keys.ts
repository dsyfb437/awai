// Derive the list of keys from the same defaults we merge. The extra shapes
// below are optional metadata and are never inserted into the user's config.
function spelling(key: string, keys: string[]) {
  const distance = (candidate: string) => {
    if (key.length === candidate.length) {
      const i = [...key].findIndex((ch, index) => candidate[index] !== ch);
      if (i >= 0 && i + 1 < key.length && key.slice(0, i) + key[i + 1] + key[i] + key.slice(i + 2) === candidate)
        return 1;
    }
    const row = Array.from({ length: candidate.length + 1 }, (_, i) => i);
    for (let i = 0; i < key.length; i++) {
      let previous = row[0]++;
      for (let j = 0; j < candidate.length; j++) {
        const old = row[j + 1];
        row[j + 1] = Math.min(old + 1, row[j] + 1, previous + Number(key[i] !== candidate[j]));
        previous = old;
      }
    }
    return row[candidate.length];
  };
  const [best] = keys.map((name) => ({ name, score: distance(name) })).sort((a, b) => a.score - b.score);
  return best?.score <= Math.max(1, Math.floor(key.length / 3)) ? '，是否想写 ' + best.name + '？' : '';
}

export function checkKeys(input: unknown, shape: object, parent = '') {
  if (input === undefined) return;
  if (!input || typeof input !== 'object' || Array.isArray(input) || input instanceof Date)
    throw new Error((parent || 'config.yaml') + ' 应为一组配置项');
  const errors: string[] = [];
  for (const [key, value] of Object.entries(input)) {
    const full = parent ? parent + '.' + key : key;
    if (!Object.hasOwn(shape, key)) {
      errors.push('未知配置项 ' + full + spelling(key, Object.keys(shape)));
      continue;
    }
    const sample = (shape as Record<string, unknown>)[key];
    if (Array.isArray(sample)) {
      if (!Array.isArray(value)) throw new Error(full + ' 请填写数组');
      if (sample[0]) value.forEach((item, i) => checkKeys(item, sample[0], full + '[' + i + ']'));
    } else if (sample && typeof sample === 'object') checkKeys(value, sample, full);
    else if (typeof sample === 'boolean' && typeof value !== 'boolean')
      throw new Error(full + ' 请填写 true 或 false，不要加引号');
    else if (typeof sample === 'string' && typeof value !== 'string') throw new Error(full + ' 请填写字符串');
  }
  if (errors.length) throw new Error(errors.join('\n'));
}

export function checkSiteAddress(address: string | undefined, base: string | undefined) {
  if (address !== undefined) {
    const url = typeof address === 'string' ? URL.parse(address) : null;
    if (
      !url ||
      !/^https?:$/.test(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== '/'
    )
      throw new Error('site.site 请填写完整域名，如 https://blog.example.com，子目录请填在 site.base');
  }
  if (base && (!base.startsWith('/') || /[\\?#\s]|\/\/|(?:^|\/)\.{1,2}(?:\/|$)/.test(base)))
    throw new Error('site.base 应从 / 开始，如 / 或 /notes/');
}

export function checkProductionAddress(address: string | undefined, production: boolean, english = false) {
  if (!address) throw new Error(english ? 'Set the public URL in site.site.' : '请在 site.site 填写站点地址');
  const host = new URL(address).hostname.toLowerCase().replace(/\.$/, '');
  if (!/(^|\.)(?:example\.(?:org|net|com)|localhost|example|invalid|test)$|^127\.|^0\.0\.0\.0$|^\[::1\]$/.test(host))
    return;
  const message = english
    ? 'site.site still uses a sample or local address. Set the public URL before deploying.'
    : 'site.site 仍是示例或本机地址，正式发布前请换成实际域名。';
  if (production) throw new Error(message);
  return message;
}
