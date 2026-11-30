# Autosport Awards microsite — notes for Claude

One-page event site for the Autosport Awards. Main business goal: sponsor/partner
leads ("Partner with us"). Second goal: fan vote. Read README.md for setup and deploy.

## Stack (don't add to it without asking)
- Astro 7, Tailwind 4 (`@tailwindcss/vite`, tokens in `src/styles/global.css`), vanilla TS in `<script>` tags.
- Swiper (rails) and GLightbox (gallery), versions pinned exactly in package.json.
- Font: Plus Jakarta Sans Variable only (`@fontsource-variable/plus-jakarta-sans`), self-hosted.
- Content edited by marketing in Pages CMS (`.pages.yml`). Deploy: GitHub Actions → S3 + CloudFront.
- Node 22. No PHP, no MAMP, no React.

## Architecture rules
- **Content lives only in `src/data/*.json`** (one file per section). Never hard-code copy in components or sections.
- **14 components** in `src/components/` (Hero, SectionHeader, StatStrip, VideoFeature, SplitBlock,
  CardGrid, MediaRail, TierCards, LogoWall, Quotes, LeadForm, Accordion, Gallery, CtaBand).
  Variants are props. Only add a component if several sections need it and none of the 14 can do it — ask first.
- `src/sections/*.astro` = one data file + components. No styling logic that belongs in a component.
- `src/data/site.json` → `phase` (announce · voting · show · recap) and `sectionOrder` per phase.
  Current phase: **voting**.
- When a JSON field is added, renamed or removed, update `.pages.yml` in the same change
  (labels and help text in plain language for marketing).

## Brand
- Red `#E30513`, ink `#140405`, maroon `#21080B` / `#2E0C11`. Small red text uses `brand-soft` (#FF5A63) for contrast.
- Headlines: Plus Jakarta 800, uppercase, `head-xl / head-lg / head-md` utilities.
- Placeholders: `[BRACKETS]` in content, or the yellow `placeholder-flag` style. Never invent facts, dates or numbers.

## Performance (non-negotiable)
- Images via `Img.astro` / `Logo.astro` only: WebP, max 4 widths, lazy except the hero poster.
  **No AVIF** (it made builds ~9 min; show-night edits need ~1 min deploys).
- Wrong image paths must fail the build (`src/lib/images.ts`). Keep it that way.
- Video never autoloads except the hero loop (after page load; skipped on reduced motion,
  Data Saver, 2G/3G; paused off screen). Film and clips load on click; one shared player.
- No new third-party scripts or embeds on page load. No YouTube iframes; poster + click if ever needed.

## Accessibility
- Real `<button>` / `<a>` / `<label>`; touch targets ≥ 44px; visible focus; text contrast ≥ 4.5:1.
- Respect `prefers-reduced-motion`.

## Before saying a change is done
1. `npm run build` passes.
2. Look at it with `npm run dev` at desktop (1440px) and phone (390px) widths.
3. No horizontal scroll on mobile (carousels have caused this before).
