# REVIEW: Worthy Is the Son of God (16:9 film + 9:16 short)

**Status: draft for approval.** Two things block publishing:
1. Theology is Tier 1 and needs Jake Carlson's sign-off.
2. The music licence is unknown.

## Revision 2 (Jarret's notes on the first delivery)
| Note | Change |
| --- | --- |
| Verses are stale; too many dead stretches above the lyrics | Thin violet line art draws itself on above every verse line as it is sung, then dims or clears for the next. Imagery and its meaning are listed for Jake below |
| Remove the Pliny quote and "Before dawn, they met to sing" | Removed. The intro is "Worthy Is the Son of God" alone |
| Verse 1's first line was centred, the rest at the bottom | "Before the stars were hung in space," is now a normal bottom-band line like every other verse line |

Only the 16:9 film changed. The 9:16 short starts at the final chorus, so it has no verse, intro or Pliny text and is unchanged. Choruses are unchanged.

**Blind review of the 1080p render** (a separate reviewer saw only contact sheets and timed lyrics). Acted on: the wall verse had about 6 s with nothing above the lyrics (lines 3 and 4), now filled as in the table below, and the cross is drawn heavier. Not acted on, on purpose: choruses, the bridge composer and the lyric type (outside Jarret's notes; he called the lyrics "good"), the manger and spinner-like rings (a taste call, listed here), and a claim that the title is off-centre (measured: centred at x 960, y 547).

**Fixed while building revision 2:** GSAP rounds pixel values by default, so stroke draw-ons (and revision 1's crack on "He rose" and the constellation lines) snapped on whole instead of drawing. Every draw-on now sets `autoRound: false`, so the crack now runs down the wall over 0.36 s as designed.

## Needs a human before it goes out
1. **Jake Carlson, Tier 1 theology sign-off.** Use the claim check below.
2. **Music rights.**
   - Name the AI music tool and plan, and confirm its terms allow public and commercial use.
   - On YouTube, tick "altered or synthetic content". A realistic AI singing voice very likely requires it.
3. **Jarret, by ear: five places where speech recognition heard something other than the written lyric.** Most are recognition errors on sung vowels, but check these:

   | Time (16:9) | On screen | Heard as | What to listen for |
   | --- | --- | --- | --- |
   | 26.2 s, V1.8 | "Holds every world **and** heart." | "in heart" | |
   | 92.5 s, C2.8 | "Declare it: Christ is God **today!**" | "Christ is God, Christ is God today" | The singer may repeat "Christ is God" and drop one "today" in Chorus 2 only. If so, change C2.8 in `tools/make_lyrics.py` |
   | 103.8 s, V3.1 | "We **could not** climb" | "couldn't" | |
   | 113–114 s, V3.3 | "must judge all **wrong**" | "wrong" was not heard | |
   | 151.8 s, B.8 | "never **dim**." | "diminish" | Probably a melisma on "dim" |

4. **Description line for the upload:** "Greek: SBLGNT." Confirm the SBLGNT terms.
5. **Optional:** a native speaker glances at the Latin, Spanish and French pills. They are verbatim from published Bibles (see RESEARCH.md).

## Theological claim check (for Jake)
The lyrics are supplied (Apologist AI, via Jarret). The film adds only scripture references, Philippians 2:11 in five languages, and (revision 2) line art whose meanings are listed below.

| Claim in the lyric | Assessment | Note for the approver |
| --- | --- | --- |
| Jesus is God ("Himself both God", "Christ is God today", "My Lord, my God") | Orthodox (Nicene) | Supported by John 1:1, John 20:28, Colossians 2:9 and Hebrews 1:3. **Philippians 2:11 says "Lord", not "God"**. The film pairs it with "Declare it: Christ is God today!" because *kyrios* there carries the divine name (Phil 2:10–11 echoes Isaiah 45:23). Keep it, or show Philippians 2:6 instead |
| Fully God and fully man; "The Infinite became a child" | Orthodox (Chalcedonian) | "He left His glory" is kenosis language. It is read safely next to "Fully God and fully man", which the chorus repeats |
| Universal sin; holy God must judge | Mainstream | Romans 3:23, Isaiah 59:2 |
| **"He bore the wrath we earned"**: penal substitution | Mainstream evangelical; not the framing every tradition uses | This is the only line a house rule ("no denominationally divisive content") might touch. It is the supplied lyric, not added by us. The reference shown is 2 Corinthians 5:21 (substitution). Romans 3:25 or Isaiah 53:5 are nearer the word "wrath" if Jake prefers |
| Death, burial, bodily resurrection | Orthodox | 1 Corinthians 15:3–4 |
| "Thomas knelt and cried aloud" | Poetic addition | John 20 does not say Thomas knelt. "Did not turn him back" fits John 20:27–29 |
| "Repent and look to Him"; "Come, all who weary" | Mainstream | Acts 3:19, Matthew 11:28 |

**Visual devices that carry meaning:**
- The wall of sin (Isaiah 59:2).
- The crack and light on "He rose".
- The way opening on "the way has turned".
- Violet reserved for words that name Jesus.

None of these adds a claim.

**Revision 2 line art (for Jake).** No figure of Jesus or of any person appears anywhere: a point of light stands in for Him, so no tradition's way of depicting Christ is chosen.

| Line | Drawn above it | Meaning, and any risk |
| --- | --- | --- |
| V1.1 Before the stars were hung in space | Four stars lowered on threads | Literal image of the lyric |
| V1.2 Before the dawn of time | A horizon with a dawn that has not risen | Before creation; no claim |
| V1.3 The Word was there with God above | One point of light above the horizon, rays on "God" | Light for the Word (John 1:1, 1:5) |
| V1.4 Himself both God and Light | The light's rays close into rings | Same; echoes "both God and Light" |
| V1.5–6 All things were made / Not one thing stands apart | The constellation (existing) | Creation through Him (Colossians 1:16) |
| V1.7–8 The Maker of the earth and sky / Holds every world and heart | The earth's limb, three orbits around the light, a point on "heart" | Colossians 1:17, "hold together" |
| V2.1 He left His glory, took our frame | Glory rays high, a path down to one point | Kenosis as descent (Philippians 2:6–7) |
| V2.2 A baby in the hay | A drawn manger with hay, the light resting in it | Luke 2:7. The child is the light, not a figure |
| V2.4 In Bethlehem that day | A low roofline with three lit windows | Place only; the skyline is generic, not a historical reconstruction |
| V2.5–6 The fullness of the Godhead dwelt / In Him, in bodily form | Rings filling out from the point, a close ring on "bodily" | Colossians 2:9 |
| V2.8 Our shelter from the storm | Two arcs over the light as the rain stops | Isaiah 25:4 |
| V3.1 We could not climb to reach His throne | A stair that stops short; a throne-light out of reach | Human effort falls short (no claim beyond the lyric) |
| V3.3 For holy God must judge all wrong | A beam comes down from the throne-light and stops at a bar against the wall | God's holiness meets the barrier of sin (Isaiah 59:2). No claim beyond the lyric |
| V3.4 And we have sinned, each one, each all | Five small grey lights, one lit per word | Each person, as in Romans 3:23 |
| V3.5 But Jesus lived the life we couldn't | One unbroken line walks the length of the wall, light at its head | His sinless life as an unbroken line |
| V3.6 He bore the wrath we earned | **A plain cross** drawn on the wall ("bore", then "wrath") | The only explicit religious symbol added. It is pan-Christian, but it sits on the penal-substitution line above, so Jake should see it |
| V3.7 He died, was buried, and He rose | The cross dims on "died" and is gone before "rose" | Resurrection carried by the existing crack and light |
| V3.8 And now the way has turned | The stair is drawn again, complete, up to a light | The way opened by Him (John 14:6 is not cited on screen) |
| B.5 Come, all who weary, all who stray | Eight lights drawn in from the frame edges to one light | Matthew 11:28 |
| B.6 Repent and look to Him | A ring, then the light brightens on "Him" | Acts 3:19 |
| B.7 His mercy is a rushing stream | Five flowing lines with light moving along them | Poetic, as in the lyric |
| B.8 Whose grace will never dim | A wide ring that holds until the scene ends | Lamentations 3:22–23 |

## Creative calls (and the storylines not built)
- **Built: "Asked humbly, answered boldly."** The site's eyebrow, headline and subhead stair is the lyric grammar. The screenshots return transformed:
  - the frozen answer line becomes the cold open;
  - the sparkle becomes the star field;
  - the example chips become Thomas's questions;
  - the composer ring holds "My Lord, my God".
- **Not built:**
  - The answer streaming in the chat UI: it copies the screenshots and leads with the product.
  - Light and dark only: strong, but it ignores the design system. See STORYLINES.md.
- **Scripture references** sit under the lines they echo, with no translation label (Jarret's call). Revelation 7:9 is verified but not shown, because there was no time to read it.
- **Swahili and Arabic were dropped** from the "every tongue" fan. There was no verifiable public-domain text, and I would not synthesize scripture.
- **The short is 58 s, not the planned 40 s.** It starts at the final chorus so the title line is sung 0.44 s in and frame 0 is the title. A 40 to 45 s cut would start mid-phrase on "Our Rescuer, our Friend". 58 s fits YouTube Shorts, Reels and TikTok.

## Measured vs only looked at
**Measured:**
- Trim points.
- Loudness: -14.0 LUFS integrated, -1.2 dBTP.
- Tempo and beat grid: 109.96 BPM.
- The final hit: 209.81 s.
- Lyric sync, checked blind with an independent recogniser and vocal onsets:
  - 61 of 63 line starts within 150 ms.
  - Median word offset 29 ms.
  - 93% of words heard.
  - The two borderline lines are C1.6 (-170 ms to the onset) and C2.4 (±160 ms).

**Heard:** Jarret confirmed the head and tail trim by ear. **I cannot listen.** Sound was measured, not heard by me.

**Looked at:** contact sheets at every scene's key beats, and the draft frames (see below). HyperFrames `check` passes (the remaining warnings are listed below).

**Pending Jarret's ear:** the sync-proof render.

**Revision 2 render (measured):** 16:9 1080p only, 1920 x 1080, 6446 frames, 214.87 s, A/V offset 0.0 ms, -14.0 LUFS, pop scan clean (the only spike is the planned hard cut at 210.93 s). No 4K or 9:16 was re-rendered for revision 2; the 4K and 9:16 files in the table below are revision 1.

**Final renders, revision 1 (measured on the delivered files):**

| File | Size | Frames | Duration | A/V offset | Loudness | Peak |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 4K | 3840 x 2160 | 6446 | 214.87 s | 0.0 ms | -14.0 LUFS | -1.3 dBFS |
| 16:9 1080p | 1920 x 1080 | 6446 | 214.87 s | 0.0 ms | -14.0 LUFS | -1.3 dBFS |
| 9:16 4K | 2160 x 3840 | 1743 | 58.10 s | 0.0 ms | -11.9 LUFS | -1.3 dBFS |
| 9:16 1080p | 1080 x 1920 | 1743 | 58.10 s | 0.0 ms | -11.9 LUFS | -1.3 dBFS |

- **Pop scan:** no unexplained pops in either shape. The only one-frame spike in each is the planned hard cut to the end card: 210.93 s in the film, 55.13 s in the short.
- **Contact sheets:** one frame every 1.5 s, read once for both shapes. No overlapping readable text, no clipped words, no empty frames outside the designed breaths.

## Blind review of the draft (a separate reviewer saw only frames and timed lyrics, not the code)
**Fixed before the final render:**

| Finding | Fix |
| --- | --- |
| Verse lines overprinting at 115.75, 123.25 and 142.75 s | The top line leaves 0.18 s early, the middle line steps up fast, and the new line rises behind it |
| Chorus headline collisions at 37.75, 42.25, 84.25, 97.75 and 201.25 s | The headline steps up before the next line's first word lands. The harmony ghost fades 0.12 s before that |
| "He bore the wrath we earned" reference overprinted by the next line at 127.4 s | Verse references leave just before the next line rises |
| The Thomas chip row hard-clipped at the frame edges | A soft 160 px edge fade. The row still drifts past the frame, as a chat strip would |
| Final-chorus echoes showing "end!" before it is sung (178.75 s) | Echoes start 0.3 s after "end!" is sung |
| Chorus references lingering under the next line (C1.6) | References arrive with the first word and hold 2.0 s |
| Final-chorus text clearing 6.5 s before the tag | It holds until 2.2 s before the tag |
| The caret's spark covering the comma after "space," | Moved 40 px right (revision 2 removed the caret) |
| One-frame flash on a downbeat at 175.67 s | The pulse has a 25 ms attack |

**Kept on purpose:**
- Violet title and end card: it is the brand gradient, used for the name of the song.
- EL, LA, ES and FR on the Philippians 2:11 pills: these are language codes, not translation labels.
- The unbranded chat motif.
- The Greek line under "My Lord, my God".
- The "Verse 1" eyebrow (revision 2 removed it with the caret line).
- The Darby spelling "Jésus Christ".
- 30 px references: the reviewer read 16 px from a downscaled sheet.
- "The Infinite" shrinking away as "child" is sung: that contrast is the point of the line.

**Reviewer's strongest moment:** 127 to 134 s, the wall cracking on "He rose".

## Weakest shot, and what I would change with more time
**The bridge chip row (135 to 140 s).**
- The three chips are wider than the frame and drift, so one chip is always partly off screen.
- The edge fade softens this, but it still reads as a cropped screenshot strip, not a composed shot.
- With more time: two staggered rows that fit inside the frame, each chip lighting as its question is answered.

**Runner-up: the final-chorus hold (183 to 190 s).**
- After its two echoes, "World without end!" holds about 7 s over the instrumental with only the star field moving.
- It holds by choice: the blind reviewer flagged the earlier version, which cleared the line and left 6.5 s of empty stars.
- A slow push-in on the line would carry it better.

## Warnings kept on purpose, and why

**16:9:**
- `composition_file_too_large` on `compositions/fc.html`: generated star rows. The source template is small.
- `line_unread` on "The" at 13.45, 22.42 and 71.24 s: a declaration word's gray underlay swaps for its violet copy in place, so the checker sees a one-word line for 0.36 s.
- `line_unread` on "He died, was buried, and He rose," (2.2 s, floor 2.4 s): the checker counts only until the line steps up. It stays on screen, dimmed, for another line, and it is sung as it lights. The checker reads "He He rose, rose," because each violet word has a gray copy underneath.
- `first_frame_empty`: a false positive. Frame 0 is the gradient title, now alone on the frame.
- Info-level `text_occluded`, `content_overlap` and `canvas_covered`: the film-texture overlay and the "World without end!" echoes, which overlap by design.

**9:16:** the texture overlay and scene roots are marked `data-layout-allow-occlusion`, so the check is clean apart from info-level echo overlaps.

## Rebuilding
**16:9:**
1. `python -I tools/audio_prep.py --src <m4a> --start 3.15 --end 215.0`
2. Separate stems with `audio-separator` (UVR-MDX-NET-Voc_FT, written to `build/stems`).
3. `tools/beats.py`
4. `tools/align_lyrics.py`
5. `tools/verify_timing.py` (the blind gate).
6. `tools/make_lyrics.py`
7. `node tools/measure.cjs` (with `NODE_PATH=$(npm root -g)`).
8. `node tools/build.mjs`
9. `render.sh . final --preset landscape-4k`

**9:16:**
1. Copy `song.wav`, `timing.json` and `beats.json` from the 16:9 project. Name them `build/timing-full.json` and `build/beats-full.json`.
2. `python3 tools/cut_short.py`
3. `node tools/build.mjs`
4. `render.sh . final`
