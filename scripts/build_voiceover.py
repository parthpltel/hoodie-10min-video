#!/usr/bin/env python3
"""Generate chapter-aligned edge-tts voiceover + merged word_timings.json + chapters.json."""
import asyncio
import json
import shutil
import subprocess
from pathlib import Path
import edge_tts

VOICE = "en-US-AndrewNeural"
RATE = "+0%"

CHAPTER_LABELS = [
    "INTRO • THE HIDDEN GLITCH",
    "TRAP 01 • THE 5-MIN SNOOZE",
    "TRAP 02 • MORNING PHONE HIJACK",
    "TRAP 03 • COFFEE BEFORE WATER",
    "TRAP 04 • THE DOORWAY EFFECT",
    "TRAP 05 • THE 2-MINUTE WALL",
    "TRAP 06 • DECISION FATIGUE",
    "TRAP 07 • MIDNIGHT RESET",
]


async def synth_one(text: str, mp3_path: Path) -> list[dict]:
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    words: list[dict] = []
    with mp3_path.open("wb") as f:
        async for chunk in comm.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                f.write(chunk["data"])
            elif ctype == "WordBoundary":
                start = chunk["offset"] / 10_000_000.0
                dur = chunk["duration"] / 10_000_000.0
                words.append({"word": chunk["text"], "start": start, "end": start + dur})
    return words


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        text=True,
    ).strip()
    return float(out)


async def main_async(root: Path) -> None:
    paras = [p.strip() for p in (root / "work/narration.txt").read_text(encoding="utf-8").split("\n\n") if p.strip()]
    tmp = root / "work/audio/_chapters"
    tmp.mkdir(parents=True, exist_ok=True)
    out_audio = root / "work/audio"
    out_audio.mkdir(parents=True, exist_ok=True)

    all_words: list[dict] = []
    chapters: list[dict] = []
    concat_lines: list[str] = []
    cursor = 0.0

    for idx, para in enumerate(paras):
        seg_mp3 = tmp / f"ch_{idx:02d}.mp3"
        seg_words = []
        for attempt in range(5):
            try:
                seg_words = await synth_one(para, seg_mp3)
                if seg_words:
                    break
            except Exception as exc:
                print(f"Chapter {idx} attempt {attempt + 1} failed: {exc}", flush=True)
                await asyncio.sleep(2)
        if not seg_mp3.exists() or seg_mp3.stat().st_size == 0:
            raise RuntimeError(f"Failed synthesizing chapter {idx}")

        dur = ffprobe_duration(seg_mp3)
        chapters.append({
            "index": idx,
            "label": CHAPTER_LABELS[idx] if idx < len(CHAPTER_LABELS) else f"CHAPTER {idx}",
            "start": round(cursor, 3),
            "end": round(cursor + dur, 3),
        })
        for w in seg_words:
            all_words.append({
                "word": w["word"],
                "start": round(cursor + w["start"], 3),
                "end": round(cursor + w["end"], 3),
            })
        concat_lines.append(f"file '{seg_mp3.resolve().as_posix()}'")
        cursor += dur
        print(f"Synthesized chapter {idx}: {dur:.2f}s, {len(seg_words)} words (total {cursor:.2f}s)", flush=True)

    concat_txt = tmp / "concat.txt"
    concat_txt.write_text("\n".join(concat_lines), encoding="utf-8")
    voice_mp3 = out_audio / "voice.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c:a", "libmp3lame", "-b:a", "64k", str(voice_mp3)],
        check=True,
    )
    shutil.rmtree(tmp, ignore_errors=True)

    final_dur = ffprobe_duration(voice_mp3)
    timings_payload = {
        "voice": VOICE,
        "duration_sec": round(final_dur, 3),
        "word_count": len(all_words),
        "words": all_words,
        "chapters": chapters,
    }
    (out_audio / "word_timings.json").write_text(json.dumps(timings_payload, indent=2), encoding="utf-8")
    pub_dir = root / "src/assets"
    pub_dir.mkdir(parents=True, exist_ok=True)
    (pub_dir / "word_timings.json").write_text(json.dumps(timings_payload, indent=2), encoding="utf-8")
    print(f"DONE: {final_dur:.2f}s, {len(all_words)} words, {len(chapters)} chapters")


if __name__ == "__main__":
    asyncio.run(main_async(Path(__file__).resolve().parents[1]))
