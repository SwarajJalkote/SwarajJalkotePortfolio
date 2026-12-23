# Portfolio Website Plan: Pixel-Art Japanese Cafe (2D, Single Screen)

## 1. Concept
A non-scrollable, full-viewport, 2D pixel-art Japanese cafe seen from the front. The whole cafe is visible at once. A barista brews coffee in a continuous loop while lo-fi jazz plays (the visitor can play or pause it). Cherry blossom petals fall slowly and one or two cats wander or wait by the pavement. Everything meaningful is clickable and opens a pixel-styled panel.

**Master image (the layout to follow):** [cafe-master-v2.png](../pipeline/reference/cafe-master-v2.png). Earlier versions (`cafe-master.png`, 1365×768, and the isometric `cafe-v1-isometric.png`) were superseded and moved to the archive outside the repo.

![Master cafe scene](../pipeline/reference/cafe-master-v2.png)

## 2. Screen layout (four horizontal layers, back to front)

| Layer | Contents |
|---|---|
| **1. Nav bar** (top) | Pixel-styled bar: About, Skills, Experience, Projects, Links, plus the jazz play/pause button. Mirrors the clickable objects in the scene. |
| **2. Back wall** (top layer of the cafe) | Chalkboard menu (Skills), framed certificates and "Experience" sign, coffee jar shelf, "Links & Socials" board, window with Tokyo Tower and sakura (day/night toggle), paper lanterns, noren curtain, hanging plants. |
| **3. Counter** (middle layer) | Commercial espresso machine, grinder, the barista in a continuous pour-over loop, cups and coffee gear, bean bags, record player, maneki-neko. The tabletop spans the full screen width, with a glass display case of food on it ("desserts" = projects). |
| **4. Street** (bottom layer) | Pavement and road, falling petals (drawn across all layers), red postbox (Contact), A-frame sign, bonsai, 1–2 cats that walk by, sit, or wait for food. |

## 3. Hotspot map (CV content → objects)

| Object | Section | Content |
|---|---|---|
| Barista (stylized, bearded, cap) | About Me | Senior Consultant, 7 yrs, backend, event-driven, cloud-native. Moving toward AI architecture and Evals. |
| Chalkboard menu | Skills | "Menu" categories: Backend (Python, FastAPI, Flask, Django), Data and Streaming (Kafka, Postgres, MySQL, Redis, Snowflake), Cloud and DevOps (AWS, Terraform, Docker, CI/CD), AI (Claude, Evals, Agentic, Context Engineering) |
| Coffee jar shelf, one jar per employer | Experience | Thoughtworks, Pluralsight, Deloitte, TCS. Each opens a timeline card with highlights and metrics. |
| Glass food display case | Projects | Personal projects only, empty for now. Shows an empty-state ("fresh batch baking, open-source projects coming soon") until entries are added. |
| Framed certificates | Certifications | 4 Anthropic Claude certs (Credly), AWS Cloud Practitioner (Credly) |
| Maneki-neko | Impact stats | 90%+, 75%, 60%→95% coverage, 30+ APIs, as a count-up |
| "Links & Socials" board | Links | LinkedIn, X, Credly, GitHub, resume download |
| Red postbox / A-frame sign | Contact | Email and message links |
| Window | Easter egg | Day/night toggle |
| Noren curtain | Languages | Hindi, English, Marathi |
| Cats | Easter egg | Click or tap to "feed" them (hearts and a meow) |
| Record player / nav button | Audio | Play/pause jazz |

### Master image hotspot map
Approximate boxes in the 1365×768 master image (x1,y1 → x2,y2). Store them as percentages so they scale. Refine them once the layers are cut.

| Hotspot | Box | Opens |
|---|---|---|
| Nav tabs: About / Skills / Experience / Projects / Links & Contact | y 15–55; x 238–886 | Same panels as the objects below |
| Jazz BGM play/pause | 1050,15 → 1340,55 | Toggles audio |
| "About Me" sign and entrance | 108,218 → 285,260 (sign), 40,190 → 400,600 (door) | About Me |
| Barista | 590,310 → 705,470 | About Me (short bio) |
| Skills chalkboard | 428,213 → 538,372 | Skills |
| Experience sign and certificate frame | 565,235 → 680,340 | Experience timeline and certifications |
| Coffee jar shelf | 690,235 → 885,340 | Experience (one jar per employer) |
| Maneki-neko | 535,415 → 590,495 | Impact stats |
| Record player | 893,355 → 975,430 | Jazz play/pause |
| Glass food case | 755,472 → 975,578 | Projects ("dishes") |
| Projects notice board (right wall) | 1245,283 → 1330,440 | Projects |
| Projects stand (street) | 415,510 → 555,675 | Projects |
| Laptop on counter | 1105,430 → 1195,495 | Links (GitHub, LinkedIn, X, Credly) |
| Open book | 1200,465 → 1255,498 | Resume / CV download |
| Red postbox | 320,435 → 395,665 | Contact (email) |
| Signpost | 90,500 → 170,680 | Quick nav |
| Lounge area with bean bags | 1000,190 → 1240,440 | Languages and "Now" (currently building/learning) |
| Cats | 835,585 → 1050,680 | Easter egg: feed them (hearts, meow) |

