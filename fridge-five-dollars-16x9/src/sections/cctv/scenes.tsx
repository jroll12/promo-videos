// The twelve security feeds of the monitor wall. Every scene is drawn in 1920x1080 feed space, as a pure function of
// the GLOBAL frame; the wall draws them scaled into tiles, the punch-in draws them full screen.
import React from 'react';
import {C, FONT, outline, hardShadow, CONFETTI_COLORS} from '../../lib/theme';
import {Face} from '../../lib/glyphs';
import {Fridge, Kitchen, Steve} from '../../lib/props';
import {ConfettiBurst} from '../../lib/confetti';
import {FRIDGE_HOME, humAt} from '../../data/contract';
import {beatAt, line} from '../../data/timing';
import {wordsOf} from '../../lib/type';
import {beatPulse, clamp, ease, popIn, prog, wobble} from '../../lib/motion';
import {hash} from '../../lib/rng';
import {Caption, GAt, Light, MotionBox, Note, Plate, Room, SH, SW, ThoughtBubble} from './bits';

type SceneProps = {frame: number};

const wordFrame = (id: string, needle: string) => {
  const w = wordsOf(line(id)).find((x) => x.w.toLowerCase().startsWith(needle));
  return w ? w.at : line(id).startFrame;
};

// ------------------------------------------------------------------ CAM 01 MAILBOX: oatmeal in the mailbox

const Mailbox: React.FC<SceneProps> = ({frame}) => {
  const drip = 30 + 50 * ((frame % 45) / 45);
  const blobs: [number, number, number][] = [
    [790, 400, 80],
    [720, 460, 72],
    [780, 520, 66],
    [690, 540, 52],
    [640, 470, 44],
    [740, 330, 58],
  ];
  return (
    <Room floor={735}>
      <Light x={860} y={460} rx={520} ry={380} opacity={0.08} />
      <GAt name="mailbox" x={640} y={150} size={600} pose={1} />
      {/* oatmeal bursting out of the open front */}
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={668} y={560} width={34} height={drip} rx={17} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
        <rect x={760} y={570} width={28} height={drip * 0.7} rx={14} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
        {blobs.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
        ))}
        {blobs.map(([x, y, r], i) => (
          <circle key={`f${i}`} cx={x} cy={y} r={r - 6} fill={C.paper2} />
        ))}
        {Array.from({length: 14}, (_, i) => (
          <ellipse key={i} cx={640 + hash(11, i) * 200} cy={340 + hash(12, i) * 230} rx={7} ry={4} fill={C.ink2} transform={`rotate(${hash(13, i) * 180} ${640 + hash(11, i) * 200} ${340 + hash(12, i) * 230})`} />
        ))}
        {/* the spoon stuck in it */}
        <path d="M760 380 L585 175" stroke={C.ink} strokeWidth={30} strokeLinecap="round" />
        <path d="M760 380 L585 175" stroke={C.frost} strokeWidth={16} strokeLinecap="round" />
        {/* puddle on the ground */}
        <ellipse cx={720} cy={742} rx={150} ry={22} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
      </svg>
      <Face x={1080} y={430} size={70} mood="shocked" look={-0.6} />
      <MotionBox x={540} y={140} w={620} h={560} label="OBJECT: OATMEAL" />
      <Caption text="OATMEAL IN THE MAILBOX" />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 02 HALL CLOSET: confetti in my shoe

