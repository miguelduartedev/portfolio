# View of Funchal, Madeira

Johan Fredrik Eckersberg painted *View of Funchal, Madeira* (*Fra Funchal på Madeira*) in 1854. The oil on canvas is 36.2 × 47.8 cm and belongs to Nasjonalmuseet’s Fine Art Collections in Oslo, inventory NG.M.03396. The painting depicts Funchal, Madeira. In the portfolio it provides the Portuguese landscape, while the labels, map marker and professional narrative refer to Lisbon on mainland Portugal. [Museum collection record](https://www.nasjonalmuseet.no/en/collection/object/NG.M.03396)

## Photograph and reuse

Børre Høstland photographed the work for Nasjonalmuseet. The original-resolution 4,000 × 3,030 JPEG from Wikimedia Commons is the supplied photograph. The Commons record identifies the painting as public domain and the digital reproduction as CC BY 4.0. The adaptations credit the artist, photographer and institution and identify the original and the changes. [Wikimedia Commons file record](https://commons.wikimedia.org/wiki/File:Johan_Fredrik_Eckersberg_-_View_of_Funchal,_Madeira_-_NG.M.03396_-_National_Museum_of_Art,_Architecture_and_Design.jpg) · [Original-resolution JPEG](https://upload.wikimedia.org/wikipedia/commons/5/5e/Johan_Fredrik_Eckersberg_-_View_of_Funchal%2C_Madeira_-_NG.M.03396_-_National_Museum_of_Art%2C_Architecture_and_Design.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

```text
de710560e0b5f5f38935bb0cbaf20bf268ed91ae0fe3179d75771b8f5719a66b
```

## Extraction and delivery

The preparation trims the photographed canvas edges and traces the actual hill crests, rooflines, cypresses, balustrade, potted plants and musician. Small feathered edges preserve the painted silhouette. Behind the moving planes, narrow areas use nearby sky and hillside pixels cloned from this same reproduction. The opaque still uses the original crop. The source colours and exposed painted brushwork are retained. The portrait crop centers the white villa and flowerpots.

The transparent editing masters in `artwork/funchal/masters/` share the original landscape crop. Runtime files in `public/geography/funchal/` share the same composition within each orientation, including those encoded at different pixel densities to match their detail.

| Runtime plane | Content | Transparent PNG master |
| --- | --- | --- |
| `sky.webp` / `sky-mobile.webp` | Sky and the underlap below the skyline | — |
| `hills.webp` / `hills-mobile.webp` | Actual ridge contours and distant hillside | `hills.png` |
| `villas.webp` / `villas-mobile.webp` | Roofs, rows of cypresses and cultivated slopes | `villas.png` |
| `garden.webp` / `garden-mobile.webp` | Near terrace, flowerpots, agave and seated musician | `garden.png` |
| `still.webp` / `still-mobile.webp` | Direct crop of the source for the HTML fallback | — |

The sky sits furthest back. The hills move a little faster, the cultivated slopes faster still, and the balustrade passes closest to the viewer. The cartographic surface sits between the villa and garden planes. The upper portion of the image remains visible behind the feathered map edges.

The foreground refinement retraces the balustrade, pots, leaf tips, petals, stems, gaps between branches, and the musician’s hat and instrument in `scripts/funchal_garden.py`. The fitted contours use a feather radius below one source pixel. The foreground keeps the reproduction’s RGB pixels, and the existing hillside underlap extends only behind recovered edges to avoid duplicate foliage or instrument detail during motion.

Regenerate the derivatives and contact sheet from the verified original with Python, Pillow and NumPy.

```sh
python3 scripts/prepare-funchal.py /path/to/commons-original.jpg
```

Pass `--foreground-only` to refresh the garden and its underlying villa plane while retaining the other outputs.

[Source, assembled view and transparent layers on light and dark backgrounds](../captures/funchal-layers.jpg)
