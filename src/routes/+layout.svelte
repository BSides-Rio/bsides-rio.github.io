<script lang="ts">
  import { page } from '$app/state';
  import { afterNavigate, onNavigate } from '$app/navigation';
  import ui from '../../content/ui.json';
  import Header from '#lib/Header.svelte';
  import Footer from '#lib/Footer.svelte';
  import { pageview } from '#lib/analytics.ts';

  import '../styles/site.scss';
  import type { LayoutProps } from './$types';
  let { children }: LayoutProps = $props();
  let header = $state<ReturnType<typeof Header>>();
  afterNavigate(() => {
    header?.close();
    void pageview();
  });
  onNavigate((navigation) => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return new Promise<void>((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });
</script>

<svelte:head>
  <meta name="description" content={ui.description} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="BSides Rio de Janeiro" />
  <meta property="og:image" content="https://bsides.rio.br/images/hekate/og.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={ui.credit} />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

{#if page.params?.game}
  {@render children()}
{:else}
  <div class="site">
    <a class="skip" href="#content">{ui.skipToContent}</a>
    <Header bind:this={header} current={page.url.pathname} />
    <div class="grow" id="content">
      {@render children()}
    </div>
    <Footer />
  </div>
{/if}
