# REVIEW: Worthy Is the Son of God (9:16 short)

**Status: draft for approval.** The approvals for the 16:9 film cover this short too: Jake Carlson's Tier 1 sign-off, the music licence and the synthetic-content disclosure. See `../worthy-lyric-16x9/REVIEW.md`.

## What differs from the 16:9
- The short is 58 s, not the planned 40 s.
  - It starts at the final chorus, so frame 0 is the title and the title is sung 0.44 s in.
  - A 40 to 45 s cut would start mid-phrase.
- No scripture references on screen: the final chorus has none in the 16:9 either.
- Headlines break into up to 3 rows for portrait. The `BREAK` map in `tools/build.mjs` sets every break by hand. This avoids orphans such as "Praise / Him world".

## Needs a human
- Nothing beyond the 16:9 list.
- None of the five lyric spots to check by ear falls inside the short.

## Measured
- **Draft:** A/V offset 0.0 ms against `short.wav`, level ratio 0.995.
- **Pop scan:** clean. The one spike is the planned hard cut to the end card at 55.13 s.
- **Final:** 2160 x 3840 and 1080 x 1920, 1743 frames, 58.10 s, A/V offset 0.0 ms, no unexplained pops.
- **Loudness:** -11.9 LUFS, peak -1.3 dBFS. That is louder than the film's -14.0, because the short is all final chorus at the film's gain. YouTube, Instagram and TikTok turn loud uploads down, so it plays at their level without clipping. If you want -14 in the file itself, an audio-only remux takes a minute and needs no re-render.

## Warnings kept on purpose
- The texture overlay and the scene roots carry `data-layout-allow-occlusion`.
- `check` is clean apart from three info-level overlaps from the "World without end!" echoes, which overlap by design.

## Rebuilding
1. Copy from the 16:9 project:
   - `assets/music/song.wav`;
   - `build/timing.json`, saved here as `build/timing-full.json`;
   - `build/beats.json`, saved here as `build/beats-full.json`.
2. `python3 tools/cut_short.py`
3. `node tools/build.mjs`
4. `render.sh . final`
