// Things in the air. Closed-form: every particle's position is a pure function of the global frame and its seed,
// so any frame renders alone and identically.
//   <ConfettiField kind="bills">  money falling (hooks; level from moneyLevelAt)
//   <ConfettiField kind="receipts"> receipts falling
//   <ConfettiField kind="confetti"> plain confetti (sparingly: "confetti in my shoe")
//   <ConfettiBurst> one-shot burst from a point.
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {areFontsReady, fontsReady} from '../fonts';
import {CONFETTI_COLORS, C} from '../theme';
import {FPS} from '../../data/timing';
import {moneyLevelAt} from '../../data/contract';
import {hash} from '../rng';

const MAX = 220;

const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fontsIn, setFontsIn] = useState(areFontsReady());
  const [handle] = useState(() => (areFontsReady() ? null : delayRender('canvas waits for fonts')));
  useEffect(() => {
    if (!fontsIn) fontsReady.then(() => setFontsIn(true));
  }, [fontsIn]);
  useLayoutEffect(() => {
    if (fontsIn && handle !== null) continueRender(handle);
  }, [fontsIn, handle]);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    draw(ctx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, fontsIn]);
  return ref;
};

export type ParticleKind = 'bills' | 'receipts' | 'confetti';

const drawPiece = (ctx: CanvasRenderingContext2D, kind: ParticleKind, x: number, y: number, rot: number, flip: number, size: number, color: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, flip);
  if (kind === 'bills') {
    const w = size * 2.4, h = size * 1.05;
    ctx.fillStyle = C.cash;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.5;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = C.paper;
    ctx.beginPath();
    ctx.ellipse(0, 0, h * 0.3, h * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.cash;
    ctx.font = `800 ${Math.round(h * 0.5)}px 'Bricolage'`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5', 0, 1);
  } else if (kind === 'receipts') {
    const w = size * 1.2, h = size * 2.2;
    ctx.fillStyle = C.paper;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = C.ink2;
    for (let k = 0; k < 4; k++) ctx.fillRect(-w * 0.32, -h * 0.32 + k * h * 0.17, w * (k % 2 ? 0.45 : 0.64), Math.max(1, h * 0.04));
  } else {
    ctx.fillStyle = color;
    ctx.fillRect(-size / 2, -size * 0.3, size, size * 0.6);
  }
  ctx.restore();
};

export const ConfettiField: React.FC<{
  frame: number; // GLOBAL frame
  kind?: ParticleKind;
  level?: number; // 0..1, default moneyLevelAt(frame)
  mode?: 'fall' | 'float' | 'orbit';
  seed?: number;
  speed?: number;
  center?: {x: number; y: number};
  spin?: number;
  opacity?: number;
  size?: number;
}> = ({frame, kind = 'bills', level, mode = 'fall', seed = 7, speed = 1, center = {x: 960, y: 520}, spin = 1, opacity = 1, size = 26}) => {
  const lv = level ?? moneyLevelAt(frame);
  const n = Math.round(Math.max(0, Math.min(1, lv)) * MAX);
  const t = (frame / FPS) * speed;
  const ref = useCanvas(
    (ctx) => {
      ctx.globalAlpha = opacity;
      for (let i = 0; i < n; i++) {
        const h0 = hash(seed, i), h1 = hash(seed + 1, i), h2 = hash(seed + 2, i), h3 = hash(seed + 3, i), h4 = hash(seed + 4, i);
        const color = CONFETTI_COLORS[Math.floor(h4 * CONFETTI_COLORS.length)];
        const sz = size * (0.75 + h2 * 0.5);
        const flip = Math.cos(t * (2 + h2 * 3) + h0 * 6.28);
        if (mode === 'orbit') {
          const R = 330 + h0 * 620;
          const a = h1 * 6.283 + t * (0.25 + h2 * 0.5) * spin * (h3 > 0.5 ? 1 : -1) * (520 / R);
          drawPiece(ctx, kind, center.x + Math.cos(a) * R * 1.15, center.y + Math.sin(a) * R * 0.5, a + t, flip, sz, color);
        } else {
          const v = mode === 'float' ? 40 + h1 * 50 : 140 + h1 * 160;
          const span = 1080 + 160;
          const y = ((h0 * span + t * v) % span) - 80;
          const amp = mode === 'float' ? 70 : 40;
          const x = h3 * 1980 - 30 + Math.sin(t * (1 + h2 * 1.5) + h4 * 6.28) * amp;
          drawPiece(ctx, kind, x, y, t * (0.6 + h1 * 2) + h2 * 6, flip, sz, color);
        }
      }
    },
    [frame, n, kind, mode, seed, speed, center.x, center.y, spin, opacity, size],
  );
  if (n === 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <canvas ref={ref} width={1920} height={1080} />
    </AbsoluteFill>
  );
};

export const ConfettiBurst: React.FC<{frame: number; at: number; x: number; y: number; kind?: ParticleKind; count?: number; power?: number; life?: number; seed?: number; spread?: number; angle?: number; size?: number}> = ({
  frame,
  at,
  x,
  y,
  kind = 'confetti',
  count = 80,
  power = 1,
  life = 40,
  seed = 5,
  spread = 360,
  angle = -90,
  size = 16,
}) => {
  const d = frame - at;
  const ref = useCanvas(
    (ctx) => {
      if (d < 0 || d > life) return;
      const t = d / FPS;
      ctx.globalAlpha = d > life * 0.7 ? 1 - (d - life * 0.7) / (life * 0.3) : 1;
      for (let i = 0; i < count; i++) {
        const a = ((angle + (hash(seed, i) - 0.5) * spread) * Math.PI) / 180;
        const v = (500 + hash(seed + 1, i) * 900) * power;
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 0.5 * 1800 * t * t;
        const color = CONFETTI_COLORS[Math.floor(hash(seed + 2, i) * CONFETTI_COLORS.length)];
        drawPiece(ctx, kind, px, py, t * 8 + i, Math.cos(t * 12 + i), size * (0.8 + hash(seed + 3, i) * 0.5), color);
      }
    },
    [frame, at, x, y, kind, count, power, life, seed, spread, angle, size],
  );
  if (d < 0 || d > life) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <canvas ref={ref} width={1920} height={1080} />
    </AbsoluteFill>
  );
};
