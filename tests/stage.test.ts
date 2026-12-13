import { expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { newGame } from '../src/lib/game/engine.ts';
import Stage from '../src/lib/game/Stage.svelte';

it.each(['playing', 'cleared', 'ready', 'kick', 'won', 'lost'] as const)(
  'renders the %s scene',
  async (phase) => {
    const game = newGame();
    game.phase = phase;
    game.flash = 0.25;
    game.feedback = '+100';
    game.time = 0.45;
    game.drops = [
      { x: 120, y: 91, id: 1, trap: true },
      { x: 136, y: 250, id: 2, trap: false },
    ];
    const scene = mount(Stage, { target: document.body, props: { game } });
    flushSync();
    const svg = document.querySelector('.scene')!;
    expect(svg.querySelector('use[href="#bot"]') !== null).toBe(!['cleared', 'won'].includes(phase));
    expect(svg.querySelector('use[href="#receipt"]')).not.toBeNull();
    expect(svg.querySelector('use[href="#coin"]')).not.toBeNull();
    if (phase === 'playing') expect(svg.textContent).toContain('+100');
    await unmount(scene);
  },
);
