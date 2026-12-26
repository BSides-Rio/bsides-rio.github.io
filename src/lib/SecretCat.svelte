<script lang="ts">
  import { onDestroy } from 'svelte';
  import { place, spots } from './art.ts';
  import Terminal from './Terminal.svelte';
  import { track } from './analytics.ts';

  let {
    catLabel,
    firstTap,
    secondTap,
    title,
    text,
    closeLabel,
  }: {
    catLabel: string;
    firstTap: string;
    secondTap: string;
    title: string;
    text: string;
    closeLabel: string;
  } = $props();

  const TAPS_TO_OPEN = 3;
  const TAP_STREAK_TIMEOUT_MS = 3000;
  let taps = $state(0);
  let dialog: HTMLDialogElement, timer: ReturnType<typeof setTimeout>;

  function tap() {
    clearTimeout(timer);
    if (++taps === TAPS_TO_OPEN) {
      dialog.showModal();
      track('secret_cat_found');
      taps = 0;
    }
    timer = setTimeout(() => (taps = 0), TAP_STREAK_TIMEOUT_MS);
  }
  onDestroy(() => clearTimeout(timer));
</script>

<button
  type="button"
  id="mascot"
  style={place(spots.cat)}
  data-taps={taps}
  data-hint={taps === 1 ? firstTap : secondTap}
  onclick={tap}
  aria-label={catLabel}
  aria-haspopup="dialog"
></button>

<dialog id="secret" bind:this={dialog} aria-labelledby="secret-title">
  <Terminal status="user ▮ decommissioned">
    <h2 id="secret-title">{title}</h2>
    <p>{text}</p>
    <code>{'BSIDESRJ{h4ck1n4g3m_g3r4_h4ck1n4g3m}'}</code>
    <form method="dialog"><button type="submit" class="close">{closeLabel}</button></form>
  </Terminal>
</dialog>

<style lang="scss">
  #mascot,
  dialog {
    pointer-events: auto;
  }
  #mascot {
    position: absolute;
    min-width: 44px;
    min-height: 44px;
    border-radius: 40%;
    cursor: pointer;
  }
  #mascot:focus-visible {
    outline: 3px solid var(--amber);
    outline-offset: 4px;
  }
  #mascot[data-taps='1']::after,
  #mascot[data-taps='2']::after {
    content: attr(data-hint);
    position: absolute;
    bottom: 100%;
    left: 50%;
    translate: -50% -8px;
    padding: 6px 12px;
    white-space: nowrap;
    background: var(--paper);
    color: var(--ink);
    border: 3px solid var(--ink);
    border-radius: 18px;
    font: 16px/1.2 var(--hand);
  }
  dialog {
    width: min(560px, calc(100vw - 32px));
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
  }
  dialog::backdrop {
    background: #020604d9;
    backdrop-filter: blur(4px);
  }
  h2 {
    margin: 0 0 8px;
    font: 400 clamp(30px, 4vw, 44px) / 1 var(--display);
    text-transform: uppercase;
    color: var(--paper);
  }
  code {
    display: block;
    margin: 16px 0;
    padding: 10px 12px;
    background: #1a0604;
    border: 1px dashed var(--led);
    overflow-wrap: anywhere;
  }
  .close {
    min-height: 44px;
    padding: 8px 16px;
    border: 2px solid var(--led);
    font: 700 14px/1 var(--mono);
    color: var(--led);
    text-transform: uppercase;
  }
  .close:hover,
  .close:focus-visible {
    background: var(--led);
    color: var(--ink);
  }
</style>
