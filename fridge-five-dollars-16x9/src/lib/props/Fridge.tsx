// THE REFRIGERATOR. The defendant, and the film's main character. A rounded retro mint fridge with a freezer on
// top, a face on the main door, fridge magnets, and an IOU note. Drawn in a 400 x 760 box, anchored at its feet
// (x = centre, y = floor), scaled to `height`.
//
// Expressive controls (all optional, all 0..1 unless noted):
//   mood     face mood (see Face in glyphs): smug | shifty | shocked | happy | sleepy | stare | guilty
//   look     pupils -1..1;  talk  mouth open
//   hum      vibration + hum waves either side (the fridge's only defence: it hums louder)
//   sweat    condensation drops running down the doors (guilt)
//   doorOpen / freezerOpen   doors swing open on the left hinge, interior lights up
//   magnets  fridge-magnet letters on the freezer door, e.g. "IOU" or "NEXT TUE"
//   note     text on the sticky note on the main door ("" hides it)
//   lean     degrees; squash: -1..1 (negative = tall and thin, positive = squat), for reacting on hits
//   interior / freezerInterior: React nodes drawn inside (400x760 box coords) when the doors open
import React from 'react';
import {C, FONT} from '../theme';
import {Face, Mood} from '../glyphs';
import {MagnetLetters} from './Paper';
import {noise1} from '../rng';

const BW = 400;
const BH = 760;
const FREEZER_Y = 60;
const SEAM_Y = 270;
const BOTTOM_Y = 712;

export const FridgeInterior: React.FC<{steve?: boolean}> = ({steve = true}) => (
  // default contents: shelves, milk, pickle jar, a carton of eggs with Steve in it
  <g>
    {[400, 520, 630].map((y) => (
      <rect key={y} x={44} y={y} width={312} height={10} fill={C.paper} stroke={C.ink} strokeWidth={4} />
    ))}
    <rect x={70} y={320} width={56} height={80} rx={10} fill={C.paper} stroke={C.ink} strokeWidth={5} />
    <rect x={70} y={340} width={56} height={22} fill={C.frost} stroke={C.ink} strokeWidth={3} />
    <rect x={250} y={440} width={70} height={80} rx={12} fill={C.cash} stroke={C.ink} strokeWidth={5} opacity={0.9} />
    <rect x={140} y={590} width={180} height={40} rx={6} fill={C.paper2} stroke={C.ink} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((i) => (
      <ellipse key={i} cx={162 + i * 34} cy={588} rx={14} ry={19} fill={C.paper} stroke={C.ink} strokeWidth={4} />
    ))}
    {steve && (
      <g transform="translate(298 572)">
        <rect x={-16} y={-2} width={32} height={12} rx={2} fill={C.yolk} stroke={C.ink} strokeWidth={2} />
      </g>
    )}
  </g>
);

