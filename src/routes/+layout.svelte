<script lang="ts">
  import { page } from '$app/state';
  import { afterNavigate, onNavigate } from '$app/navigation';
  import ui from '../../content/ui.json';
  import Header from '#lib/Header.svelte';
  import Footer from '#lib/Footer.svelte';
  import { onMount } from 'svelte';
  import Consent from '#lib/Consent.svelte';
  import { answer, asksConsent, pageview } from '#lib/analytics.ts';
  import { readChoice, type Choice } from '#lib/consent.ts';

  import '../styles/site.scss';
  import type { LayoutProps } from './$types';
  let { children }: LayoutProps = $props();
  let header = $state<ReturnType<typeof Header>>();
  let footer = $state<ReturnType<typeof Footer>>();
  let canAsk = $state(false);
  let asking = $state<'first' | 'again' | false>(false);
  let bannerHeight = $state(0);
  let content = $state<HTMLElement>();
  const missing = $derived(page.route?.id === '/404.html');
  const listed = $derived(!page.params?.game && !missing);
  const address = $derived('https://bsides.rio.br' + page.url.pathname);
  onMount(() => {
    canAsk = asksConsent();
    if (canAsk && !readChoice()) asking = 'first';
  });
  function choose(choice: Choice) {
    const reopened = asking === 'again';
    asking = false;
    void answer(choice);
    if (reopened) footer?.focusCookies();
    else content?.focus();
  }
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
  <meta name="description" content={page.data?.summary ?? ui.description} />
  {#if listed}
    <link rel="canonical" href={address} />
    <meta property="og:url" content={address} />
    <meta property="og:title" content={page.data?.title} />
    <meta property="og:description" content={page.data?.summary ?? ui.description} />
  {/if}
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
  <div class="site" style:padding-bottom={asking ? `${bannerHeight + 32}px` : undefined}>
    <a class="skip" href="#content">{ui.skipToContent}</a>
    {#if asking}<Consent onchoose={choose} focused={asking === 'again'} bind:height={bannerHeight} />{/if}
    <Header bind:this={header} current={page.url.pathname} scripted={!missing} />
    <div class="grow" id="content" tabindex="-1" bind:this={content}>
      {@render children()}
    </div>
    <Footer bind:this={footer} onCookies={canAsk ? () => (asking = 'again') : undefined} />
  </div>
{/if}
