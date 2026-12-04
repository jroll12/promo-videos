#!/usr/bin/env node
// Builds the 9:16 short of "Worthy Is the Son of God": the final chorus through the end card, recomposed (not cropped)
// for 1080 x 1920 inside the 168-1330 px band the platforms leave clear. Sibling of ../worthy-lyric-16x9.
//   build/timing.json, build/beats.json   the 16:9 film's measured times shifted to the cut (tools/cut_short.py)
//   build/measure.json                    real widths of the display strings in the film's fonts
// Every cue is computed from those files; there are no hand-typed times. Run: python3 tools/cut_short.py && node tools/build.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createProject, rng, pack, r3 } from "./cues.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = createProject(ROOT, { width: 1080, height: 1920, preset: "portrait", ground: "#111827", captions: false, audio: { src: "assets/music/short.wav", group: "music" } });
const { L } = p;
const lyr = JSON.parse(p.rd("lyrics.json"));
const meta = Object.fromEntries(lyr.sections.flatMap((s) => s.lines.map((l) => [l.id, l])));
const BEATS = JSON.parse(p.rd("build/beats.json"));
const M = JSON.parse(p.rd("build/measure.json"));
const CSS = p.rd("src/_shared.css").trimEnd();
const LIB = p.rd("src/_lib.js").trimEnd();
const OFF = p.timing.cut.from; // where the short starts in the full song
const AUDIO = p.timing.duration; // 56.067 s
const HIT = r3(209.81 - OFF); // the final hit (measured in the 16:9 project): every motion stops on it
const TOTAL = r3(AUDIO + 3.9); // the end card holds about 5.8 s so apologist.ai can be read; still under 60 s
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const ws = (id) => L[id].words.map((w) => w.start);
const nearest = (list, t) => list.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));

// the portrait band: platform UI covers the top 168 px and everything under 1330 px
const BAND = [168, 1330], CY = (BAND[0] + BAND[1]) / 2;
const MAXW = 920; // 80 px side margins

