<script lang="ts">
  import { onDestroy } from 'svelte';
  import { pauseOffscreen } from '#lib/visibility.ts';
  import Countdown from '#lib/Countdown.svelte';
  import Rio from '#lib/Rio.svelte';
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
</script>

<svelte:head><title>{data.title}</title></svelte:head>

<main>
  <section class="hero">
    <div class="poster" use:pauseOffscreen>
      <Rio />
      <div class="title">
        <p class="label">{data.tagline}</p>
        <h1>BSides <span>Rio</span> <i>2027</i></h1>
        <p class="slogan">{data.slogan}</p>
      </div>
    </div>
    <Countdown />
  </section>
  <section class="news">
    <button
      type="button"
      id="mascot"
      use:pauseOffscreen
      data-taps={taps}
      data-hint={taps === 1 ? data.firstTap : data.secondTap}
      onclick={tap}
      aria-label={data.secretHint}
      aria-haspopup="dialog"
    >
      <picture>
        <source type="image/avif" media="(max-width: 540px)" srcset="/images/pigeon-mobile.avif" />
        <source
          type="image/avif"
          srcset="/images/pigeon-mobile.avif 512w, /images/pigeon.avif 760w"
          sizes="(max-width: 700px) 58vw, (min-width: 1500px) 480px, 32vw"
        />
        <source media="(max-width: 540px)" srcset="/images/pigeon-mobile.webp" />
        <img
          src="/images/pigeon.webp"
          srcset="/images/pigeon-mobile.webp 512w, /images/pigeon.webp 760w"
          sizes="(max-width: 740px) 58vw, (min-width: 1500px) 480px, 32vw"
          alt={data.mascot}
          width="760"
          height="760"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <svg class="activity" viewBox="0 0 1254 1254" aria-hidden="true" focusable="false">
        <g transform="translate(784 189) rotate(25)">
          <path class="eyelid" d="M-3 -3H68Q61 31 26 28Q5 25 -3 -3Z" fill="#161116" />
        </g>
        <g class="lens" fill="#fff5cc">
          <circle cx="928" cy="214" r="12" />
          <path d="M835 214l93 -4 93 4 -93 4Z" />
        </g>
        <g transform="rotate(-0.6 608 1035)">
          <rect x="480" y="999" width="253" height="69" rx="4" fill="#0b0e00" />
          {#each [2, 5, 4, 5, 7, 8, 5, 2, 4, 5, 8, 4] as level, i}
            <path
              class="bar"
              style:animation-delay={-i * 0.19 + 's'}
              d={'M' + (492 + i * 21) + ' 1065v-' + level * 8}
            />
          {/each}
        </g>
      </svg>
    </button>
    <dialog id="secret" bind:this={secret} aria-labelledby="secret-title">
      <p class="label">BSides Rio // 0x07EB</p>
      <h2 id="secret-title">{data.secretTitle}</h2>
      <p>{data.secretText}</p>
      <code>{'BSIDESRJ{h4ck1n4g3m_g3r4_h4ck1n4g3m}'}</code>
      <form method="dialog"><button class="follow">{data.secretClose}</button></form>
    </dialog>
    <div>
      <p class="label">BSides Rio // 2027</p>
      {@html data.html}
      {#each data.links ?? [] as link}
        <a class="follow" href={link.url}>{link.label}</a>
      {/each}
    </div>
  </section>
</main>

<style lang="scss">
  .activity {
    display: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .activity {
      display: block;
    }
    .eyelid {
      transform-box: fill-box;
      transform-origin: top;
      animation: blink-eye 6.5s ease-in-out infinite;
    }
    .lens {
      filter: drop-shadow(0 0 12px red);
      animation: flash 4.8s ease-in-out infinite;
    }
    .bar {
      stroke: #def200;
      stroke-width: 15;
      stroke-dasharray: 6 2;
      transform-box: fill-box;
      transform-origin: bottom;
      animation: signal 1.7s steps(4) infinite alternate;
    }
    @keyframes signal {
      0%,
      65% {
        transform: scaleY(0.35);
      }
      30%,
      100% {
        transform: scaleY(1);
      }
      48% {
        transform: scaleY(0.7);
      }
    }
    @keyframes flash {
      0%,
      22%,
      36%,
      100% {
        opacity: 0;
      }
      28% {
        opacity: 0.96;
      }
    }
    @keyframes blink-eye {
      0%,
      18%,
      23%,
      82%,
      86%,
      100% {
        transform: scaleY(0);
      }
      19.5%,
      20.5%,
      83.5%,
      84% {
        transform: scaleY(1);
      }
    }
  }
</style>