const Shoe: React.FC<SceneProps> = ({frame}) => {
  const t = frame / 30;
  return (
    <Room floor={885}>
      {/* closet rail and two empty hangers */}
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M200 150 H1720" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        {[520, 1400].map((x) => (
          <path key={x} d={`M${x} 150 q0 -30 20 -30 M${x} 150 L${x - 110} 230 H${x + 110}Z`} fill="none" stroke={C.ink2} strokeWidth={8} strokeLinejoin="round" />
        ))}
      </svg>
      <Light x={860} y={700} rx={560} ry={300} opacity={0.08} />
      {/* confetti already on the floor */}
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {Array.from({length: 28}, (_, i) => (
          <rect key={i} x={420 + hash(21, i) * 1060} y={890 + hash(22, i) * 60} width={22} height={13} fill={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} stroke={C.ink} strokeWidth={2} transform={`rotate(${hash(23, i) * 180} ${420 + hash(21, i) * 1060} ${890 + hash(22, i) * 60})`} />
        ))}
      </svg>
      <GAt name="shoe" x={540} y={300} size={720} />
      {/* the fountain out of the shoe */}
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <ellipse cx={790} cy={640} rx={110} ry={44} fill={C.yolk} stroke={C.ink} strokeWidth={6} />
        {Array.from({length: 22}, (_, i) => (
          <rect key={`h${i}`} x={700 + hash(31, i) * 180} y={600 + hash(32, i) * 50} width={24} height={14} fill={CONFETTI_COLORS[(i + 2) % CONFETTI_COLORS.length]} stroke={C.ink} strokeWidth={2} transform={`rotate(${hash(33, i) * 180} ${700 + hash(31, i) * 180} ${600 + hash(32, i) * 50})`} />
        ))}
        {Array.from({length: 34}, (_, i) => {
          const ph = (t * (0.7 + hash(41, i) * 0.5) + hash(42, i)) % 1;
          const x = 790 + (hash(43, i) - 0.5) * 520 * ph;
          const y = 610 - Math.sin(ph * Math.PI) * (260 + hash(44, i) * 260) + ph * 140;
          return (
            <rect key={i} x={x} y={y} width={24} height={14} fill={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} stroke={C.ink} strokeWidth={2} transform={`rotate(${ph * 720 + i * 30} ${x + 12} ${y + 7})`} />
          );
        })}
      </svg>
      <Face x={1110} y={780} size={62} mood="happy" talk={beatPulse(frame, 0.5) * 0.6} />
      <MotionBox x={520} y={240} w={560} h={560} label="MOTION: CONFETTI" />
      <Caption text="CONFETTI IN MY SHOE" />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 03 STAIRS: forgetting / purple = blue?

const Swatch: React.FC<{x: number; y: number; color: string; label: string; rot: number}> = ({x, y, color, label, rot}) => (
  <div style={{position: 'absolute', left: x - 120, top: y - 170, width: 240, transform: `rotate(${rot}deg)`, background: C.paper, border: outline(6), boxShadow: hardShadow(8), padding: 14, boxSizing: 'border-box', zIndex: 10}}>
    <div style={{height: 220, background: color, border: outline(5)}} />
    <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 50, lineHeight: 1, color: C.ink, textAlign: 'center', marginTop: 12}}>{label}</div>
  </div>
);

