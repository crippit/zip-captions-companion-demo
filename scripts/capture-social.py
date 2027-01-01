#!/usr/bin/env python3
"""Deterministic frame-accurate capture and FFmpeg/Gifsicle encoder for Zip Captions social exports."""

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

CHROME_CANDIDATES = [
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
]


def find_chrome():
    for path in CHROME_CANDIDATES:
        if os.path.isfile(path) and os.access(path, os.X_OK):
            return path
    return None


def run_cmd(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(
            f"Command failed ({res.returncode}): {' '.join(cmd)}\nSTDERR:\n{res.stderr}"
        )
    return res


def encode_mp4(frames_dir: Path, out_path: Path, fps: int):
    cmd = [
        "ffmpeg",
        "-y",
        "-framerate",
        str(fps),
        "-i",
        str(frames_dir / "frame_%04d.png"),
        "-c:v",
        "libx264",
        "-profile:v",
        "high",
        "-level",
        "4.0",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "18",
        "-movflags",
        "+faststart",
        "-an",
        str(out_path),
    ]
    run_cmd(cmd)


def encode_gif(
    frames_dir: Path,
    out_path: Path,
    fps: int,
    gif_fps: int,
    gif_width: int,
    style: str,
):
    palette_path = frames_dir / "palette.png"
    raw_gif = frames_dir / "raw.gif"
    opt_gif = frames_dir / "opt.gif"
    vf_base = f"fps={gif_fps},scale={gif_width}:-1:flags=lanczos"

    # Pass 1: adaptive palette weighted toward changing regions (diff mode)
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-framerate",
            str(fps),
            "-i",
            str(frames_dir / "frame_%04d.png"),
            "-vf",
            f"{vf_base},palettegen=max_colors=256:stats_mode=diff",
            str(palette_path),
        ]
    )

    # Pass 2: high-quality Sierra2_4A dithering with rectangle diff frames
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-framerate",
            str(fps),
            "-i",
            str(frames_dir / "frame_%04d.png"),
            "-i",
            str(palette_path),
            "-lavfi",
            f"{vf_base} [x]; [x][1:v] paletteuse=dither=sierra2_4a:diff_mode=rectangle",
            "-loop",
            "0",
            str(raw_gif),
        ]
    )

    # Optimize losslessly first
    run_cmd(["gifsicle", "-O3", "--colors", "256", str(raw_gif), "-o", str(opt_gif)])
    target_limit_bytes = int((7.5 if style == "desk" else 5.0) * 1024 * 1024)
    hard_limit_bytes = int(8.0 * 1024 * 1024)

    lossy_used = None
    if opt_gif.stat().st_size > target_limit_bytes:
        tmp_lossy = frames_dir / "opt_lossy30.gif"
        run_cmd(
            [
                "gifsicle",
                "-O3",
                "--lossy=30",
                "--colors",
                "256",
                str(raw_gif),
                "-o",
                str(tmp_lossy),
            ]
        )
        opt_gif = tmp_lossy
        lossy_used = 30

    if opt_gif.stat().st_size > hard_limit_bytes:
        tmp_lossy2 = frames_dir / "opt_lossy55.gif"
        run_cmd(
            [
                "gifsicle",
                "-O3",
                "--lossy=55",
                "--colors",
                "256",
                str(raw_gif),
                "-o",
                str(tmp_lossy2),
            ]
        )
        opt_gif = tmp_lossy2
        lossy_used = 55

    shutil.copy2(opt_gif, out_path)
    return lossy_used


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", required=True)
    parser.add_argument("--width", type=int, required=True)
    parser.add_argument("--height", type=int, required=True)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--gif-fps", type=int, default=15)
    parser.add_argument("--gif-width", type=int, required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--name", required=True)
    parser.add_argument("--style", default="studio")
    parser.add_argument("--formats", default="gif,mp4")
    parser.add_argument("--save-keyframes", default="")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    formats = {f.strip().lower() for f in args.formats.split(",") if f.strip()}
    keyframe_targets_ms = [1000, 3500, 4420, 8000, 10500]
    kf_dir = Path(args.save_keyframes) if args.save_keyframes else None
    if kf_dir:
        kf_dir.mkdir(parents=True, exist_ok=True)

    results = []
    with tempfile.TemporaryDirectory(prefix="zip_social_") as tmp:
        frames_dir = Path(tmp)
        chrome_path = find_chrome()

        with sync_playwright() as p:
            launch_kwargs = {
                "headless": True,
                "args": [
                    "--disable-gpu-sandbox",
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                    "--no-sandbox",
                ],
            }
            if chrome_path:
                launch_kwargs["executable_path"] = chrome_path

            browser = p.chromium.launch(**launch_kwargs)
            context = browser.new_context(
                viewport={"width": args.width, "height": args.height},
                device_scale_factor=1,
            )
            page = context.new_page()
            page.goto(args.url, wait_until="load", timeout=30000)

            duration_ms = page.evaluate(
                """async () => {
                    await window.__SOCIAL_STAGE__.ready;
                    await document.fonts.ready;
                    const imgs = Array.from(document.querySelectorAll('img'));
                    await Promise.all(imgs.map((img) => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
                    return window.__SOCIAL_STAGE__.durationMs;
                }"""
            )

            total_frames = int(round((duration_ms / 1000.0) * args.fps))
            saved_kf = set()

            for frame_idx in range(total_frames):
                t_ms = (frame_idx / args.fps) * 1000.0
                page.evaluate(f"window.__SOCIAL_STAGE__.stepTo({t_ms:.3f})")
                frame_path = frames_dir / f"frame_{frame_idx:04d}.png"
                page.screenshot(path=str(frame_path), type="png", animations="allow")

                if kf_dir:
                    for target_ms in keyframe_targets_ms:
                        if target_ms not in saved_kf and abs(t_ms - target_ms) <= (500.0 / args.fps):
                            shutil.copy2(frame_path, kf_dir / f"{args.name}-t{target_ms}ms.png")
                            saved_kf.add(target_ms)

            browser.close()

        duration_s = round(total_frames / args.fps, 2)
        if "mp4" in formats:
            mp4_path = out_dir / f"{args.name}.mp4"
            encode_mp4(frames_dir, mp4_path, args.fps)
            size_bytes = mp4_path.stat().st_size
            results.append(
                {
                    "format": "mp4",
                    "path": str(mp4_path),
                    "width": args.width,
                    "height": args.height,
                    "fps": args.fps,
                    "duration_s": duration_s,
                    "frames": total_frames,
                    "bytes": size_bytes,
                    "mb": round(size_bytes / (1024 * 1024), 2),
                }
            )

        if "gif" in formats:
            gif_path = out_dir / f"{args.name}.gif"
            gif_height = int(round(args.height * (args.gif_width / args.width)))
            lossy_used = encode_gif(
                frames_dir,
                gif_path,
                args.fps,
                args.gif_fps,
                args.gif_width,
                args.style,
            )
            size_bytes = gif_path.stat().st_size
            results.append(
                {
                    "format": "gif",
                    "path": str(gif_path),
                    "width": args.gif_width,
                    "height": gif_height,
                    "fps": args.gif_fps,
                    "duration_s": duration_s,
                    "frames": int(round(duration_s * args.gif_fps)),
                    "lossy": lossy_used,
                    "bytes": size_bytes,
                    "mb": round(size_bytes / (1024 * 1024), 2),
                }
            )

    print(json.dumps(results))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
