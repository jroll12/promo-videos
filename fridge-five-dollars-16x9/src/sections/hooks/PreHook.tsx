// PRE-HOOK 1 (bars 18-20): the breakdown. Pull back to the whole conspiracy corkboard (nothing unusual here), then
// one polaroid in the corner, unconnected to anything: Steve. It gets circled in red marker as the camera pushes in.
// "Who's Steve?": tight on Steve, question marks pop, Steve stares back, and the camera holds dead still for a beat.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useGlobalFrame, useSection} from '../../lib/context';
import {Camera, pose} from '../../lib/camera';
import {Polaroid, Steve, Fridge, StickyNote} from '../../lib/props';
import {Glyph, GlyphName} from '../../lib/glyphs';
import {KineticLine, wordsOf} from '../../lib/type';
import {C, FONT, SHAPE, outline} from '../../lib/theme';
import {line} from '../../data/timing';
import {humAt, lerpPose, Pose} from '../../data/contract';
import {ease, float, popIn, prog} from '../../lib/motion';
import {hash} from '../../lib/rng';
import {MarkerCircle} from './parts';

// ------------------------------------------------------------------ the board (world px)

const BOARD = {x: 40, y: 36, w: 1840, h: 1008};
const PW = 150; // small polaroid width
const PH_HALF = (PW * 0.06 + PW * 0.82 + PW * 0.2) / 2; // half the polaroid's height
const SUSPECT = {x: 960, y: 520, w: 236};
export const STEVE_PIC = {x: 1640, y: 868, w: 172};

const THUMBS: [GlyphName, string][] = [
  ['toaster', 'SKATER'], ['skateboard', 'BOUGHT IT'], ['mailbox', 'SWIMS'], ['socks', 'APPLAUSE'], ['couch', '7 FEET'],
  ['receipt', 'PROOF'], ['shoelace', 'PROMOTED'], ['ketchup', 'DRIVES'], ['van', 'THE VAN'], ['vacuum', '#1 FAN'],
  ['bill', 'THE $5'], ['foamfinger', 'FAN CLUB'], ['calendar', 'TUESDAY'], ['magnet', 'MAGNETS'], ['coin', 'CHANGE?'],
  ['toaster', 'NIGHT 2'], ['mailbox', 'WET'], ['socks', 'CLAPPING'], ['stamp', 'UNPAID'], ['couch', 'TALLER'],
  ['ketchup', 'LICENSE?'], ['van', 'PARKED'], ['receipt', 'MILK'], ['vacuum', 'FAN MAIL'], ['skateboard', 'KICKFLIP'],
  ['shoelace', 'MANAGER'],
];

type Slot = {x: number; y: number; rot: number; thumb: [GlyphName, string]};
const SLOTS: Slot[] = (() => {
  const out: Slot[] = [];
  let k = 0;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 8; c++) {
      const x = 190 + c * 220 + (hash(11, r * 8 + c) - 0.5) * 40;
      const y = 175 + r * 232 + (hash(12, r * 8 + c) - 0.5) * 30;
      const centre = (c === 3 || c === 4) && r <= 2; // the suspect and the sticky note
      const steveCorner = r === 3 && c >= 6; // Steve sits alone in the corner
      if (centre || steveCorner) continue;
      out.push({x, y, rot: (hash(13, r * 8 + c) - 0.5) * 12, thumb: THUMBS[k++ % THUMBS.length]});
    }
  return out;
})();
const pinOf = (x: number, y: number, h = PH_HALF) => ({x, y: y - h + 2});
const SUSPECT_PIN = pinOf(SUSPECT.x, SUSPECT.y, (SUSPECT.w * 1.08) / 2);

// Red yarn: about half the photos go to the suspect, the rest to a neighbour. Nothing goes to Steve.
const YARN = SLOTS.map((s, i) => {
  const a = pinOf(s.x, s.y);
  const toSuspect = hash(21, i) < 0.55;
  const b = toSuspect ? SUSPECT_PIN : pinOf(SLOTS[(i + 1 + Math.floor(hash(22, i) * 3)) % SLOTS.length].x, SLOTS[(i + 1 + Math.floor(hash(22, i) * 3)) % SLOTS.length].y);
  const sag = 18 + hash(23, i) * 30;
  return `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + sag} ${b.x} ${b.y}`;
});

const SPECKS = Array.from({length: 150}, (_, i) => ({x: BOARD.x + hash(31, i) * BOARD.w, y: BOARD.y + hash(32, i) * BOARD.h, r: 1.5 + hash(33, i) * 2.5}));

