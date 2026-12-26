const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const CUT = 2.6, CX = 960, CY = 540, R = 270; let N = [];
const list = (id) => tx(id).split("|").map((x) => x.trim()).filter(Boolean);
function fill() { $("nbig").firstChild.textContent = tx("nodeName"); $("nbig").lastChild.textContent = tx("nodeValue"); const ring = list("nodeRing"), small = list("nodeSmall"), big = list("nodeBig"); N = [];
  const RA = [-128, -62, -18, 28, 66, 100, 140, -160], rr = [92, 124, 104, 62, 86, 76, 70, 64]; ring.slice(0, 8).forEach((t, i) => { const a = RA[i] * Math.PI / 180; N.push({ t, x: CX + Math.cos(a) * (R + rr[i] * 0.45), y: CY + Math.sin(a) * (R + rr[i] * 0.45), r: rr[i], at: 2.95 + i * 0.2, k: "ring" }); });
  const SA = [178, 162, 146, 126, 12]; small.slice(0, 5).forEach((t, i) => { const a = SA[i] * Math.PI / 180; N.push({ t, x: CX + Math.cos(a) * (R + 10), y: CY + Math.sin(a) * (R + 10), r: 26, at: 3.5 + i * 0.16, k: i < 4 ? "small" : "smallr" }); });
  const BP = [[90, 10, 260], [1500, 90, 340], [1430, 970, 210]]; big.slice(0, 3).forEach((t, i) => N.push({ t, x: BP[i][0], y: BP[i][1], r: BP[i][2], at: 4.6 + i * 0.12, k: "big", from: i === 0 ? [-500, -400] : i === 1 ? [500, -400] : [400, 500] }));
  $("nsvg").innerHTML = `<g id="nw">` + N.filter((n) => n.k === "big").map((n) => `<g class="n"><circle class="nb" cx="${n.x}" cy="${n.y}" r="${n.r}"/><text class="ng" x="${n.x + (n.x < CX ? 20 : 60)}" y="${n.y + (n.y < CY ? 70 : -40)}" text-anchor="middle">${esc(n.t)}</text></g>`).join("")
    + `<circle id="nrv" class="nr" cx="1990" cy="${CY - 90}" r="270"/><text id="nrt" class="ng" x="1880" y="${CY - 20}" text-anchor="middle">${esc(tx("nodeRival"))}</text><circle cx="${CX}" cy="${CY}" r="${R}" fill="white"/>`
    + N.filter((n) => n.k !== "big").map((n) => `<path class="nl" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M${CX} ${CY} Q${(CX + n.x) / 2 + (n.y - CY) * 0.18} ${(CY + n.y) / 2 - (n.x - CX) * 0.18} ${n.x} ${n.y}"/>`).join("")
    + N.filter((n) => n.k !== "big").map((n) => `<g class="n"><circle class="nb" cx="${n.x}" cy="${n.y}" r="${n.r}"/>${n.k === "ring" ? `<text class="nt" x="${n.x}" y="${n.y + 5}">${esc(n.t)}</text>` : `<text class="nx" x="${n.k === "small" ? n.x - 34 : n.x + 34}" y="${n.y + 4}" ${n.k === "smallr" ? 'text-anchor="start"' : ""}>${esc(n.t)}</text>`}</g>`).join("")
    + `<text class="nc" x="${CX}" y="${CY - 2}">${esc(tx("nodeName"))}</text><text class="nc" x="${CX}" y="${CY + 42}" style="font-size:32px">${esc(tx("nodeValue"))}</text></g>`; }
function draw(u) { const first = u < CUT; $("nbig").style.display = first ? "" : "none"; $("nsvg").style.display = first ? "none" : ""; if (first) { $("nbig").style.transform = `scale(${1.12 - u * 0.045})`; $("nbig").style.filter = `blur(${((1 - pr(u, 0, 1.6)) * 7).toFixed(1)}px)`; return; }
  $("nsvg").style.transform = `scale(${lerp(1.28, 1, out(pr(u, CUT, 2.4))) * (1 - pr(u, 4.8, 3.2) * 0.04)}) translateX(${-io(pr(u, 6.5, 0.9)) * 90}px)`;
  const big = N.filter((n) => n.k === "big"), rest = N.filter((n) => n.k !== "big"), gs = $("nsvg").querySelectorAll("g.n"), ls = $("nsvg").querySelectorAll(".nl");
  big.forEach((n, i) => { const p = out(pr(u, n.at, 0.7)); gs[i].style.transform = `translate(${(1 - p) * n.from[0]}px, ${(1 - p) * n.from[1]}px)`; gs[i].style.opacity = p > 0 ? 1 : 0; });
  rest.forEach((n, i) => { const p = pr(u, n.at, 0.3), e = p <= 0 ? 0 : 1 + 0.25 * Math.sin(p * Math.PI) * (1 - p); const g = gs[big.length + i]; g.style.transformOrigin = `${n.x}px ${n.y}px`; g.style.transform = `scale(${e * out(p) + (p >= 1 ? 0 : 0)})`; g.style.opacity = p > 0 ? 1 : 0; ls[i].setAttribute("stroke-dashoffset", (1 - io(pr(u, 5.3 + i * 0.05, 0.6))).toFixed(3)); });
  const rv = out(pr(u, 6.6, 0.8)); $("nrv").style.transform = `translateX(${(1 - rv) * 500}px)`; $("nrt").style.transform = `translateX(${(1 - rv) * 500}px)`; $("nrt").style.opacity = pr(u, 6.9, 0.3); }
window.DOC = { render: (f) => frame(f, "nodes", fill, draw) };
