#!/usr/bin/env python3
"""Concatenate rendered video shards losslessly and master -14 LUFS voice + SFX audio."""
from __future__ import annotations

import argparse
import subprocess
from pathlib import Path


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--chunks-dir", default="work/chunks")
    ap.add_argument("--audio", default="work/audio/voice.mp3")
    ap.add_argument("--sfx", default="work/audio/sfx_mix.wav")
    ap.add_argument("--out", default="work/final_10min_1080p.mp4")
    args = ap.parse_args()

    chunks_dir = Path(args.chunks_dir)
    chunks = sorted(chunks_dir.glob("**/chunk_*.mp4"))
    if not chunks:
        raise SystemExit(f"ERROR: no chunk_*.mp4 found under {chunks_dir}")

    concat_txt = chunks_dir / "concat.txt"
    concat_txt.write_text(
        "\n".join(f"file '{c.resolve().as_posix()}'" for c in chunks),
        encoding="utf-8",
    )

    video_only = chunks_dir / "stitched_video.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(video_only)],
        check=True,
    )

    out_mp4 = Path(args.out)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(video_only),
            "-i", args.audio,
            "-i", args.sfx,
            "-filter_complex",
            "[2:a]volume=0.30[sfx];[1:a][sfx]amix=inputs=2:duration=longest:dropout_transition=2,loudnorm=I=-14:TP=-1.5:LRA=11[aout]",
            "-map", "0:v:0",
            "-map", "[aout]",
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "192k",
            "-movflags", "+faststart",
            "-shortest",
            str(out_mp4),
        ],
        check=True,
    )
    print(f"FINAL_VIDEO: {out_mp4}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