### Fixes needed in the master image
- The Experience wall sign reads "Expensse" and "Certificate" is cut off. Fix them in the image or overlay real text.
- The chalkboard lists only six skills. The full list goes in the panel.
- There is no "Links & Socials" board in this version, so Links live on the laptop and the nav.

## 4. Tech plan
- **Rendering:** the master image is AI-generated pixel art, so it is not on a true pixel grid. Don't use integer-scale rendering. Use a 16:9 stage (`object-fit: contain`, letterboxed with the wall/pavement colour) scaled to the viewport with `image-rendering: pixelated` or smooth scaling, whichever looks better. `overflow: hidden`, no scroll. Hotspots are percentage-positioned over the stage.
- **Animated media:** the generated video ([cafe-master-v2-source.mp4](../pipeline/reference/cafe-master-v2-source.mp4), processed by the pipeline into the files in `src/media/`) animates the whole scene, so it becomes the live background. See section 5 for the pipeline and the issues found. The HTML nav bar, hotspots, panels and audio sit on top of it.
- **Stack:** Vite + TypeScript, with plain DOM/CSS for the stage, nav, hotspots and panels (no PixiJS needed now that the video carries the animation). Add a small canvas layer only if extra petals or the day/night tint are wanted later.
- **Optional code-driven extras:** a few petals over the panels, hearts when a cat is clicked, hover pulses on hotspots.- **Audio:** the video's own audio track is stripped. Jazz is a separate royalty-free loop (verify the license) controlled by the nav Play/Pause button. Autoplay is blocked until a user gesture, so default to paused. Remember the choice in `localStorage`.
- **Interaction:** hover outline and cursor change on hotspots, click opens a panel, Esc closes it.
- **Accessibility and fallbacks:**
  - Keyboard-focusable hotspots, plus a hidden, semantic HTML list of all content for screen readers and SEO.
  - `prefers-reduced-motion` pauses animation and petals.
  - Phones in portrait get a "rotate your device" hint plus a simple 2D list fallback.
- **Content:** all text lives in a single `content.json`, separate from the scene code.
- **Hosting:** GitHub Pages from a separate repo, `SwarajJalkote.github.io`, first (free `github.io` address), then a custom domain later. See [BUILD_SPEC.md](./BUILD_SPEC.md) for the build contract and phases.

### Phases (status as of 2026-12-23)
1. Prepare the video: loop fix, watermark removal, web encodes, poster (section 5). **Done.**
2. Scaffold the stage: video background, real HTML nav, percentage hotspots with hover labels. **Done.**
3. Tab screens in the shared design language (section 6), starting with Experience timeline. **Done.** About, Skills, Experience (timeline), Projects (empty state) and Links, with hash routes.
4. Audio, certifications with Credly badges, deep links, polish. **Done.** Jazz toggle, badges committed, cats easter egg, first-visit hint, CV download.
5. Accessibility, mobile fallback, performance and deploy. **Done in code, not yet deployed.** List mode, reduced motion, hidden semantic content, meta tags, Lighthouse 1.0 in all four categories (desktop). The deploy workflow is written but has not run.

