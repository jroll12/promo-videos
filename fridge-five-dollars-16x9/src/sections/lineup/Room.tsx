// Local set and props for the bridge: the police line-up room (wall, height chart, overhead lights, floor marks),
// the mugshot placard, a "suspect" (any glyph as a head on a placard body with stick arms and legs), the fridge and
// Steve as suspects, the spotlight overlay, and small extras (alarm clock, hairbrush, sparkles, Zs).
import React from 'react';
import {C, FONT, SHAPE, outline, hardShadow} from '../../lib/theme';
import {Glyph, GlyphName, Face, Mood} from '../../lib/glyphs';
import {Fridge, Steve} from '../../lib/props';
import {FLOOR_Y} from '../../data/contract';

export const FY = FLOOR_Y;
export const ROOM = {x0: -1000, x1: 3800, y0: -1000, y1: 2000};
// Suspect body: legs, placard, head (glyph) sizes in world px.
export const LEG = 95;
export const PW = 270;
export const PH = 135;
export const HEAD = 320;
export const PLACARD_TOP = FY - LEG - PH;

// The four line-up slots, then Steve's spot, then the fridge's spot at the end of the line.
export const SLOTS = [430, 810, 1190, 1570];
export const STEVE_X = 1920;
export const FRIDGE_X = 2360;
export const FRIDGE_H = 680;

// ------------------------------------------------------------------ the room

export type Light = {x: number; on: number};

const CHART_XS = [-660, -240, 140, 540, 960, 1380, 1800, 2220, 2640, 3060, 3480];

export const LineupRoom: React.FC<{lights?: Light[]; sign?: string; signAt?: [number, number]; marks?: {x: number; label: string}[]; children?: React.ReactNode}> = ({
  lights = [],
  sign,
  signAt = [420, 210],
  marks = [],
  children,
}) => {
  const w = ROOM.x1 - ROOM.x0;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
      <svg width={w} height={ROOM.y1 - ROOM.y0} viewBox={`${ROOM.x0} ${ROOM.y0} ${w} ${ROOM.y1 - ROOM.y0}`} style={{position: 'absolute', left: ROOM.x0, top: ROOM.y0, overflow: 'visible'}}>
        <rect x={ROOM.x0} y={ROOM.y0} width={w} height={FY - ROOM.y0} fill={C.night} />
        {/* height chart: a line per foot (100 px), a thin line per half foot */}
        {Array.from({length: 9}, (_, k) => (
          <g key={k}>
            <path d={`M${ROOM.x0} ${FY - (k + 1) * 100} H${ROOM.x1}`} stroke={C.paper2} strokeWidth={4} opacity={0.75} />
            <path d={`M${ROOM.x0} ${FY - (k + 0.5) * 100} H${ROOM.x1}`} stroke={C.paper2} strokeWidth={2} opacity={0.3} />
          </g>
        ))}
        {CHART_XS.map((x) =>
          Array.from({length: 8}, (_, k) => (
            <text key={`${x}-${k}`} x={x} y={FY - (k + 1) * 100 - 10} fontFamily={FONT.mono} fontWeight={700} fontSize={30} fill={C.paper2} opacity={0.85}>
              {`${k + 1}'`}
            </text>
          )),
        )}
        {/* overhead light cones (harsh, hard-edged) */}
        {lights.map((l, i) =>
          l.on > 0.01 ? (
            <g key={i} opacity={l.on}>
              <path d={`M${l.x - 60} 20 L${l.x + 60} 20 L${l.x + 230} ${FY} L${l.x - 230} ${FY}Z`} fill={C.yolk} opacity={0.16} />
              <ellipse cx={l.x} cy={FY + 30} rx={240} ry={40} fill={C.yolk} opacity={0.3} />
            </g>
          ) : null,
        )}
        {/* floor */}
        <rect x={ROOM.x0} y={FY} width={w} height={ROOM.y1 - FY} fill={C.ink} />
        <path d={`M${ROOM.x0} ${FY} H${ROOM.x1}`} stroke={C.ink2} strokeWidth={8} />
        {marks.map((m) => (
          <text key={m.x} x={m.x} y={FY + 95} textAnchor="middle" fontFamily={FONT.mono} fontWeight={800} fontSize={54} fill={C.paper2} opacity={0.5}>
            {m.label}
          </text>
        ))}
        {/* ceiling fixtures */}
        {lights.map((l, i) => (
          <g key={`f${i}`}>
            <rect x={l.x - 80} y={-30} width={160} height={46} rx={6} fill={C.ink2} stroke={C.ink} strokeWidth={5} />
            <rect x={l.x - 60} y={14} width={120} height={10} rx={4} fill={l.on > 0.5 ? C.yolk : C.ink} stroke={C.ink} strokeWidth={3} />
          </g>
        ))}
      </svg>
      {sign && (
        <div
          style={{
            position: 'absolute',
            left: signAt[0],
            top: signAt[1],
            padding: '8px 22px',
            background: C.paper2,
            border: outline(SHAPE.thin + 1),
            borderRadius: SHAPE.radiusSmall,
            boxShadow: hardShadow(6),
            fontFamily: FONT.legal,
            fontSize: 34,
            color: C.ink,
            whiteSpace: 'nowrap',
          }}
        >
          {sign}
        </div>
      )}
      {children}
    </div>
  );
};

