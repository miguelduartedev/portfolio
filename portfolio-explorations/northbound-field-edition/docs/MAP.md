# MapSculpt and the Finland specimen

All four source records below apply to the project exhibit. Miguel Duarte requested that his own MapSculpt product, screenshots and genuine exports be used in this portfolio. That request supplies permission for this project. The product’s original interface, name, branding and export design are © 2026 Miguel Duarte under the MapSculpt Proprietary License. This project grants no separate public licence to those first-party materials. The geographic and statistical inputs have their own reusable licence.

## MapSculpt editor screenshot

**Title and author.** *Finland Regions Map Editor, with Population density in Finland*. Interface and map design by Miguel Duarte, MapSculpt. Screen capture made for this commission on 30 November 2026 in an independent browser session at 1440 × 900.

**Source and rights.** The live site rendered the English Finland editor, using its own published population-density document in ephemeral browser-local draft storage. Its controls, legend, region colours, map typography and attribution appear as rendered. Rights for the first-party product depiction follow the owner’s commission. The embedded geographic and statistical data credit Statistics Finland under CC BY 4.0. [Live editor](https://mapsculpt.net/finland-regions) · [Published example](https://mapsculpt.net/maps/finland-regions) · [Data licence](https://creativecommons.org/licenses/by/4.0/)

**Files and changes.** The original screen capture is `source-assets/maps/mapsculpt-editor.png`. The served copy is `public/maps/mapsculpt-editor.webp`, encoded at the original pixel dimensions with WebP quality 89. No UI was drawn or composited. Keep the displayed product credit and the Statistics Finland attribution.

## Native editor export

**Title and author.** *Population density in Finland — Regional estimates, 2025*. Design and export by Miguel Duarte, MapSculpt, published in 2026. Statistics Finland produced the geographic and statistical content.

**Source and rights.** The product’s real PNG download includes five classes, a data source and its native export credit. It maps residents per square kilometre of land in all 19 regions. Use of the export design is authorised for Miguel’s portfolio. Statistics Finland’s data are CC BY 4.0. [Published example](https://mapsculpt.net/maps/finland-regions) · [Original PNG](https://mapsculpt.net/used_assets/finland-regions-seo/en/population-density.png) · [Data licence](https://creativecommons.org/licenses/by/4.0/)

**Files and changes.** `source-assets/maps/population-density.png` preserves the original 4082 × 4500 PNG. The MapSculpt project’s corresponding file `population-density-1320.webp` is served unchanged as `public/maps/mapsculpt-density.webp`. MapSculpt reduced the PNG proportionally to 1320 pixels wide and encoded it at WebP quality 88. Its full labels, credits and coastline remain visible. The PNG and served WebP match the first-party export audit SHA-256 values `d3158da41999289373cb5e26cdb6c6b453f8b9a79045d5dd49b4bacfc268e364` and `ae7cc7a85a6017aa9590a90ca3be9572f8b989c9fa0cb1f79824dc8e11c87a7f`. Keep the original map credits when showing this image.

## Finland regional boundaries

**Title and author.** *Finland regions*, 2026 regional division. Source institution and dataset producer: Statistics Finland / Tilastokeskus. Product mapping, projection and publication by Miguel Duarte, MapSculpt.

**Source and rights.** The MapSculpt product notice identifies the geographic input as the `regions.geojson` fixture from the meteocore project, derived from Statistics Finland’s regional division. Statistics Finland makes its open geographic data commercially reusable under CC BY 4.0. [Product asset](https://mapsculpt.net/used_assets/finland-regions-preview.svg) · [2026 region classification](https://stat.fi/en/luokitukset/maakunta/maakunta_1_20260101) · [Fixture repository](https://github.com/mrauhala/meteocore) · [Provider’s open-data terms](https://stat.fi/en/services/statistical-data-services/open-data-and-interfaces) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

**Files and changes.** `source-assets/maps/finland-regions-preview.svg` is the archived first-party vector. MapSculpt projected the source into a Finland-specific Lambert conformal conic projection, standard parallels 60° and 70°, central meridian 26°, fitted to a 760 × 1000 viewBox. The exhibit extracted all 19 path strings verbatim into `src/data/finland.json`, retaining multipart geometry, islands and Åland. The exhibition adds its own interactions and colours. Use the credit **MapSculpt / Miguel Duarte · Boundaries adapted from Statistics Finland, CC BY 4.0** and link the licence. No endorsement by Statistics Finland is implied.

## Regional observations

**Title and author.** Official Statistics of Finland, Population structure, StatFin table 11ra, *Key figures on population by region*. Producer: Statistics Finland. Last table update 29 May 2026. The Finland exhibit uses population-density observations for 2025 and preserves year-end population counts for 2000 and 2024. Table 11ra applies a common regional division to its historical series. [Table and metadata](https://pxdata.stat.fi/PxWeb/pxweb/en/StatFin/StatFin__vaerak/11ra.px/)

**Source and rights.** Original database table `11ra.px`. MapSculpt preserved its English-facing chart data in `docs/seo/finland-norway/sources.json`, sourced from the Swedish API for the region-name crosswalk. The 19 rows, original query, API URL and response hash are archived as `source-assets/maps/finland-statfin-11ra.json`. The underlying data may be copied, modified and used commercially with attribution. [Provider terms](https://stat.fi/en/about-us/get-to-know-statistics-finland/legislation/terms-of-use) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

**Processed file and changes.** In `src/data/finland.json`, observations are joined to the matching MapSculpt region IDs. Density retains the published one-decimal figure. Change is computed as one hundred times the difference between the 2024-to-2000 population ratio and one, then rounded to one decimal. The Finnish and Swedish names follow the source map. Credit **Statistics Finland, StatFin 11ra, CC BY 4.0 (adapted)** and link the licence. Subsequent users should identify further adaptations.
