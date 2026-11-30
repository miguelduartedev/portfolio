# Northbound

A local portfolio prototype for Miguel Duarte. An original lakeside print introduces the engineer, then gives way to a working specimen from his cartography project, MapSculpt.

## Run locally

Use Node.js 22.12 or newer and npm. Development and production previews bind to the loopback interface. Fonts, imagery, map geometry and statistics ship with the project.

```sh
npm ci
npm run dev
```

Open [the development preview](http://127.0.0.1:4178/). In a second terminal, build and preview the production files.

```sh
npm run build
npm run preview
```

The production build is in `dist/`. [Production preview](http://127.0.0.1:4180/)

## Composition and interaction

Miguel’s first name uses the firm vertical strokes of Inter. His surname uses the more fluid italic of Instrument Serif. The crown of a Scots pine balances the name across an open sky. Spruce ink, sage, paper and small rust-coloured marks carry through to the Finland exhibit. The mobile composition stacks the name and reframes the island and the pine around a taller field of water.

- **Survey lens.** Switch it on, then point or tap to inspect the line plate beneath the ink. With the button focused, the arrow keys move the lens. Escape closes it. The drawing follows tonal contours in the artwork. These lines have no elevation units.
- **Approach to the exhibit.** Native scroll moves the near shore more than the fells. A band of linework travels up from the lower edge, followed by warm paper. Its position comes directly from scroll distance, including on the return journey.
- **MapSculpt.** Hover for a temporary regional reading. Click, tap or use the native selector to keep a region selected. Uusimaa, home to Helsinki, is selected on entry. The five inks encode residents per square kilometre of land. The copper outline marks the inspected region. *Original export* opens Miguel’s published Finland map. *About the project* opens Miguel’s account of building MapSculpt. [Project background](https://mapsculpt.net/about)

## Rendering

React and TypeScript manage the controls and accessible HTML. Vite builds a static site. SVG preserves the original regional boundaries at every zoom level. CSS masks handle the lens and scroll sequence, including when GPU rendering is unavailable.

The landscape begins as a responsive WebP image. A small WebGL program loads after first paint. Its control image stores depth in red, open water in green and the mist valley in blue. The shader samples the printed ink at displaced coordinates, with separate wave, wind and mist functions. Pointer tracking uses a mutable view state so it can update between React renders.

The renderer caps its pixel budget, spaces out successive frames and stops drawing offscreen or in a hidden tab. The pause control remembers the visitor’s preference locally. The operating system’s reduced-motion preference disables the shader, scroll transformation and opening animation. The survey lens and project exhibit continue to work. WebGL context loss returns the scene to its static print.

## Sources and licences

- **Northern waters.** The master is an original AI-generated illustration created for this commission with OpenAI image generation. The brief specified a fictional Nordic lake, asymmetric pine framing, rag-paper engraving and an open sky for live type. A custom tonal separation, line study and scene masks were derived for this edition. The master is in `artwork/northern-waters-master.png`, outside the production build. The web plates are in `public/art/`. The commission supplies these assets for the local prototype and assigns no separate public reuse licence.
- **Finland exhibit.** The SVG paths, region names and official export come from Miguel’s MapSculpt project. Boundaries and population density are attributed to Statistics Finland under CC BY 4.0. The print uses 2026 boundaries and 2025 density values. Source records, modifications and attribution are included in [MAP-SOURCES.md](MAP-SOURCES.md).
- **Typography.** Inter and Instrument Serif Italic are self-hosted Latin WOFF2 files, each licensed under the SIL Open Font License 1.1. Annotations use the visitor’s system monospace. The compass and interface marks are original SVGs. [Inter licence](public/fonts/Inter-OFL.txt) · [Instrument Serif licence](public/fonts/InstrumentSerif-OFL.txt)
- **Professional content.** The introduction draws on Miguel’s brief, portfolio and CV. The project description and dates were checked against the product and CV. [Portfolio](https://miguelduartedev.github.io/portfolio/) · [CV](https://flowcv.com/resume/ufj2gfikvl) · [MapSculpt](https://mapsculpt.net/)

## Verification and scope

The production build passed TypeScript checking and Vite bundling. Chromium was used at 1440 × 900, 1280 × 800, 390 × 844 and 320 × 690. Checks covered the opening and settled views, scroll in both directions, viewport resizing, the pointer and keyboard lens, touch placement, the CV destination, work navigation, region values, the original export dialog, Escape, focus return and the keyboard skip link. The portrait interaction path also passed in WebKit 26.5 on macOS.

A saved pause survived reload. Changing the OS preference during the visit removed the renderer. A simulated unavailable WebGL context kept the print and lens usable. An offscreen check recorded zero additional draws over 600 ms. In a 23,100-pixel lake sample, 19,014 pixels changed above a small colour threshold between moving frames and zero changed in the paused sample. These are local browser measurements.

The Chromium run recorded zero application or console errors and zero failed HTTP statuses. Axe reported zero WCAG A/AA violations under its WCAG 2.0 and 2.1 rule sets in the tested desktop and mobile views. Representative captures and a 1280 × 800 WebM walkthrough are in [evidence](evidence/).

The source print supports a shallow virtual camera. A wider camera move would expose missing scenery behind the foreground pine and would require separately drawn foreground and background plates. Physical-device battery use, thermal behaviour and assistive-technology testing remain open. A full MapSculpt case study is future editorial work.

