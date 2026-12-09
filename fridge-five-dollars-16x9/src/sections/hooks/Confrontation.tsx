// HOOK 1 and HOOK 2: the confrontation. Locked two-shot in the night kitchen: the fridge at home on the right, the
// plaintiff's hand from the bottom-left, the hook line as big type top-left, money falling, the debt ticker. Punches on
// downbeats; the fridge reacts on the words. `loud` = hook 2: bigger type, more money (contract), the fridge more
// defensive, then "humming louder" takes over the screen and "I'm keeping receipts" runs the printer away.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useGlobalFrame, useSection} from '../../lib/context';
import {Camera, punch, shake} from '../../lib/camera';
import {Fridge, Kitchen, Steve, Hand, HandKind, DebtTicker, FiveBill, Receipt, StampMark} from '../../lib/props';
import {ConfettiField, ConfettiBurst} from '../../lib/confetti';
import {LyricCard, wordsOf} from '../../lib/type';
import {Mood} from '../../lib/glyphs';
import {C} from '../../lib/theme';
import {FRIDGE_HOME, daysOverdueAt, humAt} from '../../data/contract';
import {Line, beatAt, frameOfBar, frameOfBeat, line, linesOf} from '../../data/timing';
import {barIndex, beatIndex, beatPulse, clamp, ease, lerp, popIn, prog} from '../../lib/motion';
import {noise1} from '../../lib/rng';
import {FRIDGE_TOP, FS, FridgeMagnets, Hmmm, HumWaves, LooseNote, PlateRack, ReceiptPrinter, TearCalendar, fridgeToWorld} from './parts';

// Word start frames of a line, made strictly increasing; line-level-only lines are spread across the line.
const wordFrames = (l: Line): number[] => {
  const ws = wordsOf(l).map((w) => w.at);
  if (l.words.length === 0) return ws.map((_, i) => Math.round(l.startFrame + (i / ws.length) * (l.endFrame - l.startFrame)));
  for (let i = 1; i < ws.length; i++) if (ws[i] <= ws[i - 1]) ws[i] = ws[i - 1] + 8;
  return ws;
};

type HandState = {x: number; y: number; rot: number; kind: HandKind; hold?: 'receipt' | 'printer'};
const OFF: HandState = {x: 240, y: 1560, rot: 50, kind: 'point'};
const POINT: HandState = {x: 560, y: 1200, rot: 50, kind: 'point'};
const ASK: HandState = {x: 540, y: 1195, rot: 26, kind: 'open'};
const HOLD_RECEIPT: HandState = {x: 560, y: 1205, rot: 22, kind: 'hold', hold: 'receipt'};
const POINT_UP: HandState = {x: 600, y: 1190, rot: 44, kind: 'point'};
const FIST: HandState = {x: 540, y: 1150, rot: 52, kind: 'fist'};
const PALM: HandState = {x: 620, y: 1170, rot: 12, kind: 'open'};
const PRINTER: HandState = {x: 440, y: 1110, rot: 0, kind: 'hold', hold: 'printer'};
const FIST_HIT = {x: 760, y: 990};
const HAND_SIZE = 430;

