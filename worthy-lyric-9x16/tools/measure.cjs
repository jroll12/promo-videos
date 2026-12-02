#!/usr/bin/env node
// Measures display strings in the real fonts with the same Chromium that renders the film,
// so headline sizes are computed, not guessed. Writes build/measure.json: { "<font>|<text>": width at 100 px }.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "..");
const lyr = JSON.parse(fs.readFileSync(path.join(ROOT, "lyrics.json"), "utf8"));
const strings = new Set(["Worthy Is the Son of God", "The Infinite", "“My Lord, my God, it's You!”", "Christ is God"]);
for (const s of lyr.sections) if (s.kind === "chorus" || s.kind === "tag") for (const l of s.lines) strings.add(l.text);
const words = new Set();
for (const s of strings) for (const w of s.split(" ")) words.add(w);
const PREFIX = "Before the stars were hung in space,";
for (let i = 1; i <= PREFIX.length; i++) strings.add(PREFIX.slice(0, i));
const fonts = ['600 100px "Outfit PV"', '400 100px "Inter PV"', '600 100px "Inter PV"'];
(async () => {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fs.readFileSync(path.join(ROOT, "src/fonts.css"), "utf8")}</style></head><body></body></html>`;
  const tmp = path.join(ROOT, "_measure.html");
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + tmp);
  const out = await page.evaluate(async ({ fonts, items }) => {
    for (const f of fonts) await document.fonts.load(f, items.join(" "));
    await document.fonts.ready;
    const r = {};
    for (const f of fonts) {
      for (const t of items) {
        const s = document.createElement("span");
        s.style.font = f;
        s.style.whiteSpace = "pre";
        s.textContent = t;
        document.body.appendChild(s);
        r[f.replace(" 100px", "") + "|" + t] = s.getBoundingClientRect().width;
        s.remove();
      }
      const sp = document.createElement("span");
      sp.style.font = f;
      sp.style.whiteSpace = "pre";
      sp.textContent = " ";
      document.body.appendChild(sp);
      r[f.replace(" 100px", "") + "| "] = sp.getBoundingClientRect().width;
      sp.remove();
    }
    r.__loaded = [...document.fonts].filter((x) => x.status === "loaded").map((x) => x.family + " " + x.weight).join(", ");
    return r;
  }, { fonts, items: [...strings, ...words] });
  await browser.close();
  fs.unlinkSync(tmp);
  fs.writeFileSync(path.join(ROOT, "build/measure.json"), JSON.stringify(out, null, 1));
  console.log("measured", Object.keys(out).length - 1, "strings; loaded:", out.__loaded);
})();