// ------------------------------------------------------------------ mugshot placard

export const Placard: React.FC<{x: number; y: number; w?: number; h?: number; num: string; name: string; rot?: number}> = ({x, y, w = PW, h = PH, num, name, rot = 0}) => {
  const nameSize = Math.min(h * 0.3, (w * 0.86) / (Math.max(4, name.length) * 0.6));
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y,
        width: w,
        height: h,
        background: C.ink,
        border: `${SHAPE.thin}px solid ${C.ink}`,
        boxShadow: `inset 0 0 0 ${h * 0.04}px ${C.paper2}`,
        borderRadius: SHAPE.radiusSmall,
        boxSizing: 'border-box',
        transform: `rotate(${rot}deg)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: h * 0.04,
        color: C.paper,
        lineHeight: 1,
      }}
    >
      <div style={{fontFamily: FONT.mono, fontSize: h * 0.11, color: C.paper2, letterSpacing: h * 0.01}}>KITCHEN P.D.</div>
      <div style={{fontFamily: FONT.legal, fontSize: nameSize, whiteSpace: 'nowrap'}}>{name}</div>
      <div style={{fontFamily: FONT.mono, fontWeight: 800, fontSize: h * 0.3, color: C.yolk}}>{num}</div>
    </div>
  );
};

// ------------------------------------------------------------------ stick arms and legs

const Limbs: React.FC<{armFrom: number; armY: number; top: number; w: number; h: number; legs?: boolean}> = ({armFrom, armY, top, w, h, legs = true}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
    <g fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * armFrom} ${armY} L${s * (w / 2 + 26)} ${top + 10} L${s * (w / 2 - 6)} ${top + h * 0.3}`} />
      ))}
      {legs &&
        [-1, 1].map((s) => <path key={`l${s}`} d={`M${s * w * 0.2} ${top + h - 4} L${s * w * 0.22} -8`} />)}
    </g>
    {[-1, 1].map((s) => (
      <circle key={`h${s}`} cx={s * (w / 2 - 6)} cy={top + h * 0.3} r={11} fill={C.paper2} stroke={C.ink} strokeWidth={4} />
    ))}
    {legs && [-1, 1].map((s) => <ellipse key={`f${s}`} cx={s * (w * 0.22 + 10)} cy={-6} rx={20} ry={9} fill={C.ink2} stroke={C.ink} strokeWidth={4} />)}
  </svg>
);

// ------------------------------------------------------------------ a suspect

export type SuspectSpec = {
  glyph: GlyphName;
  name: string;
  num: string;
  bottom: number; // lowest drawn y in the glyph's 64-unit box: planted on the placard
  face?: [number, number, number]; // face centre x, y and size, in glyph units
  pose?: number;
  scale?: number;
};

