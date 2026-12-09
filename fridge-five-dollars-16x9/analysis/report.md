# Phase 0 report: timing and alignment confidence

## Tempo and grid

- Measured tempo: **140.023 BPM** (brief says 140; deviation 0.016 %, limit 1.0 %).
- Beat fit residual: 12.15 ms RMS, worst kept beat 41.77 ms. Mean residual first quarter -40.5 ms, last quarter -5.4 ms: no drift.
- Grid: beat 0.428501 s, bar 1.7140 s, bar 0 downbeat at 0.228 s. 343 beats, 86 bars, 4414 frames.

## Sections

| section | bars | start bar | start s | end s | frames |
|---|---|---|---|---|---|
| intro | 3 | 0 | 0.00 | 5.37 | 0..161 |
| verse1 | 15 | 3 | 5.37 | 31.08 | 161..932 |
| prehook1 | 3 | 18 | 31.08 | 36.22 | 932..1087 |
| hook1 | 12 | 21 | 36.22 | 56.79 | 1087..1704 |
| verse2 | 12 | 33 | 56.79 | 77.36 | 1704..2321 |
| prehook2 | 2 | 45 | 77.36 | 80.79 | 2321..2424 |
| hook2 | 12 | 47 | 80.79 | 101.35 | 2424..3041 |
| bridge | 9 | 59 | 101.35 | 116.78 | 3041..3503 |
| hook3 | 8 | 68 | 116.78 | 130.49 | 3503..3915 |
| outro | 9 | 76 | 130.49 | 147.14 | 3915..4414 |

## Lines

Threshold: word probability >= 0.6, words confirmed by the lyric-free pass >= 70 %, start within 1.0 beat of its bars, length <= 1.5x its bars.
**45 of 55 lines pass. 10 fall back to bar-grid timing.**

