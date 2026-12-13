import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { match } from '../src/params.ts';

async function publishedPaths() {
  const run = execFileSync(
    'gh',
    [
      'run',
      'list',
      '--workflow',
      'pages.yml',
      '--branch',
      'main',
      '--status',
      'success',
      '--limit',
      '1',
      '--json',
      'databaseId',
      '--jq',
      '.[0].databaseId',
    ],
    { encoding: 'utf8' },
  ).trim();
  if (!run) throw new Error('No successful deployment found');

  const directory = await mkdtemp(join(tmpdir(), 'bsides-pages-'));
  try {
    execFileSync('gh', ['run', 'download', run, '--name', 'github-pages', '--dir', directory]);
    return execFileSync('tar', ['-tf', join(directory, 'artifact.tar')], { encoding: 'utf8' })
      .split('\n')
      .filter((path) => path.endsWith('/__data.json'))
      .map((path) => path.split('/').at(-2) ?? '');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

const published = process.argv.includes('--published');
const paths: string[] = published
  ? await publishedPaths()
  : JSON.parse(await readFile('game-history.json', 'utf8')).slice(-1);
const games = paths.filter(match);
if (games.length !== 1) throw new Error('Expected exactly one game in the build');
console.log((published ? 'https://bsides.rio.br' : '') + '/' + games[0] + '/');
