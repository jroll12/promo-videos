// Local props for the verdict folder (final hook + outro). Built here, not in src/lib (see manifest localProps).
import React from 'react';
import {C, FONT, SHAPE, hardShadow, outline} from '../../lib/theme';
import {Glyph, Face} from '../../lib/glyphs';
import {StampMark, Steve} from '../../lib/props';
import {clamp, ease, lerp} from '../../lib/motion';
import {hash} from '../../lib/rng';

// ------------------------------------------------------------------ the courtroom ledger board

// Wall-mounted split-flap board: BALANCE OWED in giant digits. `flip` 0..1 is the time since the last cent was
// added (0 = just ticked): the tiles that changed flip over, and a "+1¢" pops off the board.
export const LedgerBoard: React.FC<{x: number; y: number; w: number; balance: number; prev: number; flip: number; ticking: boolean; frozen?: boolean}> = ({
  x,
  y,
  w,
  balance,
  prev,
  flip,
  ticking,
  frozen = false,
}) => {
  const txt = `$${balance.toFixed(2)}`;
  const old = `$${prev.toFixed(2)}`;
  const tile = w * 0.17;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        background: C.ink2,
        border: outline(6),
        borderRadius: SHAPE.radius,
        boxShadow: hardShadow(),
        padding: w * 0.04,
        boxSizing: 'border-box',
      }}
    >
      <div style={{fontFamily: FONT.legal, fontSize: w * 0.075, color: C.paper, textAlign: 'center', letterSpacing: 2}}>INTEREST LEDGER</div>
      <div style={{fontFamily: FONT.mono, fontWeight: 800, fontSize: w * 0.05, color: C.yolk, textAlign: 'center', marginBottom: w * 0.03}}>BALANCE OWED BY FRIDGE</div>
      <div style={{display: 'flex', justifyContent: 'center', gap: w * 0.015}}>
        {txt.split('').map((ch, i) => {
          const changed = ticking && old[i] !== ch;
          const f = changed ? clamp(flip * 3) : 1; // flips over a third of a beat
          const sy = changed ? Math.abs(Math.cos(f * Math.PI)) * 0.85 + 0.15 : 1;
          const shown = changed && f < 0.5 ? old[i] : ch;
          const isSym = ch === '$' || ch === '.';
          return (
            <div
              key={i}
              style={{
                width: isSym ? tile * 0.55 : tile,
                height: tile * 1.45,
                background: isSym ? 'transparent' : C.paper,
                border: isSym ? 'none' : outline(4),
                borderRadius: SHAPE.radiusSmall,
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT.mono,
                fontWeight: 800,
                fontSize: tile * 1.15,
                lineHeight: 1,
                color: isSym ? C.paper : C.stamp,
                transform: `scaleY(${sy})`,
              }}
            >
              {shown}
              {!isSym && <div style={{position: 'absolute', left: 0, right: 0, top: '50%', height: 3, background: C.ink, opacity: 0.6}} />}
            </div>
          );
        })}
      </div>
      <div style={{fontFamily: FONT.mono, fontWeight: 800, fontSize: w * 0.055, color: frozen ? C.frost : C.yolk, textAlign: 'center', marginTop: w * 0.035}}>
        {frozen ? 'FROZEN BY JUDGMENT' : '+1¢ EVERY BEAT'}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ alarm clock

// A twin-bell alarm clock reading 7:00. `ring` 0..1 shakes it and draws ring lines.
export const AlarmClock: React.FC<{x: number; y: number; size?: number; ring?: number; seed?: number; frame: number}> = ({x, y, size = 150, ring = 0, frame}) => {
  const jig = ring > 0 ? Math.sin(frame * 2.7) * 9 * ring : 0;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size, width: size, height: size, transform: `rotate(${jig}deg)`, transformOrigin: '50% 100%'}}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
        {ring > 0.05 && (
          <g stroke={C.yolk} strokeWidth={6} strokeLinecap="round" fill="none" opacity={ring}>
            <path d="M4 18 L-10 8 M2 34 L-14 34 M96 18 L110 8 M98 34 L114 34" />
          </g>
        )}
        <circle cx={24} cy={20} r={14} fill={C.yolk} stroke={C.ink} strokeWidth={5} />
        <circle cx={76} cy={20} r={14} fill={C.yolk} stroke={C.ink} strokeWidth={5} />
        <path d="M30 88 L20 100 M70 88 L80 100" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <circle cx={50} cy={56} r={38} fill={C.stamp} stroke={C.ink} strokeWidth={5} />
        <circle cx={50} cy={56} r={28} fill={C.paper} stroke={C.ink} strokeWidth={4} />
        <path d="M50 56 V36 M50 56 V74" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: size * 1.02, textAlign: 'center', fontFamily: FONT.mono, fontWeight: 800, fontSize: size * 0.2, color: C.yolk}}>7:00 AM</div>
    </div>
  );
};

// ------------------------------------------------------------------ speech bubble

