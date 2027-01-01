<script lang="ts">
  import { mark } from '~/utils/marks.mjs';
  import { ui } from '~/utils/ui';
  import PageJump from './PageJump.svelte';

  interface Props {
    currentPage: number;
    totalItems: number;
    itemsPerPage: number;
    label?: string;
    firstUrl?: string;
    firstPageAnchor?: string;
    trailingSlash?: boolean;
    onPageChange?: (page: number) => void;
  }

  const { currentPage, totalItems, itemsPerPage, label = ui('分页','Pagination'), firstUrl, firstPageAnchor, trailingSlash, onPageChange }: Props = $props();
  const lastPage = $derived(Math.ceil(totalItems / itemsPerPage));

  function pageNumbers(current: number, last: number): (number | 'before' | 'after')[] {
    if (last <= 7) return Array.from({ length: last }, (_, index) => index + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, 'after', last];
    if (current >= last - 3) return [1, 'before', last - 4, last - 3, last - 2, last - 1, last];
    return [1, 'before', current - 1, current, current + 1, 'after', last];
  }

  const numbers = $derived(pageNumbers(currentPage, lastPage));

  function pageUrl(page: number) {
    if (firstUrl === undefined) return;
    if (page === 1) return firstPageAnchor ? firstUrl + '#' + firstPageAnchor : firstUrl;
    return firstUrl.replace(/\/$/, '') + '/' + page + (trailingSlash ? '/' : '');
  }

  function goToPage(page: number) {
    if (page === currentPage || page < 1 || page > lastPage) return;
    if (onPageChange) onPageChange(page);
    else {
      const url = pageUrl(page);
      if (url) window.location.assign(url);
    }
  }
</script>

{#snippet face(page: number, direction?: 'prev' | 'next')}
  {#if direction}
    <svg class:previous={direction === 'prev'} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m9 6 6 6-6 6" />
    </svg>
  {:else}
    {page}
    {#if page === currentPage}{@html mark("page")}{/if}
  {/if}
{/snippet}

{#snippet control(page: number, direction?: 'prev' | 'next')}
  {@const name = direction === 'prev' ? ui('上一页','Previous page') : direction === 'next' ? ui('下一页','Next page') : ui(`第 ${page} 页`,`Page ${page}`)}
  {@const current = !direction && page === currentPage ? 'page' : undefined}
  {#if page < 1 || page > lastPage}
    <button class="control" type="button" aria-label={name} disabled>{@render face(page, direction)}</button>
  {:else if firstUrl !== undefined}
    <a class="control" href={pageUrl(page)} rel={direction} aria-label={name} aria-current={current} title={direction && name}>
      {@render face(page, direction)}
    </a>
  {:else}
    <button class="control" type="button" aria-label={name} aria-current={current} title={direction && name} onclick={() => goToPage(page)}>
      {@render face(page, direction)}
    </button>
  {/if}
{/snippet}

{#if lastPage > 1}
  <nav class="page-nav" aria-label={label}>
    {@render control(currentPage - 1, 'prev')}
    {#each numbers as item, index (item)}
      {#if typeof item === 'number'}
        {@render control(item)}
      {:else}
        {@const middle = Math.floor((Number(numbers[index - 1]) + Number(numbers[index + 1])) / 2)}
        <span class="gap"><PageJump {lastPage} fallbackUrl={pageUrl(middle)} onJump={goToPage} /></span>
      {/if}
    {/each}
    {@render control(currentPage + 1, 'next')}
  </nav>
{/if}

<style>
  .page-nav {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: clamp(2px, 0.5vw, 6px);
    margin-block: 1.5rem 0.5rem;
    color: var(--aw-color-text-muted);
    font: inherit;
    font-size: 0.9375rem;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }
  .control, .gap {
    display: inline-grid;
    place-items: center;
    flex: 0 1 2.75rem;
    min-width: 0;
    height: 2.75rem;
    border-radius: 0.55rem;
  }
  .control {
    color: inherit;
    font-weight: 500;
    text-decoration: none;
  }
  .control:enabled, a.control { cursor: pointer; }
  .control:disabled { opacity: 0.32; }
  .control[aria-current='page'] {
    background: color-mix(in srgb, var(--aw-color-brand) 11%, var(--aw-color-bg-page));
    color: var(--aw-color-brand);
    font-weight: 700;
  }
  @media (hover: hover) {
    .control:is(a, :enabled):not([aria-current]):hover, .gap:hover {
      background: color-mix(in srgb, currentColor 8%, transparent);
    }
  }
  .control:focus-visible {
    outline: 2px solid var(--aw-color-link, currentColor);
    outline-offset: -2px;
  }
  .previous, :global([dir='rtl']) .control svg { transform: scaleX(-1); }
  :global([dir='rtl']) .control svg.previous { transform: none; }
</style>
