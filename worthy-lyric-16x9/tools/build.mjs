#!/usr/bin/env node
// Builds the "Worthy Is the Son of God" lyric video (16:9) from what was measured in the song:
//   lyrics.json         what is sung (display words, declaration mask, scripture references)
//   build/timing.json   when each word is sung (forced alignment, checked blind by tools/verify_timing.py)
//   build/beats.json    the beat and bar grid (librosa on the instrumental stem)
//   build/measure.json  the real widths of the display strings in the film's fonts (tools/measure.cjs)
// Every cue is computed from those files; there are no hand-typed times. Run: node tools/build.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createProject, rng, pack, r3 } from "./cues.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = createProject(ROOT, { width: 1920, height: 1080, preset: "landscape", ground: "#111827", captions: false, audio: { src: "assets/music/song.wav", group: "music" } });
const { L, W, Wend } = p;
const lyr = JSON.parse(p.rd("lyrics.json"));
const meta = Object.fromEntries(lyr.sections.flatMap((s) => s.lines.map((l) => [l.id, l])));
const BEATS = JSON.parse(p.rd("build/beats.json"));
const M = JSON.parse(p.rd("build/measure.json"));
const CSS = p.rd("src/_shared.css").trimEnd();
const LIB = p.rd("src/_lib.js").trimEnd();
const AUDIO = p.timing.duration; // 211.85 s of trimmed song
const HIT = 209.81; // the final hit: largest 10 ms energy rise in song.wav (measured; the lyric tag says "no fade-out")
const TOTAL = r3(AUDIO + 3); // the end card holds 3 s past the ring-out
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const ws = (id) => L[id].words.map((w) => w.start);
const nearest = (list, t) => list.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));

// ── scenes and cuts: each cut is the beat nearest 0.45 s before the section's first sung word ──
function cutBefore(id, lead = 0.45, gap = 0.3) {
  const s = L[id].start;
  return nearest(BEATS.beats.filter((b) => b <= s - gap), s - lead);
}
const ORDER = [
  ["intro", "it", 0],
  ["creation", "cr", nearest(BEATS.downbeats, 7.4)],
  ["c1", "c1", cutBefore("C1.1")],
  ["incarnation", "ic", cutBefore("V2.1")],
  ["c2", "c2", cutBefore("C2.1")],
  ["wall", "wl", cutBefore("V3.1")],
  ["thomas", "th", cutBefore("B.1")],
  ["fc", "fc", cutBefore("FC.1")],
  ["end", "en", cutBefore("T.1")],
];
const SC = {};
ORDER.forEach(([id, P, start], i) => {
  const end = i + 1 < ORDER.length ? ORDER[i + 1][2] : TOTAL;
  SC[id] = { id, P, start: r3(start), end: r3(end), dur: r3(end - start) };
});
const at = (sc) => (t) => r3(t - sc.start);
const local = (sc, list) => list.filter((t) => t >= sc.start - 2.5 && t <= sc.end).map((t) => r3(t - sc.start));

function writeScene(src, sc, T, slots = {}) {
  let s = p.stamp(`src/${src}.html`, { dur: sc.dur, ...T }, slots);
  s = s.replace("/*{{CSS}}*/", CSS.trim()).replace("/*{{LIB}}*/", LIB.trim()).replaceAll("__P__", sc.P).replaceAll("__ID__", sc.id);
  p.wr(`compositions/${sc.id}.html`, s);
}

// ── lyric markup ──
function spans(P, words, hl, verse, k0 = 0) {
  return words
    .map((w, j) => {
      const k = k0 + j, e = esc(w);
      if (hl[j] && verse) return `<span class="${P}-w ${P}-w${k} ${P}-gw"><span class="${P}-grad">${e}</span><span class="${P}-gu">${e}</span></span>`;
      return `<span class="${P}-w ${P}-w${k}${hl[j] ? ` ${P}-grad` : ""}">${e}</span>`;
    })
    .join(" ");
}

// verse stair. groups: arrays of line ids; the stair resets between groups. groupOut[i]: when group i's last lines leave (null: with the scene)
function verse(sc, groups, o = {}) {
  const loc = at(sc), P = sc.P;
  const top = o.top ?? 820, up = 92, ds = 0.8;
  const lines = [];
  let html = "";
  groups.forEach((ids, gi) => {
    const ins = ids.map((id, i) => {
      const s = L[id].start;
      const prevLast = i ? L[ids[i - 1]].words.at(-1).start : -1e9;
      return loc(Math.min(s - 0.12, Math.max(s - 0.42, prevLast + 0.25))); // never dim a line while its last word is being lit
    });
    const gOut = o.groupOut?.[gi] ?? null;
    ids.forEach((id, i) => {
      const m = meta[id];
      let demote = i + 1 < ids.length ? ins[i + 1] : null;
      const out = i + 2 < ids.length ? ins[i + 2] : gOut;
      if (out != null && demote != null && demote >= out - 0.05) demote = null;
      const n = lines.length;
      const row = { id: `${P}-l${n}`, in: ins[i], w: ws(id).map(loc), g: m.hl.map(Boolean), ref: m.ref ? r3(ins[i] + 0.3) : null, demote, out, up, ds };
      lines.push(row);
      html += `      <div class="${P}-ly" id="${row.id}" style="top:${top}px">${spans(P, m.words, m.hl, true)}</div>\n`;
      if (m.ref) html += `      <div class="${P}-ref" id="${row.id}-ref" style="top:${top + 88}px">${esc(m.ref)}</div>\n`;
    });
  });
  return { lines, html };
}

