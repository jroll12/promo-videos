// OPENING: intro (the night kitchen, the case-file title) and verse 1 (the corkboard).
//   intro   slow push-in on the fridge at home, humming, IOU on the door; CaseFile title; the fridge glances at us.
//   verse1  v1.01 the fridge's own polaroid (EXHIBIT A) -> v1.02 cut to the real fridge, guilty side-eye ->
//           v1.03..v1.11 one polaroid per line on a cork board, red yarn between them, whips on line starts,
//           punch-ins on the key word, two pull-backs to show the board growing. Ends on the vacuum polaroid.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SectionProps} from '../../lib/sectionRoot';
import {useGlobalFrame} from '../../lib/context';
import {Camera, CutFlash, WhipLines, punch, shake, whip, toScreen} from '../../lib/camera';
import {CaseFile, Fridge, Hand, Kitchen, Polaroid, StampMark, StickyNote} from '../../lib/props';
import {FRIDGE_HOME, Pose, REST_POSE, humAt, lerpPose} from '../../data/contract';
import {beatAt, frameOfBar, frameOfBeat, line, section} from '../../data/timing';
import {beatPulse, clamp, ease, lerp, popIn, prog} from '../../lib/motion';
import {wordsOf} from '../../lib/type';
import {C, ColorName} from '../../lib/theme';
import {hash} from '../../lib/rng';
import {
  PW,
  SceneCeiling,
  SceneCouch,
  SceneFridge,
  SceneHallway,
  SceneKetchup,
  SceneMailbox,
  SceneProps,
  SceneShoelace,
  SceneSocks,
  SceneToaster,
  SceneVacuum,
} from './scenes';

// ------------------------------------------------------------------ timing

