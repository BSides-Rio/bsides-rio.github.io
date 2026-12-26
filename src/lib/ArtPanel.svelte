<script lang="ts">
  import { fromAction } from 'svelte/attachments';
  import { parallax } from './parallax.ts';
  import { pauseOffscreen } from './visibility.ts';
  import Scene from './Scene.svelte';
  import type { Rect } from './art.ts';
  let {
    focus,
    ratio = '4 / 5',
    tilt = 0,
    label,
  }: { focus: Rect; ratio?: string; tilt?: number; label?: string } = $props();
</script>

<figure
  class="art-panel"
  style:aspect-ratio={ratio}
  style:--tilt="{tilt}deg"
  {@attach fromAction(parallax)}
  {@attach fromAction(pauseOffscreen)}
>
  <Scene from={focus} {label} />
</figure>

<style lang="scss">
  .art-panel {
    position: relative;
    margin: 0;
    overflow: hidden;
    border: 4px solid var(--ink);
    box-shadow:
      10px 10px 0 var(--ink),
      0 0 0 1px #ffffff14 inset;
    transform: rotate(var(--tilt));
    background: var(--night);
  }
</style>
