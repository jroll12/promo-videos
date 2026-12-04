#!/usr/bin/env python3
"""Blind check of build/timing.json: it never looks at how the timings were made.

    ~/promo-env/audio-venv/bin/python -I tools/verify_timing.py

Independent evidence from the vocal stem only:
  1. Parakeet (sherpa-onnx) speech recognition with token timestamps, on phrase-sized chunks cut at vocal silences.
  2. Vocal onsets (librosa) for every line start.
Reports: sung words that are not in the lyrics (with times), written words never heard, per-line start agreement,
and the gate: >= 90% of line starts within 150 ms of an independent anchor. Writes build/verify.json.
"""
import difflib, json, os, re, sys
import numpy as np, soundfile as sf, librosa, sherpa_onnx
from scipy import signal as sps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASR = os.path.expanduser("~/promo-env/models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8")
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))

def chunks(a, sr, max_len=14.0, min_gap=0.18):
    """Cut points at the quietest moments of the vocal stem, chunks no longer than max_len."""
    hop = int(0.01 * sr)
    rms = librosa.feature.rms(y=a, frame_length=4 * hop, hop_length=hop)[0]
    db = 20 * np.log10(rms + 1e-9)
    quiet = db < (np.percentile(db, 95) - 35)
    cuts, t, n = [0.0], 0.0, len(a) / sr
    while cuts[-1] + max_len < n:
        lo, hi = int((cuts[-1] + 4) / 0.01), int((cuts[-1] + max_len) / 0.01)
        seg = db[lo:hi]
        k = lo + int(np.argmin(seg))
        cuts.append(k * 0.01)
    cuts.append(n)
    return cuts

def main():
    t = json.load(open(os.path.join(ROOT, "build/timing.json")))
    lyr = json.load(open(os.path.join(ROOT, "lyrics.json")))
    a, sr = sf.read(os.path.join(ROOT, "build/stems/vocals.wav"), dtype="float32", always_2d=True)
    a = a.mean(1)
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=f"{ASR}/encoder.int8.onnx", decoder=f"{ASR}/decoder.int8.onnx", joiner=f"{ASR}/joiner.int8.onnx",
        tokens=f"{ASR}/tokens.txt", model_type="nemo_transducer", num_threads=os.cpu_count() or 4)
    asr = []
    cuts = chunks(a, sr)
    for c0, c1 in zip(cuts[:-1], cuts[1:]):
        seg = sps.resample_poly(a[int(c0 * sr):int(c1 * sr)], 16000, sr).astype(np.float32)
        s = rec.create_stream(); s.accept_waveform(16000, seg); rec.decode_stream(s)
        r = s.result
        for tok, ts in zip(r.tokens, r.timestamps):
            if tok.startswith((" ", "▁")) or not asr or asr[-1]["c"] != c0:
                asr.append({"w": tok.strip(" ▁"), "start": round(c0 + float(ts), 3), "c": c0})
            else:
                asr[-1]["w"] += tok
    asr = [w for w in asr if norm(w["w"])]

    # written words, in order, with the timing under test
    W = [(l["id"], i, w["w"], w["start"]) for l in t["lines"] for i, w in enumerate(l["words"])]
    A = [norm(x[2]) for x in W]; B = [norm(x["w"]) for x in asr]
    sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
    match = {}
    extra, missing = [], []
    for tag, i0, i1, j0, j1 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i1 - i0): match[i0 + k] = j0 + k
        if tag in ("insert", "replace") and j1 > j0:
            extra.append({"at": asr[j0]["start"], "sung": " ".join(asr[j]["w"] for j in range(j0, j1)),
                          "written": " ".join(W[i][2] for i in range(i0, i1)) if i1 > i0 else ""})
        if tag == "delete":
            missing.append({"line": W[i0][0], "written": " ".join(W[i][2] for i in range(i0, i1))})

    # vocal onsets
    on = librosa.onset.onset_detect(y=a, sr=sr, units="time", backtrack=True, hop_length=256)
    rows, ok = [], 0
    first = {}
    for k, x in enumerate(W):
        if x[1] == 0: first[x[0]] = k
    for lid, k in first.items():
        ts = W[k][3]
        asr_t = asr[match[k]]["start"] if k in match else None
        d_asr = None if asr_t is None else round(ts - asr_t, 3)
        d_on = round(float(ts - on[np.argmin(np.abs(on - ts))]), 3)
        good = (d_asr is not None and abs(d_asr) <= 0.15) or abs(d_on) <= 0.15
        ok += good
        rows.append({"line": lid, "start": ts, "d_asr": d_asr, "d_onset": d_on, "ok": good})
    words_matched = len(match) / len(W)
    deltas = np.array([W[k][3] - asr[j]["start"] for k, j in match.items()])
    rep = {"gate_line_starts_within_150ms": f"{ok}/{len(rows)}", "pass": ok >= 0.9 * len(rows),
           "words_heard": f"{len(match)}/{len(W)} ({words_matched:.0%})",
           "word_delta_median_ms": round(float(np.median(deltas)) * 1000), "word_delta_p90_abs_ms": round(float(np.percentile(np.abs(deltas), 90)) * 1000),
           "sung_not_written": extra, "written_not_heard": missing, "lines": rows,
           "asr_words": [{"w": w["w"], "start": w["start"]} for w in asr],
           "asr_transcript": " ".join(f'[{w["start"]:.1f}] {w["w"]}' if i % 8 == 0 else w["w"] for i, w in enumerate(asr))}
    json.dump(rep, open(os.path.join(ROOT, "build/verify.json"), "w"), indent=1)
    print(f'gate: {rep["gate_line_starts_within_150ms"]} line starts within 150 ms -> {"PASS" if rep["pass"] else "FAIL"}')
    print(f'words heard by ASR: {rep["words_heard"]}; matched word delta median {rep["word_delta_median_ms"]} ms, p90 |d| {rep["word_delta_p90_abs_ms"]} ms')
    for r in rows:
        if not r["ok"]: print("  off?", r)
    print("sung but not written / differs:")
    for e in extra: print(f'  {e["at"]:7.2f}  sung: {e["sung"]!r}   written: {e["written"]!r}')

if __name__ == "__main__":
    main()
