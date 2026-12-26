<script lang="ts">
  import ui from '../../content/ui.json';
  let { current = '', scripted = true }: { current?: string; scripted?: boolean } = $props();
  let open = $state(false);
  let button = $state<HTMLButtonElement>();
  export function close() {
    open = false;
  }

  function escape(event: KeyboardEvent) {
    if (open && event.key === 'Escape') {
      close();
      button?.focus();
    }
  }
</script>

<svelte:window
  onkeydown={escape}
  onclick={(event) => event.target instanceof Node && !button?.contains(event.target) && close()}
  onresize={() => {
    if (innerWidth > 860) close();
  }}
/>

{#snippet links()}
  {#each ui.navigation as [title, href] (href)}
    <a {href} aria-current={current === href ? 'page' : undefined}>{title}</a>
  {/each}
{/snippet}

<header class="site-header">
  <a class="brand" href="/">
    <img src="/images/logo-rio.webp" alt={ui.logo} width="300" height="134" />
  </a>
  <nav aria-label={ui.menu}>{@render links()}</nav>
  {#if scripted}<button
      type="button"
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
    </button>{/if}
</header>
{#if scripted}<nav id="mobile-menu" class={{ open }} inert={!open} aria-label={ui.menu}>
    {@render links()}
  </nav>{/if}

<style lang="scss">
  .site-header {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 24px;
    height: var(--bar);
    padding-inline: var(--edge);
    background: linear-gradient(#07100bf2, #07100bcc);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid #2ee86a40;
    box-shadow: 0 1px 18px #2ee86a1f;
  }
  .brand img {
    display: block;
    width: 112px;
    height: auto;
  }
  nav {
    display: flex;
    gap: clamp(18px, 2.4vw, 44px);
    margin-left: auto;
  }
  a {
    display: flex;
    align-items: center;
    min-height: 44px;
    font: 700 14px/1.2 var(--mono);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--paper);
  }
  nav a {
    position: relative;
  }
  nav a::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 6px;
    height: 2px;
    background: var(--neon);
    box-shadow: 0 0 10px var(--neon);
    transform: scaleX(0);
    transition: transform 0.25s;
  }
  nav a:hover::after,
  nav a[aria-current='page']::after {
    transform: scaleX(1);
  }
  nav a[aria-current='page'] {
    color: var(--neon);
    text-shadow: 0 0 10px #2ee86a88;
  }
  #mobile-menu-btn {
    display: none;
    margin-left: auto;
    width: 48px;
    height: 48px;
    place-items: center;
    color: var(--neon);
  }
  #mobile-menu {
    display: none;
  }
  @media (max-width: 860px) {
    .site-header nav {
      display: none;
    }
    #mobile-menu-btn {
      display: grid;
    }
    #mobile-menu {
      position: fixed;
      z-index: 19;
      top: var(--bar);
      left: 0;
      right: 0;
      display: grid;
      padding: 8px var(--edge) 20px;
      background: var(--ink);
      border-bottom: 2px solid var(--neon);
      transform: translateY(-110%);
      visibility: hidden;
      transition:
        transform 0.25s,
        visibility 0.25s;
    }
    #mobile-menu.open {
      transform: none;
      visibility: visible;
    }
    #mobile-menu a {
      min-height: 52px;
      border-bottom: 1px solid #ffffff14;
      font-size: 16px;
    }
  }
</style>