const Stairs: React.FC<SceneProps> = ({frame}) => {
  const a = line('v2.03');
  const b = line('v2.04');
  const second = frame >= b.startFrame - 4;
  const look = second ? (Math.floor(beatAt(frame)) % 2 ? -1 : 1) : Math.sin(frame / 7);
  const wob = wobble(frame, 5, 4);
  return (
    <Room floor={866}>
      <Light x={900} y={640} rx={600} ry={320} opacity={0.08} />
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M690 700 L560 520" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <path d="M1150 520 L1300 400" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      </svg>
      <GAt name="staircase" x={560} y={230} size={680} />
      <Face x={960} y={720} size={84} mood={second ? 'shocked' : 'shifty'} look={look} />
      <Swatch x={500} y={520} color={C.plum} label="PURPLE" rot={-8 + wob} />
      <Swatch x={1360} y={420} color={C.frost} label="BLUE?" rot={7 - wob} />
      {!second && (
        <ThoughtBubble x={1010} y={250} w={620} h={220} tx={980} ty={600} pop={popIn(frame, a.startFrame, 8)} size={58}>
          WAIT... WHICH ONE?
        </ThoughtBubble>
      )}
      {second && (
        <ThoughtBubble x={1000} y={240} w={640} h={240} tx={980} ty={600} pop={popIn(frame, b.startFrame - 4, 8)} size={66}>
          PURPLE = BLUE ?
        </ThoughtBubble>
      )}
      <Caption text={second ? 'DOES PURPLE COUNT AS BLUE?' : 'STAIRCASE KEEPS FORGETTING'} />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 04 OFFICE: a penguin runs accounting

const Office: React.FC<SceneProps> = ({frame}) => {
  const tap = beatPulse(frame, 0.35, 0.5);
  const tape = clamp(0.4 + (beatAt(frame) % 16) / 16);
  return (
    <Room>
      <Light x={620} y={420} rx={460} ry={360} color="yolk" opacity={0.12} />
      <GAt name="penguin" x={250} y={150} size={560} pose={tap} />
      {/* desk */}
      <div style={{position: 'absolute', left: -20, top: 690, width: SW + 40, height: 40, background: C.paper2, border: outline(6)}} />
      <div style={{position: 'absolute', left: -20, top: 730, width: SW + 40, height: 400, background: C.ink2, border: outline(6)}} />
      {/* adding machine with its paper tape */}
      <div style={{position: 'absolute', left: 860, top: 690 - 330 * tape, width: 110, height: 330 * tape, background: C.paper, border: outline(5), fontFamily: FONT.mono, fontWeight: 700, fontSize: 28, color: C.ink, textAlign: 'center', overflow: 'hidden', lineHeight: 1.5, paddingTop: 8}}>
        5.00<br />+5.00<br />5.00<br />5.00
      </div>
      <div style={{position: 'absolute', left: 780, top: 590, width: 280, height: 130, background: C.ink2, border: outline(6), borderRadius: 18, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, padding: 16, boxSizing: 'border-box'}}>
        {Array.from({length: 10}, (_, i) => (
          <div key={i} style={{background: i === Math.floor(beatAt(frame) * 2) % 10 ? C.yolk : C.paper, border: outline(3), borderRadius: 6}} />
        ))}
      </div>
      {/* the ledger */}
      <div style={{position: 'absolute', left: 1110, top: 280, width: 720, height: 560, background: C.paper, border: outline(6), boxShadow: hardShadow(), transform: 'rotate(-3deg)', padding: '28px 36px', boxSizing: 'border-box', fontFamily: FONT.mono, color: C.ink}}>
        <div style={{fontFamily: FONT.legal, fontSize: 50, lineHeight: 1}}>ACCOUNTS RECEIVABLE</div>
        <div style={{borderTop: outline(5), margin: '16px 0 18px'}} />
        {[
          ['TOASTER', 'PAID'],
          ['COUCH', 'PAID'],
          ['GOOSE', 'PAID'],
        ].map(([k, v]) => (
          <div key={k} style={{display: 'flex', justifyContent: 'space-between', fontSize: 40, lineHeight: 1.5, color: C.ink2}}>
            <span>{k}</span>
            <span>{v}</span>
          </div>
        ))}
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 52, fontWeight: 800, lineHeight: 1.5, color: C.stamp, marginTop: 10, border: `6px solid ${C.stamp}`, borderRadius: 40, padding: '0 24px'}}>
          <span>FRIDGE</span>
          <span>$5.00</span>
        </div>
      </div>
      <MotionBox x={230} y={130} w={620} h={560} label="MOTION: PENGUIN" />
      <Caption text="A PENGUIN RUNS ACCOUNTING" />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 05 WINDOW: the moon misplaced my hat

const Moon: React.FC<SceneProps> = ({frame}) => {
  const tilt = -14 + wobble(frame, 9, 6);
  return (
    <Room>
      {/* window */}
      <div style={{position: 'absolute', left: 330, top: 70, width: 1260, height: 800, background: C.ink, border: `26px solid ${C.ink2}`, outline: outline(6), boxSizing: 'border-box', borderRadius: 18}} />
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 16}, (_, i) => (
          <circle key={i} cx={400 + hash(51, i) * 1120} cy={130 + hash(52, i) * 660} r={4 + hash(53, i) * 4} fill={C.paper} opacity={0.5 + 0.5 * Math.abs(Math.sin(frame / 20 + i))} />
        ))}
        <path d="M1360 96 V846" stroke={C.ink2} strokeWidth={22} />
      </svg>
      <GAt name="moon" x={650} y={230} size={560} />
      <Face x={860} y={520} size={70} mood="shifty" look={-0.4} />
      {/* the plaintiff's plum hat, on the moon's head, with its evidence tag */}
      <div style={{position: 'absolute', left: 720, top: 70, transform: `rotate(${tilt}deg)`, transformOrigin: '50% 90%'}}>
        <GAt name="hat" x={0} y={0} size={340} />
        <svg width={400} height={400} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <path d="M310 270 Q350 300 340 350" stroke={C.ink} strokeWidth={5} fill="none" />
        </svg>
        <div style={{position: 'absolute', left: 280, top: 340, background: C.paper, border: outline(5), padding: '4px 16px', fontFamily: FONT.legal, fontSize: 44, color: C.ink, transform: 'rotate(10deg)', whiteSpace: 'nowrap'}}>MY HAT</div>
      </div>
      {/* sill */}
      <div style={{position: 'absolute', left: 290, top: 860, width: 1340, height: 50, background: C.paper2, border: outline(6)}} />
      <MotionBox x={600} y={60} w={720} h={720} label="SUSPECT: MOON" />
      <Caption text="THE MOON MISPLACED MY HAT" />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 06 KITCHEN: the defendant, glowing

const KitchenCam: React.FC<SceneProps> = ({frame}) => {
  const glow = 0.18 + 0.1 * Math.sin(frame / 9);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, overflow: 'hidden'}}>
      <Kitchen frame={frame} moonHat={frame >= line('v2.06').startFrame}>
        <Light x={FRIDGE_HOME.x} y={FRIDGE_HOME.y - 400} rx={420} ry={520} opacity={glow} />
        <Fridge x={FRIDGE_HOME.x} y={FRIDGE_HOME.y} height={FRIDGE_HOME.height} frame={frame} hum={humAt(frame) + 0.15} mood="stare" look={-0.3} />
      </Kitchen>
      <Caption text="DEFENDANT: HUMMING" />
    </div>
  );
};

