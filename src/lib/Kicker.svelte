<script lang="ts">
  import type { Snippet } from 'svelte';
  let { children }: { children: Snippet } = $props();
</script>

<p class="kicker">{@render children()}</p>

<style lang="scss">
  .kicker {
    margin: 0 0 16px;
    font: 700 clamp(12px, 0.95vw, 15px) / 1.4 var(--mono);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--neon);
  }
  .kicker::before {
    content: '';
    display: inline-block;
    width: 34px;
    height: 0.9em;
    margin-right: 12px;
    vertical-align: -0.1em;
    background: repeating-linear-gradient(110deg, currentColor 0 4px, transparent 4px 7px);
  }
</style>
