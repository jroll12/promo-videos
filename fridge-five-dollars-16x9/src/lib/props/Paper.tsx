// The paperwork of the case: receipts, the five-dollar bill, rubber stamps, magnet letters, sticky notes,
// polaroid evidence photos, CCTV frames, case-file title cards, and the debt ticker HUD.
import React from 'react';
import {C, FONT, SHAPE, hardShadow, outline, ColorName} from '../theme';
import {hash} from '../rng';
import {FPS} from '../../data/timing';
import {balanceAt, daysOverdueAt, receiptsAt} from '../../data/contract';

// ------------------------------------------------------------------ magnet letters

const MAGNET_COLORS: ColorName[] = ['stamp', 'yolk', 'cash', 'plum', 'frost'];
export const MagnetLetters: React.FC<{text: string; size?: number; seed?: number; gap?: number}> = ({text, size = 64, seed = 1, gap = 0.1}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * gap, whiteSpace: 'nowrap'}}>
    {text.split('').map((ch, i) =>
      ch === ' ' ? (
        <span key={i} style={{width: size * 0.4}} />
      ) : (
        <span
          key={i}
          style={{
            display: 'inline-block',
            fontFamily: FONT.display,
            fontWeight: 800,
            fontSize: size,
            lineHeight: 1,
            color: C[MAGNET_COLORS[Math.floor(hash(seed, i) * MAGNET_COLORS.length)]],
            WebkitTextStroke: `${Math.max(2, size * 0.06)}px ${C.ink}`,
            paintOrder: 'stroke fill',
            transform: `rotate(${(hash(seed + 3, i) - 0.5) * 18}deg) translateY(${(hash(seed + 5, i) - 0.5) * size * 0.15}px)`,
            textShadow: `${size * 0.05}px ${size * 0.06}px 0 ${C.ink}`,
          }}
        >
          {ch}
        </span>
      ),
    )}
  </div>
);

// ------------------------------------------------------------------ receipt

export type ReceiptLine = {label: string; amount?: string};
// A long thermal receipt. `unroll` 0..1 prints it top to bottom (lines appear as it unrolls).
export const Receipt: React.FC<{
  x: number;
  y: number;
  width?: number;
  title?: string;
  lines?: ReceiptLine[];
  total?: string;
  rot?: number;
  unroll?: number;
  scale?: number;
  stampText?: string; // optional red stamp across it
}> = ({x, y, width = 320, title = 'KITCHEN MART', lines = [], total, rot = 0, unroll = 1, scale = 1, stampText}) => {
  const lineH = width * 0.11;
  const full = width * 0.5 + lines.length * lineH + (total ? lineH * 1.8 : 0) + width * 0.2;
  const h = full * Math.max(0.05, unroll);
  const shown = Math.floor(lines.length * unroll + 1e-6);
  const fs = width * 0.068;
  return (
    <div style={{position: 'absolute', left: x, top: y, width, height: h, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: 'top center', overflow: 'hidden'}}>
      <div
        style={{
          width,
          height: full,
          background: C.paper,
          border: outline(SHAPE.thin),
          boxSizing: 'border-box',
          padding: `${width * 0.07}px ${width * 0.08}px`,
          fontFamily: FONT.mono,
          fontSize: fs,
          color: C.ink,
          clipPath: 'polygon(0 0,100% 0,100% calc(100% - 10px),95% 100%,90% calc(100% - 10px),85% 100%,80% calc(100% - 10px),75% 100%,70% calc(100% - 10px),65% 100%,60% calc(100% - 10px),55% 100%,50% calc(100% - 10px),45% 100%,40% calc(100% - 10px),35% 100%,30% calc(100% - 10px),25% 100%,20% calc(100% - 10px),15% 100%,10% calc(100% - 10px),5% 100%,0 calc(100% - 10px))',
        }}
      >
        <div style={{textAlign: 'center', fontWeight: 800, fontSize: fs * 1.3, marginBottom: fs * 0.3}}>{title}</div>
        <div style={{textAlign: 'center', fontSize: fs * 0.8, color: C.ink2, marginBottom: fs * 0.8}}>{'*'.repeat(22)}</div>
        {lines.slice(0, shown).map((l, i) => (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', height: lineH}}>
            <span>{l.label}</span>
            <span>{l.amount ?? ''}</span>
          </div>
        ))}
        {total && unroll > 0.95 && (
          <div style={{display: 'flex', justifyContent: 'space-between', borderTop: `${fs * 0.15}px dashed ${C.ink}`, paddingTop: fs * 0.4, fontWeight: 800, fontSize: fs * 1.2}}>
            <span>TOTAL</span>
            <span>{total}</span>
          </div>
        )}
      </div>
      {stampText && unroll > 0.95 && <StampMark x={width / 2} y={full * 0.55} text={stampText} size={width * 0.16} rot={-14} />}
    </div>
  );
};

// ------------------------------------------------------------------ five-dollar bill (big, detailed)

