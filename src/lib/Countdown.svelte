<script lang="ts">
  import { onMount } from 'svelte';
  import ui from '../../content/ui.json';
  const target = Date.parse(ui.date + 'T00:00:00-03:00');
  const date = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeZone: 'America/Sao_Paulo',
  }).format(target);

  let seconds = $state<number | null>(null);
  let values = $derived(
    seconds === null
      ? []
      : [
          Math.floor(seconds / 86400),
          Math.floor(seconds / 3600) % 24,
          Math.floor(seconds / 60) % 60,
          seconds % 60,
        ],
  );

  onMount(() => {
    let timer: ReturnType<typeof setTimeout>;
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
  <p class="date"><time datetime={ui.date}>{date}</time> <span>{ui.city}</span></p>
  <div
    class="countdown"
    role="timer"
    aria-label={ui.countdown}
    hidden={seconds === null || seconds <= -86400}
  >
    {#if seconds !== null && seconds > 0}
      {#each ui.units as label, i}
        <span class:wide={values[i] >= 100}><b>{String(values[i]).padStart(2, '0')}</b>{label}</span>
      {/each}
    {:else if seconds !== null}
      {ui.today}
    {/if}
  </div>
</div>
