import { describe, expect, it } from 'vitest';
import {
  advance,
  goals,
  move,
  newGame,
  playerY,
  stageProgress,
  step,
  total,
  type Game,
} from '../src/lib/game/engine.ts';

function start() {
  const game = newGame();
  advance(game);
  return game;
}

function catchDrop(game: Game, trap = false) {
  game.drops.push({ id: ++game.serial, x: game.player, y: playerY, trap });
  step(game, 0.01);
}

describe('Arcade', () => {
  it('waits for start, clamps movement and freezes on pause', () => {
    const game = newGame();
    move(game, 0);
    expect(game.player).toBe(120);
    advance(game);
    move(game, -1);
    expect(game.player).toBe(20);
    move(game, 300);
    expect(game.player).toBe(220);
    advance(game);
    step(game, 2);
    expect(game.time).toBe(0);
    advance(game);
    step(game, 0.01);
    expect(game.time).toBe(0.01);
  });

  it('starts with coins and always leaves a path to progress', () => {
    const game = start();
    const sequence = [];
    for (let i = 0; i < 7; i++) {
      game.nextDrop = 0;
      step(game, 0.01, () => 0);
      sequence.push(game.drops.at(-1)?.trap);
    }
    expect(sequence).toEqual([false, false, true, false, true, true, false]);
  });

  it('caps streak bonuses and breaks the streak on a miss', () => {
    const game = start();
    game.level = 1;
    for (let i = 0; i < 6; i++) catchDrop(game);
    expect(game.score).toBe(2000);
    game.drops.push({ id: 10, x: 0, y: 355, trap: false });
    step(game, 0.01);
    expect(game.drops).toHaveLength(0);
    expect(game.streak).toBe(0);
  });

  it('prevents double hits, loses on the third hit, and restarts', () => {
    const game = start();
    catchDrop(game, true);
    catchDrop(game, true);
    expect(game.lives).toBe(2);
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 22; j++) step(game, 0.05);
      catchDrop(game, true);
    }
    expect(game.phase).toBe('lost');
    advance(game);
    expect(game).toEqual(start());
  });

  it('clears all five stages, awards a life and requires a final kick', () => {
    const game = start();
    game.lives = 1;
    for (const count of goals) {
      for (let i = 0; i < count; i++) catchDrop(game);
      expect(game.drops).toHaveLength(0);
      if (game.recovered < total) {
        expect(game.phase).toBe('cleared');
        advance(game);
      }
    }
    expect(game.lives).toBe(3);
    expect(game.phase).toBe('ready');
    expect(game.recovered).toBe(140);
    advance(game);
    step(game, 0.3);
    expect(game.phase).toBe('kick');
    step(game, 1.4);
    expect(game.phase).toBe('won');
    advance(game);
    expect(game).toEqual(start());
  });
});

it('increases drop speed, frequency and trap probability at each stage', () => {
  const stages = goals.map((_, level) => {
    const game = start();
    game.level = level;
    game.recovered = goals.slice(0, level).reduce((sum, coins) => sum + coins, 0);
    game.serial = 4;
    game.nextDrop = 0;
    step(game, 0.05, () => 0.45);
    const first = game.drops[0];
    const firstInterval = game.nextDrop - game.time;
    game.nextDrop = 0;
    step(game, 0.05, () => 0.6);
    return {
      height: first.y,
      interval: (firstInterval + game.nextDrop - game.time) / 2,
      traps: game.drops.filter((d) => d.trap).length,
    };
  });
  expect(stages.map((s) => s.traps)).toEqual([0, 1, 2, 2, 2]);
  for (let i = 1; i < stages.length; i++) {
    expect(stages[i].height).toBeGreaterThan(stages[i - 1].height);
    expect(stages[i].interval).toBeLessThan(stages[i - 1].interval);
  }
});

it('grants a single shield per stop and keeps the streak on a block', () => {
  const game = start();
  expect(game.shielded).toBe(false);
  for (const count of goals.slice(0, -1)) {
    for (let i = 0; i < count; i++) catchDrop(game);
    advance(game);
    expect(game.shielded).toBe(true);
    const streak = game.streak;
    catchDrop(game, true);
    expect(game.shielded).toBe(false);
    expect(game.streak).toBe(streak);
    expect(game.lives).toBe(3);
    catchDrop(game, true);
    expect(game.lives).toBe(2);
  }
});

it('blows drops sideways only at the beach and stadium', () => {
  const positions = goals.map((_, level) => {
    const game = start();
    game.level = level;
    game.recovered = goals.slice(0, level).reduce((sum, coins) => sum + coins, 0);
    game.drops.push({ id: 1, x: 120, y: 80, trap: false });
    step(game, 0.05);
    return game.drops[0].x;
  });
  expect(positions.map((x) => x > 120)).toEqual([false, false, true, false, true]);
  expect(positions[4]).toBeGreaterThan(positions[2]);
});

it('alternates short and long beats in Madureira', () => {
  const game = start();
  game.level = 3;
  const intervals = Array.from({ length: 4 }, () => {
    game.nextDrop = 0;
    step(game, 0.05);
    return Math.round(108 * (game.nextDrop - game.time));
  });
  expect(intervals).toEqual([30, 60, 30, 60]);
});

it('ramps up the fall speed in three waves and resets progress at each stop', () => {
  const game = start();
  for (const goal of goals) {
    expect(stageProgress(game)).toBe(0);
    const speeds = new Set<number>();
    for (let i = 0; i < goal; i++) {
      const drop = { id: -1, x: 20, y: 68, trap: false };
      game.drops = [drop];
      catchDrop(game);
      speeds.add(drop.y);
    }
    expect(speeds.size).toBe(3);
    expect([...speeds]).toEqual([...speeds].sort((a, b) => a - b));
    expect(stageProgress(game)).toBe(1);
    advance(game);
  }
});
