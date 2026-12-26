<script lang="ts">
  import ui from '../../content/ui.json';
  import { onceVisible } from './visibility.ts';
  import { track } from './analytics.ts';
  let {
    name,
    logo = '',
    tier = '',
    url = '',
    bg = '',
    tilt = 0,
  }: { name: string; logo?: string; tier?: string; url?: string; bg?: string; tilt?: number } = $props();
  let onScreen = $state(false);
  const linkLabel = $derived(`${[name, tier].filter(Boolean).join(', ')} (${ui.opensInNewTab})`);
</script>

{#snippet picture()}
  <img src={logo} alt={name} width="480" height="320" decoding="async" />
{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<svelte:element
  this={url ? 'a' : 'div'}
  class="sticker"
  href={url || undefined}
  target={url ? '_blank' : undefined}
  rel={url ? 'noopener noreferrer' : undefined}
  aria-label={url ? linkLabel : undefined}
  onclick={url
    ? () =>
        track('sponsor_link_clicked', {
          sponsor_name: name,
          sponsor_tier: tier || undefined,
          link_url: url,
        })
    : undefined}
  style:--tilt="{tilt}deg"
  style:background={bg || undefined}
  {@attach onceVisible(() => (onScreen = true))}
>
  {#if logo}
    {#if onScreen}{@render picture()}{:else}<noscript>{@render picture()}</noscript>{/if}
  {:else}
    <strong>{name}</strong>
  {/if}
  {#if tier}<small>{tier}</small>{/if}
</svelte:element>

<style lang="scss">
  .sticker {
    position: relative;
    display: grid;
    place-items: center;
    gap: 8px;
    width: var(--w, 240px);
    aspect-ratio: var(--ratio, 3 / 2);
    padding: var(--pad, 18px 20px);
    background: var(--paper);
    color: var(--ink);
    border: 3px solid var(--ink);
    box-shadow: 6px 6px 0 var(--ink);
    rotate: var(--tilt);
    text-decoration: none;
    transition:
      rotate 0.25s,
      translate 0.25s;
  }
  .sticker::before {
    content: '';
    position: absolute;
    top: calc(var(--tape, 72px) * -0.16);
    left: 50%;
    width: var(--tape, 72px);
    height: calc(var(--tape, 72px) * 0.3);
    translate: -50% 0;
    rotate: -3deg;
    background: #ffd34dcc;
    border: 1px solid #0003;
  }
  .sticker:hover {
    rotate: 0deg;
    translate: 0 -4px;
  }
  a.sticker:focus-visible {
    outline: 3px solid var(--neon);
    outline-offset: 4px;
  }
  img {
    width: 100%;
    height: 100%;
    min-height: 0;
    object-fit: contain;
  }
  strong {
    font: 400 var(--name, clamp(20px, 2.2vw, 30px)) / 1 var(--display);
    text-transform: uppercase;
    text-align: center;
    text-wrap: balance;
  }
  small {
    position: absolute;
    right: -10px;
    bottom: -12px;
    padding: 4px 10px;
    background: var(--led);
    color: var(--ink);
    border: 2px solid var(--ink);
    font: 700 12px/1.2 var(--mono);
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
</style>
