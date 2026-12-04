#!/usr/bin/env python3
"""Cuts the 9:16 short out of the full trimmed song, keeping the verified sync.

Reads (copied from ../worthy-lyric-16x9): assets/music/song.wav, build/timing-full.json, build/beats-full.json.
Writes: assets/music/short.wav, build/timing.json, build/beats.json, all shifted so 0 s is the cut.

The cut is the 16:9 film's own final-chorus seam (the beat nearest 0.45 s before "Worthy" in FC.1), so the first
headline is sung 0.44 s in and frame 0 can show the title. It runs to the end of the song. No re-alignment: the
word times are the 16:9 times (checked blind, 61/63 lines within 150 ms) minus the offset.
Run: python3 tools/cut_short.py
"""
import json
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OFF = 155.783  # = SC.fc.start in ../worthy-lyric-16x9/tools/build.mjs (cutBefore("FC.1"))
FADE_IN = 0.06  # long enough to avoid a click, short enough to keep the beat's attack


def rd(p):
    with open(os.path.join(ROOT, p)) as f:
        return json.load(f)


def wr(p, d):
    with open(os.path.join(ROOT, p), "w") as f:
        json.dump(d, f, indent=1, ensure_ascii=False)


r3 = lambda x: round(x, 3)
full = rd("build/timing-full.json")
beats = rd("build/beats-full.json")
end = full["duration"]

lines = []
for ln in full["lines"]:
    if ln["start"] < OFF:
        continue
    lines.append({**ln, "start": r3(ln["start"] - OFF), "end": r3(ln["end"] - OFF),
                  "words": [{**w, "start": r3(w["start"] - OFF), "end": r3(w["end"] - OFF)} for w in ln["words"]]})
wr("build/timing.json", {**full, "duration": r3(end - OFF), "lines": lines, "cut": {"from": OFF, "to": end}})

shift = lambda xs: [r3(x - OFF) for x in xs if x >= OFF - 3 and x <= end]
b = dict(beats)
for k in ("beats", "downbeats", "vocal_phrases"):
    b[k] = shift(beats[k])
b["beat_db"] = [d for x, d in zip(beats["beats"], beats["beat_db"]) if x >= OFF - 3 and x <= end]
wr("build/beats.json", b)

src = os.path.join(ROOT, "assets/music/song.wav")
out = os.path.join(ROOT, "assets/music/short.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{OFF}", "-to", f"{end}", "-i", src,
                "-af", f"afade=t=in:st=0:d={FADE_IN}", "-c:a", "pcm_s24le", "-ar", "48000", out], check=True)
print(f"short: {OFF}–{end} s ({r3(end - OFF)} s), {len(lines)} lines: {lines[0]['id']}…{lines[-1]['id']}")
