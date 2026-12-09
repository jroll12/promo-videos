// VERDICT folder: the final hook (bars 68-75, the courtroom) and the outro (bar 76 to the end).
//
// One component for both compositions; everything is a pure function of the GLOBAL frame, so a shot that crosses the
// hook3/outro boundary (Steve raising the gavel before "Five bucks!") renders identically from either side.
//
// Shots (all anchored to line ids / words / bars):
//   wide       hook3 start      hard cut from the line-up: the whole courtroom, Judge Steve, fridge, gallery
//   exhibit    h3.01 "owes"     punch-in on Exhibit A, the IOU note on an easel; the hand points at it
//   ledger     h3.02            the courtroom ledger board: $5.00 -> $5.01 -> ... one cent per beat (contract)
//   gallery    h3.03            "Ay" x4: the gallery of household objects hops on each beat, AY! bubbles; fridge sweats
//   fridge     h3.04            close on the sweating defendant; then a two-shot: the hand points across the aisle
//   sunrise    h3.05            the sun comes up in the courtroom window, the alarm clock rings, the hand opens a palm
//   steve      h3.05 end        close-up: Judge Steve raises the gavel
//   slam       h3.06            "Five bucks!": two gavel hits, impact, JUDGMENT stamp, a burst of bills
//   judgment   out.01           the judgment paper; a giant rubber stamp slams LEGALLY BINDING on "legally"
//   kitchen    out.02           the night kitchen; on "freezer" the freezer opens on the penguin accountant filing
//                               paperwork into blocks of ice and stamping them; pull back to the smug fridge
//   endcard    out.02 end       case file PENDING, ticker frozen, fridge humming quietly; the light clicks off
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SectionProps} from '../../lib/sectionRoot';
import {useGlobalFrame} from '../../lib/context';
import {Camera, CutFlash, pose as mkPose, punch, shake} from '../../lib/camera';
import {Kitchen, Fridge, Steve, Hand, DebtTicker, StampMark, CaseFile} from '../../lib/props';
import {ConfettiField, ConfettiBurst} from '../../lib/confetti';
import {HookType, KineticLine, wordsOf} from '../../lib/type';
import {Mood} from '../../lib/glyphs';
import {C, FONT, SHAPE, hardShadow, outline} from '../../lib/theme';
import {FRIDGE_HOME, Pose, balanceAt, humAt, lerpPose} from '../../data/contract';
import {BEAT_FRAMES, barAt, beatAt, frameOfBar, frameOfBeat, line, section} from '../../data/timing';
import {barPulse, beatPulse, clamp, ease, lerp, popIn, prog} from '../../lib/motion';
import {Courtroom, CourtState, COURT} from './Courtroom';
import {FreezerOffice, GiantStamp, ImpactBurst, JudgmentPaper, PendantLamp} from './props';

// ------------------------------------------------------------------ anchors

const S3 = section('hook3');
const SO = section('outro');
const L1 = line('h3.01');
const L2 = line('h3.02');
const L3 = line('h3.03');
const L4 = line('h3.04');
const L5 = line('h3.05');
const L6 = line('h3.06');
const O1 = line('out.01');
const O2 = line('out.02');
const at = (l: typeof L1, i: number) => wordsOf(l)[i].at;

const T = {
  wide: S3.startFrame,
  exhibit: at(L1, 2), // "owes"
  ledger: L2.startFrame,
  gallery: L3.startFrame,
  fridge: L4.startFrame,
  twoShot: at(L4, 2), // "owes"
  sunrise: L5.startFrame,
  steve: L5.endFrame,
  slam1: L6.startFrame, // "Five"
  slam2: at(L6, 1), // "bucks!"
  judgment: O1.startFrame,
  stamp: at(O1, 1), // "legally"
  kitchen: O2.startFrame,
  freezer: at(O2, 1), // "freezer"
  pull: at(O2, 4), // "handling"
  endcard: O2.endFrame,
  lightsOut: frameOfBar(SO.startBar + SO.bars), // the last bar of the file
};
// The four "ay"s, on the beat grid from the line's start.
const AY_BEAT0 = Math.round(beatAt(L3.startFrame));
const AY = [0, 1, 2, 3].map((k) => frameOfBeat(AY_BEAT0 + k));

