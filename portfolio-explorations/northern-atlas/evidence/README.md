# Browser evidence

[Desktop sequence](desktop-sequence.jpg) · [Mobile sequence](mobile-sequence.jpg) · [Reduced-motion sequence](reduced-motion.jpg) · [Forward recording](forward.webm) · [Reverse recording](reverse.webm) · [Decoded recording frames](recording-frames.jpg)

## Viewing conditions

The live application was captured on the same Mac in headless browsers. The desktop viewport was 1440 × 900 CSS pixels. The mobile viewport was 390 × 844, with touch emulation and a device pixel ratio of one. All stills used the actual browser compositor. The two recordings capture separate uninterrupted forward and reverse runs. They use the desktop composition and are encoded at 1152 × 720.

## Geographic registration

The browser probe intercepted the actual WebGL vertex buffer and camera uniforms sent with the terrain draw call. For four named locations, it reconstructed barycentric coordinates within the submitted indexed triangle, checked the three vertex heights against the source grid, and projected those reconstructed coordinates into the viewport. Original and reconstructed UV differed by less than 0.0000001 per coordinate. Shore, lake, fjord and mountain sites retain their mesh coordinates through the height change and camera descent. Projected positions can lie outside the viewport or behind the camera later in the journey. [Raw registration samples](registration.json)

| Geographic location | Raster elevation | Height on rendered mesh | Water class |
|---|---:|---:|---|
| Lyngseidet | 9 m | 15.0 m | Land |
| Jiehkkevárri | 1827 m | 1812.3 m | Land |
| Lyngen | 0 m | 0.0 m | Sea |
| Jægervatnet | 2 m | 2.0 m | Lake |

Projected positions and verified height multipliers at matched scroll positions reproduced exactly in the return run. The mesh height is interpolated on the active rendering tier. The source-grid elevation is the nearest raster cell and can differ, particularly near a summit.

Chromium submitted a 129 × 129 grid on SwiftShader. WebKit submitted a 257 × 257 grid. Ten visible marker observations in each engine compared the actual DOM transform with a separate reconstruction from WebGL uploads. The largest difference was 0.001 CSS pixels. [Full-detail registration](registration-webkit.json)

## Performance

After the entry assets had loaded, Chromium scrolled the native document across all four acts in 100 animation-frame steps. Each layout used three fresh browser contexts in serial runs. Times below are the median of the three trial statistics. Response bytes count encoded resource bodies and exclude GPU memory, HTTP overhead and intermediate decode memory. [Raw timing runs](performance.json)

| Viewport | Median frame | P95 frame | Resource bodies |
|---|---:|---:|---:|
| 1440 × 900 | 16.7 ms | 33.4 ms | 3.42 MB |
| 390 × 844 | 16.7 ms | 16.8 ms | 3.30 MB |

The reported graphics backend was ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0) (0x0000C0DE)), SwiftShader driver). Performance reflects this computer, viewport and browser configuration. Physical mobile hardware, sustained heat, battery use and physical GPU performance were unmeasured.

The packed, 2049 × 2049 engraved terrain texture, local source-grid heights, botanic plate, paper sample, and initial geographic still are included in the resource records. Each run confirmed the active economy renderer and a successful texture decode before timing. The initial HTML and compressed resource response bodies are distinct from decoded texture memory.

## Browser and input checks

| Engine | Unexpected page errors | Failed HTTP responses |
|---|---:|---:|
| chromium 156.0.8078.4 | 0 | 0 |
| webkit 27.2 | 0 | 0 |

The automated desktop WCAG 2/2.1 A and AA scan returned 0 violations in atlas, 0 violations in relief, 0 violations in landscape, 0 violations in horizon. These checks cover the settled compositions. Dedicated screen-reader and physical-input testing remain outstanding. [Chromium results](chromium.json) · [WebKit results](webkit.json)

The synthetic vertical touch gesture moved native scroll from 0 to 135 CSS pixels. The browser tests also exercised the terrain control, hash navigation, native wheel travel and browser resizing. [Input results](input.json) · [WebGL-disabled checks](fallback.json)

With WebGL disabled, emulated mobile loaded four 390 × 844 WebP compositions. Losing the live desktop context during Act IV loaded the 1440 × 900 horizon still. In system reduced motion, six intermediate scroll tests rendered their nearest settled act. The no-JavaScript document exposes the work, experience, contact links and credits.