| id | prob | heard | start s | grid s | beat in bar | passes A-B | source | flags | text |
|---|---|---|---|---|---|---|---|---|---|
| v1.01 | 0.70 | 100 % | 5.50 | 4.51 | 1.30 | -0.23 | aligned | ok | The refrigerator owes me five dollars, |
| v1.02 | 0.81 | 100 % | 9.08 | 8.80 | 1.66 | -0.02 | aligned | ok | It knows what it did. |
| v1.03 | 0.91 | 100 % | 10.36 | 10.08 | 4.64 | -0.02 | aligned | ok | The toaster bought a skateboard, |
| v1.04 | 0.83 | 100 % | 12.08 | 11.80 | 4.66 | -0.00 | aligned | ok | The mailbox learned to swim, |
| v1.05 | 0.84 | 100 % | 13.76 | 13.08 | 4.58 | +0.04 | aligned | ok | I found my socks applauding for absolutely him, |
| v1.06 | 0.96 | 100 % | 17.12 | 16.94 | 4.42 | +0.02 | aligned | ok | The ceiling lost its eyebrows, |
| v1.07 | 0.95 | 100 % | 18.98 | 18.65 | 4.76 | -0.00 | aligned | ok | The couch grew seven feet, |
| v1.08 | 0.93 | 100 % | 20.58 | 20.37 | 4.50 | +0.34 | aligned | passes-disagree | Somebody taught the hallway how to whistle through its teeth. |
| v1.09 | 0.97 | 100 % | 23.76 | 23.80 | 3.92 | +0.02 | aligned | ok | My shoelaces got promoted, |
| v1.10 | 0.82 | 100 % | 25.84 | 25.51 | 4.77 | -0.00 | aligned | ok | The ketchup drives a van, |
| v1.11 | 0.87 | 100 % | 27.42 | 27.22 | 4.46 | +0.02 | aligned | ok | The vacuum keeps insisting that it's my biggest fan. |
| p1.01 | 0.79 | 100 % | 30.72 | 30.65 | 4.16 | -0.09 | aligned | ok | None of this feels unusual |
| p1.02 | 0.74 | 100 % | 32.84 | 32.37 | 1.11 | -0.01 | aligned | ok | Except the part with Steve. |
| p1.03 | 0.77 | 100 % | 34.16 | 34.08 | 4.19 | -0.01 | aligned | ok | Who's Steve? |
| h1.01 | 0.69 | 100 % | 35.92 | 35.79 | 4.29 | -0.15 | aligned | ok | The refrigerator owes me five dollars, |
| h1.02 | 0.84 | 100 % | 38.72 | 38.79 | 2.83 | +0.11 | aligned | ok | Don't ask why, it just does. |
| h1.03 | 0.98 | 83 % | 42.58 | 41.79 | 3.84 | +0.17 | aligned | ok | The refrigerator owes me five dollars, |
| h1.04 | 0.91 | 100 % | 45.50 | 45.22 | 2.65 | -0.03 | aligned | ok | It said next Tuesday, that was six months ago. |
| **h1.05** | 0.58 | 100 % | 48.36 | 47.79 | 1.33 | +0.03 | aligned | low-probability, accepted-on-review-line-only | Hey, five bucks! |
| h1.06 | 0.79 | 100 % | 49.80 | 48.65 | 4.69 | -0.01 | aligned | ok | Five bucks! |
| h1.07 | 0.97 | 100 % | 51.22 | 51.65 | 4.00 | +0.01 | aligned | ok | Where's my five bucks? |
| v2.01 | 0.97 | 100 % | 56.38 | 55.93 | 4.04 | -1.08 | aligned | passes-disagree | There's oatmeal in the mailbox, |
| v2.02 | 0.93 | 100 % | 58.42 | 58.50 | 4.80 | -0.04 | aligned | ok | Confetti in my shoe, |
| v2.03 | 0.98 | 100 % | 60.02 | 59.36 | 4.54 | +0.02 | aligned | ok | The staircase keeps forgetting |
| v2.04 | 0.68 | 100 % | 61.62 | 61.08 | 4.27 | -0.06 | aligned | ok | Whether purple counts as blue. |
| v2.05 | 0.82 | 100 % | 63.46 | 63.65 | 4.57 | +0.02 | aligned | ok | A penguin runs accounting, |
| v2.06 | 0.90 | 100 % | 65.20 | 64.93 | 4.63 | -0.02 | aligned | ok | The moon misplaced my hat, |
| v2.07 | 0.87 | 100 % | 66.82 | 66.65 | 4.41 | +0.02 | aligned | ok | My sandwich took piano lessons, |
| v2.08 | 0.88 | 100 % | 69.08 | 68.79 | 1.68 | -0.00 | aligned | ok | Think about that. |
| v2.09 | 0.90 | 100 % | 70.18 | 70.07 | 4.25 | +0.02 | aligned | ok | The sidewalk made spaghetti, |
| v2.10 | 0.80 | 100 % | 72.00 | 71.79 | 4.50 | +0.02 | aligned | ok | The curtains own a boat, |
| v2.11 | 0.91 | 100 % | 73.72 | 73.50 | 4.51 | +0.02 | aligned | ok | A jelly bean got married to a winter coat. |
| p2.01 | 0.89 | 100 % | 77.38 | 77.36 | 1.05 | -0.09 | aligned | ok | Everything seems perfectly questionable. |
| h2.01 | 0.84 | 100 % | 80.46 | 80.36 | 4.24 | +0.01 | aligned | ok | The refrigerator owes me five dollars, |
| h2.02 | 0.87 | 83 % | 83.36 | 83.36 | 3.01 | -0.03 | aligned | ok | Don't ask why, it just does. |
| h2.03 | 0.98 | 100 % | 87.14 | 86.36 | 3.83 | +0.03 | aligned | ok | The refrigerator owes me five dollars, |
| h2.04 | 0.78 | 100 % | 90.22 | 89.78 | 3.02 | +0.11 | aligned | ok | Every time I ask, it starts humming louder. |
| **h2.05** | 0.50 | 100 % | 93.36 | 93.21 | 2.34 | +0.01 | aligned | low-probability, accepted-on-review-line-only | Hey, five bucks! |
| **h2.06** | 0.70 | 0 % | 95.90 | 96.21 | 4.27 | +0.01 | aligned | not-heard-by-free-pass, accepted-on-review | I'm keeping receipts. |
| **br.01** | 0.66 | 40 % | 101.28 | 98.78 | 4.83 | -0.96 | aligned | not-heard-by-free-pass, passes-disagree, accepted-on-review | Microwave, snow globe, flashlight, tree, |
| br.02 | 0.85 | 83 % | 103.10 | 101.78 | 1.07 | +0.00 | aligned | ok | Why's the broccoli looking at me? |
| br.03 | 0.84 | 100 % | 104.90 | 104.35 | 1.27 | -0.06 | aligned | ok | Mailbox, rain cloud, flip-flop, chair, |
| br.04 | 0.97 | 100 % | 106.56 | 106.07 | 1.15 | -0.06 | aligned | ok | Who keeps brushing the teddy bear? |
| br.05 | 0.91 | 100 % | 108.22 | 107.78 | 1.02 | -0.02 | aligned | ok | Pickle, helmet, bubble, goose, |
| br.06 | 0.96 | 100 % | 109.92 | 109.50 | 4.99 | +0.02 | aligned | ok | Who's been teaching the lamp to snooze? |
| **br.07** | 0.75 | 90 % | 111.68 | 111.64 | 1.10 | +0.00 | aligned | too-long, accepted-on-review | I don't know, you don't know, maybe ask the refrigerator. |
| **br.08** | 0.62 | 0 % | 115.20 | 113.78 | 1.31 | +0.00 | aligned | not-heard-by-free-pass, accepted-on-review | Pay up, pay up, pay up, pay up! |
| h3.01 | 0.82 | 83 % | 117.18 | 115.92 | 1.93 | -0.60 | aligned | passes-disagree | The refrigerator owes me five dollars, |
| **h3.02** | 0.50 | 75 % | 119.98 | 119.78 | 4.47 | -0.01 | aligned | low-probability, accepted-on-review-line-only | Interest grows every day. |
| **h3.03** | 0.62 | 0 % | 121.98 | 121.07 | 1.13 | +0.01 | aligned | not-heard-by-free-pass, accepted-on-review | Ay, ay, ay, ay! |
| **h3.04** | 0.94 | 67 % | 123.90 | 121.92 | 1.62 | +0.11 | aligned | not-heard-by-free-pass, accepted-on-review | The refrigerator owes me five dollars, |
| h3.05 | 0.80 | 100 % | 126.76 | 126.64 | 4.29 | -0.01 | aligned | ok | One of these mornings I'm getting paid. |
| h3.06 | 0.66 | 100 % | 130.88 | 130.92 | 1.90 | +0.01 | aligned | ok | Five bucks! |
| out.01 | 0.86 | 100 % | 132.20 | 132.21 | 4.99 | +0.50 | aligned | passes-disagree | It's legally binding. |
| **out.02** | 0.96 | 100 % | 136.46 | 136.49 | 2.93 | +0.74 | aligned | too-long, passes-disagree, accepted-on-review | The freezer says it's handling the paperwork. |

