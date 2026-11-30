# The Northern Atlas · A Living Cartographic Landscape

An independent four-chapter portfolio for Miguel Duarte. Start with the engraved coastline of Scandinavia, travel into a Finnish lake painting, inspect a contemporary map of Finland, and arrive on a veranda above the inner Oslofjord.

## Run locally

From the repository root, with Node.js 22 and npm installed:

```sh
cd portfolio-explorations/northern-atlas-v2
npm ci
npm run dev
```

Open [the exhibition on port 4332](http://127.0.0.1:4332/northern-atlas-v2/). To run the production bundle, use `npm run build` followed by `npm run preview`. [Production-build preview on port 4333](http://127.0.0.1:4333/northern-atlas-v2/)

## The exhibition

| Chapter | Composition and movement |
| --- | --- |
| I · The Atlas | A crop of Mitchell’s 1850 Scandinavian sheet establishes the full field. Barlow Condensed carries the name on two offset lines. An independently turning compass and isolated Scots pine occupy the margins. The opening lettering rises into view while the visitor already has access to navigation. |
| II · Into the North | The atlas retreats left as a cut following Finland’s western shoreline uncovers Gallen-Kallela’s painted lake from the opposite side. Järnefelt’s painted pine crosses the cut. The bank and its reflection share a matte and can move against the sky. |
| III · The Cartographer | The coast trace turns horizontally and lifts the new exhibition paper through the water. A moving regional plate overtakes the grid and bilingual lettering. Select any of 19 regions by pointer or the labelled keyboard menu. Each selection recolours the path, repositions its leader and reports its 2025 population density. |
| IV · Beyond the Horizon | The paper recedes along a diagonal edge into Sohlberg’s *Summer Night*. Separate fjord, woodland and veranda planes approach their original registration. Lisbon and Helsinki mark Miguel’s professional journey. The CV, GitHub and email links sit in the foreground. |

The program reads native scroll position into one progress value between 0 and 3. There is one sticky viewport and three SVG clipping paths in normalised coordinates. CSS applies distinct translations, scale and rotation to each plane. A passive scroll listener schedules at most one animation frame. Scroll, resize and tab-visibility listeners share that scheduler and clean up on unmount. The settled compositions and the return journey use the same progress function.

The cut is a symbolic link between cartography and painting. Its profile comes from sampled western extents of the regional paths, including the archipelago. The woodland, lake and Oslofjord in the paintings retain the artists’ own geography. The rose and registration marks are contemporary instrument drawings. No generative imagery or three-dimensional terrain renderer was used.

## Review

[Desktop sequence](evidence/desktop-sequence.jpg) · [Portrait sequence](evidence/mobile-sequence.jpg) · [First passage, 25%](evidence/transition-25.jpg) · [50%](evidence/transition-50.jpg) · [75%](evidence/transition-75.jpg) · [Lake to work](evidence/lake-to-work.jpg) · [Work to evening](evidence/work-to-horizon.jpg)

[Forward walkthrough](evidence/forward.webm) · [Reverse walkthrough](evidence/reverse.webm) · [Source and licensing register](ASSET_CREDITS.md) · [Visitor colophon](public/credits.html) · [Prints and transparent engraving](evidence/print-sources.jpg) · [Source paintings](evidence/painting-sources.jpg) · [Painted matte inspection](evidence/painting-alpha.jpg) · [Before and after](evidence/painting-preparation.jpg)

[Browser, accessibility and frame-pacing report](docs/verification.md) · [Decoded video frames](evidence/recording-frames.jpg) · [Reduced-motion sequence](evidence/reduced-motion.jpg)

## Access and limits

The chapter controls and links to Work and Experience jump directly to settled compositions. Inactive content is inert. With reduced motion or the motion control switched off, scroll position selects still plates. The no-JavaScript version presents four illustrated chapters in reading order with direct professional links.

The portrait layout uses a separate map plate and smaller raster sources. An individual pine and part of the veranda take up more of the view as the composition narrows. The original usable lake crop is 957 × 877 px, so some enlarged brushwork looks soft. Where foregrounds move away, the newly visible brushwork comes from adjacent paint in the same source. The exhibition compresses the real-world geography into four separate artistic views.

## Preview isolation

The branch preview command builds this folder only for Vercel Preview deployments of `codex/northern-atlas-v2`. It serves the exhibition at `/northern-atlas-v2/` and the evidence at `/northern-atlas-v2/review/`. Every other environment executes the production repository’s normal `npm run build`. The branch starts at production commit `3cf46ada5be0d1dc67ffacdb7dc2352a495445a5`.
