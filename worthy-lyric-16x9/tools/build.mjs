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
const db = (sc) => local(sc, BEATS.downbeats);
const scenes = [];
const events = {};

// ── intro: the title (frame 0), then the oldest outside record of Christians singing to Christ ──
{
  const sc = SC.intro;
  const qw = ["“a", "hymn", "to", "Christ,", "as", "to", "a", "god.”"];
  const q0 = BEATS.downbeats[1];
  const T = { eyebrow: BEATS.downbeats[0], quote: qw.map((_, k) => r3(q0 + k * 0.11)), src: r3(q0 + qw.length * 0.11 + 0.3), db: db(sc) };
  writeScene("intro", sc, T, { QUOTE: qw.map((w, k) => `<span class="it-q" id="it-q${k}">${esc(w)}</span>`).join(" ") });
  scenes.push(sc);
}

// ── creation: Verse 1 ──
{
  const sc = SC.creation, loc = at(sc), P = sc.P;
  const IN = '400 "Inter PV"|', PREFIX = "Before the stars were hung in space,", FS = 0.6; // measured at 100 px, shown at 60 px
  const v1 = meta["V1.1"].words; // Before the stars were hung in space,
  const R = rng(11);
  let html = "", n = 0, typeT = 0.35;
  const type = [], caretX = [];
  let pos = 0;
  v1.forEach((w, k) => {
    const chars = [...w].map((c) => {
      pos += 1;
      if (k === v1.length - 1) return `<span class="cr-c">${esc(c)}</span>`; // "space," is not typed: the voice supplies it
      type.push(r3(typeT));
      typeT += 0.035 + R() * 0.04;
      caretX.push(r3(M[IN + PREFIX.slice(0, pos)] * FS + 3));
      return `<span class="cr-c" id="cr-c${n++}">${esc(c)}</span>`;
    });
    pos += 1; // the space after the word
    html += `<span class="cr-w cr-w${k}">${chars.join("")}</span>` + (k < v1.length - 1 ? " " : "");
  });
  const full = M[IN + PREFIX] * FS;
  caretX.push(r3(full + 3));
  const space = loc(W("V1.1", "space"));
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
  const V = verse(sc, [["V1.2", "V1.3", "V1.4", "V1.5", "V1.6", "V1.7", "V1.8"]], { top: 800, groupOut: [loc(pre)] });
  const T = {
    type, caretX, l0w: ws("V1.1").map(loc), space, spark: r3(space + 0.06), sx: r3(240 + full + 70), sy: 502, l0out: loc(L["V1.2"].start - 0.42),
    stars: st.rows, cons, consIn: loc(W("V1.5", "made")), consDraw: loc(L["V1.6"].start), consOut: loc(L["V1.8"].start - 0.2),
    gather0: loc(L["V1.8"].start), gather1: loc(L["V1.8"].end + 0.3), pre: loc(pre), beats: local(sc, BEATS.beats), lines: V.lines,
  };
  writeScene("creation", sc, T, { TYPED: html, STARS: st.html, DOTS: dots(102, 520, [-380, -280, 2300, 1360]), CONS: consHtml, LINES: V.html });
  events["caret becomes the first star (space)"] = sc.start + T.spark;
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
  const point = [960, 610];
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
  const T = {
    point, from: [1240, 150], fall: loc(L["V2.1"].start), land: loc(L["V2.2"].end - 0.1), stars: st.rows,
    inf: w3.slice(0, 2).map(loc), infTop: 236, shrink: loc(w3[2] - 0.05), child: w3.slice(2).map(loc), childTop: point[1] + 40, childOut: loc(L["V2.4"].start - 0.42),
    fullness: loc(W("V2.5", "fullness") - 0.1), radiance: loc(W("V2.7", "radiance") - 0.1), rain0: loc(L["V2.6"].start), storm: loc(W("V2.8", "storm")), rain, lines: V.lines,
  };
  writeScene("incarnation", sc, T, {
    STARS: st.html, RAIN: pack(rainEls, 6).join("\n        "), RAYS: raysHtml,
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
  const T = {
    bricks: all.map((b) => b.t), push1: loc(L["V3.5"].start - 0.4), wrath: loc(L["V3.6"].start), died: loc(W("V3.7", "died")), buried: loc(W("V3.7", "buried")), rose,
    open0: loc(W("V3.8", "way")), open1: r3(Math.min(loc(Wend("V3.8", "turned") - 0.2), sc.dur - 0.4)), lines: V.lines,
  };
  writeScene("wall", sc, T, { LEFT: pack(left.map((b, i) => brick(b, i)), 4).join("\n        "), RIGHT: pack(right.map((b, i) => brick(b, i + left.length)), 4).join("\n        "), LINES: V.html });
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
  const groupUp = loc(L["B.3"].start - 0.42);
  const V = verse(sc, [["B.1"], ["B.3", "B.4", "B.5", "B.6", "B.7", "B.8"]], { top: 820, groupOut: [groupUp, null] });
  const T = {
    chips: [0.15, 0.45, 0.8], drift: -420, chipsOut: r3(groupUp - 0.1), ring: loc(L["B.1"].start + 0.15), say, gk: r3(say[3]),
    groupUp, groupOut: loc(L["B.5"].start - 0.42), stream0: loc(L["B.7"].start - 0.2), stream, db: db(sc), lines: V.lines,
  };
  writeScene("thomas", sc, T, {
    CHIPS: chips.map((c, i) => `<div class="th-chip" id="th-ch${i}">${c}</div>`).join(""),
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
