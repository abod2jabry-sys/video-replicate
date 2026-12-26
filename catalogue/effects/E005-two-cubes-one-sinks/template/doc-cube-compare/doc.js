const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const W = 210, H = 105, D = 430, X = [560, 1360], TOP = 500, CUT = 8.1;   // timed to the reference: icons 0.6, red sinks 1.8, blue 5.5, cut 8.1, lift 10.5, nine 13.2
const cube = (i, col) => `<g id="cb${i}"><defs><linearGradient id="gl${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0.62"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient><linearGradient id="gr${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0.36"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
  <path d="M${-W} 0 L0 ${H} L0 ${H + D} L${-W} ${D} Z" fill="url(#gl${i})"/><path d="M${W} 0 L0 ${H} L0 ${H + D} L${W} ${D} Z" fill="url(#gr${i})"/><path d="M0 ${-H} L${W} 0 L0 ${H} L${-W} 0 Z" fill="${col}"/><text class="cs" y="${H + 110}"></text><g class="tiles"></g></g>`;
const tile = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -26 L52 0 L0 26 L-52 0 Z" fill="white"/><path d="M-52 0 L0 26 L0 38 L-52 12 Z" fill="#c9c9d2"/><path d="M52 0 L0 26 L0 38 L52 12 Z" fill="#9c9ca8"/></g>`;
function fill() { $("csvg").innerHTML = `<text class="cl" x="${X[0]}" y="76">${esc(tx("cubeLeft"))}</text><text class="cl" x="${X[1]}" y="76">${esc(tx("cubeRight"))}</text>` + cube(0, KV.glow) + cube(1, KV.edge);
  [["ciL", "cubeIconsL"], ["ciR", "cubeIconsR"]].forEach(([id, key]) => { $(id).innerHTML = tx(key).split("|").map((n) => `<span>${window.KIT_ICON[n.trim()] || window.KIT_ICON.Circle || ""}</span>`).join(""); }); }
function draw(u) { const two = u >= CUT, v = u - CUT, sinkR = two ? 0 : io(pr(u, 1.8, 1.1)), sinkL = two ? 0 : io(pr(u, 5.5, 1.1)) * 0.42, drop = [sinkL * 150, sinkR * 150], sign = tx("cubeSign") || "$";
  [0, 1].forEach((i) => { const g = $("cb" + i), rise = out(pr(u, 0.1 + i * 0.1, 0.6)); g.setAttribute("transform", `translate(${X[i]} ${TOP + drop[i] + (1 - rise) * 60})`); g.style.opacity = rise;
    const lvl = two ? 0 : i === 1 ? (sinkR > 0.85 ? 1 : sinkR > 0.4 ? 2 : 3) : (sinkL > 0.41 ? 1 : sinkL > 0.15 ? 2 : 3); g.querySelector(".cs").textContent = Array(lvl).fill(sign).join(" ");
    const ic = $(i ? "ciR" : "ciL"); ic.style.left = `${X[i]}px`; ic.style.top = `${TOP - H - 50 + drop[i]}px`; ic.style.opacity = two ? 0 : pr(u, 0.6 + i * 0.1, 0.25); ic.style.display = two ? "none" : "";
    let t = ""; if (two) { const land = out(pr(v, 0.3 + i * 0.08, 0.45)), lift = i === 1 ? io(pr(v, 2.4, 0.9)) : 0, many = i === 1 && v > 5.1;
      if (many) { const p = out(pr(v, 5.1, 0.4)); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) t += tile((c - r) * 62 * p, (c + r - 2) * 31 * p - 12, 1 + 0.9 * (1 - p)); }
      else t = tile(0, -12 - (1 - land) * 200 - lift * 90, 1.9); g.querySelector(".tiles").style.opacity = many ? 1 : land > 0 ? 1 : 0; }
    g.querySelector(".tiles").innerHTML = t; }); }
window.DOC = { render: (f) => frame(f, "cubes", fill, draw) };