// headline sizing from measured widths: one row if it can be at least 128 px, else two rows broken after punctuation where possible
const OF = '600 "Outfit PV"|';
// Revelation 7:9 (C1.7) is not shown: it would replace "Matthew 1:23 · John 14:6" after 1.3 s, under its read time,
// and Philippians 2:10-11 on the next line covers "every tongue". It stays in lyrics.json and RESEARCH.md.
const HIDE_REF = new Set(["C1.7"]);
const REF_Y = 884; // chorus references: one fixed slot under the tallest (two-row) headline
function wOf(s) {
  const v = M[OF + s];
  if (v == null) throw new Error(`"${s}" was not measured: run tools/measure.cjs`);
  return v;
}
// where a two-row headline breaks when it has no punctuation to break after: between phrases, as sung
const BREAK = { "Let every tongue and every tribe": 3, "Let every voice and every heart": 3, "Praise Him world without end!": 2 };
function fit(text, words, maxW = 1640, maxS = 168) {
  const sp = M[OF + " "];
  const rowW = (a, b) => words.slice(a, b).reduce((s, w) => s + wOf(w), 0) + (b - a - 1) * sp;
  const one = M[OF + text] ?? rowW(0, words.length);
  const s1 = Math.min(maxS, (maxW * 100) / one);
  if (s1 >= 128 || words.length < 2) return { size: Math.floor(s1), rows: [words.length] };
  let best = null;
  for (let k = 1; k < words.length; k++) {
    const m = Math.max(rowW(0, k), rowW(k, words.length));
    const score = BREAK[text] != null ? (k === BREAK[text] ? 0 : 1) : m * (/[,:;!?.]$/.test(words[k - 1]) ? 1 : 1.25);
    if (!best || score < best.score) best = { k, m, score };
  }
  return { size: Math.floor(Math.min(maxS, (maxW * 100) / best.m)), rows: [best.k, words.length] };
}
function rowsHtml(P, m, f, plain) {
  let a = 0;
  return f.rows
    .map((b) => {
      const s = plain ? esc(m.words.slice(a, b).join(" ")) : spans(P, m.words.slice(a, b), m.hl.slice(a, b), false, a);
      a = b;
      return s;
    })
    .join("<br />");
}
// headline stair: the line being sung is the headline; it steps up to the eyebrow when the next is sung
function heads(sc, ids, o = {}) {
  const loc = at(sc), P = sc.P;
  const cy = 540, eyeY = 250, eyeS = 46;
  const firsts = ids.map((id) => loc(L[id].words[0].start));
  const lines = [], geo = {};
  let html = "", back = "";
  ids.forEach((id, i) => {
    const m = meta[id], f = fit(m.text, m.words);
    const h = f.rows.length * f.size * 1.04, top = r3(cy - h / 2);
    // step up 0.28 s before the next line (never before this line's last word has finished arriving), and clear the
    // eyebrow 0.4 s before the line after that, so a word never lands on another line
    const lastIn = loc(L[id].words.at(-1).start) + 0.28;
    const demote = i + 1 < ids.length ? r3(Math.min(firsts[i + 1] - 0.12, Math.max(lastIn, firsts[i + 1] - 0.28))) : null;
    const out = i + 2 < ids.length ? r3(firsts[i + 2] - 0.4) : null;
    const w = ws(id).map(loc);
    const row = { id: `${P}-h${i}`, w, rise: r3(f.size * 0.28), dy: eyeY - cy, ds: r3(eyeS / f.size), demote, out, ref: o.refs && m.ref && !HIDE_REF.has(id) ? r3(firsts[i] + 0.05) : null, ghost: o.ghost ? r3(w[1] ?? w[0]) : null };
    if (o.ghost) row.gd = r3(Math.max(0.1, Math.min(0.8, (demote ?? sc.dur) - 0.12 - row.ghost - 0.05))); // the ghost finishes arriving before it leaves
    if (o.until != null) row.wd = w.map((t) => r3(Math.min(0.34, Math.max(0.03, o.until - (t - 0.06)))));
    lines.push(row);
    geo[id] = { top, size: f.size, h, f };
    html += `        <div class="${P}-hd" id="${row.id}" style="top:${top}px;font-size:${f.size}px">${rowsHtml(P, m, f)}</div>\n`;
    if (row.ref != null) html += `        <div class="${P}-ref" id="${row.id}-ref" style="top:${REF_Y}px">${esc(m.ref)}</div>\n`;
    if (o.ghost) back += `      <div class="${P}-ghost" id="${row.id}-e" style="top:${top}px;font-size:${f.size}px">${rowsHtml(P, m, f, true)}</div>\n`;
  });
  // a reference holds at least 2.6 s (about 0.5 s + 0.3 s a word), until the next one replaces it, and leaves before the scene's exit
  const withRef = lines.filter((l) => l.ref != null);
  withRef.forEach((l, j) => {
    const next = withRef[j + 1];
    l.refOut = r3(Math.min(next ? next.ref - 0.32 : Infinity, sc.dur - 0.6, Math.max(l.demote ?? sc.dur, l.ref + 2.0)));
  });
  return { lines, html, back, geo };
}

