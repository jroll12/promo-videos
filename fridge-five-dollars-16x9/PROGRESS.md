# Progress log: The Refrigerator Owes Me Five Dollars (16:9, Remotion)

Second music video, same pipeline as `confetti-glovebox-16x9/` (timing analysis, Remotion library, section fan-out,
reduce, blind validation). Brief from the owner: "Make another music video. Go all out." No lyric sheet was supplied.

## Phase 0: timing
- Audio: `public/song.m4a` (AAC 44.1 kHz stereo, 147.14 s, from a screen recording).
- Lyrics: no sheet supplied, so `lyrics.txt` is transcribed (whisper small.en, whole song + per-section windows with
  the silence gates off). Uncertain words, flagged for the owner: "applauding for absolutely him", "the curtains own a
  boat", "a winter coat" (one pass heard "goat"), "Pay up, pay up" (heard as "pater pater").
- Tempo: 140.02 BPM, 12 ms RMS residual. The first ~6 s (intro) sits loose against the grid; from 6 s on the grid
  holds within about 10 ms. Bar phase 0: bar 0 starts at 0.228 s. 86 bars.
- Structure from kicks and loudness: intro 0-2, verse 1 3-17, pre-hook "Who's Steve?" 18-20 (breakdown), hook 1
  21-32, verse 2 33-44, pre-hook "perfectly questionable" 45-46, hook 2 47-58, bridge list-rap 59-67, final hook
  68-75, outro 76-end.
- Grid estimate per line: lines sit irregularly here (2- and 3-bar couplets, pickups), so the one-line-per-bar
  default from the first video was replaced: `analysis/grid_from_free.py` places each line from the LYRIC-FREE
  transcription of its own section window (whole-song pass as fallback), snapped to the beat; 7 unheard lines are
  interpolated between heard neighbours; h2.01-h2.03 are hand-placed from hook 1's structure (hook 2's window
  transcription returned one word).
- Alignment (stable-ts, forced): 45/55 lines pass the threshold. The other 10 all start within one beat of the
  independent grid estimate; following the rule the owner approved on the first video, they keep aligned timing,
  with word timing only where word probability >= 0.6 (h1.05, h2.05, h3.02 are line-level only). 55/55 aligned.
- Outputs: `timing.json` (4414 frames, 10 sections, 55 lines), `analysis/report.md`.

## Phase 1: concept, style bible, library
- Concept: a small-claims case, Plaintiff v. Refrigerator. Verse 1 = conspiracy corkboard of polaroids; verse 2 =
  CCTV stakeout; bridge = police line-up; hooks = the confrontation in the kitchen; final hook = courtroom with
  Judge Steve (an egg); outro = LEGALLY BINDING, the freezer's penguin files the paperwork. `style-bible.md`.
- New palette (night kitchen, mint fridge, paper, cash, stamp red, yolk), fonts Bricolage Grotesque (display),
  Special Elite (legal), JetBrains Mono (numbers), bundled from npm.
- Library: `src/lib/props` (Fridge character with moods, hum, sweat, doors, magnets; Steve; Hand; Kitchen; Receipt;
  FiveBill; StampMark; MagnetLetters; StickyNote; Polaroid; CCTVFrame; CaseFile; DebtTicker), 51 glyphs + `<Face>`,
  money/receipts particles. Reused from the first film: camera, motion, rng, type, context, section plumbing, tools.
- Contract `src/data/contract.ts`: FRIDGE_HOME, FLOOR_Y, hum by section (hook 2 climbs to 1.0 on "humming
  louder"), money level, debt ticker (183 days late from "six months ago", +1 per bar; +1 cent per beat from
  "Interest grows every day" to the verdict; receipts +1 per hook line, 99+ on "I'm keeping receipts"), Steve rule.
- Test card (10 s over hook 1, `out/testcard-540p.mp4`): audio sync PASS (0.0 ms, correlation 0.995);
  same frame rendered twice, identical hash.
- Five section folders for Phase 2: opening (intro, verse1), hooks (prehook1, hook1, hook2), cctv (verse2,
  prehook2), lineup (bridge), verdict (hook3, outro).

## Phase 2: sections (five agents, parallel)
- opening (intro + verse 1 corkboard), hooks (pre-hook 1 Steve reveal + hook 1 and hook 2 confrontation, one shared
  component), cctv (verse 2 monitor wall + pre-hook 2 question marks), lineup (bridge), verdict (courtroom final
  hook + outro). All finished in one run, no usage-limit stops. One agent waited on a permission prompt mid-run.

## Phase 3: reduce
- `node tools/reduce.mjs`: 55/55 lines covered; 55 literal gags (verse + bridge 30/30, hooks 19/19); Steve listed in
  every section from verse 1; no hard failures. `storyboard.md`, `storyboard.json`.

## Phase 4: synthesize
- 540p preview (4414 frames, about 3 min to render). Seams and a whole-film sheet checked: clean downbeat cuts,
  final hook hands into the outro on continuous action.
- Found: audio 47.9 ms late (exactly 2112 samples, the AAC encoder delay). The analysis decoded song.m4a with
  ffmpeg, which drops that delay; the renderer kept it. Fix: the render now uses `public/song.wav`, decoded by the
  same ffmpeg (`npm run prep:audio`, run automatically before render/preview/testcard/studio; the WAV is not
  committed). Re-check on a 15 s render: offset 0.0 ms, correlation 1.000, PASS.
- 1080p final render started: `out/video.mp4`.
