# Lisbon watercolours

This record documents the original Portugal chapter used in the before-and-after review. The Gameiro runtime files were retired when the chapter switched to Eckersberg’s *View of Funchal, Madeira*. The original derivatives are available in the branch history at commit `4b443cd`.

Chapter V brings three historical views of Lisbon into a single scroll composition. The distant city looks across Baixa from São Pedro de Alcântara. The two nearer studies come from the Largo do Chafariz de Dentro and the steps at São Cristóvão. The montage joins these separate viewpoints.

## Sources and rights

Alfredo Roque Gameiro (1864–1935) painted these views around 1910–1920. They appear in *Lisboa Velha*, published in Lisbon by Anuário Comercial in 1925, with a preface by Afonso Lopes Vieira. Each Wikimedia Commons file identifies the underlying work as public domain in Portugal and the United States and the digital file as a faithful reproduction of two-dimensional public-domain art. Each linked file record contains its own licensing section, publication history and source details. These reproductions permit adaptation and public display. [Commons guidance on reuse of PD-Art photographs](https://commons.wikimedia.org/wiki/Commons:Reuse_of_PD-Art_photographs)

| Plate | Original work | Downloaded JPEG | Original SHA-256 |
| --- | --- | --- | --- |
| 11 | [Baixa vista de S. Pedro de Alcântara](https://commons.wikimedia.org/wiki/File:Roque_Gameiro_%28Lisboa_Velha%2C_n.%C2%BA_11%29_Baixa_vista_de_S._Pedro_de_Alc%C3%A2ntara.jpg) | [1120 × 756](https://upload.wikimedia.org/wikipedia/commons/a/aa/Roque_Gameiro_%28Lisboa_Velha%2C_n.%C2%BA_11%29_Baixa_vista_de_S._Pedro_de_Alc%C3%A2ntara.jpg) | `c6c5f9e933a0bab2e591f8a12fd87ec71f59ef9d755dd6c8480d4c1ea7d9bca6` |
| 1 | [Rua de S. Pedro, ao largo do Chafariz de Dentro](https://commons.wikimedia.org/wiki/File:Roque_Gameiro_%28Lisboa_Velha%2C_n.%C2%BA_1%29_Rua_de_S._Pedro%2C_ao_largo_do_Chafariz_de_Dentro.jpg) | [500 × 712](https://upload.wikimedia.org/wikipedia/commons/a/a4/Roque_Gameiro_%28Lisboa_Velha%2C_n.%C2%BA_1%29_Rua_de_S._Pedro%2C_ao_largo_do_Chafariz_de_Dentro.jpg) | `2b85efdd8749a0970fbeea492c90a97b5305afd24fad0567fa63a85d49cb854d` |
| 91 | [Escadinhas de S Cristovam](https://commons.wikimedia.org/wiki/File:Roque_Gameiro_%28Lisboa_Velha%2C_n.%C2%BA_91%29_Escadinhas_de_S_Cristovam.jpg) | [705 × 1029](https://upload.wikimedia.org/wikipedia/commons/e/ee/Roque_Gameiro_%28Lisboa_Velha%2C_n.%C2%BA_91%29_Escadinhas_de_S_Cristovam.jpg) | `b84613c8b754358be7206de41a04af73075eba912fbca47ead8a52888c53307d` |

## Scan choice

The Commons revision histories for plates 11 and 91 identify larger replacements for the earlier 700 × 473 and 500 × 730 scans. We used the largest files in those histories. The plate 1 record has a single 500 × 712 upload. We checked the Lisbon municipal exhibition on the collection, the 150th-anniversary exhibition catalogue and indexed library and municipal archive results. These sources identify or reproduce the collection, but the search did not yield a larger rights-documented digital master for these exact plates. The street fragments therefore occupy small foreground areas. At large display scales, the panorama retains the softness of the 1,120-pixel-wide source. [Lisbon municipal exhibition](https://geo.lisboa.pt/atividades-e-difusao/agenda-de-eventos/detalhe/exposicao-modelos-vivos-da-lisboa-velha-alfredo-roque-gameiro) · [2014 exhibition catalogue](https://tribop.pt/ARG/Expo150anos/2014-03-19%20Expo%20CM%20Lisboa%20-%20150%20Anos%20do%20nascimento.pdf)

## Derived assets

The desktop and mobile WebPs live in `public/geography/lisboa/`. A suffix of `-mobile` selects the smaller derivative. Four transparent, lossless editing masters live in `artwork/lisboa/masters/`.

| Filename stem | Plate | Extracted subject and preparation | Desktop | Mobile |
| --- | --- | --- | --- | --- |
| `panorama` | 11 | Opaque atmosphere above the hand-traced skyline. A reflected strip of neighbouring sky pixels supplies concealed parallax overscan below the skyline. | 1120 × 756 | 720 × 486 |
| `rooftops` | 11 | Transparent sky above the city roofs, bell towers and nearer façades. Shares the panorama’s full registration for compositing. | 1120 × 756 | 720 × 486 |
| `colonnade` | 1 | Cropped right-hand awning, carved capital, column, wall and adjacent doorway figure. Bleeds off the right edge. | 255 × 687 | 200 × 539 |
| `balcony` | 1 | Left-hand pink and ochre street façade, iron balconies and eaves. Bleeds off the left edge. | 189 × 557 | 145 × 427 |
| `stairs` | 91 | The descending stairs, pedestrians and the cluster of small façades beneath the pink building. Bleeds off the bottom and right edges. | 598 × 778 | 370 × 481 |

The cutouts retain the source colours and pigment texture. Hand-traced paths follow the visible architecture. The preparation script rasterizes their alpha masks at four times the original dimensions, then downsamples to retain fractional coverage around fine edges. All painted content comes from the three JPEGs. We used conventional cropping, masking, reflection for concealed sky overscan and resampling. No generative imagery or AI enlargement was used.

## Reproduction and visual evidence

Download the full JPEGs above and supply them in plate order 11, 1, 91. The script requires Python, Pillow with WebP support, and NumPy.

```sh
python3 scripts/prepare-lisboa.py baixa.jpg rua.jpg escadas.jpg
```

The contact sheet places each complete source above the four isolated architectural pieces. Each piece appears against dark spruce and warm ivory to expose fringes along roofs, awnings and walls. [View the contact sheet](../captures/lisboa-extractions.jpg)
