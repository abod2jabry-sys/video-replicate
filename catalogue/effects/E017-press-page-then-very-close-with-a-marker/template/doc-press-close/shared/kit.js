// Shared runtime for every template. Copied into each template folder by
// tools/build-templates.mjs, so a template is a self-contained HyperFrames
// project. Three jobs:
//   1. settings: read the values the editor (or --variables) supplies, fall
//      back to the declared defaults, and accept live changes by message;
//   2. theme: derive every tint in the look from the theme colours;
//   3. pieces: the pattern-sheet parts (halo, tile, glass label, verdict
//      pill, styled text) as functions of the frame number.
window.Kit = (() => {
  const DECL = JSON.parse(document.documentElement.dataset.compositionVariables || "[]");
  const given = (window.__hyperframes && window.__hyperframes.getVariables && window.__hyperframes.getVariables()) || {};
  const ok = (d, v) => v !== undefined && v !== null && v !== "" && (d.type !== "color" || /^#[0-9a-f]{6}$/i.test(v));
  const V = Object.fromEntries(DECL.map((d) => [d.id, ok(d, given[d.id]) ? given[d.id] : d.default]));

  const FPS = 30; let frame = 0; // the playhead, in frames

  // ── maths ────────────────────────────────────────────────────────────────
  const bez = (x1, y1, x2, y2) => (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let a = 0, b = 1, t = x;
    for (let i = 0; i < 24; i++) { t = (a + b) / 2; const u = 1 - t, cx = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t; if (cx < x) a = t; else b = t; }
    const u = 1 - t; return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
  };
  const SETTLE = bez(0.22, 1, 0.36, 1), GLIDE = bez(0.45, 0, 0.15, 1), LIN = (n) => n;
  const tw = (f, a, b, e = SETTLE) => e(Math.max(0, Math.min(1, (f - a) / (b - a))));
  const mix = (a, b, t) => a + (b - a) * t;
  const css = (el, o) => Object.assign(el.style, o);
  const $ = (id) => document.getElementById(id);

  // ── theme ────────────────────────────────────────────────────────────────
  const rgb = (hex) => { const n = parseInt(hex.replace("#", ""), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
  const hsl = (hex) => { const [r, g, b] = rgb(hex).split(",").map((n) => n / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const fromHsl = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r, g, b].map((n) => Math.round((n + m) * 255)).join(","); };
  const DEFAULT_THEME = { glow: "#8f73ff", edge: "#b9a6ff", pale: "#d9d0ff" };
  const styleEl = document.head.appendChild(document.createElement("style"));
  let GLOW = "143,115,255";
  /** Every dark and light shade comes from the glow colour's hue; the default theme keeps its exact approved values. */
  const theme = () => {
    GLOW = rgb(V.glow); bgApply();
    const isDefault = ["glow", "edge", "pale"].every((k) => V[k].toLowerCase() === DEFAULT_THEME[k]);
    const [h, s] = hsl(V.glow), sh = (k, l) => fromHsl(h, Math.min(1, s * k), l);
    const tone = isDefault
      ? { deep: "58,38,140", deep2: "34,24,78", panel: "14,10,30", shade: "30,28,48", stage: "7,6,12", tint: "236,231,255", mist: "233,230,245" }
      : { deep: sh(0.6, 0.33), deep2: sh(0.55, 0.19), panel: sh(0.5, 0.075), shade: sh(0.25, 0.15), stage: sh(0.35, 0.035), tint: sh(1, 0.95), mist: sh(0.4, 0.93) };
    styleEl.textContent = `:root{--t-edge:${V.edge};--t-edge-rgb:${rgb(V.edge)};--t-glow:${GLOW};--t-pale:${V.pale};--t-pale-rgb:${rgb(V.pale)};${Object.entries(tone).map(([k, v]) => `--t-${k}:${v}`).join(";")}}`;
  };

  // ── background: the template's own, a colour, an image, or none ──────────
  /**
   * The template marks its own background data-section="background". The kit adds one more layer for a colour or an
   * image. A video background is written into the page before it loads (tools/cues.mjs, withBgVideo), because the
   * engine only times media that is in the page from the start.
   */
  const bgApply = () => {
    const root = document.getElementById("root"); if (!root) return;
    const own = root.querySelector('[data-section="background"]:not(#k-bg):not(.k-bgv)'), films = [...root.querySelectorAll(".k-bgv")]; let mine = document.getElementById("k-bg");
    if (!mine) { mine = document.createElement("div"); mine.id = "k-bg"; mine.className = "fill"; mine.dataset.section = "background"; root.insertBefore(mine, root.firstChild); }
    const mode = V.bgMode || "template", t = `${V.backgroundX || 0}px ${V.backgroundY || 0}px`, z = String(V.backgroundScale ?? 1);
    if (own) own.style.display = mode === "template" ? "" : "none";
    mine.style.display = mode === "color" || mode === "image" ? "" : "none";
    mine.style.background = mode === "color" ? V.bgColor : mode === "image" && V.bgImage ? `center / cover no-repeat url("${V.bgImage}")` : "none";
    for (const e of [own, mine, ...films]) if (e) { e.style.translate = t; e.style.scale = z; }
    root.style.background = mode === "template" ? "" : mode === "none" ? "transparent" : "#000";
    document.documentElement.style.background = document.body.style.background = mode === "none" ? "transparent" : "";
  };

  // ── items inside a part: one change for all, or one item on its own ──────
  const own = (sec, i) => V[`${sec}${i}Own`] === true;
  /** An item setting: the item's own value when it is set apart, otherwise the group's. */
  const itemValue = (sec, i, key) => (own(sec, i) && V[`${sec}${i}${key}`] !== undefined ? V[`${sec}${i}${key}`] : V[sec + key]);
  /** Names an item's element (items count from 1) and applies its own nudge, size and show/hide. */
  const item = (el, sec, i) => { el.dataset.item = `${sec}:${i}`; const o = own(sec, i); el.style.translate = o ? `${V[`${sec}${i}X`] || 0}px ${V[`${sec}${i}Y`] || 0}px` : ""; el.style.scale = o ? String(V[`${sec}${i}Scale`] ?? 1) : ""; el.toggleAttribute("data-hidden", o && V[`${sec}${i}On`] === false); };

  // ── card-like things: padding, corner roundness, border thickness ───────
  const four = (read, key, corners) => (read(key + "Split") ? (corners ? ["TL", "TR", "BR", "BL"] : ["T", "R", "B", "L"]).map((k) => Number(read(key + k) ?? read(key))) : Array(4).fill(Number(read(key))));
  /**
   * Hands a box's settings to its styles as CSS variables: --pt --pr --pb --pl (padding), --r (the four corners) and
   * --bw (border). `read(key)` returns the value of "Pad", "PadSplit", "PadT"…, "Radius"…, "Border". A setting the
   * template did not declare is left alone, so the style's own default applies.
   */
  const box = (el, read) => {
    if (read("Pad") !== undefined) four(read, "Pad").forEach((v, i) => el.style.setProperty(["--pt", "--pr", "--pb", "--pl"][i], v + "px"));
    if (read("Radius") !== undefined) el.style.setProperty("--r", four(read, "Radius", true).map((v) => v + "px").join(" "));
    if (read("Border") !== undefined) el.style.setProperty("--bw", read("Border") + "px");
  };
  /** The same for an item inside a part: its own values when it is set apart, otherwise the group's. */
  const itemBox = (el, sec, i) => box(el, (key) => itemValue(sec, i, key));

  // ── styled text: words, size, shadow, stroke, glow ────────────────────────
  /**
   * `el` holds a gradient-text span. Settings: <id>, <id>Size, <id>Shadow, <id>Stroke, <id>StrokeColor, <id>Glow.
   * The stroke is a second copy of the words drawn behind the gradient ones, twice the width, so it sits
   * outside the letters. (A text-stroke on the gradient text itself is centred on the outline and eats the fill.)
   * Shadow and glow go on the wrapper, so they follow the stroked shape.
   */
  const text = (el, id, value) => {
    const t = el.querySelector(".gt:not(.k-under), .shine:not(.k-under)") || el; // never the stroked copy
    let wrap = t.parentNode;
    if (!wrap.classList.contains("k-tw")) { wrap = document.createElement("span"); wrap.className = "k-tw"; t.replaceWith(wrap); const under = t.cloneNode(false); under.removeAttribute("id"); under.classList.add("k-under"); wrap.append(under, t); }
    const under = wrap.firstChild, words = String(value !== undefined ? value : V[id]);
    if (t.textContent !== words) { t.textContent = words; under.textContent = words; }
    if (V[id + "Size"]) { t.style.fontSize = V[id + "Size"] + "px"; under.style.fontSize = V[id + "Size"] + "px"; }
    if (V[id + "Spacing"] !== undefined) { const ls = V[id + "Spacing"] / 100 + "em"; t.style.letterSpacing = ls; under.style.letterSpacing = ls; }
    const d = Number(V[id + "Shadow"] || 0), w = Number(V[id + "Stroke"] || 0), col = V[id + "StrokeColor"] || "#000000", hot = t.classList.contains("hot") || t.classList.contains("shine");
    css(under, { display: w > 0 ? "inline-block" : "none", webkitTextStroke: `${w * 2}px ${col}`, webkitTextFillColor: col, backgroundPosition: t.style.backgroundPosition });
    const parts = [];
    if (d > 0) parts.push(`drop-shadow(${d * 0.66}px ${d}px ${d * 0.5}px rgba(var(--t-${hot ? "deep" : "shade"}),0.95))`);
    if (V[id + "Glow"]) parts.push(`drop-shadow(0 0 16px rgba(var(--t-glow),0.75)) drop-shadow(0 0 44px rgba(var(--t-glow),0.45))`);
    wrap.style.filter = parts.join(" ") || "none";
  };
  /** Nudge and size from <id>X, <id>Y, <id>Scale (and <id>Tilt where declared), applied to a wrapper so the animation inside is untouched. */
  const place = (el, id) => { el._place = [V[id + "X"] || 0, V[id + "Y"] || 0, V[id + "Scale"] ?? 1]; el.style.translate = `${el._place[0]}px ${el._place[1]}px`; el.style.scale = String(el._place[2]); };

  // ── pieces ───────────────────────────────────────────────────────────────
  const stage = (el) => { el.innerHTML = `<div class="k-back"></div><div class="k-grid"></div>`; };
  const stageSet = (el, shift = 0) => { el.children[0].style.backgroundImage = `radial-gradient(1100px 620px at ${shift * 0.02}% 0%, rgba(var(--t-glow),0.22), transparent 70%), radial-gradient(1300px 520px at ${50 + shift * 0.02}% 108%, rgba(var(--t-glow),0.2), transparent 70%)`; el.children[1].style.backgroundPosition = `${shift}px 0`; };
  const halo = (el, shape, size, f, alpha, x, y, k = 0) => {
    const w = (n, base, amp) => base + amp * Math.sin(f / 17 + n + k);
    const r = shape === "squircle"
      ? `${w(0, 36, 6)}% ${w(1, 36, 6)}% ${w(2, 36, 6)}% ${w(3, 36, 6)}% / ${w(2, 36, 6)}% ${w(3, 36, 6)}% ${w(0, 36, 6)}% ${w(1, 36, 6)}%`
      : `${w(0, 46, 12)}% ${w(1, 54, 12)}% ${w(2, 44, 12)}% ${w(3, 56, 12)}% / ${w(4, 52, 12)}% ${w(5, 44, 12)}% ${w(6, 56, 12)}% ${w(7, 48, 12)}%`;
    css(el, { left: x - size / 2 + "px", top: y - size / 2 + "px", width: size + "px", height: size + "px", borderRadius: r, background: `rgba(var(--t-glow),${alpha})`, border: `2px solid rgba(var(--t-edge-rgb),${0.16 + alpha * 0.5})`, boxShadow: `inset 0 0 ${size * 0.13}px rgba(var(--t-edge-rgb),${0.2 + alpha * 0.5}), inset 0 0 ${size * 0.04}px rgba(255,255,255,0.1)`, transform: `rotate(${f * 0.4 + k * 30}deg)` });
  };
  const tile = (el, x, y, size, p, tilt = 0) => {
    css(el, { left: x - size / 2 + "px", top: y - size / 2 + "px", width: size + "px", height: size + "px", opacity: Math.min(1, p * 2), transform: `scale(${mix(0.4, 1, p)})` });
    css(el.firstElementChild, { borderRadius: size * 0.26 + "px", transform: `rotateY(${tilt}deg)` });
  };
  const glassMake = (el, w, h, size) => { el.innerHTML = `<div class="k-pill"><div class="k-pilltxt" style="width:${w}px;height:${h}px;margin-left:${-w / 2}px;margin-top:${-h / 2}px;font-size:${size}px"></div><div class="k-lit"></div></div>`; css(el, { width: w + "px", height: h + "px" }); el._w = w; el._h = h; };
  const glass = (el, open, words) => {
    const w = el._w, h = el._h, pill = el.firstChild;
    if (open <= 0.001) { pill.style.display = "none"; return; }
    const hh = h * Math.min(1, 0.55 + open * 2);
    css(pill, { display: "block", width: Math.max(h * Math.min(1, open * 6), w * open) + "px", height: hh + "px", borderRadius: hh / 2 + "px", background: `linear-gradient(180deg, rgba(var(--t-deep),${0.5 + open * 0.44}), rgba(var(--t-panel),${0.55 + open * 0.4}) 72%)`, border: `2.5px solid rgba(var(--t-edge-rgb),${0.45 + open * 0.55})`, boxShadow: `0 0 ${6 + open * 34}px rgba(var(--t-glow),${0.15 + open * 0.5}), inset 0 0 ${h * 0.4}px rgba(var(--t-glow),${0.15 + open * 0.4}), inset 0 2px 0 rgba(255,255,255,${0.15 + open * 0.25})` });
    pill.firstChild.style.opacity = 0.45 + open * 0.55; if (words !== undefined && pill.firstChild.textContent !== words) pill.firstChild.textContent = words;
    pill.lastChild.style.opacity = open;
  };
  const COL = { good: { a: "#2f8f6b", b: "#103a33", edge: "#8be8c0" }, bad: { a: "#9a2748", b: "#3a0f26", edge: "#ff9bb5" } };
  const verdictMake = (el, size, good) => {
    const c = good ? COL.good : COL.bad, m = size * 1.2;
    css(el, { height: size * 2.3 + "px", padding: `0 ${size * 0.9}px`, borderRadius: size * 0.6 + "px", fontSize: size + "px", background: `linear-gradient(180deg, ${c.a}, ${c.b})`, border: `3px solid ${c.edge}`, boxShadow: `0 0 44px ${c.a}aa, inset 0 2px 0 rgba(255,255,255,0.35), 0 20px 50px rgba(0,0,0,0.45)` });
    el.innerHTML = `<span></span><div class="k-mark" style="right:${-size * 0.5}px;top:${-size * 0.5}px;width:${m}px;height:${m}px;background:linear-gradient(160deg, ${c.a}, ${c.b});border:${Math.max(2, m * 0.035)}px solid ${c.edge};box-shadow:0 0 ${m * 0.3}px ${c.a}aa, inset 0 2px 0 rgba(255,255,255,0.35)"><div style="width:58%;height:58%">${(good ? KIT_ICON.Check : KIT_ICON.X).replace('stroke-width="1.7"', 'stroke-width="3.2"')}</div></div>`;
  };
  /** A round tick or cross on its own, for the corner of a label. */
  const markMake = (el, size, good) => { const c = good ? COL.good : COL.bad; el.className = "k-mark"; css(el, { width: size + "px", height: size + "px", background: `linear-gradient(160deg, ${c.a}, ${c.b})`, border: `${Math.max(2, size * 0.035)}px solid ${c.edge}`, boxShadow: `0 0 ${size * 0.3}px ${c.a}aa, inset 0 2px 0 rgba(255,255,255,0.35)` }); el.innerHTML = `<div style="width:58%;height:58%">${(good ? KIT_ICON.Check : KIT_ICON.X).replace('stroke-width="1.7"', 'stroke-width="3.2"')}</div>`; };
  /** A verdict pill centred on x. */
  const verdict = (el, x, y, p, words, rot = 0) => { if (el.firstChild.textContent !== words) el.firstChild.textContent = words; css(el, { left: x + "px", top: y + "px", opacity: Math.min(1, p * 2), transform: `translateX(-50%) rotate(${rot}deg) scale(${mix(0.4, 1, p)})` }); el.lastChild.style.transform = `scale(${Math.max(0, Math.min(1, p * 2 - 0.8))})`; };

  // ── one layer at a time, for exports to other editors ────────────────────
  if (V.only) {
    const one = document.head.appendChild(document.createElement("style"));
    const sel = V.only.includes(":") ? `[data-item="${V.only}"]` : `[data-section="${V.only}"]`;
    one.textContent = V.only === "background"
      ? '[data-section]:not([data-section="background"]),[data-section]:not([data-section="background"]) *{visibility:hidden!important}'
      : `html,body,#root{background:transparent!important}#root *{visibility:hidden!important}#root ${sel},#root ${sel} *{visibility:visible!important}`;
  }
  // Hidden parts and items carry data-hidden. A rule with !important, not an inline style: HyperFrames' runtime writes
  // "visibility: visible" onto every element that has an id, which would show a hidden part's children again.
  document.head.appendChild(document.createElement("style")).textContent = "#root [data-hidden],#root [data-hidden] *{visibility:hidden!important}";

  // ── the clock ────────────────────────────────────────────────────────────
  // One tween moves a frame counter. A setter (not a callback) redraws, so a seek always repaints.
  let draw = null;
  const run = ({ frames, fps = FPS, render }) => {
    draw = render; theme();
    // an export may ask for one stretch only (clipFrom, clipLen in seconds): the clock then starts part-way in
    const off = Math.round((V.clipFrom || 0) * fps), len = V.clipLen > 0 ? Math.min(frames - off, Math.round(V.clipLen * fps)) : frames - off;
    const clock = { get f() { return frame - off; }, set f(v) { frame = v + off; render(frame); applyVisible(); } };
    const tl = gsap.timeline({ paused: true });
    tl.to(clock, { f: len, duration: len / fps, ease: "none" }, 0);
    frame = off; render(off); applyVisible();
    return tl; // the template registers it on window.__timelines, where HyperFrames' checker looks for it
  };
  /**
   * A part is hidden when its <section>Visible setting is off, or when the playhead is outside every piece it has
   * been cut into (<section>Segments, "from-to,from-to" in seconds; empty means never cut). Same in preview and export.
   */
  const parts = () => document.querySelectorAll("[data-section]");
  const pieces = {}; // parsed once per distinct string
  const inPieces = (text, t) => { if (!text) return true; const list = (pieces[text] ??= text.split(",").map((p) => p.split("-").map(Number))); return list.some(([a, b]) => t >= a - 1e-6 && t <= b + 1e-6); };
  const SPANS = JSON.parse(V.partSpans || "{}"); // { part: [from, to, entrance finished] } in seconds, as the template declared them
  const clamp = (n) => Math.max(0, Math.min(1, n));
  /** The piece of a part the playhead is in: one of its cut pieces, or its own stretch moved by Shift. */
  const pieceAt = (k, t) => { const text = V[k + "Segments"], sp = SPANS[k]; if (text) { inPieces(text, t); return pieces[text].find(([a, b]) => t >= a - 1e-6 && t <= b + 1e-6); } return sp ? [Math.max(0, sp[0] + (V[k + "Shift"] || 0)), Math.min(V.videoLength || 1e9, sp[1] + (V[k + "Shift"] || 0))] : null; };
  /**
   * Entrance and exit a user chose, laid over whatever the template draws. An exit plays just before the end of the
   * piece the playhead is in, so shortening a clip on the timeline still ends with the exit. A chosen entrance replaces
   * the template's own (see `at`, which then starts the part already settled). Uses `filter`, `translate` and
   * `scale`, which the template's own `transform` and `opacity` do not touch.
   */
  const motion = (part, k, t) => {
    const sp = SPANS[k]; if (!sp) return; const seg = pieceAt(k, t); let o = 1, dy = 0, s = 1;
    if (seg) {
      const out = V[k + "Out"] || "none", inn = V[k + "In"] || "own";
      if (out !== "none") { const e = GLIDE(clamp((seg[1] - t) / (V[k + "OutDur"] || 0.4))); o *= e; if (out === "drop") dy += (1 - e) * 90; if (out === "shrink") s *= mix(0.7, 1, e); }
      if (sp[2] !== null && inn !== "own" && inn !== "none") { const e = SETTLE(clamp((t - seg[0]) / (V[k + "InDur"] || 0.5))); o *= Math.min(1, e * 1.6); if (inn === "rise") dy += (1 - e) * 110; if (inn === "pop") s *= mix(0.55, 1, e); }
    }
    const p = part._place, moved = dy !== 0 || s !== 1;
    if (moved || part._moved) { part.style.translate = p || moved ? `${p ? p[0] : 0}px ${(p ? p[1] : 0) + dy}px` : ""; part.style.scale = p || moved ? String((p ? p[2] : 1) * s) : ""; part._moved = moved; }
    part.style.filter = o < 0.999 ? `opacity(${o})` : "";
  };
  const applyVisible = () => { const t = frame / FPS; for (const part of parts()) { const k = part.dataset.section; part.toggleAttribute("data-hidden", V[k + "Visible"] === false || !inPieces(V[k + "Segments"], t)); motion(part, k, t); } };
  /**
   * The frame a part should draw. Its whole animation can be moved earlier or later (<section>Shift) and played
   * faster or slower from its own start (<section>Speed). When the user chose an entrance other than the template's
   * own, the part begins at the moment its own entrance would have finished.
   */
  const at = (section, f) => {
    const sp = SPANS[section], shift = (V[section + "Shift"] || 0) * FPS; if (!sp) return f - shift;
    const a = sp[0] * FPS, local = a + (f - shift - a) * (Number(V[section + "Speed"]) || 1);
    return sp[2] !== null && (V[section + "In"] || "own") !== "own" ? Math.max(local, sp[2] * FPS) : local;
  };
  // The editor changes settings without reloading: new values arrive by message and the current frame is redrawn.
  window.addEventListener("message", (e) => {
    if (!e.data || e.data.type !== "arizal:settings") return;
    for (const d of DECL) if (ok(d, e.data.values[d.id])) V[d.id] = e.data.values[d.id];
    theme(); if (draw) draw(frame); applyVisible();
  });
  // Only inside the editor's preview: a click on a named part selects it (so the editor can open its settings and
  // hand it to the AI as context), and the selected part gets an outline. Nothing can be dragged.
  if (window.parent !== window) {
    const mark = document.head.appendChild(document.createElement("style"));
    // no radius of its own: the outline then follows each part's own corners (a second radius drew a double edge on cards)
    mark.textContent = '[data-section]:not(.fill)[data-picked],[data-section].fill:not([data-section="background"])[data-picked]>:not(.halo),[data-item][data-picked]{outline:2px solid #4c8dff;outline-offset:4px;animation:k-pick 1.8s ease-out forwards}@keyframes k-pick{0%,55%{outline-color:#4c8dff}100%{outline-color:rgba(76,141,255,0.28)}}html[data-playing] [data-picked],html[data-playing] [data-picked]>*{outline-color:transparent!important;animation:none!important}';
    document.addEventListener("dragstart", (e) => e.preventDefault()); document.addEventListener("selectstart", (e) => e.preventDefault());
    window.addEventListener("message", (e) => { if (e.data && e.data.type === "arizal:playing") document.documentElement.toggleAttribute("data-playing", !!e.data.on); if (e.data && e.data.type === "arizal:selected") { for (const part of document.querySelectorAll("[data-section]")) part.toggleAttribute("data-picked", !e.data.item && part.dataset.section === e.data.section); for (const it of document.querySelectorAll("[data-item]")) it.toggleAttribute("data-picked", it.dataset.item === `${e.data.section}:${e.data.item}`); } });
  }

  return { V, tw, mix, css, $, SETTLE, GLIDE, LIN, text, place, stage, stageSet, halo, tile, glassMake, glass, verdictMake, verdict, markMake, run, theme, at, item, itemValue, box, itemBox };
})();
