<script lang="ts">
  import { playerY, type Game } from './engine.ts';
  import ui from '../../../content/game/ui.json';
  let { game }: { game: Game } = $props();
  const scenes = ['lapa', 'central', 'beach', 'madureira', 'stadium'];
  const finale = $derived(game.phase === 'ready' || game.phase === 'kick');
  const flight = $derived(game.phase === 'kick' ? Math.max(0, game.time - 0.25) : 0);
  const x = $derived(finale ? 120 + flight * 165 : game.boss);
  const y = $derived(finale ? 248 - 550 * flight + 220 * flight ** 2 : game.phase === 'intro' ? 66 : 45);
</script>

<svg
  class="scene"
  viewBox="0 0 240 360"
  aria-hidden="true"
  style:background-image={"url('/images/game/" + scenes[game.level] + ".webp')"}
>
  <defs>
    <g id="coin" stroke-linejoin="round">
      <circle r="10" fill="#ffbe18" stroke="#170e25" stroke-width="2" />
      <circle r="8" fill="#fa9c0b" stroke="#ffed62" stroke-width="2" />
      <path d="M-2 -6H2V6H-2Z" fill="#ffe346" />
      <path d="M-7 -6L-4 -8M-6 -3V-8" stroke="white" stroke-width="2" />
    </g>
    <g id="receipt">
      <path
        d="M-9 -11L-4 -9L0 -11L4 -9L9 -11V11L4 9L0 11L-4 9L-9 11Z"
        fill="#ff343a"
        stroke="#200924"
        stroke-width="2"
      />
      <path d="M-5 -5L5 5M5 -5L-5 5" stroke="white" stroke-width="3" />
    </g>
    <g id="bot" stroke="#100d20" stroke-width="2">
      <path d="M-9 14L-6 27L-1 20L3 30L9 14Z" fill="#ff7637" stroke="none" />
      <path d="M-12 7H12V16H-12Z" fill="#7771a6" />
      <path d="M-22 -11H-17V5H-22ZM17 -11H22V5H17Z" fill="#fd6054" />
      <path d="M-14 -15L-19 -24L-6 -17H6L19 -24L14 -15Z" fill="#ff9538" />
      <path d="M-17 -12L-12 -17H12L17 -12V7L12 12H-12L-17 7Z" fill="#7f54d1" />
      <path d="M-14 -12H12M-14 -11V1" stroke="#d9aaff" />
      <path d="M-13 -8H13V3H-13Z" fill="#190f2f" />
      <path d="M-11 -6L-2 -2V0H-9ZM11 -6L2 -2V0H9Z" fill="#ff394a" stroke="none" />
      <path d="M-4 6H6L3 9H-2Z" fill="white" stroke="none" />
      <path d="M-24 -6H-20V1H-24ZM20 -6H24V1H20Z" fill="#ffed84" />
    </g>
    <g id="bird" stroke="#040f20" stroke-linejoin="round" stroke-width="1.8">
      <path d="M-6 9V14H-2M3 8V14H8" stroke="#ff814b" fill="none" />
      <path d="M-7 3L-23 9L-16 12L-4 10Z" fill="#7987b6" />
      <path d="M-13 1Q-8 -4 0 -5V-12L5 -17H13L17 -13V-5L12 -2Q17 10 4 12H-6Z" fill="#96a8ca" />
      <path d="M1 -7L13 -4L12 1L7 5L-1 1Z" fill="#18bfa7" stroke="none" />
      <path d="M15 -11L23 -7L15 -5Z" fill="#ffbc41" />
      <path d="M4 -14H14V-7H5Z" fill="#131527" />
      <path d="M7 -12H15V-10H7Z" fill="#fa382f" stroke="none" />
      <path d="M-1 -2L14 1" stroke="#ff4146" stroke-width="3" />
      <path class="wing" d="M4 1Q-7 -7 -18 -3L-12 5L-3 9Z" fill="#53678c" />
      <path d="M-3 -1L-11 4" stroke="#ccd7eb" />
    </g>
    <pattern id="ledge" width="14" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 6L6 0H13L7 6Z" fill="#caff09" />
    </pattern>
  </defs>

  {#if game.phase === 'intro'}
    {#each [0, 1, 2] as i (i)}
      <use href="#coin" x={42 + i * 11} y={85 - i * 20} />
      <use href="#coin" x={198 - i * 11} y={85 - i * 20} />
    {/each}
  {/if}
  {#if game.phase !== 'won' && game.phase !== 'cleared'}
    <g transform="translate({x} {y}) rotate({flight * 560}) scale({game.phase === 'intro' ? 1.45 : 1})">
      <use class="bot" href="#bot" />
    </g>
  {/if}
  {#each game.drops as drop (drop.id)}
    <use href={drop.trap ? '#receipt' : '#coin'} x={drop.x} y={drop.y} class={{ gold: !drop.trap }} />
  {/each}
  {#if game.phase === 'kick'}
    <g transform="translate({Math.min(1, game.time * 4) * 115 - Math.max(0, game.time - 0.44) * 200} 249)">
      <path d="M-120 -5H-20V7H-120Z" fill="#a9bad4" stroke="#181431" stroke-width="3" />
      <path d="M-50 -19H-20V-7H-1L10 2V16H-50Z" fill="#ff4a31" stroke="#150d27" stroke-width="3" />
      <path d="M-50 14H10" stroke="#1d132d" stroke-width="7" />
      <path d="M-29 -10H-18M-29 -4H-15M-29 2H-12" stroke="#ffdfb8" stroke-width="3" />
    </g>
  {/if}
  <path d="M0 324H240V360H0Z" fill="#080f1c" />
  <path d="M0 322H240" stroke="#fff3d6" stroke-width="2" />
  <rect y="326" width="240" height="6" fill="url(#ledge)" />
  <g
    transform="translate({game.player} {playerY}) scale({game.facing} 1)"
    opacity={game.invincible > 0 && Math.sin(game.time * 32) > 0 ? 0.4 : 1}
  >
    {#if game.shielded && (game.phase === 'playing' || game.phase === 'paused')}
      <circle r="22" fill="#22dfff33" stroke="#63faff" stroke-width="2" />
    {/if}
    <use href="#bird" />
  </g>
  {#if game.flash > 0 && game.phase === 'playing'}
    <text
      x={Math.max(38, Math.min(202, game.player))}
      y={253 + game.flash * 60}
      text-anchor="middle"
      fill={game.feedback === 'shield' ? '#63faff' : game.feedback.startsWith('+') ? '#dbff32' : '#ff5445'}
      stroke="#091224"
      stroke-width="3"
      paint-order="stroke"
      font-size="13"
      font-weight="bold"
    >
      {game.feedback === 'shield' ? ui.blocked : game.feedback}
    </text>
  {/if}
  {#if game.phase === 'won' || game.phase === 'cleared'}
    <g transform="translate(120 60)" stroke="#050a17" stroke-width="3">
      <path d="M-29 -27L-10 -16H10L29 -27L25 9L10 22H-10L-25 9Z" fill="#29263c" />
      <path d="M-20 -7L-4 -2L-8 5H-17ZM20 -7L4 -2L8 5H17Z" fill="#bdff17" />
      <path d="M-4 7H4L0 11Z" fill="#ff6767" stroke="none" />
      <path d="M-29 7L-11 10M-32 15L-12 13M29 7L11 10M32 15L12 13" stroke="#ded8cc" stroke-width="1.3" />
    </g>
  {/if}
</svg>

<style lang="scss">
  .scene {
    display: block;
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
    overflow: hidden;
  }
  .gold {
    filter: drop-shadow(0 0 3px #ffa000);
  }
  @media (prefers-reduced-motion: no-preference) {
    .bot {
      animation: hover-bot 1.4s ease-in-out infinite alternate;
    }
    @keyframes hover-bot {
      to {
        transform: translateY(-4px);
      }
    }
  }
</style>
