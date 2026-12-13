const levels = [
  { coins: 18, speed: 110, interval: 0.83, swing: 1.85, trapChance: 0.38 },
  { coins: 22, speed: 146, interval: 0.67, swing: 2.35, trapChance: 0.52 },
  { coins: 26, speed: 182, interval: 0.54, swing: 2.8, trapChance: 0.65 },
  { coins: 34, speed: 196, interval: 45 / 108, swing: 2.95, trapChance: 0.68 },
  { coins: 40, speed: 210, interval: 0.4, swing: 3.1, trapChance: 0.72 },
];
export const goals = levels.map((level) => level.coins);
const targets = goals.map((_, index) => goals.slice(0, index + 1).reduce((a, b) => a + b));
export const total = targets[targets.length - 1];
export const playerY = 306;
export type Phase = 'intro' | 'playing' | 'paused' | 'cleared' | 'ready' | 'kick' | 'won' | 'lost';
export type Drop = { id: number; x: number; y: number; trap: boolean };

export function newGame() {
  return {
    phase: 'intro' as Phase,
    level: 0,
    lives: 3,
    shielded: false,
    recovered: 0,
    streak: 0,
    score: 0,
    time: 0,
    nextDrop: 0.6,
    serial: 0,
    player: 120,
    facing: 1,
    boss: 120,
    angle: 0,
    drops: [] as Drop[],
    feedback: '',
    flash: 0,
    invincible: 0,
  };
}

export type Game = ReturnType<typeof newGame>;

export function advance(game: Game) {
  switch (game.phase) {
    case 'won':
    case 'lost':
    case 'intro':
      Object.assign(game, newGame(), { phase: 'playing' });
      break;
    case 'cleared':
      game.level++;
      game.angle = 0;
      game.shielded = true;
      game.lives = Math.min(3, game.lives + 1);
      game.time = 0;
      game.nextDrop = 0.6;
      game.invincible = 0;
      game.flash = 0;
      game.phase = 'playing';
      break;
    case 'ready':
      game.time = 0;
      game.phase = 'kick';
      break;
    case 'paused':
      game.phase = 'playing';
      break;
    case 'playing':
      game.phase = 'paused';
      break;
  }
}

export function move(game: Game, x: number) {
  if (game.phase !== 'playing') return;
  const next = Math.min(220, Math.max(20, x));
  if (next !== game.player) game.facing = Math.sign(next - game.player);
  game.player = next;
}

export function stageProgress(game: Game) {
  return (game.recovered - (targets[game.level - 1] ?? 0)) / goals[game.level];
}

export function step(game: Game, dt: number, random = Math.random) {
  if (game.phase === 'kick') {
    game.time += dt;
    if (game.time >= 1.65) game.phase = 'won';
    return;
  }
  if (game.phase !== 'playing') return;
  game.time += dt;
  game.flash = Math.max(0, game.flash - dt);
  game.invincible = Math.max(0, game.invincible - dt);
  const level = levels[game.level];
  const wave = Math.min(2, Math.floor(stageProgress(game) * 3));
  const pace = 0.9 + wave * 0.1;
  game.angle += dt * level.swing * pace;
  const feint = game.level === 4 ? 0.5 * Math.sin(game.time * 4) : 0;
  game.boss = 120 + 93 * Math.sin(game.angle + feint);
  if (game.time >= game.nextDrop) {
    const trap = game.serial > 1 && game.serial % 3 !== 0 && random() < level.trapChance;
    game.drops.push({ id: ++game.serial, x: game.boss, y: 68, trap });
    const syncopation = game.level === 3 ? (game.serial % 2 ? -15 / 108 : 15 / 108) : 0;
    game.nextDrop = game.time + level.interval + syncopation;
  }
  for (const drop of game.drops) {
    drop.y += dt * level.speed * pace;
    if (game.level === 2 || game.level === 4) {
      const drift = Math.sin(game.time * 3) * (game.level === 2 ? 35 : 55);
      drop.x = Math.max(20, Math.min(220, drop.x + dt * drift));
    }
    if (Math.abs(drop.y - playerY) <= 17 && Math.abs(drop.x - game.player) <= 23) {
      drop.y = 400;
      if (drop.trap && game.invincible > 0) continue;
      game.flash = 0.38;
      if (drop.trap && game.shielded) {
        game.shielded = false;
        game.feedback = 'shield';
      } else if (drop.trap) {
        game.feedback = '−1 ♥';
        game.invincible = 1;
        game.streak = 0;
        if (--game.lives === 0) game.phase = 'lost';
      } else {
        game.recovered++;
        const points = 100 * Math.min(5, ++game.streak);
        game.feedback = '+' + points;
        game.score += points;
        const target = targets[game.level];
        if (game.recovered === target) game.phase = target === total ? 'ready' : 'cleared';
      }
      if (game.phase !== 'playing') {
        game.drops = [];
        return;
      }
    } else if (!drop.trap && drop.y > 355) game.streak = 0;
  }
  game.drops = game.drops.filter((drop) => drop.y <= 355);
}
