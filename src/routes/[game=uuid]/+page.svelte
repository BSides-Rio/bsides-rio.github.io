<script lang="ts">
  import { trusted } from '#lib/trusted.ts';
  import { onMount } from 'svelte';
  import Stage from '#lib/game/Stage.svelte';
  import { track } from '#lib/analytics.ts';
  import { advance, move, newGame, stageProgress, step, total } from '#lib/game/engine.ts';
  import { release, steer, type Direction } from '#lib/game/keys.ts';
  import ui from '../../../content/game/ui.json';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const game = $state(newGame());
  const recordKey = 'bsides-arcade-best';
  let best = $state(0);
  let sound = $state(true);
  let audio: AudioContext | undefined;
  let music: HTMLAudioElement | undefined;
  let board: HTMLDivElement;
  let direction: Direction = 0;
  let last = 0;
  let frame = 0;
  const message = $derived(
    game.phase === 'playing' || game.phase === 'kick' ? null : ui.messages[game.phase],
  );
  const chapter = $derived(data.chapters[game.level]);
  const playing = $derived(game.phase === 'playing');

  function syncMusic() {
    if (!sound || game.phase !== 'playing') {
      music?.pause();
      return;
    }
    if (!music) {
      music = new Audio('/audio/samba.mp3');
      music.loop = true;
      music.volume = 0.32;
    }
    void music.play().catch(() => {});
  }

  function tone(hz: number, length = 0.09) {
    if (!sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = hz;
    gain.gain.setValueAtTime(0.035, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + length);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + length);
  }

  function draw(now: number) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const lives = game.lives;
    const shielded = game.shielded;
    const score = game.score;
    const phase = game.phase;
    if (direction) move(game, game.player + direction * dt * 255);
    step(game, dt);
    if (game.score !== score) {
      tone(570 + game.streak * 38);
      if (game.score > best) {
        best = game.score;
        try {
          localStorage.setItem(recordKey, String(best));
        } catch {}
      }
    }
    if (game.phase !== phase) {
      const outcome = (
        { cleared: 'game_stage_cleared', won: 'game_won', lost: 'game_lost' } as Record<string, string>
      )[game.phase];
      if (outcome)
        track(outcome, {
          level: game.level + 1,
          score: game.score,
          recovered: game.recovered,
          lives: game.lives,
        });
    }
    if (shielded && !game.shielded) tone(840, 0.18);
    if (game.lives < lives) tone(93, 0.28);
    if (game.phase === 'playing' || game.phase === 'kick') frame = requestAnimationFrame(draw);
    else {
      syncMusic();
      if (game.phase === 'won') tone(1047, 0.55);
    }
  }

  function action() {
    if (!message && !playing) return;
    cancelAnimationFrame(frame);
    direction = 0;
    const starting = game.phase === 'intro' || game.phase === 'won' || game.phase === 'lost';
    advance(game);
    if (starting) track('game_started');
    syncMusic();
    tone(game.phase === 'kick' ? 120 : 420, 0.2);
    if (game.phase === 'playing' || game.phase === 'kick') {
      board.focus({ preventScroll: true });
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }

  function pause() {
    if (game.phase === 'playing') action();
  }

  function keydown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    const modified = event.metaKey || event.ctrlKey || event.altKey;
    if (steer(key) && playing && !modified) {
      event.preventDefault();
      direction = steer(key);
    } else if ((key === 'p' || key === 'escape') && (playing || game.phase === 'paused')) {
      if (!event.repeat) action();
    } else if (
      (key === ' ' || key === 'enter') &&
      !(event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)
    ) {
      event.preventDefault();
      if (!event.repeat) action();
    }
  }

  function pointer(event: PointerEvent) {
    if (!playing || !event.isPrimary) return;
    if (event.type === 'pointerdown') board.setPointerCapture(event.pointerId);
    if (!board.hasPointerCapture(event.pointerId)) return;
    const box = board.getBoundingClientRect();
    direction = 0;
    move(game, ((event.clientX - box.left) * 240) / box.width);
  }

  onMount(() => {
    try {
      best = Number(localStorage.getItem(recordKey)) || 0;
    } catch {}
    return () => {
      cancelAnimationFrame(frame);
      music?.pause();
      void audio?.close();
    };
  });
</script>

