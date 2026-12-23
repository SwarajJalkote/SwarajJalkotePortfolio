#!/usr/bin/env bash
# Builds the site video and poster from the generated 720p video and the clean still.
#
# Steps: extract frames -> upscale 2x with Real-ESRGAN -> scale to 1920x1080 ->
# paste crisp text regions from the clean still over the video (AI video garbles small text) ->
# hide the Gemini sparkle -> 1 s crossfade loop -> MP4 + WebM, plus a WebP poster.
#
# Requirements: ffmpeg (with libx264, libvpx-vp9, libwebp), python3 with opencv-python-headless and numpy (set PYTHON
# to override), and the realesrgan-ncnn-vulkan
# macOS release (https://github.com/xinntao/Real-ESRGAN/releases, v0.2.5.0 ncnn build).
#
# Usage:
#   ESRGAN_DIR=/path/to/realesrgan-ncnn-vulkan-dir \
#   ./build-cafe-video.sh reference/cafe-master-v2-source.mp4 reference/cafe-master-v2.png ./out
#
# TARGET=2160 builds the optional 4K encodes (cafe-loop-4k.mp4/.webm, no poster). The 720p source is
# upscaled 3x (exactly 3840x2160). TARGET=1080 (default) builds the standard 1080p files.
set -euo pipefail

VIDEO="${1:?source video}"
STILL="${2:?clean still image}"
OUT="${3:?output dir}"
ESRGAN_DIR="${ESRGAN_DIR:?set ESRGAN_DIR to the realesrgan-ncnn-vulkan folder}"
FFMPEG="${FFMPEG:-ffmpeg}"
PYTHON="${PYTHON:-python3}"
TARGET="${TARGET:-1080}"

case "$TARGET" in
  1080) W=1920; H=1080; SCALE=2; SUFFIX=""; CRF_MP4=22; CRF_WEBM=32 ;;
  2160) W=3840; H=2160; SCALE=3; SUFFIX="-4k"; CRF_MP4=24; CRF_WEBM=34 ;;
  *) echo "TARGET must be 1080 or 2160" >&2; exit 1 ;;
esac
K=$((W / 1920))

# Regions (x:y:w:h in 1920x1080 space, scaled by K for 4K) copied from the clean still onto every frame.
# Keep them clear of anything that moves (the barista, cats, kettle).
PATCHES="588:296:175:235 806:333:138:40 793:375:72:68 886:380:70:68 797:448:58:28 123:700:125:262 1750:395:125:230"
# The "CERTIFICATES" wall tag is garbled in the source still too. Inside the tag (1080 space, x:y:w:h) the
# tag's own gradient is smeared across the text, then pipeline/cert-label.png is pasted on top
# (regenerate it with `npm run pipeline:label`). TAG_COL is a text-free column to smear from.
TAG="802:453:55:19"
TAG_COL=803
LABEL="$(dirname "$0")/cert-label.png"

tag_fix() { # $1 input label, $2 index of the label input, $3 output label
  local tx ty tw th col
  IFS=: read -r tx ty tw th <<<"$TAG"
  tx=$((tx * K)); ty=$((ty * K)); tw=$((tw * K)); th=$((th * K)); col=$((TAG_COL * K))
  # format=gbrp: a 1 px wide crop is not possible in subsampled YUV.
  echo "[$1]format=gbrp,split[t1][t2];[t2]crop=1:$th:$col:$ty,scale=$tw:$th:flags=neighbor[smear];[t1][smear]overlay=$tx:$ty[t3];[$2:v]scale=$tw:$th:flags=lanczos[lab];[t3][lab]overlay=$tx:$ty[$3]"
}

# The Gemini sparkle on the kerb (bottom right) is rebuilt by pipeline/make-logo-patch.py: a feathered patch of clean
# kerb that is pasted over every frame and over the poster. (ffmpeg's delogo only blurs, which leaves a grey smear.)
LOGO_PATCH_X=1790  # must match the 'video' preset's patch box in make-logo-patch.py
LOGO_PATCH_Y=960

mkdir -p "$OUT/frames" "$OUT/up-$SCALE"
# Resumable: the slow steps are skipped when their output already exists (delete $OUT to start over).
if [ ! -f "$OUT/frames/0001.png" ]; then
  "$FFMPEG" -hide_banner -loglevel error -y -i "$VIDEO" -an -fps_mode passthrough "$OUT/frames/%04d.png"
fi
if [ "$(ls "$OUT/up-$SCALE" | wc -l | tr -d ' ')" != "$(ls "$OUT/frames" | wc -l | tr -d ' ')" ]; then
  "$ESRGAN_DIR/realesrgan-ncnn-vulkan" -i "$OUT/frames" -o "$OUT/up-$SCALE" \
    -n realesr-animevideov3 -s "$SCALE" -m "$ESRGAN_DIR/models" -f png
