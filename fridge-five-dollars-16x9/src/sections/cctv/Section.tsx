// The 'cctv' folder: verse 2 (the CCTV stakeout) and pre-hook 2 (everything turns into question marks).
//
// The world is a security monitor wall: twelve CCTV feeds of the house at night, a desk in front (Steve sits on it).
// Verse 2: every line punches into one feed full screen (zoom from the wall, or a whip from the previous feed), holds,
// and sometimes returns to the wall. Pre-hook 2: pull back from the last feed to the whole wall; feed by feed, on the
// words, everything glitches to static and becomes a question mark; the defendant's feed goes last; then a beat of
// total stillness (even the clocks stop) before hook 2 cuts in.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SectionProps} from '../../lib/sectionRoot';
import {useGlobalFrame} from '../../lib/context';
import {Camera, CutFlash, REST_POSE, WhipLines} from '../../lib/camera';
import {CCTVFrame, DebtTicker, Steve, StickyNote} from '../../lib/props';
import {Glyph} from '../../lib/glyphs';
import {LyricCard, wordsOf} from '../../lib/type';
import {C, outline, hardShadow} from '../../lib/theme';
import {Pose, lerpPose} from '../../data/contract';
import {BEAT_FRAMES, line, section} from '../../data/timing';
import {clamp, ease, popIn, prog} from '../../lib/motion';
import {hash} from '../../lib/rng';
import {FEEDS, FRIDGE_TILE} from './scenes';
import {SH, SW, Static} from './bits';

// ------------------------------------------------------------------ the monitor wall (world px)

const TW = 420;
const TH = 236;
const GAP = 22;
const X0 = (1920 - (4 * TW + 3 * GAP)) / 2;
const Y0 = 44;
const tileXY = (i: number) => ({x: X0 + (i % 4) * (TW + GAP), y: Y0 + Math.floor(i / 4) * (TH + GAP)});
const tilePose = (i: number): Pose => {
  const {x, y} = tileXY(i);
  return {x: x + TW / 2, y: y + TH / 2, scale: 1920 / TW, rot: 0};
};

const ZOOM = 7;
const WHIP = 6;

// What a tile shows: the live scene, or (pre-hook) static / a question mark.
type TileState = {kind: 'live'} | {kind: 'static'; seed: number} | {kind: 'question'; pop: number};

