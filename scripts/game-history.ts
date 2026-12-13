import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { match } from '../src/params.ts';

export async function preserveGameLinks(build: string, historyFile: string) {
  const ids = (await readdir(build)).filter(match);
  const active = [];
  for (const id of ids) {
    const files = await readdir(join(build, id));
    if (files.includes('__data.json')) active.push(id);
  }
  if (active.length !== 1) throw new Error('Expected one active game');
  const current = active[0];
  let history: string[] = [];
  try {
    history = JSON.parse(await readFile(historyFile, 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  if (!Array.isArray(history) || !history.every((id) => typeof id === 'string' && match(id))) {
    throw new Error('Invalid game history');
  }
  const notice = await readFile('content/game/expired.html', 'utf8');
  const previous = new Set([...history, ...ids]);
  previous.delete(current);
  for (const id of previous) {
    const directory = join(build, id);
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, 'index.html'), notice);
  }
  await writeFile(historyFile, JSON.stringify([...previous, current]));
}
