// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // [PRODUCTION URL] Set this once the domain is decided, so canonical links and social cards are absolute.
  site: 'https://awards.example.com',
  // Every page becomes /page/index.html, which S3 + the CloudFront URL function serve.
  build: { format: 'directory', inlineStylesheets: 'auto' },
  vite: { plugins: [tailwindcss()] },
});
