# Style bible: The Refrigerator Owes Me Five Dollars

## The idea

A small-claims case, *Plaintiff v. Refrigerator*, told across one song. A mint retro fridge owes the singer five
dollars and knows what it did. Its only defence is to hum. The singer (only ever a hand in frame) builds the case:
a conspiracy corkboard of everything strange in the house (verse 1), a night of CCTV stakeout (verse 2), a police
line-up of household objects (bridge), and finally a courtroom where the judge is Steve, an egg nobody can explain.
The verdict is legally binding. The freezer says it's handling the paperwork. The five dollars never arrive.

| section | bars | device | what it must do |
|---|---|---|---|
| intro | 0-2 | night kitchen, case-file title | establish the fridge at home, humming, IOU on the door; title card |
| verse 1 | 3-17 | **the corkboard** | every line is a polaroid of a live, absurd scene, pinned and strung with red yarn; whip between them |
| pre-hook 1 | 18-20 | breakdown | pull back to the whole board; "the part with Steve": one polaroid of Steve circled; "Who's Steve?" |
| hook 1 | 21-32 | **the confrontation** | the fridge at home, face to face with the plaintiff's hand; magnets spell the excuses; money starts falling |
| verse 2 | 33-44 | **the CCTV stakeout** | every line is a security-camera feed of the house at night (CAM 01, CAM 02...) |
| pre-hook 2 | 45-46 | static | "Everything seems perfectly questionable": every feed turns into question marks |
| hook 2 | 47-58 | confrontation, louder | same set, escalated: the hum takes over the screen; "I'm keeping receipts": the receipt printer runs away |
| bridge | 59-67 | **the line-up** | interrogation room: objects step up to the height chart in fours; the spotlight lands on the fridge; "Pay up" |
| hook 3 | 68-75 | **the courtroom** | Small Claims Court, Judge Steve; interest ticks up; the gavel on "Five bucks!" |
| outro | 76-end | the verdict | LEGALLY BINDING stamp; the freezer opens on a penguin filing paperwork in the ice; end card |

## Palette (locked, `C` in `src/lib/theme.ts`)

| token | hex | use |
|---|---|---|
| `ink` | #17182B | every outline, all text, hard shadows |
| `ink2` | #4B4C68 | secondary text, cabinets, shadows inside objects |
| `paper` | #FFF8EA | receipts, documents, lyric cards, Steve |
| `paper2` | #EFE2C8 | manila folders, counter top, hands, panels |
| `night` | #26335F | the night: kitchen wall, CCTV, backgrounds |
| `fridge` | #8EE0C8 | **only the fridge** (and its own magnets) is this colour |
| `frost` | #CFEFFF | freezer, ice, cold light, hum waves |
| `cash` | #3DA66A | money, "paid" |
| `stamp` | #E5483F | rubber stamps, REC, alerts, the sung word, "unpaid" |
| `yolk` | #FFC83D | lamp light, sticky notes, highlights, Steve's name tag |
| `plum` | #8D5BD6 | case-file tabs, the plaintiff's sleeve, the moon's hat |

No gradients, no blur except camera whip blur, opacity only for fades and light.

## Type

- **Bricolage Grotesque** (`FONT.display`, weight 200-800, `fontStretch` 75-100 %): headlines, hook type, stamps.
  800 weight, uppercase for lyric type.
- **Special Elite** (`FONT.legal`): the case's paperwork: case files, evidence tags, polaroid captions, court text.
- **JetBrains Mono** (`FONT.mono`): receipts, the debt ticker, CCTV timestamps, numbers.

## Shape language

- Ink outline 5 px (`SHAPE.stroke`), 3 px for small parts. One big radius 18 px, small 8 px.
- Hard offset shadow 10 px, ink, down-right, no blur (`hardShadow()`).
- Objects are glyph-simple: one fill, ink outline, at most one detail colour. **The house is alive**: any object can
  get a face (`<Face>` from `src/lib/glyphs`), and most should when they are the subject of a line.

## Characters

- **The Fridge** (`<Fridge>`, `src/lib/props/Fridge.tsx`): face on the main door, magnets on the freezer, IOU note.
  Moods: smug (default), shifty (being asked), guilty, shocked, happy, sleepy, stare. It never speaks; it hums
  (`hum` from `humAt(frame)`, plus beat accents), sweats when cornered, opens its doors to dodge. Its excuses are
  spelled in **magnet letters** (`magnets="NEXT TUE"`).
- **Steve** (`<Steve>`): an egg with a HELLO my name is STEVE sticker. Appears at least once in every section from
  verse 1 on, often tiny and in the background. Never explained. Judge in the final hook (`judge`).
- **The plaintiff** (`<Hand>`): only ever a hand in a plum sleeve entering from a screen edge: point, fist, open,
  hold (a receipt, the bill).
- Supporting: the **penguin accountant** (glyph `penguin`, green visor) appears in verse 2 ("A penguin runs
  accounting") and again in the outro, filing the paperwork in the freezer.

## Motion

| part | camera | feel |
|---|---|---|
| intro | slow push-in | night, quiet hum |
| verses | whip pans and jump cuts between evidence (polaroids, feeds), zoom punch on the punchline word | investigative, fast |
| pre-hooks | slow, held, a beat of silence | the breakdown, comic timing |
| hooks | locked two-shot (fridge vs hand), punches on downbeats; hook 2 shakes with the hum | confrontation |
| bridge | hard cut on every line, spotlight swings | interrogation |
| final hook | courtroom wides and close-ups, gavel hits | verdict |
| outro | settle, hold the end card | case closed (it isn't) |

- Every literal gag holds readable for at least 2 beats (`MIN_HOLD_FRAMES`).
- Time only through the timing helpers; never type a frame number. 140 BPM at 30 fps: a beat is 12.86 frames.
- Things appear with `popIn` (overshoot); objects with faces react on the sung word (`wordsOf(line)`).

## Lyric type

- Hook lines: always on screen as large type (`HookType`, or `LyricCard` in the hook's own layout).
- Verse and bridge lines: the line's key words appear **in the picture** (polaroid caption, CCTV caption, line-up
  name card), typed in `FONT.legal`. A lyric card on top is optional.
- Validation stills hide lyric cards (`useShowLyrics()`), so a gag must read from the picture alone.

## Continuity (from `src/data/contract.ts`)

- The fridge's home in the kitchen: `FRIDGE_HOME`; floor at `FLOOR_Y`.
- Hum baseline `humAt(frame)`; money in the air `moneyLevelAt(frame)` (ConfettiField kind="bills").
- The debt ticker (`<DebtTicker frame>`) on screen from hook 1 to the end, in every shot that is not a close-up:
  balance `balanceAt`, days late `daysOverdueAt`, receipts `receiptsAt`. Same numbers everywhere.
- Steve in every section.

## Determinism

No `Math.random`, `Date`, `performance.now`, network. Randomness only via `src/lib/rng`.