### Implementation notes (where the build differs from this plan)
- The site is built in this repo (`SwarajJalkotePortfolio`) rather than a separate `SwarajJalkote.github.io` repo. Moving it later is a copy, with no code change (`base` is `/`).
- Nav tabs are links (they drive hash routes), not an ARIA tablist. Tabs: About, Skills, Experience, Certifications, Projects, Links & Contact.
- **Archive (2026-12-23):** files the site does not use were moved out of the repo into `../SwarajJalkotePortfolio-archive/` (see its README.txt): `reference/final/` (identical to `src/media/`), the two superseded art files, the Three.js experiment folder (327 MB with its `node_modules`) and the `experiment/threejs` branch as a git bundle. The pipeline inputs (`pipeline/reference/cafe-master-v2.png` and `cafe-master-v2-source.mp4`) stay. They are still in git history until a fresh repo or another history rewrite.
- **Review round 3, publish readiness (2026-12-23):** every item from the "what makes it worth publishing" list that does not need your input is built. Home screen: name plate (name, headline, "Say hello" to Contact, "Plain page" link) that never covers a hotspot; an opening state while the video loads. About: Impact stats with count-up. Projects: three CV-based selected-work case studies (problem, approach, result), then personal projects. Plain page (`plain.html`, canonical to the cafe), `404.html`, `sitemap.xml`, Apple touch icon, and a social image re-rendered with the site fonts and cropped below the baked-in nav. Links panel: privacy line, last-updated month (build date) and the keyboard tip. Number keys 1-6 open tabs. Lights (day/night) easter egg on the hanging lamps. The garbled "CERTIFICATES" wall tag is fixed in the video and poster by the pipeline. Tests now also run on WebKit, Firefox, iPhone 14 and Pixel 7 profiles, which found and fixed a Firefox bug (it shrank the stage by about 1.7%). Not built, on purpose: analytics (the spec forbids trackers), a "Pause scene" toggle, extra cat reactions.
- **Review round 2 (2026-12-23):** the 4K video is used on any screen with 1080p or more of device pixels (unless data-saver or a connection slower than 4g). Clicking "Cafe Portfolio" in the nav goes home, like the close button (in list mode it shows the first tab at the top). Thoughtworks shows one combined client engagement.
- **Review round 1 (2026-12-23):** body font changed from Silkscreen to VT323 (Silkscreen stays for short display titles only), because paragraphs were unreadable. Certifications moved out of Skills into their own tab with a table (`#certifications`). The nav shows only "Play"/"Pause" (no "Jazz BGM" label; it stays as the accessible name). Hotspots cut from 18 to 9, one per destination, so Projects, About and the like are no longer clickable in several places; the table in section 3 is the original idea, `src/content/hotspots.json` is the truth. Skills extended from the CV (Jupyter, Poetry, ZooKeeper, PWA, Jira, Confluence, craft and core skills). The Links panel no longer repeats the email (it only appears under Contact).
- **Rotate pop-up (2026-12-23):** shown only on touch screens held upright (`(orientation: portrait) and (hover: none) and (pointer: coarse)`), so a narrow desktop window never gets it. 5 px blur, light dim, pixel card, focus moves to the button, the page behind is `inert`, Esc or "Continue anyway" dismisses for the visit, and turning the phone sideways removes it (turning back asks again). Tested on iPhone 14 (WebKit) and Pixel 7 (Chromium) profiles.
- **Resume update (2026-12-23):** content now follows the latest resume: six skill groups exactly as listed, the new summary, six bullets each for TCS, Deloitte and Pluralsight, four for the Thoughtworks engagement (client still anonymised, no phone number), education grades (CGPA 8.82, aggregate 74.24%), AWS Cloud Practitioner issued 31 Jul 2025. Open questions for the author are listed under "Still open".
- **Production review (2026-12-23):** a two-axis review (standards and spec) found the client and middle name written as literals in three test files; they now come only from a git-ignored `.denylist.txt` or the `CLIENT_DENYLIST` secret, and CI fails if neither is set. Hardening: storage access is wrapped (private mode and blocked storage no longer throw), the jazz track keeps waiting for a real gesture after a refused autoplay, the video loading label clears when both sources fail, and the timeline wheel handler only captures the wheel when it moves. Every visible label now lives in `content.json` under `ui.labels` (a unit test fails if one reappears as a literal in `src`). Small cleanups: design tokens for the chalkboard, an `svg()` helper, one narrow-breakpoint constant in `mode.ts`, CI retries, and video-pipeline caches keyed by upscale factor.
- **Smoother navigation (2026-12-23):** panels ease in and now slide away on close (180 ms, then removed; a quick reopen drops the old one), tab content fades in on every switch, in-panel and list-mode scrolling is smooth, nav tags lift and fade on hover, and the timeline marker, video fade and night mode use eased transitions instead of stepped ones. `prefers-reduced-motion` turns all of it off (animations, transitions and smooth scrolling).
- **Easier contact (2026-12-23):** the Contact card shows the address as plain text (one click selects it all), a "Send an email" button (mailto, for visitors with a mail app) and a "Copy address" button with a "Copied!" confirmation. If the browser blocks the clipboard, the address is selected and a short message says to copy it by hand. The address is still added by JS only, never written into the static HTML.
- **Projects carousel (2026-12-23):** Selected work and Personal projects stay together in one Projects window, and each section is now a carousel (previous/next buttons, "2 of 3" counter, arrow keys, swipe on touch; off-screen slides are inert). Both lists are shown newest first, sorted by a new `year` field on every case study and personal project (the latest year the work covers), so new entries can be added in any order. Selected work is now Thoughtworks 2026, Pluralsight 2025, Deloitte (FIX to Protobuf) 2023.
- **Footer lines removed from the Links panel (2026-12-23):** the privacy, last-updated, keyboard-tip and music lines are gone from the cafe (the first-visit hint still shows the click-around tip). The plain page footer keeps privacy, last updated and the music credit, which CC BY 4.0 requires.
- **Night mode (2026-12-23):** the lamps now switch to a real night scene instead of a CSS darkening filter. The author generated a night still from the day poster; `pipeline/make-night.py` turns it into a night poster and 1080p/4K night loops by applying the day-to-night lighting change to every frame of the day videos (so petals, steam, the barista and the loop point all carry over), and removes the generator's sparkle. The night media loads lazily on first use. Limits: the night look is whatever the still shows (a fairly mild night), moving objects are lit like their surroundings rather than separately, and the night loops are re-encoded from the day loops (one extra lossy generation).
- **Leaner About, no brand button (2026-12-23):** the "Cafe Portfolio" button is gone from the nav (home is the close button, Esc, or clicking outside the panel). About now has a lead line, one two-sentence paragraph, four impact numbers and four quick facts (experience, location, languages, degree). The "now" list, the companies and Claude-certification facts and the separate Languages and Education sections were dropped from the tab; the CV keeps full education and languages.
- **Day and night follow the clock (2026-12-23):** the cafe opens in night mode from 19:00 to 06:00 by the visitor's local time and switches by itself when the boundary passes (also re-checked when a sleeping tab wakes). Clicking the lamps overrides it for the rest of the visit; a layout change (phone rotation, resize) hands control back to the clock. Night visitors download both the day and the night video (the day one is the fallback and is paused once the night one plays). The hours are constants in `src/lib/daytime.ts`.
- **Security review (2026-12-23):** one medium finding (the CV PDF leaked the client and middle name and was not scanned) and six low ones, all fixed: PDF text and metadata scan in the build scan, a generated anonymised CV, CSP and referrer meta tags (built pages only), a link scheme allowlist, validated Credly downloads (host, redirect, PNG signature, size), workflow actions pinned to SHAs, write permissions only on the deploy job, Dependabot, and `npm ci --ignore-scripts` with `npm audit signatures`.
- Tests: Vitest for logic, Playwright against the built site. A scan fails the build on phone-number patterns and on any term in a private client denylist.
- Jazz track chosen: "Smooth Lovin" by Kevin MacLeod (CC BY 4.0), re-encoded to 1.4 MB. Attribution is shown in the plain page footer; see [ASSET_LICENSES.md](./ASSET_LICENSES.md).
- Content additions: optional `shortName` on companies (timeline labels), `ui.hint`, `ui.meow` and `ui.credits`.
- Budgets met: JS plus CSS about 15 KB gzipped, poster 247 KB, each 1080p video encode under 2 MB (4K ones about 3.5 MB, loaded only on large or dense screens), jazz 1.4 MB.

