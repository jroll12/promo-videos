// The live scenes inside verse 1's polaroids. Each draws in the polaroid's photo box (PW x PH, origin top-left)
// and animates from the GLOBAL frame `f`. `hit` is the frame of the line's key word (the gag's beat).
import React from 'react';
import {C, FONT, SHAPE, outline} from '../../lib/theme';
import {Glyph, GlyphName, Face} from '../../lib/glyphs';
import {Fridge, Steve, StampMark} from '../../lib/props';
import {humAt} from '../../data/contract';
import {beatAt} from '../../data/timing';
import {beatPulse, clamp, ease, popIn, prog} from '../../lib/motion';
import {hash} from '../../lib/rng';

export const PW = 460;
export const PH = PW * 0.82;

export type SceneProps = {f: number; hit: number; hit2?: number};

const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});

const Gl: React.FC<{name: GlyphName; x: number; y: number; size: number; pose?: number; rot?: number; origin?: string}> = ({name, x, y, size, pose = 0, rot = 0, origin = '50% 50%'}) => (
  <div style={abs(x, y, {width: size, height: size, transform: `rotate(${rot}deg)`, transformOrigin: origin})}>
    <Glyph name={name} size={size} pose={pose} />
  </div>
);

const Floor: React.FC<{y: number; color?: string}> = ({y, color = C.ink2}) => (
  <div style={abs(-4, y, {width: PW + 8, height: PH - y + 4, background: color, borderTop: outline(SHAPE.thin)})} />
);

// scrolling dashes (road markings, speed lines); closed-form wrap
const scroll = (i: number, spacing: number, speed: number, f: number, span: number) => {
  const v = (i * spacing - f * speed) % span;
  return v < 0 ? v + span : v;
};

// ------------------------------------------------------------------ A: the fridge itself, IOU on the door

export const SceneFridge: React.FC<SceneProps> = ({f, hit}) => {
  const pulse = beatPulse(f, 0.4);
  const after = f >= hit;
  return (
    <>
      <Floor y={PH - 24} />
      <Fridge x={PW / 2} y={PH + 26} height={410} frame={f} hum={humAt(f) + 0.12 * pulse} mood={after ? 'shifty' : 'smug'} look={after ? 1 : 0} note="$5" magnets="IOU" />
    </>
  );
};

// ------------------------------------------------------------------ B: the toaster bought a skateboard

export const SceneToaster: React.FC<SceneProps> = ({f, hit}) => {
  const t = f / 30;
  const ride = Math.sin(t * 2.2) * 22;
  const bob = -Math.abs(Math.sin(beatAt(f) * Math.PI)) * 9;
  const toast = beatPulse(f, 0.7, 2);
  const tag = popIn(f, hit - 4, 8);
  const swing = Math.sin(t * 6) * 10;
  return (
    <>
      {[70, 130, 185].map((y, i) => (
        <div key={i} style={abs(scroll(i, 170, 20, f, PW + 160) - 140, y, {width: 120, height: 7, borderRadius: 4, background: C.paper, opacity: 0.55})} />
      ))}
      <Floor y={300} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={abs(scroll(i, 100, 15, f, 600) - 80, 336, {width: 56, height: 9, borderRadius: 4, background: C.paper, opacity: 0.8})} />
      ))}
      <div style={abs(105 + ride, 0, {width: 240, height: 300, transform: 'rotate(-5deg)', transformOrigin: '50% 100%'})}>
        <Gl name="skateboard" x={5} y={95} size={230} pose={(f / 18) % 1} />
        <div style={abs(30, 58 + bob, {width: 180, height: 180})}>
          <Glyph name="toaster" size={180} pose={toast} />
          <Face x={92} y={112} size={36} mood="happy" talk={beatPulse(f, 0.4) * 0.5} look={1} />
        </div>
        {/* the price tag still hanging off the new board */}
        <div style={abs(206, 222, {width: 0, height: 0, transform: `rotate(${swing + 10}deg) scale(${tag})`, transformOrigin: '0 0'})}>
          <svg width={30} height={40} style={{position: 'absolute', left: -2, top: 0, overflow: 'visible'}}>
            <path d="M0 0 L8 26" stroke={C.ink} strokeWidth={3} />
          </svg>
          <div
            style={abs(-24, 24, {
              background: C.yolk,
              border: outline(SHAPE.thin),
              borderRadius: SHAPE.radiusSmall,
              padding: '3px 10px',
              fontFamily: FONT.mono,
              fontWeight: 800,
              fontSize: 26,
              color: C.ink,
              whiteSpace: 'nowrap',
            })}
          >
            $5.00
          </div>
        </div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ C: the mailbox learned to swim

