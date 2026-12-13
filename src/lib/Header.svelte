<script>
  const navigation = [
    ['Início', '/'],
    ['Agenda', '/schedule.html'],
    ['Palestrantes', '/speakers.html'],
    ['Contato', '/contato.html'],
  ];
  let open = $state(false);
  let button;
  export function close() {
    open = false;
  }

  function escape(event) {
    if (open && event.key === 'Escape') {
      close();
      button.focus();
    }
  }
</script>

<svelte:window
  onkeydown={escape}
  onclick={(event) => !button.contains(event.target) && close()}
  onresize={() => {
    if (innerWidth > 980) close();
  }}
/>

{#snippet links()}
  {#each navigation as [title, href]}
    <a {href}>{title}</a>
  {/each}
{/snippet}

<header class="rio-header">
  <a href="/"><img src="/images/logo-rio.webp" alt="BSidesRJ Logo" width="300" height="134" /></a>
  <nav>{@render links()}</nav>
  <button
    id="mobile-menu-btn"
    bind:this={button}
    aria-label="Menu"
    aria-controls="mobile-menu"
    aria-expanded={open}
    onclick={() => (open = !open)}
  >
    <svg
      width="26"
      height="26"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      stroke-width="2"
      stroke-linecap="round"
    >
      <path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" />
    </svg>
  </button>
</header>
<nav id="mobile-menu" inert={!open} aria-label="Menu principal">
  {@render links()}
</nav>
