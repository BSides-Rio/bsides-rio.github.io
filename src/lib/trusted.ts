type Policy = { createHTML(html: string): unknown };
type Factory = { createPolicy(name: string, rules: { createHTML(html: string): string }): Policy };

export const CONTENT_POLICY = 'site-content';
/** A tripwire for our own Markdown, not a sanitizer: it only looks inside tags, so prose is free. */
const executable =
  /<(script|iframe|object|embed)\b|<[^>]*\son\w+\s*=|<[^>]*\s(href|src|action)\s*=\s*["']?\s*javascript:/i;

export function assertInert(html: string) {
  if (executable.test(html)) throw new TypeError('Content cannot carry scripts');
  return html;
}

const policy = (globalThis as { trustedTypes?: Factory }).trustedTypes?.createPolicy(CONTENT_POLICY, {
  createHTML: assertInert,
});

/** Marks HTML rendered from our Markdown at build time as safe for `{@html}` under Trusted Types. */
export const trusted = (html: string) => (policy ? policy.createHTML(html) : assertInert(html)) as string;
