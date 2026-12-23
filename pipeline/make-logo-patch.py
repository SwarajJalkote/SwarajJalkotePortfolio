#!/usr/bin/env python3
"""Reconstructs the area under the generator's four-point sparkle watermark (bottom-right kerb).

Usage: make-logo-patch.py image.png scale out_patch.png out_fixed.png --preset still|video [--debug overlay.png]
  image.png  a frame at the target size (1920x1080 x scale): the clean still, or one video frame
  scale      1 for 1080p, 2 for 4K
  preset     'still' for the poster, 'video' for the video. The two were rendered separately, so the sparkle has a
             different size and position in each.

Writes a feathered RGBA patch (to paste over every video frame) and the image with the patch applied.
Coordinates are 1080p stage pixels. The kerb is horizontally uniform, so the star is replaced by clean kerb copied
sideways from the same stone, and the thin vertical joint the star's left tip crosses is rebuilt by inpainting.
A blur (what ffmpeg's delogo does) would leave a flat grey smear, so it is not used.
"""
import sys
import cv2
import numpy as np

still_path, scale, out_patch, out_fixed = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
preset = sys.argv[sys.argv.index('--preset') + 1]
debug = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
S = scale

# All values are 1080p stage pixels. rx/ry: tip distance plus margin. shift: kerb is copied from this far to the side
# (negative = from the left). joint: x of a thin vertical stone joint the star crosses (None = rebuild nothing).
PRESETS = {
    'still': dict(center=(1835, 995), rx=19, ry=19, exponent=0.66, grow=3, shift=44, joint=1822, patch=(1796, 960, 90, 70)),
    # 'extra' lists ellipses (cx, cy, rx, ry) for a pale ghost of the star that the video also drew at the upper left.
    'video': dict(center=(1845, 1004), rx=32, ry=29, exponent=0.85, grow=5, shift=None, joint=None, patch=(1790, 960, 108, 86),
                  extra=[(1841, 991, 15, 13)]),
}
P = PRESETS[preset]
CENTER, GROW, EXPONENT, SHIFT, JOINT_X, PATCH = P['center'], P['grow'], P['exponent'], P['shift'], P['joint'], P['patch']
EXTRA = P.get('extra', [])

im = cv2.imread(still_path)
H, W = im.shape[:2]
assert (W, H) == (1920 * S, 1080 * S), f'expected {1920 * S}x{1080 * S}, got {W}x{H}'

# Star mask on a grid of the full image (cheap: only the window around the star is evaluated).
cx, cy = CENTER[0] * S, CENTER[1] * S
rx = (P['rx'] + GROW) * S
ry = (P['ry'] + GROW) * S
yy, xx = np.mgrid[cy - ry - 2:cy + ry + 3, cx - rx - 2:cx + rx + 3]
star = (np.abs((xx - cx) / rx) ** EXPONENT + np.abs((yy - cy) / ry) ** EXPONENT) <= 1.0
mask = np.zeros((H, W), np.uint8)
mask[cy - ry - 2:cy + ry + 3, cx - rx - 2:cx + rx + 3] = star.astype(np.uint8) * 255
for ex, ey, erx, ery in EXTRA:
    cv2.ellipse(mask, (ex * S, ey * S), (erx * S, ery * S), 0, 0, 360, 255, -1)
mask = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3 * S, 3 * S)))

fixed = im.copy()
if JOINT_X is not None:
    joint = JOINT_X * S
    # Right of the joint: copy kerb from SHIFT px further right. Left of it: from SHIFT px further left.
    right = mask.copy()
    right[:, :joint + 2 * S] = 0
    left = mask.copy()
    left[:, joint - 2 * S:] = 0
    shifted_r = np.roll(im, -SHIFT * S, axis=1)
    shifted_l = np.roll(im, SHIFT * S, axis=1)
    fixed[right > 0] = shifted_r[right > 0]
    fixed[left > 0] = shifted_l[left > 0]
    # The joint itself: whatever was covered gets rebuilt by inpainting the thin gap from the joint above and below.
    gap = np.zeros((H, W), np.uint8)
    gap[:, joint - 2 * S:joint + 2 * S + 1] = (mask > 0)[:, joint - 2 * S:joint + 2 * S + 1].astype(np.uint8) * 255
    fixed = cv2.inpaint(fixed, gap, 2 * S, cv2.INPAINT_NS)
else:
    # Row by row: blend from the clean kerb just left of the shape to the clean kerb just right of it. The kerb is made
    # of horizontal bands, so this keeps every band and its colour gradient instead of copying foreign marks in.
    SIDE = 4 * S
    rows = np.where((mask > 0).any(axis=1))[0]
    for yrow in rows:
        cols = np.where(mask[yrow] > 0)[0]
        x0, x1 = cols.min(), cols.max()
        left = np.median(im[yrow, x0 - SIDE - 3 * S:x0 - SIDE].astype(np.float32), axis=0)
        right = np.median(im[yrow, x1 + SIDE:x1 + SIDE + 3 * S].astype(np.float32), axis=0)
        t = np.linspace(0, 1, x1 - x0 + 1, dtype=np.float32)[:, None]
        fixed[yrow, x0:x1 + 1] = np.clip(left * (1 - t) + right * t, 0, 255).astype(np.uint8)
    # A little vertical smoothing inside the shape, and the kerb's own fine grain so it is not glassier than its surroundings.
    blur = cv2.GaussianBlur(fixed, (0, 0), 0.8 * S)
    fixed[mask > 0] = blur[mask > 0]
    ref = im[cy - 40 * S:cy - 34 * S, cx - 30 * S:cx + 30 * S].astype(np.float32)
    grain = float((ref - cv2.GaussianBlur(ref, (0, 0), 2 * S)).std())
    noise = np.random.default_rng(5).normal(0, grain, (H, W, 1)).astype(np.float32)
    fixed = np.clip(fixed.astype(np.float32) + noise * (mask > 0)[..., None], 0, 255).astype(np.uint8)

# Soften the paste edge so there is no visible seam: blend by a feathered version of the mask.
soft = cv2.GaussianBlur(mask, (0, 0), 1.2 * S).astype(np.float32)[..., None] / 255
out = (fixed.astype(np.float32) * soft + im.astype(np.float32) * (1 - soft)).astype(np.uint8)
cv2.imwrite(out_fixed, out)

px, py, pw, ph = [v * S for v in PATCH]
rgba = cv2.cvtColor(out[py:py + ph, px:px + pw], cv2.COLOR_BGR2BGRA)
# alpha: 1 where the star was (plus its feather), 0 elsewhere, so the patch cannot disturb the rest of the frame
a = cv2.GaussianBlur(cv2.dilate(mask, np.ones((3 * S, 3 * S), np.uint8)), (0, 0), 1.5 * S)[py:py + ph, px:px + pw]
rgba[..., 3] = a
cv2.imwrite(out_patch, rgba)

if debug:
    dbg = im.copy()
    cnt, _ = cv2.findContours((mask > 0).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(dbg, cnt, -1, (0, 0, 255), 1)
    cv2.imwrite(debug, dbg)
print(f'wrote {out_patch} ({pw}x{ph}) and {out_fixed}; star area {int((mask > 0).sum() / S / S)} px')
