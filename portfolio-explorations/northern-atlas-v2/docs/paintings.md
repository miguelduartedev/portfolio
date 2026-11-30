# Painted landscapes

The lake and evening chapters use three museum reproductions of Nordic paintings. The environmental plates are cropped, colour-managed, matted and registered in two dimensions. All hidden scenery is a clone or reflection of pixels already present in the corresponding museum image. No generative imagery or generative fill was used.

## Finnish lake

Akseli Gallen-Kallela, *Lakeside Landscape* (*Järvimaisema*), 1911. Finnish National Gallery, Ateneum, A-2002-585. The individual file record credits the Finnish National Gallery and releases the reproduction under CC0 1.0, permitting publication and adaptation. [Collection record](https://www.kansallisgalleria.fi/en/object/524858) · [Individual reproduction and rights](https://commons.wikimedia.org/wiki/File:Akseli_Gallen-Kallela_-_Lakeside_Landscape_-_A-2002-585_-_Finnish_National_Gallery.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · [Original JPEG](https://upload.wikimedia.org/wikipedia/commons/5/58/Akseli_Gallen-Kallela_-_Lakeside_Landscape_-_A-2002-585_-_Finnish_National_Gallery.jpg)

The wooden frame was removed from the 1,411 × 1,340 px reproduction. A luminance and pigment-colour selection follows the painted treeline and roof. The lower plate preserves the collected bank and its lake reflection as one registered cutout. The back plate borrows brushwork above the canopy and water below the bank to cover the areas exposed during movement. Desktop plates retain all 957 × 877 usable pixels in the selected original crop. The mobile plates are 760 × 696.

## Pine specimen

Eero Järnefelt, *Landscape from Koli* (*Maisema Kolilta*), 1928. Finnish National Gallery, Ateneum Art Museum, Suomen Säästöpankki Oy art collection, A-1994-193. Photograph by Yehia Eweis / Finnish National Gallery. The Finna record assigns CC0 1.0 specifically to image 240342. [Museum record](https://www.kansallisgalleria.fi/en/object/506760) · [Individual reproduction and rights](https://www.finna.fi/Record/kansallisgalleria.1D3C355938AB2BB2E5C2AD23CEC0DE6F?lng=en-gb) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

This isolated pine was prepared for the earlier Northbound Journey study. Its existing silhouette is reused as a single compositing asset. The matte uses a manually bounded outline and row-sampled differences in pigment between the tree and sky. Partial-alpha edges preserve the gaps between boughs. The tree meets the source canvas at the crown and enters a different foreground at its foot. The browser composition uses these edges as bleed.

## Norwegian evening

Harald Sohlberg, *Summer Night* (*Sommernatt*), 1899. Nasjonalmuseet, NG.M.00525. Photograph by Børre Høstland / Nasjonalmuseet. The scene looks over the inner Kristianiafjord from Nordstrand. The museum identifies the artist and photographer. The individual digital reproduction is licensed under Creative Commons Attribution 4.0 International, permitting redistribution and adaptation with credit, notice of changes and a licence link. The plates, screenshots and recordings adapt this reproduction by cropping, separating the wooded slope and veranda, extending hidden areas from existing paint, and separately positioning those layers. [Collection and photographer](https://www.nasjonalmuseet.no/en/collection/object/NG.M.00525) · [Individual reproduction and rights](https://commons.wikimedia.org/wiki/File:Harald_Sohlberg_-_Summer_Night_-_NG.M.00525_-_National_Museum_of_Art,_Architecture_and_Design.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Original JPEG](https://upload.wikimedia.org/wikipedia/commons/4/46/Harald_Sohlberg_-_Summer_Night_-_NG.M.00525_-_National_Museum_of_Art%2C_Architecture_and_Design.jpg)

The 4,000 × 3,370 px photograph was resampled to an intermediate 1,700 px wide. The veranda runs over the left edge and lower flower boxes of the painting. A manually traced matte extracts that foreground. A second matte follows the edge of the nearer woods against the open water. The far plate contains the evening sky, islands, water and distant ridge. Hidden areas are filled using the adjacent sky, fjord and woodland from the same photograph. All three plates share a 1,690 × 1,419 registration and a 760 × 638 mobile version.

## Paint order

| Back to front | File under public/paint | Alpha |
| --- | --- | --- |
| Lake sky and reflected water | lake-base.webp | Opaque |
| Lakeside trees, house and reflection | lake-bank.webp | Transparent sky |
| Pine canopy and trunk | pine.webp | Isolated cutout, 626 × 816 |
| Evening sky, hills and fjord | night-base.webp | Opaque |
| Evening woodland | night-trees.webp | Transparent sky and water |
| Veranda, table and geraniums | night-rail.webp | Isolated foreground |

Every file also has a mobile sibling with the suffix `-mobile.webp`. The two back plates provide painted overscan. The camera travels farther on the isolated foregrounds than on the bank or fjord. The amount of hidden scene paint is finite. Very large independent moves on the registered middle-ground plates can expose repeated strokes in the backfill.

## Reproduction

Download the original JPEGs linked above, then run the following command with Pillow, NumPy and SciPy installed.

```sh
python scripts/prepare_paintings.py /path/to/shore.jpg /path/to/night.jpg
```

| Original JPEG | SHA-256 |
| --- | --- |
| Finnish National Gallery A-2002-585 | `8e8bac75f3525fc1d525dff8150b1394eb024475f46b875889e9c85d1d28c288` |
| Finna image 240342 | `eea100d98b1497d1e8d1ff3a1a12e1a8b0376a5b92d37cd413ee1f5cfd9fa869` |
| Nasjonalmuseet NG.M.00525 | `cfbeb7e95c1b7455a55d67c8630ee03ede949a25d70620e43ba7de5a8a39dc84` |

[Source reproductions](../evidence/painting-sources.jpg) · [Light and dark alpha inspection](../evidence/painting-alpha.jpg) · [Before, separation, registration and displacement](../evidence/painting-preparation.jpg)
