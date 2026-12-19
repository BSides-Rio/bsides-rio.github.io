import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const INLINE_EVERY_STYLESHEET_UP_TO_BYTES = 24000;

export default defineConfig({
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
          'default-src': ['self'],
          'script-src': ['self'],
          'style-src': ['self', 'unsafe-inline'],
          'img-src': ['self', 'data:'],
          'object-src': ['none'],
          'base-uri': ['self'],
          'form-action': ['self'],
        },
      },
    }),
  ],
});
