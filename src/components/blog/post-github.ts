// Public profile only. A slow or rate-limited API leaves a normal link.
class GithubProfile extends HTMLElement {
  private observer?: IntersectionObserver;
  connectedCallback() {
    if (!this.dataset.user || !this.querySelector('dl[hidden]')) return;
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
          name.textContent = ['公开仓库', '关注者', '正在关注'][i];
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

export {};