## Under threshold

- **h1.05** "Hey, five bucks!": low-probability. Aligner said 48.36..49.80 s; using grid 47.79..48.65 s. Words: Hey,(0.20) five(0.92) bucks!(0.63)
- **h2.05** "Hey, five bucks!": low-probability. Aligner said 93.36..95.26 s; using grid 93.21..96.21 s. Words: Hey,(0.20) five(0.55) bucks!(0.75)
- **h2.06** "I'm keeping receipts.": not-heard-by-free-pass. Aligner said 95.90..98.34 s; using grid 96.21..98.78 s. Words: I'm(0.67) keeping(0.82) receipts.(0.62)
- **br.01** "Microwave, snow globe, flashlight, tree,": not-heard-by-free-pass. Aligner said 101.28..103.10 s; using grid 98.78..101.78 s. Words: Microwave,(0.60) snow(0.98) globe,(0.45) flashlight,(0.70) tree,(0.59)
- **br.07** "I don't know, you don't know, maybe ask the refrigerator.": too-long. Aligner said 111.68..114.94 s; using grid 111.64..113.78 s. Words: I(0.96) don't(0.99) know,(0.95) you(0.97) don't(1.00) know,(0.91) maybe(0.98) ask(0.01) the(0.15) refrigerator.(0.55)
- **br.08** "Pay up, pay up, pay up, pay up!": not-heard-by-free-pass. Aligner said 115.20..117.16 s; using grid 113.78..115.92 s. Words: Pay(0.00) up,(0.11) pay(0.86) up,(0.81) pay(0.98) up,(0.79) pay(0.93) up!(0.48)
- **h3.02** "Interest grows every day.": low-probability. Aligner said 119.98..121.64 s; using grid 119.78..121.07 s. Words: Interest(0.37) grows(0.23) every(0.64) day.(0.74)
- **h3.03** "Ay, ay, ay, ay!": not-heard-by-free-pass. Aligner said 121.98..123.86 s; using grid 121.07..121.92 s. Words: Ay,(0.32) ay,(0.87) ay,(0.77) ay!(0.51)
- **h3.04** "The refrigerator owes me five dollars,": not-heard-by-free-pass. Aligner said 123.90..126.64 s; using grid 121.92..125.35 s. Words: The(0.85) refrigerator(0.99) owes(0.99) me(0.99) five(0.98) dollars,(0.80)
- **out.02** "The freezer says it's handling the paperwork.": too-long. Aligner said 136.46..141.56 s; using grid 136.49..138.21 s. Words: The(0.97) freezer(0.99) says(0.99) it's(0.96) handling(0.97) the(0.98) paperwork.(0.86)

## What the lyric-free pass heard

