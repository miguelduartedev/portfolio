# Northbound audio provenance

All seven runtime recordings are field recordings with an explicit [CC0 1.0 Universal dedication](https://creativecommons.org/publicdomain/zero/1.0/) on the original listing. The recordings contain environmental material. There is no underlying musical work in these assets and the mix contains no music. The source credit stays in this register.

The inputs are the public high-quality MP3 previews referenced by the original listings. Freesound documents [preview downloads](https://freesound.org/docs/api/overview.html#downloading-sounds) separately from its sign-in-only master files. Northbound serves the edited files locally.

| Runtime asset | Original recording and rights evidence | Original format | Runtime loop and bytes |
|---|---|---|---|
| `woodland.m4a` | [Birds in the forest by ottopa](https://freesound.org/people/ottopa/sounds/517537/), Vuosaari, Helsinki, Finland, 10 May 2020. Listing marks it CC0. | WAV, 48 kHz, 16-bit stereo, 3:24.752 | AAC-LC stereo, 44.1 kHz, 48 s, 694,929 bytes |
| `freshwater.m4a` | [Floating dock in plunging waves by LarsErikErtzgaardRingen](https://freesound.org/people/LarsErikErtzgaardRingen/sounds/607261/), Lake Heddal near Notodden, Norway. Listing marks it CC0. | WAV, 48 kHz, 24-bit binaural stereo, 13:30.097 | AAC-LC stereo, 44.1 kHz, 44 s, 637,286 bytes |
| `fells-wind.m4a` | [Wind and crows by cribbler](https://freesound.org/people/cribbler/sounds/734711/), Sundbyberg, Stockholm, Sweden. Listing marks it CC0. | WAV, 48 kHz, 24-bit stereo, 24:02.799 | AAC-LC stereo, 44.1 kHz, 39 s, 564,876 bytes |
| `lisbon.m4a` | [Lisbon center ambience from a balcony by pblzr](https://freesound.org/people/pblzr/sounds/558959/), central Lisbon, Portugal, published 17 February 2021. Listing marks it CC0. | WAV, 48 kHz, 24-bit stereo, 1:17 | AAC-LC stereo, 44.1 kHz, 47 s, 678,635 bytes |
| `fjord.m4a` | [Skarsvåg Fjordatmo by jensfelger](https://freesound.org/people/jensfelger/sounds/754220/), Skarsvåg, Magerøya, Norway. Listing marks it CC0. | MP3, 44.1 kHz, 320 kbps stereo, 54:36.340 | AAC-LC stereo, 44.1 kHz, 40 s, 579,603 bytes |
| `clearing.m4a` | [Daytime wind and distant birds in a national park by balanced](https://freesound.org/people/balanced/sounds/857824/), a valley near Tervajärvi in Repovesi National Park, Finland, 7 June 2026. Listing marks it CC0. | WAV, 48 kHz, 24-bit stereo, 9:36.798 | AAC-LC stereo, 44.1 kHz, 66 s, 953,244 bytes |
| `baltic-coast.m4a` | [Waves Denmark.wav by Rimmer](https://freesound.org/people/Rimmer/sounds/614400/), Bornholm, Denmark. Listing marks it CC0. | WAV, 48 kHz, 16-bit stereo, 1:01.560 | AAC-LC stereo, 44.1 kHz, 42 s, 610,500 bytes |

## Edits

| Runtime asset | Source excerpt | Shaping | Loop overlap | Integrated level before mix |
|---|---|---|---|---|
| Woodland | 0:39–1:30.8 | 90 Hz high-pass, 9.4 kHz low-pass, −1.9 dB near 3.2 kHz, −1.5 dB high shelf at 5.5 kHz. Eight local cuts of 2–4.5 dB soften prominent calls. | 3.8 s | −25.8 LUFS |
| Freshwater | 0:12–0:59.8 | 105 Hz high-pass, 7.8 kHz low-pass, −2 dB high shelf at 3.8 kHz. Four local cuts of 1.3–3.7 dB soften individual splashes. | 3.8 s | −27.7 LUFS |
| Fells wind | 0:13–0:56.2 | 135 Hz high-pass, 6.2 kHz low-pass, −1.5 dB near 300 Hz, −1.3 dB high shelf at 3.5 kHz. Three local cuts of 1.5–3.8 dB soften gusts. | 4.2 s | −25.8 LUFS |
| Lisbon | 0:22.75–1:13.75 | 92 Hz high-pass, 6.8 kHz low-pass, −1.2 dB near 430 Hz, −2.2 dB high shelf at 3.3 kHz. Five local cuts of 1.2–2.6 dB soften brief peaks. | 4 s | −26.4 LUFS |
| Skarsvåg fjord | 0:25–1:09.4 | 95 Hz high-pass, 7.9 kHz low-pass, −1.4 dB near 430 Hz, −1 dB high shelf at 3.9 kHz. Three local cuts of 1.8–3.2 dB soften brief peaks. | 4.4 s | −26.7 LUFS |
| Repovesi clearing | 0:11.5–1:22.7 | 120 Hz high-pass, 7.8 kHz low-pass, −1.8 dB near 2.8 kHz, −1.8 dB high shelf at 5 kHz. Stereo side gain 0.58. Four local cuts of 1.2–4.5 dB soften individual events and a broad swell. | 5.2 s | −27.8 LUFS |
| Bornholm coast | 0:15.75–1:01.55 | 116 Hz high-pass, 8.6 kHz low-pass, −1.4 dB near 265 Hz, −0.9 dB high shelf at 4.7 kHz. Seven local cuts of 1.4–3.3 dB soften splashes and isolated peaks. | 3.8 s | −26.7 LUFS |

Edits preserve both channels and use gradual ramps around local cuts. The woodland source has a narrow stereo image. The lake retains the texture of water moving around a dock. The fells recording comes from a Swedish hill. No compression or artificial reverb is used.

Each export uses a raised-cosine equal-power overlap and has 16,384 samples of cyclic audio before and after the loop. Seam rotations chosen to reduce decoded wrap discontinuities are 1,024 samples for the lake, 256 for Lisbon, 512 for Repovesi and 3,072 each for Skarsvåg and Bornholm. The installed files total **4,719,073 bytes**.

## Reproduce the exports

The first Phase I mix is preserved at `8bbc30b`. The approved Phase I mix and its three exports are preserved at `21ffd2d`. The approved Phase II mix and controls are preserved at `97bafac`. [The preparation script](scripts/prepare-audio.py) rebuilds the refined files with Python, NumPy and FFmpeg 7.1. Supply these publicly available CC0 preview inputs under the names shown.

| Local input name | Preview | SHA-256 |
|---|---|---|
| `forest.mp3` | [Freesound HQ preview](https://cdn.freesound.org/previews/517/517537_10142731-hq.mp3) | `483379e07deff0f0180f3a3f8a84cc46b0949696fa4cf9f14a5e66852411fbf8` |
| `lake-norway.mp3` | [Freesound HQ preview](https://cdn.freesound.org/previews/607/607261_11576705-hq.mp3) | `a74da415e33bb850de7c639e8885605463f56cf8a9a1e6d2c7dc87cc24fba412` |
| `wind.mp3` | [Freesound HQ preview](https://cdn.freesound.org/previews/734/734711_3728489-hq.mp3) | `d068c6e33c8532327468387e9640d4f0155ab13e1ba0f2a6a3658c2444b28ce1` |
| `lisbon-balcony.mp3` | [Freesound HQ preview](https://cdn.freesound.org/previews/558/558959_962598-hq.mp3) | `c59e7e35bf342d0ec9fb0dcbad73d912e64d9c86119b38f37b6e3301ce7b659d` |
| `fjord-skarsvag-selection.mp3` | [Freesound HQ preview](https://cdn.freesound.org/previews/754/754220_6750383-hq.mp3), bytes 0–1,999,999 | `5a1f6bc045c98a68e4d1a2843c7297f009bead06fae0a64d34bc790493d34fd6` |
| `woods-nationalpark-selection.mp3` | [Freesound HQ preview](https://cdn.freesound.org/previews/857/857824_355235-hq.mp3), bytes 0–2,399,999 | `e67e1f63e5b078adb22dfd1c90518e14561681edc70626c50ef71ea1757210ff` |
| `coast-denmark.mp3` | [Freesound HQ preview](https://cdn.freesound.org/previews/614/614400_11944544-hq.mp3) | `33ffc9673ab0c6f37a92a402b65f874bc9b8565cb196e9bed723fe17f54b70e5` |

For each ranged preview request the listed inclusive range with `curl --range 0-1999999` or `curl --range 0-2399999`, then confirm the hash before preparing the loop.

```sh
python3 scripts/prepare-audio.py /path/to/cc0-inputs --output /path/to/rendered-loops
```

Pass `--track` with an export name such as `clearing` to rebuild one file.

## Alternatives and future chapters

- [Gentle lake laps by TRP](https://freesound.org/people/TRP/sounds/568819/), CC0. The source does not identify a location.
- [Moderate mountain wind by nicotep](https://freesound.org/people/nicotep/sounds/725630/), CC0. Recorded on Larrun in the Basque Country.
- Lisbon alternatives with explicit CC0 listings include [Rua Augusto Rosa at dawn by soundandmelodies](https://freesound.org/people/soundandmelodies/sounds/776246/), [São Pedro de Alcântara bells and tram by abomfim](https://freesound.org/people/abomfim/sounds/510981/) and [Alameda daytime by pblzr](https://freesound.org/people/pblzr/sounds/883188/). The selected balcony excerpt offered a steadier level and an elevated perspective.
- The globe uses the tail of the approved fells recording. Helsinki reuses the woodland and freshwater files at lower individual gains.
- [Fjord waves by helenespring](https://freesound.org/people/helenespring/sounds/730250/) is an explicitly CC0, 24-second phone recording of the Trondheim shoreline. Its strong, closely spaced wave peaks favoured the longer, calmer Skarsvåg excerpt.
- [Helsinki ferry deck by soundandmelodies](https://freesound.org/people/soundandmelodies/sounds/776089/) is explicitly CC0. Its persistent low-frequency energy favoured a shoreline source. The [Tallinn waves listing](https://freesound.org/people/soundandmelodies/sounds/776133/) is also CC0. Bornholm had more distinct wave motion in the measured excerpts.
- The fjord’s original field bed includes open air alongside water. Repovesi uses the existing natural bird detail sparingly, with no separate species call. The coast fades to silence into Chapter 11.
- The music and transition buses are available for later use. A music candidate must clear both composition rights and the exact recording’s explicit CC0 dedication before auditioning it in the portfolio.
