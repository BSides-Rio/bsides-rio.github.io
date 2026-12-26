<script lang="ts">
  import { effects, place, type Layer } from './art.ts';
  let { layer }: { layer: Layer } = $props();
</script>

{#each effects.filter((effect) => effect.layer === layer) as effect (effect.rect.join())}
  <span class="fx {effect.kind}" style={place(effect.rect)}></span>
{/each}

<style lang="scss">
  .fx {
    position: absolute;
    pointer-events: none;
    mix-blend-mode: screen;
  }
  .fx::before,
  .fx::after {
    content: '';
    position: absolute;
  }
  .neon {
    background: radial-gradient(closest-side, #ffe27a99, #ffd34d33 60%, transparent);
    scale: 2.2 1.1;
  }
  .awning {
    background: radial-gradient(closest-side, #3dff7a66, transparent);
    scale: 1.4 1;
  }
  .digits {
    background: radial-gradient(closest-side, #ffe9b8aa, transparent);
    scale: 1.8;
  }
  .tv {
    background: radial-gradient(closest-side, #ff9d3c88, transparent);
    scale: 1.3;
  }
  .beam {
    clip-path: polygon(43.75% 0, 85% 0, 98% 100%, 0 100%);
    background: linear-gradient(#fff0b04d, #ffe08a1f 55%, transparent);
  }
  .beam::after {
    inset: 0 0 -33.333%;
    background:
      radial-gradient(circle at 20% 30%, #fff7d0 0 0.35%, transparent 0.6%),
      radial-gradient(circle at 70% 60%, #fff7d0 0 0.3%, transparent 0.55%),
      radial-gradient(circle at 45% 80%, #fff7d0 0 0.25%, transparent 0.5%);
    background-size: 100% 25%;
    opacity: 0.8;
  }
  .bulb {
    background: radial-gradient(closest-side, #fffbe0, #ffe58f88 45%, transparent);
    scale: 1.6 2.2;
  }
  .holo {
    clip-path: polygon(2% 2%, 98% 6%, 100% 98%, 0 100%);
    background: repeating-linear-gradient(#7dfff21f 0 1.2%, transparent 1.2% 3.4%);
  }
  .holo::after {
    inset: 0 0 50%;
    background: linear-gradient(transparent, #9ffff655, transparent);
    transform: translateY(-100%);
  }
  .monitor {
    background:
      repeating-linear-gradient(#ff6a2a14 0 3%, transparent 3% 7%),
      radial-gradient(closest-side, #ff7a3a55, transparent);
  }
  .eye {
    background: radial-gradient(closest-side, #fff36dcc, #ffd60044 70%, transparent);
    scale: 1.8 2.2;
  }
  .eye::after {
    inset: 22% 27%;
    border-radius: 50%;
    background: #23252c;
    transform: scaleY(0);
    transform-origin: top;
    mix-blend-mode: normal;
  }
  .collar {
    background: radial-gradient(closest-side, #ff6bdccc, transparent);
    scale: 1.7;
  }
  .ember {
    background: radial-gradient(closest-side, #fff2b0, #ff7b1fcc 45%, transparent);
    scale: 1.6;
  }
  .ember::before,
  .ember::after {
    left: -60%;
    bottom: 40%;
    width: 220%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(closest-side, #e8f2e855, transparent);
    opacity: 0;
    mix-blend-mode: screen;
  }
  .led {
    background: radial-gradient(closest-side, #ffb43acc, transparent);
    scale: 2.6 1.3;
  }
  .fireflies::before,
  .fireflies::after {
    inset: 0;
    background:
      radial-gradient(circle at 12% 30%, #ffe27a 0 0.6%, transparent 1%),
      radial-gradient(circle at 34% 58%, #ffe27a 0 0.5%, transparent 0.9%),
      radial-gradient(circle at 61% 22%, #ffe27a 0 0.6%, transparent 1%),
      radial-gradient(circle at 84% 47%, #ffe27a 0 0.5%, transparent 0.9%);
  }
  .fireflies::after {
    rotate: 180deg;
  }

  @media (prefers-reduced-motion: no-preference) {
    .neon {
      animation: flicker 7s steps(1) infinite;
    }
    .awning,
    .digits,
    .led {
      animation: hum 3.4s steps(12) infinite alternate;
    }
    .digits {
      animation-duration: 2.2s;
    }
    .tv {
      animation: tv 2.6s steps(1) infinite;
    }
    .late {
      animation-delay: -1.3s;
      animation-duration: 3.1s;
    }
    .beam {
      animation: hum 5s steps(16) infinite alternate;
    }
    .beam::after {
      animation: dust 8s steps(80) infinite;
    }
    .bulb {
      animation: hum 2.8s steps(12) infinite alternate;
    }
    .holo {
      animation: flicker 9s steps(1) -3s infinite;
    }
    .holo::after {
      animation: sweep 3.2s steps(32) infinite;
    }
    .monitor {
      animation: hum 1.6s steps(8) infinite alternate;
    }
    .eye::after {
      animation: blink 6.5s ease-in-out infinite;
    }
    .collar {
      animation: pulse 2.4s ease-in-out infinite;
    }
    .ember {
      animation: hum 1.9s steps(8) infinite alternate;
    }
    .ember::before {
      animation: smoke 5.5s ease-out infinite;
    }
    .ember::after {
      animation: smoke 5.5s ease-out -2.75s infinite;
    }
    .fireflies::before {
      animation: twinkle 3.3s steps(12) infinite alternate;
    }
    .fireflies::after {
      animation: twinkle 4.1s steps(12) -2s infinite alternate;
    }
  }

  @keyframes flicker {
    0%,
    41%,
    46%,
    77%,
    79%,
    100% {
      opacity: 0.9;
    }
    42% {
      opacity: 0.15;
    }
    43% {
      opacity: 1;
    }
    44.5% {
      opacity: 0.1;
    }
    78% {
      opacity: 0.4;
    }
  }
  @keyframes hum {
    from {
      opacity: 0.55;
    }
    to {
      opacity: 1;
    }
  }
  @keyframes pulse {
    0%,
    55%,
    100% {
      opacity: 0.2;
    }
    65%,
    80% {
      opacity: 1;
    }
  }
  @keyframes tv {
    0%,
    100% {
      opacity: 0.4;
      filter: hue-rotate(0deg);
    }
    23% {
      opacity: 0.75;
      filter: hue-rotate(40deg);
    }
    51% {
      opacity: 0.3;
    }
    72% {
      opacity: 0.85;
      filter: hue-rotate(-30deg);
    }
  }
  @keyframes dust {
    to {
      transform: translateY(-25%);
    }
  }
  @keyframes sweep {
    to {
      transform: translateY(200%);
    }
  }
  @keyframes blink {
    0%,
    18%,
    23%,
    82%,
    86%,
    100% {
      transform: scaleY(0);
    }
    19.5%,
    20.5%,
    83.5%,
    84% {
      transform: scaleY(1);
    }
  }
  @keyframes smoke {
    0% {
      opacity: 0;
      transform: translate(0, 0) scale(0.4);
    }
    18% {
      opacity: 0.8;
    }
    100% {
      opacity: 0;
      transform: translate(-70%, -420%) scale(2.4);
    }
  }
  @keyframes twinkle {
    from {
      opacity: 0.1;
    }
    to {
      opacity: 0.9;
    }
  }
</style>
