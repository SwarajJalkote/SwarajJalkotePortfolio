# Asset licenses

| Asset | Source | License | Notes |
|---|---|---|---|
| `src/media/jazz.mp3` | "Smooth Lovin" by Kevin MacLeod ([incompetech.com](https://incompetech.com)), album "Teh Jazzes" | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Re-encoded to 96 kbps MP3 (metadata stripped) to fit the 3 MB budget. Attribution is shown in the plain page footer (`ui.credits.music` in `content.json`). PLACEHOLDER: confirm this is the track you want, or swap it for another royalty-free loop and update this row and `ui.credits.music`. |
| `src/fonts/silkscreen-*.woff2` | Silkscreen by Jason Kottke, via `@fontsource/silkscreen` | SIL OFL 1.1 | Self-hosted. Display titles only (panel title, brand, chalkboard title). |
| `src/fonts/vt323-400.woff2` | VT323 by Peter Hull, via `@fontsource/vt323` | SIL OFL 1.1 | Self-hosted. Body and UI text. |
| `src/media/cafe-loop-4k.{webm,mp4}` | 4K AI upscale (Real-ESRGAN, BSD-3-Clause tool) of the same generated video | Project-owned | Served on screens with 1080p or more of device pixels. |
| `src/media/cafe-*.{webm,mp4,webp}`, `public/og-image.png` | AI-generated art and video from this project's pipeline (see `PORTFOLIO_PLAN.md`) | Project-owned | `og-image.png` is a 1200x630 crop of the poster. |
| `public/assets/Swaraj_Jalkote_CV_2026-12-22.pdf` | Generated from the site's own plain page by `npm run cv:pdf` | Yours | Anonymised stopgap. The original Thoughtworks CV is no longer in the site, but remains in git history. |
| `src/media/badges/*.png` | Credly public badge images | Issuer trademarks | Downloaded by `npm run fetch:badges`; shown only as proof of the earner's own credentials. |
| `src/media/cafe-night-*`, `pipeline/reference/cafe-night-still.png` | Night version of the cafe | AI-generated (Gemini) edit of the day picture, then relit video built by `pipeline/make-night.py` | Same terms as the day media above. The generator's sparkle watermark is removed by the pipeline. |
