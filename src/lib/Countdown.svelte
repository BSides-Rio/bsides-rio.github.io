<script lang="ts">
  import { onMount } from 'svelte';
  import ui from '../../content/ui.json';
  import LedPanel from './LedPanel.svelte';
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

<LedPanel plate={ui.city}>
  <p class="date"><time datetime={ui.date}>{date}</time></p>
  <div
    class="countdown"
    role="timer"
    aria-label={ui.countdown}
    hidden={seconds === null || seconds <= -86400}
  >
    {#if seconds !== null && seconds > 0}
      {#each ui.units as label, i (label)}
        <span class:wide={values[i] >= 100}><b>{String(values[i]).padStart(2, '0')}</b>{label}</span>
      {/each}
    {:else if seconds !== null}
      <strong class="today">{ui.today}</strong>
    {/if}
  </div>
</LedPanel>

<style lang="scss">
  .date {
    margin: 0 0 clamp(10px, 1.5vw, 20px);
    text-align: center;
    font: 700 clamp(13px, 1.3vw, 18px) / 1.4 var(--mono);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #f1d9b5;
  }
  .countdown:not([hidden]) {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: clamp(6px, 1.5vw, 20px);
    text-align: center;
  }
  span {
    display: grid;
    gap: 6px;
    font: 700 clamp(12px, 1vw, 14px) / 1.3 var(--mono);
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #c9a98a;
  }
  b {
    font:
      800 min(clamp(40px, 9vw, 128px), 10vw) / 1 Orbitron,
      monospace;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.04em;
    color: var(--led);
    text-shadow:
      0 0 6px #ffe9b8,
      0 0 22px #ff9d3c99;
  }
  .wide b {
    font-size: min(clamp(30px, 6.8vw, 96px), 7.6vw);
    line-height: 1.32;
  }
  @media (max-width: 480px) {
    span {
      font-size: min(12px, 3.1vw);
      letter-spacing: 0.06em;
    }
  }
  span + span {
    border-left: 2px dashed #ffffff1a;
  }
  .today {
    grid-column: 1 / -1;
    font:
      800 clamp(40px, 9vw, 128px) / 1.1 Orbitron,
      monospace;
    color: var(--led);
    text-shadow: 0 0 22px #ff9d3c99;
  }
</style>
