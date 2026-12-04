#!/usr/bin/env python3
"""Beat grid, downbeats, per-beat energy and vocal phrase onsets -> build/beats.json.

    ~/promo-env/audio-venv/bin/python -I tools/beats.py

Beats from librosa on the instrumental stem; bar phase (downbeats) = the phase of 4 whose beats carry the most
low-band (kick) onset energy; energy per beat (dB, full mix) drives intensity; vocal phrase onsets (from the vocal
stem: rise of 8 dB after a dip) give echo cues for wordless or repeated vocal stretches.
"""
import json, os
import numpy as np, soundfile as sf, librosa
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def load(p, sr=22050):
    a, s = sf.read(os.path.join(ROOT, p), dtype="float32", always_2d=True)
    return librosa.resample(a.mean(1), orig_sr=s, target_sr=sr), sr

inst, sr = load("build/stems/instrumental.wav")
voc, _ = load("build/stems/vocals.wav")
mix, _ = load("assets/music/song.wav")
hop = 256
oenv = librosa.onset.onset_strength(y=inst, sr=sr, hop_length=hop)
tempo, beats = librosa.beat.beat_track(onset_envelope=oenv, sr=sr, hop_length=hop, units="frames", tightness=120)
bt = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
S = np.abs(librosa.stft(inst, n_fft=2048, hop_length=hop))
f = librosa.fft_frequencies(sr=sr, n_fft=2048)
low = librosa.onset.onset_strength(S=librosa.amplitude_to_db(S[f < 150]), sr=sr, hop_length=hop)
phase = int(np.argmax([low[beats[p::4]].sum() for p in range(4)]))
down = bt[phase::4]
rms = librosa.feature.rms(y=mix, frame_length=2048, hop_length=hop)[0]
edb = [round(float(20 * np.log10(rms[b0:b1].mean() + 1e-9)), 1) for b0, b1 in zip(beats, list(beats[1:]) + [len(rms)])]
# vocal phrase onsets: frame dB rises 8 dB above the minimum of the previous 0.3 s
vr = librosa.feature.rms(y=voc, frame_length=1024, hop_length=hop)[0]
vdb = 20 * np.log10(vr + 1e-9)
w = int(0.3 * sr / hop)
ph, last = [], -1
for i in range(w, len(vdb)):
    if vdb[i] > -30 and vdb[i] - vdb[i - w:i].min() > 8 and (i - last) * hop / sr > 0.8:
        ph.append(round(float(i * hop / sr), 3)); last = i
out = {"tempo": round(float(np.atleast_1d(tempo)[0]), 2), "beat_period": round(float(np.median(np.diff(bt))), 4),
       "beats": [round(float(x), 3) for x in bt], "downbeats": [round(float(x), 3) for x in down],
       "beat_db": edb, "vocal_phrases": ph}
json.dump(out, open(os.path.join(ROOT, "build/beats.json"), "w"))
print(f"tempo {out['tempo']} bpm, period {out['beat_period']}s, {len(bt)} beats, {len(down)} bars (phase {phase}), first beat {bt[0]:.2f}, last {bt[-1]:.2f}")
print("downbeats:", " ".join(f"{d:.2f}" for d in down[:12]), "...")
print("energy per bar (dB):", " ".join(f"{down[i]:.0f}:{np.mean(edb[phase+4*i:phase+4*i+4]):.0f}" for i in range(len(down))))
print("vocal phrases 170-192:", [p for p in ph if 170 <= p <= 192])
