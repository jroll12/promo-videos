      // ── shared lyric engine (stamped into every scene by tools/build.mjs) ──
      const P = "__P__";
      const UNSUNG = "#9CA3AF", SUNG = "#FFFFFF";
      const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
      const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
      // the pulse after the last listed time (kick pulses): a 25 ms attack (spread over two frames, so a downbeat never
      // lands as a one-frame flash), peak 1, then falling with time constant tau
      function kick(t, list, tau) {
        let b = -1e9;
        for (const x of list) { if (x <= t) b = x; else break; }
        const u = t - b, a = 0.025, up = a * Math.log(1 + tau / a);
        return ((1 - Math.exp(-u / a)) * Math.exp(-u / tau)) / ((1 - Math.exp(-up / a)) * Math.exp(-up / tau));
      }
      // cut-the-curve UP seams: the entry continues the previous scene's upward exit
      function seam(tl, dur, o) {
        const st = "#" + P + "-stage";
        if (o.entry) tl.fromTo(st, { y: 230, opacity: 0.35, filter: "blur(8px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.34, ease: "power4.out" }, 0);
        if (o.exit) {
          tl.to(st, { y: -230, duration: 0.32, ease: "power4.in" }, dur - 0.32);
          tl.to(st, { opacity: 0, filter: "blur(8px)", duration: 0.28, ease: "power2.in" }, dur - 0.28);
        }
      }
      // one driver tween: every per-frame effect is a pure function of the scene's local time
      function drive(tl, dur, fn) {
        const d = { t: 0 };
        fn(0);
        tl.fromTo(d, { t: 0 }, { t: dur, duration: dur, ease: "none", onUpdate: () => fn(d.t) }, 0);
      }
      // the gradient drifts slowly through every declaration in the scene
      function shimmer(tl, dur) {
        tl.fromTo("#" + P + "-stage ." + P + "-grad", { backgroundPosition: "0% 50%" }, { backgroundPosition: "100% 50%", duration: dur, ease: "none" }, 0);
      }
      // verse stair: a line enters, lights word by word as it is sung, steps up and dims when the next arrives, then leaves.
      // Ordered so no two lines cross: the top line leaves first (0.18 s early), the middle one steps up fast (power3.out),
      // and the new one rises in 0.06 s behind it.
      function verse(tl, lines) {
        lines.forEach((L) => {
          const el = "#" + L.id;
          tl.fromTo(el, { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.36, ease: "power3.out" }, L.in + 0.06);
          L.w.forEach((t, k) => {
            const w = el + " ." + P + "-w" + k;
            if (L.g[k]) {
              tl.fromTo(w + " ." + P + "-grad", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out" }, t - 0.03);
              tl.fromTo(w + " ." + P + "-gu", { opacity: 1 }, { opacity: 0, duration: 0.2, ease: "power1.out" }, t - 0.03);
            } else tl.fromTo(w, { color: UNSUNG }, { color: SUNG, duration: 0.12, ease: "power1.out" }, t - 0.03);
          });
          if (L.ref != null) tl.fromTo(el + "-ref", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, L.ref);
          if (L.demote != null) {
            tl.to(el, { y: -L.up, scale: L.ds, opacity: 0.4, duration: 0.4, ease: "power3.out" }, L.demote);
            if (L.ref != null) tl.to(el + "-ref", { autoAlpha: 0, duration: 0.16 }, L.demote - 0.08);
          }
          if (L.out != null) {
            tl.to(el, { autoAlpha: 0, y: (L.demote != null ? -L.up : 0) - 36, duration: 0.28, ease: "power2.in" }, L.out - 0.18);
            if (L.ref != null && L.demote == null) tl.to(el + "-ref", { autoAlpha: 0, duration: 0.25 }, L.out - 0.18);
          }
        });
      }
      // headline stair: each word arrives on its sung time; the line then steps up to the eyebrow as the next is sung
      function heads(tl, lines) {
        lines.forEach((L) => {
          const el = "#" + L.id;
          L.w.forEach((t, k) => {
            const d = L.wd ? L.wd[k] : 0.34;
            tl.fromTo(el + " ." + P + "-w" + k, { opacity: 0, y: L.rise, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: d, ease: "power3.out" }, t - 0.06);
          });
          if (L.ref != null) {
            tl.fromTo(el + "-ref", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" }, L.ref);
            if (L.refOut != null) tl.to(el + "-ref", { autoAlpha: 0, duration: 0.3 }, L.refOut); // chorus refs sit in their own slot and stay long enough to read
          }
          if (L.ghost != null) tl.fromTo(el + "-e", { opacity: 0 }, { opacity: 0.14, duration: L.gd, ease: "power1.out" }, L.ghost);
          if (L.demote != null) {
            // fast-out step up: the headline has cleared most of the centre before the next line's first word lands
            tl.to(el, { y: L.dy, scale: L.ds, opacity: 0.62, duration: 0.45, ease: "power3.out" }, L.demote);
            if (L.ghost != null) tl.to(el + "-e", { opacity: 0, duration: 0.18 }, L.demote - 0.12);
          }
          if (L.out != null) {
            tl.to(el, { autoAlpha: 0, y: (L.demote != null ? L.dy : 0) - 50, duration: 0.25, ease: "power2.in" }, L.out);
            if (L.demote == null) {
              if (L.ghost != null) tl.to(el + "-e", { opacity: 0, duration: 0.3 }, L.out);
            }
          }
        });
      }
      // verse line art, rows [t, dur, dim, out, kind, linear]: kind 0 a stroke drawn on, kind 1 a point of light that blooms.
      // dim (to 35%) and out are local times or null; nothing is measured at runtime (every path has pathLength 1)
      function ink(tl, rows) {
        rows.forEach((r, i) => {
          const g = "#" + P + "-a" + i;
          if (r[4] === 1) { tl.fromTo(g, { attr: { transform: "scale(0)" } }, { attr: { transform: "scale(1)" }, duration: r[1], ease: "back.out(2.2)" }, r[0]); tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: Math.min(0.25, r[1]), ease: "none" }, r[0]); }
          else tl.fromTo(g + " path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: r[1], ease: r[5] ? "none" : "power1.inOut" }, r[0]);
          if (r[2] != null && (r[3] == null || r[2] < r[3] - 0.5)) tl.fromTo(g, { opacity: 1 }, { opacity: 0.35, duration: 0.5, ease: "power1.out", immediateRender: false }, r[2]);
          if (r[3] != null) tl.fromTo(g, { opacity: r[2] != null && r[2] < r[3] - 0.5 ? 0.35 : 1 }, { opacity: 0, duration: 0.45, ease: "power1.in", immediateRender: false }, r[3]);
        });
      }
      // a seeded star field: twinkle, bloom from an origin, gather toward a point; data rows [x, y, scale, base, period, phase]
      function starField(sel, rows) {
        const els = Array.from(document.querySelectorAll(sel));
        return (t, o) => {
          for (let i = 0; i < els.length; i++) {
            const r = rows[i];
            let a = r[3] * (0.62 + 0.38 * Math.sin((6.2832 * t) / r[4] + r[5]));
            if (o.bloom) { const d = Math.hypot(r[0] - o.bloom.x, r[1] - o.bloom.y); a *= clamp((o.bloom.r - d) / 160, 0, 1); }
            if (o.level != null) a *= o.level;
            let x = r[0], y = r[1];
            if (o.gather) { x += (o.gather.x - x) * o.gather.k; y += (o.gather.y - y) * o.gather.k; }
            els[i].setAttribute("opacity", a.toFixed(3));
            if (o.gather) els[i].setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + r[2] + ")");
          }
        };
      }
