// THE BRIDGE (bars 59-67): the police line-up. A hard cut on every line.
//   br.01  four suspects step up to the height chart, one per word (microwave, snow globe, flashlight, tree)
//   br.02  the broccoli stares into the lens, uncomfortably close; push in
//   br.03  the next four (mailbox, rain cloud, flip-flop, chair)
//   br.04  a teddy bear being brushed by a mystery hand; sparkles; "GROOMED BY: ???"
//   br.05  the third four (pickle, helmet, bubble, goose); the build starts, the lights pulse
//   br.06  the lamp falls asleep in front of SNOOZE 101; the alarm clock stops; Zs
//   br.07  the room goes dark; the spotlight swings across the suspects and Steve and lands on the fridge (#5)
//   br.08  PAY UP x4 on the beat: the plaintiff's fist hits the table, stamps land, the fridge shrinks
// Steve stands at the end of every line-up holding a "??" placard (at the frame edge in the group shots).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SectionProps} from '../../lib/sectionRoot';
import {useGlobalFrame, useSection} from '../../lib/context';
import {Camera, Pose, pose, punch, shake, CutFlash} from '../../lib/camera';
import {DebtTicker, FiveBill, Hand, StampMark, StickyNote} from '../../lib/props';
import {Mood} from '../../lib/glyphs';
import {KineticLine, wordsOf} from '../../lib/type';
import {C, FONT, SHAPE} from '../../lib/theme';
import {Line, beatAt, frameOfBeat, line} from '../../data/timing';
import {humAt, lerpPose} from '../../data/contract';
import {beatPulse, clamp, ease, lerp, popIn, prog, wobble} from '../../lib/motion';
import {hash} from '../../lib/rng';
import {
  AlarmClock,
  FRIDGE_H,
  FRIDGE_X,
  FY,
  FridgeSuspect,
  HairBrush,
  LineupRoom,
  SLOTS,
  STEVE_X,
  Sparkle,
  Spotlight,
  SteveSuspect,
  Suspect,
  SuspectSpec,
} from './Room';

// ------------------------------------------------------------------ the suspects

const sp = (glyph: SuspectSpec['glyph'], name: string, num: string, bottom: number, face?: [number, number, number], extra: Partial<SuspectSpec> = {}): SuspectSpec => ({
  glyph,
  name,
  num,
  bottom,
  face,
  ...extra,
});
const GROUP_A = [
  sp('microwave', 'MICROWAVE', 'No. 1', 53, [26, 31, 8], {pose: 1}),
  sp('snowglobe', 'SNOW GLOBE', 'No. 2', 61, [32, 33, 8]),
  sp('flashlight', 'FLASHLIGHT', 'No. 3', 43, [22, 31, 7], {pose: 1, scale: 1.1}),
  sp('tree', 'TREE', 'No. 4', 63, [32, 24, 9]),
];
const GROUP_B = [
  sp('mailbox', 'MAILBOX', 'No. 1', 63, [41, 27, 7]),
  sp('raincloud', 'RAIN CLOUD', 'No. 2', 44, [33, 26, 8]),
  sp('flipflop', 'FLIP-FLOP', 'No. 3', 61, [30, 40, 7]),
  sp('chair', 'CHAIR', 'No. 4', 61, [21, 15, 6]),
];
const GROUP_C = [
  sp('pickle', 'PICKLE', 'No. 1', 60, [30, 31, 8], {pose: 0.5}),
  sp('helmet', 'HELMET', 'No. 2', 51, [32, 33, 8]),
  sp('bubble', 'BUBBLE', 'No. 3', 57, [32, 34, 9]),
  sp('goose', 'GOOSE', 'No. 4', 57, [30, 44, 7]),
];
const BROCCOLI = sp('broccoli', 'BROCCOLI', 'STARING', 61);
const TEDDY = sp('teddy', 'TEDDY BEAR', 'BRUSHED', 63);
const LAMP = sp('lamp', 'LAMP', 'SNOOZING', 61, [32, 19, 8]);

