# Autosport Awards microsite

A one-page event site for the Autosport Awards, built with Astro 7 and Tailwind 4.
It has two jobs: bring in **sponsor/partner leads**, and drive the **fan vote**.

All copy, images and settings live in JSON files under `src/data/`. Code only
decides how things look, so most changes are a JSON edit.

---

## Run it locally

Needs **Node 22**. No PHP, MAMP or database.

```bash
npm install        # once, or after package.json changes
npm run dev        # http://localhost:4321, updates as you save
npm run build      # builds the finished site into dist/
npm run preview    # serves dist/ locally, exactly as it will go live
```

Before calling a change done:

1. `npm run build` passes. It stops on purpose if an image path is wrong or a
   setting has a bad value, with a message naming the file.
2. Look at it with `npm run dev` at desktop (1440px) and phone (390px) widths.
3. On a phone width, check there's no sideways scrolling. Carousels have caused
   this before.

---

## Launch / deploy

`npm run build` writes the whole site to `dist/`: one HTML page plus
`_astro/` (CSS, JS, images, fonts) and `video/`. Any static host can serve it.

### Today: Netlify

The project is linked to a Netlify site (the link is stored in `.netlify/`).

```bash
npm run build
npx netlify deploy --prod      # uploads dist/ and makes it live
```

`netlify deploy` does **not** build first, so always run `npm run build` before
it. Use `npx netlify deploy` without `--prod` to get a private preview link.

### Today: Dreamhost

Upload **only the contents of `dist/`** to the site folder:

```bash
npm run build
rsync -avz --delete dist/ derpinmotor@iad1-shared-e1-16.dreamhost.com:/home/derpinmotor/autosportawards.derrickpina.com/
```

> ⚠️ Never rsync the project root (`.`). That publishes `.git/`, `src/`, and
> the private SSH key `dreamhost-git-key` to the open web.

### Planned production: S3 + CloudFront (not set up yet)

There is no GitHub Actions workflow in the repo yet. When it's added
(`.github/workflows/deploy.yml`), it should build on every push to `main` and
sync `dist/` to S3. One-time AWS setup:

1. A private S3 bucket that CloudFront reads through Origin Access Control.
2. CloudFront: default root object `index.html`, compression on, a cache policy
   that respects origin `Cache-Control` (e.g. Managed-CachingOptimized).
3. A CloudFront Function that maps `/path` and `/path/` to `/path/index.html`.
4. A GitHub OIDC identity provider in IAM, plus a role that only this repo's `main`
   can assume. It needs `s3:PutObject`, `DeleteObject` and `ListBucket` on the
   bucket, and `cloudfront:CreateInvalidation` on the distribution.
5. Repo secret `AWS_DEPLOY_ROLE_ARN`; variables `AWS_REGION`, `S3_BUCKET`,
   `CF_DISTRIBUTION_ID`.

A build takes about 20 seconds from scratch, so a content edit can be live in
about a minute. That matters on show night.

### Video files are not in git

`*.mp4`, `*.mov`, `*.m4v` and `*.webm` are in `.gitignore` because they're too
big for git. `npm run build` still copies `public/video/` into `dist/video/`, so
**Netlify and rsync deploys include the video.** A git-based deploy (the
Dreamhost git remote, or a future GitHub Action) will **not**: upload video
separately, or host it on a CDN and put the full URL in the JSON.

### Set before launch

- `site` in `astro.config.mjs`: the production URL (needed for social cards and
  canonical links). It's currently `https://awards.example.com`.

---

## How it's organized

```
src/
  data/              CONTENT. One JSON file per section, plus site.json.
  data/site.json     Phase switch, section order per phase, dates, links, logos, SEO.
  pages/index.astro  Reads the phase, renders the sections in that phase's order,
                     builds the nav, and applies section background photos.
  sections/          One file per section: loads its JSON, arranges components.
  components/        The 14 building blocks, plus small helpers (Img, Logo, SectionBg).
  layouts/Base.astro Page shell: <head>, fonts, header + nav, footer, shared clip player.
  lib/images.ts      Finds images by their JSON path; a wrong path fails the build.
  lib/rail.ts        Shared carousel (Swiper) set-up for every carousel.
  styles/global.css  Brand colours, fonts and shared utility classes.
  assets/images/     Photos. Resized to WebP at build time.
  assets/logos/      Logos (white on transparent PNG).
public/
  video/             Large video files, served as-is (not in git).
  favicon.png
```

### Sections

Each section id appears in `site.json` → `sectionOrder`, matches a file in
`src/data/<id>.json`, and is drawn by `src/sections/<Name>Section.astro`.

