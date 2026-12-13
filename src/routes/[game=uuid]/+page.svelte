<script lang="ts">
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>BSides Rio 2027</title>
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <meta name="referrer" content="no-referrer" />
</svelte:head>

<main>
  <section id="game">
    <p class="label">BSides Rio // 2027</p>
    {@html data.html}
    <a href="/" class="follow" data-sveltekit-reload>BSides Rio ↗</a>
  </section>
</main>

<style lang="scss">
  main {
    display: grid;
    align-items: center;
    min-height: 70svh;
    padding: 3rem var(--edge);
  }
  section {
    border-left: 6px solid var(--accent);
    padding: 1rem clamp(1rem, 5vw, 4rem);
    :global(h1) {
      font-size: clamp(3rem, 10vw, 9rem);
    }
  }
  a {
    margin-top: 1rem;
  }
</style>
