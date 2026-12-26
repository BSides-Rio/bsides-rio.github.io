<script lang="ts">
  import { trusted } from '#lib/trusted.ts';
  import { fromAction } from 'svelte/attachments';
  import { parallax } from '#lib/parallax.ts';
  import { pauseOffscreen } from '#lib/visibility.ts';
  import { eventDateInWords } from '#lib/event.ts';
  import Scene from '#lib/Scene.svelte';
  import SecretCat from '#lib/SecretCat.svelte';
  import Countdown from '#lib/Countdown.svelte';
  import WallBand from '#lib/WallBand.svelte';
  import Kicker from '#lib/Kicker.svelte';
  import NeonLink from '#lib/NeonLink.svelte';
  import Backers from '#lib/Backers.svelte';
  import ui from '../../content/ui.json';
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>{data.title}</title>
  <link
    rel="preload"
    href="/fonts/permanent-marker-latin-400-normal.woff2"
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
</svelte:head>

<main>
  <section class="hero" {@attach fromAction(parallax, () => ({ sticky: true }))}>
    <div class="stage" {@attach fromAction(pauseOffscreen)}>
      <div class="frame">
        <Scene
          priority
          label={data.art}
          narrowFrom={[0, 0, 736, 1600]}
          narrowTo={[393, 0, 736, 1600]}
          sizes="(max-aspect-ratio: 3/4) 160vw, 70svh"
        >
          {#snippet foreground()}
            <SecretCat
              catLabel={data.secretHint}
              firstTap={data.firstTap}
              secondTap={data.secondTap}
              title={data.secretTitle}
              text={data.secretText}
              closeLabel={data.secretClose}
            />
          {/snippet}
        </Scene>
      </div>
      <div class="title-card">
        <Kicker>{data.tagline}</Kicker>
        <h1>BSides <br /><span>Rio</span> <br /><i>2027</i></h1>
      </div>
      <div class="aside">
        <p class="slogan">{data.slogan}</p>
        <p class="when"><b>{eventDateInWords}</b>{ui.city}</p>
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
      {@html trusted(data.html)}
      <div class="links">
        {#each data.links ?? [] as link (link.url)}
          <NeonLink href={link.url}>{link.label}</NeonLink>
        {/each}
      </div>
    </div>
  </section>

  <Backers {...data.backers} />
</main>

<style lang="scss">
  .stage {
    --art-width: calc((100svh - var(--bar)) * 0.7056);
    --side-column: calc((100vw - var(--art-width)) / 2 - var(--edge) - 36px);
    position: relative;
    height: calc(100svh - var(--bar));
    overflow: hidden;
    isolation: isolate;
    background: var(--ink);
  }
  .stage::before {
    content: '';
    position: absolute;
    inset: -60px;
    z-index: -1;
    background: url('/images/hekate/backdrop.webp') center / cover;
    filter: blur(28px) brightness(0.5) saturate(1.15);
  }
  .frame {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: var(--art-width);
    translate: -50% 0;
    box-shadow: 0 0 80px 20px #050b08cc;
  }
  .title-card,
  .aside {
    position: absolute;
    z-index: 2;
    top: 50%;
    width: var(--side-column);
    translate: 0 -50%;
    pointer-events: none;
  }
  .title-card {
    left: var(--edge);
    text-align: right;
  }
  .aside {
    right: var(--edge);
  }
  h1 {
    margin: 0;
    font: 400 clamp(44px, calc(var(--side-column) / 2.75), 168px) / 0.9 var(--display);
    letter-spacing: -0.02em;
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--paper);
    text-shadow:
      3px 4px 0 var(--ink),
      0 0 30px #000a;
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
    max-width: 100%;
    margin: 0;
    padding: 8px 16px;
    background: var(--caption);
    color: var(--ink);
    border: 3px solid var(--ink);
    box-shadow: 5px 5px 0 var(--ink);
    font: clamp(16px, calc(var(--side-column) / 11), 34px) / 1.15 var(--hand);
    text-transform: uppercase;
    transform: rotate(-2deg);
  }
  .when {
    margin: 28px 0 0;
    font: 700 clamp(12px, calc(var(--side-column) / 24), 16px) / 1.5 var(--mono);
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--neon);
    text-shadow: 0 2px 0 var(--ink);
  }
  .when b {
    display: block;
    font: 400 clamp(22px, calc(var(--side-column) / 9), 44px) / 1.05 var(--display);
    letter-spacing: 0.02em;
    color: var(--paper);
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
  @media (max-aspect-ratio: 5 / 4) {
    .stage::before {
      content: none;
    }
    .frame {
      inset: 0;
      width: auto;
      translate: none;
      box-shadow: none;
    }
    .stage::after {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background:
        linear-gradient(#050b08e6, transparent 36%), linear-gradient(0deg, #050b08b3, transparent 16%);
      opacity: calc(1 - var(--scroll-progress, 0) * 0.75);
    }
    .title-card,
    .aside {
      left: var(--edge);
      right: var(--edge);
      width: auto;
      translate: none;
      text-align: left;
      opacity: clamp(0, 1 - var(--scroll-progress, 0) * 3.2, 1);
      transform: translateY(calc(var(--scroll-progress, 0) * -120px));
    }
    .title-card {
      top: 18px;
    }
    .aside {
      top: calc(18px + 2.9em + min(12.4vw, 96px) + 14px);
    }
    h1 {
      font-size: min(12.4vw, 96px);
    }
    h1 br {
      display: none;
    }
    .slogan {
      padding: 6px 14px;
      font-size: min(4.3vw, 24px);
      white-space: nowrap;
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
  @media (max-aspect-ratio: 2 / 3) {
    .hero {
      position: relative;
      height: 190svh;
    }
    .stage {
      position: sticky;
      top: var(--bar);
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
  .signal {
    padding: clamp(48px, 8vw, 120px) var(--edge) clamp(24px, 4vw, 56px);
  }
  .news {
    padding: clamp(40px, 6vw, 96px) var(--edge) clamp(64px, 9vw, 140px);
    max-width: 900px;
    margin-inline: auto;
    text-align: center;
  }
  .news .links {
    justify-content: center;
  }
  .news :global(h2) {
    margin: 0 0 18px;
    font: 400 clamp(44px, 6vw, 92px) / 0.95 var(--display);
    text-transform: uppercase;
    color: var(--paper);
    text-shadow: 3px 4px 0 var(--ink);
  }
  .news :global(p) {
    max-width: 52ch;
    margin-inline: auto;
    font-size: clamp(17px, 1.3vw, 20px);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 28px;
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