// ------------------------------------------------------------------ CAM 07 MUSIC ROOM: sandwich piano lessons / think about that

const Sandwich: React.FC<SceneProps> = ({frame}) => {
  const a = line('v2.07');
  const b = line('v2.08');
  const zin = ease.outBack(prog(frame, b.startFrame, b.startFrame + 6), 1.4);
  const zout = ease.inOutCubic(prog(frame, b.endFrame + 4, b.endFrame + 14));
  const z = 1 + 0.85 * zin * (1 - zout);
  const thinking = frame >= b.startFrame && frame < b.endFrame + 8;
  const bob = beatPulse(frame, 0.5);
  const keyPose = ((beatAt(frame) * 2) % 6) / 6;
  return (
    <Room floor={860}>
      <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transform: `scale(${z})`, transformOrigin: '560px 500px'}}>
        <Light x={1000} y={560} rx={700} ry={360} color="yolk" opacity={0.08} />
        <GAt name="piano" x={820} y={130} size={840} pose={keyPose} />
        {/* sheet music */}
        <div style={{position: 'absolute', left: 1060, top: 330, width: 340, height: 170, background: C.paper, border: outline(5), padding: '10px 16px', boxSizing: 'border-box', transform: 'rotate(-2deg)'}}>
          <div style={{fontFamily: FONT.legal, fontSize: 40, color: C.ink, lineHeight: 1}}>LESSON 1</div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{borderTop: `3px solid ${C.ink}`, marginTop: 18}} />
          ))}
        </div>
        {/* bench */}
        <div style={{position: 'absolute', left: 330, top: 720, width: 460, height: 40, background: C.ink2, border: outline(6), borderRadius: 10}} />
        <div style={{position: 'absolute', left: 360, top: 760, width: 26, height: 100, background: C.ink, border: outline(4)}} />
        <div style={{position: 'absolute', left: 734, top: 760, width: 26, height: 100, background: C.ink, border: outline(4)}} />
        {/* little arms on the keys */}
        <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <path d={`M700 ${600 - bob * 10} Q800 ${560 - bob * 30} 900 ${640 - bob * 20}`} stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: 380, top: 380 - bob * 16, width: 360, height: 360}}>
          <GAt name="sandwich" x={0} y={0} size={360} pose={bob * 0.25} />
          <Face x={180} y={150} size={46} mood={thinking ? 'stare' : 'happy'} look={thinking ? 0.8 : 0.5} talk={thinking ? 0 : bob * 0.5} />
        </div>
        {[0, 1, 2].map((i) => {
          const ph = ((frame - a.startFrame) / 40 + i / 3) % 1;
          if (frame < a.startFrame) return null;
          return <Note key={i} x={1100 + i * 180 + ph * 60} y={300 - ph * 220} size={80} opacity={1 - ph} rot={-10 + i * 10} />;
        })}
      </div>
      {thinking && (
        <ThoughtBubble x={1300} y={300} w={760} h={300} tx={760} ty={420} pop={popIn(frame, b.startFrame + 2, 8)} size={84}>
          THINK ABOUT THAT.
        </ThoughtBubble>
      )}
      {!thinking && <MotionBox x={340} y={330} w={460} h={430} label="MOTION: SANDWICH" />}
      <Caption text={thinking ? 'SANDWICH: THINKING ABOUT IT' : 'SANDWICH TOOK PIANO LESSONS'} />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 08 SIDEWALK: the sidewalk made spaghetti

