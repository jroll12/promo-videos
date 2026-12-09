// The continuity contract. READ-ONLY for section code.
//
// Everything that crosses a section boundary is a constant or a pure function of the GLOBAL frame: where the fridge
// stands, how loud it hums, what the debt ticker says, how much money is in the air. Sections read these values and
// never keep their own copies, which is what lets the sections be built in parallel.
import {SECTIONS, SectionId, barAt, line, section} from './timing';

// ---------------------------------------------------------------- the set (world px, 1920x1080)

export const FLOOR_Y = 930;
// The fridge's spot in the kitchen: x = centre, y = floor (its feet). Height when standing at home.
export const FRIDGE_HOME = {x: 1260, y: FLOOR_Y + 20, height: 820} as const;

// ---------------------------------------------------------------- camera

export type Pose = {x: number; y: number; scale: number; rot: number};
export const REST_POSE: Pose = {x: 960, y: 540, scale: 1, rot: 0};
export const lerpPose = (a: Pose, b: Pose, t: number): Pose => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * t),
  rot: a.rot + (b.rot - a.rot) * t,
});

// ---------------------------------------------------------------- the case: the debt ticker values

const sectionAtFrame = (frame: number) => SECTIONS.find((x) => frame >= x.startFrame && frame < x.endFrame) ?? SECTIONS[SECTIONS.length - 1];

// Days overdue: unknown until the fridge's excuse is revealed ("It said next Tuesday, that was six months ago",
// line h1.04): then 183, and one more day for every bar of music after that.
export const daysOverdueAt = (frame: number): number | null => {
  const l = line('h1.04');
  if (frame < l.startFrame) return null;
  return 183 + Math.max(0, Math.floor(barAt(frame) - barAt(l.startFrame)));
};

// Balance: $5.00, until "Interest grows every day" (h3.02); then one cent per beat until the end of the final hook,
// where the judgment freezes it.
export const balanceAt = (frame: number): number => {
  const l = line('h3.02');
  if (frame < l.startFrame) return 5;
  const end = section('hook3').endFrame;
  const f = Math.min(frame, end);
  const beats = Math.floor((barAt(f) - barAt(l.startFrame)) * 4);
  return 5 + beats * 0.01;
};

// Receipts the plaintiff is keeping: one per hook line sung so far; on "I'm keeping receipts" (h2.06) the printer
// runs away and it reads 99+.
export const receiptsAt = (frame: number): number => {
  if (frame >= line('h2.06').startFrame) return 99;
  const ids = ['h1.01', 'h1.02', 'h1.03', 'h1.04', 'h1.05', 'h1.06', 'h1.07', 'h2.01', 'h2.02', 'h2.03', 'h2.04', 'h2.05'];
  return ids.filter((id) => frame >= line(id).startFrame).length;
};

// The ticker is on screen from the first hook to the end of the film (sections may hide it in close-ups).
export const tickerVisibleFrom = () => section('hook1').startFrame;

// ---------------------------------------------------------------- the fridge's hum (0..1)

// Baseline hum by section. Hook 2 climbs to 1.0 from "Every time I ask, it starts humming louder" (h2.04).
// Sections may add beat accents on top but must not go below the baseline while the fridge is on screen.
export const HUM: Record<SectionId, [number, number]> = {
  intro: [0.15, 0.2],
  verse1: [0.1, 0.1],
  prehook1: [0.05, 0.05],
  hook1: [0.35, 0.4],
  verse2: [0.1, 0.1],
  prehook2: [0.2, 0.2],
  hook2: [0.45, 0.5],
  bridge: [0.3, 0.3],
  hook3: [0.6, 0.6],
  outro: [0.4, 0],
};
export const humAt = (frame: number): number => {
  const s = sectionAtFrame(frame);
  if (s.id === 'hook2') {
    const l = line('h2.04');
    if (frame >= l.startFrame) return Math.min(1, 0.5 + 0.5 * ((frame - l.startFrame) / (l.endFrame - l.startFrame)));
  }
  const [a, b] = HUM[s.id];
  const p = Math.max(0, Math.min(1, (frame - s.startFrame) / (s.endFrame - s.startFrame)));
  return a + (b - a) * p;
};

// ---------------------------------------------------------------- money in the air (ConfettiField level 0..1)

export const MONEY: Record<SectionId, [number, number]> = {
  intro: [0, 0],
  verse1: [0, 0],
  prehook1: [0, 0],
  hook1: [0.15, 0.3],
  verse2: [0, 0],
  prehook2: [0, 0],
  hook2: [0.3, 0.55],
  bridge: [0, 0],
  hook3: [0.6, 1.0],
  outro: [0.4, 0],
};
export const moneyLevelAt = (frame: number): number => {
  const s = sectionAtFrame(frame);
  const [a, b] = MONEY[s.id];
  const p = Math.max(0, Math.min(1, (frame - s.startFrame) / (s.endFrame - s.startFrame)));
  return a + (b - a) * p;
};

// ---------------------------------------------------------------- Steve

// Steve (the egg) must appear at least once in every section, somewhere, even tiny in the background, from verse 1
// on. Until "Except the part with Steve" (p1.02) he is never pointed out; after "Who's Steve?" he is a running gag.
// In the final hook he is the judge. Nobody ever explains him.
export const STEVE_EVERY_SECTION = true;

// ---------------------------------------------------------------- literalisation

// This song is a list of absurd images and the brief is "go all out": every verse and bridge line gets a literal
// visual (a stranger could name the object and the action from a still). Hook lines get their key images.
export const LITERAL_TARGET = {verseAndBridge: 1.0, hooks: 0.6} as const;