fi

# Clean still, upscaled and scaled to the target size: the patch source and the poster.
[ -f "$OUT/still_up-$SCALE.png" ] || "$ESRGAN_DIR/realesrgan-ncnn-vulkan" -i "$STILL" -o "$OUT/still_up-$SCALE.png" \
  -n realesr-animevideov3 -s "$SCALE" -m "$ESRGAN_DIR/models"
"$FFMPEG" -hide_banner -loglevel error -y -i "$OUT/still_up-$SCALE.png" -vf "scale=$W:$H:flags=lanczos" "$OUT/still_target.png"
# The poster (from the still) and the video were rendered separately, so the sparkle differs between them: each gets
# its own preset. The video patch is built from one upscaled frame (the kerb is static) and pasted on every frame.
"$PYTHON" "$(dirname "$0")/make-logo-patch.py" "$OUT/still_target.png" "$K" "$OUT/unused-patch.png" "$OUT/still_logo.png" --preset still
"$FFMPEG" -hide_banner -loglevel error -y -i "$OUT/up-$SCALE/0100.png" -vf "scale=$W:$H:flags=lanczos" -frames:v 1 -update 1 "$OUT/ref_frame.png"
"$PYTHON" "$(dirname "$0")/make-logo-patch.py" "$OUT/ref_frame.png" "$K" "$OUT/logo-patch.png" "$OUT/ref_fixed.png" --preset video
if [ "$TARGET" = "1080" ]; then
  "$FFMPEG" -hide_banner -loglevel error -y -i "$OUT/still_logo.png" -i "$LABEL" \
    -filter_complex "$(tag_fix 0:v 1 fixed)" -map "[fixed]" -frames:v 1 -update 1 "$OUT/still_fixed.png"
  "$FFMPEG" -hide_banner -loglevel error -y -i "$OUT/still_fixed.png" -c:v libwebp -quality 82 "$OUT/cafe-poster.webp"
fi

# Build the overlay filter graph.
set -- $PATCHES
count=$#
chain="[0:v]scale=$W:$H:flags=lanczos[b0];[1:v]split=$count"
for i in $(seq 1 "$count"); do chain="$chain[s$i]"; done
i=0
prev=b0
for r in $PATCHES; do
  i=$((i + 1))
  IFS=: read -r x y w h <<<"$r"
  x=$((x * K)); y=$((y * K)); w=$((w * K)); h=$((h * K))
  chain="$chain;[s$i]crop=$w:$h:$x:$y[c$i];[$prev][c$i]overlay=$x:$y[b$i]"
  prev=b$i
done
lx=$((LOGO_PATCH_X * K)); ly=$((LOGO_PATCH_Y * K))
chain="$chain;$(tag_fix "$prev" 2 tagged);[tagged][3:v]overlay=$lx:$ly[out]"

frames=$(ls "$OUT/up-$SCALE" | wc -l | tr -d ' ')
"$FFMPEG" -hide_banner -loglevel error -y -framerate 24 -i "$OUT/up-$SCALE/%04d.png" -loop 1 -i "$OUT/still_target.png" -loop 1 -i "$LABEL" -loop 1 -i "$OUT/logo-patch.png" \
  -filter_complex "$chain" -map "[out]" -frames:v "$frames" -c:v ffv1 "$OUT/comp.mkv"

# Seamless loop: play seconds 1-9, then crossfade second 9-10 into second 0-1 (9 s total).
"$FFMPEG" -hide_banner -loglevel error -y -i "$OUT/comp.mkv" -filter_complex \
  "[0:v]split=3[a][b][c];[a]trim=1:9,setpts=PTS-STARTPTS[m];[b]trim=9:10,setpts=PTS-STARTPTS[t];[c]trim=0:1,setpts=PTS-STARTPTS[h];[t][h]xfade=transition=fade:duration=1:offset=0[x];[m][x]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -c:v ffv1 "$OUT/loop.mkv"

"$FFMPEG" -hide_banner -loglevel error -y -i "$OUT/loop.mkv" -an -c:v libx264 -crf "$CRF_MP4" -preset slow \
  -pix_fmt yuv420p -movflags +faststart "$OUT/cafe-loop$SUFFIX.mp4"
"$FFMPEG" -hide_banner -loglevel error -y -i "$OUT/loop.mkv" -an -c:v libvpx-vp9 -crf "$CRF_WEBM" -b:v 0 -row-mt 1 "$OUT/cafe-loop$SUFFIX.webm"

echo "Done: $OUT/cafe-loop$SUFFIX.mp4, $OUT/cafe-loop$SUFFIX.webm"
echo "Delete $OUT/frames, $OUT/up-* and the .mkv files when finished (they are large)."