const Sidewalk: React.FC<SceneProps> = ({frame}) => {
  const t = frame / 30;
  const talk = beatPulse(frame, 0.5) * 0.7;
  return (
    <Room>
      {/* street lamp */}
      <Light x={260} y={560} rx={320} ry={520} color="yolk" opacity={0.1} />
      <div style={{position: 'absolute', left: 240, top: 120, width: 34, height: 560, background: C.ink2, border: outline(5)}} />
      <div style={{position: 'absolute', left: 190, top: 90, width: 140, height: 60, background: C.yolk, border: outline(6), borderRadius: '50% 50% 10px 10px'}} />
      {/* the sidewalk: slab with joints, alive */}
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M-20 640 H1940 V930 H-20Z" fill={C.paper2} stroke={C.ink} strokeWidth={8} />
        {[260, 760, 1260, 1760].map((x, i) => (
          <path key={x} d={`M${x} 640 L${x - 110 + i * 30} 930`} stroke={C.ink} strokeWidth={5} />
        ))}
        <path d="M-20 930 H1940 V960 H-20Z" fill={C.ink2} stroke={C.ink} strokeWidth={6} />
        <path d="M-20 960 H1940 V1100 H-20Z" fill={C.ink} />
        <path d="M420 760 l40 30 l-20 40 l50 30" stroke={C.ink2} strokeWidth={4} fill="none" />
      </svg>
      {/* chef hat on the slab */}
      <div style={{position: 'absolute', left: 450, top: 600, width: 220, height: 120, background: C.paper, border: outline(6), borderRadius: '70px 70px 10px 10px', transform: 'rotate(-6deg)'}} />
      <Face x={560} y={810} size={140} mood="happy" talk={talk} />
      {/* pot, noodles, steam */}
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {[0, 1, 2].map((i) => {
          const ph = (t * 0.6 + i / 3) % 1;
          const x = 1040 + i * 110;
          const y = 520 - ph * 300;
          return (
            <path key={i} d={`M${x} ${y + 140} q-40 -35 0 -70 q40 -35 0 -70`} stroke={C.frost} strokeWidth={14} fill="none" strokeLinecap="round" opacity={1 - ph} />
          );
        })}
        <path d="M940 540 C980 600 1000 520 1040 600 C1080 680 1100 540 1150 610 C1190 680 1220 540 1260 600" stroke={C.yolk} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M960 540 C960 630 990 650 990 700" stroke={C.yolk} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M1230 560 C1250 640 1220 660 1240 720" stroke={C.yolk} strokeWidth={12} fill="none" strokeLinecap="round" />
        <rect x={880} y={545} width={440} height={260} rx={40} fill={C.ink2} stroke={C.ink} strokeWidth={8} />
        <rect x={860} y={530} width={480} height={40} rx={14} fill={C.ink2} stroke={C.ink} strokeWidth={8} />
        <path d="M880 620 H830 M1320 620 H1370" stroke={C.ink} strokeWidth={18} strokeLinecap="round" />
        <path d="M940 520 C980 480 1020 560 1060 500 C1100 450 1140 540 1180 490 C1220 450 1250 520 1270 510" stroke={C.yolk} strokeWidth={16} fill="none" strokeLinecap="round" />
        <circle cx={1100} cy={500} r={26} fill={C.stamp} stroke={C.ink} strokeWidth={6} />
      </svg>
      <GAt name="spaghetti" x={1400} y={560} size={300} pose={0.5} />
      <MotionBox x={400} y={300} w={1320} h={610} label="MOTION: SIDEWALK (COOKING)" />
      <Caption text="THE SIDEWALK MADE SPAGHETTI" />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 09 DOCK: the curtains own a boat

const Boat: React.FC<SceneProps> = ({frame}) => {
  const rock = Math.sin(frame / 14) * 4;
  const t = frame / 30;
  return (
    <Room>
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 10}, (_, i) => (
          <circle key={i} cx={100 + hash(61, i) * 1720} cy={80 + hash(62, i) * 400} r={4} fill={C.paper} opacity={0.6} />
        ))}
        <rect x={-20} y={760} width={SW + 40} height={340} fill={C.ink2} stroke={C.ink} strokeWidth={6} />
      </svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transform: `rotate(${rock}deg)`, transformOrigin: '960px 820px'}}>
        <GAt name="boat" x={560} y={240} size={800} />
        <GAt name="curtains" x={640} y={430} size={330} pose={0.5 + 0.5 * Math.sin(frame / 10)} />
        <Face x={805} y={590} size={50} mood="smug" />
        <Plate x={960} y={825} text="OWNER: THE CURTAINS" size={44} />
      </div>
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 6}, (_, i) => {
          const x = ((i * 360 + t * 80) % 2200) - 140;
          return <path key={i} d={`M${x} ${900 + (i % 2) * 70} q40 -24 80 0 q40 24 80 0`} stroke={C.frost} strokeWidth={8} fill="none" strokeLinecap="round" />;
        })}
      </svg>
      <MotionBox x={540} y={200} w={860} h={680} label="VESSEL: 1 BOAT" />
      <Caption text="THE CURTAINS OWN A BOAT" />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 10 GARDEN: jelly bean marries a winter coat