export const Fridge: React.FC<{
  x: number;
  y: number;
  height?: number;
  frame: number;
  mood?: Mood;
  look?: number;
  talk?: number;
  hum?: number;
  sweat?: number;
  doorOpen?: number;
  freezerOpen?: number;
  magnets?: string;
  note?: string;
  lean?: number;
  squash?: number;
  interior?: React.ReactNode;
  freezerInterior?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  x,
  y,
  height = 760,
  frame,
  mood = 'smug',
  look = 0,
  talk = 0,
  hum = 0,
  sweat = 0,
  doorOpen = 0,
  freezerOpen = 0,
  magnets = 'IOU',
  note = '$5',
  lean = 0,
  squash = 0,
  interior,
  freezerInterior,
  style,
}) => {
  const s = height / BH;
  const t = frame / 30;
  const jx = hum > 0 ? noise1(17, t * 40) * 6 * hum : 0;
  const jy = hum > 0 ? noise1(29, t * 40) * 3 * hum : 0;
  const sx = 1 + squash * 0.12;
  const sy = 1 - squash * 0.12;
  const doorScale = Math.cos(doorOpen * 1.35); // 1 closed .. ~0.2 wide open
  const frzScale = Math.cos(freezerOpen * 1.35);
  const waves = hum > 0.02 ? Math.ceil(hum * 4) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - (BW * s) / 2,
        top: y - BH * s,
        width: BW * s,
        height: BH * s,
        transformOrigin: '50% 100%',
        transform: `translate(${jx}px, ${jy}px) rotate(${lean}deg) scale(${sx}, ${sy})`,
        overflow: 'visible',
        ...style,
      }}
    >
      <svg width={BW * s} height={BH * s} viewBox={`0 0 ${BW} ${BH}`} style={{overflow: 'visible'}}>
        {/* hum waves */}
        {Array.from({length: waves}, (_, k) => {
          const ph = (t * 2.2 + k / Math.max(1, waves)) % 1;
          const r = 30 + ph * 140 * (0.6 + hum * 0.6);
          return (
            <g key={k} opacity={(1 - ph) * Math.min(1, hum * 1.6)} fill="none" stroke={C.frost} strokeWidth={10} strokeLinecap="round">
              <path d={`M${-10 - r * 0.4} ${360 - r} Q${-40 - r} 360 ${-10 - r * 0.4} ${360 + r}`} />
              <path d={`M${410 + r * 0.4} ${360 - r} Q${440 + r} 360 ${410 + r * 0.4} ${360 + r}`} />
            </g>
          );
        })}
        {/* feet + floor shadow */}
        <ellipse cx={200} cy={752} rx={190} ry={12} fill={C.ink} opacity={0.35} />
        <rect x={70} y={700} width={40} height={52} rx={8} fill={C.ink2} stroke={C.ink} strokeWidth={6} />
        <rect x={290} y={700} width={40} height={52} rx={8} fill={C.ink2} stroke={C.ink} strokeWidth={6} />
        {/* cabinet body (visible behind open doors) */}
        <path d={`M30 ${BOTTOM_Y} V130 A70 70 0 0 1 100 ${FREEZER_Y} H300 A70 70 0 0 1 370 130 V${BOTTOM_Y} Z`} fill={C.frost} stroke={C.ink} strokeWidth={10} />
        {/* interiors, lit */}
        {freezerOpen > 0.02 && (
          <g>
            <path d={`M44 ${SEAM_Y - 8} V132 A58 58 0 0 1 102 74 H298 A58 58 0 0 1 356 132 V${SEAM_Y - 8} Z`} fill={C.paper} stroke={C.ink} strokeWidth={5} />
            {freezerInterior}
          </g>
        )}
        {doorOpen > 0.02 && (
          <g>
            <rect x={44} y={SEAM_Y + 10} width={312} height={BOTTOM_Y - SEAM_Y - 24} rx={10} fill={C.paper} stroke={C.ink} strokeWidth={5} />
            {interior ?? <FridgeInterior />}
          </g>
        )}
        {/* freezer door (hinge on the left) */}
        <g transform={`translate(30 0) scale(${frzScale} 1) translate(-30 0)`}>
          <path d={`M30 ${SEAM_Y} V130 A70 70 0 0 1 100 ${FREEZER_Y} H300 A70 70 0 0 1 370 130 V${SEAM_Y} Z`} fill={C.fridge} stroke={C.ink} strokeWidth={10} />
          <rect x={322} y={150} width={22} height={90} rx={11} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
          <path d="M70 110 Q90 90 120 86" fill="none" stroke={C.paper} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        </g>
        {/* main door */}
        <g transform={`translate(30 0) scale(${doorScale} 1) translate(-30 0)`}>
          <rect x={30} y={SEAM_Y} width={340} height={BOTTOM_Y - SEAM_Y} rx={28} fill={C.fridge} stroke={C.ink} strokeWidth={10} />
          <rect x={322} y={300} width={22} height={170} rx={11} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
          <path d={`M66 ${SEAM_Y + 40} V${SEAM_Y + 150}`} stroke={C.paper} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
        </g>
        {/* condensation sweat */}
        {sweat > 0.02 &&
          Array.from({length: Math.ceil(sweat * 7)}, (_, k) => {
            const ph = (t * (0.35 + k * 0.07) + k * 0.31) % 1;
            const dx = 70 + ((k * 97) % 250);
            const dy = 120 + ph * 520;
            return <path key={k} d={`M${dx} ${dy} q-9 18 0 24 q9 -6 0 -24Z`} fill={C.frost} stroke={C.ink} strokeWidth={4} opacity={1 - ph * 0.6} />;
          })}
      </svg>
      {/* face, magnets and the IOU note ride on the doors, so they hide as the doors swing open */}
      {doorOpen < 0.35 && (
        <div style={{position: 'absolute', left: 0, top: 0, width: BW * s, height: BH * s, transformOrigin: `${30 * s}px 0`, transform: `scaleX(${doorScale})`}}>
          <Face x={182 * s} y={405 * s} size={118 * s} mood={mood} look={look} talk={talk} />
          {note && (
            <div
              style={{
                position: 'absolute',
                left: 110 * s,
                top: 540 * s,
                width: 150 * s,
                height: 120 * s,
                background: C.yolk,
                border: `${4 * s}px solid ${C.ink}`,
                transform: 'rotate(-6deg)',
                fontFamily: FONT.legal,
                fontSize: 44 * s,
                lineHeight: 1,
                color: C.ink,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{fontSize: 26 * s}}>I.O.U.</span>
              <span style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 52 * s}}>{note}</span>
            </div>
          )}
        </div>
      )}
      {freezerOpen < 0.35 && magnets && (
        <div style={{position: 'absolute', left: 64 * s, top: 118 * s, transformOrigin: `${-34 * s}px 0`, transform: `scaleX(${frzScale})`}}>
          <MagnetLetters text={magnets} size={64 * s} seed={7} />
        </div>
      )}
    </div>
  );
};
