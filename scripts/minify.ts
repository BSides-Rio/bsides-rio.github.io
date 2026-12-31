import { preserveGameLinks } from './game-history.ts';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { transform } from 'lightningcss';

await preserveGameLinks('build', 'game-history.json');

for (const file of await readdir('build', { recursive: true })) {
  if (!file.endsWith('.css') || file.startsWith('_app/')) continue;
  const path = 'build/' + file;
  const result = transform({ filename: path, code: await readFile(path), minify: true });
  await writeFile(path, result.code);
}
