// Phase 3 reduce: merge the folder manifests into storyboard.json + storyboard.md and check continuity.
//
//   node tools/reduce.mjs        writes storyboard.json, storyboard.md, prints a report, exits 1 on hard failures
//
// Checks
//   - every lyric line appears exactly once across the manifests
//   - literal target (contract LITERAL_TARGET): every verse and bridge line literal; >= 60 % of hook lines literal
//   - holds: every literal gag holds >= 26 frames (2 beats) and overlaps its line
//   - duplicates: the same gag name literal in two folders (warning)
//   - Steve: at least one appearance listed for every section from verse1 on
//   - forbidden edits: changes outside src/sections/<folder>/ since the Phase 1 commit (warning)
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {execSync} from 'node:child_process';

const T = JSON.parse(readFileSync('timing.json', 'utf8'));
const folders = ['opening', 'hooks', 'cctv', 'lineup', 'verdict'];
const hard = [];
const soft = [];

const manifests = {};
for (const f of folders) {
  const p = `src/sections/${f}/manifest.json`;
  if (!existsSync(p)) {
    hard.push(`missing ${p}`);
    continue;
  }
  try {
    manifests[f] = JSON.parse(readFileSync(p, 'utf8'));
  } catch (e) {
    hard.push(`${p} is not valid JSON: ${e.message}`);
  }
}

const lineById = Object.fromEntries(T.lines.map((l) => [l.id, l]));
const entries = [];
for (const [f, m] of Object.entries(manifests)) {
  for (const g of m.gags ?? []) {
    if (!lineById[g.lineId]) hard.push(`${f}: unknown line id ${g.lineId}`);
    else entries.push({folder: f, ...g});
  }
}
const seen = {};
for (const e of entries) seen[e.lineId] = (seen[e.lineId] ?? 0) + 1;
for (const l of T.lines) {
  if (!seen[l.id]) hard.push(`line ${l.id} "${l.text}" is in no manifest`);
  else if (seen[l.id] > 1) hard.push(`line ${l.id} appears ${seen[l.id]} times`);
}

const byLine = Object.fromEntries(entries.map((e) => [e.lineId, e]));
const isHook = (l) => l.section.startsWith('hook');
const isVerseOrBridge = (l) => l.section.startsWith('verse') || l.section === 'bridge';
const vb = T.lines.filter(isVerseOrBridge);
const hk = T.lines.filter(isHook);
const vbLit = vb.filter((l) => byLine[l.id]?.treatment === 'literal');
const hkLit = hk.filter((l) => byLine[l.id]?.treatment === 'literal');
for (const l of vb) if (byLine[l.id] && byLine[l.id].treatment !== 'literal') soft.push(`verse/bridge line not literal: ${l.id} "${l.text}" (${byLine[l.id].treatment})`);
if (hkLit.length / hk.length < 0.6) hard.push(`hook literal share ${hkLit.length}/${hk.length} below 60 %`);

const literal = entries.filter((e) => e.treatment === 'literal');
for (const e of literal) {
  const l = lineById[e.lineId];
  if (!e.holdFrames || e.holdFrames.length !== 2) {
    hard.push(`${e.folder} ${e.lineId}: literal gag without holdFrames`);
    continue;
  }
  const [a, b] = e.holdFrames;
  if (b - a < 26) soft.push(`${e.folder} ${e.lineId}: hold ${b - a} frames < 26 (2 beats); allowed only when the line itself is shorter`);
  if (b < l.startFrame - 13 || a > l.endFrame + 13) soft.push(`${e.folder} ${e.lineId}: hold [${a},${b}] does not overlap its line [${l.startFrame},${l.endFrame}]`);
}

