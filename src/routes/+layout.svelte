<script lang="ts">
  import ui from '../../content/ui.json';
  import { page } from '$app/state';
  import { afterNavigate, onNavigate } from '$app/navigation';
  import Header from '#lib/Header.svelte';
  import Theme from '#lib/Theme.svelte';

  import '../styles/site.scss';
  import type { LayoutProps } from './$types';
  let { children }: LayoutProps = $props();
  let header = $state<ReturnType<typeof Header>>();
  afterNavigate(() => header?.close());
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

{#if page.params?.game}
  {@render children()}
{:else}
  <div class="content" class:home={page.url.pathname === '/'}>
    <Header bind:this={header} />
    <div class="flex-grow">
      {@render children()}
    </div>
    <footer class="rio-footer">
      <nav aria-label={ui.archives} data-sveltekit-reload>
        {ui.archives}
        <a href="/2025/">2025 ↗</a>
        <a href="/2026/">2026 ↗</a>
      </nav>
      <small>{ui.copyright}</small>
    </footer>
  </div>
  <Theme />
{/if}
