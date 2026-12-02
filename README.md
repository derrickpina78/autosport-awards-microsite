# Autosport Awards microsite

One page, built with Astro + Tailwind, edited by marketing in Pages CMS,
deployed to S3 + CloudFront by GitHub Actions.

## Run it locally

Needs Node 22 (see `.nvmrc`). MAMP is not needed.

```bash
npm install
npm run dev        # http://localhost:4321, updates as you save
npm run build      # the exact files that go to S3, in dist/
npm run preview    # serve dist/ locally
```

## How it's put together

```
src/data/          Content. One JSON file per section. This is all marketing edits.
src/data/site.json The phase switch (announce / voting / show / recap) and the
                   section order for each phase.
src/components/    The 14 components. The whole site is built from these.
src/sections/      Each section = one data file + a few components.
src/pages/index.astro  Reads the phase and renders sections in that phase's order.
src/assets/        Photos and logos. Resized to WebP at build time.
.pages.yml         What marketing sees in Pages CMS.
.github/workflows/deploy.yml  Build and publish on every commit to main.
```

### The 14 components

| # | Component | Used by |
|---|-----------|---------|
| 01 | Hero | Hero |
| 02 | SectionHeader | every section |
| 03 | StatStrip | Stats, Coverage |
| 04 | VideoFeature | Film |
| 05 | SplitBlock | Night, Winners features, Event info |
| 06 | CardGrid (category · text · person · case) | Fan vote, Chapters, Hosts, Partner |
| 07 | MediaRail (winner · experience · short) | Winners, Experience, Moments |
| 08 | TierCards | Partner |
| 09 | LogoWall (partners · media) | Partners, Coverage |
| 10 | Quotes (row · single) | Night, Coverage |
| 11 | LeadForm (partner · email) | Partner, Closing CTA |
| 12 | Accordion | Event info |
| 13 | Gallery | Gallery |
| 14 | CtaBand | Closing CTA |

`Img`, `Logo`, the nav, the footer, the sticky mobile bar and the shared clip
player are fixed site parts, not counted in the 14.

**Rule:** a new section is built from these 14. A new component only gets added
when several sections need it and none of these can do the job. Variants are
props, not new components.

### Phases

`src/data/site.json` → `phase`:

- `announce`: hero leads with "Partner with us" and a countdown to the show.
- `voting`: hero leads with "Vote now", fan vote is the second section, cards
  show nominees and Vote buttons. **Current phase.**
- `show`: "Live tonight" badge. Each category shows its winner once `revealed`
  is turned on.
- `recap`: winners everywhere, the film moves up.

The order of sections per phase is in `sectionOrder`. Only developers change that.

## Images

- Photos: `src/assets/images`, logos: `src/assets/logos` (white on transparent PNG).
- The build makes WebP copies at up to 4 widths and only loads them as they
  scroll into view. The hero photo loads first at high priority.
- A wrong image path in a content file **fails the build on purpose**, so a
  broken page never reaches the live site.
- The current photos and logos are stand-ins taken from the 2026 recap deck.
  Confirm usage rights before launch.

## Video

All video stays off this site's hosting:

- Hero loops: MP4 links in `hero.json` (8–12 s, no sound; ≤4 MB desktop, ≤1.5 MB mobile).
  Skipped on reduced motion, Data Saver and 2G/3G; paused when off screen.
- Film and clips: links in `film.json`, `moments.json`, `winners.json`. Nothing
  loads until a visitor presses play. All clips share one player.
- Adaptive streaming (HLS/Mux) can be added inside `VideoFeature.astro` and the
  shared player in `Base.astro` without touching any section.

## Section background photos

Any section except the hero and the closing band can have a photo behind it.
Add a `background` block to that section's file in `src/data/`:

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

## Pages CMS

1. Put this repo in the company GitHub organization.
2. Sign in at pagescms.org with GitHub and open the repo. It reads `.pages.yml`.
3. Invite marketing as **collaborators** by email. They don't need GitHub accounts.
4. Every save is a commit to `main`, which triggers the deploy.

Check after first login: the image fields use `options: { media: images }` /
`{ media: logos }` to pick the right folder. If Pages CMS shows an error on those
fields, see https://pagescms.org/docs/configuration/fields/image/.

## Deploy (S3 + CloudFront)

`.github/workflows/deploy.yml` runs on every push to `main`. One-time setup:

1. Private S3 bucket; CloudFront reads it via Origin Access Control.
2. CloudFront: default root object `index.html`, compression on, a cache policy
   that respects origin `Cache-Control` (e.g. Managed-CachingOptimized).
3. A CloudFront Function that maps `/path` and `/path/` to `/path/index.html`.
4. GitHub OIDC identity provider in IAM + a role only this repo's `main` can
   assume, allowed to `s3:PutObject`/`DeleteObject`/`ListBucket` on the bucket
   and `cloudfront:CreateInvalidation` on the distribution.
5. Repo secret `AWS_DEPLOY_ROLE_ARN`; variables `AWS_REGION`, `S3_BUCKET`,
   `CF_DISTRIBUTION_ID`.

Builds take ~20 s from scratch and a few seconds when the image cache is warm,
so an edit is live in about a minute.

## Before launch

Everything marked `[BRACKETS]` or shown with a yellow label on the page is a
placeholder or an unresolved figure:

- Real dates, then set `datesConfirmed: true`.
- Nominees for each fan-vote category, and the vote site's link names (`slug`).
- Partnership tiers from the sales team.
- Form endpoint (CRM) in `partner.json`, and the email sign-up endpoint.
- Conflicting deck figures: guests (400+ vs 650), social engagements (2.15M vs 500K).
- Quote attributions for the two "Overheard" quotes.
- Production URL in `astro.config.mjs` (`site`).
- 2027 logo (the current one says 2026).
