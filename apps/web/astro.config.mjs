import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://dreamoftheholyhimalayas.com',
  output: 'hybrid',
  // Build the responsive image set at build time. The Workers runtime has no
  // sharp, so the CDN service is the option that actually works when deployed;
  // imageService 'compile' would emit /_astro/*.avif that the worker cannot make.
  adapter: cloudflare({
    imageService: 'compile',
  }),
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  // The dev toolbar adds its own <h1> elements to the document, which breaks
  // heading locators in the Playwright suite. Tests assert on the page, not on
  // dev-only chrome.
  devToolbar: { enabled: process.env.E2E !== '1' },
  build: {
    inlineStylesheets: 'auto',
  },
});
