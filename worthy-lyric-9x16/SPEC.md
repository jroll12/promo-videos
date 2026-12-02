# SPEC: Worthy Is the Son of God (9:16 short)

The short is a cut of the 16:9 film. Look, type, colour and motion rules are the same: see `../worthy-lyric-16x9/SPEC.md`. Only the differences are listed here.

**OUTPUT:**
- HyperFrames, 1080 x 1920, delivered supersampled at 2160 x 3840.
- 30 fps, H.264 + AAC.
- 58.07 s: 56.07 s of song plus a 2 s end-card hold (under 60 s for Shorts, Reels and TikTok).

**CUT:**
- Starts at 155.783 s of the full song (`build/timing.json` key `cut`), the final chorus, with a 60 ms fade-in.
- The title line "Worthy is the Son of God" is sung 0.44 s in, and frame 0 already shows it.
- Ends on the final hit (209.81 s in the full song, 54.03 s here), then a hard cut to the end card.

**SCENES:**

| Scene | Time | What happens |
| --- | --- | --- |
| fc | 0 to 36.44 s | Final chorus (FC.1 to FC.9) on the headline stair, star field, "World without end!" echoes |
| end | 36.44 to 58.07 s | Tag (T.1 to T.3), final hit, end card: title, "Lyrics written with Apologist AI", apologist.ai |

**PORTRAIT LAYOUT:**
- Headlines: Outfit 600, 124 to 112 px, up to 3 balanced rows. Line breaks in `BREAK` (tools/build.mjs) are authoritative.
- Star field: 520 stars, box -880, -1480, 1960 x 3540.
- No scripture references on screen in the short.

**REBUILD:** see `REVIEW.md`.
