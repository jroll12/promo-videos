// The only place colours, type and shape constants are defined. Sections import from here; hex literals in
// src/sections fail tools/continuity.mjs.
//
// World: a kitchen at night, a mint refrigerator that owes the singer five dollars, and the paperwork of a small
// claims case. Cold appliance light against warm paper.

export const C = {
  ink: '#17182B', // outlines, text, hard shadows
  ink2: '#4B4C68', // secondary text, shadows inside objects, cabinet fronts
  paper: '#FFF8EA', // receipts, documents, lyric cards
  paper2: '#EFE2C8', // manila folders, kitchen wall, inactive panels
  night: '#26335F', // night sky, dark backgrounds, CCTV monitor surround
  fridge: '#8EE0C8', // THE refrigerator. Only the fridge (and its magnets) is this colour.
  frost: '#CFEFFF', // freezer, ice, cold interior light, fridge hum waves
  cash: '#3DA66A', // money, the five-dollar bill, "paid"
  stamp: '#E5483F', // rubber stamps, REC dots, alerts, the debt ticker, "unpaid"
  yolk: '#FFC83D', // warm lamp light, sticky notes, highlights, Steve's name tag
  plum: '#8D5BD6', // case-file tabs, the moon's hat, "purple counts as blue"
} as const;

export type ColorName = keyof typeof C;

// Confetti, falling money and debris draw only from these.
export const CONFETTI_COLORS = [C.cash, C.yolk, C.stamp, C.frost, C.plum] as const;

export const FONT = {
  display: "'Bricolage', 'Arial Black', sans-serif", // headlines, hook type. weight 200..800, fontStretch 75%..100%
  legal: "'Special Elite', 'Courier New', monospace", // case files, stamps' small print, polaroid captions, evidence tags
  mono: "'JetBrains Mono', 'Courier New', monospace", // receipts, the debt ticker, CCTV timestamps, numbers
} as const;

export const SHAPE = {
  stroke: 5, // ink outline width at 1080p (a touch heavier than the first film: chunkier, cartoonier)
  thin: 3, // small parts
  radius: 18, // the one big corner radius (appliances, cards)
  radiusSmall: 8, // tags, chips, magnets
  shadow: 10, // hard offset shadow, down-right, ink, no blur
} as const;

export const hardShadow = (d: number = SHAPE.shadow, color: string = C.ink) => `${d}px ${d}px 0 ${color}`;
export const outline = (w: number = SHAPE.stroke) => `${w}px solid ${C.ink}`;

export const W = 1920;
export const H = 1080;
