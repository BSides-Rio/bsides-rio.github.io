import { glob, readFile } from 'node:fs/promises';
import stylelint from 'stylelint';

const styleBlock = /(<style\b[^>]*>)([\s\S]*?)<\/style>/;

// Blank lines stand in for the markup above the block, so reported line numbers match the component.
function sassOf(component: string): string {
  const match = styleBlock.exec(component);
  if (!match) return '';
  const linesAbove = component.slice(0, match.index + match[1].length).split('\n').length - 1;
  return '\n'.repeat(linesAbove) + match[2];
}

let problems = 0;
for await (const file of glob('src/**/*.{scss,svelte}')) {
  const source = await readFile(file, 'utf8');
  const code = file.endsWith('.svelte') ? sassOf(source) : source;
  if (!code.trim()) continue;
  const { results } = await stylelint.lint({ code, codeFilename: file.replace(/\.svelte$/, '.scss') });
  for (const { line, column, text } of results.flatMap(({ warnings }) => warnings)) {
    problems++;
    console.error(`${file}:${line}:${column} ${text}`);
  }
}
if (problems) process.exitCode = 1;
else console.log('All Sass passes Stylelint.');
