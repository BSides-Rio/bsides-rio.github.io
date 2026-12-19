import { preserveGameLinks } from './game-history.ts';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { minify } from 'html-minifier-terser';
import { transform } from 'lightningcss';

await preserveGameLinks('build', 'game-history.json');

for (const file of await readdir('build', { recursive: true })) {
  const path = 'build/' + file;
  if (file.endsWith('.html')) {
    const isPreviousEdition = file.startsWith('2025/') || file.startsWith('2026/');
    const inlineScriptsAreHashedInCsp = !isPreviousEdition;
    const html = await readFile(path, 'utf8');
    const output = await minify(html, {
      collapseWhitespace: true,
      conservativeCollapse: true,
      minifyCSS: true,
      minifyJS: !inlineScriptsAreHashedInCsp,
      caseSensitive: true,
      keepClosingSlash: true,
      removeComments: isPreviousEdition,
    });
    await writeFile(path, output);
  } else if (file.endsWith('.css') && !file.startsWith('_app/')) {
    const code = await readFile(path);
    const result = transform({ filename: path, code, minify: true });
    await writeFile(path, result.code);
  }
}
