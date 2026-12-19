<script lang="ts">
  import ui from '../../../content/ui.json';
  import { spots } from '#lib/art.ts';
  import ArtPanel from '#lib/ArtPanel.svelte';
  import Kicker from '#lib/Kicker.svelte';
  import NeonLink from '#lib/NeonLink.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head><title>{data.title} | BSidesRJ</title></svelte:head>
<main>
  <section class="page-hero art-{data.art}">
    <ArtPanel
      focus={spots[data.art]}
      tilt={data.art === 'contact' || data.art === 'speakers' ? 1.2 : -1.2}
    />
    <div class="copy">
      <Kicker>BSides Rio // {ui.date.split('-').reverse().join('.')}</Kicker>
      <h1>{data.title}</h1>
      {#if data.summary}<p class="lead">{data.summary}</p>{:else}<div class="body">
          {@html data.html}
        </div>{/if}
      {#if data.links}
        <div class="section-links">
          {#each data.links as link (link.url)}<NeonLink href={link.url} tone="amber">
              {link.label}
            </NeonLink>{/each}
        </div>
      {/if}
    </div>
  </section>
  {#if data.summary}<article class="prose">{@html data.html}</article>{/if}
</main>

<style lang="scss">
  .page-hero {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    align-items: center;
    gap: clamp(32px, 6vw, 96px);
    max-width: 1320px;
    margin-inline: auto;
    padding: clamp(32px, 6vw, 96px) var(--edge);
  }
  .art-speakers,
  .art-contact {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  }
  .art-speakers :global(.art-panel),
  .art-contact :global(.art-panel) {
    order: 2;
  }
  h1 {
    margin: 0 0 20px;
    font:
      400 clamp(44px, 6.4vw, 108px) / 0.92 Anton,
      Impact,
      sans-serif;
    text-transform: uppercase;
    overflow-wrap: normal;
    color: var(--paper);
    text-shadow:
      3px 4px 0 var(--ink),
      0 0 26px #2ee86a55;
  }
  .lead,
  .body :global(p) {
    max-width: 52ch;
    font-size: clamp(17px, 1.35vw, 21px);
  }
  .body :global(a) {
    color: var(--neon);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .section-links {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 28px;
  }
  /* Both archive buttons stay on one line wherever they fit. */
  .section-links :global(.neon-link) {
    white-space: nowrap;
  }
  @media (min-width: 801px) {
    .section-links {
      flex-wrap: nowrap;
    }
    .section-links :global(.neon-link) {
      padding-inline: clamp(12px, 1.4vw, 22px);
      font-size: clamp(12px, 1vw, 15px);
    }
  }
  @media (max-width: 800px) {
    .page-hero,
    .art-speakers,
    .art-contact {
      grid-template-columns: 1fr;
    }
    .art-speakers :global(.art-panel),
    .art-contact :global(.art-panel) {
      order: 0;
    }
  }
</style>
