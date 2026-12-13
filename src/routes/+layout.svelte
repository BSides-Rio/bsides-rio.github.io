<script>
  import { page } from '$app/state';
  import { afterNavigate, onNavigate } from '$app/navigation';
  import Header from '$lib/Header.svelte';
  import Theme from '$lib/Theme.svelte';

  let { children } = $props();
  let header;
  afterNavigate(() => header.close());
  onNavigate((navigation) => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });
</script>

<div class="content" class:home={page.url.pathname === '/'}>
  <Header bind:this={header} />
  <div class="flex-grow">
    {@render children()}
  </div>
  <footer class="rio-footer">
    <nav id="edicoes-anteriores" aria-label="Edições anteriores" data-sveltekit-reload>
      Edições anteriores
      <a href="/2025/">2025 ↗</a>
      <a href="/2026/">2026 ↗</a>
    </nav>
    <small>© 2025 - 2027 | BSides Rio de Janeiro - Todos os direitos reservados.</small>
  </footer>
</div>
<Theme />
