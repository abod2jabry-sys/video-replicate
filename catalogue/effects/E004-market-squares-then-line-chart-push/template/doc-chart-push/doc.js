const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const CUT = 3.92, COLS = 10, ROWS = 6, GW = 1420, GH = 820, GAP = 5, CW = (GW - GAP * (COLS - 1)) / COLS, CH = (GH - GAP * (ROWS - 1)) / ROWS, BW = 4 * CW + 3 * GAP;
const KEYCELL = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [0, 3]];                 // where the seven start, as [column, row]
const BIG = (i) => i % 2 === 0 ? [0, (i / 2) * (GH + GAP) / 4, BW / 2 - GAP / 2, (GH + GAP) / 4 - GAP] : [BW / 2 + GAP / 2, ((i - 1) / 2) * (GH + GAP) / 3, BW / 2 - GAP / 2, (GH + GAP) / 3 - GAP];   // left column of four, right column of three
const X0 = 150, X1 = 1800, Y0 = 930, Y1 = 190, RISE = 0.62; let PTS = [];
function fill() { const keys = tx("gridKeys").split("|").map((x) => x.trim()).filter(Boolean).slice(0, 7), rest = tx("gridRest").split(/\s+/).filter(Boolean); let n = 0, h = "";
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const k = KEYCELL.findIndex((q) => q[0] === c && q[1] === r), t = c / (COLS - 1) + (rnd(c, r) - 0.5) * 0.35, green = t < 0.56, lum = 0.55 + rnd(r, c + 9) * 0.45, pale = rnd(c + 3, r + 5) < (Math.abs(t - 0.56) < 0.14 ? 0.5 : 0.1);
      const col = pale ? `rgb(${Math.round(200 * lum + 30)}, ${Math.round(200 * lum + 30)}, ${Math.round(200 * lum + 30)})` : green ? `rgb(${Math.round(40 * lum)}, ${Math.round(190 * lum)}, ${Math.round(90 * lum)})` : `rgb(${Math.round(215 * lum)}, ${Math.round(45 * lum)}, ${Math.round(70 * lum)})`;
      h += `<div class="cell" data-c="${c}" data-r="${r}" data-k="${k}" style="left:${c * (CW + GAP)}px; top:${r * (CH + GAP)}px; width:${CW}px; height:${CH}px; background:${col}"><b>${esc(k >= 0 ? (keys[k] || "") : (rest[n++ % Math.max(1, rest.length)] || ""))}</b></div>`; }
  $("cells").innerHTML = h; $("tiles").innerHTML = keys.map((k) => `<div class="tile"><span>${esc(k)}</span></div>`).join("");
  PTS = []; for (let i = 0; i <= 140; i++) { const k = i / 140, y = Math.max(0.012, 0.02 + 0.075 * k + 0.02 * Math.sin(k * 21) * (k > 0.3 ? 1 : 0.3) + (k > RISE ? Math.pow((k - RISE) / (1 - RISE), 1.25) * 0.6 + (Math.sin(k * 75) * 0.03 + (rnd(i, 4) - 0.5) * 0.07) * (k - RISE) / (1 - RISE) : (rnd(i, 4) - 0.5) * 0.012)); PTS.push([X0 + k * (X1 - X0), Y0 - y * (Y0 - Y1)]); }
  const yrs = tx("chartYears").split(/\s+/).map(Number), y0 = yrs[0] || 2018, y1 = yrs[1] || y0 + 8, top = tx("chartTop"), m = /^(\D*)(\d+)(.*)$/.exec(top) || ["", "$", "5", "T"], a = PTS[Math.round(RISE * 140)], b = PTS[140];
  $("chart").innerHTML = `<g stroke="white" stroke-opacity="0.1" stroke-width="1">${Array.from({ length: 6 }, (_, i) => `<line x1="${X0}" x2="${X1}" y1="${Y0 - i * (Y0 - Y1) / 5}" y2="${Y0 - i * (Y0 - Y1) / 5}"/>`).join("")}${Array.from({ length: y1 - y0 + 1 }, (_, i) => `<line y1="${Y1}" y2="${Y0}" x1="${X0 + i * (X1 - X0) / (y1 - y0)}" x2="${X0 + i * (X1 - X0) / (y1 - y0)}"/>`).join("")}</g>`
    + Array.from({ length: 6 }, (_, i) => `<text class="ax" text-anchor="end" x="${X0 - 16}" y="${Y0 - i * (Y0 - Y1) / 5 + 6}">${esc(m[1])}${Math.round(+m[2] * i / 5 * 10) / 10}${esc(m[3])}</text>`).join("") + Array.from({ length: y1 - y0 + 1 }, (_, i) => `<text class="ax" text-anchor="middle" x="${X0 + i * (X1 - X0) / (y1 - y0)}" y="${Y0 + 38}">${y0 + i}</text>`).join("")
    + `<rect id="ch_band" x="${a[0]}" y="${Y1 - 300}" width="0" height="${Y0 - Y1 + 600}" opacity="0.3"/><polyline id="ch_line" fill="none" stroke-width="3.2" stroke-linejoin="round" points=""/><text id="ch_t" x="${X0}" y="120">${esc(tx("chartTitle"))}</text>`
    + `<circle class="dot" id="ch_da" r="6" cx="${a[0]}" cy="${a[1]}"/><text class="lab" id="ch_a" x="${a[0] + 18}" y="${a[1] + 9}">${esc(tx("chartA"))}</text><circle class="dot" id="ch_db" r="6" cx="${b[0]}" cy="${b[1]}"/><text class="lab" id="ch_b" text-anchor="end" x="${b[0] - 22}" y="${b[1] + 4}">${esc(tx("chartB"))}</text>`; }
