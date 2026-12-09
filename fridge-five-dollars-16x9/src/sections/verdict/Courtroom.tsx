// The courtroom set for the final hook, drawn locally in the palette. World coordinates extend past the 1920x1080
// desktop (x about -420..2320) so the camera can take wides at scale ~0.72 and punch in anywhere.
//
//   window (sunrise)      seal + Judge Steve at the bench      ledger board        fridge at the defendant's table
//   plaintiff's table + hand + alarm clock + Exhibit A easel            gallery of household objects in the foreground
import React from 'react';
import {C, FONT, SHAPE, hardShadow, outline} from '../../lib/theme';
import {Glyph, GlyphName, Mood} from '../../lib/glyphs';
import {Fridge, Steve, Hand, Receipt, StickyNote, HandKind} from '../../lib/props';
import {FLOOR_Y} from '../../data/contract';
import {AlarmClock, Bubble, LedgerBoard, ObjFace} from './props';
import {clamp, ease} from '../../lib/motion';
import {noise1} from '../../lib/rng';

export const COURT = {
  bench: {x0: 660, x1: 1260, top: 480},
  steve: {x: 960, y: 500, size: 260},
  gavel: {x: 1160, y: 466, size: 150},
  easel: {x: 455, top: 300},
  plaintiff: {x0: -110, x1: 560, top: 770},
  defendant: {x0: 1600, x1: 2160, top: 770},
  fridge: {x: 1850, y: FLOOR_Y + 20, height: 620},
  ledger: {x: 1290, y: 250, w: 380},
  window: {x: -110, y: 220, w: 350, h: 350},
  railY: 1000,
} as const;

type GalleryItem = {g: GlyphName; face?: [number, number, number]};
const GALLERY: GalleryItem[] = [
  {g: 'toaster', face: [0.5, 0.6, 0.12]},
  {g: 'vacuum', face: [0.64, 0.56, 0.08]},
  {g: 'broccoli'},
  {g: 'socks'},
  {g: 'teddy'},
  {g: 'ketchup', face: [0.5, 0.82, 0.08]},
  {g: 'pickle'},
  {g: 'goose'},
  {g: 'microwave', face: [0.41, 0.5, 0.1]},
  {g: 'lamp'},
  {g: 'couch', face: [0.5, 0.58, 0.12]},
  {g: 'snowglobe', face: [0.5, 0.42, 0.1]},
];
export const GALLERY_X = (i: number) => -60 + i * 186;
export const GALLERY_SIZE = 190;

export type CourtState = {
  frame: number;
  steveMood: Mood;
  steveLook: number;
  steveTalk?: number;
  gavelAngle: number; // CSS degrees about the grip: -45 down on the block, +50 raised
  fridgeMood: Mood;
  fridgeLook: number;
  fridgeSweat: number;
  fridgeHum: number;
  fridgeSquash?: number;
  fridgeLean?: number;
  hand: HandKind | 'none';
  handX: number;
  handY: number;
  handRot: number;
  galleryJump: (i: number) => number; // 0..1 hop height per gallery object
  galleryMood: Mood;
  galleryLook: number;
  bubbles: {i: number; pop: number; text: string}[];
  sunrise: number; // 0 night .. 1 morning
  alarm: number; // ring 0..1
  ledger: {balance: number; prev: number; flip: number; ticking: boolean; frozen: boolean};
  exhibitPop: number; // 0..1 Exhibit A tag pop
};

