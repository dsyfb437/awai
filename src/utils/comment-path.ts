// The official demo shared /awai/ on GitHub Pages before the /zh/ prefix.
export function twikooPath(prefix: string, path: string) {
  return prefix ? prefix + path.replace(/^\/zh(?=\/)/, '') : path;
}

// Several update threads share the same static embed document.
export function dynamicCommentPath() {
  const route = location.pathname.replace(/\/$/, '');
  if (!route.endsWith('/dynamic/comments')) return;
  const base = route.slice(0, -'comments'.length);
  const requested = new URLSearchParams(location.search).get('path') ?? '';
  const id = requested.slice('/dynamic/'.length).replace(/\/$/, '');
  if (requested.startsWith('/dynamic/') && /^[\p{L}\p{N}_-]+$/u.test(id)) return base + id + '/';
}
