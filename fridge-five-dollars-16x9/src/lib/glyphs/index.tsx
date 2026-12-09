// Flat household objects, 64x64 viewBox, ink outline, palette fills: every object the lyrics name, plus the case
// props. Sections compose these (scale, rotate, animate via `pose`) and may give any of them a face with <Face>.
// Never restyle them; if an object is missing, draw it locally in the same manner (one fill, ink outline, one detail).
import React from 'react';
import {C} from '../theme';

const S = {stroke: C.ink, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
type Draw = (pose: number) => React.ReactNode; // pose 0..1: per-glyph animation (open, wag, spin, bounce...)

const G: Record<string, Draw> = {
  // ---------------------------------------------------------------- case props
  receipt: () => (
    <g {...S}>
      <path d="M14 4 H50 V60 L45 56 L40 60 L35 56 L30 60 L25 56 L20 60 L14 56Z" fill={C.paper} />
      <path d="M20 14 H44 M20 22 H38 M20 30 H44" strokeWidth={2.5} stroke={C.ink2} />
      <path d="M20 44 H30 M36 44 H44" strokeWidth={3.5} />
    </g>
  ),
  bill: () => (
    <g {...S}>
      <rect x={2} y={16} width={60} height={32} rx={4} fill={C.cash} />
      <rect x={8} y={21} width={48} height={22} rx={2} fill="none" stroke={C.paper} strokeWidth={2} />
      <circle cx={32} cy={32} r={8} fill={C.paper} strokeWidth={2.5} />
      <text x={32} y={37} textAnchor="middle" fontSize={13} fontWeight={800} fill={C.cash} stroke="none" fontFamily="Bricolage">5</text>
      <text x={12} y={31} fontSize={9} fontWeight={800} fill={C.paper} stroke="none" fontFamily="Bricolage">5</text>
      <text x={47} y={42} fontSize={9} fontWeight={800} fill={C.paper} stroke="none" fontFamily="Bricolage">5</text>
    </g>
  ),
  coin: (p) => (
    <g {...S} transform={`translate(32 32) scale(${Math.cos(p * Math.PI * 2) || 0.05} 1) translate(-32 -32)`}>
      <circle cx={32} cy={32} r={22} fill={C.yolk} />
      <circle cx={32} cy={32} r={15} fill="none" strokeWidth={2.5} />
      <text x={32} y={39} textAnchor="middle" fontSize={20} fontWeight={800} fill={C.ink} stroke="none" fontFamily="Bricolage">¢</text>
    </g>
  ),
  calendar: (p) => (
    <g {...S}>
      <rect x={8} y={12} width={48} height={46} rx={6} fill={C.paper} />
      <path d="M8 18 a6 6 0 0 1 6 -6 H50 a6 6 0 0 1 6 6 V24 H8Z" fill={C.stamp} />
      <path d="M20 6 V16 M44 6 V16" />
      <text x={32} y={48} textAnchor="middle" fontSize={20} fontWeight={800} fill={C.ink} stroke="none" fontFamily="Bricolage">{p > 0 ? 'TUE' : '5'}</text>
    </g>
  ),
  gavel: (p) => (
    <g {...S} transform={`rotate(${-35 + p * 35} 44 44)`}>
      <rect x={10} y={12} width={30} height={16} rx={4} fill={C.ink2} transform="rotate(-35 25 20)" />
      <path d="M28 24 L56 52" strokeWidth={7} />
      <path d="M28 24 L56 52" strokeWidth={3} stroke={C.paper2} />
    </g>
  ),
  stamp: () => (
    <g {...S}>
      <path d="M26 6 H38 V22 C38 26 46 28 50 30 V40 H14 V30 C18 28 26 26 26 22Z" fill={C.stamp} />
      <rect x={10} y={40} width={44} height={10} rx={3} fill={C.ink2} />
      <path d="M10 56 H54" stroke={C.stamp} strokeWidth={4} />
    </g>
  ),
  egg: (p) => (
    <g {...S}>
      <path d="M32 6 C46 6 54 28 54 40 C54 52 44 60 32 60 C20 60 10 52 10 40 C10 28 18 6 32 6Z" fill={C.paper} />
      <circle cx={25} cy={36} r={2.6} fill={C.ink} />
      <circle cx={39} cy={36} r={2.6} fill={C.ink} />
      <path d={`M27 ${45 + p * 2} Q32 ${48 + p * 3} 37 ${45 + p * 2}`} fill="none" strokeWidth={2.5} />
    </g>
  ),
  magnet: () => (
    <g {...S}>
      <path d="M12 10 H26 V36 A6 6 0 0 0 38 36 V10 H52 V36 A20 20 0 0 1 12 36Z" fill={C.stamp} />
      <rect x={12} y={6} width={14} height={8} fill={C.paper} />
      <rect x={38} y={6} width={14} height={8} fill={C.paper} />
    </g>
  ),
  stickynote: () => (
    <g {...S}>
      <path d="M8 8 H56 V44 L44 56 H8Z" fill={C.yolk} />
      <path d="M44 56 V44 H56" fill={C.paper} />
      <path d="M16 22 H46 M16 32 H40" strokeWidth={2.5} stroke={C.ink2} />
    </g>
  ),
  question: () => (
    <g {...S}>
      <path d="M20 22 C20 10 44 8 44 22 C44 32 32 32 32 42" fill="none" strokeWidth={7} />
      <circle cx={32} cy={54} r={4} fill={C.ink} />
    </g>
  ),

  // ---------------------------------------------------------------- verse 1
  toaster: (p) => (
    <g {...S}>
      {p > 0 && <rect x={18} y={6 - p * 6} width={12} height={16} rx={3} fill={C.yolk} />}
      <rect x={6} y={18} width={52} height={36} rx={14} fill={C.frost} />
      <path d="M18 18 V26 M34 18 V26" strokeWidth={5} />
      <rect x={50} y={30} width={10} height={6} rx={2} fill={C.ink2} />
      <path d="M10 54 L8 60 M54 54 L56 60" />
    </g>
  ),
  skateboard: (p) => (
    <g {...S} transform={`rotate(${Math.sin(p * Math.PI * 2) * 8} 32 40)`}>
      <path d="M4 36 C8 44 12 44 16 44 H48 C52 44 56 44 60 36" fill={C.stamp} />
      <circle cx={18} cy={52} r={5} fill={C.yolk} />
      <circle cx={46} cy={52} r={5} fill={C.yolk} />
    </g>
  ),
  mailbox: (p) => (
    <g {...S}>
      <path d="M30 42 V62" strokeWidth={6} />
      <path d="M10 42 V24 A14 14 0 0 1 38 24 V42Z" fill={C.ink2} />
      <path d="M24 10 H44 A14 14 0 0 1 58 24 V42 H24 V24 A14 14 0 0 0 24 10Z" fill={C.frost} />
      <path d={`M46 26 V${10 - p * 8} H56 V${18 - p * 8}`} fill={C.stamp} />
    </g>
  ),
  socks: (p) => (
    <g {...S}>
      <g transform={`rotate(${-10 + p * 20} 20 10)`}>
        <path d="M14 6 H28 V36 L18 50 C14 56 4 52 6 44 L14 34Z" fill={C.paper} />
        <path d="M14 14 H28" stroke={C.stamp} strokeWidth={4} />
      </g>
      <g transform={`rotate(${10 - p * 20} 44 10)`}>
        <path d="M36 6 H50 V34 L58 44 C60 52 50 56 46 50 L36 36Z" fill={C.paper} />
        <path d="M36 14 H50" stroke={C.cash} strokeWidth={4} />
      </g>
    </g>
  ),
  couch: (p) => (
    <g {...S}>
      <path d="M8 30 V20 A6 6 0 0 1 14 14 H50 A6 6 0 0 1 56 20 V30" fill={C.plum} />
      <rect x={4} y={28} width={56} height={18} rx={6} fill={C.plum} />
      <path d={`M10 46 V${54 + p * 8} M54 46 V${54 + p * 8}`} strokeWidth={5} />
    </g>
  ),
  shoelace: () => (
    <g {...S} fill="none">
      <path d="M8 40 C16 20 28 50 34 30 C38 18 50 20 56 10" strokeWidth={4} stroke={C.yolk} />
      <path d="M8 40 C16 20 28 50 34 30 C38 18 50 20 56 10" strokeWidth={1.2} />
      <rect x={4} y={38} width={8} height={10} rx={2} fill={C.ink2} transform="rotate(-20 8 43)" />
    </g>
  ),
  ketchup: () => (
    <g {...S}>
      <path d="M26 4 H38 V12 L44 20 V58 H20 V20 L26 12Z" fill={C.stamp} />
      <rect x={20} y={30} width={24} height={14} fill={C.paper} />
      <path d="M26 37 H38" strokeWidth={3} />
    </g>
  ),
  van: (p) => (
    <g {...S}>
      <path d="M4 44 V18 A4 4 0 0 1 8 14 H40 L56 28 V44Z" fill={C.paper} />
      <path d="M40 16 L52 28 H40Z" fill={C.frost} />
      <rect x={10} y={20} width={22} height={10} rx={2} fill={C.frost} />
      <circle cx={16} cy={46} r={6} fill={C.ink2} transform={`rotate(${p * 360} 16 46)`} />
      <circle cx={46} cy={46} r={6} fill={C.ink2} />
    </g>
  ),
  vacuum: (p) => (
    <g {...S}>
      <path d="M40 4 V40" strokeWidth={5} />
      <rect x={30} y={22} width={22} height={26} rx={8} fill={C.stamp} />
      <path d="M10 56 H50 L46 48 H14Z" fill={C.ink2} />
      <path d={`M14 48 L30 40`} />
      <circle cx={41} cy={32} r={3} fill={C.yolk} strokeWidth={2} />
      {p > 0 && <path d="M8 46 Q4 40 8 34 M4 50 Q-2 42 4 32" fill="none" strokeWidth={2.5} stroke={C.frost} />}
    </g>
  ),
  foamfinger: () => (
    <g {...S}>
      <path d="M24 4 A6 6 0 0 1 36 4 V24 H46 A6 6 0 0 1 52 30 V46 C52 56 44 60 34 60 H26 C16 60 12 54 12 46 V30 A6 6 0 0 1 24 26Z" fill={C.yolk} />
      <text x={32} y={50} textAnchor="middle" fontSize={14} fontWeight={800} fill={C.ink} stroke="none" fontFamily="Bricolage">#1</text>
    </g>
  ),

  // ---------------------------------------------------------------- verse 2
  oatmeal: () => (
    <g {...S}>
      <path d="M6 30 H58 C58 46 46 56 32 56 C18 56 6 46 6 30Z" fill={C.frost} />
      <ellipse cx={32} cy={30} rx={26} ry={6} fill={C.paper2} />
      <circle cx={24} cy={29} r={2} fill={C.ink2} strokeWidth={0} />
      <circle cx={38} cy={31} r={2} fill={C.ink2} strokeWidth={0} />
      <path d="M44 6 L36 30" strokeWidth={4} />
    </g>
  ),
  shoe: () => (
    <g {...S}>
      <path d="M6 48 V32 C6 26 14 24 20 28 L30 34 C40 38 58 38 58 48 V52 H6Z" fill={C.frost} />
      <path d="M6 52 H58" strokeWidth={4.5} />
      <path d="M22 30 L18 38 M28 33 L24 40" strokeWidth={2.5} />
    </g>
  ),
  staircase: () => (
    <g {...S}>
      <path d="M4 60 V48 H18 V36 H32 V24 H46 V12 H60 V60Z" fill={C.paper2} />
    </g>
  ),
  penguin: (p) => (
    <g {...S}>
      <ellipse cx={32} cy={36} rx={18} ry={24} fill={C.ink} />
      <ellipse cx={32} cy={40} rx={12} ry={18} fill={C.paper} strokeWidth={0} />
      <circle cx={26} cy={24} r={2.5} fill={C.paper} strokeWidth={0} />
      <circle cx={38} cy={24} r={2.5} fill={C.paper} strokeWidth={0} />
      <path d="M28 30 L32 34 L36 30Z" fill={C.yolk} strokeWidth={2} />
      <path d={`M14 34 L${6 - p * 4} ${44 - p * 8}`} strokeWidth={5} />
      <path d="M22 60 H28 M36 60 H42" stroke={C.yolk} strokeWidth={4} />
      {/* accountant's green visor */}
      <path d="M18 16 Q32 8 46 16 L40 20 Q32 16 24 20Z" fill={C.cash} strokeWidth={2.5} />
    </g>
  ),
  moon: () => (
    <g {...S}>
      <path d="M40 6 A26 26 0 1 0 58 44 A20 20 0 1 1 40 6Z" fill={C.yolk} />
      <circle cx={26} cy={34} r={2.5} fill={C.ink} strokeWidth={0} />
    </g>
  ),
  hat: () => (
    <g {...S}>
      <ellipse cx={32} cy={48} rx={28} ry={7} fill={C.plum} />
      <path d="M16 46 V22 A16 8 0 0 1 48 22 V46" fill={C.plum} />
      <path d="M16 38 H48" stroke={C.yolk} strokeWidth={5} />
    </g>
  ),
  sandwich: (p) => (
    <g {...S} transform={`translate(0 ${-Math.abs(Math.sin(p * Math.PI * 2)) * 4})`}>
      <path d="M6 30 L32 10 L58 30Z" fill={C.paper2} />
      <path d="M6 32 H58" stroke={C.cash} strokeWidth={6} />
      <path d="M6 38 H58" stroke={C.stamp} strokeWidth={5} />
      <path d="M6 42 L58 42 L32 56Z" fill={C.paper2} />
    </g>
  ),
  piano: (p) => (
    <g {...S}>
      <rect x={4} y={14} width={56} height={40} rx={4} fill={C.ink} />
      <rect x={8} y={34} width={48} height={16} fill={C.paper} strokeWidth={2.5} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={13 + i * 8} y={34} width={4} height={9} fill={i === Math.floor(p * 6) ? C.yolk : C.ink} strokeWidth={0} />
      ))}
    </g>
  ),
  spaghetti: (p) => (
    <g {...S}>
      <ellipse cx={32} cy={46} rx={26} ry={8} fill={C.paper} />
      <path d="M12 44 C16 30 22 50 28 36 C32 26 36 48 42 34 C46 26 50 42 54 40" fill="none" stroke={C.yolk} strokeWidth={4} />
      <circle cx={30} cy={32} r={6} fill={C.stamp} />
      <path d={`M48 28 L${56 + p * 2} ${6 - p * 2}`} strokeWidth={3} />
    </g>
  ),
  curtains: (p) => (
    <g {...S}>
      <path d="M4 6 H60" strokeWidth={5} />
      <path d={`M6 8 C${10 + p * 4} 30 6 46 10 60 H26 C${22 - p * 4} 40 28 24 26 8Z`} fill={C.plum} />
      <path d={`M58 8 C${54 - p * 4} 30 58 46 54 60 H38 C${42 + p * 4} 40 36 24 38 8Z`} fill={C.plum} />
    </g>
  ),
  boat: (p) => (
    <g {...S} transform={`rotate(${Math.sin(p * Math.PI * 2) * 8} 32 40)`}>
      <path d="M32 6 V40" />
      <path d="M32 8 L52 32 H32Z" fill={C.paper} />
      <path d="M6 40 H58 L50 54 H14Z" fill={C.stamp} />
    </g>
  ),
  jellybean: () => (
    <g {...S}>
      <path d="M14 22 C18 8 40 6 48 18 C54 26 44 30 46 40 C48 52 30 60 18 50 C8 42 10 30 14 22Z" fill={C.cash} />
      <path d="M22 18 C26 14 32 14 36 16" fill="none" stroke={C.paper} strokeWidth={3} />
    </g>
  ),
  coat: () => (
    <g {...S}>
      <path d="M22 6 H42 L56 16 L52 34 L46 30 V60 H18 V30 L12 34 L8 16Z" fill={C.frost} />
      <path d="M32 10 V60" strokeWidth={2.5} />
      <circle cx={36} cy={28} r={2} fill={C.ink} strokeWidth={0} />
      <circle cx={36} cy={40} r={2} fill={C.ink} strokeWidth={0} />
      <path d="M26 6 L32 16 L38 6" fill={C.paper} strokeWidth={2.5} />
    </g>
  ),

  // ---------------------------------------------------------------- bridge line-up
  microwave: (p) => (
    <g {...S}>
      <rect x={4} y={12} width={56} height={40} rx={6} fill={C.paper2} />
      <rect x={10} y={18} width={32} height={28} rx={3} fill={p > 0.5 ? C.yolk : C.night} />
      <path d="M50 20 V26 M50 32 V34 M50 40 V42" strokeWidth={4} />
    </g>
  ),
  snowglobe: (p) => (
    <g {...S}>
      <circle cx={32} cy={28} r={22} fill={C.frost} />
      <path d="M26 34 L32 22 L38 34Z" fill={C.cash} strokeWidth={2.5} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={20 + i * 6} cy={14 + ((i * 7 + p * 30) % 24)} r={1.6} fill={C.paper} strokeWidth={0} />
      ))}
      <path d="M14 46 H50 L46 60 H18Z" fill={C.plum} />
    </g>
  ),
  flashlight: (p) => (
    <g {...S}>
      {p > 0 && <path d="M46 26 L64 14 V50 L46 38Z" fill={C.yolk} strokeWidth={0} opacity={0.8} />}
      <rect x={6} y={26} width={30} height={12} rx={3} fill={C.ink2} />
      <path d="M36 22 H46 V42 H36Z" fill={C.ink2} />
      <rect x={14} y={29} width={6} height={6} rx={1} fill={C.stamp} strokeWidth={2} />
    </g>
  ),
  tree: () => (
    <g {...S}>
      <path d="M28 46 H36 V62 H28Z" fill={C.ink2} />
      <circle cx={32} cy={26} r={20} fill={C.cash} />
      <circle cx={20} cy={34} r={10} fill={C.cash} />
      <circle cx={44} cy={34} r={10} fill={C.cash} />
    </g>
  ),
  broccoli: (p) => (
    <g {...S}>
      <path d="M26 36 H38 L36 60 H28Z" fill={C.cash} />
      <circle cx={22} cy={26} r={12} fill={C.cash} />
      <circle cx={42} cy={26} r={12} fill={C.cash} />
      <circle cx={32} cy={16} r={12} fill={C.cash} />
      {/* staring eyes, pupils follow `pose` */}
      <circle cx={26} cy={26} r={5} fill={C.paper} strokeWidth={2} />
      <circle cx={38} cy={26} r={5} fill={C.paper} strokeWidth={2} />
      <circle cx={25 + p * 3} cy={27} r={2.3} fill={C.ink} strokeWidth={0} />
      <circle cx={37 + p * 3} cy={27} r={2.3} fill={C.ink} strokeWidth={0} />
    </g>
  ),
  raincloud: (p) => (
    <g {...S}>
      <path d="M14 38 A10 10 0 0 1 16 18 A14 14 0 0 1 42 12 A11 11 0 0 1 52 38Z" fill={C.ink2} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${20 + i * 12} ${44 + ((p * 20 + i * 6) % 12)} l-3 6`} stroke={C.frost} strokeWidth={3} />
      ))}
    </g>
  ),
  flipflop: () => (
    <g {...S}>
      <path d="M24 4 C40 4 46 20 44 36 C42 52 38 60 28 60 C18 60 16 48 16 34 C16 18 14 4 24 4Z" fill={C.yolk} />
      <path d="M30 18 L20 30 M30 18 L40 30" stroke={C.stamp} strokeWidth={4} />
    </g>
  ),
  chair: () => (
    <g {...S}>
      <path d="M16 4 H26 V32 H16Z M16 32 H50 V40 H16Z" fill={C.plum} />
      <path d="M18 40 V60 M48 40 V60" strokeWidth={5} />
    </g>
  ),
  teddy: (p) => (
    <g {...S}>
      <circle cx={18} cy={14} r={7} fill={C.yolk} />
      <circle cx={46} cy={14} r={7} fill={C.yolk} />
      <circle cx={32} cy={24} r={16} fill={C.yolk} />
      <ellipse cx={32} cy={48} rx={16} ry={14} fill={C.yolk} />
      <circle cx={26} cy={22} r={2.2} fill={C.ink} strokeWidth={0} />
      <circle cx={38} cy={22} r={2.2} fill={C.ink} strokeWidth={0} />
      <ellipse cx={32} cy={29} rx={5} ry={3.5} fill={C.paper} strokeWidth={2} />
      {/* brush strokes: fur sparkle with pose */}
      {p > 0 && <path d="M50 36 l6 -4 M52 44 l7 0" stroke={C.frost} strokeWidth={3} />}
    </g>
  ),
  pickle: (p) => (
    <g {...S} transform={`rotate(${-20 + p * 40} 32 32)`}>
      <path d="M20 8 C8 18 10 46 22 56 C30 62 40 58 44 48 C52 30 44 10 32 6 C28 5 23 6 20 8Z" fill={C.cash} />
      <circle cx={26} cy={22} r={2} fill={C.ink} />
      <circle cx={34} cy={36} r={2} fill={C.ink} />
    </g>
  ),
  helmet: () => (
    <g {...S}>
      <path d="M8 40 A24 24 0 0 1 56 40 V44 H8Z" fill={C.stamp} />
      <path d="M32 16 V44" stroke={C.paper} strokeWidth={5} />
      <path d="M8 44 H60 V50 H8Z" fill={C.ink2} />
    </g>
  ),
  bubble: (p) => (
    <g {...S} transform={`translate(0 ${-p * 6})`}>
      <circle cx={32} cy={32} r={24} fill={C.frost} opacity={0.9} />
      <path d="M20 22 A14 14 0 0 1 32 14" fill="none" stroke={C.paper} strokeWidth={4} />
    </g>
  ),
  goose: (p) => (
    <g {...S}>
      <path d="M14 44 C10 30 22 26 34 30 L36 12 C36 4 48 4 48 12 L46 36 C52 40 54 50 46 56 H22 C16 56 14 50 14 44Z" fill={C.paper} />
      <path d={`M48 12 L${58 + p * 2} 14 L48 18Z`} fill={C.yolk} strokeWidth={2.5} />
      <circle cx={43} cy={11} r={2} fill={C.ink} strokeWidth={0} />
    </g>
  ),
  lamp: (p) => (
    <g {...S}>
      {p < 0.5 && <path d="M18 30 L6 60 H58 L46 30Z" fill={C.yolk} strokeWidth={0} opacity={0.35} />}
      <path d="M18 8 H46 L54 30 H10Z" fill={p < 0.5 ? C.yolk : C.ink2} />
      <path d="M32 30 V54" strokeWidth={4} />
      <path d="M20 58 H44" strokeWidth={6} />
      {p >= 0.5 && (
        <text x={50} y={12} fontSize={12} fontWeight={800} fill={C.ink} stroke="none" fontFamily="Bricolage">z</text>
      )}
    </g>
  ),
};

export type GlyphName = keyof typeof G;
export const GLYPHS = Object.keys(G) as GlyphName[];

export const Glyph: React.FC<{name: GlyphName; size?: number; pose?: number; style?: React.CSSProperties}> = ({name, size = 64, pose = 0, style}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{overflow: 'visible', display: 'block', ...style}}>
    {G[name](pose)}
  </svg>
);

// A cartoon face to put on ANY object (the house is alive). Positioned in the parent's px; size = eye spacing.
// mood: 'smug' | 'shifty' | 'shocked' | 'happy' | 'sleepy' | 'stare'. look: -1..1 pupils left/right.
export type Mood = 'smug' | 'shifty' | 'shocked' | 'happy' | 'sleepy' | 'stare' | 'guilty';
export const Face: React.FC<{x: number; y: number; size?: number; mood?: Mood; look?: number; talk?: number; color?: string}> = ({
  x,
  y,
  size = 40,
  mood = 'happy',
  look = 0,
  talk = 0,
  color = C.ink,
}) => {
  const e = size * 0.5; // eye spacing half
  const r = size * 0.2; // eye radius
  const lid = mood === 'smug' || mood === 'sleepy' || mood === 'guilty' ? 0.5 : mood === 'shifty' ? 0.35 : 0;
  const pr = mood === 'shocked' ? r * 0.35 : r * 0.55;
  const px = look * r * 0.45 + (mood === 'shifty' ? r * 0.45 : 0);
  const mouthW = size * 0.5;
  const my = size * 0.55;
  const mouth =
    mood === 'shocked'
      ? <ellipse cx={0} cy={my} rx={size * 0.14} ry={size * 0.18 + talk * size * 0.08} fill={color} />
      : mood === 'smug'
        ? <path d={`M${-mouthW / 2} ${my} Q${mouthW * 0.1} ${my + size * 0.12} ${mouthW / 2} ${my - size * 0.1}`} fill="none" stroke={color} strokeWidth={size * 0.08} strokeLinecap="round" />
        : mood === 'guilty' || mood === 'shifty'
          ? <path d={`M${-mouthW / 2} ${my + size * 0.04} Q0 ${my - size * 0.06} ${mouthW / 2} ${my + size * 0.04}`} fill="none" stroke={color} strokeWidth={size * 0.08} strokeLinecap="round" />
          : mood === 'sleepy' || mood === 'stare'
            ? <path d={`M${-mouthW / 3} ${my} H${mouthW / 3}`} stroke={color} strokeWidth={size * 0.08} strokeLinecap="round" />
            : talk > 0.05
              ? <ellipse cx={0} cy={my} rx={mouthW * 0.35} ry={size * 0.05 + talk * size * 0.16} fill={color} />
              : <path d={`M${-mouthW / 2} ${my - size * 0.04} Q0 ${my + size * 0.2} ${mouthW / 2} ${my - size * 0.04}`} fill="none" stroke={color} strokeWidth={size * 0.08} strokeLinecap="round" />;
  return (
    <svg style={{position: 'absolute', left: x - size, top: y - size, overflow: 'visible'}} width={size * 2} height={size * 2} viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * e} 0)`}>
          <circle r={r} fill={C.paper} stroke={color} strokeWidth={size * 0.07} />
          <circle cx={px} cy={mood === 'stare' ? 0 : r * 0.15} r={pr} fill={color} />
          {lid > 0 && <path d={`M${-r - 1} ${-r - 1} H${r + 1} V${-r + r * 2 * lid} H${-r - 1}Z`} fill={color} />}
          {mood === 'guilty' && <path d={`M${-r} ${-r * 1.5} L${r} ${-r * 1.2 - s * r * 0.3}`} stroke={color} strokeWidth={size * 0.07} strokeLinecap="round" />}
        </g>
      ))}
      {mouth}
    </svg>
  );
};
