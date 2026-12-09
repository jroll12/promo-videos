// Local building blocks for the CCTV folder: things drawn inside a security feed (scene space is 1920x1080, the
// full-screen feed; the monitor-wall tiles draw the same scene scaled down).
import React from 'react';
import {C, FONT, SHAPE, outline, hardShadow, ColorName} from '../../lib/theme';
import {Glyph, GlyphName} from '../../lib/glyphs';
import {hash} from '../../lib/rng';

export const SW = 1920;
export const SH = 1080;

// A scene root: night room, optional floor band.
export const Room: React.FC<{floor?: number; floorColor?: ColorName; children?: React.ReactNode}> = ({floor, floorColor = 'ink2', children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, background: C.night, overflow: 'hidden'}}>
    {floor !== undefined && (
      <div style={{position: 'absolute', left: -20, top: floor, width: SW + 40, height: SH - floor + 20, background: C[floorColor], borderTop: outline(6)}} />
    )}
    {children}
  </div>
);

// A glyph placed by its top-left corner.
export const GAt: React.FC<{name: GlyphName; x: number; y: number; size: number; pose?: number; rot?: number; origin?: string}> = ({name, x, y, size, pose = 0, rot = 0, origin = '50% 50%'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: size, height: size, transform: `rotate(${rot}deg)`, transformOrigin: origin}}>
    <Glyph name={name} size={size} pose={pose} />
  </div>
);

// Soft cold/warm light pool (opacity allowed for light).
export const Light: React.FC<{x: number; y: number; rx: number; ry: number; color?: ColorName; opacity?: number}> = ({x, y, rx, ry, color = 'frost', opacity = 0.1}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', background: C[color], opacity}} />
);

// CCTV caption strip, bottom-left of the feed: the key words of the line, in the case's typewriter face.
export const Caption: React.FC<{text: string; size?: number}> = ({text, size = 56}) => (
  <div
    style={{
      position: 'absolute',
      left: 44,
      bottom: 40,
      maxWidth: 1420,
      background: C.paper,
      border: outline(),
      boxShadow: hardShadow(8),
      padding: `${size * 0.16}px ${size * 0.4}px`,
      fontFamily: FONT.legal,
      fontSize: size,
      lineHeight: 1.05,
      color: C.ink,
      whiteSpace: 'nowrap',
      zIndex: 20,
    }}
  >
    {text}
  </div>
);

// Motion-detection box: yolk corner brackets with a mono label chip inside the top-left corner.
export const MotionBox: React.FC<{x: number; y: number; w: number; h: number; label: string; color?: ColorName}> = ({x, y, w, h, label, color = 'yolk'}) => {
  const k = 80;
  const b = 10;
  const col = C[color];
  const corner = (cx: number, cy: number, sides: React.CSSProperties) => (
    <div style={{position: 'absolute', left: cx, top: cy, width: k, height: k, boxSizing: 'border-box', ...sides}} />
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: 15}}>
      {corner(0, 0, {borderTop: `${b}px solid ${col}`, borderLeft: `${b}px solid ${col}`})}
      {corner(w - k, 0, {borderTop: `${b}px solid ${col}`, borderRight: `${b}px solid ${col}`})}
      {corner(0, h - k, {borderBottom: `${b}px solid ${col}`, borderLeft: `${b}px solid ${col}`})}
      {corner(w - k, h - k, {borderBottom: `${b}px solid ${col}`, borderRight: `${b}px solid ${col}`})}
      <div
        style={{
          position: 'absolute',
          left: 20,
          top: 20,
          background: col,
          border: outline(4),
          padding: '4px 14px',
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: 38,
          color: C.ink,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
    </div>
  );
};

// Thought bubble: paper cloud with three trailing dots toward (tx, ty). `pop` 0..1+ scales it in.
export const ThoughtBubble: React.FC<{x: number; y: number; w: number; h: number; tx: number; ty: number; pop?: number; size?: number; children?: React.ReactNode}> = ({
  x,
  y,
  w,
  h,
  tx,
  ty,
  pop = 1,
  size = 64,
  children,
}) => {
  if (pop <= 0) return null;
  const ex = x;
  const ey = y + h / 2;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, zIndex: 25, pointerEvents: 'none'}}>
      {[0.3, 0.58, 0.82].map((p, i) => {
        const r = 16 + i * 10;
        const cx = tx + (ex - tx) * p;
        const cy = ty + (ey - ty) * p;
        return (
          <div key={i} style={{position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', background: C.paper, border: outline(), transform: `scale(${pop})`}} />
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: x - w / 2,
          top: y - h / 2,
          width: w,
          height: h,
          borderRadius: '50%',
          background: C.paper,
          border: outline(6),
          boxShadow: hardShadow(8),
          transform: `scale(${pop})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          fontFamily: FONT.display,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1,
          color: C.ink,
          textTransform: 'uppercase',
          boxSizing: 'border-box',
          padding: '0 6%',
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Paper sign / plate with typed text.
export const Plate: React.FC<{x: number; y: number; text: string; size?: number; rot?: number; bg?: ColorName; font?: 'legal' | 'mono' | 'display'}> = ({x, y, text, size = 44, rot = 0, bg = 'paper', font = 'legal'}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${rot}deg)`,
      background: C[bg],
      border: outline(5),
      borderRadius: SHAPE.radiusSmall,
      padding: `${size * 0.14}px ${size * 0.36}px`,
      fontFamily: FONT[font],
      fontWeight: font === 'legal' ? 400 : 800,
      fontSize: size,
      lineHeight: 1.05,
      color: C.ink,
      whiteSpace: 'nowrap',
      zIndex: 12,
    }}
  >
    {text}
  </div>
);

// TV static: horizontal noise bars, a fresh pattern every frame (deterministic from the frame).
export const Static: React.FC<{frame: number; seed?: number; bars?: number}> = ({frame, seed = 1, bars = 18}) => {
  const cols = [C.paper, C.ink2, C.frost, C.ink, C.paper2];
  return (
    <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={0} y={0} width={SW} height={SH} fill={C.ink2} />
      {Array.from({length: bars}, (_, i) => {
        const s = seed * 131 + frame * 7;
        const y = hash(s, i) * SH;
        const h = 10 + hash(s + 1, i) * 90;
        const x = (hash(s + 2, i) - 0.3) * SW;
        const w = SW * (0.3 + hash(s + 3, i) * 0.9);
        return <rect key={i} x={x} y={y} width={w} height={h} fill={cols[Math.floor(hash(s + 4, i) * cols.length)]} />;
      })}
    </svg>
  );
};

// A simple music note (scene px).
export const Note: React.FC<{x: number; y: number; size?: number; opacity?: number; rot?: number}> = ({x, y, size = 90, opacity = 1, rot = 0}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52" style={{position: 'absolute', left: x, top: y, opacity, transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
    <path d="M26 6 V38" stroke={C.ink} strokeWidth={4} />
    <path d="M26 6 Q34 10 36 20" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    <ellipse cx={18} cy={40} rx={10} ry={8} fill={C.yolk} stroke={C.ink} strokeWidth={4} transform="rotate(-20 18 40)" />
  </svg>
);