| id | What it is | Main components |
|---|---|---|
| `hero` | Logo, date/venue pill, intro line, countdown, background photo/video | Hero |
| `info` | "2027 event info": venue, date, dress code, FAQ | SplitBlock, Accordion |
| `partner` | Partner pitch: 2026 case studies, 2027 tiers, contact panel | CardGrid, TierCards, LeadForm (contact) |
| `vote` | Fan vote logo and category cards with Vote buttons (carousel) | CardGrid (carousel) |
| `chapters` | The award chapters | CardGrid |
| `lookback` | "Looking back at 2026" heading that opens the recap part | SectionHeader |
| `film` | The sales sizzle video (poster + play) | VideoFeature |
| `night` | About the 2026 night | SplitBlock, Quotes |
| `powerindex` | "The power index": notable guests from 2026 | SplitBlock |
| `winners` | 2026 winners carousel (optional spotlight blocks via `features`) | MediaRail |
| `hosts` | Hosts | CardGrid |
| `experience` | The guest experience | MediaRail |
| `moments` | "Overheard at the Awards" short clips | MediaRail |
| `gallery` | Photo gallery with lightbox | Gallery |
| `coverage` | Coverage numbers, media logos, quotes | StatStrip, LogoWall, Quotes |
| `partners` | Partner logos | LogoWall |
| `stats` | Standalone numbers strip | StatStrip |
| `cta` | Closing quote band with email sign-up | CtaBand, LeadForm (email) |

**To hide a section**, remove its id from the current phase's list in
`sectionOrder`. **To reorder**, reorder the list. The nav links (Event Info,
Partners, Fan Vote, The Awards, Looking Back) follow the page order on their own,
and only appear when their section is on the page.

### Phases

`site.json` → `phase` switches the whole page between four states. Each phase has
its own section list in `sectionOrder`.

| Phase | What changes |
|---|---|
| `announce` | Countdown to the show. |
| `voting` | **Current phase.** Fan vote logo, Vote buttons and notes on category cards. |
| `show` | "Live tonight" badge in the hero, no countdown. Each category shows its winner once its `revealed` is `true`. |
| `recap` | Winners shown on every category; no countdown. |

The countdown only runs when `datesConfirmed` is `true` in `site.json`.

### The 14 components

| # | Component | Variants (props) | Used by |
|---|---|---|---|
| 01 | Hero | optional headline, badge, countdown, `scrim` | Hero |
| 02 | SectionHeader | align, size, eyebrow/action slots | most sections |
| 03 | StatStrip | 3–4 numbers | Stats, Coverage |
| 04 | VideoFeature | poster + play-in-place | Film |
| 05 | SplitBlock | image left/right, custom media | Night, Event info, Power index, Winners features |
| 06 | CardGrid | category · text · person · case; `layout="carousel"`; `mobile="scroll"` | Fan vote, Chapters, Hosts, Partner |
| 07 | MediaRail | winner · experience · short | Winners, Experience, Moments |
| 08 | TierCards | | Partner |
| 09 | LogoWall | partners · media | Partners, Coverage |
| 10 | Quotes | row · single (set in Bitter italic) | Night, Coverage |
| 11 | LeadForm | partner (form) · email (sign-up) · contact (steps + email button) | Partner, Closing CTA |
| 12 | Accordion | | Event info |
| 13 | Gallery | | Gallery |
| 14 | CtaBand | | Closing CTA |

These are shared helpers, not counted in the 14:

- `Img` and `Logo` handle all images.
- `SectionBg` draws section background photos.
- The header, nav, footer and shared clip player live in `Base.astro`.

**Rule:** build new sections from these 14. Add a component only when several
sections need it and none of these can do the job (ask first). New variants are
props, not new components.

---

## Common edits

### Text and images

Edit the section's JSON in `src/data/`. Image paths look like
`/src/assets/images/name.jpg` and must match a real file, or the build stops.

**Placeholders:** wrap unconfirmed copy in `[BRACKETS]`. A few fields show a
yellow label on the page (for example a `flag` on a stat, or an attribution that
starts with `[`). Never invent facts, dates or numbers.

### Section background photos

Any section except the hero and the closing band can have a photo behind it.
Add a `background` block to that section's JSON:

```json
"background": {
  "image": "/src/assets/images/venue-roundhouse.jpg",
  "align": "center",
  "scale": "cover",
  "scrim": 60,
  "fade": true
}
```

| Setting | Options | What it does |
|---|---|---|
| `image` | a path in `src/assets/images/` | The photo. A wrong path stops the build. |
| `align` | `center` (default) · `top` | Which part of the photo stays in view when it's cropped. |
| `scale` | `cover` (default) · `contain` | `cover` fills the section and crops; `contain` shows the whole photo. |
| `scrim` | `0`–`100` (default `60`) | Dark overlay strength. Higher = easier to read text. |
| `fade` | `true` (default) · `false` | Fades the photo into the page colour at the bottom, like the hero. |