const SceneIn: React.FC<{i: number; frame: number; scale: number; state?: TileState}> = ({i, frame, scale, state = {kind: 'live'}}) => {
  const {Comp} = FEEDS[i];
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transform: `scale(${scale})`, transformOrigin: '0 0'}}>
      {state.kind === 'live' && <Comp frame={frame} />}
      {state.kind === 'static' && <Static frame={frame} seed={state.seed} />}
      {state.kind === 'question' && (
        <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, background: C.night}}>
          <div
            style={{
              position: 'absolute',
              left: SW / 2 - 400,
              top: SH / 2 - 400,
              width: 800,
              height: 800,
              borderRadius: '50%',
              background: C.paper,
              border: outline(24),
              boxShadow: hardShadow(36),
              transform: `scale(${state.pop})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
            }}
          >
            <Glyph name="question" size={640} />
          </div>
        </div>
      )}
    </div>
  );
};

const FullFeed: React.FC<{i: number; frame: number}> = ({i, frame}) => (
  <CCTVFrame x={0} y={0} w={1920} h={1080} cam={FEEDS[i].cam} frame={frame}>
    <SceneIn i={i} frame={frame} scale={1} />
  </CCTVFrame>
);

const Wall: React.FC<{frame: number; highlight?: number; states?: (i: number) => TileState; jitter?: (i: number) => number; steveLook?: number}> = ({
  frame,
  highlight,
  states,
  jitter,
  steveLook = -0.6,
}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
    {/* wall housing */}
    <div style={{position: 'absolute', left: -400, top: -300, width: 2720, height: 1120, background: C.ink}} />
    <div style={{position: 'absolute', left: X0 - 26, top: Y0 - 24, width: 4 * TW + 3 * GAP + 52, height: 3 * TH + 2 * GAP + 48, background: C.ink2, border: outline(6), borderRadius: 18}} />
    {FEEDS.map((f, i) => {
      const {x, y} = tileXY(i);
      const st = states ? states(i) : ({kind: 'live'} as TileState);
      const j = jitter ? jitter(i) : 0;
      const glowFridge = i === FRIDGE_TILE && st.kind === 'live';
      return (
        <div key={i} style={{position: 'absolute', left: x + j, top: y - j * 0.4, width: TW, height: TH}}>
          {glowFridge && <div style={{position: 'absolute', left: -14, top: -14, width: TW + 28, height: TH + 28, borderRadius: 14, background: C.frost, opacity: 0.35 + 0.25 * Math.sin(frame / 8)}} />}
          <CCTVFrame x={0} y={0} w={TW} h={TH} cam={f.cam} frame={frame}>
            <SceneIn i={i} frame={frame} scale={(TW - 10) / SW} state={st} />
          </CCTVFrame>
          {highlight === i && <div style={{position: 'absolute', left: -8, top: -8, width: TW + 16, height: TH + 16, border: `8px solid ${C.yolk}`, boxSizing: 'border-box', opacity: Math.floor(frame / 4) % 2 ? 1 : 0.55}} />}
        </div>
      );
    })}
    {/* the security desk */}
    <div style={{position: 'absolute', left: -400, top: 850, width: 2720, height: 34, background: C.paper2, border: outline(6)}} />
    <div style={{position: 'absolute', left: -400, top: 884, width: 2720, height: 500, background: C.ink2, border: outline(6)}} />
    <div style={{position: 'absolute', left: 620, top: 800, width: 520, height: 70, background: C.ink, border: outline(5), borderRadius: 10}} />
    <div style={{position: 'absolute', left: 1180, top: 770, width: 80, height: 96, background: C.paper, border: outline(5), borderRadius: '6px 6px 16px 16px'}} />
    <StickyNote x={1370} y={800} text="WATCH THE FRIDGE" size={150} rot={-6} />
    <Steve x={330} y={866} size={170} mood="stare" look={steveLook} />
  </div>
);

// ------------------------------------------------------------------ verse 2: the shot list

type Ev = {tile: number; mode: 'zoom' | 'whip'; at: number; gridFrom?: number};
const events = (): Ev[] => {
  const S = section('verse2').startFrame;
  const st = (id: string) => line(id).startFrame;
  const en = (id: string) => line(id).endFrame;
  const zoomAt = (id: string, gridFrom: number) => Math.max(st(id) - 3, gridFrom + 6);
  return [
    {tile: 0, mode: 'zoom', at: S + 4, gridFrom: S},
    {tile: 1, mode: 'whip', at: st('v2.02') - 3},
    {tile: 2, mode: 'zoom', at: zoomAt('v2.03', en('v2.02')), gridFrom: en('v2.02')},
    {tile: 3, mode: 'whip', at: st('v2.05') - 3},
    {tile: 4, mode: 'whip', at: st('v2.06') - 3},
    {tile: 6, mode: 'zoom', at: zoomAt('v2.07', en('v2.06')), gridFrom: en('v2.06')},
    {tile: 7, mode: 'whip', at: st('v2.09') - 1},
    {tile: 8, mode: 'whip', at: st('v2.10') - 3},
    {tile: 9, mode: 'zoom', at: zoomAt('v2.11', en('v2.10')), gridFrom: en('v2.10')},
  ];
};

const Verse: React.FC<{frame: number}> = ({frame}) => {
  const evs = events();
  let k = -1;
  evs.forEach((e, i) => {
    if ((e.mode === 'zoom' ? e.gridFrom ?? e.at : e.at) <= frame) k = i;
  });
  const e = evs[Math.max(0, k)];
  const ticker = <DebtTicker frame={frame} />;

  // wall (with or without a punch-in under way)
  if (e.mode === 'zoom' && frame < e.at + ZOOM) {
    const t = ease.inCubic(prog(frame, e.at, e.at + ZOOM));
    return (
      <AbsoluteFill style={{background: C.night}}>
        <Camera pose={lerpPose(REST_POSE, tilePose(e.tile), t)} background={C.ink}>
          <Wall frame={frame} highlight={e.tile} />
        </Camera>
        {t < 0.2 && ticker}
        <CutFlash frame={frame} at={e.gridFrom ?? e.at} color={C.paper} />
      </AbsoluteFill>
    );
  }
  // whip from the previous feed
  if (e.mode === 'whip' && frame < e.at + WHIP) {
    const prev = evs[k - 1].tile;
    const t = clamp((frame - e.at) / WHIP);
    const p = ease.inOutCubic(t);
    const speed = Math.sin(Math.PI * t);
    return (
      <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
        <AbsoluteFill style={{filter: speed > 0.05 ? `blur(${(speed * 14).toFixed(2)}px)` : undefined}}>
          <AbsoluteFill style={{transform: `translateX(${-p * 1920}px)`}}>
            <FullFeed i={prev} frame={frame} />
          </AbsoluteFill>
          <AbsoluteFill style={{transform: `translateX(${(1 - p) * 1920}px)`}}>
            <FullFeed i={e.tile} frame={frame} />
          </AbsoluteFill>
        </AbsoluteFill>
        <WhipLines amount={speed} angle={0} seed={k} />
      </AbsoluteFill>
    );
  }
  // full-screen feed (a close-up: no ticker)
  return (
    <AbsoluteFill style={{background: C.night}}>
      <FullFeed i={e.tile} frame={frame} />
      <CutFlash frame={frame} at={e.at + (e.mode === 'zoom' ? ZOOM : WHIP)} color={C.paper} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ pre-hook 2: everything seems perfectly questionable

const PreHook: React.FC<{frame: number}> = ({frame}) => {
  const L = line('p2.01');
  const S2 = section('prehook2').startFrame;
  const freezeAt = L.endFrame; // a beat (and a bit) of total stillness before hook 2
  const f = Math.min(frame, freezeAt);
  const pull = Math.round(BEAT_FRAMES * 2);
  const pose = lerpPose(tilePose(9), REST_POSE, ease.inOutCubic(prog(f, S2, S2 + pull)));
  const w = wordsOf(L);
  // tiles go to static in groups on the words; the defendant's feed (the fridge) goes last
  const groups: [number, number[]][] = [
    [Math.max(w[1].at, S2 + pull - 6), [0, 3, 11, 8]],
    [w[2].at, [1, 6, 4, 10]],
    [w[3].at, [2, 7, 9]],
    [w[3].at + Math.round(BEAT_FRAMES), [FRIDGE_TILE]],
  ];
  const glitchAt = (i: number) => {
    for (const [at, tiles] of groups) {
      const k = tiles.indexOf(i);
      if (k >= 0) return at + k * 3;
    }
    return freezeAt;
  };
  const STATIC_FOR = 7;
  const states = (i: number): TileState => {
    const g = glitchAt(i);
    if (f < g) return {kind: 'live'};
    if (f < g + STATIC_FOR) return {kind: 'static', seed: i + 1};
    return {kind: 'question', pop: popIn(f, g + STATIC_FOR, 8)};
  };
  const jitter = (i: number) => {
    const g = glitchAt(i);
    return f >= g && f < g + STATIC_FOR ? (hash(i * 31 + f, 1) - 0.5) * 24 : 0;
  };
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Camera pose={pose} background={C.ink}>
        <Wall frame={f} states={states} jitter={jitter} steveLook={frame >= freezeAt ? 0 : -0.6} />
      </Camera>
      <DebtTicker frame={f} />
      <LyricCard line={L} frame={frame} size={54} x={940} y={985} width={1150} card="paper" enter={ease.outBack(clamp((frame - L.startFrame + 2) / 8))} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------

const Section: React.FC<SectionProps> = ({id}) => {
  const frame = useGlobalFrame();
  return id === 'prehook2' ? <PreHook frame={frame} /> : <Verse frame={frame} />;
};
export default Section;
