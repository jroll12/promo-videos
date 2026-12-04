# REVIEW: Worthy Is the Son of God (16:9 film + 9:16 short)

**Status: draft for approval.** Two things block publishing:
1. Theology is Tier 1 and needs Jake Carlson's sign-off.
2. The music licence is unknown.

## Revision 3 (current): simplified, every lyric centred
Jarret's note on revision 2: the drawn line art (stairs, stream waves, rings) looked awkward and generated; the backgrounds work; centre the lyrics for the whole song.

| Change | Detail |
| --- | --- |
| Line art removed | Every drawn stroke and point from revision 2 is gone: stars on threads, horizon, rings, orbits, manger, roofline, stair, walking line, cross, converging paths, stream waves |
| Every verse line centred | Verses use the same two-line stair as before (previous line dimmed above), now at the centre of the frame, at 60 px against the chorus's 128 to 168 px so verse and chorus still differ |
| Backgrounds kept | Star field, first star, constellation, falling star, warm light, rain, rays, brick wall, the crack and light on "He rose", the bridge chips, composer and rising particles |
| Moved for the centre | Verse 2's light point rises to y 300; "The Infinite" sits around it with "became a child" under it. The bridge composer now rises as "Thomas knelt and cried aloud" clears the centre |
| Kept from revision 2 | Title-only intro (no Pliny), Verse 1's first line treated like every other line, the `autoRound` fix so the crack on "He rose" draws down the wall |

Rendered at 1080p only. The 9:16 short has no verses, so its source is unchanged since revision 1 and its 1080p file is the revision 1 render.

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
The lyrics are supplied (Apologist AI, via Jarret). The film adds only scripture references and Philippians 2:11 in five languages.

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

**Revision 3:** no added imagery beyond the backgrounds listed above. The cross and the other revision 2 motifs were removed, so nothing new needs Jake's review beyond the lyric itself.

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

**Revision 4 renders (measured, 1080p only):** 16:9, 1920 x 1080, 6536 frames, 217.87 s, A/V 0.0 ms, -14.0 LUFS, pop scan clean (the only spike is the planned hard cut at 210.93 s). The end card holds about 7 s. 9:16, 1080 x 1920, 1794 frames, 59.80 s, A/V 0.0 ms, -11.9 LUFS, pop scan clean (planned cut at 55.13 s), end card about 5.6 s. Revision 4 also removed the lines joining the Verse 1 constellation stars (they read as a mountain range). The 4K files in the table below are revision 1.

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