## 5. Video → website pipeline

### What the video contains (checked)
| Property | Finding | Consequence |
|---|---|---|
| Format | 1280×720, 24 fps, 10.03 s, H.264, 4.4 MB | Same 16:9 aspect as the master image, so the hotspot percentages carry over. 720p will look soft on large screens. |
| Loop | First and last frames differ (SSIM 0.948: cats and petals move) | A plain `loop` attribute pops at the seam. Fix with a crossfade (below). |
| Baked-in UI | The nav bar is part of the video | Cover it with a real HTML nav bar (crisp text, working links) of the same look. |
| Watermark | Gemini sparkle at the bottom right of the road | Remove with `delogo` or crop slightly. Verify on the final export. |
| Audio | Has a stereo AAC track | Strip it. Use a separate jazz file with the Play/Pause button. |
| Camera | Small drift between frames | Keep hotspot boxes a bit generous, and don't align tiny targets pixel-exactly. |
| Cats | They move around | Use one wide cat hotspot (835–1050 × 585–680 in master coordinates). |
| Baked-in text | Signs and chalkboard are part of the video | Fixed in the final video by pasting clean text regions (see "Final video (v2, done)"). |

### Prepare the assets (first attempt, superseded by "Final video (v2, done)" below)
Seamless 9 s loop (1 s crossfade of the tail into the head), no audio, plus web encodes. Tested with a static ffmpeg build: about 1.1 MB MP4 and 0.9 MB WebM, loop-seam SSIM improved to 0.969.
```bash
ffmpeg -i cafe-master-source.mp4 -an -filter_complex \
"[0:v]delogo=x=1200:y=655:w=70:h=50,split=3[a][b][c];\
[a]trim=1:9,setpts=PTS-STARTPTS[m];\
[b]trim=9:10,setpts=PTS-STARTPTS[t];\
[c]trim=0:1,setpts=PTS-STARTPTS[h];\
[t][h]xfade=transition=fade:duration=1:offset=0[x];\
[m][x]concat=n=2:v=1:a=0[v]" -map "[v]" \
-c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart cafe-loop.mp4
ffmpeg -i cafe-loop.mp4 -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 cafe-loop.webm
```
The commands above work on the current 720p video and stay as the fallback. The final video is regenerated (next section), so the crossfade should no longer be needed.