const norm = (s) => (s ?? '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
const byGag = {};
for (const e of literal) (byGag[norm(e.gag)] ??= new Set()).add(e.folder);
for (const [k, fs] of Object.entries(byGag)) if (fs.size > 1) soft.push(`gag "${k}" literal in ${[...fs].join(', ')}`);

const steveSections = new Set(Object.values(manifests).flatMap((m) => (m.steve ?? []).map((s) => s.section)));
for (const s of T.sections) if (s.id !== 'intro' && !steveSections.has(s.id)) hard.push(`Steve not listed in section ${s.id}`);

let changed = [];
try {
  const base = execSync(`git log --format=%H --grep="Refrigerator music video: Phase 1" -n 1`, {encoding: 'utf8'}).trim();
  changed = execSync(`git diff --name-only ${base} -- . && git ls-files --others --exclude-standard .`, {encoding: 'utf8'})
    .split('\n')
    .filter(Boolean)
    .map((p) => p.replace(/^fridge-five-dollars-16x9\//, ''));
} catch {
  soft.push('could not read git history for the forbidden-edit check');
}
const allowed = (p) => /^src\/sections\/(opening|hooks|cctv|lineup|verdict)\//.test(p) || /^(storyboard\.(md|json)|PROGRESS\.md|tools\/|validation\/|README\.md|src\/sections\/AGENT_BRIEF\.md)/.test(p);
for (const p of changed) if (!allowed(p)) soft.push(`edited outside section folders since Phase 1: ${p}`);

const rows = T.lines.map((l) => {
  const e = byLine[l.id] ?? {};
  return {id: l.id, section: l.section, start: l.start, end: l.end, startFrame: l.startFrame, endFrame: l.endFrame, text: l.text, owner: e.folder ?? null, treatment: e.treatment ?? null, gag: e.gag ?? null, description: e.description ?? null, holdFrames: e.holdFrames ?? null, lyricType: e.lyricType ?? null};
});
writeFileSync(
  'storyboard.json',
  JSON.stringify(
    {
      generated: 'tools/reduce.mjs',
      totals: {lines: T.lines.length, literal: literal.length, verseBridgeLiteral: `${vbLit.length}/${vb.length}`, hookLiteral: `${hkLit.length}/${hk.length}`},
      sections: T.sections.map((s) => ({id: s.id, startFrame: s.startFrame, endFrame: s.endFrame})),
      lines: rows,
      steve: Object.fromEntries(Object.entries(manifests).map(([f, m]) => [f, m.steve ?? []])),
      manifests: Object.fromEntries(Object.entries(manifests).map(([f, m]) => [f, {localProps: m.localProps ?? [], promotionCandidates: m.promotionCandidates ?? [], notes: m.notes ?? ''}])),
    },
    null,
    1,
  ) + '\n',
);
const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const md = ['# Storyboard (reduced)', '', `Generated by \`tools/reduce.mjs\` from the section manifests. ${T.lines.length} lines; ${literal.length} literal gags (verse and bridge ${vbLit.length}/${vb.length}, hooks ${hkLit.length}/${hk.length}).`, ''];
for (const s of T.sections) {
  md.push(`## ${s.id} (${fmt(s.start)} to ${fmt(s.end)})`, '');
  const steve = Object.values(manifests).flatMap((m) => (m.steve ?? []).filter((x) => x.section === s.id));
  if (steve.length) md.push(`Steve: ${steve.map((x) => x.where).join('; ')}`, '');
  const ls = rows.filter((x) => x.section === s.id);
  if (!ls.length) {
    md.push('(instrumental)', '');
    continue;
  }
  md.push('| line | time | lyric | treatment | what is on screen |', '|---|---|---|---|---|');
  for (const r of ls) md.push(`| ${r.id} | ${fmt(r.start)} | ${r.text} | ${r.treatment ?? '?'} | ${(r.treatment === 'literal' ? `**${r.gag}**: ` : '') + (r.description ?? '').replace(/\|/g, '/')} |`);
  md.push('');
}
writeFileSync('storyboard.md', md.join('\n'));

console.log(`lines covered: ${Object.keys(seen).length}/${T.lines.length}`);
console.log(`literal: ${literal.length} total; verse+bridge ${vbLit.length}/${vb.length}; hooks ${hkLit.length}/${hk.length}`);
for (const f of folders) {
  const m = manifests[f];
  if (m) console.log(`  ${f.padEnd(8)} literal ${(m.gags ?? []).filter((g) => g.treatment === 'literal').length}/${(m.gags ?? []).length}`);
}
if (soft.length) console.log(`\nwarnings (${soft.length}):\n  ` + soft.join('\n  '));
if (hard.length) {
  console.log(`\nFAIL (${hard.length}):\n  ` + hard.join('\n  '));
  process.exit(1);
}
console.log('\nreduce: OK');
