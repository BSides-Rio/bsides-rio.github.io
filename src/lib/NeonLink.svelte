<script lang="ts">
  import type { Snippet } from 'svelte';
  import { track } from './analytics.ts';
  let {
    href,
    tone = 'green',
    children,
  }: { href: string; tone?: 'green' | 'amber' | 'cyan'; children: Snippet } = $props();
  const external = $derived(/^https?:/.test(href));
</script>

<a
  class="neon-link {tone}"
  {href}
  target={external ? '_blank' : undefined}
  rel={external ? 'noopener noreferrer' : undefined}
  onclick={() => track('cta_link_clicked', { link_url: href, tone })}
>
  {@render children()}
</a>

<style lang="scss">
  .neon-link {
    --tube: var(--neon);
    display: inline-flex;
    align-items: center;
    min-height: 48px;
    padding: 10px 22px;
    border: 2px solid var(--tube);
    border-radius: 999px;
    color: var(--paper);
    font: 700 15px/1.2 var(--mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    background: color-mix(in srgb, var(--tube) 10%, transparent);
    box-shadow:
      0 0 0 1px #0008 inset,
      0 0 14px color-mix(in srgb, var(--tube) 45%, transparent),
      inset 0 0 12px color-mix(in srgb, var(--tube) 30%, transparent);
    text-shadow: 0 0 8px color-mix(in srgb, var(--tube) 70%, transparent);
    transition:
      background 0.2s,
      box-shadow 0.2s,
      color 0.2s;
  }
  .amber {
    --tube: var(--amber);
  }
  .cyan {
    --tube: var(--cyan);
  }
  .neon-link:hover,
  .neon-link:focus-visible {
    color: var(--ink);
    background: var(--tube);
    box-shadow: 0 0 28px var(--tube);
    text-shadow: none;
  }
</style>
