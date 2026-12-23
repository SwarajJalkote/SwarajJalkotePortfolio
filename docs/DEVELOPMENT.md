# Development notes

How the site is built, tested and regenerated. The short version is in the [README](../README.md); the build contract is
[BUILD_SPEC.md](./BUILD_SPEC.md) and the design decisions, pipelines and open items are in [PORTFOLIO_PLAN.md](./PORTFOLIO_PLAN.md).
Content lives in `src/content/content.json` and hotspot boxes in `src/content/hotspots.json`. Keys starting with `_` in the
JSON files are notes and are never rendered. Every unfinished item in code is tagged `PLACEHOLDER:` or `REVISIT:`.

## Features

- **Home screen:** a looping cafe video (WebM, then MP4; 4K on 1080p-or-better screens, 1080p otherwise) behind a real HTML nav bar and a name plate with a "Say hello" button and a "Plain page" link. An opening label shows until the video plays.
- **Hotspots:** ten, one per destination, each on the object that names it (about sign, chalkboard, experience sign, certificates, projects stand, postbox, open book for the CV, record player for jazz, lamps for day and night, cats to feed). Hover and focus show a label, and `?debug=hotspots` draws every box.
- **Tabs:** About (with impact numbers that count up), Skills, Experience (draggable timeline, one anonymised client engagement), Certifications (table with Credly badges), Projects (selected work, then personal projects), Links & Contact. Hash routes such as `#links/contact`, Esc to close, focus trap, back and forward work.
- **Extras:** jazz play and pause (remembered), feed-the-cats hearts, day and night that follows the visitor's clock (night 19:00 to 06:00, switching live) with the lamps as a manual override, number keys 1 to 6 for the tabs, a first-visit hint.
- **Fallbacks:** under 768 px wide or in portrait the site becomes a scrolling list with the poster as header and no video. On a touch screen held upright a pop-up asks for landscape over a softly blurred page ("Continue anyway" or Esc keeps the list; it goes away when the phone is turned, and asks again if turned back). Reduced motion shows the poster only. Hidden semantic HTML for screen readers and crawlers, `plain.html` (a fast printable version), `404.html`, `sitemap.xml`, Open Graph image and touch icon.
- **Security:** a strict Content-Security-Policy meta tag on every built page (own origin only, no inline script or style), a referrer policy, a URL allowlist for every link (`src/lib/url.ts`), no third-party requests, SHA-pinned GitHub Actions with read-only default permissions, Dependabot, and installs without package scripts plus a registry signature check in CI.
- **Type:** VT323 for reading, Silkscreen for short display titles, both self-hosted.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server. Add `?debug=hotspots` to see hotspot boxes |
| `npm run build` | Typecheck and production build into `dist/` |
| `npm run preview` | Serve the build on port 4173 |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Playwright tests against the built site |
| `npm run lint` | ESLint |
| `npm run brand:assets` | Re-render `public/og-image.png` and `apple-touch-icon.png` with the site fonts (commit the result) |
| `npm run pipeline:label` | Re-render `pipeline/cert-label.png`, the clean wall-tag text used by the video pipeline |
| `npm run cv:pdf` | After `npm run build`: print the plain page to the downloadable CV PDF (commit the result) |
| `npm run fetch:badges` | Download Credly badge images into `src/media/badges/` (run by hand, commit the result) |

Needs Node 22.18 or newer (24 recommended), because the scripts run TypeScript directly.

## Layout

```
docs/        BUILD_SPEC.md, PORTFOLIO_PLAN.md, ASSET_LICENSES.md and these notes
pipeline/    how the video, night scene and poster are made (reference/ holds the source stills and video)
public/      files copied as they are: icons, social image, noscript.css, the CV PDF
scripts/     small TypeScript tools: Credly badges, CV PDF, brand assets, wall-tag label
src/         the site: stage, ui, audio, lib, content (content.json, hotspots.json, semantic.ts), styles, media
tests/       unit (Vitest) and e2e (Playwright, run against the built site)
index.html, plain.html, 404.html   the three pages Vite builds
```

## Video pipeline

`pipeline/build-cafe-video.sh` turns the generated 720p video and the clean still into the site's media:
Real-ESRGAN upscale, crisp text patches pasted over the garbled signs, a clean "CERTIFICATES" wall tag, a
generator-sparkle (watermark) fix, a 1 s crossfade for a seamless loop, then WebM, MP4 and the WebP poster.

```bash
ESRGAN_DIR=/path/to/realesrgan-ncnn-vulkan FFMPEG=/path/to/ffmpeg PYTHON=/path/to/python \
  TARGET=1080 pipeline/build-cafe-video.sh pipeline/reference/cafe-master-v2-source.mp4 pipeline/reference/cafe-master-v2.png /tmp/out
# TARGET=2160 builds the 4K files (cafe-loop-4k.*)
```

Needs ffmpeg (libx264, libvpx-vp9, libwebp), Python 3 with `opencv-python-headless` and `numpy`, and the Real-ESRGAN
ncnn build. The sparkle is removed by `pipeline/make-logo-patch.py` (it rebuilds the kerb under the star instead of
blurring it), and `tests/e2e/watermark.spec.ts` fails if it ever comes back. If the video is regenerated, re-check the
patch boxes and presets in those two files.

### Night mode

The cafe opens at night between 19:00 and 06:00 by the visitor's own clock and switches by itself at those times
(`src/lib/daytime.ts`). Clicking the lamps takes over for the rest of the visit. The e2e tests pin the clock to midday
(`tests/e2e/base.ts`), so they pass whatever time they are run.

The lamps toggle a real night scene: `src/media/cafe-night-poster.webp` and `cafe-night-loop(-4k).webm/.mp4`. They are
built by `pipeline/make-night.py` from the finished day media and one AI-generated night still
(`pipeline/reference/cafe-night-still.png`, an edit of the day poster with the same layout). The change in lighting between the two
stills is applied to every frame of the day videos, so the night scene keeps all of the day animation, text and loop point.
The night files are only downloaded the first time the lights go off, start at the day video's position, and only one
video plays at a time. With reduced motion only the night poster is shown.

```bash
FFMPEG=/path/to/ffmpeg python3 pipeline/make-night.py --day-poster src/media/cafe-poster.webp \
  --night-still pipeline/reference/cafe-night-still.png --video src/media/cafe-loop.mp4 \
  --out src/media/cafe-night-loop --poster-out src/media/cafe-night-poster.webp
# 4K: --video src/media/cafe-loop-4k.mp4 --out src/media/cafe-night-loop-4k --crf-mp4 24 --crf-webm 34
```

Needs Python 3 with `numpy`, `opencv-python-headless` and `pillow`. To change the look of night, generate a new night
still (prompts: see the notes in the plan), replace the reference file and re-run both commands.

## Testing

Unit tests cover content integrity, routing, dates, count-up, shortcuts, audio, the 4K choice and the semantic HTML.
The Playwright suite runs every journey on Chromium, the core journeys on WebKit (Safari's engine) and Firefox, and
the phone layout on iPhone 14 and Pixel 7 profiles. A guard test fails if any visible label is hard-coded in `src` instead of `content.json` (`ui.labels`). Build scans fail on phone-number patterns, client names and the
middle name anywhere in the built output, including the text and metadata inside the PDF. CSP tests fail on any policy
violation across all tabs, the plain page and the 404 page, and check that an injected inline script is blocked.

## Client-name scan

The e2e suite fails if the built output contains a phone number pattern or any term from the
`CLIENT_DENYLIST` environment variable (comma separated) or a git-ignored `.denylist.txt` (one term per line).
