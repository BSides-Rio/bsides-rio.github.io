<script>
  import { onDestroy } from 'svelte';
  import Countdown from '#lib/Countdown.svelte';
  import Rio from '#lib/Rio.svelte';
  let taps = $state(0);
  let secret, timer;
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

<svelte:head><title>BSides Rio de Janeiro 2027 | BSidesRJ</title></svelte:head>

<main>
  <section class="hero">
    <div class="poster">
      <Rio />
      <div class="title">
        <p class="label">Conferência de segurança da informação</p>
        <h1>BSides <span>Rio</span> <i>2027</i></h1>
        <p class="slogan">Hackinagem gera hackinagem</p>
      </div>
    </div>
    <Countdown />
  </section>
  <section class="news">
    <button
      type="button"
      id="mascot"
      data-taps={taps}
      onclick={tap}
      aria-label="Gato hacker. Ative três vezes para descobrir o segredo."
      aria-haspopup="dialog"
    >
      <picture>
        <source
          type="image/avif"
          media="(min-resolution: 2dppx) and (min-width: 430px)"
          srcset="/images/gato.avif"
        />
        <img
          src="/images/gato.webp"
          alt="Gato preto de olhos verdes no teclado de um computador"
          width="580"
          height="580"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <svg class="activity" viewBox="0 0 580 580" aria-hidden="true" focusable="false">
        <g transform="translate(281 226) rotate(31)">
          <path class="eyelid" d="M-2 -1Q21 -4 46 -1C44 21 13 30 -2 -1Z" />
        </g>
        <g transform="translate(349 260) rotate(-43)">
          <path class="eyelid" d="M-1 0Q13 -3 32 -2Q15 19 -1 0Z" />
        </g>
        <g class="keys">
          <path d="M179 427l10 -4h20l-10 4Z" />
          <path d="M308 408l10 -4h12l-10 4Z" />
          <path d="M251 429l9 -4h17l-9 4Z" />
          <path d="M334 401l10 -4h11l-10 4Z" />
        </g>
        <path class="collar" d="M150 254l18 19" />
      </svg>
    </button>
    <dialog id="secret" bind:this={secret} aria-labelledby="secret-title">
      <p class="label">BSides Rio // 0x07EB</p>
      <h2 id="secret-title">Acesso miautorizado</h2>
      <pre aria-hidden="true"> /\_/\
( o.o )
 &gt; ^ &lt;</pre>
      <p>Você achou a flag do gato!</p>
      <code>{'BSIDESRJ{h4ck1n4g3m_g3r4_h4ck1n4g3m}'}</code>
      <form method="dialog"><button class="follow">Voltar ao Rio ↵</button></form>
    </dialog>
    <div>
      <p class="label">BSides Rio // 2027</p>
      <h2>Fique por dentro</h2>
      <p>
        Onde vai ser? Quando abrem as inscrições? Acompanhe o anúncio do local, a chamada de trabalhos e a
        programação no Instagram da BSides Rio.
      </p>
      <a class="follow" href="https://www.instagram.com/bsidesrj/">Seguir @bsidesrj ↗</a>
    </div>
  </section>
</main>

<style>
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
      fill: #100c10;
      transform-box: fill-box;
      transform-origin: top;
      animation: close-eyes 6.5s ease-in-out infinite;
    }
    .keys path {
      fill: #ffffdc;
      filter: drop-shadow(0 0 5px #dcff00);
      animation: keystroke 2.3s ease-out infinite;
    }
    .keys path:nth-child(2) {
      animation-delay: -0.85s;
    }
    .keys path:nth-child(3) {
      animation-delay: -1.54s;
    }
    .keys path:nth-child(4) {
      animation-delay: -0.29s;
    }
    .collar {
      stroke: #fff2dc;
      stroke-width: 4;
      stroke-dasharray: 3 2;
      filter: drop-shadow(0 0 6px red);
      animation: pulse 2.8s ease-in-out infinite;
    }
  }
  @keyframes close-eyes {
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
  @keyframes keystroke {
    0%,
    15%,
    24%,
    40%,
    100% {
      opacity: 0;
    }
    3%,
    27% {
      opacity: 0.95;
    }
  }
  @keyframes pulse {
    0%,
    50%,
    72%,
    100% {
      opacity: 0.05;
    }
    60%,
    84% {
      opacity: 1;
    }
  }
</style>