const Wall: React.FC = () => (
  <svg style={{position: 'absolute', left: -1600, top: -800, overflow: 'visible'}} width={5200} height={2800}>
    <g transform="translate(1600 800)">
      <rect x={-1600} y={-800} width={5200} height={2800} fill={C.night} />
      {/* wall panels */}
      {Array.from({length: 16}, (_, i) => (
        <rect key={i} x={-560 + i * 210} y={-200} width={170} height={720} rx={10} fill="none" stroke={C.ink} strokeWidth={4} opacity={0.35} />
      ))}
      {/* wainscot */}
      <rect x={-1600} y={600} width={5200} height={FLOOR_Y - 600} fill={C.ink2} stroke={C.ink} strokeWidth={6} />
      {Array.from({length: 24}, (_, i) => (
        <rect key={i} x={-560 + i * 160} y={630} width={130} height={FLOOR_Y - 660} rx={8} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.5} />
      ))}
      {/* floor */}
      <rect x={-1600} y={FLOOR_Y} width={5200} height={1400} fill={C.night} />
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M-1600 ${FLOOR_Y + 22 + i * 30} H3600`} stroke={C.ink} strokeWidth={3} opacity={0.35} />
      ))}
      <path d={`M-1600 ${FLOOR_Y} H3600`} stroke={C.ink} strokeWidth={6} />
    </g>
  </svg>
);

const Window: React.FC<{sunrise: number; frame: number}> = ({sunrise, frame}) => {
  const {x, y, w, h} = COURT.window;
  const sunY = y + h + 60 - ease.outCubic(sunrise) * (h * 0.78);
  return (
    <>
      <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={w} height={h}>
        <defs>
          <clipPath id="verdict-window">
            <rect x={14} y={14} width={w - 28} height={h - 28} rx={10} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={w} height={h} rx={SHAPE.radius} fill={C.ink} />
        <g clipPath="url(#verdict-window)">
          <rect x={0} y={0} width={w} height={h} fill={C.night} />
          <rect x={0} y={0} width={w} height={h} fill={C.frost} opacity={clamp(sunrise * 1.3)} />
          {sunrise < 0.6 &&
            [0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={40 + ((i * 113) % 260)} cy={40 + ((i * 71) % 160)} r={3.5} fill={C.paper} opacity={(1 - sunrise / 0.6) * (0.5 + 0.5 * Math.abs(Math.sin(frame / 25 + i)))} />
            ))}
          {/* sun */}
          <g transform={`translate(${w / 2} ${sunY - y})`}>
            {Array.from({length: 10}, (_, i) => {
              const a = (i / 10) * Math.PI * 2 + frame / 40;
              return <line key={i} x1={Math.cos(a) * 92} y1={Math.sin(a) * 92} x2={Math.cos(a) * 130} y2={Math.sin(a) * 130} stroke={C.yolk} strokeWidth={12} strokeLinecap="round" />;
            })}
            <circle r={76} fill={C.yolk} stroke={C.ink} strokeWidth={6} />
          </g>
          {/* hills */}
          <path d={`M0 ${h - 40} Q${w * 0.3} ${h - 90} ${w * 0.6} ${h - 50} T${w} ${h - 70} V${h} H0Z`} fill={C.cash} stroke={C.ink} strokeWidth={5} />
        </g>
        <path d={`M${w / 2} 14 V${h - 14} M14 ${h / 2} H${w - 14}`} stroke={C.ink} strokeWidth={12} />
        <rect x={-12} y={h - 6} width={w + 24} height={20} rx={6} fill={C.paper2} stroke={C.ink} strokeWidth={5} />
      </svg>
      {/* the sun's face, once it is up */}
      {sunrise > 0.35 && (
        <div style={{position: 'absolute', left: x + w / 2, top: sunY, width: 0, height: 0}}>
          <ObjFace size={1} fx={0} fy={0} fs={34} mood="happy" />
        </div>
      )}
      {/* morning light across the room */}
      {sunrise > 0.02 && (
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}} width={10} height={10}>
          <path d={`M${x + 20} ${y + 30} L${x + w - 20} ${y + 30} L${x + w + 1100} ${FLOOR_Y + 200} L${x + 300} ${FLOOR_Y + 200}Z`} fill={C.yolk} opacity={0.2 * sunrise} />
        </svg>
      )}
    </>
  );
};

const Bench: React.FC = () => {
  const {x0, x1, top} = COURT.bench;
  const w = x1 - x0;
  return (
    <div style={{position: 'absolute', left: x0, top, width: w, height: FLOOR_Y - top}}>
      <div style={{position: 'absolute', left: -24, top: -12, width: w + 48, height: 34, background: C.paper2, border: outline(6), borderRadius: SHAPE.radiusSmall, zIndex: 2}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: FLOOR_Y - top, background: C.ink2, border: outline(6), boxSizing: 'border-box'}} />
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 70,
          width: w - 80,
          height: 170,
          background: C.paper,
          border: outline(5),
          borderRadius: SHAPE.radiusSmall,
          boxShadow: hardShadow(8),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: C.ink,
        }}
      >
        <div style={{fontFamily: FONT.display, fontWeight: 800, fontStretch: '85%', fontSize: 58, lineHeight: 1}}>SMALL CLAIMS COURT</div>
        <div style={{fontFamily: FONT.legal, fontSize: 34, marginTop: 10, color: C.ink2}}>· KITCHEN DIVISION ·</div>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 40 + i * ((w - 80) / 3) + 10, top: 280, width: (w - 80) / 3 - 20, height: FLOOR_Y - top - 320, border: `4px solid ${C.ink}`, borderRadius: 8, opacity: 0.5}} />
      ))}
    </div>
  );
};

const Nameplate: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 690,
      top: 404,
      width: 220,
      height: 64,
      background: C.yolk,
      border: outline(5),
      borderRadius: SHAPE.radiusSmall,
      boxShadow: hardShadow(6),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONT.display,
      fontWeight: 800,
      fontSize: 36,
      color: C.ink,
      zIndex: 5,
      transform: 'rotate(-2deg)',
    }}
  >
    HON. STEVE
  </div>
);

const Seal: React.FC = () => (
  <div style={{position: 'absolute', left: 960 - 140, top: 110, width: 280, height: 280, borderRadius: '50%', background: C.yolk, border: outline(6), boxShadow: hardShadow()}}>
    <div style={{position: 'absolute', inset: 18, borderRadius: '50%', border: `4px dashed ${C.ink}`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: FONT.legal, fontSize: 26, color: C.ink}}>IN EGG WE TRUST</div>
  </div>
);

const Table: React.FC<{x0: number; x1: number; top: number; label: string}> = ({x0, x1, top, label}) => (
  <div style={{position: 'absolute', left: x0, top, width: x1 - x0, height: FLOOR_Y - top}}>
    <div style={{position: 'absolute', left: 0, top: 34, width: x1 - x0, height: FLOOR_Y - top - 34, background: C.ink2, border: outline(6), boxSizing: 'border-box'}} />
    <div style={{position: 'absolute', left: -14, top: 0, width: x1 - x0 + 28, height: 40, background: C.paper2, border: outline(6), borderRadius: SHAPE.radiusSmall, boxSizing: 'border-box'}} />
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 58,
        transform: 'translateX(-50%)',
        background: C.paper,
        border: outline(4),
        borderRadius: SHAPE.radiusSmall,
        padding: '4px 22px',
        fontFamily: FONT.legal,
        fontSize: 40,
        color: C.ink,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  </div>
);

const Easel: React.FC<{pop: number; frame: number}> = ({pop, frame}) => {
  const {x, top} = COURT.easel;
  return (
    <>
      <div style={{position: 'absolute', left: x - 150, top, width: 300, height: 290, background: C.paper2, border: outline(6), borderRadius: SHAPE.radiusSmall, boxShadow: hardShadow(8)}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 8, textAlign: 'center', fontFamily: FONT.legal, fontSize: 24, color: C.ink2}}>EVIDENCE</div>
      </div>
      <StickyNote x={x} y={top + 130} text="I.O.U. $5 — the fridge" size={200} rot={-5 + Math.sin(frame / 20) * 1.5} />
      <div style={{position: 'absolute', left: x - 12, top: top + 30, width: 24, height: 24, borderRadius: '50%', background: C.stamp, border: outline(3), zIndex: 3}} />
      <div
        style={{
          position: 'absolute',
          left: x + 30,
          top: top - 30,
          transform: `rotate(8deg) scale(${pop})`,
          transformOrigin: '20% 50%',
          background: C.yolk,
          border: outline(4),
          padding: '4px 16px',
          fontFamily: FONT.legal,
          fontSize: 38,
          color: C.ink,
          whiteSpace: 'nowrap',
          zIndex: 6,
        }}
      >
        EXHIBIT A
      </div>
    </>
  );
};

export const Gavel: React.FC<{angle: number}> = ({angle}) => {
  const {x, y, size} = COURT.gavel;
  const gx = (56 / 64) * size;
  const gy = (52 / 64) * size;
  return (
    <>
      {/* sound block */}
      <div style={{position: 'absolute', left: x - size * 0.78, top: y + 2, width: size * 0.6, height: 26, background: C.ink2, border: outline(5), borderRadius: 8, zIndex: 6}} />
      <div style={{position: 'absolute', left: x - gx, top: y - gy, width: size, height: size, transformOrigin: `${gx}px ${gy}px`, transform: `rotate(${angle}deg)`, zIndex: 7}}>
        <Glyph name="gavel" size={size} pose={1} />
      </div>
    </>
  );
};

const Gallery: React.FC<{st: CourtState}> = ({st}) => (
  <>
    {GALLERY.map((it, i) => {
      const x = GALLERY_X(i);
      const j = st.galleryJump(i);
      const bob = noise1(40 + i, st.frame / 14) * 4;
      const sz = GALLERY_SIZE;
      const sq = 1 + j * 0.08;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x - sz / 2,
            top: COURT.railY + 40 - sz - j * 90 + bob,
            width: sz,
            height: sz,
            transform: `scale(${1 / sq}, ${sq}) rotate(${noise1(60 + i, st.frame / 20) * 4}deg)`,
            transformOrigin: '50% 100%',
          }}
        >
          <Glyph name={it.g} size={sz} pose={j > 0.3 ? 1 : 0} />
          {it.face && <ObjFace size={sz} fx={it.face[0]} fy={it.face[1]} fs={it.face[2]} mood={j > 0.2 ? 'happy' : (st.galleryMood as 'stare')} look={st.galleryLook} talk={j} />}
        </div>
      );
    })}
    {st.bubbles.map((b) => (
      <Bubble key={b.i} x={GALLERY_X(b.i)} y={COURT.railY + 40 - GALLERY_SIZE - 40 - st.galleryJump(b.i) * 90} text={b.text} size={92} rot={b.i % 2 ? 6 : -6} pop={b.pop} />
    ))}
    {/* rail */}
    <div style={{position: 'absolute', left: -1600, top: COURT.railY, width: 5200, height: 40, background: C.paper2, border: outline(6), zIndex: 20}} />
    <div style={{position: 'absolute', left: -1600, top: COURT.railY + 40, width: 5200, height: 900, background: C.ink2, border: outline(6), zIndex: 20}}>
      {Array.from({length: 40}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: i * 140 + 20, top: 0, width: 22, height: 120, background: C.night, border: outline(3)}} />
      ))}
    </div>
  </>
);

export const Courtroom: React.FC<{st: CourtState}> = ({st}) => {
  const {frame} = st;
  const F = COURT.fridge;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
      <Wall />
      <Window sunrise={st.sunrise} frame={frame} />
      <div style={{position: 'absolute', left: 960 - 560, top: 20, width: 1120, height: 70, background: C.paper2, border: outline(5), borderRadius: SHAPE.radiusSmall, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.legal, fontSize: 38, color: C.ink}}>
        SMALL CLAIMS COURT · KITCHEN DIVISION
      </div>
      <Seal />
      <LedgerBoard x={COURT.ledger.x} y={COURT.ledger.y} w={COURT.ledger.w} {...st.ledger} />
      {/* Judge Steve behind the bench */}
      <Steve x={COURT.steve.x} y={COURT.steve.y} size={COURT.steve.size} judge mood={st.steveMood} look={st.steveLook} talk={st.steveTalk ?? 0} />
      <Bench />
      <Nameplate />
      <Gavel angle={st.gavelAngle} />
      <Easel pop={st.exhibitPop} frame={frame} />
      {/* the defendant */}
      <Fridge
        x={F.x}
        y={F.y}
        height={F.height}
        frame={frame}
        mood={st.fridgeMood}
        look={st.fridgeLook}
        sweat={st.fridgeSweat}
        hum={st.fridgeHum}
        squash={st.fridgeSquash ?? 0}
        lean={st.fridgeLean ?? 0}
        magnets="NEXT TUE"
        note=""
      />
      <Table {...COURT.defendant} label="DEFENDANT" />
      {/* the plaintiff */}
      <Table {...COURT.plaintiff} label="PLAINTIFF" />
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{position: 'absolute', left: -40 + k * 34, top: COURT.plaintiff.top - 86 + (k % 2) * 6, transform: `rotate(${(k - 1.5) * 9}deg)`}}>
          <Glyph name="receipt" size={92} />
        </div>
      ))}
      <AlarmClock x={430} y={COURT.plaintiff.top + 4} size={120} ring={st.alarm} frame={frame} />
      {st.hand !== 'none' && (
        <Hand x={st.handX} y={st.handY} rot={st.handRot} kind={st.hand} size={240}>
          {st.hand === 'hold' && <Receipt x={-40} y={-80} width={150} title="RECEIPTS" lines={[{label: 'IOU', amount: '5.00'}, {label: 'TUE?', amount: '-'}]} total="$5.00" rot={-6} />}
        </Hand>
      )}
      <Gallery st={st} />
    </div>
  );
};
