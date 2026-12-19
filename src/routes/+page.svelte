<script lang="ts">
  import { onDestroy } from 'svelte';
  import { parallax } from '#lib/parallax.ts';
  import { pauseOffscreen } from '#lib/visibility.ts';
  import { place, spots } from '#lib/art.ts';
  import Scene from '#lib/Scene.svelte';
  import Countdown from '#lib/Countdown.svelte';
  import WallBand from '#lib/WallBand.svelte';
  import Kicker from '#lib/Kicker.svelte';
  import NeonLink from '#lib/NeonLink.svelte';
  import Backers from '#lib/Backers.svelte';
  import Terminal from '#lib/Terminal.svelte';
  import ui from '../../content/ui.json';
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
  let taps = $state(0);
  let secret: HTMLDialogElement, timer: ReturnType<typeof setTimeout>;
  function tap() {
    clearTimeout(timer);
    if (++taps === 3) {
      secret.showModal();
      taps = 0;
    }
    timer = setTimeout(() => (taps = 0), 3000);
  }
  onDestroy(() => clearTimeout(timer));
  const when = new Date(ui.date + 'T12:00:00-03:00').toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  });
</script>

<svelte:head><title>{data.title}</title></svelte:head>

<main>
  <section class="hero" use:parallax={{ sticky: true }}>
    <div class="stage" use:pauseOffscreen>
      <div class="frame">
        <Scene
          priority
          label={data.art}
          from={[0, 0, 1129, 640]}
          to={[0, 960, 1129, 640]}
          narrowFrom={[0, 0, 736, 1600]}
          narrowTo={[393, 0, 736, 1600]}
          sizes="(max-aspect-ratio: 3/4) 160vw, 100vw"
        >
          {#snippet hero()}
            <button
              type="button"
              id="mascot"
              style={place(spots.cat)}
              data-taps={taps}
              data-hint={taps === 1 ? data.firstTap : data.secondTap}
              onclick={tap}
              aria-label={data.secretHint}
              aria-haspopup="dialog"
            ></button>
          {/snippet}
        </Scene>
      </div>
      <div class="title-card">
        <Kicker>{data.tagline}</Kicker>
        <h1>BSides <br /><span>Rio</span> <i>2027</i></h1>
        <p class="slogan">{data.slogan}</p>
        <p class="when"><b>{when}</b>{ui.city}</p>
      </div>
      <p class="credit">
        <span class="label">{data.artist.label}</span>
        <a href={data.artist.url} target="_blank" rel="noopener noreferrer">
          {data.artist.name} <span>{data.artist.handle} ↗</span>
        </a>
      </p>
    </div>
  </section>

  <section class="signal">
    <Countdown />
  </section>

  <WallBand rows={data.wall} />

  <section class="news">
    <div>
      <Kicker>BSides Rio // 2027</Kicker>
      {@html data.html}
      <div class="links">
        {#each data.links ?? [] as link (link.url)}
          <NeonLink href={link.url}>{link.label}</NeonLink>
        {/each}
      </div>
    </div>
  </section>

  <Backers {...data.backers} />

  <dialog id="secret" bind:this={secret} aria-labelledby="secret-title">
    <Terminal status="user ▮ decommissioned">
      <h2 id="secret-title">{data.secretTitle}</h2>
      <p>{data.secretText}</p>
      <code>{'BSIDESRJ{h4ck1n4g3m_g3r4_h4ck1n4g3m}'}</code>
      <form method="dialog"><button class="close">{data.secretClose}</button></form>
    </Terminal>
  </dialog>
</main>

<style lang="scss">
  /* The artwork spans the whole screen; a short scroll moves across the rest of it. */
  .hero {
    position: relative;
    height: 190svh;
  }
  .stage {
    position: sticky;
    top: var(--bar);
    height: calc(100svh - var(--bar));
    overflow: hidden;
    isolation: isolate;
    background: var(--ink);
  }
  .frame {
    position: absolute;
    inset: 0;
  }
  .stage::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background:
      linear-gradient(90deg, #050b08d9, transparent 60%), linear-gradient(0deg, #050b08b3, transparent 18%);
    opacity: calc(1 - var(--p, 0) * 0.8);
  }
  .title-card {
    position: absolute;
    z-index: 2;
    left: var(--edge);
    right: var(--edge);
    top: 50%;
    translate: 0 -50%;
    opacity: clamp(0, 1 - var(--p, 0) * 3.2, 1);
    transform: translateY(calc(var(--p, 0) * -120px));
    pointer-events: none;
  }
  h1 {
    margin: 0;
    font:
      400 clamp(56px, min(10.5vw, 19svh), 190px) / 0.9 Anton,
      Impact,
      sans-serif;
    letter-spacing: -0.02em;
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--paper);
    text-shadow:
      3px 4px 0 var(--ink),
      0 0 30px #000000aa;
  }
  h1 span {
    color: var(--neon);
    text-shadow:
      3px 4px 0 var(--ink),
      0 0 18px #2ee86acc,
      0 0 48px #2ee86a66;
  }
  h1 i {
    font-style: normal;
    color: var(--sign);
    text-shadow:
      3px 4px 0 var(--ink),
      0 0 18px #ffd34daa;
  }
  .slogan {
    width: fit-content;
    margin: 22px 0 0;
    padding: 6px 14px;
    background: var(--caption);
    color: var(--ink);
    border: 3px solid var(--ink);
    box-shadow: 5px 5px 0 var(--ink);
    font:
      clamp(14px, 1.9vw, 30px) / 1.2 Marker,
      cursive;
    text-transform: uppercase;
    white-space: nowrap;
    transform: rotate(-2deg);
  }
  .when {
    margin: 26px 0 0;
    font: 700 clamp(12px, 1vw, 16px) / 1.5 var(--mono);
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--neon);
    text-shadow: 0 2px 0 var(--ink);
  }
  .when b {
    display: block;
    font:
      400 clamp(22px, 2.6vw, 44px) / 1.05 Anton,
      Impact,
      sans-serif;
    letter-spacing: 0.02em;
    color: var(--paper);
    text-shadow: 2px 3px 0 var(--ink);
  }
  .credit {
    position: absolute;
    z-index: 2;
    right: var(--edge);
    bottom: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 0 12px;
    background: #050b08cc;
    font: 700 12px/1.3 var(--mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #b7c9b8;
  }
  .credit a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    color: var(--paper);
  }
  .credit a span {
    color: var(--neon);
  }
  .credit a:hover span,
  .credit a:focus-visible span {
    color: var(--amber);
  }
  @media (max-aspect-ratio: 3 / 4) {
    .stage::after {
      background:
        linear-gradient(#050b08e6, transparent 36%), linear-gradient(0deg, #050b08b3, transparent 16%);
    }
    .title-card {
      top: 18px;
      translate: none;
    }
    h1 {
      font-size: min(12.4vw, 96px);
    }
    h1 br {
      display: none;
    }
    .slogan {
      margin-top: 12px;
      font-size: min(4.3vw, 24px);
    }
    .when {
      display: none;
    }
    .credit {
      right: 50%;
      translate: 50% 0;
      white-space: nowrap;
    }
    .label {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .hero {
      height: auto;
    }
    .stage {
      position: relative;
      top: 0;
    }
  }
  #mascot {
    position: absolute;
    min-width: 44px;
    min-height: 44px;
    border-radius: 40%;
    pointer-events: auto;
    cursor: pointer;
  }
  #mascot:focus-visible {
    outline: 3px solid var(--amber);
    outline-offset: 4px;
  }
  #mascot[data-taps='1']::after,
  #mascot[data-taps='2']::after {
    content: attr(data-hint);
    position: absolute;
    bottom: 100%;
    left: 50%;
    translate: -50% -8px;
    padding: 6px 12px;
    white-space: nowrap;
    background: var(--paper);
    color: var(--ink);
    border: 3px solid var(--ink);
    border-radius: 18px;
    font:
      16px/1.2 Marker,
      cursive;
  }
  .signal {
    padding: clamp(48px, 8vw, 120px) var(--edge) clamp(24px, 4vw, 56px);
  }
  .news {
    padding: clamp(40px, 6vw, 96px) var(--edge) clamp(64px, 9vw, 140px);
    max-width: 900px;
    margin-inline: auto;
    text-align: center;
  }
  .news :global(p) {
    margin-inline: auto;
  }
  .news .links {
    justify-content: center;
  }
  .news :global(h2) {
    margin: 0 0 18px;
    font:
      400 clamp(44px, 6vw, 92px) / 0.95 Anton,
      Impact,
      sans-serif;
    text-transform: uppercase;
    color: var(--paper);
    text-shadow: 3px 4px 0 var(--ink);
  }
  .news :global(p) {
    max-width: 52ch;
    font-size: clamp(17px, 1.3vw, 20px);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 28px;
  }
  dialog {
    width: min(560px, calc(100vw - 32px));
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
  }
  dialog::backdrop {
    background: #020604d9;
    backdrop-filter: blur(4px);
  }
  dialog h2 {
    margin: 0 0 8px;
    font:
      400 clamp(30px, 4vw, 44px) / 1 Anton,
      Impact,
      sans-serif;
    text-transform: uppercase;
    color: var(--paper);
  }
  dialog code {
    display: block;
    margin: 16px 0;
    padding: 10px 12px;
    background: #1a0604;
    border: 1px dashed var(--led);
    overflow-wrap: anywhere;
  }
  .close {
    min-height: 44px;
    padding: 8px 16px;
    border: 2px solid var(--led);
    font: 700 14px/1 var(--mono);
    color: var(--led);
    text-transform: uppercase;
  }
  .close:hover,
  .close:focus-visible {
    background: var(--led);
    color: var(--ink);
  }
  @media (prefers-reduced-motion: no-preference) {
    .title-card :global(.kicker),
    .slogan {
      animation: rise 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    .slogan {
      animation-delay: 0.15s;
    }
  }
  @keyframes rise {
    from {
      opacity: 0;
      translate: 0 18px;
    }
  }
</style>
