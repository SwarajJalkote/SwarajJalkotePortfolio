#!/usr/bin/env python3
"""Builds the night poster and night videos from the day media and one AI-generated night still.

The night still only has to match the day poster's layout (an AI edit of the same picture does). The change in
lighting between the two stills, a smooth per-pixel, per-channel gain, is then applied to every frame of the day
videos. So the night videos keep all the day motion and detail (text, steam, petals, loop point) and only the lighting
changes. The gain is blurred a little so small misalignments do not leave halos.

Usage:
  python3 pipeline/make-night.py --day-poster src/media/cafe-poster.webp --night-still pipeline/reference/cafe-night-still.png \
      --video src/media/cafe-loop.mp4 --out src/media/cafe-night-loop --poster-out src/media/cafe-night-poster.webp

For 4K, run it again with --video src/media/cafe-loop-4k.mp4 --out src/media/cafe-night-loop-4k (no poster).
Needs ffmpeg (libx264, libvpx-vp9, libwebp), numpy, opencv-python-headless and pillow. Set FFMPEG to override the binary.
"""
import argparse
import json
import os
import subprocess

import cv2
import numpy as np
from PIL import Image

EPS = 0.02  # keeps the ratio stable where the day picture is almost black
MAX_GAIN = 4.0
# Where the generator stamped its sparkle (1920x1080 space, x0, y0, x1, y1): filled in from the gain around it.
SPARKLE = (1796, 956, 1876, 1036)


def load_rgb(path):
    return np.asarray(Image.open(path).convert('RGB'), dtype=np.float32) / 255


def build_gain(day, night, sigma):
    blur = lambda im: cv2.GaussianBlur(im, (0, 0), sigma)
    gain = np.clip((blur(night) + EPS) / (blur(day) + EPS), 0, MAX_GAIN).astype(np.float32)
    # Fill the sparkle box from the gain around it: blur only the known pixels, then divide by the blurred coverage.
    x0, y0, x1, y1 = SPARKLE
    known = np.ones(gain.shape[:2], np.float32)
    known[y0:y1, x0:x1] = 0
    wide = lambda im: cv2.GaussianBlur(im, (0, 0), 24)
    fill = wide(gain * known[..., None]) / np.maximum(wide(known), 1e-4)[..., None]
    gain[y0:y1, x0:x1] = fill[y0:y1, x0:x1]
    return gain


def probe(ffprobe_or_ffmpeg, path):
    """Width, height and fps of a video, read from ffmpeg's banner."""
    out = subprocess.run([ffprobe_or_ffmpeg, '-hide_banner', '-i', path], capture_output=True, text=True).stderr
    import re

    m = re.search(r'Video:.*?, (\d{3,5})x(\d{3,5})', out)
    f = re.search(r'(\d+(?:\.\d+)?) fps', out)
    return int(m.group(1)), int(m.group(2)), float(f.group(1))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--day-poster', required=True)
    ap.add_argument('--night-still', required=True)
    ap.add_argument('--video', required=True, help='the finished day loop (mp4)')
    ap.add_argument('--out', required=True, help='output path without extension')
    ap.add_argument('--poster-out', help='also write the night poster (webp)')
    ap.add_argument('--sigma', type=float, default=3.0)
    ap.add_argument('--crf-mp4', default='22')
    ap.add_argument('--crf-webm', default='32')
    a = ap.parse_args()
    ffmpeg = os.environ.get('FFMPEG', 'ffmpeg')

    day = load_rgb(a.day_poster)
    h, w = day.shape[:2]
    night = cv2.resize(load_rgb(a.night_still), (w, h), interpolation=cv2.INTER_AREA)
    gain = build_gain(day, night, a.sigma)

    if a.poster_out:
        poster = np.clip(day * gain, 0, 1)
        Image.fromarray((poster * 255 + 0.5).astype(np.uint8)).save(a.poster_out, quality=82, method=6)
        print('wrote', a.poster_out)

    vw, vh, fps = probe(ffmpeg, a.video)
    g = gain if (vw, vh) == (w, h) else cv2.resize(gain, (vw, vh), interpolation=cv2.INTER_LINEAR)

    dec = subprocess.Popen(
        [ffmpeg, '-hide_banner', '-loglevel', 'error', '-i', a.video, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
        stdout=subprocess.PIPE,
    )

    def encoder(args, path):
        return subprocess.Popen(
            [ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
             '-s', f'{vw}x{vh}', '-framerate', str(fps), '-i', '-', '-an', *args, path],
            stdin=subprocess.PIPE,
        )

    enc_mp4 = encoder(['-c:v', 'libx264', '-crf', a.crf_mp4, '-preset', 'slow', '-pix_fmt', 'yuv420p',
                       '-movflags', '+faststart'], a.out + '.mp4')
    enc_webm = encoder(['-c:v', 'libvpx-vp9', '-crf', a.crf_webm, '-b:v', '0', '-row-mt', '1', '-pix_fmt', 'yuv420p'], a.out + '.webm')

    size = vw * vh * 3
    frames = 0
    while True:
        buf = dec.stdout.read(size)
        if len(buf) < size:
            break
        frame = np.frombuffer(buf, np.uint8).reshape(vh, vw, 3).astype(np.float32) / 255
        out = (np.clip(frame * g, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes()
        enc_mp4.stdin.write(out)
        enc_webm.stdin.write(out)
        frames += 1
    for p in (enc_mp4, enc_webm):
        p.stdin.close()
    for p in (dec, enc_mp4, enc_webm):
        p.wait()
    print(json.dumps({'frames': frames, 'size': f'{vw}x{vh}', 'fps': fps}))


if __name__ == '__main__':
    main()