<svelte:head>
  <title>{ui.title} | BSides Rio</title>
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <meta name="referrer" content="no-referrer" />
</svelte:head>
<svelte:window
  onkeydown={keydown}
  onkeyup={(event) => (direction = release(direction, event.key))}
  onblur={pause}
/>
<svelte:document
  onvisibilitychange={() => {
    if (document.hidden) pause();
  }}
/>

<main id="game">
  <div class="machine">
    <aside>
      <a href="/" data-sveltekit-reload aria-label={ui.home}>← BSIDES RIO</a>
      <p class="eyebrow">ARCADE &nbsp; / &nbsp; 01</p>
      <h1>{ui.heading[0]}<br /><em>{ui.heading[1]}</em></h1>
      <div class="story">
        {#if game.phase === 'won'}{ui.funds}
          {game.recovered}/{total} · {ui.score}
          {game.score}{:else if game.phase === 'cleared'}{ui.stages[game.level]} · {ui.funds}
          {game.recovered}/{total}{:else}{@html trusted(chapter)}{/if}
      </div>
      <ul>
        <li><span class="coin">$</span>{ui.coin}</li>
        <li><span class="trap">×</span>{ui.trap}</li>
        <li><span class="shield">✓</span>{ui.shield}</li>
      </ul>
      <div class="record">★ {ui.best} &nbsp;{String(best).padStart(5, '0')}</div>
      <small>{ui.fiction}</small>
    </aside>

    <section class="cabinet" aria-label={ui.title}>
      <header>
        <div><b>0{game.level + 1}</b> {ui.stages[game.level]}</div>
        <button
          type="button"
          aria-label={ui.sound}
          aria-pressed={sound}
          onclick={() => {
            sound = !sound;
            syncMusic();
            tone(550);
          }}
        >
          {sound ? '♫' : '×♫'}
        </button>
        <button
          type="button"
          aria-label={ui.pause}
          disabled={!playing && game.phase !== 'paused'}
          onclick={action}
        >
          {game.phase === 'paused' ? '▶' : 'Ⅱ'}
        </button>
      </header>
      <div
        class="board"
        bind:this={board}
        role="application"
        aria-label={ui.controls}
        tabindex="-1"
        onpointerdown={pointer}
        onpointermove={pointer}
      >
        <Stage {game} />
        <div class="hud">
          <span role="img" aria-label="{ui.lives}: {game.lives}" class="hearts">
            {'♥'.repeat(game.lives)}<i>{'♥'.repeat(3 - game.lives)}</i>
          </span>
          <span>{ui.funds} <b>{game.recovered}/{total}</b></span>
          <strong role="img" aria-label="{ui.score}: {game.score}">
            {String(game.score).padStart(5, '0')}
          </strong>
          <div
            class="progress"
            role="progressbar"
            aria-label={ui.progress}
            aria-valuenow={Math.round(stageProgress(game) * 100)}
          >
            <div style:width={stageProgress(game) * 100 + '%'}></div>
          </div>
        </div>
        {#if message}
          <div class={['panel', { finish: game.phase === 'ready' }]} aria-live="polite">
            <h2>{message[0]}</h2>
            {#if game.phase === 'intro'}<div class="brief">{@html trusted(chapter)}</div>{/if}
            {#if game.phase === 'lost' || game.phase === 'won'}<strong>★ {ui.best} {best}</strong>{/if}
            {#if game.phase === 'cleared'}
              <p>{@html trusted(data.chapters[game.level + 1])}</p>
              <div class="tip">{ui.tips[game.level]}</div>
            {:else if game.phase === 'paused'}
              <p>{@html trusted(chapter)}</p>
            {:else}
              <p>{message[1].replace('{total}', String(total))}</p>
            {/if}
            <button type="button" class="action" onclick={action}>▶ &nbsp;{message[2]}</button>
          </div>
        {/if}
        <div class={['hint', { protected: playing && game.shielded }]}>
          {playing && game.shielded ? ui.protected : ui.controls}
        </div>
      </div>
      <footer>
        <button
          type="button"
          aria-label="←"
          onpointerdown={() => (direction = -1)}
          onpointerup={() => (direction = 0)}
          onpointerleave={() => (direction = 0)}
          onpointercancel={() => (direction = 0)}
          disabled={!playing}
        >
          ◀
        </button>
        <div>
          {#each ui.stages as _, i (i)}<span class={{ active: game.level >= i }}></span>{/each}
        </div>
        <button
          type="button"
          aria-label="→"
          onpointerdown={() => (direction = 1)}
          onpointerup={() => (direction = 0)}
          onpointerleave={() => (direction = 0)}
          onpointercancel={() => (direction = 0)}
          disabled={!playing}
        >
          ▶
        </button>
      </footer>
    </section>
  </div>
</main>

<style lang="scss">
  main {
    --lime: #caff09;
    --ink: #0b101c;
    --cream: #fff7de;
    --red: #ff5240;
    color: var(--cream);
    min-height: 100svh;
    display: grid;
    place-items: center;
    background:
      radial-gradient(ellipse at 65% 32%, #183d503d, transparent 64%),
      repeating-linear-gradient(0deg, #10182150 0 1px, transparent 1px 4px), #080b12;
    font: bold 15px/1.4 monospace;
  }
  .machine {
    display: flex;
    align-items: center;
    gap: clamp(36px, 8vw, 150px);
    padding: 24px 0;
  }
  aside {
    width: clamp(280px, 30vw, 440px);
  }
  aside a,
  .eyebrow,
  .record,
  header,
  .hud,
  .action {
    text-transform: uppercase;
  }
  aside a {
    color: #b7c7cb;
    letter-spacing: 2px;
    font-size: 12px;
  }
  aside a:hover {
    color: var(--lime);
  }
  .eyebrow {
    margin: clamp(26px, 6vh, 72px) 0 12px;
    color: var(--lime);
    letter-spacing: 4px;
  }
  .eyebrow::before {
    content: '';
    display: inline-block;
    width: 44px;
    height: 12px;
    background: repeating-linear-gradient(110deg, var(--lime) 0 4px, transparent 4px 7px);
    margin-right: 12px;
  }
  h1 {
    font-size: clamp(74px, min(8.4vw, 13svh), 134px);
    line-height: 1.01;
    letter-spacing: -0.025em;
    transform: skew(-6deg);
    text-shadow:
      4px 5px #040812,
      7px 7px #ba251e;
  }
  em {
    font-style: normal;
    color: var(--lime);
  }
  .story {
    font:
      17px/1.52 Arial,
      sans-serif;
    color: #ced7de;
    margin-top: 28px;
    max-width: 39ch;
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 26px 0;
    display: grid;
    gap: 12px;
  }
  li {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  li span {
    width: 24px;
    height: 24px;
    text-align: center;
    font: bold 19px/22px monospace;
  }
  .coin {
    background: #ffbd10;
    color: #753608;
    border-radius: 50%;
    border: 2px solid #ffe765;
  }
  .shield {
    background: #63faff;
    color: #07121b;
    clip-path: polygon(50% 0, 100% 15%, 90% 70%, 50% 100%, 10% 70%, 0 15%);
  }
  .protected {
    color: #63faff;
  }
  .trap {
    background: #f93135;
    color: white;
    clip-path: polygon(0 0, 50% 10%, 100% 0, 100% 100%, 50% 90%, 0 100%);
  }
  .record {
    font:
      800 16px Orbitron,
      monospace;
    color: #fbc749;
    letter-spacing: 1px;
  }
  small {
    display: block;
    color: #8593a3;
    margin-top: 20px;
    font-weight: 400;
  }
  .cabinet {
    width: min(49vw, calc((100svh - 160px) * 0.66667), 510px);
    min-width: 310px;
    background: #101626;
    border: 2px solid #46526c;
    box-shadow:
      0 0 0 5px #090f18,
      0 0 0 6px #2e374b,
      10px 12px #030509;
  }
  header,
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  header {
    padding-left: 14px;
    letter-spacing: 1px;
    height: 44px;
    font-size: clamp(12px, 1.2vw, 16px);
  }
  header div {
    flex: 1;
  }
  header b {
    color: var(--lime);
    margin-right: 8px;
  }
  button {
    touch-action: none;
    user-select: none;
    color: var(--cream);
    font-weight: bold;
  }
  button:focus-visible,
  a:focus-visible {
    outline: 3px solid white;
    outline-offset: 2px;
  }
  header button {
    font-size: 22px;
    width: 44px;
    height: 44px;
    border-left: 1px solid #2e374b;
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .board {
    width: 100%;
    aspect-ratio: 2/3;
    position: relative;
    isolation: isolate;
    touch-action: none;
    outline: none;
    user-select: none;
  }
  .hud,
  .hint {
    position: absolute;
    left: 0;
    width: 100%;
    pointer-events: none;
  }
  .hud {
    top: 0;
    padding: 2.3% 4%;
    display: flex;
    justify-content: space-between;
    font-size: clamp(12px, 1.1vw, 17px);
    align-items: center;
    background: #0208148c;
  }
  .progress {
    position: absolute;
    inset: 100% 0 auto;
    background: #192539;
    height: 4px;
    mask: linear-gradient(to right, black calc(100% - 3px), transparent 0) 0 0 / calc(100% / 3) 100%;
    div {
      background: var(--lime);
      height: 100%;
    }
  }
  .hearts {
    color: var(--red);
    font:
      bold 21px Arial,
      sans-serif;
    letter-spacing: 2px;
  }
  .hearts i {
    color: #49506a;
    font-style: normal;
  }
  .hud strong {
    font:
      800 1em Orbitron,
      monospace;
    color: #ffdc4a;
  }
  .hud b {
    color: var(--lime);
  }
  .hint {
    bottom: 1.2%;
    font-size: clamp(11px, 1vw, 15px);
    text-align: center;
    color: #c6d6de;
  }
  .panel {
    position: absolute;
    top: 49%;
    left: 6%;
    width: 88%;
    transform: translateY(-50%);
    background: #070e1dee;
    box-shadow: 0 6px #070a19;
    border: 2px solid #52768a;
    padding: 5%;
    text-align: center;
  }
  .finish {
    top: 37%;
  }
  h2 {
    font:
      400 clamp(27px, 3vw, 42px) / 1.1 Anton,
      sans-serif;
    text-transform: uppercase;
    margin: 0;
    color: #fff4ce;
  }
  .panel p {
    margin: 12px auto 18px;
    font:
      bold clamp(14px, 1.2vw, 17px) / 1.4 Arial,
      sans-serif;
    max-width: 32ch;
  }
  .tip {
    margin: -4px auto 14px;
    color: #63faff;
    font: bold clamp(13px, 1vw, 15px) / 1.3 monospace;
    max-width: 34ch;
  }
  .panel :global(strong) {
    color: #ffdc4a;
  }
  .action {
    display: block;
    margin: auto;
    background: var(--lime);
    color: #12151b;
    font: bold 16px monospace;
    min-height: 45px;
    padding: 10px 20px;
    box-shadow: 0 4px #719501;
    touch-action: manipulation;
  }
  .action:hover {
    background: #ffff9b;
  }
  .action:active {
    transform: translateY(3px);
    box-shadow: none;
  }
  footer {
    height: 54px;
    gap: 8px;
    padding: 6px;
  }
  footer button {
    flex: 1;
    height: 100%;
    font-size: 20px;
    background: #27324b;
    border-bottom: 4px solid #050a16;
  }
  footer button:active {
    background: #45567c;
  }
  footer div {
    display: flex;
    gap: 5px;
    padding: 0 10px;
  }
  footer span {
    width: 12px;
    height: 6px;
    transform: skew(-15deg);
    background: #435271;
  }
  footer .active {
    background: var(--lime);
  }
  .brief {
    display: none;
  }
  @media (max-width: 740px) {
    .brief {
      display: block;
      color: #ffdc4a;
      font-size: 13px;
      line-height: 1.25;
      margin: 10px auto;
    }
    .panel {
      padding: 4%;
      top: 51%;
    }
    .panel.finish {
      top: 37%;
    }
    .panel p {
      margin: 8px auto 12px;
    }

    .machine {
      flex-direction: column;
      gap: 12px;
      padding: 12px 0;
    }
    .cabinet,
    aside {
      width: min(94vw, calc((100svh - 174px) * 0.66667), 470px);
      min-width: min(92vw, 280px);
    }
    aside {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }
    aside a {
      font-size: 10px;
      letter-spacing: 0;
    }
    h1 {
      font-size: 26px;
      line-height: 1.1;
      text-shadow: 2px 2px #ba251e;
      order: 2;
      white-space: nowrap;
    }
    h1 br,
    .story,
    .eyebrow,
    ul,
    small,
    .record {
      display: none;
    }
    h1 em {
      margin-left: 5px;
    }
    .hud {
      font-size: 12px;
    }
    .hearts {
      font-size: 17px;
    }
  }
</style>
