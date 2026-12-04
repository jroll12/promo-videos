#!/usr/bin/env python3
"""Trim the screen-recorded song, normalise it, and write ear-check previews.

    python -I tools/audio_prep.py --src song.m4a --start 3.15 --end 215.0

Writes assets/music/song.wav (48 kHz stereo, 24-bit), build/trim.json, and previews/*.mp3:
  head8   first 8 s of the trimmed song (does it start on the music?)
  tail8   last 8 s of the trimmed song (does it end where the song ends?)
  removed-head / removed-tail   exactly what is cut away (is any of it music?)
Loudness: linear gain only, to -14 LUFS integrated, never past -1 dBTP (measured by ffmpeg's ebur128).
Changing --start later shifts every lyric time by a constant; tools/align_lyrics.py reads build/trim.json.
"""
import argparse, json, os, re, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000

def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()

def true_peak_db(x):
    tmp = os.path.join(ROOT, "build", "_tp.wav")
    sf.write(tmp, x, SR, subtype="FLOAT")
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", tmp, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    os.remove(tmp)
    m = re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", out)
    return float(m[-1]) if m and m[-1] != "-inf" else -120.0

def mp3(x, name):
    path = os.path.join(ROOT, "previews", name + ".mp3")
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                        "-c:a", "libmp3lame", "-b:a", "192k", path], input=x.astype(np.float32).tobytes())
    return path

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--start", type=float, required=True)
    ap.add_argument("--end", type=float, required=True)
    ap.add_argument("--fade-in", type=float, default=0.010)
    ap.add_argument("--fade-out", type=float, default=0.040)
    ap.add_argument("--lufs", type=float, default=-14.0)
    ap.add_argument("--tp", type=float, default=-1.0)
    a = ap.parse_args()
    for d in ("assets/music", "build", "previews"):
        os.makedirs(os.path.join(ROOT, d), exist_ok=True)

    x = decode(a.src)
    total = len(x) / SR
    i0, i1 = int(round(a.start * SR)), int(round(a.end * SR))
    song = x[i0:i1].copy()
    fi, fo = int(a.fade_in * SR), int(a.fade_out * SR)
    song[:fi] *= np.linspace(0, 1, fi)[:, None]
    song[-fo:] *= np.linspace(1, 0, fo)[:, None]

    meter = pyln.Meter(SR)
    lufs_in = meter.integrated_loudness(song)
    tp_in = true_peak_db(song)
    gain = a.lufs - lufs_in
    if tp_in + gain > a.tp:  # linear gain only: never limit, so stop short of the true-peak ceiling
        gain = a.tp - tp_in
    out = song * (10 ** (gain / 20))
    lufs_out, tp_out = meter.integrated_loudness(out), true_peak_db(out)
    sf.write(os.path.join(ROOT, "assets/music/song.wav"), out, SR, subtype="PCM_24")

    mp3(out[: 8 * SR], "head8")
    mp3(out[-8 * SR:], "tail8")
    g = 10 ** (gain / 20)
    mp3(x[:i0] * g, "removed-head")
    mp3(x[i1:] * g, "removed-tail")
    info = {"src": os.path.basename(a.src), "src_duration": round(total, 3), "start": a.start, "end": a.end,
            "duration": round(len(out) / SR, 3), "fade_in": a.fade_in, "fade_out": a.fade_out,
            "lufs_in": round(lufs_in, 2), "true_peak_in": tp_in, "gain_db": round(gain, 2),
            "lufs_out": round(lufs_out, 2), "true_peak_out": tp_out, "sr": SR}
    json.dump(info, open(os.path.join(ROOT, "build/trim.json"), "w"), indent=2)
    print(json.dumps(info, indent=2))

if __name__ == "__main__":
    main()
