# The Northern Atlas — materials

All images and geographic inputs are served locally. No generative AI imagery was used.

## Geographic survey

The atlas combines the Copernicus GLO-30 digital surface model and water body mask, ESA WorldCover 2021 v200 land cover, and Kartverket’s place-name register. The source manifest records the original URLs, tile hashes, coordinate precision, projected extent and sample spacing. The raw geographic source GeoTIFFs can be fetched by the preparation script. [Geographic provenance and reproduction](docs/geography.md) · [Grid and landmark manifest](public/data/terrain.json) · [Redistributed licence](public/data/copdem-licence.pdf) · [Required attribution and liability notices](public/data/sources.html)

The original material packing script derives light, 50 m contours, stronger 250 m contours, coastal distance bands, water classes and land-cover tones from these aligned grids. The coast bands depict distance from shore. The twilight illumination and subdued reflection are artistic choices. [Material preparation](scripts/engrave.py)

## Historical sources

Carl Axel Magnus Lindman, *Betula nana*, plate 372 in the supplemented 1917–1926 edition of *Bilder ur Nordens flora*, public domain. One branch is extracted, cleaned and toned. Its placement is illustrative. Giovanni Maria Cassini, *Globo terrestre*, Rome, 1790, Library of Congress, Geography and Map Division, public domain. A paper margin is cropped and tiled. The archival register identifies both original and processed files, source dates, individual rights statements, URLs, hashes and processing steps. [Archival register](docs/archive.md) · [Transparency tests](evidence/archive-materials.jpg)

The responsive compass, section trace and profile are original vector drawings. Geographic northing and easting follow UTM zone 34N. The compass indicates grid north. The profile spans 23.22 km from UV (0.275, 0.530) to (0.755, 0.470).

## Type

- Instrument Serif regular and italic, copyright 2022 The Instrument Serif Project Authors, SIL Open Font License 1.1. Unmodified Latin WOFF2 subsets. [Upstream project](https://github.com/Instrument/instrument-serif) · [Redistributed notices](public/fonts/Instrument-Serif-OFL.txt)
- Inter, copyright 2020 The Inter Project Authors, SIL Open Font License 1.1. Unmodified local Latin variable WOFF2 subset. [Upstream project](https://github.com/rsms/inter) · [Redistributed notices](public/fonts/inter-OFL.txt)

## Portfolio and specimen

Miguel Duarte / MapSculpt, *Population density in Finland*, 2025 data, published 2026. The owner commissioned its use in this portfolio. The first-party export is distributed locally as `public/mapsculpt.webp`, retaining original colours, region geometry, legend and attribution to Statistics Finland. The source data are licensed CC BY 4.0. The export is a product specimen. Northern Atlas implements its own terrain renderer and controls. [First-party export](https://mapsculpt.net/used_assets/finland-regions-seo/en/population-density.png) · [MapSculpt example](https://mapsculpt.net/maps/finland-regions) · [Statistics Finland terms](https://stat.fi/en/about-us/get-to-know-statistics-finland/legislation/terms-of-use) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Career dates and roles were checked against Miguel’s CV. [Professional profile](https://flowcv.com/resume/ufj2gfikvl)
