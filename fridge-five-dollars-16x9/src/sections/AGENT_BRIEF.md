# Brief for section agents (Phase 2)

You are building ONE folder (one or more consecutive sections) of a music video made entirely in code (Remotion 4, React 19, TypeScript). The film is
a small-claims case against a refrigerator that owes the singer five dollars. Project root: `fridge-five-dollars-16x9/` (run every command from there).

## Read first (in this order)
1. `style-bible.md` — the rules. Follow them.
2. `src/data/contract.ts` — continuity values you must respect (fridge home, hum level, money level, the debt
   ticker's numbers, Steve's rule). Read-only.
3. `src/data/timing.ts` — how to get time: `line(id)`, `linesOf(section)`, `frameOfBar`, `frameOfBeat`, `beatAt`,
   `barAt`, `wordAt`. Every timing value comes from here.
4. `src/lib/` — the component library: `props` (Fridge, Steve, Hand, Kitchen, Receipt, FiveBill, StampMark,
   MagnetLetters, StickyNote, Polaroid, CCTVFrame, CaseFile, DebtTicker), `glyphs` (every object the lyrics name,
   plus `<Face>` to give any object a face), `camera`, `confetti` (money/receipts in the air), `type`, `motion`,
   `context`, `rng`, `theme`. Read the props files; reuse them.
5. `src/testcard/TestCard.tsx` — a working example that uses most of the library.
6. Your lines and frames: `node -e "const t=require('./timing.json');t.lines.filter(l=>l.section==='SECTION').forEach(l=>console.log(l.id,l.startFrame,l.endFrame,l.source,l.text))"`
   and the section range: `node -e "console.log(require('./timing.json').sections.find(s=>s.id==='SECTION'))"`.

## Hard rules
- You own ONLY `src/sections/<your folder>/`. Do not edit anything else: not `src/lib`, not `src/data`, not other
  sections, not `timing.json`, not tools, not docs. If the library lacks something, build it locally in your folder and
  list it in your manifest under `localProps`; if you think it belongs in the library, list it under
  `promotionCandidates`. Do not commit or push.
- `Section.tsx` must default-export `React.FC<SectionProps>` (from `src/lib/sectionRoot`). It is mounted inside a
  `<Sequence>`; get the GLOBAL frame with `useGlobalFrame()` and use it for every lookup. Keep `entry.ts` as is.
- Time only via the timing helpers and line ids. No literal frame numbers. A gag is anchored to a line
  (`line('v1.04').startFrame`, its words via `wordsOf(line)` from `src/lib/type`) or to a bar/beat (`frameOfBar(bar)`).
- Colours only from `C`, fonts only from `FONT`, randomness only from `src/lib/rng`. No `Math.random`, `Date`, network.
- Respect the contract: the fridge hums at least `humAt(frame)` whenever it is on screen; money in the air uses
  `<ConfettiField frame kind="bills">` with no `level` override; the `<DebtTicker frame>` is on screen from hook 1
  on except in close-ups; Steve appears at least once in each of your sections.
- Lyric cards render nothing when `useShowLyrics()` is false (the library handles this). Any words a gag NEEDS to be
  understood must be in the picture itself (polaroid caption, CCTV caption, magnet letters, sticky note, name card), because validation stills hide lyric cards.
- Every literal gag holds readable for at least 2 beats (`MIN_HOLD_FRAMES`).
- Literalisation target (`LITERAL_TARGET`): every verse and bridge line gets a literal visual; hook lines get their
  key images. Do not draw gags that belong to another folder's lines.
- Performance: avoid heavy SVG filters and more than about 300 DOM nodes animated per frame; use the canvas confetti.

## Verify (540p, stills only)
- `npx tsc --noEmit` must pass. `node tools/continuity.mjs --section <folder>` must pass.
- Stills of your own section, bundled once:
  `node tools/stills.mjs src/sections/<folder>/entry.ts <compositionId> <local frames...> --out out/<folder>`
  (compositionId = a section id; local frame 0 = first frame of that section; `every:24` renders every 24th frame). Look at the contact sheet
  (`out/<folder>/<compositionId>-sheet.png`) with the Read tool, fix, re-check. Keep each batch to 12 frames or fewer,
  and at most about 6 batches in total. Also render one batch with `--no-lyrics` and check every literal gag still reads.
- Do not render video files. Do not render other sections.

## Deliver
1. `src/sections/<folder>/Section.tsx` (plus any local files in the folder).
2. `src/sections/<folder>/manifest.json` (one file for the whole folder, all its sections' lines):
```json
{
  "folder": "<folder>", "sections": ["<id>", "..."],
  "frames": [start, end],
  "gags": [
    {"lineId": "v1.04", "treatment": "literal", "gag": "pickle parkour", "description": "what a viewer sees",
     "holdFrames": [startGlobal, endGlobal], "lyricType": false}
  ],
  "steve": [{"section": "<id>", "frames": [a, b], "where": "..."}],
  "localProps": ["names of components you built locally"],
  "promotionCandidates": ["anything that should move into src/lib"],
  "notes": "anything the reducer should know"
}
```
   List EVERY line of your sections in `gags`, with `treatment` one of `literal` (a visual gag a stranger could name
   from a still), `type-only` (lyric card, no gag), `ambient` (supports the mood, not a gag for that line). Use global
   frames in `holdFrames` (compute them, then paste the numbers; the manifest is data, not code).
3. A final message of at most 15 lines: what you built, the literal gags, anything you could not do, and the paths of
   two or three representative stills.