type ShotId = 'wide' | 'exhibit' | 'ledger' | 'gallery' | 'fridge' | 'twoShot' | 'sunrise' | 'steve' | 'slam' | 'judgment' | 'kitchen' | 'freezer' | 'pull' | 'endcard';
const SHOTS: [ShotId, number][] = [
  ['wide', T.wide],
  ['exhibit', T.exhibit],
  ['ledger', T.ledger],
  ['gallery', T.gallery],
  ['fridge', T.fridge],
  ['twoShot', T.twoShot],
  ['sunrise', T.sunrise],
  ['steve', T.steve],
  ['slam', T.slam1 - 2],
  ['judgment', T.judgment],
  ['kitchen', T.kitchen],
  ['freezer', T.freezer],
  ['pull', T.pull],
  ['endcard', T.endcard],
];
const shotAt = (f: number) => {
  let cur = SHOTS[0];
  for (const s of SHOTS) if (f >= s[1]) cur = s;
  const i = SHOTS.indexOf(cur);
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1][1] : SO.endFrame;
  return {id: cur[0], start: cur[1], end, p: clamp((f - cur[1]) / Math.max(1, end - cur[1]))};
};

// ------------------------------------------------------------------ gavel

const GAVEL_KEYS: [number, number][] = [
  [T.steve, -45],
  [T.steve + 8, 55],
  [T.slam1 - 2, 55],
  [T.slam1, -45],
  [T.slam1 + 3, -25],
  [T.slam2 - 3, 50],
  [T.slam2, -45],
  [T.slam2 + 4, -32],
  [T.slam2 + 8, -45],
];
const gavelAngle = (f: number) => {
  if (f <= GAVEL_KEYS[0][0]) return -45;
  for (let i = 1; i < GAVEL_KEYS.length; i++) {
    const [f1, a1] = GAVEL_KEYS[i];
    const [f0, a0] = GAVEL_KEYS[i - 1];
    if (f <= f1) {
      const t = (f - f0) / Math.max(1, f1 - f0);
      return lerp(a0, a1, a1 < a0 ? ease.inCubic(t) : ease.outCubic(t));
    }
  }
  return -45;
};
const impactAt = (f: number) => Math.max(...[T.slam1, T.slam2, T.stamp].map((s) => (f >= s ? Math.exp(-(f - s) / 6) : 0)));

// ------------------------------------------------------------------ courtroom state per frame

const ledgerState = (f: number) => {
  const bal = balanceAt(f);
  const ticking = f >= L2.startFrame && f < S3.endFrame;
  const beats = (barAt(Math.min(f, S3.endFrame)) - barAt(L2.startFrame)) * 4;
  const flip = ticking ? beats - Math.floor(beats) : 1;
  return {balance: bal, prev: Math.max(5, bal - 0.01), flip, ticking, frozen: f >= S3.endFrame};
};

