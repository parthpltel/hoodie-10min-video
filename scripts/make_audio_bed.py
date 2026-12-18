#!/usr/bin/env python3
"""Generate procedural ambient lo-fi/marimba music bed + chapter whoosh & accent SFX."""
import json
import math
import random
import wave
import struct
from pathlib import Path

SR = 44100


def add_sine_pluck(buf: list[float], t_sec: float, freq: float, dur: float, amp: float) -> None:
    start = int(t_sec * SR)
    n = int(dur * SR)
    for i in range(n):
        idx = start + i
        if idx >= len(buf):
            break
        dt = i / SR
        env = math.exp(-dt * 6.5) * min(1.0, dt / 0.008)
        buf[idx] += amp * env * (math.sin(2 * math.pi * freq * dt) + 0.25 * math.sin(4 * math.pi * freq * dt))


def add_whoosh(buf: list[float], t_sec: float, dur: float = 0.45, amp: float = 0.22) -> None:
    start = int(t_sec * SR)
    n = int(dur * SR)
    rng = random.Random(int(t_sec * 100))
    lp = 0.0
    for i in range(n):
        idx = start + i
        if idx >= len(buf):
            break
        p = i / n
        env = math.sin(math.pi * p) ** 1.4
        noise = rng.uniform(-1.0, 1.0)
        lp = lp * 0.86 + noise * 0.14
        buf[idx] += amp * env * lp


def add_chime(buf: list[float], t_sec: float, freq: float = 880.0, amp: float = 0.16) -> None:
    add_sine_pluck(buf, t_sec, freq, 0.38, amp)
    add_sine_pluck(buf, t_sec + 0.07, freq * 1.25, 0.42, amp * 0.8)


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    timings_path = root / "work/audio/word_timings.json"
    data = json.loads(timings_path.read_text(encoding="utf-8"))
    duration = float(data["duration_sec"]) + 1.5
    chapters = data.get("chapters", [])

    total_samples = int(math.ceil(duration * SR))
    buf = [0.0] * total_samples

    # Gentle lo-fi curiosity marimba arpeggio loop across full video
    scale = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23]
    step = 0.50
    t = 0.0
    idx = 0
    while t < duration - 0.8:
        freq = scale[idx % len(scale)]
        if idx % 16 == 0:
            add_sine_pluck(buf, t, freq * 0.5, 0.9, 0.11)
        add_sine_pluck(buf, t, freq, 0.48, 0.075)
        t += step
        idx += 1

    # Chapter transition whooshes & chimes
    for ch in chapters[1:]:
        add_whoosh(buf, max(0.0, ch["start"] - 0.2), 0.48, 0.26)
        add_chime(buf, ch["start"] + 0.05, 784.0, 0.15)

    out_wav = root / "work/audio/sfx_mix.wav"
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for v in buf:
            clamped = max(-0.95, min(0.95, v))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(frames)

    print(f"SFX_MIX: {out_wav} ({duration:.2f}s)")


if __name__ == "__main__":
    main()