export const FiveBill: React.FC<{x: number; y: number; width?: number; rot?: number; flip?: number; face?: boolean}> = ({x, y, width = 420, rot = 0, flip = 1, face = false}) => {
  const h = width * 0.43;
  return (
    <div style={{position: 'absolute', left: x, top: y, width, height: h, transform: `translate(-50%, -50%) rotate(${rot}deg) scaleY(${flip})`}}>
      <svg width={width} height={h} viewBox="0 0 420 180">
        <rect x={4} y={4} width={412} height={172} rx={14} fill={C.cash} stroke={C.ink} strokeWidth={7} />
        <rect x={20} y={20} width={380} height={140} rx={8} fill="none" stroke={C.paper} strokeWidth={4} strokeDasharray="2 8" />
        <ellipse cx={210} cy={90} rx={58} ry={64} fill={C.paper} stroke={C.ink} strokeWidth={5} />
        {face ? (
          <g>
            <circle cx={190} cy={82} r={7} fill={C.ink} />
            <circle cx={230} cy={82} r={7} fill={C.ink} />
            <path d="M190 112 Q210 124 230 112" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          </g>
        ) : (
          <text x={210} y={118} textAnchor="middle" fontFamily="Bricolage" fontWeight={800} fontSize={84} fill={C.cash}>5</text>
        )}
        {[
          [52, 62],
          [368, 62],
          [52, 152],
          [368, 152],
        ].map(([cx, cy], i) => (
          <text key={i} x={cx} y={cy} textAnchor="middle" fontFamily="Bricolage" fontWeight={800} fontSize={40} fill={C.paper}>5</text>
        ))}
        <text x={210} y={30} textAnchor="middle" fontFamily="Special Elite" fontSize={16} fill={C.paper}>FIVE DOLLARS · OWED</text>
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ rubber stamp mark

// A rubber-stamp impression. `slam` 0..1: drops in from 2.2x scale and lands with a jolt at 1.
export const StampMark: React.FC<{x: number; y: number; text: string; size?: number; rot?: number; color?: ColorName; slam?: number}> = ({
  x,
  y,
  text,
  size = 80,
  rot = -12,
  color = 'stamp',
  slam = 1,
}) => {
  if (slam <= 0) return null;
  const sc = slam < 1 ? 2.2 - 1.2 * slam * slam : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`,
        opacity: slam < 1 ? 0.4 + 0.6 * slam : 0.92,
        border: `${size * 0.1}px solid ${C[color]}`,
        borderRadius: size * 0.16,
        padding: `${size * 0.08}px ${size * 0.28}px`,
        fontFamily: FONT.display,
        fontWeight: 800,
        fontStretch: '80%',
        fontSize: size,
        lineHeight: 1,
        letterSpacing: size * 0.04,
        color: C[color],
        whiteSpace: 'nowrap',
        textTransform: 'uppercase',
        zIndex: 70,
      }}
    >
      {text}
    </div>
  );
};

// ------------------------------------------------------------------ sticky note

export const StickyNote: React.FC<{x: number; y: number; text: string; size?: number; rot?: number; color?: ColorName}> = ({x, y, text, size = 220, rot = -4, color = 'yolk'}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: size,
      minHeight: size * 0.9,
      transform: `translate(-50%, -50%) rotate(${rot}deg)`,
      background: C[color],
      border: outline(SHAPE.thin + 1),
      boxShadow: hardShadow(6),
      boxSizing: 'border-box',
      padding: size * 0.1,
      fontFamily: FONT.legal,
      fontSize: size * 0.15,
      lineHeight: 1.15,
      color: C.ink,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
    }}
  >
    {text}
  </div>
);

// ------------------------------------------------------------------ polaroid (evidence photo)

// Polaroid evidence photo. Children are drawn inside the photo area (w x w*0.82, origin top-left, overflow hidden).
// `tag` is an evidence label ("EXHIBIT C"); `caption` handwritten-style text in the bottom strip.
export const Polaroid: React.FC<{
  x: number;
  y: number;
  w?: number;
  rot?: number;
  caption?: string;
  tag?: string;
  pin?: boolean;
  bg?: ColorName;
  scale?: number;
  children?: React.ReactNode;
}> = ({x, y, w = 420, rot = 0, caption, tag, pin = true, bg = 'night', scale = 1, children}) => {
  const ph = w * 0.82;
  const pad = w * 0.06;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w + pad * 2,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
        background: C.paper,
        border: outline(SHAPE.thin),
        boxShadow: hardShadow(8),
        padding: `${pad}px ${pad}px 0`,
        boxSizing: 'content-box',
      }}
    >
      <div style={{position: 'relative', width: w, height: ph, background: C[bg], border: outline(SHAPE.thin), overflow: 'hidden', boxSizing: 'border-box'}}>{children}</div>
      <div style={{height: w * 0.2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.legal, fontSize: w * 0.07, color: C.ink, textAlign: 'center', lineHeight: 1}}>
        {caption}
      </div>
      {pin && <div style={{position: 'absolute', left: '50%', top: -w * 0.03, width: w * 0.07, height: w * 0.07, marginLeft: -w * 0.035, borderRadius: '50%', background: C.stamp, border: outline(SHAPE.thin)}} />}
      {tag && (
        <div style={{position: 'absolute', right: -w * 0.05, top: w * 0.05, transform: 'rotate(8deg)', background: C.yolk, border: outline(SHAPE.thin), padding: `${w * 0.01}px ${w * 0.03}px`, fontFamily: FONT.legal, fontSize: w * 0.05, color: C.ink}}>
          {tag}
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ CCTV frame

// A security-camera feed: dark frame, CAM label, blinking REC, running timestamp from the frame, scanlines.
export const CCTVFrame: React.FC<{x: number; y: number; w: number; h: number; cam: string; frame: number; children?: React.ReactNode; tint?: ColorName; clockStart?: number}> = ({
  x,
  y,
  w,
  h,
  cam,
  frame,
  children,
  tint = 'night',
  clockStart = 3 * 3600 + 14 * 60,
}) => {
  const secs = clockStart + Math.floor(frame / FPS);
  const ts = `${String(Math.floor(secs / 3600) % 24).padStart(2, '0')}:${String(Math.floor(secs / 60) % 60).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const fs = Math.max(14, h * 0.06);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: C[tint], border: outline(), boxSizing: 'border-box', overflow: 'hidden'}}>
      {children}
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: Math.floor(h / 6)}, (_, i) => (
          <rect key={i} x={0} y={i * 6} width={w} height={2} fill={C.ink} opacity={0.12} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: fs * 0.6, top: fs * 0.5, fontFamily: FONT.mono, fontWeight: 700, fontSize: fs, color: C.paper}}>{cam}</div>
      <div style={{position: 'absolute', right: fs * 0.6, top: fs * 0.5, display: 'flex', alignItems: 'center', gap: fs * 0.4, fontFamily: FONT.mono, fontWeight: 700, fontSize: fs, color: C.paper}}>
        <div style={{width: fs * 0.7, height: fs * 0.7, borderRadius: '50%', background: C.stamp, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.2}} />
        REC
      </div>
      <div style={{position: 'absolute', right: fs * 0.6, bottom: fs * 0.5, fontFamily: FONT.mono, fontWeight: 700, fontSize: fs, color: C.paper}}>{ts}</div>
    </div>
  );
};