const courtState = (f: number, shot: ShotId): CourtState => {
  const pulse = beatPulse(f, 0.4);
  const ayHop = (i: number) => {
    if (f < AY[0] || f > L3.endFrame + 10) return 0;
    let best = 0;
    AY.forEach((a, k) => {
      const d = f - a - (i % 3) * 1.5;
      if (d >= 0) best = Math.max(best, Math.sin(clamp(d / (BEAT_FRAMES * 0.8)) * Math.PI) * (k === 3 ? 1.2 : 1));
    });
    return best;
  };
  const sweatHot = f >= L3.startFrame;
  const base: CourtState = {
    frame: f,
    steveMood: 'stare',
    steveLook: 0,
    gavelAngle: gavelAngle(f),
    fridgeMood: 'shifty',
    fridgeLook: -0.6,
    fridgeSweat: sweatHot ? 1 : 0.4,
    fridgeHum: humAt(f) + pulse * 0.15,
    hand: 'hold',
    handX: 120,
    handY: 960,
    handRot: 16,
    galleryJump: (i) => ayHop(i) + (f >= T.slam1 ? Math.max(0, impactAt(f)) * (0.6 + (i % 3) * 0.15) : 0),
    galleryMood: 'stare',
    galleryLook: 0.3,
    bubbles: [],
    sunrise: f >= T.sunrise ? clamp(ease.inOutSine(prog(f, T.sunrise, L5.endFrame - BEAT_FRAMES * 2))) : 0,
    alarm: 0,
    ledger: ledgerState(f),
    exhibitPop: popIn(f, at(L1, 2), 8),
  };
  switch (shot) {
    case 'wide':
      return {...base, steveMood: 'stare', fridgeMood: 'shifty', fridgeLook: -0.8};
    case 'exhibit':
      return {...base, steveLook: -1, fridgeMood: 'guilty', hand: 'point', handX: 60 + ease.outBack(clamp((f - T.exhibit) / 8)) * 90, handY: 860, handRot: 28 + Math.sin(f / 5) * 2};
    case 'ledger':
      return {...base, fridgeMood: 'shocked', fridgeSweat: 1, fridgeLook: -1, steveLook: 1};
    case 'gallery': {
      const bubbles = AY.map((a, k) => ({i: [1, 4, 7, 10][k], pop: popIn(f, a, 6), text: 'AY!'}));
      return {...base, fridgeMood: 'guilty', fridgeSweat: 1, fridgeSquash: -0.15 * pulse, galleryMood: 'happy', bubbles, steveLook: -0.5};
    }
    case 'fridge':
      return {...base, fridgeMood: 'shifty', fridgeSweat: 1, fridgeLook: 1, hand: 'none', steveLook: 1};
    case 'twoShot':
      return {...base, fridgeMood: 'guilty', fridgeSweat: 1, fridgeLook: -1, hand: 'none', steveMood: 'stare', steveLook: 1, fridgeLean: -3 * barPulse(f, 1)};
    case 'sunrise': {
      const ring = f >= T.sunrise ? beatPulse(f, 0.7) * (1 - prog(f, L5.endFrame - BEAT_FRAMES * 2, L5.endFrame)) : 0;
      return {...base, fridgeMood: 'sleepy', fridgeSweat: 0.5, steveMood: 'happy', hand: 'open', handX: 250, handY: 1060 - ease.outBack(clamp((f - T.sunrise) / 10)) * 110, handRot: 6, alarm: ring, galleryMood: 'stare'};
    }
    case 'steve':
      return {...base, steveMood: 'stare', fridgeMood: 'shocked', fridgeSweat: 1, hand: 'none', sunrise: 1};
    case 'slam':
      return {...base, steveMood: 'shocked', fridgeMood: 'shocked', fridgeSweat: 1, fridgeSquash: 0.4 * impactAt(f), hand: 'none', sunrise: 1, galleryMood: 'stare'};
    default:
      return base;
  }
};

// ------------------------------------------------------------------ camera per shot

