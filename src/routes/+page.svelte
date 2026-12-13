<script>
  import { onDestroy } from 'svelte';
  import Countdown from '$lib/Countdown.svelte';
  import Rio from '$lib/Rio.svelte';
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
