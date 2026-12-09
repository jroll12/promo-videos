// Local props for the hooks folder: the tear-off wall calendar, the fridge's animated magnets and loose IOU note,
// the plate rack, the receipt printer, the screen-filling hum waves and the HMMMM, and the red marker circle.
// Everything is a pure function of the GLOBAL frame passed in.
import React from 'react';
import {C, FONT, SHAPE, ColorName, hardShadow, outline} from '../../lib/theme';
import {hash, noise1, seedOf} from '../../lib/rng';
import {clamp, ease} from '../../lib/motion';
import {Receipt, ReceiptLine, StampMark} from '../../lib/props';
import {Face} from '../../lib/glyphs';
import {FRIDGE_HOME} from '../../data/contract';

// ------------------------------------------------------------------ fridge geometry (world px)

export const FS = FRIDGE_HOME.height / 760; // fridge-local unit -> world px
export const FRIDGE_LEFT = FRIDGE_HOME.x - (400 * FS) / 2;
export const FRIDGE_TOP = FRIDGE_HOME.y - 760 * FS;
export const fridgeToWorld = (lx: number, ly: number) => ({x: FRIDGE_LEFT + lx * FS, y: FRIDGE_TOP + ly * FS});
// The Fridge's own hum jitter (same formula as src/lib/props/Fridge.tsx), so things stuck to it move with it.
export const fridgeJitter = (frame: number, hum: number) => {
  const t = frame / 30;
  return {x: hum > 0 ? noise1(17, t * 40) * 6 * hum : 0, y: hum > 0 ? noise1(29, t * 40) * 3 * hum : 0};
};

// ------------------------------------------------------------------ magnets that can rearrange and fall off

const MAG_COLORS: ColorName[] = ['stamp', 'yolk', 'cash', 'plum', 'frost'];
type Mag = {ch: string; x: number; y: number; size: number; color: string; rot: number; key: string};

// Fridge-local layout (400x760 box) on the freezer door. Two-word text goes on two rows so it stays readable.
export const layoutMagnets = (text: string): Mag[] => {
  const rows = text.split(' ').filter(Boolean);
  const size = rows.length > 1 ? 66 : 74;
  const out: Mag[] = [];
  rows.forEach((row, r) => {
    const y = rows.length > 1 ? 128 + r * 82 : 165;
    row.split('').forEach((ch, i) => {
      const k = out.length;
      out.push({
        ch,
        x: 74 + i * size * 0.74,
        y,
        size,
        color: C[MAG_COLORS[Math.floor(hash(seedOf(text), k) * MAG_COLORS.length)]],
        rot: (hash(seedOf(text) + 3, k) - 0.5) * 18,
        key: `${text}-${k}`,
      });
    });
  });
  return out;
};

const FLOOR_LOCAL = 742; // fridge-local y of the kitchen floor line, just in front of the feet

