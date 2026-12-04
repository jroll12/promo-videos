#!/usr/bin/env python3
"""Forced-align the known lyrics to the isolated vocal stem and write build/timing.json.

    ~/promo-env/audio-venv/bin/python -I tools/align_lyrics.py [--vocals build/stems/vocals.wav]

Method: torchaudio WAV2VEC2_ASR_BASE_960H emissions over the whole song (overlapping 30 s windows),
then one global CTC forced alignment of all 56 lines, so no section can drift on its own.
Output schema matches the skill's vo.py: {duration, lines:[{id,text,start,end,words:[{w,start,end,score}]}]},
so cues.mjs W()/Wend() work unchanged. Manual fixes: build/timing-overrides.json {"V1.3": +0.08, "C1.2/3": -0.05}
(line shift, or "line/wordIndex" shift for one word; indices 1-based).
"""
import argparse, json, os, re, warnings
import numpy as np, soundfile as sf, torch, torchaudio
warnings.filterwarnings("ignore")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--vocals", default=os.path.join(ROOT, "build/stems/vocals.wav"))
    ap.add_argument("--out", default=os.path.join(ROOT, "build/timing.json"))
    a = ap.parse_args()
    torch.set_num_threads(os.cpu_count() or 4)
    lyr = json.load(open(os.path.join(ROOT, "lyrics.json")))
    lines = [l for s in lyr["sections"] for l in s["lines"]]

    x, sr = sf.read(a.vocals, dtype="float32", always_2d=True)
    x = torch.from_numpy(x.mean(1))
    bundle = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
    x = torchaudio.functional.resample(x, sr, bundle.sample_rate)
    SR = bundle.sample_rate
    model = bundle.get_model().eval()
    labels = bundle.get_labels()  # ('-', '|', 'E', ...)
    dic = {c: i for i, c in enumerate(labels)}

    # emissions in overlapping windows, stitched at the window centres
    win, hop = 30 * SR, 24 * SR
    chunks, n = [], x.shape[0]
    with torch.inference_mode():
        for s0 in range(0, n, hop):
            seg = x[s0:s0 + win]
            em, _ = model(seg[None])
            em = torch.log_softmax(em, dim=-1)[0]
            chunks.append((s0, seg.shape[0], em))
            if s0 + win >= n: break
    fps = chunks[0][2].shape[0] / (chunks[0][1] / SR)  # emission frames per second (~50)
    T = int(round(n / SR * fps))
    E = torch.zeros(T, len(labels))
    filled = np.zeros(T, bool)
    ov = int((win - hop) / SR * fps / 2)
    for k, (s0, ln, em) in enumerate(chunks):
        f0 = int(round(s0 / SR * fps))
        a0 = 0 if k == 0 else ov
        a1 = em.shape[0] if k == len(chunks) - 1 else em.shape[0] - ov
        a1 = min(a1, T - f0)
        E[f0 + a0:f0 + a1] = em[a0:a1]
        filled[f0 + a0:f0 + a1] = True
    E[~filled] = torch.log_softmax(torch.tensor([10.0] + [0.0] * (len(labels) - 1)), 0)  # blank where unfilled

    # transcript: words joined by '|'
    words, toks, owner = [], [], []
    for li, l in enumerate(lines):
        for wi, w in enumerate(l["words"]):
            chars = [c for c in w.upper().replace("’", "'") if c in dic]
            if not chars: continue
            if toks: toks.append(dic["|"]); owner.append(-1)
            for c in chars:
                toks.append(dic[c]); owner.append(len(words))
            words.append((li, wi, w))
    targets = torch.tensor([toks], dtype=torch.int32)
    ali, scores = torchaudio.functional.forced_align(E[None], targets, blank=0)
    ali, scores = ali[0].tolist(), scores[0].exp().tolist()

    # walk the frame path: each non-blank run that matches the next target token
    spans = [[None, None, []] for _ in words]
    ti, prev = -1, 0
    for f, tok in enumerate(ali):
        if tok != 0 and (tok != prev or ti < 0):
            ti += 1
        if tok != 0 and 0 <= ti < len(toks):
            o = owner[ti]
            if o >= 0:
                sp = spans[o]
                if sp[0] is None: sp[0] = f
                sp[1] = f + 1
                sp[2].append(scores[f])
        prev = tok
    out_lines = []
    for li, l in enumerate(lines):
        ws = []
        for (wli, wi, w), sp in zip(words, spans):
            if wli != li: continue
            ws.append({"w": w, "start": round(sp[0] / fps, 3), "end": round(sp[1] / fps, 3),
                       "score": round(float(np.mean(sp[2])), 3)})
        out_lines.append({"id": l["id"], "text": l["text"], "start": ws[0]["start"], "end": ws[-1]["end"], "words": ws})

    # manual overrides
    ovp = os.path.join(ROOT, "build/timing-overrides.json")
    if os.path.exists(ovp):
        ovr = json.load(open(ovp))
        byid = {l["id"]: l for l in out_lines}
        for key, d in ovr.items():
            if key.startswith("_"): continue
            lid, _, wix = key.partition("/")
            ws = byid[lid]["words"] if not wix else [byid[lid]["words"][int(wix) - 1]]
            for w in ws:
                w["start"] = round(w["start"] + d, 3); w["end"] = round(w["end"] + d, 3)
        for l in out_lines:
            l["start"], l["end"] = l["words"][0]["start"], l["words"][-1]["end"]

    dur = round(n / SR, 3)
    json.dump({"source": "assets/music/song.wav (vocal stem)", "method": "wav2vec2 base 960h CTC forced alignment, global",
               "duration": dur, "fps": round(fps, 3), "lines": out_lines}, open(a.out, "w"), indent=1)
    low = [(l["id"], w["w"], w["score"]) for l in out_lines for w in l["words"] if w["score"] < 0.2]
    print(f"aligned {len(words)} words in {len(out_lines)} lines over {dur}s; {len(low)} words with mean token prob < 0.2")
    for l in out_lines:
        print(f'{l["id"]:6} {l["start"]:7.2f}-{l["end"]:7.2f}  {l["text"]}')

if __name__ == "__main__":
    main()
