import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  build: { minify: true, cssMinify: true },
  plugins: [
    sveltekit({
      adapter: adapter(),
      preprocess: vitePreprocess(),
      paths: { relative: false },
      // The whole stylesheet is ~10 kB: inlining it removes five render-blocking requests.
      inlineStyleThreshold: 24000,
      prerender: { crawl: false, entries: ['*'] },
    }),
  ],
});
