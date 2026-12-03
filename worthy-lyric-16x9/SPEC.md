# SPEC: Worthy Is the Son of God (lyric video, 16:9)

**GOAL:** the viewer sings along and leaves having read, in the song's own words, that Jesus is God. Then they learn who helped write it.

**OUTPUT:**
- HyperFrames, 1920 x 1080, delivered supersampled at 3840 x 2160.
- 30 fps, H.264 + AAC.
- 214.85 s long: 211.85 s of song plus a 3 s end-card hold.

**TIME:** the song is the clock.
- Every cue is stamped from aligned word times (`build/timing.json`) or from the beat grid (`build/beats.json`: 109.96 BPM, 96 downbeats).

## LOOK (from the Apologist.ai Agent Style Guide)

**Ground:**
- #111827 (gray-900).
- A seeded texture (`assets/texture.png`): blotches, grain and a vignette.

**Ink:**

| Ink | Colour |
| --- | --- |
| Unsung | #9CA3AF |
| Sung | #FFFFFF |
| Labels | #E5E7EB |

**Accent:**
- The gradient #7137FF to #B177FF, drifting slowly. #4700F6 is not used for text, because its contrast fails.
- **Violet appears only on words that name who Jesus is, and only once they are sung.**
- Verse 3 has 0 violet before "He rose".

**Type:**

| Role | Face | Size and style |
| --- | --- | --- |
| Verse lines | Inter 400 | 60/72 px |
| Declarations | Outfit 600 | Up to 168 px, at least 128 px. One row if it fits within 1640 px, otherwise two balanced rows |
| References | Inter 400 | 30 px, #9CA3AF. Fixed slot at y 884 in choruses |
| Language pills | Inter 600 | 28 px, tracking 0.06em, violet on #1F2937 |

**Medium:** type on a dark ground. Brand UI shapes (chips, the composer ring) and drawn light. No photos.

## OBJECTS
- Star field and sparkles: Verse 1 and the final chorus.
- The falling star.
- The brick wall: 150 x 60 px, radius 6, #18202E with a #374151 hairline.
- Example chips.
- The composer ring: radius 42, inset 2 px #7137FF.
- The mercy stream.
- The rising voices.

## MOTION
- **Word reveals:** 0.34 s, power3.out, with a rise and a 12 px blur.
- **Verse line entry:** y 28 to 0, 0.36 s.
- **Demote:** 0.42–0.5 s, power3.inOut.
- **Kick pulse:** 1.000 to 1.012 scale on downbeats, tau 0.24 s.
- **Cameras:**
  - log-space zooms;
  - creation rush 1 to 2.3, power2.in;
  - final chorus pull-back 1 to 0.42.
- **Seams:** cut-the-curve UP.
  - Exit: -230 px, power4.in, over 0.32 s.
  - Entry: +230 px to 0, power4.out, over 0.34 s.
  - The cut falls on the beat nearest 0.45 s before the section's first sung word.

## SHOTS (song time)

| Time range | Scene |
| --- | --- |
| 0–7.38 | **Intro:** the title alone, breathing on the downbeats |
| 7.38–30.84 | **Creation:** every line in the bottom band. Line art above: stars lowered on threads, a horizon before dawn, the Word as a point of light with rays and rings, the constellation, the earth's limb, orbits around the light. The rush into the chorus |
| 30.84–57.49 | **Chorus 1:** the headline stair, with references |
| 57.49–77.39 | **Verse 2:** the falling star and its drawn path, a manger, "The Infinite" shrinking into "became a child", Bethlehem's roofline, rings of fullness, the rain stopping under a shelter arc on "storm" |
| 77.39–102.69 | **Chorus 2:** harmony ghosts, then the Philippians 2:11 fan on "every tongue" |
| 102.69–134.24 | **Verse 3:** a stair that falls short of a throne-light, the wall builds, a line of light walks its length, a cross on "He bore the wrath", the frame darkens. On "rose", the crack, the light, the halves parting, and the stair drawn complete on "the way" |
| 134.24–155.78 | **Bridge:** the chips drift, the ring holds "My Lord, my God, it's You!" with the Greek, then lights drawn in from every edge, the mercy stream as flowing lines, a ring of grace that holds |
| 155.78–192.23 | **Final chorus:** the field returns, the voices rise, the echoes on "World without end!" |
| 192.23–214.85 | **Tag:** the stair, a dead stop at 209.81, then the end card |

## BANNED
- Lyrics read as karaoke bars.
- Violet on non-declaration words.
- Fading everything in.
- A docked logo.
- Copying the screenshots one to one.
- Leading with the product.
- Denominational chips.
- Translation labels.

## QA
- The sync gate: at least 90% of line starts within 150 ms of a blind anchor.
- The seam gate.
- `hyperframes check` clean, or each remaining warning justified in REVIEW.md.
- Frames at every scene's key beat, read against the lyric.
- Loudness -14 ±1 LUFS.
- A/V offset 0.