const Confrontation: React.FC<{loud: boolean}> = ({loud}) => {
  const frame = useGlobalFrame();
  const S = useSection();
  const P = loud ? 'h2' : 'h1';
  const L = [1, 2, 3, 4, 5, 6].map((i) => line(`${P}.0${i}`));
  const [l1, l2, l3, l4, l5, l6] = L;
  const l7 = loud ? null : line('h1.07');
  const w1 = wordFrames(l1);
  const w3 = wordFrames(l3);
  const w4 = wordFrames(l4);
  const w5 = wordFrames(l5);
  const w6 = wordFrames(l6);
  const w7 = l7 ? wordFrames(l7) : [];
  const lastLine = l7 ?? l6;

  // ---------------------------------------------------------------- the hand: keyframes + bangs
  const keys: [number, HandState][] = loud
    ? [
        [S.startFrame, POINT],
        [l2.startFrame, ASK],
        [l3.startFrame, HOLD_RECEIPT],
        [l4.startFrame, FIST],
        [l6.startFrame, PRINTER],
      ]
    : [
        [S.startFrame, POINT],
        [l2.startFrame, ASK],
        [l3.startFrame, HOLD_RECEIPT],
        [l4.startFrame, POINT_UP],
        [l5.startFrame, FIST],
        [(l7 as Line).startFrame, PALM],
        [w7[2], FIST],
      ];
  let ki = -1;
  keys.forEach(([at], i) => {
    if (frame >= at) ki = i;
  });
  const cur = ki < 0 ? OFF : keys[ki][1];
  const prev = ki <= 0 ? OFF : keys[ki - 1][1];
  const kt = ki < 0 ? 0 : ease.outBack(clamp((frame - keys[ki][0]) / 7), 1.3);
  const hand = {x: lerp(prev.x, cur.x, kt), y: lerp(prev.y, cur.y, kt), rot: lerp(prev.rot, cur.rot, kt), kind: cur.kind, hold: cur.hold};

  // bangs: the fist hits the door on "five" and "bucks"; hook 1 ends banging on every beat
  const bangs: number[] = loud
    ? [w4[3], w5[1], w5[2]]
    : [w5[1], w5[2], w6[0], w6[1], w7[2], w7[3]];
  if (!loud) for (let b = Math.ceil(beatAt(lastLine.endFrame) - 0.2); frameOfBeat(b) < S.endFrame; b++) bangs.push(frameOfBeat(b));
  let reach = 0;
  let hitE = 0;
  let sinceHit = 1e9;
  for (const b of bangs) {
    const d = frame - b;
    if (d >= -4 && d < 0) reach = Math.max(reach, ease.inQuad((d + 4) / 4));
    if (d >= 0 && d < 9) reach = Math.max(reach, 1 - ease.outCubic(d / 9));
    if (d >= 0) {
      hitE = Math.max(hitE, Math.exp(-d / 5));
      sinceHit = Math.min(sinceHit, d);
    }
  }
  if (hand.kind === 'fist') {
    hand.x = lerp(hand.x, FIST_HIT.x, reach);
    hand.y = lerp(hand.y, FIST_HIT.y, reach);
  }

  // ---------------------------------------------------------------- hum (hook 2 climbs on "humming louder")
  const hum = humAt(frame);
  const k = loud ? clamp((hum - 0.5) / 0.5) : 0; // 0..1 past the baseline
  const startsAt = w4[5];
  const humming = loud && frame >= l4.startFrame;
  const kWaves = !humming ? 0 : frame < l5.startFrame ? k : frame < l6.startFrame ? 0.8 : 0.5;
  if (loud && frame >= startsAt && frame < l6.startFrame) {
    // the hum pushes the hand back
    hand.x += -50 * k + noise1(61, frame / 1.5) * 14 * k;
    hand.y += 25 * k + noise1(62, frame / 1.5) * 14 * k;
  }

  // ---------------------------------------------------------------- the fridge's performance
  const bp = beatPulse(frame, 0.4);
  const beat = beatAt(frame);
  let mood: Mood = loud ? 'guilty' : 'smug';
  let look = -0.4;
  let sweat = loud ? 0.4 : 0;
  let door = 0;
  let freezer = 0;
  let lean = loud ? 2.5 : 0;
  let squash = 0;
  if (frame >= l2.startFrame && frame < l3.startFrame) {
    // the shrug: doors flap on the beat, eyes dart
    const amp = loud ? 0.32 : 0.26;
    mood = 'shifty';
    look = Math.sin(beat * Math.PI);
    door = amp * Math.max(0, Math.sin(beat * Math.PI));
    freezer = amp * Math.max(0, -Math.sin(beat * Math.PI));
    squash = -0.12 * bp;
  } else if (frame >= l3.startFrame && frame < l4.startFrame) {
    mood = loud ? 'guilty' : 'stare';
    look = -0.8;
    sweat = loud ? 0.6 : 0.15;
  } else if (frame >= l4.startFrame && frame < l5.startFrame) {
    if (loud) {
      mood = frame >= startsAt ? 'sleepy' : 'guilty';
      look = 0;
      squash = frame >= startsAt ? 0.06 * Math.sin(frame * 1.7) * k : 0;
    } else {
      const sixAt = w4[6];
      mood = frame < sixAt ? 'happy' : 'guilty';
      look = frame < sixAt ? 0.2 : 1;
      sweat = frame < sixAt ? 0 : 0.5;
    }
  } else if (frame >= l5.startFrame) {
    mood = loud ? 'sleepy' : 'guilty';
    look = loud ? 0 : -0.5;
    sweat = loud ? 0.6 : 0.85;
    if (l7 && frame >= l7.startFrame && frame < w7[2]) {
      mood = 'shifty';
      look = 1;
      sweat = 1;
    }
    if (loud && frame >= l6.startFrame) {
      mood = 'shocked';
      look = -1;
      sweat = 1;
    }
  }
  if (sinceHit < 7) mood = 'shocked';
  squash += 0.3 * hitE;
  lean += 4 * hitE;
  const vib = humming ? 10 * k : 0;
  const vx = noise1(73, frame / 1.1) * vib;
  const vy = noise1(74, frame / 1.1) * vib * 0.5;
  const fridgeHum = hum + 0.12 * bp; // never below the contract baseline

  // magnets and the IOU note
  const noteLooseAt = loud ? w4[6] + 2 : Infinity;

  // ---------------------------------------------------------------- calendar (h1.04: six months of pages rip off)
  const tears = loud ? Array.from({length: 6}, () => S.startFrame - 200) : Array.from({length: 6}, (_, i) => w4[4] + i * 5);
  const calStampAt = loud ? S.startFrame - 200 : w4[8] + 6;
  const days = daysOverdueAt(frame);
  const tueAt = w4[3];
  const calBump = !loud && frame >= tueAt && frame < tueAt + 10 ? (frame - tueAt) / 10 : 0;

  // ---------------------------------------------------------------- the five-dollar bill (on "five" in line 1)
  const billIn = popIn(frame, w1[4], 8) * (1 - prog(frame, l2.startFrame, l2.startFrame + 6));
  const billW = loud ? 480 : 390;

  // ---------------------------------------------------------------- camera
  const shakeAmp = humming ? (3 + 24 * k) * (frame >= l6.startFrame ? 0.4 : frame >= l5.startFrame ? 0.7 : 1) : 0;
  const sh = shake(frame, 91, shakeAmp);
  const tail = !loud && frame >= lastLine.endFrame - 2;
  let sc = tail ? punch(frame, frameOfBeat(beatIndex(frame)), 0.05, 7) : punch(frame, frameOfBar(barIndex(frame)), loud ? 0.06 : 0.035, 9);
  sc *= 1 + 0.035 * hitE;
  const cam = {x: 960 + (sh.x ?? 0), y: 540 + (sh.y ?? 0), scale: (1 + shakeAmp / 420) * sc, rot: sh.rot ?? 0};

  // ---------------------------------------------------------------- the hook line, big, in our own layout
  const lines = linesOf(S.id);
  let curLine = lines[0];
  for (const l of lines) if (l.startFrame - 4 <= frame) curLine = l;
  const cardEnter = ease.outBack(clamp((frame - (curLine.startFrame - 4)) / 6));
  const cardShake = shakeAmp * 0.5;

  // ---------------------------------------------------------------- receipts (hook 2 ending)
  const printerOn = loud && frame >= l6.startFrame;
  const unroll = loud ? clamp((frame - w6[1]) / 55) : 0;
  const floodLevel = loud ? 0.08 + 0.92 * ease.inQuad(prog(frame, w6[2], S.endFrame - 4)) : 0;

  const stevePos = {x: 690, y: 562, size: loud ? 136 : 116};
  const noteW = fridgeToWorld(185, 600);

  return (
    <AbsoluteFill style={{background: C.night}}>
      <Camera pose={cam} background={C.night}>
        <Kitchen frame={frame}>
          <PlateRack x={70} y={562} frame={frame} rattle={humming ? k : 0.15 * hitE} />
          <Steve
            x={stevePos.x + noise1(81, frame / 1.3) * 8 * k}
            y={stevePos.y - 18 * hitE * (loud ? 0 : 1)}
            size={stevePos.size}
            mood="stare"
            look={printerOn ? -1 : 0.7}
            rot={noise1(82, frame / 1.5) * 10 * k}
          />
          <TearCalendar
            x={1690}
            y={150}
            w={240}
            frame={frame}
            tears={tears}
            stamp={days !== null ? `${days} DAYS` : undefined}
            stampAt={calStampAt}
            shake={humming ? k : 0}
            bump={calBump}
          />
          <HumWaves frame={frame} k={kWaves} cx={FRIDGE_HOME.x} cy={FRIDGE_TOP + 390 * FS} />
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${FRIDGE_HOME.x}px ${FRIDGE_HOME.y}px`, transform: `translate(${vx}px, ${vy}px) rotate(${lean}deg) scale(${1 + squash * 0.12}, ${1 - squash * 0.12})`}}>
            <Fridge
              x={FRIDGE_HOME.x}
              y={FRIDGE_HOME.y}
              height={FRIDGE_HOME.height}
              frame={frame}
              mood={mood}
              look={look}
              hum={fridgeHum}
              sweat={sweat}
              doorOpen={door}
              freezerOpen={freezer}
              magnets=""
              note={frame >= noteLooseAt ? '' : '$5'}
            />
            {loud ? (
              <FridgeMagnets frame={frame} hum={fridgeHum} from="NEXT TUE" looseAt={startsAt + 4} shake={humming ? k : 0} freezerOpen={freezer} />
            ) : (
              <FridgeMagnets frame={frame} hum={fridgeHum} from="IOU" to="NEXT TUE" swapAt={w4[1]} toAt={w4[2]} freezerOpen={freezer} />
            )}
            {loud && <LooseNote frame={frame} at={noteLooseAt} hum={fridgeHum} />}
            {!loud && <StampMark x={noteW.x} y={noteW.y} text="UNPAID" size={68} rot={-14} slam={clamp((frame - frameOfBar(S.startBar + S.bars - 1)) / 6)} />}
          </div>
          {billIn > 0 && <FiveBill x={835} y={640 + Math.sin(frame / 8) * 8} width={billW * billIn} rot={-8 + Math.sin(frame / 11) * 4} />}
          {humming && <Hmmm frame={frame} k={k} x={1240} y={870} enter={popIn(frame, l4.startFrame, 8) * (1 - prog(frame, l5.startFrame, l5.startFrame + 6))} />}
          <Hand x={hand.x} y={hand.y} rot={hand.rot} kind={hand.kind} size={HAND_SIZE}>
            {hand.hold === 'receipt' && (
              <Receipt
                x={-140}
                y={-190}
                width={280}
                rot={-hand.rot + 4}
                title="I.O.U."
                lines={
                  loud
                    ? [
                        {label: 'LOAN: FRIDGE', amount: '5.00'},
                        {label: 'RETURNED', amount: '0.00'},
                        {label: 'EXCUSES', amount: '47'},
                        {label: 'TUESDAYS', amount: '29'},
                      ]
                    : [
                        {label: 'LOAN: FRIDGE', amount: '5.00'},
                        {label: 'RETURNED', amount: '0.00'},
                      ]
                }
                total="$5.00"
                stampText="UNPAID"
                unroll={clamp((frame - l3.startFrame) / 10)}
              />
            )}
            {hand.hold === 'printer' && (
              <div style={{position: 'absolute', left: 0, top: 70}}>
                <ReceiptPrinter frame={frame} unroll={unroll} shake={0.6 + k * 0.6} pop={1.3 * popIn(frame, l6.startFrame, 7)} />
              </div>
            )}
          </Hand>
        </Kitchen>
      </Camera>
      <ConfettiField frame={frame} kind="bills" />
      {loud && floodLevel > 0 && frame >= l6.startFrame && <ConfettiField frame={frame} kind="receipts" level={floodLevel} seed={41} size={36} />}
      {loud && <ConfettiBurst frame={frame} at={w6[2]} x={560} y={700} kind="receipts" count={60} power={1.1} angle={-60} spread={120} life={45} size={30} seed={43} />}
      {humming && <AbsoluteFill style={{background: C.frost, opacity: 0.16 * kWaves * bp, pointerEvents: 'none'}} />}
      <LyricCard
        line={curLine}
        frame={frame}
        size={loud ? 104 : 88}
        x={548 + noise1(95, frame / 1.5) * cardShake}
        y={290 + noise1(96, frame / 1.5) * cardShake}
        width={990}
        stretch={85}
        rot={loud ? -2 : -1}
        pulse={bp}
        enter={cardEnter}
      />
      <DebtTicker frame={frame} />
    </AbsoluteFill>
  );
};
export default Confrontation;