function draw(u) { const g = u < CUT; $("grid").style.display = g ? "" : "none"; $("chart").style.display = g ? "none" : "";
  if (g) { const grow = io(pr(u, 1.55, 0.62)), cells = $("cells").children, tiles = $("tiles").children;
    for (const c of cells) { const k = +c.dataset.k, col = +c.dataset.c, row = +c.dataset.r, pop = pr(u, rnd(col, row + 2) * 0.28, 0.14), under = col < 4;
      c.style.opacity = pop * (k >= 0 ? (u >= 0.75 + k * 0.09 ? 0 : 1) : under ? 1 - grow : 1); c.style.transform = `scale(${0.6 + 0.4 * out(pop)})`; c.style.filter = `brightness(${1 - 0.62 * grow})`; c.firstChild.style.opacity = k >= 0 || under ? 1 : 1 - pr(u, 1.55, 0.3); }
    [...tiles].forEach((t, i) => { const q = KEYCELL[i], a = [q[0] * (CW + GAP), q[1] * (CH + GAP), CW, CH], b = BIG(i), on = u >= 0.75 + i * 0.09; t.style.display = on ? "" : "none";
      t.style.left = `${lerp(a[0], b[0], grow)}px`; t.style.top = `${lerp(a[1], b[1], grow)}px`; t.style.width = `${lerp(a[2], b[2], grow)}px`; t.style.height = `${lerp(a[3], b[3], grow)}px`; t.style.fontSize = `${lerp(15, 30, grow)}px`; });
    $("halo").style.cssText = `left:0; top:0; width:${BW}px; height:${GH}px; opacity:${pr(u, 1.9, 0.4)}`; $("grid").style.transform = `scale(${1 + u * 0.008})`; return; }
  const v = u - CUT, flat = out(pr(v, 0.35, 2.2)) * RISE, rise = io(pr(v, 2.9, 1.9)), p = flat + (1 - RISE) * rise, n = Math.max(2, Math.round(p * 140)), zk = io(pr(v, 2.5, 0.45)), z = lerp(1, 1.53, zk), A = PTS[Math.round(RISE * 140)];   // after the push the start of the rise sits at 47% across, 74% down
  $("ch_line").setAttribute("points", PTS.slice(0, n + 1).map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ")); $("ch_band").setAttribute("width", Math.max(0, PTS[n][0] - PTS[Math.round(RISE * 140)][0]) * (rise > 0 ? 1 : 0));
  $("chart").style.transform = `translate(${((902 - A[0] * 1.53) * zk).toFixed(1)}px, ${((800 - A[1] * 1.53) * zk).toFixed(1)}px) scale(${z.toFixed(4)})`;
  const la = pr(v, 2.95, 0.12); $("ch_a").style.opacity = la; $("ch_da").style.opacity = la; const lb = pr(v, 4.95, 0.12); $("ch_b").style.opacity = lb; $("ch_db").style.opacity = lb; $("ch_t").style.opacity = 1 - pr(v, 2.5, 0.2); }
window.DOC = { render: (f) => frame(f, "chart", fill, draw) };
