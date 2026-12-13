<script>
  import Breeze from './Breeze.svelte';
  import Illustration from './Illustration.svelte';
  let { title, art, children } = $props();
</script>

<svelte:head><title>{title} | BSidesRJ</title></svelte:head>
<main class="section-cover">
  <div
    class="section-art art-{art}"
    aria-hidden="true"
    style:--day={"url('/images/2027/" + art + "-dia.webp?v=2')"}
    style:--night={"url('/images/2027/" + art + "-noite.webp?v=2')"}
  >
    <Illustration {art} />
    {#if art !== 'palestrantes'}<Breeze />{/if}
  </div>
  <div class="section-copy">
    <p class="label">BSides Rio // 20.03.2027</p>
    <h1>{title}</h1>
    {@render children()}
  </div>
</main>