### Final video (v2, done)
The still was fixed ([cafe-master-v2.png](../pipeline/reference/cafe-master-v2.png)) and a second video was generated from it ([cafe-master-v2-source.mp4](../pipeline/reference/cafe-master-v2-source.mp4), still 1280×720 with audio). What I found, and what the pipeline does about it:

| Finding | Result |
|---|---|
| Still 720p | Upscaled 2× with Real-ESRGAN (`realesr-animevideov3`, runs locally in about 1 minute), then scaled to 1920×1080. Cleaner outlines than a plain Lanczos resize. |
| Small text is garbled by the video model ("EXFERIENEE", "Pyfhon", broken tags and board text). Upscaling can't recover it | Crisp regions of the clean still are pasted over every frame (chalkboard, Experience sign, tags and certificate frame, signpost, right-wall Projects board). The regions avoid anything that moves. No text overlay is needed in the page. |
| Gemini sparkle watermark, bottom right | Removed (2026-12-23). `delogo` only blurred it into a grey smear, so `pipeline/make-logo-patch.py` now rebuilds the kerb: the star's shape is replaced row by row with the clean kerb on either side, with the kerb's grain added back. One patch is pasted over every frame, and the poster has its own preset. Side effect: a short stone joint in the video's kerb is slightly shorter. |
| Loop seam (first vs last frame SSIM 0.961) | 1 s crossfade of the tail into the head. SSIM 0.976 after, with only a faint cat-tail ghost mid-fade. |

Outputs in `src/media/` (the copy in `reference/final/` was archived because it was identical): `cafe-loop.mp4` (1.7 MB), `cafe-loop.webm` (1.6 MB), both 1920×1080, 24 fps, 9 s, no audio, and `cafe-poster.webp` (247 KB). Rebuild them with [pipeline/build-cafe-video.sh](../pipeline/build-cafe-video.sh), which needs ffmpeg and the Real-ESRGAN ncnn macOS build.

If the video is regenerated again, re-check the patch regions in that script, because they are tied to the positions in this composition.

### 4K variant (done, optional)
`src/media/cafe-loop-4k.webm` (3.4 MB) and `cafe-loop-4k.mp4` (3.7 MB), 3840x2160, 9 s, no audio. Built with `TARGET=2160 pipeline/build-cafe-video.sh`: the 720p source is upscaled exactly 3x with Real-ESRGAN, the same text patches are pasted (scaled 2x), then encoded. It is an AI upscale, not lossless: edges are somewhat crisper than the 1080p files, but no real detail is added. For genuinely sharper video, regenerate the source at a higher native resolution and re-run the script.

The site picks it whenever the stage covers 1920+ device pixels (a 1080p screen or better, including dense laptop screens), the user has not asked to save data and the connection is not reported slower than 4g (`src/stage/variant.ts`). Everyone else downloads only the 1080p files. The choice is made when the video is mounted.

### Using it in the page
- `<video autoplay muted loop playsinline preload="auto" poster="cafe-master.png">` with WebM first and MP4 as fallback. The poster gives an instant first paint and covers iOS Low Power Mode, where autoplay can be blocked.
- Stage: 16:9 container, `object-fit: contain`, letterboxed with a wall/pavement colour. No page scroll.
- Hotspots: absolutely positioned buttons using percentages from the table in section 3, with hover outline and a pixel-font label tooltip.
- When a tab screen opens, the video keeps playing behind it, slightly dimmed. The barista and cats stay alive.
- `prefers-reduced-motion`: show the poster only. Offer a "Pause scene" toggle.
- Quality: the final video is 1080p (decided), with a target of about 3–4 MB per encode. Until it's ready, the 720p version can stand in.

## 6. Tab screens and design language
Every tab opens a full-screen panel over the live cafe. The panel and the nav share one visual system, taken from the image.

- **Style tokens:** cream paper (nav bar and panel body), dark-wood frames and borders, teal for accents (noren, tiles), warm lantern gold for highlights, red (postbox) only for small emphasis. Sample the exact hex values from `cafe-master.png` when scaffolding and keep them in CSS variables.
- **Font:** Silkscreen everywhere (nav, panels, labels, buttons), as decided. It is built on an 8 px grid, so use sizes that are multiples of 8 (8, 16, 24) to keep it crisp, keep paragraphs short, and use letter-spacing and line-height generously. If long text turns out hard to read, we revisit the body font only.
- **Components:** wooden tab buttons with an active state, cream cards with a dark-wood border and hard pixel shadow, chalkboard-style blocks for skills, small pixel icons. No smooth gradients or rounded modern UI.
- **Behavior:** open with a short slide/fade, Esc or a close button returns to the cafe, tabs switch in place, URL hash per tab (`#experience`) so the browser back button and shared links work. The page itself never scrolls. Long content scrolls inside the panel.

