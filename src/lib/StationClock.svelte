<script lang="ts">
  import { onMount } from 'svelte';

  let time = $state<Date | null>(null);
  const seconds = $derived(time?.getSeconds() ?? 0);
  const minutes = $derived((time?.getMinutes() ?? 0) + seconds / 60);
  const hours = $derived(((time?.getHours() ?? 0) % 12) + minutes / 60);

  onMount(() => {
    let timer: ReturnType<typeof setTimeout>;
    function sync() {
      clearTimeout(timer);
      time = new Date();
      timer = setTimeout(sync, 1000 - time.getMilliseconds());
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  });
</script>

{#if time}
  <svg viewBox="0 0 623 623" role="img" aria-label={time.toLocaleTimeString()} class="station-clock">
    <defs>
      <radialGradient id="dial-paper">
        <stop stop-color="var(--paper)" />
        <stop offset=".85" stop-color="var(--rim)" />
        <stop offset="1" stop-color="#e8af56" />
      </radialGradient>
      <pattern
        id="dial-ink"
        width="4"
        height="4"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(30)"
      >
        <circle cx="2" cy="2" r=".6" fill="#5a2700" opacity=".25" />
      </pattern>
    </defs>
    <g transform="translate(313 278) scale(1 .93)">
      <circle r="110" fill="url(#dial-paper)" stroke="#221709" stroke-width="2" />
      <circle r="109" fill="url(#dial-ink)" />
      {#each Array(60) as _, i}
        <path
          transform="rotate({i * 6})"
          stroke="#120f09"
          stroke-width={i % 5 ? 1 : 8}
          d={i % 5 ? 'M0 -105v5' : 'M0 -107v25'}
        />
      {/each}
      <g stroke="#0c0b0b" stroke-width="2" fill="#13404a">
        <path class="hours" transform="rotate({hours * 30})" d="M-3 9V-48L-6 -53L0 -73L6 -53L3 -48V9Z" />
        <path class="minutes" transform="rotate({minutes * 6})" d="M-2 13V-84L0 -101L2 -84V13Z" />
      </g>
      <path
        class="seconds"
        transform="rotate({seconds * 6})"
        d="M0 17V-100"
        stroke="#e11f09"
        stroke-width="2"
      />
      <circle r="7" fill="#e11f09" stroke="#140d06" stroke-width="3" />
      <circle r="2" fill="#fff8cf" />
    </g>
  </svg>
{/if}

<style lang="scss">
  .station-clock {
    --paper: #fffec1;
    --rim: #fff18a;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  :global([data-sky='day']) .station-clock {
    --paper: #fff0ca;
    --rim: #ffe0a4;
  }
  @media (prefers-reduced-motion: reduce) {
    .seconds {
      display: none;
    }
  }
</style>