export const SceneMailbox: React.FC<SceneProps> = ({f, hit}) => {
  const t = f / 30;
  const waterY = 236;
  const bob = Math.sin(t * 5) * 6;
  const kick = Math.sin(t * 14) * 4;
  const pts: string[] = [];
  for (let x = -20; x <= PW + 20; x += 20) pts.push(`${x} ${waterY + Math.sin(x / 38 + t * 5) * 7}`);
  const water = `M${pts.join(' L')} L${PW + 20} ${PH + 10} L-20 ${PH + 10}Z`;
  const crest = `M${pts.join(' L')}`;
  const cheer = f >= hit;
  const bx = 60;
  const by = waterY - 140 + bob;
  const MB = 270;
  return (
    <>
      {/* lane rope in the back */}
      <svg width={PW} height={PH} style={abs(0, 0)}>
        <path d={`M0 ${waterY - 30} H${PW}`} stroke={C.ink} strokeWidth={3} />
        {Array.from({length: 16}, (_, i) => (
          <circle key={i} cx={scroll(i, 32, 1.5, f, 32 * 16) - 16} cy={waterY - 30} r={9} fill={i % 2 ? C.stamp : C.paper} stroke={C.ink} strokeWidth={3} />
        ))}
      </svg>
      <div style={abs(bx, by, {width: MB, height: MB, transform: `rotate(${kick}deg)`})}>
        {/* arms doing the crawl (behind the body) */}
        {[0, 1].map((k) => {
          const a = (t * 300 + k * 180) % 360;
          return (
            <div key={k} style={abs(140 + k * 70, 70, {width: 0, height: 0, transform: `rotate(${-a}deg)`})}>
              <div style={abs(-13, -96, {width: 26, height: 96, borderRadius: 13, background: C.paper2, border: outline(SHAPE.thin), boxSizing: 'border-box'})} />
            </div>
          );
        })}
        <Glyph name="mailbox" size={MB} pose={(Math.sin(t * 8) + 1) / 2} />
        <Face x={176} y={104} size={32} mood={cheer ? 'happy' : 'stare'} look={-1} />
        {/* goggles */}
        <svg width={MB} height={MB} style={abs(0, 0, {overflow: 'visible'})}>
          <path d="M104 104 H246" stroke={C.ink} strokeWidth={5} />
          {[-16, 16].map((dx) => (
            <g key={dx}>
              <circle cx={176 + dx} cy={104} r={13} fill={C.frost} fillOpacity={0.45} stroke={C.ink} strokeWidth={8} />
              <circle cx={176 + dx} cy={104} r={13} fill="none" stroke={C.yolk} strokeWidth={4} />
            </g>
          ))}
        </svg>
      </div>
      {/* splashes from the kicking post */}
      <svg width={PW} height={PH} style={abs(0, 0)}>
        {Array.from({length: 6}, (_, k) => {
          const ph = (t * 2.4 + k / 6) % 1;
          const x = bx + 255 + k * 9 + ph * 50;
          const y = waterY - Math.sin(ph * Math.PI) * 60;
          return <circle key={k} cx={x} cy={y} r={7 - ph * 3} fill={C.frost} stroke={C.ink} strokeWidth={3} />;
        })}
        <path d={water} fill={C.frost} />
        <path d={crest} fill="none" stroke={C.ink} strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${scroll(i, 160, 2, f, 480) - 40} ${waterY + 60 + i * 26} q20 -10 40 0`} fill="none" stroke={C.ink2} strokeWidth={3} strokeLinecap="round" />
        ))}
      </svg>
    </>
  );
};

// ------------------------------------------------------------------ D: socks applauding for absolutely him (Steve, unnamed)

const SOCK = [
  {d: 'M14 6 H28 V36 L18 50 C14 56 4 52 6 44 L14 34Z', stripe: 'M14 14 H28', color: C.stamp, pivot: [20, 10], face: [21, 24]},
  {d: 'M36 6 H50 V34 L58 44 C60 52 50 56 46 50 L36 36Z', stripe: 'M36 14 H50', color: C.cash, pivot: [44, 10], face: [43, 24]},
];

export const SceneSocks: React.FC<SceneProps> = ({f, hit}) => {
  const clap = beatPulse(f, 0.35, 0.5);
  const sep = 1 - clap;
  const S = 230;
  const k = S / 64;
  const hop = -Math.abs(Math.sin(beatAt(f) * Math.PI)) * 8;
  const himNow = f >= hit;
  return (
    <>
      {/* spotlight on the tiny guest of honour */}
      <svg width={PW} height={PH} style={abs(0, 0)}>
        <path d="M400 -10 L300 300 L450 300 Z" fill={C.yolk} opacity={0.22} />
      </svg>
      <Floor y={318} />
      <div style={abs(320, 282, {width: 100, height: 40, background: C.ink2, border: outline(SHAPE.thin), borderRadius: 6})} />
      <Steve x={370} y={286} size={74} mood="stare" look={himNow ? 0 : -0.8} tag={false} />
      {/* the sticker is on there, turned away */}
      <div style={abs(350, 254, {width: 40, height: 14, background: C.paper, border: `2px solid ${C.ink}`, borderRadius: 3, transform: 'rotate(-6deg)'})} />
      <div style={abs(20, 66 + hop, {width: S, height: S})}>
        {SOCK.map((s, i) => {
          const rot = i === 0 ? -10 + 22 * sep : 10 - 22 * sep;
          return (
            <div key={i} style={abs(0, 0, {width: S, height: S, transform: `rotate(${rot}deg)`, transformOrigin: `${s.pivot[0] * k}px ${s.pivot[1] * k}px`})}>
              <svg width={S} height={S} viewBox="0 0 64 64" style={{overflow: 'visible'}}>
                <path d={s.d} fill={C.paper} stroke={C.ink} strokeWidth={2.6} strokeLinejoin="round" />
                <path d={s.stripe} stroke={s.color} strokeWidth={4} />
              </svg>
              <Face x={s.face[0] * k} y={s.face[1] * k} size={17} mood="happy" talk={clap * 0.7} look={1} />
            </div>
          );
        })}
        {/* clap marks where the toes meet */}
        {clap > 0.45 && (
          <svg width={S} height={S} style={abs(0, 0, {overflow: 'visible'})}>
            {[-60, -20, 20, 60].map((a) => {
              const r = (a * Math.PI) / 180;
              const cx = 32 * k;
              const cy = 54 * k;
              return <path key={a} d={`M${cx + Math.sin(r) * 34} ${cy - Math.cos(r) * 34 + 30} l${Math.sin(r) * 22} ${-Math.cos(r) * 22}`} stroke={C.yolk} strokeWidth={6} strokeLinecap="round" />;
            })}
          </svg>
        )}
      </div>
    </>
  );
};

// ------------------------------------------------------------------ E: the ceiling lost its eyebrows

export const SceneCeiling: React.FC<SceneProps> = ({f, hit}) => {
  const ceilH = 176;
  const fx = 196;
  const fy = 98;
  const lost = f >= hit;
  const floorY = 330;
  const brow = (k: number) => {
    const bx = fx + (k ? 42 : -42);
    const baseY = 52 - Math.abs(Math.sin(beatAt(f) * Math.PI)) * 5;
    const tt = f - hit - k * 4;
    if (tt < 0) return {x: bx, y: baseY, r: k ? 12 : -12};
    const fall = 0.5 * 1.5 * tt * tt;
    const land = floorY - 6;
    if (baseY + fall < land) return {x: bx + (k ? 1 : -1) * tt * 2.2, y: baseY + fall, r: (k ? 1 : -1) * tt * 22};
    const tl = Math.sqrt((2 * (land - baseY)) / 1.5);
    return {x: bx + (k ? 1 : -1) * tl * 2.2, y: land, r: 0};
  };
  return (
    <>
      <Floor y={floorY} />
      {/* hanging lamp */}
      <svg width={PW} height={PH} style={abs(0, 0)}>
        <path d={`M370 ${ceilH} V200`} stroke={C.ink} strokeWidth={4} />
        <path d="M340 300 L400 300 L430 400 L310 400Z" fill={C.yolk} opacity={0.18} transform="translate(0 -96)" />
        <path d="M344 204 H396 L408 232 H332Z" fill={C.yolk} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      {/* the ceiling, with a face */}
      <div style={abs(-4, -4, {width: PW + 8, height: ceilH + 4, background: C.paper2, borderBottom: outline(SHAPE.stroke)})} />
      <svg width={PW} height={ceilH} style={abs(0, 0)}>
        {[40, 90].map((y) => (
          <path key={y} d={`M0 ${y} H${PW}`} stroke={C.ink2} strokeWidth={2} opacity={0.5} />
        ))}
      </svg>
      <Face x={fx} y={fy} size={84} mood={lost ? 'shocked' : 'stare'} look={lost ? 0.3 : 0} talk={lost ? 0.6 : 0} />
      {[0, 1].map((k) => {
        const b = brow(k);
        return <div key={k} style={abs(b.x - 26, b.y - 7, {width: 52, height: 14, borderRadius: 7, background: C.ink, transform: `rotate(${b.r}deg)`})} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ F: the couch grew seven feet

export const SceneCouch: React.FC<SceneProps> = ({f, hit, hit2 = hit}) => {
  // hit = "grew", hit2 = "seven"
  const t = f / 30;
  const grow = ease.outBack(prog(f, hit, hit + 12));
  const L = 16 + 66 * grow;
  const S = 250;
  const k = S / 64;
  const floorY = 312;
  const footH = 16;
  const cx0 = (PW - S) / 2;
  const bottom = floorY - footH - L; // couch underside (glyph y 46)
  const top = bottom - 46 * k;
  const feet = Array.from({length: 7}, (_, i) => cx0 + 22 + (i * (S - 44)) / 6);
  return (
    <>
      <Floor y={floorY} />
      <svg width={PW} height={PH} style={abs(0, 0)}>
        {feet.map((x, i) => {
          const show = i === 0 || i === 6 || f >= hit2 + (i - 1) * 2;
          if (!show) return null;
          const wig = Math.sin(t * 9 + i * 1.3) * 10;
          return (
            <g key={i}>
              <path d={`M${x} ${bottom - 4} V${floorY - footH + 2}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
              <g transform={`translate(${x} ${floorY - footH / 2}) rotate(${wig} -6 6)`}>
                <ellipse cx={8} cy={0} rx={19} ry={10} fill={C.paper2} stroke={C.ink} strokeWidth={3.5} />
                {[0, 1, 2].map((j) => (
                  <circle key={j} cx={24 + j * 0.5} cy={-7 + j * 6} r={3.6} fill={C.paper2} stroke={C.ink} strokeWidth={2.5} />
                ))}
              </g>
            </g>
          );
        })}
      </svg>
      <div style={abs(cx0, top, {width: S, height: 46 * k})}>
        <svg width={S} height={46 * k} viewBox="0 0 64 46" style={{overflow: 'visible'}}>
          <path d="M8 30 V20 A6 6 0 0 1 14 14 H50 A6 6 0 0 1 56 20 V30" fill={C.plum} stroke={C.ink} strokeWidth={2.6} strokeLinejoin="round" />
          <rect x={4} y={28} width={56} height={18} rx={6} fill={C.plum} stroke={C.ink} strokeWidth={2.6} />
          <path d="M20 30 V44 M44 30 V44" stroke={C.ink} strokeWidth={1.5} opacity={0.6} />
        </svg>
        <Face x={S / 2} y={22 * k} size={40} mood={f < hit ? 'stare' : f < hit + 16 ? 'shocked' : 'happy'} look={0} />
      </div>
      {/* the count: seven numbered feet */}
      {feet.map((x, i) => {
        const p = popIn(f, hit2 + i * 2, 7);
        return (
          <div
            key={i}
            style={abs(x - 15, 336, {
              width: 30,
              height: 30,
              borderRadius: 15,
              background: C.yolk,
              border: outline(SHAPE.thin),
              boxSizing: 'border-box',
              transform: `scale(${p})`,
              fontFamily: FONT.mono,
              fontWeight: 800,
              fontSize: 18,
              lineHeight: '24px',
              textAlign: 'center',
              color: C.ink,
            })}
          >
            {i + 1}
          </div>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ G: the hallway whistles through its teeth

const Note: React.FC<{x: number; y: number; s: number; rot: number; op: number; color: string}> = ({x, y, s, rot, op, color}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <path d="M9 0 V-30 Q18 -26 22 -16" fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
    <ellipse cx={0} cy={0} rx={10} ry={7.5} transform="rotate(-20)" fill={color} stroke={C.ink} strokeWidth={3.5} />
  </g>
);

export const SceneHallway: React.FC<SceneProps> = ({f, hit, hit2 = hit}) => {
  // hit = "hallway" (notes start), hit2 = "whistle" (full tune)
  const t = f / 30;
  const fw = {x0: 120, x1: 340, y0: 58, y1: 268};
  const pucker = f >= hit2 ? 0.75 + 0.15 * Math.sin(t * 14) : 1;
  const mx = 230;
  const my = 212;
  const rx = 40 * pucker;
  const ry = 30 * pucker;
  const notes = [];
  if (f >= hit) {
    const rate = f >= hit2 ? 5 : 9;
    const n0 = Math.floor((f - hit) / rate);
    for (let n = Math.max(0, n0 - 9); n <= n0; n++) {
      const age = f - hit - n * rate;
      if (age < 0) continue;
      const a = (hash(71, n) - 0.5) * 2.6 - Math.PI / 2;
      const d = age * 5.5;
      const x = mx + Math.cos(a) * d * 1.5;
      const y = my - 10 + Math.sin(a) * d - age * 0.6;
      notes.push(<Note key={n} x={x} y={y} s={0.6 + age * 0.035} rot={Math.sin(age / 4 + n) * 15} op={clamp(1.6 - age / 30)} color={n % 2 ? C.yolk : C.paper} />);
    }
  }
  const blink = (f % 70) < 4;
  return (
    <svg width={PW} height={PH} style={abs(0, 0)}>
      <path d={`M0 0 H${PW} L${fw.x1} ${fw.y0} H${fw.x0}Z`} fill={C.ink} />
      <path d={`M0 ${PH} H${PW} L${fw.x1} ${fw.y1} H${fw.x0}Z`} fill={C.ink2} stroke={C.ink} strokeWidth={4} />
      <path d={`M${PW / 2 - 70} ${PH} L${PW / 2 - 40} ${fw.y1} H${PW / 2 + 40} L${PW / 2 + 70} ${PH}Z`} fill={C.stamp} stroke={C.ink} strokeWidth={3} />
      <path d={`M0 0 L${fw.x0} ${fw.y0} V${fw.y1} L0 ${PH}Z`} fill={C.paper2} stroke={C.ink} strokeWidth={4} />
      <path d={`M${PW} 0 L${fw.x1} ${fw.y0} V${fw.y1} L${PW} ${PH}Z`} fill={C.paper2} stroke={C.ink} strokeWidth={4} />
      {/* side doors in perspective */}
      <path d="M28 96 L86 116 V300 L28 336Z" fill={C.ink2} stroke={C.ink} strokeWidth={3} />
      <path d={`M${PW - 28} 96 L${PW - 86} 116 V300 L${PW - 28} 336Z`} fill={C.ink2} stroke={C.ink} strokeWidth={3} />
      <rect x={fw.x0} y={fw.y0} width={fw.x1 - fw.x0} height={fw.y1 - fw.y0} fill={C.paper} stroke={C.ink} strokeWidth={4} />
      {/* the far wall is its face */}
      {[-46, 46].map((dx) => (
        <g key={dx}>
          <circle cx={mx + dx} cy={124} r={20} fill={C.paper} stroke={C.ink} strokeWidth={4} />
          <circle cx={mx + dx + 4} cy={126} r={9} fill={C.ink} />
          {blink && <rect x={mx + dx - 22} y={104} width={44} height={42} fill={C.ink} />}
          <path d={`M${mx + dx - 22} ${dx < 0 ? 92 : 96} L${mx + dx + 20} ${dx < 0 ? 96 : 92}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      {/* whistling mouth, teeth with a gap */}
      <ellipse cx={mx} cy={my} rx={rx + 7} ry={ry + 7} fill={C.stamp} stroke={C.ink} strokeWidth={4} />
      <ellipse cx={mx} cy={my} rx={rx} ry={ry} fill={C.ink} />
      {[-27, -13, 13, 27].map((dx) => (
        <rect key={dx} x={mx + dx * pucker - 6} y={my - ry + 2} width={12} height={14} rx={2} fill={C.paper} stroke={C.ink} strokeWidth={2} />
      ))}
      {notes}
    </svg>
  );
};

// ------------------------------------------------------------------ H: my shoelaces got promoted

export const SceneShoelace: React.FC<SceneProps> = ({f, hit}) => {
  const t = f / 30;
  const sway = Math.sin(t * 3) * 4;
  const proud = f >= hit;
  const lace = 'M226 262 C186 228 262 200 226 166 C196 138 250 118 232 86';
  return (
    <>
      {/* corner office: window with the night city */}
      <div style={abs(296, 26, {width: 136, height: 126, background: C.night, border: outline(SHAPE.thin + 1), boxSizing: 'border-box'})}>
        <svg width={130} height={120}>
          {[[10, 70, 20, 50], [36, 50, 22, 70], [64, 80, 18, 40], [88, 40, 26, 80]].map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} fill={C.ink2} stroke={C.ink} strokeWidth={2} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={14 + ((i * 37) % 100)} y={60 + ((i * 23) % 50)} width={5} height={6} fill={C.yolk} />
          ))}
        </svg>
      </div>
      <div style={abs(24, 30, {padding: '4px 10px', background: C.paper, border: outline(SHAPE.thin), fontFamily: FONT.legal, fontSize: 19, color: C.ink, whiteSpace: 'nowrap'})}>
        CORNER OFFICE
      </div>
      {/* chair back */}
      <div style={abs(160, 120, {width: 136, height: 170, background: C.ink2, border: outline(SHAPE.thin), borderRadius: 26})} />
      <div style={abs(0, 0, {width: PW, height: PH, transform: `rotate(${sway}deg)`, transformOrigin: '226px 262px'})}>
        <svg width={PW} height={PH} style={abs(0, 0)}>
          <path d={lace} fill="none" stroke={C.ink} strokeWidth={46} strokeLinecap="round" />
          <path d={lace} fill="none" stroke={C.yolk} strokeWidth={36} strokeLinecap="round" />
          <rect x={222} y={44} width={20} height={34} rx={4} fill={C.ink2} stroke={C.ink} strokeWidth={3} transform="rotate(10 232 61)" />
          {/* tiny tie */}
          <path d="M226 168 L216 160 H236Z M226 168 L218 196 L226 206 L234 196Z" fill={C.stamp} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
        </svg>
        <Face x={226} y={134} size={22} mood={proud ? 'happy' : 'smug'} talk={proud ? beatPulse(f, 0.5) * 0.6 : 0} />
      </div>
      {/* the desk and the name plate */}
      <div style={abs(-4, 252, {width: PW + 8, height: PH - 252 + 4, background: C.ink2, borderTop: `12px solid ${C.paper2}`, outline: outline(SHAPE.thin)})} />
      <div style={abs(110, 290, {padding: '6px 14px', background: C.yolk, border: outline(SHAPE.thin), fontFamily: FONT.legal, fontSize: 24, color: C.ink, whiteSpace: 'nowrap'})}>
        SHOELACES, V.P.
      </div>
      <StampMark x={150} y={196} text="PROMOTED" size={44} rot={-14} slam={clamp((f - hit) / 6)} />
    </>
  );
};

// ------------------------------------------------------------------ I: the ketchup drives a van

export const SceneKetchup: React.FC<SceneProps> = ({f, hit}) => {
  const t = f / 30;
  const bounce = -Math.abs(Math.sin(beatAt(f) * Math.PI)) * 6;
  const honk = f >= hit;
  const spin = f * 14;
  const vx = 34;
  const vy = 70 + bounce;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 210) rotate(${spin})`}>
      <circle r={34} fill={C.ink2} stroke={C.ink} strokeWidth={5} />
      <circle r={13} fill={C.paper2} stroke={C.ink} strokeWidth={3} />
      <path d="M0 -30 V-14 M0 14 V30 M-30 0 H-14 M14 0 H30" stroke={C.ink} strokeWidth={4} />
    </g>
  );
  return (
    <>
      {[60, 120, 175].map((y, i) => (
        <div key={i} style={abs(scroll(i, 190, 24, f, PW + 160) - 140, y, {width: 110, height: 7, borderRadius: 4, background: C.paper, opacity: 0.5})} />
      ))}
      <Floor y={292} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={abs(scroll(i, 100, 18, f, 600) - 80, 334, {width: 56, height: 9, borderRadius: 4, background: C.yolk, opacity: 0.85})} />
      ))}
      {/* exhaust */}
      <svg width={PW} height={PH} style={abs(0, 0)}>
        {[0, 1, 2].map((k) => {
          const ph = (t * 1.6 + k / 3) % 1;
          return <circle key={k} cx={vx - 6 - ph * 60} cy={vy + 190 - ph * 30} r={8 + ph * 16} fill={C.frost} opacity={1 - ph} stroke={C.ink} strokeWidth={3} />;
        })}
      </svg>
      <div style={abs(vx, vy, {width: 400, height: 260})}>
        <svg width={400} height={260} style={{overflow: 'visible'}}>
          <path d="M0 60 Q0 34 26 34 H262 L372 122 V196 Q372 210 358 210 H12 Q0 210 0 196Z" fill={C.paper} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M276 52 L346 112 H276Z" fill={C.frost} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <rect x={354} y={140} width={18} height={20} rx={4} fill={C.yolk} stroke={C.ink} strokeWidth={3} />
          <path d="M0 150 H372" stroke={C.stamp} strokeWidth={10} />
        </svg>
        {/* the driver, seen through the side window */}
        <div style={abs(140, 44, {width: 132, height: 92, background: C.frost, border: outline(SHAPE.thin + 1), borderRadius: 10, overflow: 'hidden', boxSizing: 'border-box'})}>
          <div style={abs(12, -2 + (honk ? -Math.abs(Math.sin(t * 12)) * 4 : 0), {width: 130, height: 130})}>
            <Glyph name="ketchup" size={130} />
            <Face x={65} y={52} size={17} mood={honk ? 'happy' : 'smug'} look={1} />
          </div>
          <svg width={132} height={92} style={abs(0, 0)}>
            <g transform={`translate(100 82) rotate(${Math.sin(t * 4) * 25})`}>
              <circle r={22} fill="none" stroke={C.ink} strokeWidth={6} />
              <path d="M-22 0 H22 M0 0 V22" stroke={C.ink} strokeWidth={4} />
            </g>
          </svg>
        </div>
        <svg width={400} height={260} style={abs(0, 0, {overflow: 'visible'})}>
          {wheel(84)}
          {wheel(300)}
        </svg>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ J: the vacuum keeps insisting it's my biggest fan

const Heart: React.FC<{x: number; y: number; s: number; op: number}> = ({x, y, s, op}) => (
  <path
    d="M0 8 C-14 -4 -10 -16 0 -9 C10 -16 14 -4 0 8Z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={C.stamp}
    stroke={C.ink}
    strokeWidth={2.5 / s}
    strokeLinejoin="round"
    opacity={op}
  />
);

export const SceneVacuum: React.FC<SceneProps> = ({f, hit, hit2 = hit}) => {
  // hit = "biggest", hit2 = "fan"
  const t = f / 30;
  const nod = Math.sin(beatAt(f) * Math.PI) * 5;
  const pump = beatPulse(f, 0.4);
  const big = f >= hit2 ? 1 + 0.3 * ease.outBack(prog(f, hit2, hit2 + 8)) : 1;
  const hearts = [];
  const rate = f >= hit2 ? 3 : 7;
  const n0 = Math.floor(f / rate);
  for (let n = n0 - 12; n <= n0; n++) {
    const age = f - n * rate;
    const x = 210 + (hash(23, n) - 0.5) * 220 + Math.sin(age / 6 + n) * 10;
    const y = 250 - age * 4.2;
    hearts.push(<Heart key={n} x={x} y={y} s={1 + age * 0.03} op={clamp(1.4 - age / 40)} />);
  }
  return (
    <>
      <Floor y={340} />
      <svg width={PW} height={PH} style={abs(0, 0)}>
        {hearts}
      </svg>
      <div style={abs(50, 100, {width: 250, height: 250, transform: `rotate(${nod}deg)`, transformOrigin: '50% 100%'})}>
        <Glyph name="vacuum" size={250} pose={1} />
        <Face x={160} y={140} size={24} mood="happy" talk={beatPulse(f, 0.5) * 0.8} look={1} />
      </div>
      {/* the #1 foam finger, held high */}
      <div style={abs(228, 4 - pump * 14, {width: 150, height: 150, transform: `rotate(${8 + nod}deg) scale(${big})`, transformOrigin: '50% 100%'})}>
        <Glyph name="foamfinger" size={150} />
      </div>
    </>
  );
};

