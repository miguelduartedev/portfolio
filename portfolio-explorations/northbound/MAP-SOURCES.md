# MapSculpt specimen

## Finland regional boundaries and data

The 19 paths in `src/finland.json` come from Miguel Duarte’s MapSculpt Finland Regions editor, using its original path coordinates, identifiers, three-language region names, and 760 × 1000 viewBox. Use the SVG even-odd fill rule for the island subpaths. The prototype changes the packaging, palette and presentation. [Finland editor](https://mapsculpt.net/finland-regions) · [Map guide and original examples](https://mapsculpt.net/maps/finland-regions)

The underlying geography is the 2026 regional division from Statistics Finland / Tilastokeskus, distributed under CC BY 4.0 and obtained by MapSculpt through the meteocore geographic fixture. MapSculpt projected it with a Lambert conformal conic projection centred on 26° E, with standard parallels of 60° and 70° N. [Source fixture repository](https://github.com/mrauhala/meteocore) · [CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/)

The `density2025` value is residents per square kilometre of land in 2025. Values are copied from MapSculpt’s source snapshot of Statistics Finland table 11ra. The map edition refers to the 2026 boundaries. [Table 11ra](https://pxdata.stat.fi/PxWeb/pxweb/en/StatFin/StatFin__vaerak/statfin_vaerak_pxt_11ra.px/) · [Statistics Finland terms](https://stat.fi/en/about-us/get-to-know-statistics-finland/legislation/terms-of-use)

Local product sources are `src/components/organisms/SVGMap/maps/finlandRegionsGeometry.js`, `docs/seo/finland-norway/sources.json` and `THIRD_PARTY_NOTICES.md` in the owner's Interactive-Maps checkout.

## Genuine editor export

`public/art/finland-export.webp` is the unmodified 840-pixel image from the official Finland guide, made from a native MapSculpt PNG export. Artwork and branding are © 2026 Miguel Duarte, used for the owner’s commissioned local portfolio. Statistical content is © Statistics Finland, CC BY 4.0. [Published example](https://mapsculpt.net/maps/finland-regions) · [Original export](https://mapsculpt.net/used_assets/finland-regions-seo/en/population-density.png)