// ── generated artwork (seeded, identical on every build) ──
const SPARK = ["#FFFFFF", "#E5E7EB", "#D8C4FF", "#B177FF", "#8B5CFF"];
function stars(P, seed, n, box, o = {}) {
  const R = rng(seed), rows = [], els = [];
  for (let i = 0; i < n; i++) {
    const x = r3(box[0] + R() * (box[2] - box[0])), y = r3(box[1] + R() * (box[3] - box[1]));
    const s = r3(R() < (o.big ?? 0.14) ? 9 + R() * 13 : 3 + R() * 5);
    const c = SPARK[Math.floor(R() * SPARK.length)];
    rows.push([x, y, s, r3((o.base ?? 0.45) + R() * (1 - (o.base ?? 0.45))), r3(2.4 + R() * 4), r3(R() * 6.283)]);
    els.push(`<use class="${P}-s" href="#${P}-spk" transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="0" />`);
  }
  return { rows, html: pack(els, 6).join("\n          ") };
}
function dots(seed, n, box) {
  const R = rng(seed), els = [];
  for (let i = 0; i < n; i++) {
    const x = r3(box[0] + R() * (box[2] - box[0])), y = r3(box[1] + R() * (box[3] - box[1]));
    els.push(`<circle cx="${x}" cy="${y}" r="${r3(0.8 + R() * 1.6)}" fill="${R() < 0.3 ? "#B177FF" : "#E5E7EB"}" opacity="${r3(0.2 + R() * 0.5)}" />`);
  }
  return pack(els, 8).join("\n          ");
}
// verse line art (revision 2): strokes drawn on as the line is sung, and points of light. Everything stays above y 680,
// clear of the lyric band. No figures: light stands in for Christ. Rows feed ink() in src/_lib.js.
function art(P) {
  const rows = [], els = [];
  const num = (v) => (v == null ? null : r3(v));
  const ink = `url(#${P}-ink)`;
  return {
    line(d, t, dur, o = {}) {
      const i = rows.length, c = o.c ?? ink;
      rows.push([r3(t), r3(dur), num(o.dim), num(o.out), 0, o.linear ? 1 : 0]);
      els.push(`<g class="${P}-ak" id="${P}-a${i}"${o.op != null ? ` opacity="${o.op}"` : ""}><path class="${P}-gl" d="${d}" pathLength="1" stroke="${c}" /><path class="${P}-co" d="${d}" pathLength="1" stroke="${c}"${o.w ? ` style="stroke-width:${o.w}px"` : ""} /></g>`);
      return i;
    },
    point(x, y, r, t, o = {}) {
      const i = rows.length;
      rows.push([r3(t), r3(o.d ?? 0.55), num(o.dim), num(o.out), 1, 0]);
      els.push(`<g transform="translate(${r3(x)} ${r3(y)})"><g id="${P}-a${i}" opacity="0"><circle r="${r3(r * 4)}" fill="url(#${P}-halo)" /><circle r="${r3(r)}" fill="${o.c ?? "#FFFFFF"}" /></g></g>`);
      return i;
    },
    rows,
    html: () =>
      `<defs><linearGradient id="${P}-ink" gradientUnits="userSpaceOnUse" x1="160" y1="0" x2="1760" y2="0"><stop offset="0" stop-color="#8B5CFF" /><stop offset="0.5" stop-color="#D8C4FF" /><stop offset="1" stop-color="#8B5CFF" /></linearGradient>` +
      `<radialGradient id="${P}-halo"><stop offset="0" stop-color="#F4EEFF" stop-opacity="0.75" /><stop offset="0.35" stop-color="#B177FF" stop-opacity="0.28" /><stop offset="1" stop-color="#7137FF" stop-opacity="0" /></radialGradient></defs>\n        ` +
      pack(els, 1).join("\n        "),
  };
}
// shape helpers (SVG path data)
const circ = (cx, cy, r) => `M ${r3(cx)} ${r3(cy - r)} A ${r} ${r} 0 1 1 ${r3(cx - 0.01)} ${r3(cy - r)}`;
const ell = (cx, cy, rx, ry) => `M ${r3(cx - rx)} ${r3(cy)} A ${rx} ${ry} 0 1 1 ${r3(cx + rx)} ${r3(cy)} A ${rx} ${ry} 0 1 1 ${r3(cx - rx)} ${r3(cy)}`;
const rays = (cx, cy, n, r0, r1, a0 = 0) =>
  Array.from({ length: n }, (_, k) => {
    const a = a0 + (k / n) * 2 * Math.PI;
    return `M ${r3(cx + Math.cos(a) * r0)} ${r3(cy + Math.sin(a) * r0)} L ${r3(cx + Math.cos(a) * r1)} ${r3(cy + Math.sin(a) * r1)}`;
  }).join(" ");

const steps = (x, y, n, dx, dy) => {
  let d = `M ${x} ${y}`;
  for (let k = 0; k < n; k++) d += ` H ${(x += dx)} V ${(y -= dy)}`;
  return d;
};
const wave = (x0, x1, y, amp, len, ph) => {
  let d = "";
  for (let x = x0; x <= x1; x += 16) d += `${d ? " L" : "M"} ${x} ${r3(y + amp * Math.sin(((x - x0) / len) * 2 * Math.PI + ph))}`;
  return d;
};
const cue = (loc) => ({ w: (id, word) => loc(W(id, word)), s: (id) => loc(L[id].start), e: (id) => loc(L[id].end) });

