import type { ImageMetadata } from 'astro';

// Every image under src/assets, keyed by the path the CMS writes into the JSON
// files (e.g. "/src/assets/images/hero-stage.jpg").
const all = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/**/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

/** Look up an image by its CMS path. A wrong path fails the build on purpose. */
export function getImage(path: string): ImageMetadata {
  const found = all[path];
  if (!found) {
    throw new Error(`Image not found: "${path}". Check the path in src/data.`);
  }
  return found.default;
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