const P = (x: number, y: number, s: number, r = 0): Pose => mkPose(x, y, s, r);
const courtPose = (f: number, shot: ShotId, p: number): Pose => {
  const bp = barPulse(f, 0.8);
  const kick = (pz: Pose, amt = 0.035) => ({...pz, scale: pz.scale * (1 + amt * bp)});
  switch (shot) {
    case 'wide':
      return kick(lerpPose(P(960, 450, 0.84), P(975, 440, 0.9), ease.outCubic(p)), 0.02);
    case 'exhibit':
      return kick(lerpPose(P(470, 420, 1.4), P(490, 400, 1.55), p));
    case 'ledger': {
      const pz = lerpPose(P(1480, 350, 1.75), P(1475, 335, 1.95), p);
      // a punch on every cent
      const beats = (barAt(f) - barAt(L2.startFrame)) * 4;
      const since = (beats - Math.floor(beats)) * BEAT_FRAMES;
      return {...pz, scale: pz.scale * (1 + 0.05 * Math.exp(-since / 3))};
    }
    case 'gallery': {
      const k = AY.filter((a) => f >= a).length;
      const pz = lerpPose(P(1060, 690, 1.04), P(1090, 700, 1.12), p);
      const hit = Math.max(...AY.map((a) => (f >= a ? Math.exp(-(f - a) / 4) : 0)));
      return {...pz, scale: pz.scale * (1 + 0.06 * hit), rot: (k % 2 ? 1.6 : -1.6) * (k > 0 ? 1 : 0)};
    }
    case 'fridge':
      return kick(lerpPose(P(1800, 560, 1.5), P(1820, 570, 1.7), p), 0.05);
    case 'twoShot':
      return kick(lerpPose(P(1260, 500, 0.95), P(1320, 480, 1.02), ease.outCubic(p)), 0.05);
    case 'sunrise':
      return lerpPose(P(240, 420, 1.3), P(380, 470, 1.12), ease.inOutSine(p));
    case 'steve':
      return lerpPose(P(990, 330, 1.9), P(1000, 320, 2.15), ease.outCubic(p));
    case 'slam':
      return P(1000, 400, 1.25);
    default:
      return P(960, 540, 1);
  }
};

// ------------------------------------------------------------------ the scenes

const CourtScene: React.FC<{f: number; shot: ShotId; p: number}> = ({f, shot, p}) => {
  const st = courtState(f, shot);
  let pz = courtPose(f, shot, p);
  const imp = impactAt(f);
  if (imp > 0.02) pz = {...pz, ...{x: pz.x + shake(f, 5, 40 * imp).x!, y: pz.y + shake(f, 5, 40 * imp).y!, rot: pz.rot + shake(f, 5, 40 * imp).rot!}};
  if (shot === 'slam') pz = {...pz, scale: pz.scale * punch(f, T.slam1, 0.12, 8) * punch(f, T.slam2, 0.18, 10)};
  const handScreen = shot === 'fridge' || shot === 'twoShot';
  const handIn = shot === 'fridge' ? ease.outBack(clamp((f - T.fridge) / 10)) : 1;
  return (
    <>
      <Camera pose={pz} background={C.night}>
        <Courtroom st={st} />
        {/* the hit, in world space at the sound block */}
        {shot === 'slam' &&
          [T.slam1, T.slam2].map((s, i) => <ImpactBurst key={i} x={COURT.gavel.x - COURT.gavel.size * 0.5} y={COURT.gavel.y + 10} t={(f - s) / 14} size={i ? 520 : 380} seed={i + 3} />)}
      </Camera>
      {handScreen && (
        <Hand
          x={shot === 'fridge' ? -200 + handIn * 520 : 150}
          y={shot === 'fridge' ? 900 : 860}
          rot={shot === 'fridge' ? 72 : 76 + Math.sin(f / 6) * 2}
          kind="point"
          size={shot === 'fridge' ? 330 : 280}
        />
      )}
    </>
  );
};