// Verse 1: stars hung on threads, a horizon before the dawn, the Word as light, the earth, the worlds held in orbit
function creationArt(P, loc) {
  const A = art(P), { w, s } = cue(loc);
  const C = [960, 290], lightOut = s("V1.5") - 0.15;
  [[430, 200], [700, 330], [1230, 250], [1500, 170]].forEach(([x, y], k) => {
    A.line(`M ${x} -10 L ${x} ${y - 16}`, w("V1.1", "hung") - 0.12 + k * 0.09, 0.5, { op: 0.75, out: s("V1.3") });
    A.point(x, y, 5, w("V1.1", "hung") + 0.3 + k * 0.09, { out: s("V1.3") });
  });
  A.line("M 200 612 Q 960 556 1720 612", s("V1.2") - 0.05, 1.3, { dim: s("V1.4"), out: lightOut });
  A.line("M 860 614 Q 960 592 1060 614", w("V1.2", "dawn"), 0.7, { op: 0.5, out: s("V1.3") });
  A.point(C[0], C[1], 9, w("V1.3", "Word") - 0.05, { d: 0.6, out: lightOut });
  A.line(rays(C[0], C[1], 12, 34, 84, Math.PI / 12), w("V1.3", "God") - 0.05, 0.6, { out: lightOut });
  A.line(circ(C[0], C[1], 130), w("V1.4", "God") - 0.05, 0.7, { out: lightOut });
  A.line(circ(C[0], C[1], 200), w("V1.4", "Light") - 0.05, 0.8, { op: 0.6, out: lightOut });
  A.line(rays(C[0], C[1], 24, 150, 250), w("V1.4", "Light") + 0.05, 0.6, { op: 0.5, out: lightOut });
  A.line("M 540 669 A 800 800 0 0 1 1380 669", w("V1.7", "Maker") - 0.05, 1.1);
  A.line("M 520 634 A 840 840 0 0 1 1400 634", w("V1.7", "sky") - 0.05, 0.9, { op: 0.45 });
  const O = [[230, 62, "Holds", 0.6], [360, 98, "every", 2.2], [490, 132, "world", 4.0]];
  O.forEach(([rx, ry, word, a]) => {
    A.line(ell(960, 300, rx, ry), w("V1.8", word) - 0.05, 0.9, { op: 0.75 });
    A.point(960 + rx * Math.cos(a), 300 + ry * Math.sin(a), 5, w("V1.8", word) + 0.75, { c: "#D8C4FF" });
  });
  A.point(960, 300, 11, w("V1.8", "heart") - 0.05, { d: 0.6 });
  return A;
}

// Verse 2: the star's path down, a manger, Bethlehem's roofline, the fullness as rings, a shelter over the light
function incarnationArt(P, loc, [px, py]) {
  const A = art(P), { w, s, e } = cue(loc);
  const radOut = w("V2.7", "radiance") - 0.2;
  A.line(rays(1240, 150, 10, 30, 70), w("V2.1", "glory") - 0.15, 0.5, { out: s("V2.2") });
  A.line(`M 1240 150 C 1190 270 1020 320 ${px} ${py - 22}`, s("V2.1"), e("V2.2") - 0.1 - s("V2.1"), { op: 0.55, out: w("V2.2", "hay") + 0.3 });
  const manger = `M 800 500 L 1120 500 M 822 500 Q 960 592 1098 500 M 790 640 L 872 524 M 872 640 L 790 524 M 1130 640 L 1048 524 M 1048 640 L 1130 524`;
  A.line(manger, w("V2.2", "baby") - 0.05, 0.9, { out: s("V2.3") - 0.12 });
  const hay = Array.from({ length: 11 }, (_, k) => { const x = 828 + k * 26; return `M ${x} 500 L ${x + (k % 2 ? 10 : -8)} ${474 + (k % 3) * 6}`; }).join(" ");
  A.line(hay, w("V2.2", "hay") - 0.05, 0.5, { op: 0.8, out: s("V2.3") - 0.12 });
  // Bethlehem: flat roofs and one dome, low in the middle so the light stays above them
  const R = rng(731);
  let d = "M 180 660", x = 180;
  while (x < 1740) {
    const wdt = 70 + Math.floor(R() * 70), mid = Math.abs(x + wdt / 2 - 960) < 260;
    const h = mid ? 560 + Math.floor(R() * 40) : 500 + Math.floor(R() * 80);
    if (!mid && x > 440 && x < 560) d += ` V ${h} H ${x + 10} Q ${x + wdt / 2} ${h - 70} ${x + wdt - 10} ${h} H ${x + wdt}`;
    else d += ` V ${h} H ${x + wdt}`;
    x += wdt;
  }
  d += " V 660";
  A.line(d, s("V2.4") - 0.05, 1.5, { linear: true, dim: s("V2.5"), out: radOut });
  [[352, 600], [1290, 590], [1530, 560]].forEach(([wx, wy], k) => A.point(wx, wy, 3.5, w("V2.4", "day") + k * 0.12, { c: "#FFE8CD", dim: s("V2.5"), out: radOut }));
  [[90, "fullness"], [140, "Godhead"], [200, "dwelt"]].forEach(([r, word]) => A.line(circ(px, py, r), w("V2.5", word) - 0.05, 0.7, { dim: s("V2.7"), out: radOut }));
  A.line(circ(px, py, 58), w("V2.6", "bodily") - 0.05, 0.6, { c: "#F4EEFF", out: radOut });
  A.line(`M 690 ${py} Q 960 ${py - 300} 1230 ${py}`, w("V2.8", "shelter") - 0.05, 0.9);
  A.line(`M 640 ${py + 12} Q 960 ${py - 350} 1280 ${py + 12}`, w("V2.8", "shelter") + 0.25, 0.9, { op: 0.45 });
  return A;
}