export const Bubble: React.FC<{x: number; y: number; text: string; size?: number; rot?: number; pop?: number}> = ({x, y, text, size = 70, rot = 0, pop = 1}) => {
  if (pop <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -100%) rotate(${rot}deg) scale(${pop})`,
        transformOrigin: '50% 100%',
        background: C.paper,
        border: outline(5),
        borderRadius: size * 0.4,
        boxShadow: hardShadow(6),
        padding: `${size * 0.12}px ${size * 0.34}px`,
        fontFamily: FONT.display,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        color: C.stamp,
        whiteSpace: 'nowrap',
        zIndex: 40,
      }}
    >
      {text}
      <div style={{position: 'absolute', left: '42%', bottom: -size * 0.32, width: size * 0.3, height: size * 0.3, background: C.paper, borderRight: outline(5), borderBottom: outline(5), transform: 'rotate(45deg)'}} />
    </div>
  );
};

// ------------------------------------------------------------------ impact burst (gavel hit)

export const ImpactBurst: React.FC<{x: number; y: number; t: number; size?: number; seed?: number}> = ({x, y, t, size = 420, seed = 3}) => {
  if (t <= 0 || t >= 1) return null;
  const r0 = size * (0.25 + 0.5 * ease.outCubic(t));
  const r1 = r0 + size * 0.35 * (1 - t);
  return (
    <svg style={{position: 'absolute', left: x - size, top: y - size, overflow: 'visible', zIndex: 65}} width={size * 2} height={size * 2} viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`}>
      {Array.from({length: 14}, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + hash(seed, i) * 0.3;
        return (
          <line
            key={i}
            x1={Math.cos(a) * r0}
            y1={Math.sin(a) * r0}
            x2={Math.cos(a) * r1}
            y2={Math.sin(a) * r1}
            stroke={i % 2 ? C.yolk : C.ink}
            strokeWidth={i % 2 ? 16 : 10}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

// ------------------------------------------------------------------ the freezer's paperwork office

// Drawn inside the fridge's freezer (Fridge `freezerInterior`, 400x760 box coordinates; the open door covers
// x < 105, so everything sits right of that). The penguin accountant (green visor) files a sheet of paperwork into a
// block of ice every beat and stamps it. `beats` = beats since the freezer opened.
const CUBES: [number, number][] = [
  [250, 206],
  [302, 206],
  [250, 160],
  [302, 160],
  [276, 114],
];
const PREFILED = 2; // it has been at it all night
export const FreezerOffice: React.FC<{beats: number}> = ({beats}) => {
  const n = Math.max(0, Math.floor(beats)) + PREFILED;
  const ph = beats - n;
  const filed = Math.min(CUBES.length, n);
  const target = CUBES[Math.min(CUBES.length - 1, filed)];
  const flying = beats >= 0 && filed < CUBES.length;
  const cw = 50;
  const chh = 42;
  const fp = clamp(ph / 0.55);
  const px = lerp(196, target[0] + 25, ease.inOutCubic(fp));
  const py = lerp(196, target[1] + 21, ease.inOutCubic(fp)) - Math.sin(fp * Math.PI) * 50;
  const stampOn = CUBES[Math.max(0, Math.min(CUBES.length, n) - 1)];
  const stampLift = n >= 1 ? Math.abs(Math.sin(beats * Math.PI)) : 1;
  return (
    <g>
      {/* sign */}
      <rect x={138} y={82} width={172} height={28} rx={4} fill={C.paper2} stroke={C.ink} strokeWidth={3} />
      <text x={224} y={102} textAnchor="middle" fontFamily={FONT.legal} fontSize={16} fill={C.ink}>PAPERWORK DEPT.</text>
      {/* frost shelf */}
      <rect x={104} y={250} width={252} height={10} fill={C.frost} stroke={C.ink} strokeWidth={3} />
      {/* ice blocks with frozen papers */}
      {CUBES.slice(0, filed).map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx} ${cy})`}>
          <rect x={0} y={0} width={cw} height={chh} rx={6} fill={C.frost} stroke={C.ink} strokeWidth={3} />
          <g transform={`rotate(${(hash(9, i) - 0.5) * 20} 25 21)`}>
            <rect x={13} y={8} width={24} height={27} fill={C.paper} stroke={C.ink} strokeWidth={2} />
            <path d="M17 15 H33 M17 21 H31 M17 27 H33" stroke={C.ink2} strokeWidth={2} />
          </g>
          <path d="M5 9 L13 4 M37 37 L45 31" stroke={C.paper} strokeWidth={3} strokeLinecap="round" />
          {i < n - 1 || stampLift < 0.5 ? <rect x={30} y={24} width={15} height={11} rx={2} fill="none" stroke={C.stamp} strokeWidth={3} /> : null}
        </g>
      ))}
      {/* the sheet in flight */}
      {flying && fp < 1 && (
        <g transform={`translate(${px} ${py}) rotate(${fp * 200})`}>
          <rect x={-11} y={-13} width={22} height={26} fill={C.paper} stroke={C.ink} strokeWidth={2} />
          <path d="M-7 -6 H7 M-7 0 H5 M-7 6 H7" stroke={C.ink2} strokeWidth={2} />
        </g>
      )}
      {/* paper stack at the penguin's feet */}
      <g>
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={118 + (k % 2) * 3} y={236 - k * 5} width={34} height={8} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        ))}
      </g>
      {/* the penguin accountant */}
      <g transform={`translate(150 ${140 - (fp < 1 && flying ? Math.sin(fp * Math.PI) * 6 : 0)})`}>
        <Glyph name="penguin" size={110} pose={flying ? Math.sin(fp * Math.PI) : 0} />
      </g>
      {/* rubber stamp thumping the newest block */}
      {n >= 1 && (
        <g transform={`translate(${stampOn[0] + 20} ${stampOn[1] - 44 - stampLift * 26})`}>
          <Glyph name="stamp" size={44} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ pendant lamp (end card light)

export const PendantLamp: React.FC<{x: number; y: number; on: boolean; frame: number}> = ({x, y, on}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1920} height={1080}>
    {on && <path d={`M${x - 46} ${y + 40} L${x - 420} ${930} H${x + 420} L${x + 46} ${y + 40}Z`} fill={C.yolk} opacity={0.13} />}
    <path d={`M${x} -20 V${y}`} stroke={C.ink} strokeWidth={5} />
    <circle cx={x} cy={y + 44} r={18} fill={on ? C.yolk : C.ink2} stroke={C.ink} strokeWidth={4} />
    <path d={`M${x - 22} ${y} H${x + 22} L${x + 60} ${y + 42} H${x - 60}Z`} fill={C.ink2} stroke={C.ink} strokeWidth={5} />
  </svg>
);

// ------------------------------------------------------------------ the judgment paper (out.01)

export const JudgmentPaper: React.FC<{x: number; y: number; w: number; rot?: number; balance: number}> = ({x, y, w, rot = -2, balance}) => {
  const fs = w * 0.028;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        transform: `translate(-50%, -50%) rotate(${rot}deg)`,
        background: C.paper,
        border: outline(),
        boxShadow: hardShadow(14),
        padding: `${w * 0.05}px ${w * 0.07}px`,
        boxSizing: 'border-box',
        color: C.ink,
      }}
    >
      <div style={{fontFamily: FONT.legal, fontSize: fs * 1.1, color: C.ink2, textAlign: 'center'}}>SMALL CLAIMS COURT · KITCHEN DIVISION</div>
      <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: fs * 3.2, textAlign: 'center', lineHeight: 1.05, margin: `${fs * 0.6}px 0`}}>FINAL JUDGMENT</div>
      <div style={{fontFamily: FONT.legal, fontSize: fs * 1.5, textAlign: 'center', marginBottom: fs * 1.2}}>PLAINTIFF v. REFRIGERATOR</div>
      <div style={{fontFamily: FONT.legal, fontSize: fs * 1.15, lineHeight: 1.5}}>
        The defendant, one (1) refrigerator, shall pay the plaintiff the sum of <b>five dollars ($5.00)</b> plus interest,
        total <span style={{color: C.stamp, fontFamily: FONT.mono, fontWeight: 800}}>${balance.toFixed(2)}</span>. No more humming.
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: fs * 2.2}}>
        <div style={{fontFamily: FONT.legal, fontSize: fs, color: C.ink2}}>EXHIBIT A: I.O.U. (attached)</div>
        <div style={{position: 'relative', width: w * 0.34, borderTop: outline(3), paddingTop: fs * 0.3, fontFamily: FONT.legal, fontSize: fs, textAlign: 'center'}}>
          Hon. Steve, presiding
          <div style={{position: 'absolute', left: w * 0.1, top: -w * 0.13, width: w * 0.1, height: w * 0.1}}>
            <Steve x={w * 0.05} y={w * 0.1} size={w * 0.1} mood="stare" tag={false} />
          </div>
        </div>
      </div>
    </div>
  );
};

// A giant rubber stamp descending and slamming at `slam` (0 hovering high .. 1 down), then `lift` (0..1) away.
export const GiantStamp: React.FC<{x: number; y: number; size: number; down: number}> = ({x, y, size, down}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size + 0.12 * size - (1 - down) * size * 1.1, width: size, height: size, zIndex: 75}}>
    <Glyph name="stamp" size={size} />
  </div>
);

// Face helper for gallery objects (position in the glyph box as fractions).
export const ObjFace: React.FC<{size: number; fx: number; fy: number; fs: number; mood: 'happy' | 'shocked' | 'stare' | 'shifty' | 'smug'; look?: number; talk?: number}> = ({size, fx, fy, fs, mood, look = 0, talk = 0}) => (
  <Face x={size * fx} y={size * fy} size={size * fs} mood={mood} look={look} talk={talk} />
);

export {StampMark};
