// The rest of the cast and the main set.
//   Steve     an egg with a "HELLO my name is STEVE" sticker. Nobody knows who Steve is. He turns up in the
//             background of every section, and in the final hook he is the judge.
//   Hand      the plaintiff (the singer) is only ever a hand in frame: pointing, fist, open, holding.
//   Kitchen   the night kitchen where the fridge lives.
import React from 'react';
import {C, FONT, SHAPE, outline} from '../theme';
import {Face, Mood} from '../glyphs';
import {FRIDGE_HOME, FLOOR_Y} from '../../data/contract';

// ------------------------------------------------------------------ Steve

export const Steve: React.FC<{x: number; y: number; size?: number; mood?: Mood; look?: number; talk?: number; judge?: boolean; rot?: number; tag?: boolean}> = ({
  x,
  y,
  size = 120,
  mood = 'stare',
  look = 0,
  talk = 0,
  judge = false,
  rot = 0,
  tag = true,
}) => {
  const w = size * 0.8;
  const h = size;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%'}}>
      <svg width={w} height={h} viewBox="0 0 80 100" style={{overflow: 'visible', position: 'absolute'}}>
        {judge && <path d="M2 100 C2 70 14 62 40 62 C66 62 78 70 78 100Z" fill={C.ink} />}
        <path d="M40 4 C60 4 74 36 74 58 C74 82 60 98 40 98 C20 98 6 82 6 58 C6 36 20 4 40 4Z" fill={C.paper} stroke={C.ink} strokeWidth={5} />
        {judge && (
          <g>
            {/* judge's wig */}
            {[14, 26, 54, 66].map((cx) => (
              <circle key={cx} cx={cx} cy={cx < 40 ? 40 : 40} r={9} fill={C.paper2} stroke={C.ink} strokeWidth={3} />
            ))}
            <path d="M18 24 C24 8 56 8 62 24" fill={C.paper2} stroke={C.ink} strokeWidth={3} />
            <path d="M28 82 L40 98 L52 82" fill={C.paper} stroke={C.ink} strokeWidth={3} />
          </g>
        )}
      </svg>
      <Face x={w * 0.5} y={h * 0.5} size={size * 0.16} mood={mood} look={look} talk={talk} />
      {tag && !judge && (
        <div
          style={{
            position: 'absolute',
            left: w * 0.08,
            top: h * 0.7,
            width: w * 0.84,
            background: C.yolk,
            border: `${Math.max(1.5, size * 0.02)}px solid ${C.ink}`,
            borderRadius: size * 0.03,
            textAlign: 'center',
            fontFamily: FONT.display,
            fontWeight: 800,
            lineHeight: 1,
            color: C.ink,
            transform: 'rotate(-4deg)',
          }}
        >
          <div style={{fontSize: size * 0.06, background: C.stamp, color: C.paper, padding: `${size * 0.008}px 0`}}>HELLO my name is</div>
          <div style={{fontSize: size * 0.13, padding: `${size * 0.01}px 0`}}>STEVE</div>
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ the plaintiff's hand

export type HandKind = 'point' | 'fist' | 'open' | 'hold';
// A cartoon hand in a sleeve. (x,y) is the wrist; the hand points along `rot` (0 = pointing up).
// `hold` draws `children` in the grip (e.g. a receipt or the bill), positioned at the palm.
export const Hand: React.FC<{x: number; y: number; size?: number; rot?: number; kind?: HandKind; sleeve?: string; children?: React.ReactNode}> = ({
  x,
  y,
  size = 260,
  rot = 0,
  kind = 'point',
  sleeve = C.plum,
  children,
}) => {
  const fingers =
    kind === 'point' ? (
      <g>
        <rect x={42} y={4} width={22} height={70} rx={11} fill={C.paper2} stroke={C.ink} strokeWidth={5} />
        <path d="M26 64 C16 64 16 84 26 84 M74 60 C84 60 84 80 74 80" fill={C.paper2} stroke={C.ink} strokeWidth={5} />
      </g>
    ) : kind === 'open' ? (
      <g>
        {[14, 34, 54, 74].map((fx, i) => (
          <rect key={fx} x={fx} y={10 + (i === 0 || i === 3 ? 12 : 0)} width={18} height={62} rx={9} fill={C.paper2} stroke={C.ink} strokeWidth={5} />
        ))}
      </g>
    ) : null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg)`, zIndex: 60}}>
      <svg width={size} height={size * 1.6} viewBox="0 0 100 160" style={{position: 'absolute', left: -size / 2, top: -size * 1.6 + size * 0.15, overflow: 'visible'}}>
        {fingers}
        {/* palm / fist */}
        <rect x={12} y={kind === 'fist' ? 30 : 60} width={76} height={kind === 'fist' ? 66 : 50} rx={kind === 'fist' ? 26 : 22} fill={C.paper2} stroke={C.ink} strokeWidth={5} />
        {kind === 'fist' && <path d="M26 46 H74 M26 62 H74" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />}
        {kind === 'hold' && <path d="M14 70 C4 60 4 46 16 44 L30 60" fill={C.paper2} stroke={C.ink} strokeWidth={5} />}
        {/* sleeve */}
        <path d="M8 104 H92 L96 160 H4Z" fill={sleeve} stroke={C.ink} strokeWidth={5} />
        <path d="M8 104 H92 V114 H8Z" fill={C.paper} stroke={C.ink} strokeWidth={4} />
      </svg>
      {children && <div style={{position: 'absolute', left: 0, top: -size * 1.05}}>{children}</div>}
    </div>
  );
};

// ------------------------------------------------------------------ the night kitchen

// Full 1920x1080 set: night wall, window with the moon, counter and cabinets on the left, checker floor, and an
// empty spot at FRIDGE_HOME for the fridge (draw <Fridge> yourself on top). `lamp` 0..1 warms the room.
export const Kitchen: React.FC<{frame: number; lamp?: number; moonHat?: boolean; children?: React.ReactNode}> = ({frame, lamp = 0, moonHat = false, children}) => {
  const tiles = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 14; c++)
      tiles.push(<rect key={`${r}-${c}`} x={c * 140 - (r % 2) * 70} y={FLOOR_Y + r * 40} width={70} height={40} fill={C.ink2} opacity={0.55} />);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: C.night, overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        {/* wall tiles */}
        {Array.from({length: 10}, (_, i) => (
          <path key={i} d={`M0 ${120 + i * 80} H1920`} stroke={C.ink} strokeWidth={2} opacity={0.18} />
        ))}
        {/* window */}
        <rect x={150} y={110} width={420} height={330} rx={SHAPE.radius} fill={C.ink} stroke={C.ink} strokeWidth={8} />
        <rect x={168} y={128} width={384} height={294} rx={10} fill={C.night} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={200 + ((i * 137) % 330)} cy={150 + ((i * 89) % 150)} r={i % 3 ? 3 : 4.5} fill={C.paper} opacity={0.5 + 0.5 * Math.abs(Math.sin(frame / 25 + i))} />
        ))}
        <path d="M470 170 A54 54 0 1 0 512 252 A42 42 0 1 1 470 170Z" fill={C.yolk} stroke={C.ink} strokeWidth={5} />
        {moonHat && <path d="M430 186 L468 150 L500 192Z" fill={C.plum} stroke={C.ink} strokeWidth={5} />}
        <path d="M360 128 V422 M168 275 H552" stroke={C.ink} strokeWidth={10} />
        {/* counter + cabinets */}
        <rect x={0} y={560} width={780} height={30} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
        <rect x={0} y={590} width={780} height={FLOOR_Y - 590} fill={C.ink2} stroke={C.ink} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={30 + i * 250} y={620} width={220} height={FLOOR_Y - 650} rx={10} fill={C.night} stroke={C.ink} strokeWidth={5} />
            <rect x={130 + i * 250} y={650} width={20} height={8} rx={4} fill={C.paper2} />
          </g>
        ))}
        {/* upper cabinets */}
        <rect x={620} y={70} width={300} height={190} rx={10} fill={C.ink2} stroke={C.ink} strokeWidth={6} />
        <path d="M770 70 V260" stroke={C.ink} strokeWidth={5} />
        {/* floor */}
        <rect x={0} y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill={C.night} />
        {tiles}
        <path d={`M0 ${FLOOR_Y} H1920`} stroke={C.ink} strokeWidth={6} />
        {/* the fridge's cold glow on the wall and floor */}
        <ellipse cx={FRIDGE_HOME.x} cy={FLOOR_Y} rx={420} ry={60} fill={C.frost} opacity={0.12} />
        {lamp > 0 && <rect x={0} y={0} width={1920} height={1080} fill={C.yolk} opacity={0.12 * lamp} />}
      </svg>
      {children}
    </div>
  );
};

export const FONT_LEGAL = FONT.legal;
export const OUTLINE = outline;