// Verse 3: a stair that falls short of the throne, a life walked the length of the wall, a cross, the stair completed
function wallArt(P, loc) {
  const A = art(P), { w, s } = cue(loc);
  A.line(steps(380, 640, 7, 70, 50), w("V3.1", "climb") - 0.1, 1.5, { linear: true, dim: s("V3.2"), out: s("V3.3") });
  A.point(1300, 150, 10, w("V3.1", "throne") - 0.05, { d: 0.6, dim: s("V3.3"), out: w("V3.4", "sinned") });
  A.line(rays(1300, 150, 16, 32, 84), w("V3.1", "throne") + 0.1, 0.6, { op: 0.6, dim: s("V3.3"), out: w("V3.4", "sinned") });
  // "For holy God must judge all wrong": a beam comes down from the throne and stops at a bar against the wall
  const judgeOut = s("V3.5") - 0.2;
  A.line("M 1300 176 V 470", w("V3.3", "holy") - 0.05, 0.9, { dim: w("V3.4", "sinned"), out: judgeOut });
  A.line("M 1210 470 H 1390", w("V3.3", "wrong") - 0.15, 0.4, { dim: w("V3.4", "sinned"), out: judgeOut });
  // "And we have sinned, each one, each all": one grey light for each of us, lit as it is sung
  [["we", 600], [ "have", 780], ["sinned", 960], ["one", 1140], ["all", 1320]].forEach(([word, x]) => A.point(x, 540, 6, w("V3.4", word) - 0.05, { c: "#9CA3AF", out: judgeOut }));
  const t0 = s("V3.5"), t1 = s("V3.6") - 0.1, walkOut = s("V3.6") + 0.35;
  A.line("M 140 332 H 1780", t0, t1 - t0, { linear: true, out: walkOut });
  const head = A.point(140, 332, 8, t0 - 0.2, { d: 0.3, out: walkOut });
  A.line("M 960 130 V 640", w("V3.6", "bore") - 0.05, 0.6, { c: "#F4EEFF", w: 4, dim: w("V3.7", "died"), out: w("V3.7", "rose") - 0.35 });
  A.line("M 790 290 H 1130", w("V3.6", "wrath") - 0.05, 0.45, { c: "#F4EEFF", w: 4, dim: w("V3.7", "died"), out: w("V3.7", "rose") - 0.35 });
  A.line(steps(380, 660, 10, 58, 52), w("V3.8", "way") + 0.2, 2.0, { linear: true });
  A.point(960, 128, 10, w("V3.8", "way") + 2.1, { d: 0.7 });
  return { A, walk: [r3(t0), r3(t1), head] };
}

// Bridge: the weary and the strays come in from every edge to one light; a stream of mercy; a grace that does not dim
function thomasArt(P, loc) {
  const A = art(P), { w, s } = cue(loc);
  const [cx, cy] = [960, 330], conv = w("B.7", "rushing");
  const E = [[150, 110], [150, 560], [1770, 110], [1770, 560], [520, 40], [1400, 40], [330, 650], [1590, 650]];
  const span = w("B.5", "stray") - s("B.5");
  A.point(cx, cy, 9, w("B.5", "Come") - 0.05, { d: 0.6 });
  E.forEach(([x, y], k) => {
    const t = s("B.5") + (k / E.length) * span, ang = Math.atan2(y - cy, x - cx);
    const ex = cx + Math.cos(ang) * 62, ey = cy + Math.sin(ang) * 62;
    const qx = (x + ex) / 2 + 80 * Math.sin(ang), qy = (y + ey) / 2 - 80 * Math.cos(ang); // every path bends the same way: a gentle inward spiral
    A.point(x, y, 4, t - 0.05, { d: 0.35, c: "#D8C4FF", dim: s("B.7"), out: conv });
    A.line(`M ${x} ${y} Q ${r3(qx)} ${r3(qy)} ${r3(ex)} ${r3(ey)}`, t, 1.5, { dim: s("B.7"), out: conv });
  });
  A.line(circ(cx, cy, 64), w("B.6", "look") - 0.05, 0.6, { c: "#F4EEFF" });
  A.point(cx, cy, 15, w("B.6", "Him") - 0.05, { d: 0.7 });
  const flow = [];
  [430, 478, 526, 574, 622].forEach((y, k) => {
    const d = wave(160, 1760, y, 16 + k * 3, 300 + k * 40, k * 1.3);
    flow.push(d);
    A.line(d, w("B.7", "mercy") + k * 0.12, 1.3, { linear: true, op: 0.7 });
  });
  A.line(circ(cx, cy, 230), w("B.8", "grace") - 0.05, 2.2, { op: 0.7 });
  A.point(cx, cy, 20, w("B.8", "never") - 0.05, { d: 0.9 });
  return { A, flow, flow0: r3(w("B.7", "mercy") + 1.2) };
}

const db = (sc) => local(sc, BEATS.downbeats);
const scenes = [];
const events = {};

// ── intro: the title alone (frame 0 is the thumbnail) ──
{
  const sc = SC.intro;
  const T = { db: db(sc) };
  writeScene("intro", sc, T);
  scenes.push(sc);
}

