<script lang="ts">
  import type { Snippet } from 'svelte';
  import { FULL, H, W, frame, layers, type Rect } from './art.ts';
  import SceneFx from './SceneFx.svelte';

  let {
    from = FULL,
    to = from,
    narrowFrom = from,
    narrowTo = to,
    label,
    priority = false,
    sizes = '100vw',
    hero,
  }: {
    /** Framing at the start of the scroll, or the only framing. */
    from?: Rect;
    /** Framing at the end of a sticky scroll (--p = 1). */
    to?: Rect;
    /** Framings used when the scene is narrower than the artwork itself (phones in portrait). */
    narrowFrom?: Rect;
    narrowTo?: Rect;
    /** Accessible description; without it the scene is decorative. */
    label?: string;
    priority?: boolean;
    sizes?: string;
    /** Content placed on the front layer, in artwork coordinates. */
    hero?: Snippet;
  } = $props();

  const style = $derived(
    frame('a', from) + frame('b', to) + frame('na', narrowFrom) + frame('nb', narrowTo),
  );
  const source = (name: string, suffix = '') => `/images/hekate/${name}${suffix}.webp`;
</script>

<div
  class="scene"
  {style}
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
>
  <div class="canvas" style:--art-w={W} style:--art-h={H}>
    {#each layers as layer (layer.name)}
      <div class="layer {layer.name}" style:--d={layer.depth}>
        <img
          src={source(layer.name)}
          srcset="{source(layer.name, '-640')} 640w, {source(layer.name)} 1129w"
          {sizes}
          alt=""
          width={W}
          height={H}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          fetchpriority={priority ? 'high' : 'auto'}
          draggable="false"
        />
        <SceneFx layer={layer.name} />
        {#if layer.name === 'hero'}{@render hero?.()}{/if}
      </div>
    {/each}
  </div>
</div>

<style lang="scss">
  .scene {
    container: scene / size;
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: var(--night);
  }
  .canvas {
    --fx: calc(var(--ax) + (var(--bx) - var(--ax)) * var(--p, 0));
    --fy: calc(var(--ay) + (var(--by) - var(--ay)) * var(--p, 0));
    --fw: calc(var(--aw) + (var(--bw) - var(--aw)) * var(--p, 0));
    --fh: calc(var(--ah) + (var(--bh) - var(--ah)) * var(--p, 0));
    --s: max(100cqw / var(--fw), 100cqh / var(--fh));
    position: absolute;
    left: 0;
    top: 0;
    width: calc(var(--s) * var(--art-w));
    height: calc(var(--s) * var(--art-h));
    transform: translate3d(
      clamp(100cqw - var(--s) * var(--art-w), 50cqw - var(--s) * (var(--fx) + var(--fw) / 2), 0px),
      clamp(100cqh - var(--s) * var(--art-h), 50cqh - var(--s) * (var(--fy) + var(--fh) / 2), 0px),
      0
    );
    pointer-events: none;
  }
  @container scene (aspect-ratio < 0.66) {
    .canvas {
      --ax: var(--nax);
      --ay: var(--nay);
      --aw: var(--naw);
      --ah: var(--nah);
      --bx: var(--nbx);
      --by: var(--nby);
      --bw: var(--nbw);
      --bh: var(--nbh);
    }
  }
  .layer {
    position: absolute;
    inset: 0;
    transform: translate3d(
      calc(var(--mx, 0) * var(--d) * -1.4%),
      calc(var(--my, 0) * var(--d) * -0.8% + var(--v, 0) * (1 - var(--d)) * 1.3%),
      0
    );
    transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
    will-change: transform;
  }
  .sky {
    scale: 1.09;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    user-select: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .layer {
      transform: none;
      transition: none;
    }
  }
</style>
