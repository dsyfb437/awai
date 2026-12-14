import { ui } from '~/utils/ui';
let nextGroup = 0;

// A group may be inserted after page navigation or password decryption.
class CodeGroup extends HTMLElement {
  connectedCallback() {
    if (this.querySelector(':scope > [role="tablist"]')) return;
    const panels = Array.from(this.querySelectorAll<HTMLElement>(':scope > div'));
    const labels = panels.map((panel) => panel.querySelector(':scope > p'));
    if (panels.length < 2 || labels.some((label) => !label?.textContent)) return;

    const list = document.createElement('div');
    list.setAttribute('role', 'tablist');
    list.setAttribute(
      'aria-label',
      this.hasAttribute('data-mdx-tabs') ? ui('内容切换', 'Tabs') : ui('代码示例', 'Code examples')
    );
    const prefix = 'aw-code-' + ++nextGroup + '-';
    const tabs = panels.map((panel, i) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = prefix + 'tab-' + i;
      tab.textContent = labels[i]!.textContent;
      tab.setAttribute('role', 'tab');
      panel.id = prefix + 'panel-' + i;
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      list.append(tab);
      return tab;
    });

    const select = (current: number) => {
      tabs.forEach((tab, i) => {
        tab.tabIndex = i === current ? 0 : -1;
        tab.setAttribute('aria-selected', String(i === current));
        panels[i].toggleAttribute('data-inactive', current !== i);
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (event) => {
        const n = tabs.length;
        const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 };
        if (!Object.hasOwn(next, event.key)) return;
        event.preventDefault();
        const target = next[event.key as keyof typeof next];
        select(target);
        tabs[target].focus();
      });
    });
    this.prepend(list);
    select(0);
  }
}

if (!customElements.get('aw-code-group')) customElements.define('aw-code-group', CodeGroup);
