<script lang="ts">
  import ui from '../../../content/ui.json';
  import { spots } from '#lib/art.ts';
  import ArtPanel from '#lib/ArtPanel.svelte';
  import Kicker from '#lib/Kicker.svelte';
  import Terminal from '#lib/Terminal.svelte';
</script>

<svelte:head>
  <title>{ui.notFound.title} | BSidesRJ</title>
  <meta name="robots" content="noindex" />
</svelte:head>
<main class="lost">
  <ArtPanel focus={spots.sign} ratio="9 / 16" tilt={-1.5} />
  <div class="copy">
    <Kicker>HTTP 404 // 410 GONE</Kicker>
    <h1>{ui.notFound.title}</h1>
    <Terminal status="page ▮ decommissioned">
      <p>{ui.notFound.text}</p>
      <nav aria-label={ui.menu}>
        {#each ui.navigation as [title, href] (href)}<a {href}>→ {title}</a>{/each}
      </nav>
    </Terminal>
  </div>
</main>

<style lang="scss">
  .lost {
    display: grid;
    grid-template-columns: minmax(0, 0.55fr) minmax(0, 1.45fr);
    align-items: center;
    gap: clamp(32px, 6vw, 96px);
    max-width: 1180px;
    margin-inline: auto;
    padding: clamp(32px, 6vw, 96px) var(--edge);
  }
  h1 {
    margin: 0 0 28px;
    font:
      400 clamp(52px, 8vw, 124px) / 0.92 Anton,
      Impact,
      sans-serif;
    text-transform: uppercase;
    color: var(--sign);
    text-shadow:
      3px 4px 0 var(--ink),
      0 0 26px #ffd34d88;
  }
  p {
    margin: 0 0 18px;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 22px;
  }
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-weight: 700;
  }
  a:hover,
  a:focus-visible {
    color: var(--paper);
    text-decoration: underline;
  }
  @media (max-width: 700px) {
    .lost {
      grid-template-columns: 1fr;
    }
    .lost :global(.art-panel) {
      width: min(240px, 60vw);
      margin-inline: auto;
    }
  }
</style>
