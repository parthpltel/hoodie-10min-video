#!/usr/bin/env python3
"""Render either QA beats or one parallel frame shard directly into MP4 via FFmpeg pipe."""
from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright


def launch_browser(p):
    launch_args = [
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--autoplay-policy=no-user-gesture-required",
    ]
    try:
        return p.chromium.launch(headless=True, channel="chrome", args=launch_args)
    except Exception:
        return p.chromium.launch(headless=True, args=launch_args)


def make_contact_sheet(images: list[Path], out_path: Path, cols: int = 4) -> None:
    if not images:
        return
    from PIL import Image, ImageDraw
    tw = 480
    first = Image.open(images[0])
    th = int(tw * first.height / first.width)
    first.close()
    rows = math.ceil(len(images) / cols)
    sheet = Image.new("RGB", (cols * tw, rows * th), (18, 18, 22))
    draw = ImageDraw.Draw(sheet)
    for idx, img_path in enumerate(images):
        im = Image.open(img_path).resize((tw, th), Image.Resampling.LANCZOS)
        r, c = divmod(idx, cols)
        sheet.paste(im, (c * tw, r * th))
        draw.rectangle([c * tw + 6, r * th + 6, c * tw + 220, r * th + 32], fill=(0, 0, 0))
        draw.text((c * tw + 12, r * th + 12), img_path.stem, fill=(255, 229, 0))
        im.close()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, quality=90)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:4196")
    ap.add_argument("--timings", default="work/audio/word_timings.json")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--width", type=int, default=1920)
    ap.add_argument("--height", type=int, default=1080)
    ap.add_argument("--qa-only", action="store_true")
    ap.add_argument("--shard", type=int, default=0)
    ap.add_argument("--total-shards", type=int, default=1)
    ap.add_argument("--out", default="work/chunks/chunk_00.mp4")
    ap.add_argument("--out-dir", default="work/qa")
    args = ap.parse_args()

    timings = json.loads(Path(args.timings).read_text(encoding="utf-8"))
    duration = float(timings["duration_sec"]) + 1.5
    chapters = timings.get("chapters", [])
    total_frames = max(1, int(round(duration * args.fps)))

    console_errors: list[str] = []
    page_errors: list[str] = []

    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": args.width, "height": args.height}, device_scale_factor=1)
        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.goto(args.url, wait_until="networkidle")
        page.wait_for_timeout(500)

        if not page.evaluate("() => typeof window.__SET_TIME === 'function'"):
            print("ERROR: window.__SET_TIME missing", file=sys.stderr)
            browser.close()
            return 2

        if args.qa_only:
            qa_dir = Path(args.out_dir)
            qa_dir.mkdir(parents=True, exist_ok=True)
            shots: list[Path] = []
            for ch in chapters:
                mid = round((ch["start"] + ch["end"]) * 0.5, 2)
                page.evaluate("(t) => window.__SET_TIME(t)", mid)
                page.wait_for_timeout(40)
                shot = qa_dir / f"ch_{ch['index']:02d}_{mid:.1f}s.png"
                page.screenshot(path=str(shot))
                shots.append(shot)
            make_contact_sheet(shots, qa_dir / "qa_sheet.jpg", cols=4)
            browser.close()
            print(f"QA_SHOTS: {len(shots)} saved to {qa_dir}")
            print(f"QA_SHEET: {qa_dir / 'qa_sheet.jpg'}")
            print(f"CONSOLE_ERRORS: {len(console_errors)}")
            print(f"PAGE_ERRORS: {len(page_errors)}")
            for e in console_errors + page_errors:
                print("  ERR:", e)
            return 1 if (console_errors or page_errors) else 0

        start_f = (total_frames * args.shard) // args.total_shards
        end_f = (total_frames * (args.shard + 1)) // args.total_shards
        shard_frames = end_f - start_f

        out_mp4 = Path(args.out)
        out_mp4.parent.mkdir(parents=True, exist_ok=True)
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            raise RuntimeError("ffmpeg not found on PATH")

        ff_cmd = [
            ffmpeg, "-y",
            "-f", "image2pipe",
            "-vcodec", "png",
            "-framerate", str(args.fps),
            "-i", "-",
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-preset", "veryfast",
            "-crf", "16",
            "-r", str(args.fps),
            str(out_mp4),
        ]
        proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)

        for idx, f in enumerate(range(start_f, end_f)):
            t = f / args.fps
            page.evaluate("(t) => window.__SET_TIME(t)", t)
            png_bytes = page.screenshot(type="png")
            assert proc.stdin is not None
            proc.stdin.write(png_bytes)
            if idx % 100 == 0 or idx == shard_frames - 1:
                print(f"[Shard {args.shard}] {idx + 1}/{shard_frames} frames ({t:.2f}s)", flush=True)

        assert proc.stdin is not None
        proc.stdin.close()
        ret = proc.wait()
        browser.close()
        if ret != 0:
            raise RuntimeError(f"FFmpeg exited with {ret}")

    if console_errors or page_errors:
        print(f"ERROR: {len(console_errors)} console errors, {len(page_errors)} page errors", file=sys.stderr)
        return 1
    print(f"CHUNK_DONE: {out_mp4} ({shard_frames} frames)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
