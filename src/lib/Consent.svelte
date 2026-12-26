<script lang="ts">
  import ui from '../../content/ui.json';
  import type { Choice } from './consent.ts';

  let {
    onchoose,
    focused = false,
    height = $bindable(0),
  }: { onchoose: (choice: Choice) => void; focused?: boolean; height?: number } = $props();
  let panel: HTMLElement;

  $effect(() => {
    if (focused) panel.focus();
  });
</script>

<aside
  class="consent"
  aria-labelledby="consent-title"
  tabindex="-1"
  bind:this={panel}
  bind:offsetHeight={height}
>
  <h2 id="consent-title">{ui.consent.title}</h2>
  <p>{ui.consent.text}</p>
  <p class="kept">{ui.consent.kept} <a href="/privacidade.html">{ui.consent.more}</a></p>
  <div class="choices">
    <button type="button" onclick={() => onchoose('granted')}>{ui.consent.accept}</button>
    <button type="button" onclick={() => onchoose('denied')}>{ui.consent.deny}</button>
  </div>
</aside>

<style lang="scss">
  .consent {
    position: fixed;
    z-index: 25;
    right: var(--edge);
    bottom: 16px;
    width: min(340px, calc(100vw - 2 * var(--edge)));
    padding: 14px 16px 16px;
    background: #0a1610;
    border: 2px solid #2ee86a66;
    border-left: 6px solid var(--neon);
    box-shadow:
      6px 6px 0 var(--ink),
      0 0 24px #2ee86a22;
    font-size: 14px;
    line-height: 1.45;
  }
  .consent:focus-visible {
    outline: 3px solid var(--amber);
    outline-offset: 3px;
  }
  h2 {
    margin: 0 0 6px;
    font: 700 12px/1.3 var(--mono);
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--neon);
  }
  p {
    margin: 0 0 8px;
  }
  .kept {
    color: #b7c9b8;
  }
  a {
    color: var(--neon);
    text-decoration: underline;
    text-underline-offset: 3px;
    white-space: nowrap;
  }
  .choices {
    display: flex;
    gap: 10px;
    margin-top: 12px;
  }
  button {
    flex: 1;
    min-height: 44px;
    border: 2px solid var(--paper);
    font: 700 13px/1 var(--mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--paper);
  }
  button:hover,
  button:focus-visible {
    background: var(--paper);
    color: var(--ink);
  }
  @media (prefers-reduced-motion: no-preference) {
    .consent {
      animation: rise 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
  }
  @keyframes rise {
    from {
      opacity: 0;
      translate: 0 12px;
    }
  }
</style>