### Content source
All text for the tabs lives in [src/content/content.json](../src/content/content.json): profile, UI strings, About, Skills (chalkboard and groups), Experience (companies and Thoughtworks stages), Projects (empty), Certifications and Links. It is first-pass copy marked `DRAFT`. Every section has a `_review` note saying what to revisit, and keys starting with an underscore are notes that the site must not render. When the copy is approved, rename it to `content.json` and drop the notes.

### Tabs
| Tab | Layout |
|---|---|
| **About** | Short bio card, "now" line (building and learning), languages, education (B.E. Information Technology, Prof. Ram Meghe Institute of Technology & Research, 2016–2019; Diploma in Information Technology, Government Polytechnic, Washim, 2013–2016), quick facts. |
| **Skills** | Chalkboard "menu" with grouped items (Backend, Data and Streaming, Cloud and DevOps, AI, Craft). Certifications sub-section (below). |
| **Experience** | Own full tab screen with a moving timeline (below). |
| **Projects** | Personal projects only, shown as a "display case" grid of dish cards (problem, approach, stack, repo link). Empty for now: the tab shows a pixel empty-state ("fresh batch baking, open-source projects coming soon"). Work highlights stay in Experience. Adding an entry to `projects.json` (name, summary, stack, repo URL, optional demo URL) makes it appear, with no code change. |
| **Links & Contact** | Link cards for the items in "Links" below (laptop and postbox hotspots open this). Resume download is the open book. |

### Experience timeline
- Horizontal wooden rail with a lantern or coffee-cup node per role, oldest to newest: TCS (2019) → Deloitte (2022) → Pluralsight (2023) → Thoughtworks (2025–26).
- It moves: drag, arrow keys, mouse wheel or prev/next buttons slide the rail, and the active node scales up and expands into a card. A small marker (a coffee drop or the cat) travels along the rail between nodes.
- Each card shows the role, dates, location, domain, 3–4 highlights with metrics, and skills tags.
- Thoughtworks is one node containing its engagements as a mini sub-timeline, with no client or product names (see "Thoughtworks engagements" below).
- On narrow screens, switch to a vertical timeline.

### Thoughtworks engagements (client-anonymous copy)
**Update 2026-12-23:** the four stages below are now combined into one engagement, "Client A: a CloudOps company" (Aug 2025 - Dec 2026), with its highlights merged into bullets. The client description is based on public information about what the company does (a CloudOps platform for enterprise IT teams and managed service providers, covering operations, security, cost and billing on AWS and multicloud) and does not name the company. The table is kept as the source of the merged wording.

All client work appears under Thoughtworks. Never show the client or product name (including "MSP" and any client-specific project names). Describe it as a cloud management software provider ("Technology - Software and Infrastructure", as in the CV). The truncated CV sentences are simply dropped, so no information is guessed.

| Stage | Dates | Copy |
|---|---|---|
| **Platform Engineering Pods** | Sep–Dec 2026 | Scaled a cloud billing platform into a policy-driven billing management system (Python, SQLAlchemy, MySQL, AWS). Built the services behind pricing plans and pricing rules: CRUD APIs, discovery pipelines, service catalog synchronization, and asynchronous batch rule deployment with execution tracking, failure reporting and automated retries. Implemented pricing validations across multiple scopes (rate rounding, conflict detection, free-tier policies). |
| **AWS Platform Engineering Extension** | Apr–Sep 2026 | Delivered three zero-to-one capabilities for the platform: billing transfer, pricing plans and custom line items, covering the full backend lifecycle, event-driven discovery, cost summary APIs and automated account association. Extended the cost-reporting pipeline with 18 additional attributes, built aggregation for six AWS security posture metrics, and enabled customer-managed cost report integrations for enterprise onboarding. |
| **AWS Pod Extension** | Jan–Mar 2026 | Resolved a critical workload-execution bottleneck (33,000+ uncontrolled Lambda/ECS invocations, ~90% database CPU) with a queue-driven execution-control architecture: concurrency throttling, customer-level fairness, automated retries and failure recovery. Built foundational backend services, APIs and data models under strict TDD with AI-assisted workflows. |
| **AWS Pod** | Aug–Dec 2025 | Backend engineering on AWS (Python, SQLAlchemy, MySQL): event-driven microservices, application execution flows, API design, TDD and production release practices, laying the foundations for scalable multi-tenant workloads. (Merges the Developer, Infrastructure Engineer and "held for projects" entries, whose dates overlap.) |

Grade: Senior Software Engineer (public title, decided 2026-12-23), Hyderabad, India, for all stages.