// ── creation: Verse 1 ──
{
  const sc = SC.creation, loc = at(sc), P = sc.P;
  const st = stars(P, 101, 260, [-380, -280, 2300, 1360]);
  // the constellation: nine stars above the verse, joined on "Not one thing stands apart"
  const C = [[330, 330], [520, 205], [705, 300], [880, 160], [1060, 255], [1250, 120], [1405, 285], [1560, 185], [1640, 420]];
  const Rc = rng(29);
  const cons = C.map(([x, y]) => [r3(x + (Rc() - 0.5) * 40), r3(y + (Rc() - 0.5) * 40)]);
  const consHtml =
    cons.slice(1).map(([x, y], i) => `<line class="cr-cn" id="cr-cn${i}" x1="${cons[i][0]}" y1="${cons[i][1]}" x2="${x}" y2="${y}" pathLength="1" />`).join("\n          ") +
    "\n          " +
    cons.map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(${i % 3 === 1 ? 20 : 15})"><use class="cr-cs" id="cr-cs${i}" href="#cr-spk" fill="${i % 2 ? "#D8C4FF" : "#FFFFFF"}" /></g>`).join("\n          ");
  const pre = nearest(BEATS.downbeats.filter((b) => b > L["V1.8"].end), L["V1.8"].end + 0.3);
  const V = verse(sc, [["V1.1", "V1.2", "V1.3", "V1.4", "V1.5", "V1.6", "V1.7", "V1.8"]], { top: 800, groupOut: [loc(pre)] });
  const A = creationArt(P, loc);
  const T = {
    spark: loc(W("V1.1", "stars") - 0.04), sx: 960, sy: 290, art: A.rows,
    stars: st.rows, cons, consIn: loc(W("V1.5", "made")), consDraw: loc(L["V1.6"].start), consOut: loc(L["V1.8"].start - 0.2),
    gather0: loc(L["V1.8"].start), gather1: loc(L["V1.8"].end + 0.3), pre: loc(pre), beats: local(sc, BEATS.beats), lines: V.lines,
  };
  writeScene("creation", sc, T, { ART: A.html(), STARS: st.html, DOTS: dots(102, 520, [-380, -280, 2300, 1360]), CONS: consHtml, LINES: V.html });
  events["the first star blooms (stars)"] = sc.start + T.spark;
  events["the field gathers (Holds every world)"] = sc.start + T.gather0;
  events["camera rush into the chorus"] = pre;
  scenes.push(sc);
}

// ── choruses: one template, three instances ──
const chorusIds = (sec) => lyr.sections.find((s) => s.id === sec).lines.map((l) => l.id);
function chorus(sc, sec, o = {}) {
  const P = sc.P, loc = at(sc);
  const H = heads(sc, chorusIds(sec), { refs: o.refs, ghost: o.ghost });
  const T = { db: db(sc), lines: H.lines };
  const slots = { LINES: H.html, BACK: H.back, FIELD: "", EXTRA: "" };
  if (o.langs) {
    // "Let every tongue and every tribe": Philippians 2:11 "Jesus Christ is Lord" from public-domain Bibles (see RESEARCH.md)
    const LANGS = [
      ["EL", "κύριος Ἰησοῦς Χριστὸς", 400, 112],
      ["LA", "Dominus Jesus Christus", 1520, 112],
      ["ES", "Jesucristo es el Señor", 400, 880],
      ["FR", "Jésus Christ est Seigneur", 1520, 880],
      ["EN", "Jesus Christ is Lord", 960, 960],
    ];
    const id = `${sec}.7`, w = ws(id);
    T.langs = LANGS.map(([, , x, y], i) => ({ t: loc(w[i + 1] - 0.05), dx: r3((960 - x) * 0.5), dy: r3((540 - y) * 0.5) }));
    T.langOut = loc(W(`${sec}.8`, "Christ") - 0.3); // the tongues gather into the declaration as "Christ" is sung
    slots.EXTRA = LANGS.map(([code, text, x, y], i) => `      <div class="${P}-lang" id="${P}-lg${i}" style="left:${x}px;top:${y}px;width:0;justify-content:center"><span class="${P}-code">${code}</span><span>${esc(text)}</span></div>`).join("\n");
  }
  if (o.fc) {
    const st = stars(P, 301, 900, [-2380, -1330, 4300, 2410], { base: 0.35 });
    slots.FIELD = `<div id="${P}-cam"><svg id="${P}-field" class="${P}-field" viewBox="-2400 -1350 6720 3780" data-layout-ignore>
          <defs><path id="${P}-spk" d="M0,-1 C0.12,-0.12 0.12,-0.12 1,0 C0.12,0.12 0.12,0.12 0,1 C-0.12,0.12 -0.12,0.12 -1,0 C-0.12,-0.12 -0.12,-0.12 0,-1Z" /></defs>
          ${st.html}
        </svg></div>`;
    T.stars = st.rows;
    T.pull0 = loc(L["FC.8"].start);
    T.pull1 = r3(sc.dur - 0.3);
    T.camFrom = 1;
    T.camTo = 0.42;
    // "Let every voice and every heart": every voice rises
    const Rv = rng(311), vrows = [], vels = [];
    for (let i = 0; i < 150; i++) {
      vrows.push([r3(140 + Rv() * 1640), r3(60 + Rv() * 90), r3(Rv() * 1300), r3(1.6 + Rv() * 3), r3(Rv() * 2.4)]);
      vels.push(`<circle cx="0" cy="0" r="${vrows[i][3]}" fill="${Rv() < 0.4 ? "#B177FF" : "#F3F4F6"}" opacity="0" />`);
    }
    T.voices = vrows;
    T.voice0 = loc(L["FC.7"].start - 0.2);
    slots.FIELD += `\n      <svg id="${P}-voices" class="${P}-field" viewBox="0 0 1920 1080" data-layout-ignore>${pack(vels, 10).join("\n        ")}</svg>`;
    // "World without end!" echoes outward on its sung repeats
    const g = H.geo["FC.9"], m = meta["FC.9"];
    const ph = [];
    for (const v of BEATS.vocal_phrases) if (v > L["FC.9"].words.at(-1).start + 0.3 && v < L["FC.9"].end + 2 && (!ph.length || v - ph.at(-1) >= 1.8)) ph.push(v);
    T.echo = ph.slice(0, 4).map(loc);
    slots.EXTRA = T.echo.map((_, i) => `      <div class="${P}-echo" id="${P}-ec${i}" style="top:${g.top}px;font-size:${g.size}px">${rowsHtml(P, m, g.f)}</div>`).join("\n");
    T.clear = r3(Math.max(loc(L["FC.9"].end + 2.5), sc.dur - 2.2)); // hold the line through the instrumental, then clear for the tag
    events["pull-back starts (Praise Him)"] = sc.start + T.pull0;
    T.echo.forEach((t, i) => (events[`echo ${i + 1} (World without end)`] = sc.start + t));
    events["final chorus text clears"] = sc.start + T.clear;
  }
  writeScene("chorus", sc, T, slots);
  scenes.push(sc);
}
chorus(SC.c1, "C1", { refs: true });