// A glyph standing in the line-up: head = glyph (with a face), body = placard held by stick arms, stick legs.
// (x) is the slot centre; feet on FY. `enter` 0..1 (overshoots) scales it up from the floor; `drop` lifts it.
export const Suspect: React.FC<{
  spec: SuspectSpec;
  x: number;
  enter?: number;
  drop?: number;
  mood?: Mood;
  look?: number;
  shake?: number; // head rotation in degrees
  pose?: number;
  headScale?: number;
  sleep?: boolean; // closed eyes instead of the face
}> = ({spec, x, enter = 1, drop = 0, mood = 'stare', look = 0, shake = 0, pose, headScale = 1, sleep = false}) => {
  if (enter <= 0) return null;
  const S = HEAD * (spec.scale ?? 1) * headScale;
  const top = -LEG - PH;
  const headBottom = top + 8;
  const f = spec.face;
  return (
    <div style={{position: 'absolute', left: x, top: FY - drop, width: 0, height: 0, transform: `scale(${enter})`, transformOrigin: '0 0'}}>
      <Limbs armFrom={S * 0.26} armY={headBottom - S * 0.16} top={top} w={PW} h={PH} />
      <div style={{position: 'absolute', left: -S / 2, top: headBottom - (S * spec.bottom) / 64, width: S, height: S, transformOrigin: `50% ${(spec.bottom / 64) * 100}%`, transform: `rotate(${shake}deg)`}}>
        <Glyph name={spec.glyph} size={S} pose={pose ?? spec.pose ?? 0} />
        {f && !sleep && <Face x={(f[0] / 64) * S} y={(f[1] / 64) * S} size={(f[2] / 64) * S} mood={mood} look={look} />}
        {f && sleep && <SleepFace x={(f[0] / 64) * S} y={(f[1] / 64) * S} size={(f[2] / 64) * S} />}
      </div>
      <Limbs armFrom={S * 0.26} armY={headBottom - S * 0.16} top={top} w={PW} h={PH} legs={false} />
      <Placard x={0} y={top} num={spec.num} name={spec.name} />
      {/* hands over the placard edges */}
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        {[-1, 1].map((s) => (
          <circle key={s} cx={s * (PW / 2 - 6)} cy={top + PH * 0.3} r={11} fill={C.paper2} stroke={C.ink} strokeWidth={4} />
        ))}
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ the fridge as suspect #5

export const FridgeSuspect: React.FC<{
  x: number;
  frame: number;
  height?: number;
  mood?: Mood;
  look?: number;
  hum: number;
  sweat?: number;
  lean?: number;
  squash?: number;
  shrink?: number; // whole-suspect scale from the feet
}> = ({x, frame, height = FRIDGE_H, mood = 'shifty', look = 0, hum, sweat = 0, lean = 0, squash = 0, shrink = 1}) => {
  const fw = (400 / 760) * height;
  const pw = fw * 0.78;
  const ph = height * 0.18;
  const top = -height + height * 0.64;
  return (
    <div style={{position: 'absolute', left: x, top: FY, width: 0, height: 0, transform: `scale(${shrink})`, transformOrigin: '0 0'}}>
      <Fridge x={0} y={0} height={height} frame={frame} mood={mood} look={look} hum={hum} sweat={sweat} lean={lean} squash={squash} magnets="IOU" note="" />
      <Limbs armFrom={fw * 0.47} armY={-height * 0.48} top={top} w={pw} h={ph} legs={false} />
      <Placard x={0} y={top} w={pw} h={ph} num="No. 5" name="REFRIGERATOR" />
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        {[-1, 1].map((s) => (
          <circle key={s} cx={s * (pw / 2 - 6)} cy={top + ph * 0.3} r={12} fill={C.paper2} stroke={C.ink} strokeWidth={4} />
        ))}
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ Steve, also in the line-up, holding "??"

export const SteveSuspect: React.FC<{x: number; look?: number; mood?: Mood; size?: number}> = ({x, look = 0, mood = 'stare', size = 230}) => {
  const top = -LEG - PH;
  return (
    <div style={{position: 'absolute', left: x, top: FY, width: 0, height: 0}}>
      <Limbs armFrom={size * 0.36} armY={top - size * 0.2} top={top} w={PW} h={PH} />
      <Steve x={0} y={top + 10} size={size} mood={mood} look={look} />
      <Placard x={0} y={top} num="??" name="???" />
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        {[-1, 1].map((s) => (
          <circle key={s} cx={s * (PW / 2 - 6)} cy={top + PH * 0.3} r={11} fill={C.paper2} stroke={C.ink} strokeWidth={4} />
        ))}
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ spotlight (world space)

// Darkens the room except an elliptical pool and its beam from the ceiling. Uses an SVG mask (no filters).
export const Spotlight: React.FC<{x: number; cy: number; rx: number; ry: number; dark?: number; id?: string}> = ({x, cy, rx, ry, dark = 0.72, id = 'lineup-spot'}) => {
  const w = ROOM.x1 - ROOM.x0;
  const beam = `M${x - 50} ${ROOM.y0} L${x + 50} ${ROOM.y0} L${x + rx * 0.95} ${cy} L${x - rx * 0.95} ${cy}Z`;
  return (
    <svg width={w} height={ROOM.y1 - ROOM.y0} viewBox={`${ROOM.x0} ${ROOM.y0} ${w} ${ROOM.y1 - ROOM.y0}`} style={{position: 'absolute', left: ROOM.x0, top: ROOM.y0, zIndex: 40}}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={ROOM.x0} y={ROOM.y0} width={w} height={ROOM.y1 - ROOM.y0}>
          <rect x={ROOM.x0} y={ROOM.y0} width={w} height={ROOM.y1 - ROOM.y0} fill={C.paper} />
          <path d={beam} fill={C.ink2} />
          <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill={C.ink} />
          <ellipse cx={x} cy={FY + 20} rx={rx * 1.1} ry={46} fill={C.ink} />
        </mask>
      </defs>
      <rect x={ROOM.x0} y={ROOM.y0} width={w} height={ROOM.y1 - ROOM.y0} fill={C.ink} opacity={dark} mask={`url(#${id})`} />
      <path d={beam} fill={C.yolk} opacity={0.1} />
      <ellipse cx={x} cy={FY + 20} rx={rx * 1.1} ry={46} fill={C.yolk} opacity={0.28} />
    </svg>
  );
};

// ------------------------------------------------------------------ small extras

// Alarm clock, 64-unit box like the library glyphs. `ring` 0..1 shakes it and draws ring marks.
export const AlarmClock: React.FC<{size?: number; ring?: number; t?: number}> = ({size = 120, ring = 0, t = 0}) => {
  const rot = ring > 0 ? Math.sin(t * 2.6) * 12 * ring : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{overflow: 'visible', display: 'block'}}>
      <g transform={`rotate(${rot} 32 58)`} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
        <circle cx={16} cy={14} r={8} fill={C.yolk} />
        <circle cx={48} cy={14} r={8} fill={C.yolk} />
        <path d="M18 54 L12 62 M46 54 L52 62" strokeWidth={4} />
        <circle cx={32} cy={36} r={22} fill={C.stamp} />
        <circle cx={32} cy={36} r={15} fill={C.paper} />
        <path d="M32 36 V26 M32 36 L39 40" strokeWidth={3} />
        <path d="M28 10 H36 V14 H28Z" fill={C.ink2} />
      </g>
      {ring > 0.05 && (
        <g fill="none" stroke={C.yolk} strokeWidth={4} strokeLinecap="round" opacity={ring}>
          <path d="M2 8 Q-6 22 2 34" />
          <path d="M-8 4 Q-18 22 -8 40" />
          <path d="M62 8 Q70 22 62 34" />
          <path d="M72 4 Q82 22 72 40" />
        </g>
      )}
    </svg>
  );
};

// A hairbrush, drawn along local "up" (handle at the origin, head away from it).
export const HairBrush: React.FC<{len?: number}> = ({len = 220}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g stroke={C.ink} strokeWidth={5} strokeLinejoin="round">
      <rect x={-12} y={-len * 0.55} width={24} height={len * 0.62} rx={12} fill={C.frost} />
      <rect x={-34} y={-len} width={68} height={len * 0.48} rx={22} fill={C.ink2} />
      {Array.from({length: 6}, (_, i) => (
        <path key={i} d={`M-34 ${-len + 14 + i * len * 0.07} H-56`} strokeWidth={4} />
      ))}
    </g>
  </svg>
);

// Four-point sparkle centred on (x, y).
export const Sparkle: React.FC<{x: number; y: number; r: number; color?: string}> = ({x, y, r, color = C.yolk}) =>
  r <= 0.5 ? null : (
    <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      <path
        d={`M0 ${-r} L${r * 0.22} ${-r * 0.22} L${r} 0 L${r * 0.22} ${r * 0.22} L0 ${r} L${-r * 0.22} ${r * 0.22} L${-r} 0 L${-r * 0.22} ${-r * 0.22}Z`}
        fill={color}
        stroke={C.ink}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </svg>
  );

// Closed sleeping eyes and a small snore mouth, for the lamp once it is off (the library Face has no fully closed eyes).
export const SleepFace: React.FC<{x: number; y: number; size: number; color?: string}> = ({x, y, size, color = C.paper}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <g fill="none" stroke={color} strokeWidth={size * 0.1} strokeLinecap="round">
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * size * 0.5 - size * 0.22} 0 Q${s * size * 0.5} ${size * 0.2} ${s * size * 0.5 + size * 0.22} 0`} />
      ))}
    </g>
    <ellipse cx={0} cy={size * 0.5} rx={size * 0.1} ry={size * 0.13} fill={color} />
  </svg>
);
