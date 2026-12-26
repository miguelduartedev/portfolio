"""Rebuild the Northbound loops from the CC0 inputs in AUDIO_ASSET_CREDITS.md."""

import argparse
from pathlib import Path
import subprocess

import numpy as np


RATE = 44_100
PADDING = 16_384

# Source name, output name, source start, loop length, overlap, EQ, LUFS target,
# seam rotation in samples, and events (source seconds, half-width, gain in dB).
TRACKS = (
    (
        "forest", "woodland", 39, 48, 3.8,
        "highpass=f=90,lowpass=f=9400,equalizer=f=3200:t=o:w=1.6:g=-1.9,treble=f=5500:g=-1.5",
        -25.8, 0,
        ((44.65, 0.32, -2.0), (59.65, 0.4, -2.2), (62.95, 0.52, -4.5),
         (69.85, 0.42, -2.2), (75.55, 0.38, -2.5), (83.85, 0.55, -4.0),
         (88.95, 0.38, -2.0), (90.65, 0.40, -3.2)),
    ),
    (
        "lake-norway", "freshwater", 12, 44, 3.8,
        "highpass=f=105,lowpass=f=7800,treble=f=3800:g=-2.0",
        -27.7, 1024,
        ((25.75, 0.49, -2.4), (31.65, 0.43, -1.7), (43.65, 0.68, -3.7),
         (46.75, 0.36, -1.3)),
    ),
    (
        "wind", "fells-wind", 13, 39, 4.2,
        "highpass=f=135,lowpass=f=6200,equalizer=f=300:t=o:w=1.3:g=-1.5,treble=f=3500:g=-1.3",
        -25.8, 0,
        ((22.03, 1.12, -3.8), (23.55, 0.56, -2.0), (34.65, 0.62, -1.5)),
    ),
    (
        "lisbon-balcony", "lisbon", 22.75, 47, 4.0,
        "highpass=f=92,lowpass=f=6800,equalizer=f=430:t=o:w=1.5:g=-1.2,treble=f=3300:g=-2.2",
        -26.4, 256,
        ((36.85, 0.62, -2.6), (38.85, 0.48, -1.3), (45.45, 0.55, -1.5),
         (47.75, 0.45, -1.2), (69.75, 0.52, -1.2)),
    ),
    (
        "fjord-skarsvag-selection", "fjord", 25.0, 40, 4.4,
        "highpass=f=95,lowpass=f=7900,equalizer=f=430:t=o:w=1.5:g=-1.4,treble=f=3900:g=-1.0",
        -26.7, 3072,
        ((43.25, 0.8, -2.7), (43.45, 0.24, -3.2), (44.06, 0.2, -1.8)),
    ),
    (
        "woods-nationalpark-selection", "clearing", 11.5, 66, 5.2,
        "highpass=f=120,lowpass=f=7800,equalizer=f=2800:t=o:w=1.7:g=-1.8,"
        "treble=f=5000:g=-1.8,stereotools=slev=0.58",
        -27.8, 512,
        ((18.75, 0.7, -1.6), (54.25, 0.7, -1.2), (63.8, 4.3, -1.3), (81.43, 0.25, -4.5)),
    ),
    (
        "coast-denmark", "baltic-coast", 15.75, 42, 3.8,
        "highpass=f=116,lowpass=f=8600,equalizer=f=265:t=o:w=1.5:g=-1.4,treble=f=4700:g=-0.9",
        -26.7, 3072,
        ((18.7, 1.0, -2.0), (26.45, 0.88, -3.1), (26.44, 0.2, -3.3),
         (44.45, 0.67, -1.4), (45.06, 0.32, -2.8), (51.75, 0.59, -1.4),
         (58.2, 0.68, -1.7)),
    ),
    (
        "winter-quaqtaq", "winter-air", 75.4, 46, 4.8,
        "highpass=f=125,lowpass=f=3400,equalizer=f=430:t=o:w=1.5:g=-1.35,treble=f=1950:g=-1.6",
        -28.8, 3072,
        (),
    ),
)


# Each shot gets its own silence-padded slot in the finale cue bank. The two
# chime registers come from a single recorded strike and never play together.
DETAILS = (
    ("chime-percussionfiend", 0.08, 0.20, 4.6, RATE,
     "highpass=f=390,lowpass=f=4300,treble=f=2400:g=-3.6", 0.93, 1.0, -13.5, 0.17, 0.75),
    ("chime-percussionfiend", 0.08, 5.0, 5.1, round(RATE * 2 ** (-3 / 12)),
     "highpass=f=330,lowpass=f=3650,treble=f=2200:g=-3.6", 1.0, 0.91, -13.5, 0.20, 0.80),
    ("owl-grand-duc", 43.85, 10.3, 2.4, RATE,
     "highpass=f=140,lowpass=f=1850,treble=f=1050:g=-2.2", 0.85, 1.0, -12.0, 0.18, 0.56),
)


