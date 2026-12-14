import { ui } from '~/utils/ui';
// Public profile only. A slow or rate-limited API leaves a normal link.
class GithubProfile extends HTMLElement {
  private observer?: IntersectionObserver;
  connectedCallback() {
    if (this.closest('[data-draft-preview]') || !this.dataset.user || !this.querySelector('dl[hidden]')) return;
    this.observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      this.observer?.disconnect();
      void this.loadStats();
    });
    this.observer.observe(this);
  }
  disconnectedCallback() {
    this.observer?.disconnect();
  }
  async loadStats() {
    const list = this.querySelector('dl');
    if (!list) return;
    try {
      const response = await fetch('https://api.github.com/users/' + encodeURIComponent(this.dataset.user!), {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) return;
      const { public_repos, followers, following } = await response.json();
      const values = [public_repos, followers, following].slice(0, this.hasAttribute('data-compact') ? 2 : 3);
      if (!values.every((value) => Number.isSafeInteger(value) && value >= 0) || !this.isConnected) return;
      list.replaceChildren(
        ...values.map((value, i) => {
          const pair = document.createElement('div');
          const name = document.createElement('dt');
          name.textContent = [
            ui('公开仓库', 'Public repositories'),
            ui('关注者', 'Followers'),
            ui('正在关注', 'Following'),
          ][i];
          const count = document.createElement('dd');
          count.textContent = value.toLocaleString('zh-CN');
          pair.append(name, count);
          return pair;
        })
      );
      list.hidden = false;
    } catch {
      /* Keep the profile link. */
    }
  }
}
if (!customElements.get('aw-github-profile')) customElements.define('aw-github-profile', GithubProfile);

interface Repository {
  description: string;
  details: string[];
}

const repositories = new Map<string, Promise<Repository | undefined>>();
document.addEventListener('astro:before-swap', () => repositories.clear());
async function requestRepository(name: string): Promise<Repository | undefined> {
  try {
    const response = await fetch('https://api.github.com/repos/' + name, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return;
    const data = await response.json();
    const { stargazers_count: stars, forks_count: forks, language, description, license } = data;
    if (![stars, forks].every((value) => Number.isSafeInteger(value) && value >= 0)) return;
    const spdx = license?.spdx_id;
    return {
      description: typeof description === 'string' ? description.trim().slice(0, 240) : '',
      details: [
        typeof language === 'string' ? language.slice(0, 36) : '',
        'Stars ' + stars.toLocaleString('zh-CN'),
        'Forks ' + forks.toLocaleString('zh-CN'),
        typeof spdx === 'string' && spdx !== 'NOASSERTION' ? spdx.slice(0, 64) : '',
      ].filter(Boolean),
    };
  } catch {
    // Keep the server-rendered link and the author's description.
    return;
  }
}

class RepositoryStats extends HTMLElement {
  private observer?: IntersectionObserver;
  connectedCallback() {
    const name = this.dataset.repo;
    if (
      !name ||
      !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/(?!\.{1,2}$)[a-z\d_.-]{1,100}$/i.test(name) ||
      this.childElementCount ||
      this.closest('[data-draft-preview]')
    )
      return;
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        this.observer?.disconnect();
        void this.show(name);
      },
      { rootMargin: '160px' }
    );
    // The stats element is hidden until the API succeeds. Observe the visible card.
    this.observer.observe(this.closest('.post-repository') ?? this.parentElement ?? this);
  }
  disconnectedCallback() {
    this.observer?.disconnect();
  }
  private async show(name: string) {
    const key = name.toLowerCase();
    if (!repositories.has(key)) repositories.set(key, requestRepository(name));
    const repo = await repositories.get(key);
    if (!repo || !this.isConnected || this.childElementCount) return;
    if (repo.description && !this.hasAttribute('data-described')) {
      const summary = document.createElement('span');
      summary.textContent = repo.description;
      this.append(summary);
    }
    const info = document.createElement('small');
    info.textContent = repo.details.join('  ·  ');
    this.append(info);
    this.hidden = false;
  }
}

if (!customElements.get('aw-repo-stats')) customElements.define('aw-repo-stats', RepositoryStats);

export {};