### Certifications
- Lives in the Skills tab as a sub-section, and the framed certificate on the wall deep-links to it (`#skills/certifications`).
- Source: the public Credly profile `https://www.credly.com/users/swaraj-jalkote.8e293837/badges/credly`. Its public JSON (`.../badges.json`) currently returns four badges, all issued by Anthropic:

  | Badge | Issued | Expires |
  |---|---|---|
  | Claude Certified Architect - Professional | 2026-11-01 | 2027-11-01 |
  | Claude Certified Architect - Foundations | 2026-11-14 | 2027-11-14 |
  | Claude Certified Developer - Foundations | 2026-11-15 | 2027-11-15 |
  | Claude Certified Developer - Professional | 2026-12-19 | 2027-12-19 |

  The CV says three Anthropic certifications, so the CV can be updated to four.
- A build-time script (for example `scripts/fetch-credly.mjs`) reads that JSON and writes the certification entries and downloads the badge images into the site's assets. Badge images are served locally rather than hotlinked, and no request to Credly is needed at page load. Each entry:
  ```json
  { "name": "Claude Certified Architect - Professional", "issuer": "Anthropic",
    "issued": "2026-11-01", "expires": "2027-11-01",
    "verifyUrl": "https://www.credly.com/badges/<id>/public_url", "badgeImage": "assets/badges/<id>.png" }
  ```
- Each badge image appears in a pixel-framed card with a "Verify" link, so the cards match the design (Credly's iframe embed wouldn't).
- AWS Cloud Practitioner is a separate public Credly badge: `https://www.credly.com/badges/0e00c231-66b3-40c4-a9c8-8b0a19faa9dd/public_url` (page confirmed live). Add it with the same card format. Its image can be taken from the page's `og:image` at build time.
- API Designer (API Academy): removed from the site on 2026-12-23, because the latest resume does not list it.

### Links
| Link | URL |
|---|---|
| GitHub | https://github.com/SwarajJalkote |
| LinkedIn | https://www.linkedin.com/in/swaraj-jalkote/ |
| Credly profile | https://www.credly.com/users/swaraj-jalkote.8e293837/badges/credly |
| Email | swarajjalkote98@gmail.com (`mailto:` link; consider building the address in JS to reduce scraping) |
| Resume | `Swaraj_Jalkote_CV_2026-12-22.pdf` (Thoughtworks CV, decided). Copy it into the site's assets when scaffolding. |

The phone number in the old resume is not published.

## 7. Image-generation prompts

### 7a. Master scene (front view, flat 2D)
> Pixel art scene, 16-bit style, flat front-facing side view (no isometric, no perspective), a cozy Japanese kissaten cafe filling the whole frame, 16:9. Four horizontal bands. Top: a slim dark-wood navigation bar. Upper cafe wall: cream plaster with dark timber beams, a black chalkboard menu with tech skills written in chalk (Python, AWS, Kafka, Terraform, Docker, Git), a wooden shelf of labeled coffee bean jars, framed certificates, a small wooden board reading "Links & Socials", paper lanterns, a teal noren curtain, hanging plants, a large window showing a pink sakura and Tokyo Tower skyline. Middle: a wooden counter spanning the full width of the screen, with a commercial espresso machine and grinder, a bearded barista in a cap and black apron pouring water over a pour-over dripper, cups and coffee gear, burlap bean bags, a vinyl record player, a maneki-neko lucky cat, and a glass display case on the counter filled with cakes and pastries. Bottom: a stone pavement and a road, a red Japanese postbox, a small A-frame chalkboard sign, a bonsai, and two cats (one walking, one sitting and waiting for food). Cherry blossom petals falling softly across the whole scene. Warm golden-hour palette with teal accents, limited color palette, crisp hard pixel edges, no anti-aliasing, no blur, no real brand logos.

### 7b. Layer and sprite prompts (fallback only, if the full-scene video doesn't work out)
- **Back wall only:** same style, wall, shelves, chalkboard, window, no counter, no barista.
- **Counter only:** full-width wooden counter with espresso machine, grinder, cups, bean bags, display case, empty space for the barista.
- **Street only:** stone pavement, road, postbox, A-frame sign, bonsai, no cats.
- **Barista sprite sheet:** "Pixel art sprite sheet, 8 frames, side-on bearded barista in a cap and black apron pouring water from a gooseneck kettle into a pour-over dripper, loopable, identical canvas size per frame, flat green background."
- **Cat sprite sheet:** "Pixel art sprite sheet, orange-and-white cat, rows: walk cycle (6 frames), sit and tail swish (4 frames), sleep (2 frames), meow (3 frames), flat green background."
- **Petals:** a small sheet of 3 petal sprites in 4 rotation frames.

Negative prompt, if supported: photorealistic, 3D render, perspective, anti-aliased blur, watermark, clutter, extra text.