const Wedding: React.FC<SceneProps> = ({frame}) => {
  const married = wordFrame('v2.11', 'married');
  const coat = wordFrame('v2.11', 'coat');
  const happy = beatPulse(frame, 0.5);
  return (
    <Room floor={860}>
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M420 860 V420 A540 400 0 0 1 1500 420 V860" fill="none" stroke={C.ink} strokeWidth={56} />
        <path d="M420 860 V420 A540 400 0 0 1 1500 420 V860" fill="none" stroke={C.yolk} strokeWidth={38} />
        {Array.from({length: 9}, (_, i) => {
          const a = Math.PI * (i / 8);
          return <circle key={i} cx={960 - Math.cos(a) * 540} cy={420 - Math.sin(a) * 400} r={22} fill={i % 2 ? C.stamp : C.paper} stroke={C.ink} strokeWidth={5} />;
        })}
        {/* rice on the grass */}
        {Array.from({length: 26}, (_, i) => (
          <ellipse key={i} cx={460 + hash(71, i) * 1000} cy={872 + hash(72, i) * 60} rx={8} ry={4} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        ))}
      </svg>
      {/* JUST MARRIED banner */}
      <div style={{position: 'absolute', left: 960, top: 150, transform: 'translate(-50%, 0) rotate(-2deg)', background: C.paper, border: outline(6), boxShadow: hardShadow(8), padding: '8px 36px', fontFamily: FONT.display, fontWeight: 800, fontSize: 86, lineHeight: 1, color: C.ink, whiteSpace: 'nowrap', zIndex: 5}}>
        JUST MARRIED
      </div>
      {/* the bride: a jelly bean in a veil */}
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M640 560 C560 620 540 760 560 860 L700 860 C660 760 680 640 740 560Z" fill={C.paper} stroke={C.ink} strokeWidth={6} />
      </svg>
      <div style={{position: 'absolute', left: 620, top: 500 - happy * 14, width: 360, height: 360}}>
        <GAt name="jellybean" x={0} y={0} size={360} />
        <Face x={170} y={190} size={50} mood="happy" />
        <div style={{position: 'absolute', left: 60, top: 20, width: 120, height: 34, background: C.paper, border: outline(5), borderRadius: 20, transform: 'rotate(-18deg)'}} />
      </div>
      {/* holding hands */}
      <svg width={SW} height={SH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M950 720 Q1000 700 1030 690" stroke={C.ink} strokeWidth={12} fill="none" strokeLinecap="round" />
      </svg>
      <GAt name="coat" x={960} y={380} size={480} />
      <Face x={1200} y={560} size={56} mood="happy" />
      <Steve x={1660} y={880} size={260} mood="stare" look={-1} />
      <ConfettiBurst frame={frame} at={married} x={960} y={320} kind="confetti" count={90} power={0.75} angle={-90} spread={150} life={45} seed={9} size={22} />
      <ConfettiBurst frame={frame} at={coat} x={960} y={320} kind="confetti" count={90} power={0.8} angle={-90} spread={170} life={40} seed={19} size={22} />
      <MotionBox x={560} y={330} w={760} h={560} label="EVENT: WEDDING" />
      <Caption text="JELLY BEAN WEDS WINTER COAT" />
    </Room>
  );
};

// ------------------------------------------------------------------ CAM 11 FRONT PORCH: Steve

const Porch: React.FC<SceneProps> = ({frame}) => (
  <Room floor={900}>
    <Light x={1500} y={360} rx={360} ry={420} color="yolk" opacity={0.12} />
    <div style={{position: 'absolute', left: 1040, top: 180, width: 420, height: 720, background: C.ink2, border: outline(8), borderRadius: '14px 14px 0 0'}} />
    <div style={{position: 'absolute', left: 1390, top: 520, width: 36, height: 36, borderRadius: '50%', background: C.yolk, border: outline(5)}} />
    <div style={{position: 'absolute', left: 1540, top: 300, width: 70, height: 100, background: C.yolk, border: outline(6), borderRadius: 14}} />
    <div style={{position: 'absolute', left: 980, top: 900, width: 540, height: 70, background: C.paper2, border: outline(6), fontFamily: FONT.legal, fontSize: 48, color: C.ink, textAlign: 'center', lineHeight: '70px'}}>WELCOME</div>
    <Steve x={640} y={930} size={640} mood="stare" look={Math.sin(frame / 40) * 0.3} />
    <Caption text="VISITOR: STEVE (?)" />
  </Room>
);

// ------------------------------------------------------------------ CAM 12 BASEMENT: no signal

const NoSignal: React.FC<SceneProps> = () => {
  const bars = [C.paper, C.yolk, C.frost, C.cash, C.plum, C.stamp, C.night];
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, display: 'flex'}}>
      {bars.map((b, i) => (
        <div key={i} style={{flex: 1, background: b, borderRight: outline(4)}} />
      ))}
      <Plate x={960} y={540} text="NO SIGNAL" size={120} font="display" />
    </div>
  );
};

export type Feed = {cam: string; Comp: React.FC<SceneProps>};
export const FEEDS: Feed[] = [
  {cam: 'CAM 01 MAILBOX', Comp: Mailbox},
  {cam: 'CAM 02 HALL CLOSET', Comp: Shoe},
  {cam: 'CAM 03 STAIRS', Comp: Stairs},
  {cam: 'CAM 04 OFFICE', Comp: Office},
  {cam: 'CAM 05 WINDOW', Comp: Moon},
  {cam: 'CAM 06 KITCHEN', Comp: KitchenCam},
  {cam: 'CAM 07 MUSIC ROOM', Comp: Sandwich},
  {cam: 'CAM 08 SIDEWALK', Comp: Sidewalk},
  {cam: 'CAM 09 DOCK', Comp: Boat},
  {cam: 'CAM 10 GARDEN', Comp: Wedding},
  {cam: 'CAM 11 PORCH', Comp: Porch},
  {cam: 'CAM 12 BASEMENT', Comp: NoSignal},
];
export const FRIDGE_TILE = 5;
export const STEVE_TILE = 10;