// ------------------------------------------------------------------ case file title card

export const CaseFile: React.FC<{x: number; y: number; w?: number; rot?: number; caseNo?: string; title: string; sub?: string; children?: React.ReactNode}> = ({
  x,
  y,
  w = 900,
  rot = -2,
  caseNo = 'CASE NO. 5-BUCKS',
  title,
  sub,
  children,
}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%, -50%) rotate(${rot}deg)`}}>
    <div style={{width: w * 0.32, height: w * 0.06, marginLeft: w * 0.04, background: C.paper2, border: outline(), borderBottom: 'none', borderRadius: `${SHAPE.radiusSmall}px ${SHAPE.radiusSmall}px 0 0`, fontFamily: FONT.legal, fontSize: w * 0.028, color: C.ink, display: 'flex', alignItems: 'center', paddingLeft: w * 0.02, boxSizing: 'border-box'}}>
      {caseNo}
    </div>
    <div style={{background: C.paper2, border: outline(), boxShadow: hardShadow(), padding: w * 0.05, boxSizing: 'border-box'}}>
      <div style={{fontFamily: FONT.legal, fontSize: w * 0.032, color: C.ink2, marginBottom: w * 0.02}}>SMALL CLAIMS COURT · KITCHEN DIVISION</div>
      <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: w * 0.075, lineHeight: 1, color: C.ink}}>{title}</div>
      {sub && <div style={{fontFamily: FONT.legal, fontSize: w * 0.04, color: C.ink, marginTop: w * 0.025}}>{sub}</div>}
      {children}
    </div>
  </div>
);

// ------------------------------------------------------------------ debt ticker HUD

// The running case status, screen space. Values come from the contract, so every section shows the same numbers.
// Place it where your layout has room; default bottom-right.
export const DebtTicker: React.FC<{frame: number; x?: number; y?: number; scale?: number}> = ({frame, x = 1880, y = 1040, scale = 1}) => {
  const days = daysOverdueAt(frame);
  const bal = balanceAt(frame);
  const rec = receiptsAt(frame);
  const row = (k: string, v: string, hot = false) => (
    <div style={{display: 'flex', justifyContent: 'space-between', gap: 26}}>
      <span style={{color: C.ink2}}>{k}</span>
      <span style={{color: hot ? C.stamp : C.ink, fontWeight: 800}}>{v}</span>
    </div>
  );
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-100%, -100%) scale(${scale})`,
        transformOrigin: 'bottom right',
        background: C.paper,
        border: outline(SHAPE.thin + 1),
        boxShadow: hardShadow(6),
        borderRadius: SHAPE.radiusSmall,
        padding: '10px 18px',
        fontFamily: FONT.mono,
        fontSize: 22,
        minWidth: 300,
        zIndex: 80,
      }}
    >
      {row('OWED BY', 'FRIDGE')}
      {row('BALANCE', `$${bal.toFixed(2)}`, true)}
      {days !== null && row('DAYS LATE', String(days), true)}
      {rec > 0 && row('RECEIPTS', rec >= 99 ? '99+' : String(rec))}
    </div>
  );
};