// frame of a word in a line (first match, punctuation ignored)
const word = (id: string, w: string) => {
  const hit = wordsOf(line(id)).find((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === w);
  if (!hit) throw new Error(`no word ${w} in ${id}`);
  return hit.at;
};

const V1 = section('verse1');
// v1.02 is the real fridge in the kitchen: cut there one beat before the line's downbeat, back to the board on v1.03.
const KITCHEN_CUT = frameOfBeat(Math.floor(beatAt(line('v1.02').startFrame)) - 1);
const BOARD_BACK = line('v1.03').startFrame;

// ------------------------------------------------------------------ the board (world px)

type Pol = {
  key: string;
  lineId: string;
  x: number;
  y: number;
  rot: number;
  appear: number;
  caption: string;
  tag: string;
  bg: ColorName;
  Scene: React.FC<SceneProps>;
  hit: number;
  hit2?: number;
};

const ROW1 = 430;
const ROW2 = 1110;
const ROW3 = 1790;
const mk = (p: Omit<Pol, 'rot'>, i: number): Pol => ({...p, rot: (hash(41, i) - 0.5) * 8});

const RAW: Omit<Pol, 'rot'>[] = [
  {key: 'A', lineId: 'v1.01', x: 480, y: ROW1, appear: V1.startFrame - 10, caption: 'THE REFRIGERATOR. OWES ME $5.', tag: 'EXHIBIT A', bg: 'night', Scene: SceneFridge, hit: word('v1.01', 'dollars')},
  {key: 'B', lineId: 'v1.03', x: 1180, y: ROW1, appear: line('v1.03').startFrame - 2, caption: 'THE TOASTER BOUGHT A SKATEBOARD', tag: 'EXHIBIT B', bg: 'night', Scene: SceneToaster, hit: word('v1.03', 'skateboard')},
  {key: 'C', lineId: 'v1.04', x: 1880, y: ROW1, appear: line('v1.04').startFrame - 3, caption: 'THE MAILBOX LEARNED TO SWIM', tag: 'EXHIBIT C', bg: 'night', Scene: SceneMailbox, hit: word('v1.04', 'swim')},
  {key: 'D', lineId: 'v1.05', x: 2580, y: ROW1, appear: line('v1.05').startFrame - 3, caption: 'MY SOCKS, APPLAUDING. FOR HIM?', tag: 'EXHIBIT D', bg: 'night', Scene: SceneSocks, hit: word('v1.05', 'him')},
  {key: 'E', lineId: 'v1.06', x: 2560, y: ROW2, appear: line('v1.06').startFrame - 2, caption: 'THE CEILING LOST ITS EYEBROWS', tag: 'EXHIBIT E', bg: 'night', Scene: SceneCeiling, hit: word('v1.06', 'eyebrows')},
  {key: 'F', lineId: 'v1.07', x: 1860, y: ROW2, appear: line('v1.07').startFrame - 3, caption: 'THE COUCH GREW SEVEN FEET', tag: 'EXHIBIT F', bg: 'night', Scene: SceneCouch, hit: word('v1.07', 'grew'), hit2: word('v1.07', 'seven')},
  {key: 'G', lineId: 'v1.08', x: 1160, y: ROW2, appear: line('v1.08').startFrame - 3, caption: 'HALLWAY WHISTLES THROUGH ITS TEETH', tag: 'EXHIBIT G', bg: 'night', Scene: SceneHallway, hit: word('v1.08', 'hallway'), hit2: word('v1.08', 'whistle')},
  {key: 'H', lineId: 'v1.09', x: 460, y: ROW2, appear: line('v1.09').startFrame, caption: 'MY SHOELACES GOT PROMOTED', tag: 'EXHIBIT H', bg: 'paper2', Scene: SceneShoelace, hit: word('v1.09', 'promoted')},
  {key: 'I', lineId: 'v1.10', x: 820, y: ROW3, appear: line('v1.10').startFrame - 3, caption: 'THE KETCHUP DRIVES A VAN', tag: 'EXHIBIT I', bg: 'night', Scene: SceneKetchup, hit: word('v1.10', 'drives')},
  {key: 'J', lineId: 'v1.11', x: 1540, y: ROW3, appear: line('v1.11').startFrame - 3, caption: 'THE VACUUM. MY BIGGEST FAN.', tag: 'EXHIBIT J', bg: 'night', Scene: SceneVacuum, hit: word('v1.11', 'biggest'), hit2: word('v1.11', 'fan')},
];
export const POLS: Pol[] = RAW.map(mk);
const P = (k: string) => POLS.find((p) => p.key === k)!;

const BOARD = {x0: 40, y0: 60, x1: 3040, y1: 2200};

// photo-local point (origin = photo top-left) -> world, under the polaroid's rotation. The library Polaroid's frame
// is wider on the right (content-box width plus padding), so the photo sits PAD left of the frame's centre.
const PAD = 0.06 * PW;
const photoPt = (p: Pol, lx: number, ly: number) => {
  const dx = lx - PW / 2 - PAD;
  const dy = ly - 0.48 * PW;
  const r = (p.rot * Math.PI) / 180;
  return {x: p.x + dx * Math.cos(r) - dy * Math.sin(r), y: p.y + dx * Math.sin(r) + dy * Math.cos(r)};
};
const pinPt = (p: Pol) => photoPt(p, PW / 2 + PAD, -0.06 * PW);
// camera framing a polaroid: whole polaroid centred, or a point of the photo, upright on screen
const full = (k: string, scale: number): Pose => {
  const p = P(k);
  return {x: p.x, y: p.y, scale, rot: -p.rot};
};
const focus = (k: string, lx: number, ly: number, scale: number): Pose => {
  const p = P(k);
  const w = photoPt(p, lx, ly);
  return {x: w.x, y: w.y, scale, rot: -p.rot};
};

// ------------------------------------------------------------------ the camera's shot list

type Key = {at: number; pose: Pose; mode: 'cut' | 'whip' | 'ease'; dur: number};
const K = (at: number, mode: Key['mode'], pose: Pose, dur = 7): Key => ({at, pose, mode, dur});

const WIDE1: Pose = {x: 1880, y: 820, scale: 0.66, rot: 0};
const WIDE2: Pose = {x: 1520, y: 1090, scale: 0.5, rot: 0};

const KEYS: Key[] = [
  K(V1.startFrame, 'cut', full('A', 1.45)),
  K(word('v1.01', 'refrigerator'), 'ease', full('A', 1.75), 14),
  K(word('v1.01', 'dollars'), 'ease', focus('A', PW / 2, 300, 2.5), 7),
  K(BOARD_BACK, 'cut', full('B', 1.75)),
  K(word('v1.03', 'skateboard'), 'ease', focus('B', 240, 200, 2.1), 6),
  K(line('v1.04').startFrame - 3, 'whip', full('C', 1.75)),
  K(word('v1.04', 'swim'), 'ease', focus('C', 220, 190, 2.1), 6),
  K(line('v1.05').startFrame - 3, 'whip', full('D', 1.75)),
  K(word('v1.05', 'applauding'), 'ease', focus('D', 200, 210, 2.0), 6),
  K(word('v1.05', 'him'), 'ease', focus('D', 360, 230, 3.2), 8),
  K(line('v1.05').endFrame + 1, 'ease', WIDE1, 10),
  K(word('v1.06', 'lost'), 'whip', full('E', 1.75), 8),
  K(word('v1.06', 'eyebrows'), 'ease', focus('E', 230, 200, 2.05), 6),
  K(line('v1.07').startFrame - 3, 'whip', full('F', 1.75)),
  K(word('v1.07', 'feet'), 'ease', focus('F', 230, 250, 2.1), 6),
  K(line('v1.08').startFrame - 3, 'whip', full('G', 1.75)),
  K(word('v1.08', 'whistle'), 'ease', focus('G', 230, 180, 2.1), 6),
  K(word('v1.08', 'teeth'), 'ease', focus('G', 230, 200, 2.9), 6),
  K(line('v1.09').startFrame - 3, 'ease', WIDE2, 10),
  K(word('v1.09', 'got'), 'whip', full('H', 1.75), 8),
  K(word('v1.09', 'promoted'), 'ease', focus('H', 220, 200, 2.05), 6),
  K(line('v1.10').startFrame - 3, 'whip', full('I', 1.75)),
  K(word('v1.10', 'van'), 'ease', focus('I', 230, 190, 2.05), 6),
  K(line('v1.11').startFrame - 3, 'whip', full('J', 1.75)),
  K(word('v1.11', 'biggest'), 'ease', focus('J', 230, 200, 2.0), 6),
  K(word('v1.11', 'fan'), 'ease', focus('J', 300, 130, 2.5), 6),
  // settle back on the whole exhibit (caption readable) for the hard cut into the pre-hook
  K(line('v1.11').endFrame - 6, 'ease', full('J', 1.9), 8),
];
const HITS = POLS.flatMap((p) => [p.hit, p.hit2 ?? p.hit]);

const boardCam = (frame: number) => {
  let res = {pose: KEYS[0].pose, blur: 0, amount: 0, angle: 0};
  for (let i = 0; i < KEYS.length; i++) {
    const k = KEYS[i];
    if (frame < k.at) break;
    const from = i === 0 ? k.pose : KEYS[i - 1].pose;
    if (k.mode === 'cut') res = {pose: k.pose, blur: 0, amount: 0, angle: 0};
    else if (k.mode === 'whip') res = whip(frame, k.at, from, k.pose, k.dur);
    else res = {pose: lerpPose(from, k.pose, ease.inOutCubic(clamp((frame - k.at) / k.dur))), blur: 0, amount: 0, angle: 0};
  }
  const pk = HITS.reduce((m, h) => m * punch(frame, h, 0.05, 8), 1);
  const sh = shake(frame, 5, 2.5);
  return {...res, pose: {x: res.pose.x + (sh.x ?? 0), y: res.pose.y + (sh.y ?? 0), scale: res.pose.scale * pk, rot: res.pose.rot + (sh.rot ?? 0)}};
};

// ------------------------------------------------------------------ cork board (local prop: drawn in palette colours)

const SPECKLES = (() => {
  let d = '';
  for (let i = 0; i < 1400; i++) {
    const x = BOARD.x0 + hash(91, i) * (BOARD.x1 - BOARD.x0);
    const y = BOARD.y0 + hash(92, i) * (BOARD.y1 - BOARD.y0);
    const s = 2 + hash(93, i) * 4;
    d += `M${x.toFixed(0)} ${y.toFixed(0)}h${s.toFixed(1)}v${(s * 0.8).toFixed(1)}h${(-s).toFixed(1)}Z`;
  }
  return d;
})();

export const CorkBoard: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <>
    <div style={{position: 'absolute', left: -2000, top: -2000, width: 7200, height: 6400, background: C.night}} />
    <svg width={BOARD.x1 + 60} height={BOARD.y1 + 60} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <rect x={BOARD.x0 - 40} y={BOARD.y0 - 40} width={BOARD.x1 - BOARD.x0 + 80} height={BOARD.y1 - BOARD.y0 + 80} rx={18} fill={C.ink2} stroke={C.ink} strokeWidth={8} />
      <rect x={BOARD.x0} y={BOARD.y0} width={BOARD.x1 - BOARD.x0} height={BOARD.y1 - BOARD.y0} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
      <path d={SPECKLES} fill={C.ink2} opacity={0.55} />
    </svg>
    {children}
  </>
);

