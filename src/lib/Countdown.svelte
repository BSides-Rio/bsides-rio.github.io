<script>
  import { onMount } from 'svelte';
  const target = Date.parse('2027-03-20T00:00:00-03:00');
  const labels = ['Dias', 'Horas', 'Minutos', 'Segundos'];
  let seconds = $state(null);
  let values = $derived([
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]);

  onMount(() => {
    let timer;
    function refresh() {
      seconds = Math.ceil((target - Date.now()) / 1000);
      if (seconds > 0) timer = setTimeout(refresh, 1000 - (Date.now() % 1000));
      else if (seconds > -86400) timer = setTimeout(refresh, target + 86400000 - Date.now());
    }
    refresh();
    return () => clearTimeout(timer);
  });
</script>

<div class="dial">
  <p class="date"><time datetime="2027-03-20">20 de março de 2027</time> <span>Rio de Janeiro</span></p>
  <div
    class="countdown"
    role="timer"
    aria-label="Tempo até o dia da BSides Rio"
    hidden={seconds === null || seconds <= -86400}
  >
    {#if seconds > 0}
      {#each labels as label, i}
        <span class:wide={values[i] >= 100}><b>{String(values[i]).padStart(2, '0')}</b>{label}</span>
      {/each}
    {:else if seconds !== null}
      É hoje!
    {/if}
  </div>
</div>
