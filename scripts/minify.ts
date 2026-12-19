import { preserveGameLinks } from './game-history.ts';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { minify } from 'html-minifier-terser';
import { transform } from 'lightningcss';

const inlineScriptPattern = /<script\b(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
const contentSecurityPolicyTag = /<meta\b[^>]*content-security-policy[^>]*>/i;
const scriptSourceDirective = /script-src[^;"]*/i;

function inlineScriptHashes(html: string): string[] {
  const hashes: string[] = [];
  for (const [, body] of html.matchAll(inlineScriptPattern)) {
    hashes.push(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
  return hashes;
}

function matchCspHashesToFinalScripts(html: string): string {
  const hashes = inlineScriptHashes(html);
  if (hashes.length === 0) return html;
  return html.replace(contentSecurityPolicyTag, (tag) =>
    tag.replace(scriptSourceDirective, `script-src 'self' ${hashes.join(' ')}`),
  );
}

await preserveGameLinks('build', 'game-history.json');

for (const file of await readdir('build', { recursive: true })) {
  const path = 'build/' + file;
  if (file.endsWith('.html')) {
    const isPreviousEdition = file.startsWith('2025/') || file.startsWith('2026/');
    const inlineScriptsAreHashedInCsp = !isPreviousEdition;
    const html = await readFile(path, 'utf8');
    const minified = await minify(html, {
      collapseWhitespace: true,
      conservativeCollapse: true,
      minifyCSS: true,
      minifyJS: !inlineScriptsAreHashedInCsp,
      caseSensitive: true,
      keepClosingSlash: true,
      removeComments: isPreviousEdition,
    });
    const output = inlineScriptsAreHashedInCsp ? matchCspHashesToFinalScripts(minified) : minified;
    await writeFile(path, output);
  } else if (file.endsWith('.css') && !file.startsWith('_app/')) {
    const code = await readFile(path);
    const result = transform({ filename: path, code, minify: true });
    await writeFile(path, result.code);
  }
}