function cutBefore(id, lead = 0.45, gap = 0.3) {
  const s = L[id].start;
  return nearest(BEATS.beats.filter((b) => b <= s - gap), s - lead);
}
const ORDER = [
  ["fc", "fc", 0],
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

function spans(P, words, hl, k0 = 0) {
  return words.map((w, j) => `<span class="${P}-w ${P}-w${k0 + j}${hl[j] ? ` ${P}-grad` : ""}">${esc(w)}</span>`).join(" ");
}

// headline sizing from measured widths, for a 920 px measure: the fewest rows that keep the type large
const OF = '600 "Outfit PV"|';
function wOf(s) {
  const v = M[OF + s];
  if (v == null) throw new Error(`"${s}" was not measured: run tools/measure.cjs`);
  return v;
}
// rows break between sung phrases, never inside one
// (authoritative when listed: these are where the singer phrases them)
const BREAK = { "Let every voice and every heart": [3], "Praise Him world without end!": [2, 3], "Worthy is the Son of God,": [3], "Risen King and Savior near,": [2], "Fully God and fully man,": [2], "Before Him we will fall.": [2] };
const MIN = [124, 112]; // one row if it can be at least 124 px, two rows if at least 112 px, else three
function fit(text, words, maxS = 150) {
  const sp = M[OF + " "];
  const rowW = (a, b) => words.slice(a, b).reduce((s, w) => s + wOf(w), 0) + (b - a - 1) * sp;
  const sizeOf = (cuts) => {
    const b = [0, ...cuts, words.length];
    const m = Math.max(...b.slice(1).map((e, i) => rowW(b[i], e)));
    return Math.min(maxS, (MAXW * 100) / m);
  };
  const one = Math.min(maxS, (MAXW * 100) / (M[OF + text] ?? rowW(0, words.length)));
  if (BREAK[text] && one < MIN[0]) return { size: Math.floor(sizeOf(BREAK[text])), rows: [...BREAK[text], words.length] };
  if (one >= MIN[0] || words.length < 2) return { size: Math.floor(one), rows: [words.length] };
  const punct = (k) => /[,:;!?.]$/.test(words[k - 1]);
  let best2 = null;
  for (let k = 1; k < words.length; k++) {
    const s = sizeOf([k]);
    const score = BREAK[text] ? (BREAK[text][0] === k ? 1e6 : s) : s * (punct(k) ? 1 : 0.8);
    if (!best2 || score > best2.score) best2 = { cuts: [k], s, score };
  }
  if (best2.s >= MIN[1] || words.length < 3) return { size: Math.floor(best2.s), rows: [...best2.cuts, words.length] };
  let best3 = null;
  for (let a = 1; a < words.length - 1; a++)
    for (let b = a + 1; b < words.length; b++) {
      const s = sizeOf([a, b]);
      const score = s * (punct(a) ? 1 : 0.85) * (punct(b) ? 1 : 0.85);
      if (!best3 || score > best3.score) best3 = { cuts: [a, b], s, score };
    }
  return { size: Math.floor(best3.s), rows: [...best3.cuts, words.length] };
}
function rowsHtml(P, m, f, plain) {
  let a = 0;
  return f.rows
    .map((b) => {
      const s = plain ? esc(m.words.slice(a, b).join(" ")) : spans(P, m.words.slice(a, b), m.hl.slice(a, b), a);
      a = b;
      return s;
    })
    .join("<br />");
}
// headline stair, portrait: the line being sung is centred in the band; it steps up to the eyebrow as the next is sung
function heads(sc, ids, o = {}) {
  const loc = at(sc), P = sc.P;
  const eyeY = 400, eyeS = 46;
  const firsts = ids.map((id) => loc(L[id].words[0].start));
  const lines = [], geo = {};
  let html = "";
  ids.forEach((id, i) => {
    const m = meta[id], f = fit(m.text, m.words);
    const h = f.rows.length * f.size * 1.04, top = r3(CY - h / 2);
    // step up 0.28 s before the next line (never before this line's last word has finished arriving), and clear the
    // eyebrow 0.4 s before the line after that, so a word never lands on another line
    const lastIn = loc(L[id].words.at(-1).start) + 0.28;
    const demote = i + 1 < ids.length ? r3(Math.min(firsts[i + 1] - 0.12, Math.max(lastIn, firsts[i + 1] - 0.28))) : null;
    const out = i + 2 < ids.length ? r3(firsts[i + 2] - 0.4) : null;
    const w = ws(id).map(loc);
    const row = { id: `${P}-h${i}`, w, rise: r3(f.size * 0.28), dy: r3(eyeY - CY), ds: r3(eyeS / f.size), demote, out, ref: null, ghost: null };
    if (o.staticFirst && i === 0) row.static = true;
    if (o.until != null) row.wd = w.map((t) => r3(Math.min(0.34, Math.max(0.03, o.until - (t - 0.06)))));
    lines.push(row);
    geo[id] = { top, size: f.size, h, f };
    html += `        <div class="${P}-hd" id="${row.id}" style="top:${top}px;font-size:${f.size}px">${rowsHtml(P, m, f)}</div>\n`;
  });
  return { lines, html, geo };
}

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
const db = (sc) => local(sc, BEATS.downbeats);
const ids = (sec) => lyr.sections.find((s) => s.id === sec).lines.map((l) => l.id);
const scenes = [];
const events = {};

// ── final chorus: opens on the title line, the field returns, every voice rises, "World without end!" echoes ──
{
  const sc = SC.fc, P = sc.P, loc = at(sc);
  const H = heads(sc, ids("FC"), { staticFirst: true });
  const T = { db: db(sc), lines: H.lines, first: true };
  const slots = { LINES: H.html, BACK: "", FIELD: "", EXTRA: "" };
  const st = stars(P, 301, 520, [-880, -1480, 1960, 3540], { base: 0.35 });
  slots.FIELD = `<div id="${P}-cam"><svg id="${P}-field" class="${P}-field" viewBox="-900 -1500 2880 5060" data-layout-ignore>
          <defs><path id="${P}-spk" d="M0,-1 C0.12,-0.12 0.12,-0.12 1,0 C0.12,0.12 0.12,0.12 0,1 C-0.12,0.12 -0.12,0.12 -1,0 C-0.12,-0.12 -0.12,-0.12 0,-1Z" /></defs>
          ${st.html}
        </svg></div>`;
  T.stars = st.rows;
  T.pull0 = loc(L["FC.8"].start);
  T.pull1 = r3(sc.dur - 0.3);
  T.camFrom = 1;
  T.camTo = 0.42;
  const Rv = rng(311), vrows = [], vels = [];
  for (let i = 0; i < 150; i++) {
    vrows.push([r3(80 + Rv() * 920), r3(90 + Rv() * 135), r3(Rv() * 2200), r3(1.6 + Rv() * 3), r3(Rv() * 2.4)]);
    vels.push(`<circle cx="0" cy="0" r="${vrows[i][3]}" fill="${Rv() < 0.4 ? "#B177FF" : "#F3F4F6"}" opacity="0" />`);
  }
  T.voices = vrows;
  T.voice0 = loc(L["FC.7"].start - 0.2);
  slots.FIELD += `\n      <svg id="${P}-voices" class="${P}-field" viewBox="0 0 1080 1920" data-layout-ignore>${pack(vels, 10).join("\n        ")}</svg>`;
  const g = H.geo["FC.9"], m = meta["FC.9"];
  const ph = [];
  for (const v of BEATS.vocal_phrases) if (v > L["FC.9"].words.at(-1).start + 0.3 && v < L["FC.9"].end + 2 && (!ph.length || v - ph.at(-1) >= 1.8)) ph.push(v);
  T.echo = ph.slice(0, 4).map(loc);
  slots.EXTRA = T.echo.map((_, i) => `      <div class="${P}-echo" id="${P}-ec${i}" style="top:${g.top}px;font-size:${g.size}px">${rowsHtml(P, m, g.f)}</div>`).join("\n");
  T.clear = r3(Math.max(loc(L["FC.9"].end + 2.5), sc.dur - 2.2)); // hold the line through the instrumental, then clear for the tag
  events["pull-back starts (Praise Him)"] = sc.start + T.pull0;
  T.echo.forEach((t, i) => (events[`echo ${i + 1} (World without end)`] = sc.start + t));
  events["final chorus text clears"] = sc.start + T.clear;
  writeScene("chorus", sc, T, slots);
  scenes.push(sc);
}

// ── end: the tag, the hit, the card ──
{
  const sc = SC.end, loc = at(sc), P = sc.P;
  const st = stars(P, 601, 200, [-100, -180, 1180, 2100], { base: 0.35 });
  const hit = loc(HIT);
  const H = heads(sc, ids("T"), { until: hit });
  const T = { stars: st.rows, lines: H.lines, db: db(sc).filter((t) => t <= hit), hit, cut: loc(HIT + 1.1) };
  writeScene("end", sc, T, { STARS: st.html, LINES: H.html });
  events["final hit: everything stops"] = HIT;
  events["hard cut to the end card"] = HIT + 1.1;
  scenes.push(sc);
}

p.writeIndex(TOTAL, scenes.map((s) => ({ id: s.id, start: s.start, dur: s.dur })));
const seams = [];
for (let i = 1; i < scenes.length; i++) {
  const a = scenes[i - 1], b = scenes[i];
  seams.push({ id: `${a.id}→${b.id}`, cut: b.start, technique: "cut-the-curve UP", exit: { selector: `#${a.P}-stage`, axis: "y", dir: -1 }, entry: { selector: `#${b.P}-stage`, axis: "y", dir: -1 } });
  events[`cut ${a.id}→${b.id}`] = b.start;
}
p.writeLedger(seams);
p.writeEvents(events);
p.writeCues(TOTAL, { scenes: SC, hit: HIT, cut: { from: OFF } });
const fits = Object.fromEntries([...ids("FC"), ...ids("T")].map((id) => [id, fit(meta[id].text, meta[id].words)]));
console.log(Object.entries(fits).map(([id, f]) => `${id} ${f.size}px ${f.rows.length}r`).join(" · "));
console.log(`built ${TOTAL}s: ` + scenes.map((s) => `${s.id} ${s.start}–${s.end}`).join(" · "));
