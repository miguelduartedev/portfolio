# Asset credits

The exhibition pairs three paintings by Eero Järnefelt with Miguel Duarte’s own cartography software. The images, fonts and data used at runtime are local. No generative AI imagery was used.

## Museum plates

The Finnish National Gallery, Ateneum Art Museum, holds all three works. Its individual Finna image records identify each digital reproduction, photographer and CC0 dedication. The artist died in 1937. The reproductions carry no mandatory attribution or share-alike condition under CC0. Retain the following courtesy credits to identify the physical works. [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)

| Original work | Photographer and courtesy credit | Source and digital reproduction rights | Original gallery JPEG | WebP files in public/art |
| --- | --- | --- | --- | --- |
| *Maisema Kolilta / Landscape from Koli*, Eero Järnefelt, 1928, oil on canvas | Finnish National Gallery / Yehia Eweis | [Collection](https://kokoelma.kansallisgalleria.fi/en/object/506760) · [Individual image, CC0](https://www.finna.fi/Record/kansallisgalleria.1D3C355938AB2BB2E5C2AD23CEC0DE6F?lng=en-gb) | 240342.jpg | koli-1600.webp, koli-800.webp, koli-lines.webp |
| *Harjoitelma Kolilta / Study from Koli*, Eero Järnefelt, 1895, watercolour on paper | Finnish National Gallery / Yehia Eweis | [Collection](https://kokoelma.kansallisgalleria.fi/en/object/472190) · [Individual image, CC0](https://www.finna.fi/Record/kansallisgalleria.451990E5967A65EE59881280D3DC2A2D?lng=en-gb) | 270251.jpg | koli-study-1600.webp, koli-study-800.webp, koli-study-lines.webp |
| *Syysmaisema Pielisjärveltä / Autumn Landscape of Lake Pielisjärvi*, Eero Järnefelt, 1899, oil on canvas | Finnish National Gallery / Hannu Aaltonen | [Collection](https://kokoelma.kansallisgalleria.fi/en/object/617656) · [Individual image, CC0](https://www.finna.fi/Record/kansallisgalleria.8CC6648B4672B45688F67F347CC68582?lng=en-gb) | 2650846.jpg | pielisjarvi-1600.webp, pielisjarvi-800.webp, pielisjarvi-lines.webp |

Original downloads sit in `source-assets/art`. Embedded Adobe RGB profiles were converted to sRGB. The display files were resampled and encoded as WebP. The website reframes them responsively. The colophon links to the complete composition for each work. A hand-positioned, feathered alpha mask in `public/art/koli-water.png` confines the gently displaced duplicate pixels to the lake in the first plate.

The three line studies are contemporary software interpretations. Differences of Gaussian-blurred luminance and tonal intervals were mapped to two print colours. These derivatives retain the source composition and carry the same museum credits. The split lens enlarges corresponding areas from each pair. The comparison sheets and website captures reproduce the same credited works. [Original file hashes and download URLs](source-assets/art/records.json) · [Object details and curation notes](docs/ARTWORK.md) · [Colour conversion comparison](docs/artwork-comparison.jpg) · [Painting and line study](docs/pigment-and-line.jpg)

## MapSculpt and geography

Miguel Duarte expressly requested the use of his own product in this portfolio. The first-party product interface and export design are used under that permission. The separate licence on the geographic and statistical data permits commercial use and adaptation with attribution.

| Asset, creator and date | Original and local files | Preparation and attribution |
| --- | --- | --- |
| *Finland Regions Map Editor*, Miguel Duarte, MapSculpt. Captured 30 November 2026. | `source-assets/maps/mapsculpt-editor.png` → `public/maps/mapsculpt-editor.webp` | The browser rendered the live editor with its published Finland population-density example. Encoded at the original 1440 × 900 dimensions. Credit Miguel Duarte / MapSculpt and retain the data credit. [Live editor](https://mapsculpt.net/finland-regions) |
| *Population density in Finland*, 2025 regional estimates, MapSculpt, Miguel Duarte. Published in 2026. | Original `population-density.png` retained in `source-assets/maps`. First-party `population-density-1320.webp` copied as `public/maps/mapsculpt-density.webp`. | Native editor export in the product’s published colour classes. MapSculpt made the smaller WebP. The full export retains its legend and source credit. [Published example](https://mapsculpt.net/maps/finland-regions) · [Original map](https://mapsculpt.net/used_assets/finland-regions-seo/en/population-density.png) |
| *Finland regional division*, Statistics Finland, 2026. Lambert projection and SVG by Miguel Duarte / MapSculpt. | Source geography `regions.geojson`, projected first-party `source-assets/maps/finland-regions-preview.svg`, interactive `src/data/finland.json` | The exhibit reuses all 19 multipart paths and changes display colours, controls and selection outlines. Credit MapSculpt / Miguel Duarte and Statistics Finland, identify adaptations and link the licence. [Product vector](https://mapsculpt.net/used_assets/finland-regions-preview.svg) · [Source classification](https://stat.fi/en/luokitukset/maakunta/maakunta_1_20260101) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| *Key figures on population by region*, StatFin 11ra, Statistics Finland. Updated 29 May 2026. | `11ra.px`, locally archived subset `source-assets/maps/finland-statfin-11ra.json`, regional join in `src/data/finland.json` | Density is the published 2025 observation in residents per square kilometre of land. Change is calculated from the 2000 and 2024 year-end population counts, rounded to one decimal. Credit Statistics Finland, StatFin 11ra, and disclose adaptation. [Official table](https://pxdata.stat.fi/PxWeb/pxweb/en/StatFin/StatFin__vaerak/11ra.px/) · [Provider terms](https://stat.fi/en/about-us/get-to-know-statistics-finland/legislation/terms-of-use) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

The map caption and colophon carry the attribution and licence link. The archived product materials grant no separate right to redistribute the MapSculpt product. The source inventory includes provider links, publication details and export checksums. [Detailed MapSculpt records](docs/MAP.md)

## Type

| Family and original creator | Original and local files | Licence |
| --- | --- | --- |
| Instrument Serif. Copyright 2022 The Instrument Serif Project Authors. | Fontsource 5.3.0 Latin builds of InstrumentSerif-Regular.ttf and InstrumentSerif-Italic.ttf. Unmodified `instrument-serif-latin-400-normal.woff2` and `instrument-serif-latin-400-italic.woff2` in `public/fonts`. | [Original project](https://github.com/Instrument/instrument-serif) · [Fontsource](https://fontsource.org/fonts/instrument-serif) · [Distributed copyright and SIL OFL 1.1](public/fonts/Instrument-Serif-OFL.txt) |
| DM Sans. Copyright 2014 The DM Sans Project Authors. | Fontsource Variable 5.3.0 Latin, upright weight-axis build of DM Sans. Unmodified `dm-sans-latin-wght-normal.woff2` in `public/fonts`. | [Original project](https://github.com/googlefonts/dm-fonts) · [Fontsource](https://fontsource.org/fonts/dm-sans) · [Distributed copyright and SIL OFL 1.1](public/fonts/DM-Sans-OFL.txt) |

Both packages permit self-hosting and redistribution with their copyright notices and licence texts. The site includes and links both texts. Small technical labels use the visitor’s installed monospace font.

## Original graphics

The Northbound mark, compass, route, control icons, print mount and colour chips were drawn in SVG or CSS for this edition. The paper grain is a deterministic array of low-opacity pixels. The region diagram uses the separately credited geographic data. [Image-processing source](scripts/prepare-studies.py)