def run(ffmpeg, *arguments, data=None, quiet=True):
    verbosity = ["-loglevel", "error"] if quiet else []
    return subprocess.run(
        [ffmpeg, "-hide_banner", *verbosity, *arguments],
        input=data, capture_output=True, check=True,
    )


def prepare(track, sources, output, ffmpeg):
    source, name, start, duration, overlap, eq, target, rotation, events = track
    length, blend = round(duration * RATE), round(overlap * RATE)
    raw = run(
        ffmpeg, "-ss", str(start), "-i", str(sources / (source + ".mp3")),
        "-t", str(duration + overlap), "-af", eq, "-ar", str(RATE), "-ac", "2",
        "-f", "f32le", "-",
    ).stdout
    samples = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    if len(samples) < length + blend:
        raise ValueError(f"{source} is shorter than the documented excerpt")

    for center, width, gain_db in events:
        first = max(0, round((center - width - start) * RATE))
        end = min(len(samples), round((center + width - start) * RATE))
        seconds = start + np.arange(first, end) / RATE
        distance = np.clip(np.abs(seconds - center) / width, 0, 1)
        attenuation = 10 ** (gain_db * (1 + np.cos(np.pi * distance)) / 40)
        samples[first:end] *= attenuation[:, None]

    fade = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, blend)))[:, None]
    seam = samples[length:length + blend] * np.sqrt(1 - fade) + samples[:blend] * np.sqrt(fade)
    loop = np.concatenate((samples[blend:length], seam)).astype(np.float32)
    loop = np.roll(loop, rotation, axis=0)
    pcm = ("-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-")
    meter = run(ffmpeg, *pcm, "-af", "ebur128", "-f", "null", "-",
                data=loop.tobytes(), quiet=False).stderr.decode()
    loudness = float(meter.rsplit("Integrated loudness:", 1)[1].split("I:", 1)[1].split()[0])
    # Match the artistic bed levels in LUFS. The peak ceiling is a headroom check.
    gain = min(target - loudness, -5 - 20 * np.log10(np.max(np.abs(loop))))
    padded = np.concatenate((loop[-PADDING:], loop, loop[:PADDING]))
    padded *= 10 ** (gain / 20)
    destination = output / (name + ".m4a")
    run(ffmpeg, "-y", *pcm, "-c:a", "aac", "-b:a", "112k", "-movflags", "+faststart",
        str(destination), data=padded.tobytes())

    decoded = np.frombuffer(run(ffmpeg, "-i", str(destination), "-f", "f32le", "-").stdout,
                            np.float32).reshape(-1, 2)
    boundary = np.max(np.abs(decoded[PADDING] - decoded[PADDING + length - 1]))
    peak = 20 * np.log10(np.max(np.abs(decoded)))
    print(f"{name:12} {destination.stat().st_size:7} bytes  {loudness + gain:5.1f} LUFS  "
          f"{peak:5.1f} dBFS peak  {boundary:.6f} loop boundary step")


def prepare_details(sources, output, ffmpeg):
    bank = np.zeros((round(12.9 * RATE), 2), dtype=np.float32)
    for name, start, slot, seconds, rate, eq, left, right, peak, fade_in, fade_out in DETAILS:
        pcm = run(
            ffmpeg, "-ss", str(start), "-i", str(sources / (name + ".mp3")),
            "-t", str(seconds), "-af", f"aresample={RATE},asetrate={rate},{eq}",
            "-ar", str(RATE), "-ac", "2", "-f", "f32le", "-",
        ).stdout
        length = round(seconds * RATE)
        samples = np.frombuffer(pcm, np.float32).reshape(-1, 2)[:length].copy()
        if len(samples) < length:
            raise ValueError(f"{name} is shorter than its documented cue")
        level = np.max(np.abs(samples))
        if not level:
            raise ValueError(f"{name} is silent")
        samples *= 10 ** (peak / 20) / level
        samples *= np.array([left, right], dtype=np.float32)
        attack, tail = round(fade_in * RATE), round(fade_out * RATE)
        samples[:attack] *= (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, attack)))[:, None]
        samples[-tail:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, tail)))[:, None]
        first = round(slot * RATE)
        bank[first:first + length] = samples

    destination = output / "winter-details.m4a"
    run(ffmpeg, "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-",
        "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart",
        str(destination), data=bank.tobytes())
    print(f"winter-details {destination.stat().st_size:7} bytes  {len(bank)/RATE:.1f} s")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources", type=Path, help="directory with the documented input MP3s")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--track", choices=[*(track[1] for track in TRACKS), "winter-details"])
    parser.add_argument("--output", type=Path,
                        default=Path(__file__).resolve().parents[1] / "public" / "audio")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for track in TRACKS:
        if args.track is None or track[1] == args.track:
            prepare(track, args.sources, args.output, args.ffmpeg)
    if args.track in (None, "winter-details"):
        prepare_details(args.sources, args.output, args.ffmpeg)


if __name__ == "__main__":
    main()