### 7c. Loop video prompts (used for the generated video)
Use `cafe-master.png` as the first frame and ask for one region at a time, with a locked camera and a seamless loop.
- **Barista:** "Seamless 6-second loop, locked camera, pixel art, the bearded barista slowly pours water from the gooseneck kettle over the pour-over dripper, steam rising from the espresso machine, nothing else moves."
- **Cats:** "Seamless loop, locked camera, the calico cat sits and swishes its tail, the orange cat on the right breathes and blinks, nothing else moves."
- **Ambience:** "Seamless loop, locked camera, cherry blossom petals falling slowly, lanterns flicker softly, the record player spins, nothing else moves."
- Export on a flat or transparent background if the model allows it, otherwise crop to the region boxes above.

## 8. Decisions and open questions

### Decided
- Regenerate the video with the same first and last frame (no crossfade).
- Final video at 1080p.
- Font: Silkscreen.
- Fix the "Experience" sign typo in the image and regenerate.
- Site lives in a separate repo (`SwarajJalkote.github.io`), hosted on GitHub Pages first, custom domain later. Vite + TypeScript, no UI framework.
- Certifications come from the public Credly profile, fetched at build time (AWS Cloud Practitioner has its own public Credly badge).
- Jazz: royalty-free track. Candidates are Pixabay Music or the Free Music Archive. Choose one when scaffolding and record its license and any required attribution in the repo.
- Projects: personal projects only. The tab ships empty with an empty-state and fills from `projects.json` once projects are open-sourced.
- Links and resume: listed in the "Links" table in section 6. Resume is the Thoughtworks CV only.
- Barista: generic character for now. It can be changed later by regenerating the image and video.
- Metrics: only high-level details, taken from the CV (already public). No client names or client-specific detail; client work is shown under Thoughtworks only.
- Truncated CV entries: no longer needed. The cut-off sentence fragments are dropped from the site copy.

### Still open (for you)
Search the repo for `PLACEHOLDER:` to find the code-side items.

**Before launch**
- [ ] Add real projects, ideally one on AI or Evals (a small open-source eval project or a write-up). Selected work is drafted from the CV, personal projects are empty. This is the biggest gap in the positioning.
- [ ] CV PDF: generated from the site's anonymised text (`npm run cv:pdf`). Swap in a designed export if you like (it is scanned). The old copies that named the client were stripped from history on 2026-12-23; publish the scrubbed history (a clean copy was prepared), not the old one.
- [x] Public title: "Senior Software Engineer" everywhere (decided 2026-12-23).
- [ ] Review all copy in `src/content/content.json` (notes tagged `REVISIT:`), including the drafted case studies, then remove the `_review` notes. The CV says three Anthropic certifications and the site says four (Credly shows four): update the CV, or tell me to use three.
- [x] Real-device checks: dropped by the author (2026-12-23). Instead, a touch screen held upright gets a pop-up asking for landscape over a softly blurred page; "Continue anyway" keeps the list layout.
- [ ] Confirm the jazz track and attribution, or swap it (update `ASSET_LICENSES.md` and `ui.credits.music`).
- [ ] Add a CI secret `CLIENT_DENYLIST` (comma separated client and product names). A local, git-ignored `.denylist.txt` already runs the scan on this machine.
- [ ] Deploy: `main` is pushed. Set Pages source to "GitHub Actions", check that the workflow ran (not verifiable from here), then re-run Lighthouse on the live URL.

**Content decisions**
- [x] Resume vs site, decided 2026-12-23: the role is "Senior Software Engineer"; the `OpenAI API*` asterisk is ignored for now (the author will change it on the resume later, then the site follows); the API Designer card is removed; the AWS Cloud Practitioner date is 31 Jul 2025, as on the resume. The badge still has no expiry date on the site.
- [x] Source of truth: the latest resume (`SwarajJalkoteResume.pdf`, Dec 2026) is now the source of truth for skills, summary, experience, certifications and education. Pinned by `tests/unit/resume.test.ts`. The Thoughtworks CV and older resume are no longer used.
- [x] Pluralsight dates: Sep 2023 to Jul 2025, confirmed by the latest resume.
- [x] API Designer certificate: removed from the site (not on the latest resume).

**Later / optional**
- [ ] Custom domain `swarajjalkote.dev` (in code, done): `site.url` drives the canonical and Open Graph tags, sitemap, robots and `CNAME`. Left: DNS records and the Pages custom-domain setting, then "Enforce HTTPS".
- [ ] Link the live site from the GitHub profile README.
- [ ] If the video is ever regenerated, re-check the patch regions, the wall-tag box and the sparkle presets in `pipeline/build-cafe-video.sh` and `pipeline/make-logo-patch.py`. `tests/e2e/watermark.spec.ts` fails if the sparkle comes back.
- [ ] Optional: a "Pause scene" toggle for reduced-motion users, and a seamless jazz loop (MP3 encoder padding may leave a tiny gap).
