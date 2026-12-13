import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { preserveGameLinks } from '../scripts/game-history.ts';

it('retains only a standalone notice for each previous build', async ({ onTestFinished }) => {
  const root = await mkdtemp(join(tmpdir(), 'game-history-'));
  onTestFinished(() => rm(root, { recursive: true, force: true }));
  const history = join(root, 'history.json');
  const ids = [randomUUID(), randomUUID(), randomUUID()];
  for (const [index, current] of ids.entries()) {
    const build = join(root, String(index));
    const page = join(build, current);
    await mkdir(page, { recursive: true });
    await writeFile(join(page, '__data.json'), '{}');
    await writeFile(join(page, 'index.html'), 'active');
    await preserveGameLinks(build, history);
    expect(await readFile(join(page, 'index.html'), 'utf8')).toBe('active');
    expect(JSON.parse(await readFile(history, 'utf8'))).toEqual(ids.slice(0, index + 1));
    for (const old of ids.slice(0, index)) {
      expect(await readdir(join(build, old))).toEqual(['index.html']);
      const html = await readFile(join(build, old, 'index.html'), 'utf8');
      expect(html).toContain('A URL mudou');
      expect(html).toContain('noindex');
      expect(html).not.toContain(current);
      expect(html).not.toMatch(/<script|http-equiv|href=/i);
    }
  }
  await writeFile(history, '["../unrelated"]');
  await expect(preserveGameLinks(join(root, '2'), history)).rejects.toThrow('Invalid game history');
  await expect(preserveGameLinks(root, history)).rejects.toThrow('Expected one active game');
});
