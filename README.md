# 7 Ways Your Brain Sabotages You Every Day (16:9 Longform + GitHub Cloud Render)

A ~10-minute (`573s`, `1920x1080`, `30fps`) 3D + 2D animated explainer built with **Three.js + Vite**, starring the Sky-Blue Hoodie Boy mascot across 8 animated chapters synced to `word_timings.json`.

## How to Render on GitHub Actions (Zero Local Load)
1. Create a new repository on GitHub (choose **Public** for unlimited free GitHub Actions minutes).
2. From this folder, push the code:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial 10-min 16:9 Three.js video project"
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
3. Go to the **Actions** tab on GitHub -> **Render 10-Min 16:9 Video**:
   - The workflow builds `dist/`, verifies all 8 chapters in `qa-preview` (`qa_sheet.jpg`), renders all frames in **8 parallel shards** (`render-shards`), generates the procedural music/SFX bed (`scripts/make_audio_bed.py`), and masters the final `-14 LUFS` MP4 (`final_10min_1080p.mp4`) in `assemble`.
4. Download **final-10min-1080p-video** (`work/final_10min_1080p.mp4`) directly from the workflow run's **Artifacts** section!

## Local Preview & QA
```bash
npm install
npm run build
python -m http.server 4196 --directory dist
python scripts/render_shard.py --url http://127.0.0.1:4196 --qa-only --width 1920 --height 1080
```
