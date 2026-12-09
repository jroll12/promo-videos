// 10 s test card over the start of hook 1. Proves the pipeline end to end and shows every shared piece: the kitchen,
// the fridge cycling through its moods with hum, sweat, door and freezer, Steve, the plaintiff's hand, the debt
// ticker, money in the air, paperwork props, glyphs, hook type on real word timing, beat flash against the audio.
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {useGlobalFrame} from '../lib/context';
import {Camera, REST_POSE, punch} from '../lib/camera';
import {Fridge, Kitchen, Steve, Hand, DebtTicker, StampMark, Receipt, FiveBill, MagnetLetters} from '../lib/props';
import {ConfettiField} from '../lib/confetti';
import {Glyph, GLYPHS, Mood} from '../lib/glyphs';
import {HookType} from '../lib/type';
import {C, FONT, outline, SHAPE} from '../lib/theme';
import {FRIDGE_HOME, humAt} from '../data/contract';
import {AUDIO_FILE, barAt, beatAt, frameOfBar, section} from '../data/timing';
import {beatPulse, clamp, ease} from '../lib/motion';

export const TESTCARD_FRAMES = 300;
const MOODS: Mood[] = ['smug', 'shifty', 'guilty', 'shocked', 'happy', 'sleepy', 'stare'];

export const TestCard: React.FC = () => {
  const frame = useGlobalFrame();
  const s = section('hook1');
  const local = frame - s.startFrame;
  const bar = barAt(frame);
  const beat = beatAt(frame);
  const pulse = beatPulse(frame, 0.4);
  const mood = MOODS[Math.floor(Math.max(0, beat - s.startBar * 4) / 2) % MOODS.length];
  const door = clamp((local - 200) / 15) * (1 - clamp((local - 250) / 15));
  const freezer = clamp((local - 150) / 12) * (1 - clamp((local - 190) / 12));
  const pose = {...REST_POSE, scale: punch(frame, frameOfBar(s.startBar + 1), 0.05, 10)};
  const stampAt = frameOfBar(s.startBar + 2);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Camera pose={pose}>
        <Kitchen frame={frame}>
          <Fridge
            x={FRIDGE_HOME.x}
            y={FRIDGE_HOME.y}
            height={FRIDGE_HOME.height}
            frame={frame}
            mood={mood}
            talk={pulse * 0.6}
            hum={humAt(frame) + pulse * 0.2}
            sweat={mood === 'guilty' || mood === 'shocked' ? 1 : 0}
            doorOpen={door}
            freezerOpen={freezer}
            magnets="NEXT TUE"
          />
          <Steve x={560} y={560} size={130} mood="stare" look={Math.sin(local / 20)} />
          <div style={{position: 'absolute', left: 40, top: 150, display: 'flex', flexWrap: 'wrap', width: 560, gap: 8, padding: 10, background: C.paper, border: outline(SHAPE.thin)}}>
            {GLYPHS.map((g, i) => (
              <Glyph key={g} name={g} size={44} pose={(local / 30 + i * 0.1) % 1} />
            ))}
          </div>
          <Receipt x={1560} y={110} width={260} title="KITCHEN MART" lines={[{label: 'MILK', amount: '2.49'}, {label: 'EGG (STEVE)', amount: '0.00'}, {label: 'PATIENCE', amount: '-'}]} total="$5.00" unroll={clamp(local / 60)} rot={4} />
          <FiveBill x={330} y={800} width={300} rot={-8} face={local > 150} />
        </Kitchen>
      </Camera>
      <ConfettiField frame={frame} kind="bills" mode={local < 150 ? 'fall' : 'orbit'} spin={1.6} />
      <Hand x={160 + ease.outBack(clamp(local / 12)) * 120} y={1180} rot={35} kind={local > 100 ? 'fist' : 'point'} size={300} />
      <StampMark x={960} y={760} text="UNPAID" size={90} slam={clamp((frame - stampAt) / 6)} />
      <div style={{position: 'absolute', left: 980, top: 40}}>
        <MagnetLetters text="IOU $5" size={70} seed={3} />
      </div>
      <HookType section="hook1" frame={frame} intensity={0.4} pulse={pulse} />
      <DebtTicker frame={frame} />
      <div
        style={{
          position: 'absolute',
          left: 24,
          top: 24,
          padding: '8px 14px',
          background: pulse > 0.5 ? (Math.floor(beat + 1e-6) % 4 === 0 ? C.stamp : C.yolk) : C.paper,
          border: outline(SHAPE.thin),
          borderRadius: SHAPE.radiusSmall,
          fontFamily: FONT.mono,
          fontWeight: 800,
          fontSize: 22,
          color: C.ink,
          zIndex: 100,
        }}
      >
        bar {Math.floor(bar)} · beat {(Math.floor(beat + 1e-6) % 4) + 1} · f{frame} · {mood} · hum {humAt(frame).toFixed(2)}
      </div>
    </AbsoluteFill>
  );
};

export const TestCardWithAudio: React.FC = () => (
  <>
    <TestCard />
    <Audio src={staticFile(AUDIO_FILE)} trimBefore={section('hook1').startFrame} />
  </>
);