The photo replaces the section's usual background colour. Remove the block to go back.

### Hero

`hero.json`:

- `poster`: the background photo.
- `scrim`: `0`–`100`, extra darkening on top of the built-in fade.
- `headline`: leave it empty to let the logo be the page's main heading.
- `videoDesktop` / `videoMobile`: optional background loops.

The date and venue in the pill come from `site.json` (`showDateLabel`, `venueLabel`).

### Partner contact

The partner panel is an email link, not a form.

- **Wording:** under `contact` in `partner.json` (title, steps, button, email
  subject and pre-filled body).
- **Address:** `partnerEmail` in `site.json`. The footer's Contact link uses it too.
- **Placeholder flag:** a yellow label shows while the address ends in `example.com`.
- **Switching back to a form:** the old form settings are still under `form`. Use
  `variant="partner"` in `PartnerSection.astro` and set a form-service or CRM URL
  in `form.endpoint`.

### Images

- Photos go in `src/assets/images/`, logos in `src/assets/logos/`.
- The build makes WebP copies at up to 4 widths. Images load lazily, except the
  hero photo and hero logo.
- **No AVIF:** it made builds take ~9 minutes.
- Nominee card photos are cropped to **16:10**. Supply at least 1600×1000 with
  the subject centred.
- The current photos and logos are stand-ins from the 2026 recap deck. Confirm
  usage rights before launch.

### Video

- **Film (sizzle):** `film.json` → `src`. The file is
  `public/video/asa2026-sales-sizzle.mp4` (1080p H.264, ~57 MB, 1:53). It loads
  only when someone presses play, plays in place, and pauses when scrolled away.
- **Hero loops:** `hero.json` (8–12 s, no sound; ≤4 MB desktop, ≤1.5 MB mobile).
  They load after the page and are skipped on reduced motion, Data Saver and slow
  connections.
- **Clips** (`moments.json`, `winners.json`): open in one shared player on click.
- **Re-exporting video:** use MP4 / H.264 / AAC with "fast start" (web optimized)
  on, so it starts playing before it has fully downloaded.

### Fonts

- **Plus Jakarta Sans Variable** for everything, except quotes in
  **Bitter Variable** (italic only).
- Both are self-hosted through `@fontsource-variable`, with versions pinned
  exactly in `package.json`.

---

## Rules worth knowing

See `CLAUDE.md` for the full list. The ones that bite:

- **Content only in `src/data/*.json`.** Don't hard-code copy in components.
- **Performance:**
  - No new third-party scripts or embeds on page load.
  - No YouTube iframes.
  - Images only through `Img` / `Logo`.
- **Accessibility:**
  - Real buttons and links.
  - Touch targets of 44px or more.
  - Visible focus.
  - Text contrast of 4.5:1 or more.
  - Respect reduced motion.
- **Brand colours:**

  | Colour | Hex |
  |---|---|
  | Red | `#E30513` |
  | Ink (page background) | `#140405` |
  | Maroon (section backgrounds) | `#21080B`, `#2E0C11` |

  Small red text on dark backgrounds uses `brand-soft` (`#FF5A63`).

---

## Content editing (Pages CMS): not set up yet

The plan is for marketing to edit the JSON through Pages CMS. That needs a
`.pages.yml` describing each file's fields, which **doesn't exist yet**. Once it's
written:

1. Put the repo in the company GitHub organization.
2. Sign in at pagescms.org with GitHub and open the repo.
3. Invite marketing as collaborators by email. They don't need GitHub accounts.
4. Every save is a commit to `main`. It goes live once the deploy workflow exists.

When a JSON field is added, renamed or removed, update `.pages.yml` in the same
change.

---

## Before launch checklist

Everything marked `[BRACKETS]` or shown with a yellow label on the page is a
placeholder or an unresolved figure.

**Content to supply or confirm:**

- **Partnership email:** `partnerEmail` in `site.json` is still `partnerships@example.com`.
- **Fan vote:** nominees for each category, and the vote site's link names (`slug`).
- **Partnership tiers:** from the sales team.
- **Email sign-up endpoint** for the closing band. That section is currently
  hidden in the voting phase.
- **Conflicting deck figures:** guests (400+ vs 650), social engagements (2.15M vs 500K).
- **Power index:** Jean Todt's role reads "Former FIA Principal". Confirm the wording.
- **FAQ answers** in `info.json`.
- **"Overheard" quote attributions** in `coverage.json`.

**Technical set-up:**

- **Production URL** in `astro.config.mjs` (`site`).
- **Sizzle video** is uploaded with the deploy, or hosted on a CDN.
- **Photo and logo usage rights** confirmed.