- whole 4.80..7.44: The refrigerator owes me five dollars,
- whole 8.62..9.86: it knows what it did
- whole 10.22..11.76: The toaster bought a skateboard,
- whole 11.98..13.26: the mailbox learn to swim
- whole 13.26..16.70: I found my socks applauding for absolutely him
- whole 16.70..18.62: The ceiling lost its eyebrows,
- whole 18.90..20.08: the couch grew seven feet
- whole 20.19..23.52: Somebody taught the hallway how to whistle through its teeth
- whole 23.76..25.30: My shoelaces got promoted,
- whole 25.66..27.02: the ketchup drives a van
- whole 27.40..30.52: The vacuum keeps insisting that it's my biggest fan
- whole 30.52..31.76: None of this feels unusual
- whole 32.32..33.92: Except the part with Steve
- whole 34.08..34.82: Who's Steve?
- whole 35.90..38.26: The refrigerator owes me five dollars
- whole 38.70..41.66: Don't ask why, it just does
- whole 41.66..45.16: The refrigerator owes me five dollars
- whole 45.38..47.98: It said next Tuesday, that was six months ago
- whole 48.00..49.30: Hey, five bucks
- whole 49.56..50.14: Five bucks
- whole 51.63..53.56: Where's my five bucks?
- whole 83.76..86.32: Ask why, it just does
- whole 86.32..89.68: Ha ha ha, the refrigerator owes me five dollars
- whole 89.68..92.90: Every time I ask, it starts humming louder
- whole 93.20..94.62: Hey, five bucks
- whole 124.94..127.38: Most me five dollars on one of these
- whole 127.38..131.64: mornings I'm getting paid five bucks
- whole 131.92..135.12: It's legally binding
- whole 137.86..141.44: The freezer says it's handling the paperwork
- intro 4.90..6.82: the refrigerator owes me five
- verse1 4.57..7.44: The refrigerator owes me five dollars
- verse1 8.94..9.72: It knows what it did
- verse1 10.14..11.76: The toaster bought a skateboard
- verse1 11.76..13.26: The mailbox learn to swim
- verse1 13.26..16.70: I found my socks applauding for absolutely him
- verse1 17.12..18.62: The ceiling lost its eyebrows
- verse1 18.62..20.08: The couch grew seven feet
- verse1 20.19..23.52: Somebody taught the hallway how to whistle through its teeth
- verse1 23.78..24.86: My shoelaces got promoted
- verse1 25.70..27.10: The ketchup drives a van
- verse1 27.40..30.50: The vacuum keeps insisting that it's my biggest fan
- verse1 30.50..31.88: None of this feels unusual
- prehook1 29.41..31.77: It's my biggest fan, none of this feels unusual
- prehook1 32.65..33.89: Accept the part with Steve
- prehook1 34.13..34.81: Who's Steve?
- prehook1 35.79..37.69: The Refrigerator owes me five
- hook1 34.51..58.49: Steve.
- verse2 56.07..57.84: There's oatmeal in the mailbox,
- verse2 58.32..59.54: confetti in my shoe
- verse2 59.54..61.28: The staircase keeps forgetting,
- verse2 61.28..62.98: weather purple counts as blue
- verse2 63.44..64.72: A penguin runs accounting,
- verse2 65.10..66.56: the moon misplaced my hat
- verse2 66.84..69.90: My sandwich took piano lessons, think about that
- verse2 70.20..71.56: The sidewalk made spaghetti,
- verse2 71.94..73.28: the curtains on a boat
- verse2 73.68..76.88: A jelly bean got married to a winter goat
- verse2 77.40..78.34: Everything seems perfectly
- prehook2 75.64..76.86: Winter goat,
- prehook2 77.38..79.80: everything seems perfectly questionable.
- prehook2 80.28..82.46: The refrigerator owes me five dollars.
- hook2 79.07..97.99: questionable.
- bridge 100.83..103.66: Like a waste no glow flashlight tree wise the broccoli
- bridge 103.66..106.22: looking at me mailbox rain cloud flip-flop chair
- bridge 106.22..108.82: Who keeps brushing the teddy bear pickle helmet
- bridge 108.82..111.50: bubble goose who's been teaching the lamp to snooze?
- bridge 111.68..112.06: I don't know.
- bridge 112.20..114.32: You don't know maybe ask a refrigerator
- hook3 115.91..119.67: The refrigerator owes me five dollars,
- hook3 119.79..121.17: interests grow everyday
- hook3 122.13..126.57: The refrigerator owes me five dollars,
- hook3 126.67..129.79: one of these mornings I'm getting paid
- hook3 130.93..131.53: Five bucks
- outro 128.78..131.48: Getting paid 5 bucks
- outro 132.18..135.10: It's legally binding
- outro 136.40..141.42: The freezer says it's handling the paperwork
