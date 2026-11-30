# The Lyngen plate

The plate covers 48 × 48 km of Troms in northern Norway. It includes the Lyngen Alps, the fjord at Lyngseidet and Olderdalen, and the opening of Kåfjorden. The same geographic samples support the printed surface, raised relief and fjord views. The display represents a digital surface model, including vegetation and built surfaces where the satellite observes them.

## Grid and sources

| Field | Value |
| --- | --- |
| Grid | WGS 84 / UTM zone 34N, EPSG:32634 |
| West, east limits | 449,000 and 497,000 m easting |
| South, north limits | 7,697,000 and 7,745,000 m northing |
| Output | 513 × 513 point samples spaced 93.75 m apart, including both endpoints |
| Origin and orientation | Northwest vertex first, row-major, east to the right and south down |
| Elevation datum | EGM2008 orthometric metres |
| Elevation range | 0–1,829 m on the sampled grid |
| Water | 57,177 ocean vertices and 1,291 lake vertices |
| DEM horizontal sampling here | 2 arcseconds of longitude × 1 arcsecond of latitude, approximately 22 × 31 m |

**Elevation and hydrology.** Copernicus DEM GLO-30 Public, N69E019 (edition 03) and N69E020 (edition 05). The two tile metadata records give creation dates of 6 July 2021 and the COG distribution objects carry a 9 May 2022 timestamp. Each tile has a co-registered WBM water-body raster. The local projected grid uses point-centred bilinear interpolation for the float elevations and nearest-neighbour labels for water. Elevations are rounded to integer metres and negative coastal values are clamped to zero for unsigned encoding. Only WBM ocean samples are explicitly set to sea level. No vertical exaggeration is baked into the data. The renderer controls presentation height. [Dataset](https://doi.org/10.5270/ESA-c5d3d65) · [Tile distribution](https://copernicus-dem-30m.s3.amazonaws.com/readme.html) · [Original metadata E019](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N69_00_E019_00_DEM/Copernicus_DSM_10_N69_00_E019_00.xml) · [Original metadata E020](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N69_00_E020_00_DEM/Copernicus_DSM_10_N69_00_E020_00.xml) · [Original tile licence](../public/data/copdem-licence.pdf)

**Surface materials.** ESA WorldCover 10 m 2021 v200, published in 2022 by Zanaga et al. The source tile is N69E018, covering three degrees of latitude and longitude. The classification of the source pixel containing each terrain vertex is retained. Class 10 is tree cover, 20 shrubland, 30 grassland, 50 built-up, 60 bare or sparse vegetation, 70 snow and ice, 80 permanent water, 90 herbaceous wetland and 100 moss and lichen. The grid records no species and makes no claim about seasonal conditions. WBM supplies shoreline continuity with the DSM even where the two products disagree. [Dataset citation and authors](https://doi.org/10.5281/zenodo.7254221) · [WorldCover terms](https://esa-worldcover.org/en/data-access) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

**Names.** Geographic feature names and representative coordinates come from the Central Place Name Register, SSR © Kartverket. The script selects an active named feature by its official numeric ID from the API. ETRS89 geographic coordinates are transformed into the terrain projection. The normalized UV fields retain eight decimal places. The Norwegian register uses the name *Lyngen* for the main fjord. [SSR](https://www.kartverket.no/api-og-data/stedsnavndata) · [Kartverket terms](https://www.kartverket.no/api-og-data/vilkar-for-bruk) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

[Original filenames, URLs, SHA-256 digests and named-feature queries](../public/data/terrain.json) · [Public notices and redistribution obligations](../public/data/sources.html) · [Geographic preparation sheet](../evidence/geographic-preparation.jpg)

## Reproduction

From the prototype directory, create a Python environment with NumPy, rasterio, pyproj and Pillow. Use a persistent cache directory for the upstream files.

```sh
python scripts/prepare_terrain.py /tmp/northern-atlas-source
python scripts/prepare_terrain_evidence.py /tmp/northern-atlas-source
```

The products are unsigned little-endian metre heights in `height.u16`, single-byte categorical water in `water.u8`, and single-byte WorldCover codes in `cover.u8`. Water codes are 0 for land, 1 for ocean, 2 for lake and 3 for river. UV coordinates convert to metres by easting = 449,000 + 48,000u, northing = 7,745,000 − 48,000v. The script verifies the extent against the source mosaics. The original notice PDF is also copied to the distribution.

## Field checks

These values compare independent point reads from the original COGs at register coordinates with the nearest point on the delivered grid. The terrain values describe the sampling results rather than surveyed summit or settlement elevations.

| SSR feature | Native / delivered metres | Native / delivered water class |
| --- | ---: | --- |
| Jiehkkevárri | 1,829.84 / 1,827 | land / land |
| Lyngseidet | 6.18 / 9 | land / land |
| Olderdalen | 4.71 / 4 | land / land |
| Lyngen | 0 / 0 | ocean / ocean |
| Kåfjorden | 0 / 0 | ocean / ocean |
| Jægervatnet | 1.50 / 2 | lake / lake |
| Rottenvikvatnet | 504.50 / 505 | lake / land |
| Koppangen | 20.39 / 16 | land / land |

Rottenvikvatnet illustrates the sampling limit. Its native lake point is within one output-grid spacing of land. Nearest-node classification can miss small inlets and parts of narrow lakes. The wire grid also smooths summits and generalizes shorelines. The surfaces supply no bathymetry. Atmospheric colours and any drawn foreground elements are artistic interpretations.

Sources accessed 30 November 2026. No generative AI imagery was used in preparing the geographic sources or evidence.