const Yarn: React.FC<{frame: number}> = ({frame}) => (
  <svg width={BOARD.x1} height={BOARD.y1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {POLS.slice(1).map((p, i) => {
      const a = pinPt(POLS[i]);
      const b = pinPt(p);
      const prg = clamp((frame - (p.appear - 6)) / 10);
      if (prg <= 0) return null;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 + 70;
      return <path key={p.key} d={`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prg} fill="none" stroke={C.stamp} strokeWidth={7} strokeLinecap="round" />;
    })}
  </svg>
);

const BoardWorld: React.FC<{frame: number; view: Pose}> = ({frame, view}) => {
  const hw = 1100 / view.scale;
  const hh = 700 / view.scale;
  return (
    <CorkBoard>
      <StickyNote x={1530} y={772} text="MOTIVE??" size={150} rot={-6} />
      <StickyNote x={2300} y={1770} text="FOLLOW THE MONEY" size={220} rot={5} />
      <StickyNote x={170} y={1760} text="WHERE IS MY $5" size={200} rot={-4} />
      <Yarn frame={frame} />
      {POLS.map((p) => {
        if (frame < p.appear) return null;
        if (Math.abs(p.x - view.x) > hw + 320 || Math.abs(p.y - view.y) > hh + 320) return null;
        const s = popIn(frame, p.appear, 8);
        return (
          <Polaroid key={p.key} x={p.x} y={p.y} w={PW} rot={p.rot} caption={p.caption} tag={p.tag} bg={p.bg} scale={s}>
            <p.Scene f={frame} hit={p.hit} hit2={p.hit2} />
          </Polaroid>
        );
      })}
    </CorkBoard>
  );
};

// the plaintiff pins exhibit H while the camera is pulled back
const PinningHand: React.FC<{frame: number; view: Pose}> = ({frame, view}) => {
  const a = line('v1.09').startFrame - 4;
  const b = word('v1.09', 'got');
  if (frame < a || frame > b + 6) return null;
  const inn = ease.outBack(clamp((frame - a) / 8));
  const out = ease.inCubic(clamp((frame - b) / 6));
  const tip = toScreen(view, pinPt(P('H')).x, pinPt(P('H')).y);
  const size = 420;
  const rot = 22;
  const r = (rot * Math.PI) / 180;
  const L = 1.41 * size;
  const back = (1 - inn + out) * 500;
  const wx = tip.x - Math.sin(r) * (L - back);
  const wy = tip.y + Math.cos(r) * (L + back);
  return <Hand x={wx} y={wy} size={size} rot={rot} kind="point" />;
};

// ------------------------------------------------------------------ the kitchen shots

const fridgeHum = (frame: number) => humAt(frame) + 0.12 * beatPulse(frame, 0.5);

const Intro: React.FC<{frame: number}> = ({frame}) => {
  const s = section('intro');
  const p = prog(frame, s.startFrame, s.endFrame);
  const view = lerpPose(REST_POSE, {x: 1130, y: 560, scale: 1.17, rot: 0}, ease.inOutSine(p));
  const away = frameOfBar(1.25);
  const atCam = frameOfBar(2);
  const back = frameOfBar(2.75);
  const mood = frame < away ? 'smug' : 'shifty';
  const look = frame < away ? 0 : frame < atCam ? lerp(0, 1, clamp((frame - away) / 5)) : frame < back ? -1 : 1;
  const titleIn = popIn(frame, frameOfBeat(1), 10);
  const stamp = clamp((frame - frameOfBar(2)) / 6);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Camera pose={view} background={C.night}>
        <Kitchen frame={frame}>
          <Fridge x={FRIDGE_HOME.x} y={FRIDGE_HOME.y} height={FRIDGE_HOME.height} frame={frame} hum={fridgeHum(frame)} mood={mood} look={look} note="$5" magnets="IOU" lean={frame >= atCam && frame < back ? -2 : 0} />
        </Kitchen>
      </Camera>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '490px 520px', transform: `scale(${titleIn})`}}>
        <CaseFile x={490} y={520} w={760} rot={-3} title="PLAINTIFF v. REFRIGERATOR" sub="The Refrigerator Owes Me Five Dollars">
          <StampMark x={610} y={150} text="FILED" size={64} rot={-12} slam={stamp} />
        </CaseFile>
      </div>
    </AbsoluteFill>
  );
};

// v1.02 "It knows what it did": the real fridge, close, staring us down, then a guilty side-eye and a sweat
const KnowsWhatItDid: React.FC<{frame: number}> = ({frame}) => {
  const knows = word('v1.02', 'knows');
  const did = word('v1.02', 'did');
  const view = lerpPose({x: 1236, y: 660, scale: 1.55, rot: 0}, {x: 1236, y: 620, scale: 1.95, rot: 0}, ease.inOutSine(prog(frame, KITCHEN_CUT, BOARD_BACK)));
  const look = frame < knows ? 0 : frame < did ? clamp((frame - knows) / 5) : frame < did + 7 ? -1 : 1;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Camera pose={{...view, scale: view.scale * punch(frame, did, 0.06, 8)}} background={C.night}>
        <Kitchen frame={frame}>
          <Fridge
            x={FRIDGE_HOME.x}
            y={FRIDGE_HOME.y}
            height={FRIDGE_HOME.height}
            frame={frame}
            hum={fridgeHum(frame)}
            mood={frame < knows ? 'stare' : 'guilty'}
            look={look}
            sweat={prog(frame, knows, knows + 14)}
            lean={frame < knows ? 0 : -2.5}
            note="$5"
            magnets="IOU"
          />
        </Kitchen>
      </Camera>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ verse 1

const Verse1: React.FC<{frame: number}> = ({frame}) => {
  if (frame >= KITCHEN_CUT && frame < BOARD_BACK) {
    return (
      <AbsoluteFill>
        <KnowsWhatItDid frame={frame} />
        <CutFlash frame={frame} at={KITCHEN_CUT} />
      </AbsoluteFill>
    );
  }
  const cam = boardCam(frame);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Camera pose={cam.pose} blur={cam.blur} background={C.night}>
        <BoardWorld frame={frame} view={cam.pose} />
      </Camera>
      <PinningHand frame={frame} view={cam.pose} />
      <WhipLines amount={cam.amount} angle={cam.angle} />
      <CutFlash frame={frame} at={BOARD_BACK} />
    </AbsoluteFill>
  );
};

const Section: React.FC<SectionProps> = ({id}) => {
  const frame = useGlobalFrame();
  return id === 'intro' ? <Intro frame={frame} /> : <Verse1 frame={frame} />;
};
export default Section;

// for the manifest / reducer: where each gag holds (global frames), computed from the shot list
export const OPENING_HOLDS = {KITCHEN_CUT, BOARD_BACK};
