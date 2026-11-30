# Northbound — Field Edition

Miguel Duarte’s engineering portfolio opens on a pine above Lake Pielinen. A split detail lens puts Järnefelt’s brushwork beside a contemporary line study of the same patch of paint. As the visitor scrolls, the painting becomes a drawing and the drawn regions of Finland take on their data colours.

## Run locally

From this project directory, with Node.js and npm installed, run the following commands. Development and production checks were run with Node 24.

```sh
npm ci
npm run dev
```

Open [the development preview](http://127.0.0.1:4286/). The server binds to loopback. Its fixed port lets the other Northbound experiment run independently.

```sh
npm run build
npm run preview
```

The second command serves the compiled `dist` directory at [the production preview](http://127.0.0.1:4287/). All artwork, type, map geometry, observations and product images ship with the build.

## Explore

- **Inspect detail** opens a 2.15× split lens. Move the pointer, drag inside the active plate on a touch screen, or focus the painting and use Enter and the arrow keys. Escape or a second activation closes it.
- **Previous and next** turn through three Finnish National Gallery plates. The colophon in the footer has photographer credits, museum records and uncropped reproductions.
- **Motion on** pauses the moving water, print movement and scroll transformation. The setting persists locally. A system reduced-motion preference takes precedence.
- **MapSculpt** includes an interactive Finland specimen, an actual editor capture and the product’s original map export. Click a region or use the labelled region menu. The two layers show 2025 population density and 2000–2024 population change.
- **About and View CV** stay accessible from the masthead. The CV and live MapSculpt links open their respective public sites.

## Design and implementation

Järnefelt painted the same landscape at markedly different scales. The 1928 oil gives the opening its red pine and lake blue. The 1895 watercolour brings in the texture of paper. The 1899 panorama turns the wooded shores into a plan-like sequence of headlands. The green ink, off-white mount and restrained oxide accents sit alongside those colours. DM Sans sets the engineer’s first name and the navigation. Instrument Serif sets the surname, painting titles and map specimen.

The app uses React 19, strict TypeScript and Vite. `Artwork.tsx` aligns the magnified pigment and tracing using the displayed crop, natural image dimensions and focus point. A soft alpha mask confines a small oscillation to the water in the opening oil. Scroll position controls a graduated line-study mask and map colour directly through CSS properties. There is no independent animation timeline to catch up when scrolling reverses.

`Project.tsx` renders the product’s 19 multipart SVG paths and joins each to a Statistics Finland observation. Its native form controls expose the geographic interaction to keyboard and touch users. The actual editor and exported map are separate exhibit views.

Images switch between 800- and 1,600-pixel derivatives. The water animation runs only at desktop widths and pauses when the plate leaves view or the page is hidden. The scroll handler coalesces updates with requestAnimationFrame. The page uses ordinary document scrolling and native modal dialogs.

## Sources and inspection

- [Asset credits, licences and local filenames](ASSET_CREDITS.md)
- [Artwork selection and museum records](docs/ARTWORK.md)
- [MapSculpt and Statistics Finland records](docs/MAP.md)
- [Museum photographs and corresponding WebP details](docs/artwork-comparison.jpg)
- [Original-colour plate beside its computed line study](docs/pigment-and-line.jpg)
- [Browser verification and comparison captures](docs/VERIFICATION.md)

The source collection is in `source-assets`, outside the published files. `scripts/prepare-studies.py` recreates the tracing, mask and grain from the display plates with Pillow and NumPy. Python is optional for running or building the website.

The opening oil has 1,575 native horizontal pixels. The lens makes its brushwork visible up to that limit. The responsive mount shows a crop of the very wide autumn panorama. Its complete composition remains available in the colophon. No generative AI imagery was used.