// ── incarnation: Verse 2 ──
{
  const sc = SC.incarnation, loc = at(sc), P = sc.P;
  const point = [960, 470]; // raised (revision 2) so the manger, roofline and rings sit above the lyric band
  const st = stars(P, 201, 120, [40, 30, 1880, 520]);
  const w3 = ws("V2.3"), m3 = meta["V2.3"]; // The Infinite became a child
  const R = rng(211), rain = [], rainEls = [];
  for (let i = 0; i < 110; i++) {
    const len = r3(40 + R() * 70);
    rain.push([r3(-300 + R() * 2200), r3(R() * 1300), r3(900 + R() * 500), len]);
    rainEls.push(`<line x1="0" y1="0" x2="${r3(-len * 0.21)}" y2="${-len}" stroke="#9CA3AF" stroke-width="2" stroke-opacity="0.34" />`);
  }
  const Rr = rng(221), rays = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * 2 * Math.PI + (Rr() - 0.5) * 0.12, wdt = 0.012 + Rr() * 0.03, r = 1150;
    const pt = (ang) => `${r3(Math.cos(ang) * r)},${r3(Math.sin(ang) * r)}`;
    rays.push(`<polygon points="0,0 ${pt(a - wdt)} ${pt(a + wdt)}" fill="url(#ic-rg)" opacity="${r3(0.5 + Rr() * 0.5)}" />`);
  }
  const raysHtml = `<defs><radialGradient id="ic-rg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1150"><stop offset="0" stop-color="#F4EEFF" stop-opacity="0.28" /><stop offset="0.5" stop-color="#B177FF" stop-opacity="0.08" /><stop offset="1" stop-color="#B177FF" stop-opacity="0" /></radialGradient></defs>${pack(rays, 6).join("\n        ")}`;
  const V = verse(sc, [["V2.1", "V2.2"], ["V2.4", "V2.5", "V2.6", "V2.7", "V2.8"]], { top: 820, groupOut: [loc(L["V2.3"].start - 0.45), null] });
  const A = incarnationArt(P, loc, point);
  const T = {
    art: A.rows, point, from: [1240, 150], fall: loc(L["V2.1"].start), land: loc(L["V2.2"].end - 0.1), stars: st.rows,
    inf: w3.slice(0, 2).map(loc), infTop: 236, shrink: loc(w3[2] - 0.05), child: w3.slice(2).map(loc), childTop: point[1] + 40, childOut: loc(L["V2.4"].start - 0.42),
    fullness: loc(W("V2.5", "fullness") - 0.1), radiance: loc(W("V2.7", "radiance") - 0.1), rain0: loc(L["V2.6"].start), storm: loc(W("V2.8", "storm")), rain, lines: V.lines,
  };
  writeScene("incarnation", sc, T, {
    ART: A.html(), STARS: st.html, RAIN: pack(rainEls, 6).join("\n        "), RAYS: raysHtml,
    INF: spans("ic", m3.words.slice(0, 2), [true, true], false), CHILD: spans("ic", m3.words.slice(2), [false, false, false], false), LINES: V.html,
  });
  events["star lands (a baby in the hay)"] = sc.start + T.land;
  events["The Infinite shrinks into the point"] = sc.start + T.shrink;
  events["rain stops (storm)"] = sc.start + T.storm;
  scenes.push(sc);
}

chorus(SC.c2, "C2", { ghost: true, langs: true });

