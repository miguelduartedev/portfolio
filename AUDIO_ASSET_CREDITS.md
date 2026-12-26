# Northbound audio provenance

All three runtime recordings are field recordings with an explicit [CC0 1.0 Universal dedication](https://creativecommons.org/publicdomain/zero/1.0/) on the original listing. The recordings contain environmental material. There is no underlying musical work in these assets and the Phase I mix contains no music. The source credit stays in this register.

The inputs are the public high-quality MP3 previews referenced by the original listings. Freesound documents [preview downloads](https://freesound.org/docs/api/overview.html#downloading-sounds) separately from its sign-in-only master files. Northbound serves the edited files locally.

| Runtime asset | Original recording and rights evidence | Original format | Runtime loop and bytes |
|---|---|---|---|
| `woodland.m4a` | [Birds in the forest by ottopa](https://freesound.org/people/ottopa/sounds/517537/), Vuosaari, Helsinki, Finland, 10 May 2020. Listing marks it CC0. | WAV, 48 kHz, 16-bit stereo, 3:24.752 | AAC-LC stereo, 44.1 kHz, 48 s, 694,952 bytes |
| `freshwater.m4a` | [Floating dock in plunging waves by LarsErikErtzgaardRingen](https://freesound.org/people/LarsErikErtzgaardRingen/sounds/607261/), Lake Heddal near Notodden, Norway. Listing marks it CC0. | WAV, 48 kHz, 24-bit binaural stereo, 13:30.097 | AAC-LC stereo, 44.1 kHz, 44 s, 637,578 bytes |
| `fells-wind.m4a` | [Wind and crows by cribbler](https://freesound.org/people/cribbler/sounds/734711/), Sundbyberg, Stockholm, Sweden. Listing marks it CC0. | WAV, 48 kHz, 24-bit stereo, 24:02.799 | AAC-LC stereo, 44.1 kHz, 39 s, 564,868 bytes |

## Edits

| Runtime asset | Source excerpt | Filters | Loop overlap | Integrated level before mix |
|---|---|---|---|---|
| Woodland | 0:39–1:30.8 | 90 Hz high-pass, 9.4 kHz low-pass | 3.8 s | −24.5 LUFS |
| Freshwater | 0:12–0:59.8 | 105 Hz high-pass, 7.8 kHz low-pass | 3.8 s | −28.2 LUFS |
| Fells wind | 0:13–0:56.2 | 95 Hz high-pass, 6.2 kHz low-pass | 4.2 s | −25.1 LUFS |

Edits preserve both channels. The woodland source has a narrow stereo image. The lake retains the texture of water moving around a dock. The fells recording comes from a Swedish hill rather than a Norwegian summit.

Each file uses a raised-cosine equal-power overlap and has 16,384 samples of cyclic audio before and after the loop. The configuration starts and wraps playback inside those margins. Level matching retains the recordings’ dynamics and leaves decoded peaks at or below −5 dBFS. The installed files total **1,897,398 bytes**.

## Alternatives and future chapters

- [Gentle lake laps by TRP](https://freesound.org/people/TRP/sounds/568819/), CC0. The source does not identify a location.
- [Moderate mountain wind by nicotep](https://freesound.org/people/nicotep/sounds/725630/), CC0. Recorded on Larrun in the Basque Country.
- For Chapters 04–07, audition sparse open atmosphere for the globe, [the CC0 dawn tram recording by soundandmelodies](https://freesound.org/people/soundandmelodies/sounds/776246/) for Lisbon, then move toward Finnish woodland and freshwater for Helsinki.
- For Chapters 08–11, audition quiet fjord water, sparse forest followed by the Baltic coastline, and a final passage of winter wind. [Helsinki ferry deck by soundandmelodies](https://freesound.org/people/soundandmelodies/sounds/776089/) is an explicitly CC0 coast candidate. Check it for motor noise before choosing.
- The music and transition buses are available for later use. A music candidate must clear both composition rights and the exact recording’s explicit CC0 dedication before auditioning it in the portfolio.
