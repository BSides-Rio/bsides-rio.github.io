<script lang="ts">
  import type { Snippet } from 'svelte';
  import {
    WHOLE_ART,
    ART_HEIGHT,
    ART_WIDTH,
    framingProperties,
    layers,
    layerSource,
    layerSourceSet,
    type Rect,
  } from './art.ts';
  import SceneFx from './SceneFx.svelte';

  let {
    from = WHOLE_ART,
    to = from,
    narrowFrom = from,
    narrowTo = to,
    label,
    priority = false,
    sizes = '100vw',
    foreground,
  }: {
    from?: Rect;
    to?: Rect;
    narrowFrom?: Rect;
    narrowTo?: Rect;
    label?: string;
    priority?: boolean;
    sizes?: string;
    foreground?: Snippet;
  } = $props();

  const style = $derived(
    framingProperties('from', from) +
      framingProperties('to', to) +
      framingProperties('narrow-from', narrowFrom) +
      framingProperties('narrow-to', narrowTo),
  );
</script>

<div
  class="scene"
  {style}
  role={label ? (foreground ? 'group' : 'img') : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
>
  <div class="canvas" style:--art-width={ART_WIDTH} style:--art-height={ART_HEIGHT}>
    {#each layers as layer (layer.name)}
      <div class="layer {layer.name}" style:--depth={layer.depth}>
        <picture>
          <source type="image/avif" srcset={layerSourceSet(layer.name, 'avif')} {sizes} />
          <img
            src={layerSource(layer.name, 'webp')}
            srcset={layerSourceSet(layer.name, 'webp')}
            {sizes}
            alt=""
            width={ART_WIDTH}
            height={ART_HEIGHT}
            decoding="async"
            loading={priority ? 'eager' : 'lazy'}
            fetchpriority={priority ? 'high' : 'auto'}
            draggable="false"
          />
        </picture>
        <SceneFx layer={layer.name} />
        {#if layer.name === 'hero'}{@render foreground?.()}{/if}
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
    --frame-x: calc(var(--from-x) + (var(--to-x) - var(--from-x)) * var(--scroll-progress, 0));
    --frame-y: calc(var(--from-y) + (var(--to-y) - var(--from-y)) * var(--scroll-progress, 0));
    --frame-width: calc(
      var(--from-width) + (var(--to-width) - var(--from-width)) * var(--scroll-progress, 0)
    );
    --frame-height: calc(
      var(--from-height) + (var(--to-height) - var(--from-height)) * var(--scroll-progress, 0)
    );
    --scale: max(100cqw / var(--frame-width), 100cqh / var(--frame-height));
    position: absolute;
    left: 0;
    top: 0;
    width: calc(var(--scale) * var(--art-width));
    height: calc(var(--scale) * var(--art-height));
    transform: translate3d(
      clamp(
        100cqw - var(--scale) * var(--art-width),
        50cqw - var(--scale) * (var(--frame-x) + var(--frame-width) / 2),
        0px
      ),
      clamp(
        100cqh - var(--scale) * var(--art-height),
        50cqh - var(--scale) * (var(--frame-y) + var(--frame-height) / 2),
        0px
      ),
      0
    );
    pointer-events: none;
  }
  @container scene (aspect-ratio < 0.66) {
    .canvas {
      --from-x: var(--narrow-from-x);
      --from-y: var(--narrow-from-y);
      --from-width: var(--narrow-from-width);
      --from-height: var(--narrow-from-height);
      --to-x: var(--narrow-to-x);
      --to-y: var(--narrow-to-y);
      --to-width: var(--narrow-to-width);
      --to-height: var(--narrow-to-height);
    }
  }
  .layer {
    position: absolute;
    inset: 0;
    transform: translate3d(
      calc(var(--pointer-x, 0) * var(--depth) * -1.4%),
      calc(
        var(--pointer-y, 0) * var(--depth) * -0.8% + var(--viewport-offset, 0) * (1 - var(--depth)) * 1.3%
      ),
      0
    );
    transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
    will-change: transform;
  }
  .sky {
    scale: 1.09;
  }
  picture {
    display: contents;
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
