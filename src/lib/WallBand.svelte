<script lang="ts">
  import { fromAction } from 'svelte/attachments';
  import { pauseOffscreen } from './visibility.ts';
  let { rows }: { rows: string[] } = $props();
</script>

<div class="wall" aria-hidden="true" {@attach fromAction(pauseOffscreen)}>
  {#each rows as row, i (row)}
    <div class={['row', { reverse: i % 2 === 1 }]}>
      <div class="track">
        {#each [0, 1] as copy (copy)}<span>{row.split(' ').join(' → ')} → </span>{/each}
      </div>
    </div>
  {/each}
</div>

<style lang="scss">
  .wall {
    overflow: hidden;
    padding: 18px 0;
    background:
      linear-gradient(180deg, transparent 0 46%, #ffffff10 46% 54%, transparent 54%) 0 0 / 100% 64px,
      var(--wall);
    border-block: 4px solid var(--ink);
    transform: rotate(-1.2deg);
    margin: 4vw -2vw;
  }
  .row {
    display: flex;
    padding: 4px 0;
    border-bottom: 3px solid #9fc4ff33;
  }
  .track {
    display: flex;
    flex: none;
    white-space: nowrap;
  }
  span {
    padding-right: 0.4em;
    font: clamp(26px, 4vw, 54px) / 1.15 var(--hand);
    text-transform: uppercase;
    color: var(--wall-ink);
    letter-spacing: 0.02em;
  }
  @media (prefers-reduced-motion: no-preference) {
    .track {
      animation: march 48s linear infinite;
    }
    .reverse .track {
      animation-direction: reverse;
      animation-duration: 56s;
    }
  }
  @keyframes march {
    to {
      transform: translateX(-50%);
    }
  }
</style>
