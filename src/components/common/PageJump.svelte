<script lang="ts">
  import { ui } from '~/utils/ui';
  import { tick } from 'svelte';

  interface Props {
    lastPage: number;
    fallbackUrl?: string;
    onJump: (page: number) => void;
  }

  const { lastPage, fallbackUrl, onJump }: Props = $props();
  const label = ui('跳到指定页','Go to page');
  let editing = $state(false);
  let input = $state<HTMLInputElement>();
  let trigger = $state<HTMLButtonElement | HTMLAnchorElement>();

  async function open(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    editing = true;
    await tick();
    input?.focus();
  }

  async function close() {
    editing = false;
    await tick();
    trigger?.focus();
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const value = input?.value.trim() ?? '';
    if (!/^\d+$/.test(value)) return;
    void close();
    onJump(Math.max(1, Math.min(lastPage, Number(value))));
  }
</script>

{#if editing}
  <form onsubmit={submit}>
    <input
      bind:this={input}
      type="text"
      inputmode="numeric"
      pattern="[0-9]+"
      required
      aria-label={label}
      onblur={() => (editing = false)}
      onkeydown={(event) => { if (event.key === 'Escape') { event.preventDefault(); void close(); } }}
    />
  </form>
{:else if fallbackUrl}
  <a bind:this={trigger} href={fallbackUrl} aria-label={label} title={label} onclick={open}>…</a>
{:else}
  <button bind:this={trigger} type="button" aria-label={label} title={label} onclick={open}>…</button>
{/if}

<style>
  a, button, form, input {
    display: grid;
    place-items: center;
    width: 100%;
    min-width: 0;
    height: 100%;
    border-radius: inherit;
    color: inherit;
    font: inherit;
    text-align: center;
    text-decoration: none;
  }
  a, button { cursor: pointer; }
  :is(a, button):focus-visible, input:focus {
    outline: 2px solid var(--aw-color-link, currentColor);
    outline-offset: -2px;
  }
</style>
