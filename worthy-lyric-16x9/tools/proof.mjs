#!/usr/bin/env node
// Sync-proof build: one scene of plain word-lit lyrics over the song, for the ear check (Gate 1).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createProject, r3 } from "./cues.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = createProject(ROOT, { width: 1920, height: 1080, preset: "landscape", ground: "#111827", captions: false,
  audio: { src: "assets/music/song.wav", group: "music" } });
const lyr = JSON.parse(fs.readFileSync(path.join(ROOT, "lyrics.json"), "utf8"));
const meta = Object.fromEntries(lyr.sections.flatMap((s) => s.lines.map((l) => [l.id, { ...l, tag: s.tag }])));
const lines = p.timing.lines;
const total = r3(p.timing.duration);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const T = { lines: [], gaps: [] };
let html = "";
lines.forEach((l, i) => {
  const next = lines[i + 1];
  const show = l.start - 0.45;
  const hide = next ? Math.min(next.start - 0.45, l.end + 1.6) : Math.min(total, l.end + 2.0);
  T.lines.push({ show, hide: Math.max(hide, show + 0.6), words: l.words.map((w) => w.start) });
  const m = meta[l.id];
  html += `    <div class="id" id="id-${i}">${esc(m.tag)} · ${l.id}</div>\n`;
  html += `    <div class="pl" id="pl-${i}">${l.words.map((w, k) => `<span class="w w${k}${m.hl[k] ? " hl" : ""}">${esc(w.w)}</span>`).join(" ")}</div>\n`;
  const gs = T.lines[i].hide, ge = next ? next.start - 0.45 : total;
  if (ge - gs > 2.5) T.gaps.push({ s: gs + 0.2, e: ge - 0.1 });
});
T.gaps.forEach((g, i) => (html += `    <div class="gap" id="gap-${i}">(instrumental)</div>\n`));
p.writeScene("proof", T, { LINES: html });
p.writeIndex(total, [{ id: "proof", start: 0, dur: total }]);
console.log(`proof built: ${lines.length} lines, ${T.gaps.length} instrumental gaps, ${total}s`);
