# Browser verification

Checked 30 November 2026 on the locally served production build. The development preview uses port 4286. The verification server used port 4287. Both bind to loopback.

## Comparison material

| Capture | Browser viewport |
| --- | --- |
| [Opening choreography](../captures/opening-1440x900.png) and [settled opening](../captures/desktop-1440x900.png) | 1440 × 900 |
| [Split detail lens](../captures/detail-lens-1440x900.png) and [painting-to-map transition](../captures/transition-1440x900.png) | 1440 × 900 |
| [Interactive project](../captures/mapsculpt-1440x900.png) and [editor image](../captures/editor-1440x900.png) | 1440 × 900 |
| [Laptop opening](../captures/laptop-1280x800.png) | 1280 × 800 |
| [Mobile opening](../captures/mobile-390x844.png), [project introduction](../captures/mobile-work-390x844.png) and [map detail](../captures/mobile-map-390x844.png) | 390 × 844 |
| [Narrow mobile opening](../captures/narrow-320x700.png) | 320 × 700 |
| [System reduced-motion opening](../captures/reduced-motion-1440x900.png) | 1440 × 900 |
| [Recorded walkthrough](../captures/field-edition.webm) | 1280 × 800, 25 fps, 21.32 seconds |

The recording opens the lens, moves across the brushwork, turns plates, scrolls through the line study, changes region and metric, visits the genuine editor and export views, then returns to the opening. The screenshots are captured at one image pixel per CSS pixel for direct comparison.

## Checks and results

- **Installation and build.** The project built with strict TypeScript and Vite. A separate clean temporary directory outside the portfolio repository also completed `npm ci --offline` from the cached lockfile dependencies and built successfully.
- **Rendering.** Chromium 156.0.8078.4 rendered the desktop, laptop and mobile captures. Resizing through 801 and 768 pixels also produced no horizontal overflow. WebKit 27.2 passed an additional 390-pixel smoke test for layout, image loading, the lens and the About dialog.
- **Painting.** Previous and next cycled through all three plates in both directions. Pointer movement, keyboard activation, arrow-key panning, Escape and a touch drag were exercised. The lens stayed active through the drag. The original reproduction returned on dismissal.
- **Scroll and motion.** At desktop width, scroll samples at 0, 90, 170, 270 and 370 CSS pixels produced increasing tracing progress. Returning to 170 reproduced the previous value. A fast end-to-top jump restored the original painting. The manual motion setting survived a reload. In system reduced-motion mode the browser reported zero active animations, the tracing was hidden while scrolling and plate selection remained functional.
- **Map.** The specimen contained 19 selectable geographic regions. Selecting Lapland changed the density display to 1.9 residents per square kilometre. Uusimaa displayed 197.5 and a 2000–2024 change of +27.8%. A real pointer click on the Lapland SVG updated the region menu. Both the actual editor image and native export decoded successfully.
- **Navigation and accessibility.** Keyboard navigation reached the skip link. The About dialog closed with Escape and returned focus to its opener. The colophon contained three individual museum-record links. Work and back-to-top navigation reached their targets. The CV and product links pointed to their live destinations. Axe-core reported zero violations in its WCAG 2 A/AA, WCAG 2.1 A/AA and best-practice checks on the desktop opening, mobile opening and colophon.
- **Local assets.** No page or console errors, HTTP error responses or external resource requests were recorded during the instrumented production walkthrough. The linked CV, museum records and live product are external destinations opened by the visitor.

The mobile tests used browser touch emulation. The keyboard checks and automated accessibility scan do not constitute a screen-reader or physical-device audit. [Machine-readable observations](../captures/verification.json)
