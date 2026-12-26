import { afterEach, expect, it, vi } from 'vitest';
import { assertInert, CONTENT_POLICY, trusted } from '../src/lib/trusted.ts';

afterEach(() => vi.unstubAllGlobals());

it('passes our Markdown through', () => {
  const html =
    '<h2>Online = bom</h2><p>JavaScript: o lado bom, onde = aqui</p>' +
    '<p><a href="https://example.com/?on=1&amp;src=javascript:x">javascript: href= onclick=</a></p>';
  expect(trusted(html)).toBe(html);
});

it.each([
  '<script>1</script>',
  '<SCRIPT src=x>',
  '<iframe src=x>',
  '<object data=x>',
  '<embed src=x>',
  '<img src=x onerror=alert(1)>',
  '<img src=x onerror = alert(1)>',
  '<a href="JavaScript:alert(1)">x</a>',
  "<a class=x href = ' javascript:alert(1)'>x</a>",
  '<img src=javascript:alert(1)>',
  '<img/src=x/onerror=alert(1)>',
  '<svg/onload=alert(1)>',
  '<a/href=javascript:alert(1)>',
  '<form action="javascript:alert(1)">',
  '<div class="a" onclick="x()">',
])('rejects %s', (html) => expect(() => trusted(html)).toThrow('Content cannot carry scripts'));

it('goes through its own policy in browsers with Trusted Types', async () => {
  const createPolicy = vi.fn((_: string, rules: { createHTML(html: string): string }) => ({
    createHTML: (html: string) => ({ trusted: rules.createHTML(html) }),
  }));
  vi.stubGlobal('trustedTypes', { createPolicy });
  vi.resetModules();
  const fresh = await import('../src/lib/trusted.ts');
  expect(fresh.trusted('<p>oi</p>')).toEqual({ trusted: '<p>oi</p>' });
  expect(createPolicy.mock.calls[0][0]).toBe(CONTENT_POLICY);
  expect(CONTENT_POLICY).toBe('site-content');
  expect(assertInert('a')).toBe('a');
});