const JudgmentScene: React.FC<{f: number; p: number}> = ({f, p}) => {
  // hovers over the paper, drops on "legally", lifts away
  const down =
    f < T.stamp - 5
      ? 0.55 + 0.04 * Math.sin((f - T.judgment) / 5)
      : f < T.stamp
        ? lerp(0.55, 1, ease.inCubic(clamp((f - (T.stamp - 5)) / 5)))
        : 1 - ease.outCubic(clamp((f - T.stamp - 6) / 14));
  // hovers off to the right of the heading, swings over the middle as it drops
  const hoverX = lerp(1330, 960, ease.inOutCubic(clamp((f - (T.stamp - 10)) / 10)));
  const imp = impactAt(f);
  const sk = shake(f, 9, 34 * (f >= T.stamp ? imp : 0));
  const pz: Pose = {x: 960 + (sk.x ?? 0), y: 560 + (sk.y ?? 0), scale: lerp(1.0, 1.1, ease.outCubic(p)) * punch(f, T.stamp, 0.08, 10), rot: -1 + (sk.rot ?? 0)};
  return (
    <Camera pose={pz} background={C.night}>
      <div style={{position: 'absolute', left: -400, top: -300, width: 2720, height: 1680, background: C.ink2}} />
      {/* desk wood lines */}
      <svg style={{position: 'absolute', left: -400, top: -300}} width={2720} height={1680}>
        {Array.from({length: 18}, (_, i) => (
          <path key={i} d={`M0 ${40 + i * 96} H2720`} stroke={C.ink} strokeWidth={4} opacity={0.35} />
        ))}
      </svg>
      <JudgmentPaper x={960} y={600} w={1150} rot={-2} balance={balanceAt(f)} />
      {/* the IOU, clipped on */}
      <div style={{position: 'absolute', left: 1360, top: 150, width: 220, height: 190, background: C.yolk, border: outline(5), boxShadow: hardShadow(6), transform: 'rotate(9deg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.legal, color: C.ink}}>
        <div style={{fontSize: 34}}>I.O.U.</div>
        <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 70, lineHeight: 1}}>$5</div>
        <div style={{fontSize: 22}}>EXHIBIT A</div>
      </div>
      <div style={{position: 'absolute', left: 1440, top: 128, width: 60, height: 44, borderRadius: 10, background: C.ink2, border: outline(4), transform: 'rotate(9deg)'}} />
      {f >= T.stamp && <StampMark x={960} y={740} text="LEGALLY BINDING" size={175} rot={-11} slam={clamp((f - T.stamp) / 3)} />}
      <GiantStamp x={hoverX} y={700} size={560} down={down} />
      <ImpactBurst x={960} y={690} t={(f - T.stamp) / 16} size={700} seed={11} />
    </Camera>
  );
};

const KitchenScene: React.FC<{f: number; shot: ShotId; p: number}> = ({f, shot, p}) => {
  const end = shot === 'endcard';
  const frz = shot === 'freezer' || shot === 'pull' ? ease.outBack(clamp((f - T.freezer) / 8), 1.2) : 0;
  const freezerShut = shot === 'endcard' ? 0 : frz;
  const lightOn = f < T.lightsOut;
  const pulse = beatPulse(f, 0.5);
  let pz: Pose;
  if (shot === 'kitchen') pz = lerpPose(P(960, 540, 1.0), P(1180, 420, 1.3), ease.inOutSine(p));
  else if (shot === 'freezer') pz = lerpPose(P(1262, 318, 2.3), P(1262, 312, 2.45), p);
  else if (shot === 'pull') pz = lerpPose(P(1250, 430, 1.7), P(1230, 470, 1.45), ease.outCubic(p));
  else pz = lerpPose(P(960, 540, 1.0), P(1000, 545, 1.05), ease.outCubic(p));
  const beats = beatAt(f) - beatAt(T.freezer + 6);
  const hum = humAt(f) + (end ? 0.12 : pulse * 0.1);
  return (
    <Camera pose={pz} background={C.night}>
      <Kitchen frame={f} lamp={end && lightOn ? 0.6 : 0}>
        {end && <PendantLamp x={900} y={170} on={lightOn} frame={f} />}
        <Steve x={110} y={562} size={140} mood={end ? 'sleepy' : 'stare'} look={0.8} />
        <Fridge
          x={FRIDGE_HOME.x}
          y={FRIDGE_HOME.y}
          height={FRIDGE_HOME.height}
          frame={f}
          mood={end ? 'sleepy' : 'smug'}
          look={shot === 'kitchen' ? 0.4 : -0.5}
          hum={hum}
          freezerOpen={freezerShut}
          magnets="NEXT TUE"
          freezerInterior={<FreezerOffice beats={beats} />}
        />
        {!lightOn && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: C.ink, opacity: 0.6}} />}
        {!lightOn && (
          <div style={{position: 'absolute', left: 940, top: 110, fontFamily: FONT.legal, fontSize: 44, color: C.paper, transform: 'rotate(-8deg)', opacity: clamp(1 - (f - T.lightsOut) / 24)}}>*click*</div>
        )}
      </Kitchen>
    </Camera>
  );
};