const Board: React.FC<{frame: number; steveLook: number; circle: number; who: number; qs: number[]}> = ({frame, steveLook, circle, who, qs}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: C.night, overflow: 'hidden'}}>
    {/* cork(ish) board in its frame */}
    <div style={{position: 'absolute', left: BOARD.x - 22, top: BOARD.y - 22, width: BOARD.w + 44, height: BOARD.h + 44, background: C.ink2, border: outline(), borderRadius: SHAPE.radius, boxSizing: 'border-box'}} />
    <div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, background: C.paper2, border: outline(SHAPE.thin), boxSizing: 'border-box'}} />
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      {SPECKS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={C.ink2} />
      ))}
    </svg>
    {/* evidence */}
    {SLOTS.map((s, i) => (
      <Polaroid key={i} x={s.x} y={s.y} w={PW} rot={s.rot} caption={s.thumb[1]} bg={i % 3 === 0 ? 'frost' : i % 3 === 1 ? 'night' : 'paper2'}>
        <div style={{position: 'absolute', left: PW / 2 - 42, top: PW * 0.41 - 42}}>
          <Glyph name={s.thumb[0]} size={84} pose={(frame / 40 + i * 0.13) % 1} />
        </div>
      </Polaroid>
    ))}
    <Polaroid x={SUSPECT.x} y={SUSPECT.y} w={SUSPECT.w} rot={-2} caption="THE SUSPECT" tag="EXHIBIT A">
      <Fridge x={SUSPECT.w / 2} y={SUSPECT.w * 0.82 - 6} height={SUSPECT.w * 0.72} frame={frame} hum={humAt(frame)} mood="smug" />
    </Polaroid>
    <StickyNote x={960} y={168} text="NOTHING UNUSUAL HERE" size={210} rot={3} />
    {/* yarn over the photos, pinned */}
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      {YARN.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={C.stamp} strokeWidth={3.5} strokeLinecap="round" />
      ))}
    </svg>
    {/* Steve, alone in the corner, attached to nothing */}
    <Polaroid x={STEVE_PIC.x} y={STEVE_PIC.y} w={STEVE_PIC.w} rot={5} caption="EXHIBIT ?" bg="frost">
      <Steve x={STEVE_PIC.w / 2} y={STEVE_PIC.w * 0.82 - 4} size={STEVE_PIC.w * 0.74} mood="stare" look={steveLook} />
    </Polaroid>
    <MarkerCircle cx={STEVE_PIC.x + 4} cy={STEVE_PIC.y} rx={132} ry={124} p={circle} />
    {/* "WHO?" in red marker, and question marks around him */}
    {who > 0 && (
      <div style={{position: 'absolute', left: 1436, top: 800, transform: `translate(-50%, -50%) rotate(-12deg) scale(${who})`, fontFamily: FONT.display, fontWeight: 800, fontStretch: '75%', fontSize: 58, color: C.stamp, lineHeight: 1, zIndex: 21}}>
        WHO?
      </div>
    )}
    {Q_MARKS.map((q, i) =>
      qs[i] > 0 ? (
        <div key={i} style={{position: 'absolute', left: q.x - q.s / 2, top: q.y - q.s / 2, transform: `rotate(${q.rot}deg) scale(${qs[i]})`, zIndex: 22}}>
          <Glyph name="question" size={q.s} />
        </div>
      ) : null,
    )}
  </div>
);

const Q_MARKS = [
  {x: 1790, y: 772, s: 70, rot: 14},
  {x: 1488, y: 948, s: 62, rot: -16},
  {x: 1800, y: 962, s: 58, rot: 8},
  {x: 1530, y: 746, s: 52, rot: -6},
  {x: 1405, y: 900, s: 48, rot: 18},
];

const PreHook: React.FC = () => {
  const frame = useGlobalFrame();
  const s = useSection();
  const l1 = line('p1.01');
  const l2 = line('p1.02');
  const l3 = line('p1.03');
  const w2 = wordsOf(l2); // Except the part with Steve.
  const w3 = wordsOf(l3); // Who's Steve?
  const partAt = w2[2].at;
  const steveAt = w2[4].at;

  const START: Pose = pose(SUSPECT.x, SUSPECT.y + 10, 2.1, -2);
  const WIDE: Pose = pose(960, 540, 1, 0);
  const MID: Pose = pose(STEVE_PIC.x - 120, STEVE_PIC.y - 60, 2.3, 1.5);
  const TIGHT: Pose = pose(STEVE_PIC.x - 40, STEVE_PIC.y + 10, 3.0, 0);

  let cam: Pose;
  if (frame < l3.startFrame) {
    const pull = ease.inOutCubic(prog(frame, s.startFrame, s.startFrame + 40));
    const push = ease.inOutCubic(prog(frame, partAt, l2.endFrame));
    const base = lerpPose(lerpPose(START, WIDE, pull), MID, push);
    const f = float(frame, 5, 6 * (1 - push));
    cam = {...base, x: base.x + f.x, y: base.y + f.y, rot: base.rot + f.rot * 0.1};
  } else {
    // hard cut tight; a slow creep while the question marks land, then dead still for the held beat
    const creep = ease.outCubic(prog(Math.min(frame, l3.endFrame), l3.startFrame, l3.endFrame));
    cam = {...TIGHT, scale: TIGHT.scale * (1 + 0.05 * creep)};
  }

  const circle = ease.inOutCubic(prog(frame, steveAt, steveAt + 12));
  const who = popIn(frame, w3[0].at, 7);
  const qAts = [w3[0].at, w3[0].at + 4, w3[1].at, w3[1].at + 4, l3.endFrame - 8];
  const qs = qAts.map((a) => popIn(frame, a, 7));
  // Steve looks at the question marks while asked, then turns to stare straight down the lens for the held beat.
  const steveLook = frame < l3.startFrame ? 0 : frame < l3.endFrame ? -0.9 : 0;

  return (
    <AbsoluteFill style={{background: C.night}}>
      <Camera pose={cam} background={C.night}>
        <Board frame={frame} steveLook={steveLook} circle={circle} who={who} qs={qs} />
      </Camera>
      <KineticLine line={l1} frame={frame} y={985} tail={10} />
      <KineticLine line={l2} frame={frame} y={985} tail={2} />
      <KineticLine line={l3} frame={frame} y={985} tail={14} card="paper" />
    </AbsoluteFill>
  );
};
export default PreHook;
