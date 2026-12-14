export type Counter = 'twikoo' | 'waline' | 'artalk';
export type CommentService = Counter | 'giscus' | 'disqus';
export type ExtraService = Exclude<CommentService, 'giscus' | 'twikoo'>;
export interface ViewService {
  kind: Counter;
  server: string;
  site?: string;
}

export interface Services {
  twikoo: { envId: string };
  giscus: { repo: string; repoId: string; category: string; categoryId: string };
  waline: { serverURL: string };
  artalk: { server: string; site: string };
  disqus: { shortname: string };
}

export function resolveServices(order: CommentService[], config: Services, counter: Counter | 'auto' | 'none') {
  const { twikoo, giscus, waline, artalk, disqus } = config;
  const enabled: Record<CommentService, boolean> = {
    twikoo: Boolean(twikoo.envId.trim()),
    giscus: [giscus.repo, giscus.repoId, giscus.category, giscus.categoryId].every((s) => s.trim()),
    waline: Boolean(waline.serverURL.trim()),
    artalk: Boolean(artalk.server.trim()),
    disqus: Boolean(disqus.shortname.trim()),
  };
  const services = [...new Set(order)].filter((name) => {
    if (!Object.hasOwn(enabled, name)) throw new Error('site/services.ts · commentOrder 中的服务无法识别，' + name);
    return enabled[name];
  });
  if (services.includes('disqus') && !/^[a-z\d](?:[a-z\d-]{0,48}[a-z\d])?$/i.test(disqus.shortname.trim()))
    throw new Error('site/services.ts · disqus.shortname 请只填站点短名');
  const counters: Record<Counter, ViewService> = {
    twikoo: { kind: 'twikoo', server: twikoo.envId.trim() },
    waline: { kind: 'waline', server: waline.serverURL.trim() },
    artalk: { kind: 'artalk', server: artalk.server.trim(), site: artalk.site.trim() },
  };
  for (const name of ['waline', 'artalk'] as const) {
    if (!services.includes(name)) continue;
    const endpoint = URL.parse(counters[name].server);
    if (
      !endpoint ||
      !['http:', 'https:'].includes(endpoint.protocol) ||
      endpoint.search ||
      endpoint.hash ||
      endpoint.username ||
      endpoint.password
    )
      throw new Error('site/services.ts · ' + name + ' 需要完整的 HTTP(S) 服务地址');
  }
  const selected = services.find(
    (name): name is Counter => Object.hasOwn(counters, name) && (counter === 'auto' || counter === name)
  );
  return { services, views: selected ? counters[selected] : undefined };
}