const EndCard: React.FC<{f: number}> = ({f}) => {
  const pop = popIn(f, T.endcard, 10);
  const stampIn = clamp((f - (T.endcard + BEAT_FRAMES * 2)) / 4);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${0.6 + 0.4 * pop})`, transformOrigin: '620px 600px', opacity: clamp(pop * 2)}}>
      <CaseFile x={620} y={600} w={860} rot={-2} title="PLAINTIFF v. REFRIGERATOR" sub="STATUS: PENDING">
        <div style={{fontFamily: FONT.legal, fontSize: 36, color: C.stamp, marginTop: 14}}>PAYMENT EXPECTED: NEXT TUESDAY</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 18, fontFamily: FONT.legal, fontSize: 28, color: C.ink2}}>
          <div style={{position: 'relative', width: 50, height: 62}}>
            <Steve x={25} y={62} size={62} judge mood="stare" />
          </div>
          PRESIDING: HON. STEVE
        </div>
      </CaseFile>
      <StampMark x={890} y={770} text="PENDING" size={80} rot={-8} slam={stampIn} />
    </div>
  );
};

// ------------------------------------------------------------------ the section

const Section: React.FC<SectionProps> = () => {
  const f = useGlobalFrame();
  const shot = shotAt(f);
  const id = shot.id;
  const court = ['wide', 'exhibit', 'ledger', 'gallery', 'fridge', 'twoShot', 'sunrise', 'steve', 'slam'].includes(id);
  const kitchen = id === 'kitchen' || id === 'freezer' || id === 'pull' || id === 'endcard';
  const pulse = beatPulse(f, 0.4);
  const closeUp = id === 'steve';
  const cut = shot.start;
  const flashColor = id === 'slam' ? C.yolk : C.paper;
  return (
    <AbsoluteFill style={{background: C.night}}>
      {court && <CourtScene f={f} shot={id} p={shot.p} />}
      {id === 'judgment' && <JudgmentScene f={f} p={shot.p} />}
      {kitchen && <KitchenScene f={f} shot={id} p={shot.p} />}

      {/* money in the air at the contract level */}
      <ConfettiField frame={f} kind="bills" />
      {id === 'slam' && <ConfettiBurst frame={f} at={T.slam2} x={1070} y={640} kind="bills" count={70} power={1.1} life={40} seed={21} size={22} angle={-55} spread={110} />}
      {id === 'slam' && f >= T.slam2 && <StampMark x={960} y={880} text={`JUDGMENT: $${balanceAt(f).toFixed(2)}`} size={165} rot={-8} slam={clamp((f - T.slam2) / 3)} />}

      {id === 'endcard' && <EndCard f={f} />}

      {/* lyric type */}
      {f < T.judgment && <HookType section="hook3" frame={f} intensity={1} pulse={pulse} />}
      {f >= T.judgment && <KineticLine line={O1} frame={f} y={120} size={78} rot={-2} card="paper" tail={14} />}
      <KineticLine line={O2} frame={f} y={120} size={70} rot={1.5} card="yolk" tail={10} />

      {!closeUp && <DebtTicker frame={f} />}
      {f >= S3.endFrame && !closeUp && (
        <div
          style={{
            position: 'absolute',
            right: 40,
            top: 1040 - 170,
            background: C.frost,
            border: outline(SHAPE.thin + 1),
            borderRadius: SHAPE.radiusSmall,
            boxShadow: hardShadow(5),
            padding: '4px 14px',
            fontFamily: FONT.mono,
            fontWeight: 800,
            fontSize: 22,
            color: C.ink,
            zIndex: 81,
          }}
        >
          BALANCE FROZEN
        </div>
      )}
      <CutFlash frame={f} at={cut} color={flashColor} />
      {id === 'slam' && <CutFlash frame={f} at={T.slam2} color={C.yolk} />}
    </AbsoluteFill>
  );
};
export default Section;

