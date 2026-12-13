<script lang="ts">
  import ui from '../../../content/ui.json';
  import StationClock from '#lib/StationClock.svelte';
  import ContactCat from '#lib/ContactCat.svelte';
  import Breeze from '#lib/Breeze.svelte';
  import Illustration from '#lib/Illustration.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head><title>{data.title} | BSidesRJ</title></svelte:head>
<main>
  <section class="section-cover">
    {#if data.art === 'contact'}
      <div class="section-art art-contact" aria-hidden="true">
        <ContactCat />
      </div>
    {:else}
      <div
        class="section-art art-{data.art}"
        aria-hidden={data.art !== 'schedule'}
        style:--day={"url('/images/2027/" + data.art + "-day.webp')"}
        style:--night={"url('/images/2027/" + data.art + "-night.webp')"}
      >
        {#if data.art === 'schedule'}
          <StationClock />
        {:else}
          <Illustration art={data.art} />
        {/if}
        {#if data.art === 'conduct'}<Breeze />{/if}
      </div>
    {/if}
    <div class="section-copy">
      <p class="label">BSides Rio // {ui.date.split('-').reverse().join('.')}</p>
      <h1>{data.title}</h1>
      {#if data.summary}<p>{data.summary}</p>{:else}{@html data.html}{/if}
      {#if data.links}
        <div class="section-links">
          {#each data.links as link}<a class="follow" href={link.url}>{link.label}</a>{/each}
        </div>
      {/if}
    </div>
  </section>
  {#if data.summary}<article class="conduct">{@html data.html}</article>{/if}
</main>