// One magnet: stuck (shaking with `shake`), popping in at `inAt`, falling off at `looseAt` (and lying on the floor).
const MagnetLetter: React.FC<{m: Mag; frame: number; inAt?: number; looseAt?: number; shake?: number; seed: number}> = ({m, frame, inAt, looseAt, shake = 0, seed}) => {
  const sIn = inAt === undefined ? 1 : frame < inAt ? 0 : ease.outBack(clamp((frame - inAt) / 6), 2.4);
  if (sIn <= 0) return null;
  let x = m.x + noise1(seed, frame / 1.5) * shake * 6;
  let y = m.y + noise1(seed + 9, frame / 1.5) * shake * 6;
  let rot = m.rot + noise1(seed + 4, frame / 2) * shake * 14;
  if (looseAt !== undefined && frame >= looseAt) {
    const d = frame - looseAt;
    const vx = (hash(seed, 1) - 0.5) * 7;
    const g = 1.7;
    const restY = FLOOR_LOCAL + (hash(seed, 2) - 0.5) * 14;
    const tLand = Math.sqrt((2 * (restY - m.y)) / g);
    const dd = Math.min(d, tLand);
    x = m.x + vx * dd;
    y = m.y + 0.5 * g * dd * dd;
    const spin = (hash(seed, 3) - 0.5) * 30;
    rot = d < tLand ? m.rot + spin * d : m.rot + spin * tLand + Math.sin((d - tLand) * 0.8) * 8 * Math.exp(-(d - tLand) / 6);
  }
  return (
    <span
      style={{
        position: 'absolute',
        left: x * FS,
        top: y * FS,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sIn})`,
        fontFamily: FONT.display,
        fontWeight: 800,
        fontSize: m.size * FS,
        lineHeight: 1,
        color: m.color,
        WebkitTextStroke: `${Math.max(2, m.size * FS * 0.07)}px ${C.ink}`,
        paintOrder: 'stroke fill',
        textShadow: `${m.size * FS * 0.05}px ${m.size * FS * 0.06}px 0 ${C.ink}`,
      }}
    >
      {m.ch}
    </span>
  );
};

// The magnets layer, drawn over a <Fridge magnets="" ...> at FRIDGE_HOME. `from` falls off from `swapAt`, `to`
// pops in letter by letter from `toAt`; `looseAt` (optional) shakes everything off onto the floor, staggered.
export const FridgeMagnets: React.FC<{
  frame: number;
  hum: number;
  from: string;
  to?: string;
  swapAt?: number;
  toAt?: number;
  looseAt?: number;
  shake?: number;
  freezerOpen?: number;
}> = ({frame, hum, from, to, swapAt, toAt, looseAt, shake = 0, freezerOpen = 0}) => {
  const j = fridgeJitter(frame, hum);
  const frz = Math.cos(freezerOpen * 1.35);
  const a = layoutMagnets(from);
  const b = to ? layoutMagnets(to) : [];
  const swapped = swapAt !== undefined && frame >= swapAt;
  const hideOnDoor = freezerOpen >= 0.35;
  return (
    <div style={{position: 'absolute', left: FRIDGE_LEFT + j.x, top: FRIDGE_TOP + j.y, width: 400 * FS, height: 760 * FS, zIndex: 5}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transformOrigin: `${30 * FS}px 0`, transform: `scaleX(${frz})`, opacity: hideOnDoor ? 0 : 1}}>
        {a.map((m, i) => (
          <MagnetLetter
            key={m.key}
            m={m}
            frame={frame}
            looseAt={swapped ? (swapAt as number) + i * 2 : looseAt !== undefined ? looseAt + i * 4 : undefined}
            shake={shake}
            seed={seedOf(m.key)}
          />
        ))}
        {b.map((m, i) => (
          <MagnetLetter
            key={m.key}
            m={m}
            frame={frame}
            inAt={(toAt ?? 0) + i * 3}
            looseAt={looseAt !== undefined && swapAt === undefined ? looseAt + i * 4 : undefined}
            shake={shake}
            seed={seedOf(m.key)}
          />
        ))}
      </div>
    </div>
  );
};

// The IOU note when it shakes loose (the Fridge draws it while it is stuck: pass note="" from `at`).
export const LooseNote: React.FC<{frame: number; at: number; hum: number}> = ({frame, at, hum}) => {
  if (frame < at) return null;
  const d = frame - at;
  const j = fridgeJitter(frame, hum);
  const g = 0.9;
  const startY = 540;
  const restY = FLOOR_LOCAL - 64;
  const tLand = Math.sqrt((2 * (restY - startY)) / g);
  const dd = Math.min(d, tLand);
  const x = 110 + Math.sin(dd * 0.35) * 26 - dd * 2.2;
  const y = startY + 0.5 * g * dd * dd;
  const rot = d < tLand ? -6 + Math.sin(dd * 0.3) * 30 : -6 + Math.sin(tLand * 0.3) * 30 + 70 * clamp((d - tLand) / 4);
  return (
    <div
      style={{
        position: 'absolute',
        left: FRIDGE_LEFT + j.x + x * FS,
        top: FRIDGE_TOP + j.y + y * FS,
        width: 150 * FS,
        height: 120 * FS,
        background: C.yolk,
        border: `${4 * FS}px solid ${C.ink}`,
        transform: `rotate(${rot}deg)`,
        fontFamily: FONT.legal,
        color: C.ink,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 1,
        zIndex: 6,
      }}
    >
      <span style={{fontSize: 26 * FS}}>I.O.U.</span>
      <span style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 52 * FS}}>$5</span>
    </div>
  );
};

// ------------------------------------------------------------------ tear-off wall calendar

const MONTHS = ['MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV'];
const DAYS = ['5', '9', '14', '2', '21', '30', '4'];
const WEEKDAY = ['TUESDAY', 'FRIDAY', 'MONDAY', 'SATURDAY', 'THURSDAY', 'MONDAY', 'WEDNESDAY'];

const CalPage: React.FC<{i: number; w: number; h: number; circled?: boolean; stamped?: boolean}> = ({i, w, h, circled, stamped}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: C.paper, border: outline(SHAPE.thin + 1), boxSizing: 'border-box', borderRadius: SHAPE.radiusSmall, overflow: 'hidden'}}>
    <div style={{height: h * 0.24, background: C.stamp, borderBottom: outline(SHAPE.thin + 1), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.display, fontWeight: 800, fontSize: h * 0.17, color: C.paper, letterSpacing: 4}}>
      {MONTHS[i]}
    </div>
    <div style={{position: 'relative', height: h * 0.56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.display, fontWeight: 800, fontSize: h * 0.44, color: C.ink, lineHeight: 1}}>
      {DAYS[i]}
      {circled && (
        <svg width={w} height={h * 0.56} viewBox="0 0 100 60" preserveAspectRatio="none" style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M30 12 C48 2 78 6 76 30 C74 54 34 58 24 40 C16 26 30 10 50 8" fill="none" stroke={C.stamp} strokeWidth={3.5} strokeLinecap="round" />
        </svg>
      )}
    </div>
    {!stamped && <div style={{textAlign: 'center', fontFamily: FONT.legal, fontSize: h * 0.085, color: C.ink2}}>{WEEKDAY[i]}</div>}
  </div>
);

// `tears`: frames at which pages 0..5 are ripped off (MAY .. OCT), leaving NOV. `stampAt`/`stamp`: a rubber stamp
// slammed across the last page. `shake` rattles it (hook 2's hum).
export const TearCalendar: React.FC<{x: number; y: number; w?: number; frame: number; tears: number[]; stamp?: string; stampAt?: number; shake?: number; bump?: number}> = ({
  x,
  y,
  w = 250,
  frame,
  tears,
  stamp,
  stampAt,
  shake = 0,
  bump = 0,
}) => {
  const h = w * 1.12;
  const done = tears.filter((t) => frame >= t).length;
  const rot = noise1(71, frame / 1.5) * shake * 6 + Math.sin(bump * Math.PI) * 4;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, transform: `rotate(${rot}deg) scale(${1 + bump * 0.08})`, transformOrigin: '50% 0'}}>
      {/* nail and string */}
      <svg width={w} height={60} style={{position: 'absolute', left: 0, top: -48, overflow: 'visible'}}>
        <path d={`M${w * 0.2} 48 L${w / 2} 6 L${w * 0.8} 48`} fill="none" stroke={C.ink} strokeWidth={4} />
        <circle cx={w / 2} cy={6} r={7} fill={C.ink2} stroke={C.ink} strokeWidth={3} />
      </svg>
      {/* backing board + page stack edge */}
      <div style={{position: 'absolute', left: 6, top: 8, width: w, height: h, background: C.ink2, border: outline(SHAPE.thin), borderRadius: SHAPE.radiusSmall, boxShadow: hardShadow(8)}} />
      <CalPage i={Math.min(6, done)} w={w} h={h} circled={done === 0} stamped={!!stamp && stampAt !== undefined && frame >= stampAt} />
      {stamp && stampAt !== undefined && <StampMark x={w / 2} y={h * 0.86} text={stamp} size={w * 0.15} rot={-8} slam={clamp((frame - stampAt) / 6)} />}
      {/* pages flying off */}
      {tears.map((t, i) => {
        const d = frame - t;
        if (d < 0 || d > 26) return null;
        const dir = i % 2 ? 1 : -1;
        const px = dir * (d * 14 + d * d * 0.4);
        const py = d * 4 + d * d * 1.1;
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '50% 0', transform: `translate(${px}px, ${py}px) rotate(${dir * d * 9}deg) scale(${1 - d * 0.012})`, opacity: d > 18 ? 1 - (d - 18) / 8 : 1}}>
            <CalPage i={i} w={w} h={h} circled={i === 0} />
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ plate rack on the counter

export const PlateRack: React.FC<{x: number; y: number; frame: number; rattle?: number}> = ({x, y, frame, rattle = 0}) => {
  const plates = [0, 1, 2, 3, 4];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0}}>
      {plates.map((i) => {
        const hop = rattle > 0.02 ? Math.max(0, noise1(300 + i, frame / 1.2)) * 22 * rattle : 0;
        const r = rattle > 0.02 ? noise1(400 + i, frame / 1.1) * 16 * rattle : (i - 2) * 2;
        return (
          <svg key={i} width={104} height={104} viewBox="0 0 104 104" style={{position: 'absolute', left: i * 52 - 10, top: -108 - hop, transform: `rotate(${r}deg)`, transformOrigin: '50% 100%', overflow: 'visible'}}>
            <circle cx={52} cy={52} r={46} fill={C.paper} stroke={C.ink} strokeWidth={5} />
            <circle cx={52} cy={52} r={28} fill="none" stroke={i % 2 ? C.frost : C.yolk} strokeWidth={6} />
          </svg>
        );
      })}
      <svg width={300} height={30} style={{position: 'absolute', left: -20, top: -24, overflow: 'visible'}}>
        <rect x={0} y={4} width={290} height={20} rx={6} fill={C.ink2} stroke={C.ink} strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <path key={k} d={`M${12 + k * 52} 4 V-30`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        ))}
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ hum waves that take over the screen

// World-space arcs radiating from the fridge, plus a frost light pulse. k 0..1 (how far past the baseline).
export const HumWaves: React.FC<{frame: number; k: number; cx: number; cy: number}> = ({frame, k, cx, cy}) => {
  if (k <= 0.01) return null;
  const n = 3 + Math.round(9 * k);
  const t = frame / 30;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 4}}>
      {Array.from({length: n}, (_, j) => {
        const ph = (t * (1.4 + k) + j / n) % 1;
        const r = 250 + ph * (700 + 900 * k);
        const sw = 8 + 16 * k * (1 - ph * 0.6);
        return (
          <g key={j} fill="none" stroke={C.frost} strokeWidth={sw} strokeLinecap="round" opacity={(1 - ph) * Math.min(1, 0.35 + k)}>
            <path d={`M${cx - r * 0.42} ${cy - r * 0.85} Q${cx - r * 1.12} ${cy} ${cx - r * 0.42} ${cy + r * 0.85}`} />
            <path d={`M${cx + r * 0.42} ${cy - r * 0.85} Q${cx + r * 1.12} ${cy} ${cx + r * 0.42} ${cy + r * 0.85}`} />
          </g>
        );
      })}
    </svg>
  );
};

// The sound itself, written into the picture: HMMMM in frost letters, more Ms and bigger as k climbs.
export const Hmmm: React.FC<{frame: number; k: number; x: number; y: number; enter?: number}> = ({frame, k, x, y, enter = 1}) => {
  if (enter <= 0) return null;
  const ms = 3 + Math.round(9 * k);
  const text = 'H' + 'M'.repeat(ms);
  const size = 84 + 120 * k;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(-4deg) scale(${enter})`, display: 'flex', whiteSpace: 'nowrap', zIndex: 30}}>
      {text.split('').map((ch, i) => (
        <span
          key={i}
          style={{
            display: 'inline-block',
            fontFamily: FONT.display,
            fontWeight: 800,
            fontStretch: '78%',
            fontSize: size * (0.85 + 0.15 * (i / Math.max(1, text.length - 1))),
            lineHeight: 1,
            color: C.frost,
            WebkitTextStroke: `${Math.max(3, size * 0.05)}px ${C.ink}`,
            paintOrder: 'stroke fill',
            textShadow: hardShadow(Math.max(4, size * 0.05)),
            transform: `translate(${noise1(500 + i, frame / 1.3) * 6 * k}px, ${noise1(600 + i, frame / 1.3) * 14 * k}px) rotate(${noise1(700 + i, frame / 2) * 8 * k}deg)`,
          }}
        >
          {ch}
        </span>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------ the receipt printer

const RECEIPT_LINES: ReceiptLine[] = Array.from({length: 99}, (_, i) => ({label: `#${String(i + 1).padStart(3, '0')} FIVE BUCKS`, amount: '5.00'}));

// A little thermal printer with a face, held in the plaintiff's hand. The receipt leaves the slot on its right and
// unrolls to the right, across the kitchen and off the screen. Drawn centred on (0,0) of its parent.
export const ReceiptPrinter: React.FC<{frame: number; unroll: number; shake?: number; pop?: number}> = ({frame, unroll, shake = 0, pop = 1}) => {
  const w = 230;
  const h = 150;
  const jx = noise1(801, frame / 1.2) * shake * 4;
  const jy = noise1(802, frame / 1.2) * shake * 4;
  const slotY = -h * 0.12;
  const stripW = 190;
  return (
    <div style={{position: 'absolute', left: -w / 2 + jx, top: -h / 2 + jy, width: w, height: h, transform: `scale(${pop})`, transformOrigin: '50% 100%'}}>
      {/* the endless receipt (behind the printer body, coming out of the slot) */}
      <Receipt x={w - 20 - stripW / 2} y={h / 2 + slotY} width={stripW} rot={-90} title="RECEIPTS" lines={RECEIPT_LINES} total="$495.00" unroll={unroll} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: C.paper2, border: outline(), borderRadius: SHAPE.radius, boxShadow: hardShadow(8), boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', right: -8, top: h / 2 + slotY - 12, width: 22, height: 24, background: C.ink, borderRadius: 4}} />
        <div style={{position: 'absolute', left: 14, bottom: 12, padding: '2px 8px', background: C.ink, color: C.paper, fontFamily: FONT.mono, fontWeight: 800, fontSize: 22, borderRadius: 4}}>RECEIPTS</div>
        <div style={{position: 'absolute', right: 26, bottom: 16, width: 16, height: 16, borderRadius: '50%', background: C.stamp, border: outline(SHAPE.thin), opacity: Math.floor(frame / 4) % 2 ? 1 : 0.35}} />
        <Face x={w * 0.42} y={h * 0.36} size={30} mood="happy" talk={0.5 + 0.5 * Math.abs(Math.sin(frame / 3))} />
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ red marker circle (pre-hook)

// A hand-drawn red loop around (cx, cy), drawn on over progress p 0..1.
export const MarkerCircle: React.FC<{cx: number; cy: number; rx: number; ry: number; p: number; width?: number}> = ({cx, cy, rx, ry, p, width = 10}) => {
  if (p <= 0) return null;
  const pts: string[] = [];
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const a = (-0.6 + (i / N) * (Math.PI * 2 + 0.9)) ;
    const wob = 1 + 0.05 * Math.sin(a * 3 + 1) + (i / N) * 0.07;
    pts.push(`${(cx + Math.cos(a) * rx * wob).toFixed(1)} ${(cy + Math.sin(a) * ry * wob).toFixed(1)}`);
  }
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 20}}>
      <path d={`M${pts.join(' L')}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(p)} fill="none" stroke={C.stamp} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
