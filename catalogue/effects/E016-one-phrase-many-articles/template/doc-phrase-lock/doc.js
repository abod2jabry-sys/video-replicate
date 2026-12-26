const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const STARTS = [0, 4, 7, 10, 12, 16, 19, 22, 26, 28, 31, 35, 38, 41, 43, 47, 50, 53, 57, 59, 62, 66, 69, 72, 74, 78, 81, 84, 88, 90, 93, 97, 100, 103, 105, 109, 112, 115, 119, 121, 124, 128, 131, 134, 136, 140, 143, 146, 150, 152, 155, 159, 162, 165, 167], AX = 960, AY = 440, TW = 780, FS = 100, LH = 156;
const FONTS = [["Rockwell, Georgia, serif", 400], ["'American Typewriter', Georgia, serif", 400], ["Futura, 'Avenir Next', sans-serif", 500], ["Outfit, 'Avenir Next', sans-serif", 400], ["'Avenir Next Condensed', 'Arial Narrow', sans-serif", 500], ["Georgia, 'Times New Roman', serif", 400], ["'Helvetica Neue', Arial, sans-serif", 400], ["'DIN Condensed', 'Arial Narrow', sans-serif", 700], ["Outfit, sans-serif", 300], ["Didot, 'Bodoni 72', Georgia, serif", 400]];
function words(k, n) { const w = tx("lockFill").split(/\s+/).filter(Boolean), o = []; for (let i = 0; i < n && w.length; i++) o.push(w[(k * 7 + i) % w.length]); return esc(o.join(" ")); }
function fill() { const ls = tx("lockLines").split("|").map((x) => x.trim()).filter(Boolean), ph = esc(tx("lockPhrase")); if (!ls.length) ls.push("[]");
  $("arts").innerHTML = STARTS.map((_, k) => { const [a, b = ""] = ls[k % ls.length].split("[]"), fo = FONTS[(k * 3 + Math.floor(k / ls.length)) % FONTS.length], up = Math.floor(rnd(k, 1) * 3), gap = rnd(k, 2) < 0.34 ? 2 : 1, head = up && rnd(k, 3) < 0.3; let h = "";
    for (let r = -up; r <= 5; r++) { if (r === 0) { h += `<div class="ln key" style="top:0">${words(k * 5 + 1, 6)} ${esc(a)}<u>${ph}</u>${esc(b)} ${words(k * 5 + 2, 7)}</div>`; continue; }
      const top = r < 0 ? r * LH : (r - 1 + gap) * LH, big = head && r === -up;
      h += `<div class="ln" data-o="${Math.round(900 + rnd(k, r + 9) * 600)}" style="top:${top - (big ? 40 : 0)}px; filter:blur(${Math.min(8, Math.abs(r) * 2.1 - 0.9 + (big ? 2 : 0)).toFixed(1)}px);${big ? " font-size:1.45em; font-weight:800;" : ""}">${words(k * 5 + r + 20, 14)}</div>`; }
    return `<div class="art" style="font-family:${fo[0]}; font-weight:${fo[1]}; display:none">${h}</div>`; }).join(""); }
function draw(u) { const f = Math.round(u * 30), arts = $("arts").children; let k = 0; while (k + 1 < STARTS.length && STARTS[k + 1] <= f) k++;
  for (let i = 0; i < arts.length; i++) arts[i].style.display = i === k ? "" : "none";
  const el = arts[k]; if (!el) return; const m = el.querySelector("u"), s = TW / Math.max(1, m.offsetWidth), uL = m.offsetLeft;
  el.querySelectorAll(".ln[data-o]").forEach((r) => { r.style.left = `${uL - +r.dataset.o}px`; });
  el.style.transform = `translate(${AX - TW / 2 - s * uL}px, ${AY - s * FS * 0.5}px) scale(${s})`;
  const hh = 168 + rnd(k, 5) * 30, hold = pr(f, STARTS[STARTS.length - 1], 26); $("hl").style.cssText = `left:${AX - TW / 2}px; top:${AY - hh / 2 + 4}px; width:${TW}px; height:${hh}px`;
  $("cam").style.transform = `scale(${1 + u * 0.006 + out(hold) * 0.035})`; }
window.DOC = { render: (f) => frame(f, "lock", fill, draw) };
