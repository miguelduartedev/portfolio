# The lake plates

**Akseli Gallen-Kallela, *Lake View* (*Järvimaisema*, *Insjölandskap*), 1901.** Oil on canvas, 84 × 57 cm. Finnish National Gallery, Ateneum Art Museum, accession A-2010-173. Courtesy photograph by Finnish National Gallery / Hannu Pakarinen. The individual Finna record identifies photograph 1652612 and its CC0 release. [Collection and photographic rights](https://www.finna.fi/Record/muusa.urn%3Auuid%3AA982296F-ACEE-461F-8C60-DF7B246185E4?lng=en-gb) · [CC0 1.0 dedication](https://creativecommons.org/publicdomain/zero/1.0/)

The source is the museum's own 2,407 × 3,543 JPEG, obtained from its collection download service. The original is preserved as `source-assets/lake/1652612.jpg`. Its SHA-256 is `d73453fe93078009ed25c2d26de85e4705a7521381e9db0611bf6986c80c84b0`. [Gallery download record](https://kokoelma.kansallisgalleria.fi/api/image-download?filename=1652612.jpg) · [Independent Commons object/file record](https://commons.wikimedia.org/wiki/File:Akseli_Gallen-Kallela_-_Lake_View_-_A-2010-173_-_Finnish_National_Gallery.jpg)

The long gold reflection and opposing wooded islands give the camera features at three distances. The landscape composition selects a horizontal band of the upright painting. The script converts the source profile to sRGB and uses chromatic selection within hand-traced boundaries for both wooded silhouettes. Each island carries its own reflected brushwork. The lower reflection edges are feathered. Neighbouring water pixels extend beneath the vacated islands, and sampled blue ridge pigment fills the hidden shore. A vertical stretch of the original painted sky provides overlap behind the ridge. These are conventional edits to the museum photograph.

| Local WebP in public/scene | Function |
| --- | --- |
| lake-atmosphere.webp | Opaque sky and water with island forms removed |
| lake-ridge.webp | Transparent distant headland |
| lake-east-island.webp | Transparent eastern wooded shoreline and reflection |
| lake-west-island.webp | Transparent western wooded island and reflection |

All four use the same 1,768 × 1,105 coordinate frame. Their `-small.webp` variants use 884 × 553. Apply a common cover crop before differential movement. The eastern shore continues through the right edge of the painting and benefits from horizontal overscan. At large displacements the reconstructed water beneath the islands shows some horizontally extended paint marks. The sky and water share the opaque plate.

CC0 permits modification, redistribution and commercial web use. The photographer and museum are credited as a courtesy. The fitted silhouettes, reconstruction and final WebPs can be reproduced with Pillow and NumPy. [Preparation script](../scripts/prepare-lake.py) · [Alpha checks on dark and light grounds](lake-mask-proof.jpg) · [Registration composite](lake-composite.jpg)
