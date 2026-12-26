import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { ANALYTICS_ORIGIN } from './src/lib/privacy.ts';
import { CONTENT_POLICY } from './src/lib/trusted.ts';

const INLINE_EVERY_STYLESHEET_UP_TO_BYTES = 24000;

export default defineConfig({
  envPrefix: 'PUBLIC_',
  build: { minify: true, cssMinify: true },
  plugins: [
    sveltekit({
      adapter: adapter(),
      preprocess: vitePreprocess(),
      paths: { relative: false },
      inlineStyleThreshold: INLINE_EVERY_STYLESHEET_UP_TO_BYTES,
      prerender: { crawl: false, entries: ['*'] },
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['none'],
          'script-src': ['self'],
          'style-src': ['self', 'unsafe-inline'],
          'img-src': ['self', 'data:'],
          'font-src': ['self'],
          'media-src': ['self'],
          'connect-src': ['self', ANALYTICS_ORIGIN],
          'base-uri': ['none'],
          'form-action': ['none'],
          'require-trusted-types-for': ['script'],
          'trusted-types': ['svelte-trusted-html', CONTENT_POLICY],
        },
      },
    }),
  ],
});