// ── wall: Verse 3 ──
{
  const sc = SC.wall, loc = at(sc);
  const ROWS = 16, PITCH_X = 158, PITCH_Y = 68;
  const bands = [
    [0, 6, L["V3.2"].start, L["V3.2"].end + 0.8],
    [6, 11, L["V3.3"].start, L["V3.3"].end + 0.6],
    [11, 16, L["V3.4"].start, L["V3.4"].end + 0.4],
  ];
  const R = rng(401), left = [], right = [], joints = [], ys = [];
  for (let r = 0; r < ROWS; r++) {
    const y = 1080 - (r + 1) * PITCH_Y + 4, off = r % 2 ? -119 : -40;
    const xs = [];
    for (let x = off; x < 1960; x += PITCH_X) xs.push(x);
    const j = nearest(xs.map((x) => x + 154), 960); // the joint nearest the centre: the crack runs through the mortar
    joints.push(j);
    ys.push(y);
    const [a, b, t0, t1] = bands.find(([a, b]) => r >= a && r < b);
    const rowT = t0 + ((t1 - t0) * (r - a)) / (b - a), span = (t1 - t0) / (b - a);
    for (const x of xs) (x + 75 < j ? left : right).push({ x, y, t: r3(loc(rowT + R() * span * 0.85)) });
  }
  const all = [...left, ...right];
  const brick = (b, i) => `<div class="wl-b" id="wl-b${i}" style="left:${b.x}px;top:${b.y}px"></div>`;
  let d = `M ${joints[ROWS - 1]} ${ys[ROWS - 1] - 8}`;
  for (let r = ROWS - 1; r >= 0; r--) {
    d += ` V ${ys[r] + 64}`;
    if (r > 0) d += ` H ${joints[r - 1]}`;
  }
  d += " V 1090";
  const V = verse(sc, [["V3.1", "V3.2", "V3.3", "V3.4", "V3.5", "V3.6", "V3.7", "V3.8"]], { top: 820 });
  const rose = loc(W("V3.7", "rose"));
  const WA = wallArt(sc.P, loc);
  const T = {
    art: WA.A.rows, walk: WA.walk, bricks: all.map((b) => b.t), push1: loc(L["V3.5"].start - 0.4), wrath: loc(L["V3.6"].start), died: loc(W("V3.7", "died")), buried: loc(W("V3.7", "buried")), rose,
    open0: loc(W("V3.8", "way")), open1: r3(Math.min(loc(Wend("V3.8", "turned") - 0.2), sc.dur - 0.4)), lines: V.lines,
  };
  writeScene("wall", sc, T, { ART: WA.A.html(), LEFT: pack(left.map((b, i) => brick(b, i)), 4).join("\n        "), RIGHT: pack(right.map((b, i) => brick(b, i + left.length)), 4).join("\n        "), LINES: V.html });
  const f = p.rd(`compositions/wall.html`).replace("__CRACK__", d);
  p.wr("compositions/wall.html", f);
  events["the crack (He rose)"] = sc.start + rose;
  events["the way opens"] = sc.start + T.open0;
  scenes.push(sc);
}

// ── thomas: the bridge ──
{
  const sc = SC.thomas, loc = at(sc);
  const chips = [
    "How do you know there is a God?",
    "How can the Bible be trusted?",
    "“Unless I see… I will never believe.” <em>John 20:25</em>",
  ];
  const say = ws("B.2").map(loc), m2 = meta["B.2"];
  const R = rng(501), stream = [], els = [];
  for (let i = 0; i < 210; i++) {
    const u = (R() + R() + R() - 1.5) / 1.5; // centre-weighted spread
    stream.push([r3(u), r3(140 + R() * 220), r3(R() * 1260), r3(1.5 + R() * 3.5), r3(R() * 1.4)]);
    els.push(`<circle cx="0" cy="0" r="${stream[i][3]}" fill="${R() < 0.55 ? "#B177FF" : "#F3F4F6"}" opacity="0" />`);
  }
  const TA = thomasArt(sc.P, loc);
  const groupUp = loc(L["B.3"].start - 0.42);
  const V = verse(sc, [["B.1"], ["B.3", "B.4", "B.5", "B.6", "B.7", "B.8"]], { top: 820, groupOut: [groupUp, null] });
  const T = {
    art: TA.A.rows, flow0: TA.flow0, chips: [0.15, 0.45, 0.8], drift: -420, chipsOut: r3(groupUp - 0.1), ring: loc(L["B.1"].start + 0.15), say, gk: r3(say[3]),
    groupUp, groupOut: loc(L["B.5"].start - 0.42), stream0: loc(L["B.7"].start - 0.2), stream, db: db(sc), lines: V.lines,
  };
  writeScene("thomas", sc, T, {
    CHIPS: chips.map((c, i) => `<div class="th-chip" id="th-ch${i}">${c}</div>`).join(""),
    ART: TA.A.html(), FLOW: TA.flow.map((d) => `<path d="${d}" pathLength="1" />`).join("\n        "),
    SAY: spans("th", m2.words, m2.hl, false), STREAM: pack(els, 10).join("\n        "), LINES: V.html,
  });
  events["My Lord, my God fills the composer"] = sc.start + say[0];
  events["mercy stream starts"] = sc.start + T.stream0;
  scenes.push(sc);
}

chorus(SC.fc, "FC", { fc: true });

// ── end: the tag, the hit, the card ──
{
  const sc = SC.end, loc = at(sc), P = sc.P;
  const st = stars(P, 601, 200, [-180, -100, 2100, 1180], { base: 0.35 });
  const hit = loc(HIT);
  const H = heads(sc, chorusIds("T"), { until: hit });
  const T = { stars: st.rows, lines: H.lines, db: db(sc).filter((t) => t <= hit), hit, cut: loc(HIT + 1.1) };
  writeScene("end", sc, T, { STARS: st.html, LINES: H.html });
  events["final hit: everything stops"] = HIT;
  events["hard cut to the end card"] = HIT + 1.1;
  scenes.push(sc);
}

// ── index, seam ledger, events, cue dump ──
p.writeIndex(TOTAL, scenes.map((s) => ({ id: s.id, start: s.start, dur: s.dur })));
const seams = [];
for (let i = 1; i < scenes.length; i++) {
  const a = scenes[i - 1], b = scenes[i];
  seams.push({ id: `${a.id}→${b.id}`, cut: b.start, technique: "cut-the-curve UP", exit: { selector: `#${a.P}-stage`, axis: "y", dir: -1 }, entry: { selector: `#${b.P}-stage`, axis: "y", dir: -1 } });
  events[`cut ${a.id}→${b.id}`] = b.start;
}
p.writeLedger(seams);
p.writeEvents(events);
p.writeCues(TOTAL, { scenes: SC, hit: HIT });
console.log(`built ${TOTAL}s: ` + scenes.map((s) => `${s.id} ${s.start}–${s.end}`).join(" · "));
