# Release candidate · scroll comparison

The Vercel reference alias resolves to deployment `dpl_Ct7AiL5G7SbqSuxv8vYmyxtwRzYd` on `codex/northbound-personal-geography` at commit `280a5592aaece1cfef00ea25bf4f547b6c610c03`. Both recordings use local production builds, the same Chromium viewport at 1440 × 900, and equal native wheel distances and speeds in each direction.

- [Reference scroll recording](reference-scroll.webm)
- [Restored scroll recording](restored-scroll.webm)
- [CV icon in desktop navigation, 320 px navigation and Contact](cv-icon.png)

The wheel and touch gestures drive native scroll offsets in both builds. The candidate removes scenic rests, the global distance multiplier and the easing at each scroll interval boundary. The first six travel distances and 19 sampled progress values matched the reference at 1440 × 900. With emulated touch momentum, both builds ended at the same offset.

The candidate retains animated chapter links, the four added travel legs, and reading space where content overflows. Those reading intervals can shift the absolute anchors on smaller viewports. The two recordings reflect the artwork and content present in each build. Input testing used browser automation and emulation.

Chromium and WebKit checks covered dark and light CV placement, navigation through all eleven chapters, interruption, resize, reduced motion, lightbox scroll restoration and project controls. The coast handoff was compared at equivalent animation progress. The settled desktop scene matched the previous candidate outside the CV actions. The journey type check and production build and the root lint and build passed. There is no repository test script. The root build reports the existing CSS import-order warning.
