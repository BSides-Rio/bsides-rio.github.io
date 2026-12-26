<script lang="ts">
  import ui from '../../content/ui.json';
  let { onCookies }: { onCookies?: () => void } = $props();
  let cookies = $state<HTMLButtonElement>();
  export function focusCookies() {
    cookies?.focus();
  }
</script>

<footer class="site-footer">
  <nav aria-label={ui.archives} data-sveltekit-reload>
    {ui.archives}
    <a href="/2025/">2025 ↗</a>
    <a href="/2026/">2026 ↗</a>
  </nav>
  <div class="legal">
    <a href="/codigo-de-conduta.html">{ui.conduct}</a>
    <a href="/privacidade.html">{ui.privacy}</a>
    {#if onCookies}
      <button type="button" bind:this={cookies} onclick={onCookies}>{ui.consent.change}</button>
    {/if}
  </div>
  <small>{ui.copyright}</small>
</footer>

<style lang="scss">
  .site-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 32px;
    padding: 28px var(--edge);
    border-top: 1px solid #2ee86a33;
    background: #050b08;
    font: 700 13px/1.4 var(--mono);
    color: #b7c9b8;
  }
  nav,
  .legal {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 18px;
  }
  a,
  button {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--paper);
  }
  a:hover,
  button:hover {
    color: var(--neon);
  }
  small {
    font: inherit;
    flex-basis: 100%;
    opacity: 0.7;
  }
</style>
