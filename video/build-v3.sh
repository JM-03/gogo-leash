#!/usr/bin/env bash
# Assemble the Gogo Leash demo video v3: console + lab re-shot against the
# polished live pages (1 Dec UI polish), diagram/terminal/close segments
# recovered frame-exact from the v2 mp4 (their sources were lost when
# /tmp/vidrec was wiped by a VM restart).
# Narration is unchanged from v2 (video/assets/narration.mp3, 85.632 s) —
# the script never states a payment total, so no re-recording was needed.
# Run from anywhere. Output: video/gogo-leash-demo.mp4
set -euo pipefail
REPO=~/workspace/qorechain-gogo-leash
VIDREC=/tmp/vidrec
mkdir -p "$VIDREC/build3"
D1=12.53; D2=11.69; D3=20.16; D4=28.49; D5=12.77

# seg5 (close card) came out 3 frames short of 383 — hold the last frame,
# the same trick build-v2.sh used for the 6 s close clip.
LAST=$(ls "$VIDREC/frames/seg5" | tail -1)
for i in $(seq 381 383); do cp "$VIDREC/frames/seg5/$LAST" "$VIDREC/frames/seg5/$(printf %04d $i).jpg"; done

frames_to_mp4() { # $1=frames dir $2=seconds $3=out
  local n=$(python3 -c "print(round($2*30))")
  ffmpeg -y -v error -framerate 30 -i "$1/%04d.jpg" -frames:v "$n" \
    -c:v libx264 -pix_fmt yuv420p -r 30 "$3"
}
frames_to_mp4 "$VIDREC/frames/console" $D1 "$VIDREC/build3/seg1.mp4"
frames_to_mp4 "$VIDREC/frames/seg2" $D2 "$VIDREC/build3/seg2.mp4"
frames_to_mp4 "$VIDREC/frames/seg3" $D3 "$VIDREC/build3/seg3.mp4"
frames_to_mp4 "$VIDREC/frames/lab" $D4 "$VIDREC/build3/seg4.mp4"
frames_to_mp4 "$VIDREC/frames/seg5" $D5 "$VIDREC/build3/seg5.mp4"

printf "file 'seg1.mp4'\nfile 'seg2.mp4'\nfile 'seg3.mp4'\nfile 'seg4.mp4'\nfile 'seg5.mp4'\n" > "$VIDREC/build3/vlist.txt"
ffmpeg -y -v error -f concat -safe 0 -i "$VIDREC/build3/vlist.txt" -c copy "$VIDREC/build3/video-only.mp4"

ffmpeg -y -v error -i "$VIDREC/build3/video-only.mp4" -i "$REPO/video/assets/narration.mp3" \
  -c:v copy -c:a aac -b:a 128k -shortest "$REPO/video/gogo-leash-demo.mp4"
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 "$REPO/video/gogo-leash-demo.mp4"
sha256sum "$REPO/video/gogo-leash-demo.mp4"
ls -la "$REPO/video/gogo-leash-demo.mp4"
