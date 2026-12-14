import type { ViewService } from './comment-services.ts';

export async function countView(
  { kind, server, site }: ViewService,
  path: string,
  href: string,
  title: string,
  language: string,
  signal: AbortSignal
) {
  const root = server.replace(/\/+$/, '');
  const [endpoint, payload] =
    kind === 'waline'
      ? [root + '/api/article?lang=' + encodeURIComponent(language), { path, type: 'time', action: 'inc' }]
      : kind === 'artalk'
        ? [root + '/api/v2/pages/pv', { page_key: path, page_title: title, site_name: site }]
        : [server, { event: 'COUNTER_GET', envId: server, url: path, href, title }];
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok || signal.aborted) return;
  const body = await response.json();
  if (!body || body.errno || (body.code != null && body.code !== 0)) return;
  const result = body.result ?? body;
  if (result.code != null && result.code !== 0) return;
  const count =
    kind === 'waline'
      ? (Array.isArray(body.data) ? body.data[0] : body.data)?.time
      : kind === 'artalk'
        ? body.pv
        : result.time;
  return Number.isSafeInteger(count) && count >= 0 ? (count as number) : undefined;
}