const IDLE: Mood[] = ['shifty', 'stare', 'guilty', 'smug'];
const MARKS = SLOTS.map((x, i) => ({x, label: String(i + 1)}));
const BASE: Pose = pose(1090, 630, 1.1, 0);

// Animated glyph poses (snow drifting, rain falling, bubble bobbing, goose honk).
const livePose = (s: SuspectSpec, frame: number, since: number) => {
  if (s.glyph === 'snowglobe') return (frame / 45) % 1;
  if (s.glyph === 'raincloud') return (frame / 14) % 1;
  if (s.glyph === 'bubble') return 0.5 + 0.5 * Math.sin(frame / 6);
  if (s.glyph === 'goose') return since < 10 ? 1 : 0;
  return s.pose ?? 0;
};

// Faint one-way-mirror glare: we watch from behind the glass.
const Glare: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg width={1920} height={1080}>
      <path d="M260 0 H420 L-20 1080 H-180Z" fill={C.frost} opacity={0.05} />
      <path d="M1500 0 H1560 L1120 1080 H1060Z" fill={C.frost} opacity={0.05} />
    </svg>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ group shots (br.01, br.03, br.05)

const GroupShot: React.FC<{
  frame: number;
  l: Line;
  specs: SuspectSpec[];
  wordIdx: number[];
  shotStart: number;
  sign: string;
  cam: Partial<Pose>;
  build?: boolean;
}> = ({frame, l, specs, wordIdx, shotStart, sign, cam, build = false}) => {
  const words = wordsOf(l);
  const ats = wordIdx.map((i) => words[i].at); // br.01's first word lands 3 frames before the section: already mid-pop on the cut
  const k = ats.filter((a) => frame >= a).length - 1;
  const pz = k >= 0 ? punch(frame, ats[k], build ? 0.06 : 0.04, 7) : 1;
  const sh = build ? shake(frame, 31, 3) : {};
  const cp: Pose = {x: BASE.x + (cam.x ?? 0) + (sh.x ?? 0), y: BASE.y + (cam.y ?? 0) + (sh.y ?? 0), scale: BASE.scale * (cam.scale ?? 1) * pz, rot: (cam.rot ?? 0) + (sh.rot ?? 0)};
  const flick = build ? 0.75 + 0.25 * beatPulse(frame, 0.4) : 1;
  const lights = SLOTS.map((x, i) => ({x, on: frame >= ats[i] ? flick : 0}));
  return (
    <AbsoluteFill>
      <Camera pose={cp} background={C.night}>
        <LineupRoom lights={lights} sign={sign} marks={MARKS}>
          {specs.map((s, i) => {
            const since = frame - ats[i];
            if (since < 0) return null;
            const e = popIn(frame, ats[i], 7);
            const drop = -70 * (1 - ease.outCubic(clamp(since / 6)));
            return (
              <Suspect
                key={s.glyph}
                spec={s}
                x={SLOTS[i]}
                enter={e}
                drop={drop}
                mood={since < 9 ? 'shocked' : IDLE[i]}
                look={since < 9 ? 0 : wobble(frame, 40 + i, 0.8)}
                pose={livePose(s, frame, since)}
                shake={wobble(frame, 60 + i, 2)}
              />
            );
          })}
          <SteveSuspect x={STEVE_X} look={-0.8} />
        </LineupRoom>
      </Camera>
      <Glare />
      <CutFlash frame={frame} at={shotStart} color={C.yolk} />
      <KineticLine line={l} frame={frame} x={960} y={1012} size={48} card="paper" rot={-1} />
      <DebtTicker frame={frame} x={1880} y={196} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ br.02 the broccoli

const BroccoliShot: React.FC<{frame: number; l: Line; shotStart: number; shotEnd: number}> = ({frame, l, shotStart, shotEnd}) => {
  const w = wordsOf(l);
  const t = ease.inOutSine(prog(frame, shotStart, shotEnd));
  const z = lerp(2.2, 2.9, t) * punch(frame, w[2].at, 0.08, 8) * punch(frame, w[5].at, 0.12, 8);
  const cp: Pose = {x: 960 + wobble(frame, 5, 3), y: lerp(600, 585, t), scale: z, rot: wobble(frame, 9, 0.6)};
  return (
    <AbsoluteFill>
      <Camera pose={cp} background={C.night}>
        <LineupRoom lights={[{x: 960, on: 1}]}>
          <Suspect spec={BROCCOLI} x={960} pose={1 / 3} headScale={1 + 0.1 * t} />
        </LineupRoom>
      </Camera>
      <Glare />
      <KineticLine line={l} frame={frame} x={60} y={70} size={46} card="paper" align="left" rot={-1} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ br.04 the teddy bear and the mystery brush

const TeddyShot: React.FC<{frame: number; l: Line; shotStart: number; shotEnd: number}> = ({frame, l, shotStart, shotEnd}) => {
  const w = wordsOf(l);
  const stop = w[5].at; // "bear?": the brush freezes
  const tb = Math.min(frame, stop);
  const stroke = Math.sin(beatAt(tb) * Math.PI * 2);
  const t = prog(frame, shotStart, shotEnd);
  const z = lerp(1.6, 1.74, t) * punch(frame, w[2].at, 0.05, 8) * punch(frame, stop, 0.09, 8);
  const cp: Pose = {x: 1030, y: 590, scale: z, rot: 0};
  const handSize = 230;
  const wx = 1350 + stroke * 14;
  const wy = 610 + stroke * 56;
  const q = popIn(frame, stop, 8);
  // sparkles flick around the bear on every half beat
  const hb = beatAt(frame) * 2;
  const hk = Math.floor(hb);
  const sparkles = Array.from({length: 9}, (_, i) => {
    const a = hash(71, i) * Math.PI * 2;
    const r = 150 + hash(72, i) * 110;
    const on = (hk + i) % 3 === 0 ? 1 - (hb - hk) : 0;
    return {x: 960 + Math.cos(a) * r * 1.25, y: 560 + Math.sin(a) * r * 0.95, r: on * (16 + hash(73, i) * 14), c: i % 2 ? C.yolk : C.paper};
  });
  return (
    <AbsoluteFill>
      <Camera pose={cp} background={C.night}>
        <LineupRoom lights={[{x: 960, on: 1}]}>
          <Suspect spec={TEDDY} x={960} pose={1} shake={stroke * 2} />
          {sparkles.map((s, i) => (
            <Sparkle key={i} x={s.x} y={s.y} r={s.r} color={s.c} />
          ))}
          <StickyNote x={640} y={700} text="GROOMED BY: ???" size={190} rot={-7} />
          <Hand x={wx} y={wy} size={handSize} rot={-62} kind="hold" sleeve={C.ink}>
            <HairBrush len={170} />
          </Hand>
          {q > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 1400,
                top: 380,
                transform: `translate(-50%, -50%) scale(${q}) rotate(10deg)`,
                fontFamily: FONT.display,
                fontWeight: 800,
                fontSize: 170,
                lineHeight: 1,
                color: C.stamp,
                WebkitTextStroke: `6px ${C.ink}`,
                paintOrder: 'stroke fill',
                zIndex: 70,
              }}
            >
              ?
            </div>
          )}
        </LineupRoom>
      </Camera>
      <Glare />
      <KineticLine line={l} frame={frame} x={60} y={70} size={46} card="paper" align="left" rot={-1} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ br.06 the lamp learns to snooze

const LampShot: React.FC<{frame: number; l: Line; shotStart: number; shotEnd: number}> = ({frame, l, shotStart, shotEnd}) => {
  const w = wordsOf(l);
  const sleepyAt = w[4].at; // "lamp"
  const offAt = w[6].at; // "snooze?"
  const off = frame >= offAt;
  const t = prog(frame, shotStart, shotEnd);
  const z = lerp(1.55, 1.66, t) * punch(frame, sleepyAt, 0.05, 8) * punch(frame, offAt, 0.08, 8);
  const cp: Pose = {x: 980, y: 600, scale: z, rot: 0};
  const dark = clamp((frame - offAt) / 4) * 0.5;
  const zs = off
    ? [0, 1, 2].map((i) => {
        const ph = ((frame - offAt) / 26 + i / 3) % 1;
        return {x: 1080 + ph * 140 + i * 10, y: 470 - ph * 240, s: 46 + i * 18, o: 1 - ph * 0.7};
      })
    : [];
  return (
    <AbsoluteFill>
      <Camera pose={cp} background={C.night}>
        <LineupRoom lights={[{x: 960, on: off ? 0 : 1}]}>
          {/* the lesson */}
          <div
            style={{
              position: 'absolute',
              left: 470,
              top: 330,
              width: 290,
              height: 190,
              background: C.ink,
              border: `10px solid ${C.paper2}`,
              outline: `${SHAPE.thin}px solid ${C.ink}`,
              boxSizing: 'border-box',
              color: C.paper,
              fontFamily: FONT.legal,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              transform: 'rotate(-3deg)',
            }}
          >
            <div style={{fontSize: 40}}>SNOOZE 101</div>
            <div style={{fontSize: 22, color: C.paper2}}>1. ring  2. ignore</div>
            <div style={{fontSize: 30, color: C.yolk}}>z z z</div>
          </div>
          <Suspect spec={LAMP} x={960} pose={off ? 1 : 0} mood={frame >= sleepyAt ? 'sleepy' : 'stare'} sleep={off} shake={off ? -6 : frame >= sleepyAt ? wobble(frame, 3, 3) - 3 : 0} />
          {/* the alarm clock on a stool */}
          <div style={{position: 'absolute', left: 1230, top: FY - 230, width: 150, height: 230, background: C.ink2, border: `${SHAPE.stroke}px solid ${C.ink}`, borderBottom: 'none', boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', left: 1245, top: FY - 350}}>
            <AlarmClock size={120} ring={off ? 0 : 1} t={frame} />
          </div>
          <div style={{position: 'absolute', left: 1305, top: FY - 200, transform: 'translateX(-50%)', fontFamily: FONT.legal, fontSize: 26, color: C.paper, whiteSpace: 'nowrap'}}>
            {off ? 'SNOOZED' : 'RING RING'}
          </div>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: C.ink, opacity: dark, zIndex: 30}} />
          {zs.map((zz, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: zz.x,
                top: zz.y,
                fontFamily: FONT.display,
                fontWeight: 800,
                fontSize: zz.s,
                color: C.paper,
                opacity: zz.o,
                WebkitTextStroke: `3px ${C.ink}`,
                paintOrder: 'stroke fill',
                zIndex: 50,
              }}
            >
              Z
            </div>
          ))}
        </LineupRoom>
      </Camera>
      <Glare />
      <KineticLine line={l} frame={frame} x={1860} y={70} size={44} card="paper" align="right" rot={1} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ br.07 the spotlight finds the fridge

const SpotShot: React.FC<{frame: number; l: Line; shotStart: number}> = ({frame, l, shotStart}) => {
  const w = wordsOf(l);
  const litAt = w[9].at; // "refrigerator"
  const keys = [
    {from: shotStart, at: shotStart, x: SLOTS[0]},
    {from: w[2].at - 5, at: w[2].at, x: SLOTS[1]},
    {from: w[3].at - 4, at: w[3].at, x: SLOTS[2]},
    {from: w[5].at - 5, at: w[5].at, x: SLOTS[3]},
    {from: w[6].at - 5, at: w[6].at, x: STEVE_X},
    {from: w[7].at, at: litAt, x: FRIDGE_X},
  ];
  let sx = keys[0].x;
  for (let i = 1; i < keys.length; i++) {
    const kf = keys[i];
    if (frame < kf.from) break;
    const e = i === keys.length - 1 ? ease.inQuad : ease.inOutCubic;
    sx = lerp(keys[i - 1].x, kf.x, e(prog(frame, kf.from, kf.at)));
  }
  const tf = clamp((sx - STEVE_X) / (FRIDGE_X - STEVE_X));
  const targets = [...SLOTS, STEVE_X, FRIDGE_X];
  const lit = targets.findIndex((x) => Math.abs(x - sx) < 40);
  const wide: Pose = {x: clamp(sx + 150, 1130, FRIDGE_X - 330), y: 520, scale: 0.95, rot: 0};
  const close: Pose = {x: FRIDGE_X - 80, y: 590, scale: 1.25, rot: 0};
  const pt = ease.outCubic(prog(frame, litAt, litAt + 14));
  const cp0 = lerpPose(wide, close, pt);
  const cp: Pose = {...cp0, scale: cp0.scale * punch(frame, litAt, 0.08, 8)};
  const since = frame - litAt;
  const fridgeMood: Mood = since >= 0 ? (since < 7 ? 'shocked' : 'shifty') : frame >= w[7].at ? 'shifty' : 'smug';
  const sweat = clamp((frame - w[7].at) / 30);
  return (
    <AbsoluteFill>
      <Camera pose={cp} background={C.night}>
        <LineupRoom marks={MARKS} lights={[...SLOTS, STEVE_X, FRIDGE_X].map((x) => ({x, on: 0}))}>
          {GROUP_C.map((s, i) => (
            <Suspect
              key={s.glyph}
              spec={s}
              x={SLOTS[i]}
              mood={lit === i ? 'shifty' : IDLE[i]}
              shake={lit === i ? Math.sin(frame * 0.95) * 10 : wobble(frame, 80 + i, 1.5)}
              pose={livePose(s, frame, 99)}
            />
          ))}
          <SteveSuspect x={STEVE_X} look={lit === 4 ? 0 : -0.8} />
          <FridgeSuspect
            x={FRIDGE_X}
            frame={frame}
            height={FRIDGE_H}
            mood={fridgeMood}
            look={since >= 7 ? Math.sin(frame / 3) : frame >= w[7].at && since < 0 ? -0.8 : 0}
            hum={humAt(frame) + 0.15 * beatPulse(frame, 0.4)}
            sweat={sweat}
            lean={since >= 7 ? wobble(frame, 13, 2.5) : 0}
          />
          <Spotlight x={sx} cy={lerp(FY - 280, FY - 360, tf)} rx={lerp(230, 290, tf)} ry={lerp(340, 440, tf)} dark={0.55} />
        </LineupRoom>
      </Camera>
      <Glare />
      <CutFlash frame={frame} at={litAt} color={C.yolk} />
      <KineticLine line={l} frame={frame} x={960} y={1012} size={46} card="paper" rot={-1} />
      <DebtTicker frame={frame} x={1880} y={196} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ br.08 PAY UP x4

const STAMPS = [
  {x: 420, y: 330, rot: -14, size: 110},
  {x: 1560, y: 380, rot: 10, size: 110},
  {x: 1540, y: 660, rot: -7, size: 110},
  {x: 920, y: 200, rot: -4, size: 150},
];
const SHRINK = [1, 0.93, 0.86, 0.8, 0.74];

const PayUpShot: React.FC<{frame: number; l: Line; hits: number[]}> = ({frame, l, hits}) => {
  const n = Math.max(1, hits.filter((h) => frame >= h).length);
  const last = hits[n - 1];
  const since = frame - last;
  const decay = Math.exp(-since / 5);
  const sh = shake(frame, 77, 14 * decay);
  const cp: Pose = {x: 1080 + (sh.x ?? 0), y: 520 + (sh.y ?? 0), scale: 1.05 * punch(frame, last, 0.07, 6), rot: sh.rot ?? 0};
  const shrink = lerp(SHRINK[n - 1], SHRINK[n], ease.outBack(clamp(since / 5)));
  const u = beatAt(frame) - beatAt(hits[0]);
  const ph = u - Math.floor(u);
  const lift = n >= hits.length ? 0 : ph < 0.6 ? ease.outCubic(ph / 0.6) : 1 - ease.inCubic((ph - 0.6) / 0.4);
  const hop = Math.max(0, Math.sin(clamp(since / 9) * Math.PI));
  return (
    <AbsoluteFill>
      <Camera pose={cp} background={C.night}>
        <LineupRoom lights={[{x: 1180, on: 1}]}>
          <FridgeSuspect
            x={1180}
            frame={frame}
            height={900}
            mood={since < 5 ? 'shocked' : 'guilty'}
            hum={humAt(frame) + 0.35 * decay}
            sweat={1}
            squash={0.7 * decay}
            shrink={shrink}
            look={since < 5 ? 0 : Math.sin(frame / 3)}
          />
          {/* the interrogation table */}
          <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 45}}>
            <path d="M-300 850 H2500 L2700 1300 H-500Z" fill={C.ink2} stroke={C.ink} strokeWidth={8} />
            <path d="M-300 862 H2500" stroke={C.paper2} strokeWidth={4} opacity={0.4} />
          </svg>
          <div style={{position: 'absolute', left: 0, top: 0, zIndex: 46}}>
            <FiveBill x={1430} y={950 - hop * 80} width={250} rot={8 + hop * 24 * (n % 2 ? 1 : -1)} />
            <FiveBill x={820} y={990 - hop * 60} width={220} rot={-12 - hop * 30 * (n % 2 ? 1 : -1)} />
          </div>
        </LineupRoom>
      </Camera>
      {/* the plaintiff's fist on the table */}
      <Hand x={520} y={1150 - lift * 220} size={340} rot={-8} kind="fist" />
      {since < 5 && (
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, zIndex: 65}}>
          <g stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={1 - since / 5}>
            {[-160, -120, -60, -20, 200, 240].map((a, i) => {
              const r = (a * Math.PI) / 180;
              return <path key={i} d={`M${520 + Math.cos(r) * 230} ${930 + Math.sin(r) * 110} l${Math.cos(r) * 70} ${Math.sin(r) * 40}`} />;
            })}
          </g>
        </svg>
      )}
      {hits.map((h, i) => (
        <StampMark key={i} x={STAMPS[i].x} y={STAMPS[i].y} text="PAY UP" size={STAMPS[i].size} rot={STAMPS[i].rot} slam={clamp((frame - h) / 4)} />
      ))}
      <KineticLine line={l} frame={frame} x={60} y={70} size={46} card="paper" align="left" rot={-1} />
      <DebtTicker frame={frame} x={1880} y={196} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ the section

const Section: React.FC<SectionProps> = () => {
  const frame = useGlobalFrame();
  const s = useSection();
  const L = (id: string) => line(id);
  const c2 = L('br.02').startFrame;
  const c3 = L('br.03').startFrame;
  const c4 = L('br.04').startFrame;
  const c5 = L('br.05').startFrame;
  const c6 = L('br.06').startFrame;
  const c7 = L('br.07').startFrame;
  // "Pay up" x4 lands on four consecutive beats; the first is the beat nearest the line's start (a downbeat).
  const b0 = Math.round(beatAt(L('br.08').startFrame));
  const hits = [0, 1, 2, 3].map((k) => frameOfBeat(b0 + k));
  const c8 = Math.max(L('br.07').endFrame, hits[0]);
  if (frame < c2) return <GroupShot frame={frame} l={L('br.01')} specs={GROUP_A} wordIdx={[0, 1, 3, 4]} shotStart={s.startFrame} sign="KITCHEN P.D. · LINE-UP 1" cam={{}} />;
  if (frame < c3) return <BroccoliShot frame={frame} l={L('br.02')} shotStart={c2} shotEnd={c3} />;
  if (frame < c4) return <GroupShot frame={frame} l={L('br.03')} specs={GROUP_B} wordIdx={[0, 1, 3, 4]} shotStart={c3} sign="KITCHEN P.D. · LINE-UP 2" cam={{y: 10, rot: -1.2}} />;
  if (frame < c5) return <TeddyShot frame={frame} l={L('br.04')} shotStart={c4} shotEnd={c5} />;
  if (frame < c6) return <GroupShot frame={frame} l={L('br.05')} specs={GROUP_C} wordIdx={[0, 1, 2, 3]} shotStart={c5} sign="KITCHEN P.D. · LINE-UP 3" cam={{y: -10, rot: 1.2}} build />;
  if (frame < c7) return <LampShot frame={frame} l={L('br.06')} shotStart={c6} shotEnd={c7} />;
  if (frame < c8) return <SpotShot frame={frame} l={L('br.07')} shotStart={c7} />;
  return <PayUpShot frame={frame} l={L('br.08')} hits={hits} />;
};
export default Section;

