'use strict';
/* ---------- arabalar ---------- */
const CARS = [
  { id: 'bozkir', ad: 'Bozkır 86', not: 'Eski toprak. Arkadan itişli, yan gitmeyi sever.', fiyat: 0, pow: 165, grip: 1.0, slide: 1.25, st: [55, 58, 90], L: 4.24, W: 1.66, H: 1.36, belt: .86, hood: .84, deck: .88, R: .31, wb: 2.46, zo: 0, ws: [.92, .34], rw: [-1.42, -.9], hatch: 0, flare: .06, wing: 0, liv: 0, round: .8, renk: 0 },
  { id: 'yildirim', ad: 'Yıldırım GT', not: 'Hafif ve çevik. Dar virajların arabası.', fiyat: 6500, pow: 205, grip: 1.09, slide: 1, st: [72, 78, 68], L: 3.95, W: 1.72, H: 1.4, belt: .9, hood: .86, deck: .93, R: .32, wb: 2.5, zo: .02, ws: [1.12, .32], rw: [-1.86, -1.38], hatch: 1, flare: .085, wing: 1, liv: 1, round: .8, renk: 2 },
  { id: 'poyraz', ad: 'Poyraz R1', not: 'Dört çeker canavar. En hızlısı bu.', fiyat: 18000, pow: 255, grip: 1.17, slide: .9, st: [95, 92, 55], L: 4.12, W: 1.84, H: 1.36, belt: .88, hood: .83, deck: .92, R: .335, wb: 2.56, zo: .02, ws: [1.18, .3], rw: [-1.9, -1.35], hatch: 1, flare: .125, wing: 2, liv: 2, round: 1, renk: 1 },
  { id: 'minik', ad: 'Minik 44', not: 'Küçücük ama inatçı. Her delikten geçer.', fiyat: 3500, pow: 150, grip: 1.06, slide: 1.1, st: [50, 72, 74], L: 3.3, W: 1.5, H: 1.38, belt: .86, hood: .8, deck: .84, R: .28, wb: 2.06, zo: 0, ws: [.84, .34], rw: [-1.42, -.86], hatch: 1, flare: .055, wing: 0, liv: 3, round: 1.25, renk: 4 },
  { id: 'karaca', ad: 'Karaca 4x4', not: 'Yüksek pikap. Arazide kimse tutamaz.', fiyat: 11000, pow: 225, grip: 1.13, slide: 1.05, st: [74, 84, 70], L: 4.85, W: 1.9, H: 1.74, belt: 1.1, hood: 1.04, deck: 1.02, R: .41, wb: 3.02, zo: .04, ws: [1.02, .5], rw: [-.66, -.46], hatch: 0, flare: .11, wing: 0, liv: 1, round: .7, renk: 3, kasa: 1, arazi: 1 },
  { id: 'simsek', ad: 'Şimşek V8', not: 'Alçak, geniş, gürültülü. Usta işi.', fiyat: 26000, pow: 295, grip: 1.13, slide: 1.25, st: [100, 86, 88], L: 4.55, W: 1.88, H: 1.25, belt: .84, hood: .83, deck: .87, R: .34, wb: 2.72, zo: .04, ws: [.84, .14], rw: [-1.72, -.72], hatch: 0, flare: .11, wing: 1, liv: 0, round: 1, renk: 5 }
];
const RCARS = [['poyraz', 'yildirim', 'bozkir'], ['poyraz', 'karaca', 'bozkir'], ['karaca', 'yildirim', 'minik'], ['simsek', 'poyraz', 'yildirim'], ['karaca', 'poyraz', 'minik'], ['simsek', 'yildirim', 'bozkir'], ['poyraz', 'simsek', 'minik']];
const PAINTS = [['Ateş', '#d6200f', '#f5f2ea'], ['Gece mavisi', '#0c2f86', '#ffd21f'], ['Beyaz', '#eeeae0', '#e23a12'], ['Çam', '#0d5a3a', '#f2ead4'], ['Turuncu', '#f06a0a', '#14202a'], ['Kömür', '#1c2226', '#ff4a1c']];
function decalTex(plate) {
  const c = document.createElement('canvas'), Q = plate ? 2 : 1; c.width = c.height = 512 * Q; const g = c.getContext('2d'); g.scale(Q, Q);
  const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
  rr(4, 4, 248, 248, 34, '#fdfbf4'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#101416'; g.font = 'italic 900 190px Arial Black, Arial, sans-serif'; g.fillText('34', 122, 140);
  rr(4, 4, 248, 40, 20, '#e23a12'); g.fillStyle = '#fff'; g.font = '900 27px Arial, sans-serif'; g.fillText('TOZ RALLİ', 128, 26);
  g.fillStyle = '#ffffff'; g.font = 'italic 900 62px Arial Black, Arial, sans-serif'; g.fillText('ANKA', 384, 50); g.font = '900 46px Arial, sans-serif'; g.fillText('KAYA LASTİK', 400, 130, 220); g.fillText('DEMİR YAĞ', 400, 205, 200);
  rr(4, 262, 248, 60, 6, '#fdfbf4'); rr(4, 262, 26, 60, 6, '#0a3aa8'); g.fillStyle = '#111'; g.font = '900 46px Arial, sans-serif'; g.fillText('34 TOZ 01', 142, 294, 210);
  rr(260, 262, 248, 60, 6, '#101416'); g.fillStyle = '#fff'; g.font = 'italic 900 40px Arial, sans-serif'; g.fillText('TOZ RALLİ', 384, 294);
  drawPlate(g, 0, 326, 256, 128, plate || { t: '34 TOZ ' + (10 + 7), s: 0, f: 0, b: 0, c: 0, r: 1, l: 1 });
  return texFrom(c, { clamp: 1 });
}
const UVN = [0, 0, .5, .5], UVA = [.52, .02, .98, .18], UVL = [.55, .2, .99, .32], UVY = [.58, .35, .98, .46], UVP = [.002, .6385, .498, .8850], UVB = [.51, .51, 1, .63];
function buildCar(C) {
  const m = new Mesh(), hl = C.L / 2, hw = C.W / 2, zf = C.wb / 2 + C.zo, zr = -C.wb / 2 + C.zo, Ra = C.R + .065, mt = k => [0, 0, k];
  const top = z => { const f = smooth(C.ws[0] + .1, hl, z); let y = z > C.ws[0] - .15 ? lerp(C.belt, C.hood, smooth(C.ws[0] - .15, C.ws[0] + .25, z)) - f * (C.round > .6 ? .15 : .06) : C.belt; if (z < C.rw[0] + .2) y = lerp(C.belt, C.deck, smooth(C.rw[0] + .2, C.rw[0], z)); const ef = (z - (hl - .1)) / .1, er = (-hl + .08 - z) / .08; if (ef > 0) y -= .1 * ef * ef * C.round; if (er > 0) y -= .05 * er * er; return y; };
  const wid = z => { const t = Math.abs(z) / hl; return hw * (1 - .1 * C.round * Math.pow(t, 5) - .05 * Math.pow(t, 14)); };
  const arch = z => { let y = .22 + .04 * smooth(hl - .5, hl, Math.abs(z)); for (const w of [zf, zr]) { const d = Math.abs(z - w); if (d < Ra) y = Math.max(y, C.R - .01 + Math.sqrt(Ra * Ra - d * d)); } return y; };
  const flare = z => { let f = 0; for (const w of [zf, zr]) f = Math.max(f, smooth(Ra + .3, Ra * .7, Math.abs(z - w))); return f * C.flare; };
  const zs = []; const N = 84; for (let i = 0; i <= N; i++) zs.push(-hl + C.L * i / N); for (const w of [zf, zr]) for (const e of [-1, 1]) zs.push(w + e * Ra, w + e * (Ra - .012), w + e * (Ra - .05)); zs.sort((a, b) => a - b);
  const sec = [[.925, 0, 1], [.965, .06, 1], [.988, .15, 1], [1, .3, 1], [1.004, .45, .85], [1, .58, .6], [.99, .69, .35], [.972, .785, .15], [.945, .862, .05], [.908, .922, 0], [.86, .964, 0], [.8, .99, 0], [.7, 1.006, 0], [.5, 1.02, 0], [.25, 1.03, 0], [0, 1.033, 0]], ns = sec.length;
  const pt = (z, j) => { const a = arch(z), t = top(z), s = sec[j]; return [wid(z) * s[0] + flare(z) * s[2], a + (t - a) * s[1], z]; };
  m.grid(zs.length - 1, 2 * (ns - 1), (u, v, i, j) => { const k = j < ns ? j : 2 * (ns - 1) - j, p = pt(zs[i], k); if (j >= ns) p[0] *= -1; return p; }, mt(0), true);
  // uç kapaklar
  for (const e of [-1, 1]) { const z = e * hl, b = m.v.length / 9, n = [0, 0, e]; m.vert([0, .5, z], n, mt(0)); for (let j = 0; j < 2 * ns - 1; j++) { const k = j < ns ? j : 2 * (ns - 1) - j, p = pt(z, k); if (j >= ns) p[0] *= -1; m.vert(p, n, mt(0)); } for (let j = 0; j < 2 * ns - 2; j++) e > 0 ? m.tri(b, b + j + 1, b + j + 2) : m.tri(b, b + j + 2, b + j + 1); m.tri(b, e > 0 ? b + 2 * ns - 1 : b + 1, e > 0 ? b + 1 : b + 2 * ns - 1); }
  m.box([0, .34, C.zo], [C.W * .7, .28, C.L * .93], mt(1)); m.box([0, .54, zf], [C.W * .68, .26, .84], mt(1)); m.box([0, .56, zr], [C.W * .7, .28, .84], mt(1));
  // kabin
  const zA = C.rw[0], zB = C.ws[0], zA2 = C.rw[1], zB2 = C.ws[1], wb = hw * .87, wr = hw * .72;
  const roof = z => { let t = 1; if (z > zB2) t = 1 - Math.pow((z - zB2) / (zB - zB2), 1.12); else if (z < zA2) t = 1 - Math.pow((zA2 - z) / (zA2 - zA), 1.25); const c = 1 - .02 * Math.pow((z - (zA2 + zB2) / 2) / 1, 2); return C.belt - .02 + (C.H * c - C.belt + .02) * clamp(t, 0, 1); };
  const wAt = y => { const t = clamp((y - C.belt) / (C.H - C.belt), 0, 1); return lerp(wb, wr, t) + .022 * Math.sin(t * 3.14159); };
  const gs = []; for (let i = 0; i <= 44; i++) gs.push(zA + (zB - zA) * i / 44); gs.push(zA2, zB2); gs.sort((a, b) => a - b);
  const gsec = (z, j) => { const y = roof(z), b = C.belt - .07, q = [0, .3, .58, .76, .87, .94][j]; if (j < 6) { const Y = b + (y - b) * q; return [wAt(Y) - (j === 5 ? .006 : 0), Y, z]; } const w = wAt(y); return [w * [.93, .85, .7, .4, 0][j - 6], y + [-.02, -.004, .008, .022, .03][j - 6], z]; };
  m.grid(gs.length - 1, 20, (u, v, i, j) => { const k = j < 11 ? j : 20 - j, p = gsec(gs[i], k); if (j > 10) p[0] *= -1; return p; }, mt(0), true);
  // camlar
  const slab = (z0, z1, u0, off) => m.grid(8, 8, (a, b) => { const z = lerp(z0, z1, a), u = lerp(u0, -u0, b), y = roof(z); return [wAt(y) * u, y + .03 * (1 - u * u) + off + .004, z]; }, mt(2), true);
  slab(zB2 + .03, zB - .05, .84, .014); slab(zA + .05, zA2 - .04, .8, .016);
  const bp = (zA2 + zB2) / 2 + .02; for (const s of [-1, 1]) for (const [a, b] of [[zA2 - (zA2 - zA) * .45, bp - .035], [bp + .035, zB2 + (zB - zB2) * .72]]) m.grid(10, 5, (u, v) => { const z = lerp(a, b, u), y0 = C.belt + .035, y1 = Math.max(y0 + .005, Math.min(roof(z) - .075, C.H - .085)), y = lerp(y0, y1, v); return [s * (wAt(y) + .007), y, z]; }, mt(2), s > 0);
  const dec = (uv, a, b, c, d) => m.quad(a, b, c, d, 7, [[uv[0], uv[3]], [uv[2], uv[3]], [uv[2], uv[1]], [uv[0], uv[1]]]);
  const box = (c, s, k, t) => { const n = s[0] > .3 && Math.abs(c[2]) > C.L * .3 ? Math.ceil(s[0] / .1) : 1; for (let i = 0; i < n; i++) m.box([c[0] - s[0] / 2 + s[0] * (i + .5) / n, c[1], c[2]], [s[0] / n, s[1], s[2]], mt(k), t); }, cyl = (c, r, h, k, ax, seg) => m.lathe([[.005, h / 2], [r, h / 2], [r, -h / 2], [.005, -h / 2]].reverse(), seg || 16, c, mt(k), { ax });
  // kapı çizgileri, numara ve reklamlar
  const sx = hw + .008; for (const s of [-1, 1]) {
    const f = (z, y) => { const a = arch(z), t = (y - a) / (top(z) - a); let k = 0; while (k < ns - 2 && sec[k + 1][1] < t) k++; const q = clamp((t - sec[k][1]) / (sec[k + 1][1] - sec[k][1]), 0, 1); return s * (wid(z) * lerp(sec[k][0], sec[k + 1][0], q) + flare(z) * lerp(sec[k][2], sec[k + 1][2], q) + .006); };
    for (const z of [bp - .02, zB - .12, zA2 + .1]) if (Math.abs(z - zr) > Ra && Math.abs(z - zf) > Ra) box([f(z, .55), .57, z], [.004, .5, .012], 1);
    const pn = (uv, zc, w, y0, y1) => { const a = zc + s * w / 2 * 1, b = zc - s * w / 2; for (let q = 0; q < 5; q++) { const l = lerp(y0, y1, q / 5), h = lerp(y0, y1, (q + 1) / 5), e = s * .006; dec([uv[0], lerp(uv[3], uv[1], (q + 1) / 5), uv[2], lerp(uv[3], uv[1], q / 5)], [f(a, l) + e, l, a], [f(b, l) + e, l, b], [f(b, h) + e, h, b], [f(a, h) + e, h, a]); } };
    pn(UVN, bp + .28, .44, .37, .81); pn(UVA, bp - .32, .44, .5, .63); pn(UVL, bp - .34, .4, .36, .45);
    box([s * (hw * .97 + .02), C.belt + .06, zB - .22], [.15, .11, .09], 0, .8); box([s * (hw - .06), .27, 0], [.1, .08, C.wb - 2 * Ra], 1);
    box([f(bp - .12, .74) + s * .01, .75, bp - .13], [.02, .025, .13], 1); for (const w of [zf, zr]) box([s * (hw - .1), .26, w - Ra - .01], [.2, .3, .015], 8);
  }
  // ön
  const F = hl; box([0, .32, F - .03], [C.W * .84, .16, .14], 1); box([0, .47, F + .005], [C.W * .5, .1, .03], 1); { const z = F + (C.id === 'bozkir' ? .092 : .06), y = C.id === 'bozkir' ? .4 : .37; dec(UVP, [-.235, y - .1175, z], [.235, y - .1175, z], [.235, y + .1175, z], [-.235, y + .1175, z]); }
  if (C.id === 'bozkir') { box([0, .64, F + .004], [C.W * .84, .17, .03], 1); for (const s of [-1, 1]) { cyl([s * hw * .72, .64, F + .02], .078, .04, 4, 'z'); cyl([s * hw * .48, .64, F + .02], .07, .04, 4, 'z'); } for (let k = -3; k <= 3; k++) box([k * .055, .64, F + .02], [.012, .13, .01], 3); box([0, .49, F + .03], [C.W * .95, .09, .1], 3); }
  else { const y = top(F - .05) - .1; for (const s of [-1, 1]) { m.quad([s * hw * .42 + (s < 0 ? -.0 : 0), y - .07, F + .012], [s * hw * .42, y - .07, F + .012], [s * hw * .42, y, F + .012], [s * hw * .42, y, F + .012], mt(4)); box([s * hw * .64, y - .03, F - .02], [hw * .46, .1, .07], 4); } box([0, y - .06, F], [hw * .7, .09, .03], 1); box([0, .23, F - .02], [C.W * .92, .035, .2], C.wing > 1 ? 1 : 1); }
  if (C.lamp !== 0) for (let k = 0; k < 4; k++) { const x = (k - 1.5) * .25, y = top(F - .1) + .06; cyl([x, y, F + .01], .098, .08, 1, 'z'); cyl([x, y, F + .055], .086, .012, 4, 'z'); }
  // kaput: kanal ve sigorta
  const hy = z => top(z) + .03; for (const s of [-1, 1]) box([s * .3, hy(zB + .35), zB + .35], [.24, .025, .2], 1);
  { const a = zB + .12, b = hl - .28, y = z => top(z) + .032; if (C.liv !== 0) dec(UVB, [.26, y(b), b], [-.26, y(b), b], [-.26, y(b - .16), b - .16], [.26, y(b - .16), b - .16]); }
  // pikap kasası
  if (C.kasa) { const z0 = -hl + .14, z1 = C.rw[0] - .04, zc = (z0 + z1) / 2, l = z1 - z0, y = C.deck; m.box([0, y + .045, zc], [C.W * .8, .03, l], mt(1)); for (const s of [-1, 1]) m.box([s * C.W * .41, y + .1, zc], [.07, .14, l], mt(0)); m.box([0, y + .1, z0], [C.W * .84, .14, .07], mt(0)); for (const s of [-1, 1]) { m.box([s * .42, y + .34, z1 - .1], [.05, .6, .05], mt(1)); } m.box([0, y + .64, z1 - .1], [.9, .05, .05], mt(1)); m.lathe([[.2, -.1], [.33, -.1], [.36, 0], [.33, .1], [.2, .1]].reverse(), 20, [0, y + .2, zc - .1], mt(6)); }
  // tavan
  box([0, C.H + .055, zB2 - .16], [.3, .08, .3], 0, .8); box([0, C.H + .055, zB2 - .005], [.24, .05, .012], 1); cyl([.32, C.H + .2, zA2 + .2], .006, .4, 1, 'y', 5);
  // arka
  const B = -hl, ty = C.id === 'bozkir' ? .66 : C.belt - .18; for (const s of [-1, 1]) { box([s * hw * .72, ty, B - .003], [hw * .36, C.hatch ? .17 : .12, .03], 5); box([s * hw * .47, ty, B - .003], [hw * .1, .1, .03], 4 === 4 ? 3 : 3); }
  dec(UVP, [.25, .435, B - .05], [-.25, .435, B - .05], [-.25, .685, B - .034], [.25, .685, B - .034]); box([0, .36, B + .01], [C.W * .86, .16, .1], C.id === 'bozkir' ? 3 : 1); { const exh = C.exh === undefined ? C.wing : C.exh, ex = C.W * .25, tip = (x, y, r, l) => { m.lathe([[r * .8, -.02], [r * .82, -l], [r, -l], [r * 1.02, -l * .5], [r * .94, .0]].map(e => [e[0], e[1]]), 18, [x, y, B], mt(3), { ax: 'z' }); m.lathe([[.002, -l + .035], [r * .84, -l + .035]], 14, [x, y, B], mt(1), { ax: 'z' }); }; tip(ex, .28, exh ? .062 : .05, .15); if (exh > 1) tip(ex - .15, .28, .062, .15); else if (!exh) tip(ex - .125, .28, .05, .15); m.lathe([[.01, -.42], [.105, -.4], [.105, .0], [.01, .02]].reverse(), 14, [ex - .06, .27, B + .5], mt(3), { ax: 'z' }); m.lathe([[.035, -.9], [.035, .1]].reverse(), 10, [ex - .06, .24, B + 1.4], mt(3), { ax: 'z' }); }
  // difüzör, çeki halkası, tampon köşeleri
  for (let k = -2; k <= 2; k++) box([k * .13 - .14, .26, B + .07], [.014, .13, .22], 1); for (const e of [-1, 1]) m.lathe([[.028, -.008], [.045, -.008], [.045, .008], [.028, .008], [.028, -.008]], 14, [-hw * .55, .33, e * (hl + .035)], mt(8), { ax: 'x' });
  for (const s of [-1, 1]) { box([s * (hw * .9), .235, 0], [.09, .05, C.wb - 2 * Ra - .05], 1); for (const w of [zf, zr]) { const n = 14; for (let i = 0; i < n; i++) { const a0 = .12 + i / n * 2.9, a1 = .12 + (i + 1) / n * 2.9, q = (a, r, x) => [s * x, C.R - .01 + Math.sin(a) * r, w + Math.cos(a) * r], X = wid(w) + C.flare + .004, qd = [q(a0, Ra - .012, X + .012), q(a1, Ra - .012, X + .012), q(a1, Ra + .035, X - .002), q(a0, Ra + .035, X - .002)]; s > 0 ? m.quad(qd[3], qd[2], qd[1], qd[0], mt(1)) : m.quad(qd[0], qd[1], qd[2], qd[3], mt(1)); } } }
  if (C.wing) { const big = C.wing > 1, y = big ? C.H + .06 : C.H - .02, z = big ? zA + .1 : zA2 - .16; m.grid(6, 1, (u, v) => { const a = u * 6.283, q = [Math.cos(a) * (big ? .17 : .14), Math.sin(a) * .016]; return [(v * 2 - 1) * hw * (big ? .92 : .72), y + q[1] - q[0] * .12, z + q[0]]; }, mt(big ? 1 : 0), false); for (const s of [-1, 1]) if (big) { box([s * hw * .92, y - .04, z], [.02, .24, .4], 0); box([s * hw * .45, y - .16, z + .06], [.03, .32, .1], 1); } }
  const bow = C.id === 'bozkir' ? .13 : .2, warp = p => { const u = clamp(Math.abs(p[0]) / hw, 0, 1.1), e = smooth(hl - .95, hl, Math.abs(p[2])), f = p[2] > 0 ? 1 : .75; let y = p[1]; const h = smooth(.5, .8, y) * smooth(C.ws[0] - .1, C.ws[0] + .3, p[2]); y -= .05 * u * u * u * h; if (p[2] < C.rw[0]) y -= .03 * u * u * smooth(.6, .8, y) * smooth(C.rw[0], -hl, p[2]); const lo = smooth(.42, .2, p[1]) * e * .07; return [p[0] * (1 - .05 * e * u), y, p[2] - Math.sign(p[2]) * (e * bow * f * u * u + lo)]; };
  { const v = m.v; for (let i = 0; i < v.length; i += 9) { const p = [v[i], v[i + 1], v[i + 2]], n = V.norm([v[i + 3], v[i + 4], v[i + 5]]), a = V.norm(V.cross(Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0], n)), b = V.cross(n, a), q = warp(p), h = .004, n2 = V.norm(V.cross(V.sub(warp(V.add(p, V.mul(a, h))), q), V.sub(warp(V.add(p, V.mul(b, h))), q))); v[i] = q[0]; v[i + 1] = q[1]; v[i + 2] = q[2]; if (n2[0] === n2[0]) { v[i + 3] = n2[0]; v[i + 4] = n2[1]; v[i + 5] = n2[2]; } } }
  const body = m.done();
  // teker
  const w = new Mesh(), r = C.R, tw = .21, tp = [[r * .62, tw / 2 * .8], [r * .7, tw / 2], [r * .93, tw / 2], [r, tw * .4], [r, 0], [r, -tw * .4], [r * .93, -tw / 2], [r * .7, -tw / 2], [r * .62, -tw / 2 * .8]];
  w.lathe(tp.slice().reverse(), 28, [0, 0, 0], mt(6), { ax: 'x' }); for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283; for (const s of [-1, 1]) { const x = s * tw * .24, y = Math.cos(a + s * .06) * r, z = Math.sin(a + s * .06) * r; w.box([x, y, z], [tw * .42, .022, .03], mt(6)); } }
  w.lathe([[.02, .0], [r * .6, -.02], [r * .64, -tw * .4]].reverse(), 20, [0, 0, 0], mt(1), { ax: 'x' }); w.lathe([[r * .56, tw * .3], [r * .6, tw * .42], [r * .66, tw * .42]].reverse(), 28, [0, 0, 0], mt(3), { ax: 'x' });
  const rs = C.rimS | 0, nS = rs === 1 ? 5 : rs === 2 ? 18 : rs === 3 ? 0 : C.id === 'bozkir' ? 8 : 10; if (rs === 3) w.lathe([[.02, tw * .42], [r * .3, tw * .44], [r * .52, tw * .36], [r * .6, tw * .4]].reverse(), 28, [0, 0, 0], mt(3), { ax: 'x' });
  for (let k = 0; k < nS; k++) { const a = k / nS * 6.283, c = Math.cos(a), s = Math.sin(a), q = (rr, o, x) => [x, c * rr - s * o, s * rr + c * o], o = rs === 1 ? .05 : rs === 2 ? .009 : C.id === 'bozkir' ? .036 : .022; w.quad(q(.04, -o, tw * .32), q(r * .6, -o * .8, tw * .38), q(r * .6, o * .8, tw * .38), q(.04, o, tw * .32), mt(3)); }
  w.lathe([[.05, tw * .25], [.05, tw * .36], [.01, tw * .4]], 12, [0, 0, 0], mt(1), { ax: 'x' }); w.lathe([[.01, .012], [r * .48, .012]].reverse(), 20, [.01, 0, 0], mt(3), { ax: 'x' });
  const wheel = w.done(); return { body, wheel, C, zf, zr, tx: hw - tw * .42 + C.flare * .6 };
}
const CARM = {}; const carMesh = C => { const k = C.key || C.id; return CARM[k] || (CARM[k] = buildCar(C)); };

/* ---------- fizik ---------- */
function newCar(W, C, i) { const T = W.T; return { C, x: T.x[i], z: T.z[i], y: T.y[i] + .08, yaw: Math.atan2(T.tx[i], T.tz[i]), vx: 0, vz: 0, vy: 0, w: 0, st: 0, i, u: 0, s: i * DS, air: 0, spin: 0, pitch: 0, roll: 0, bp: 0, br: 0, bpv: 0, brv: 0, sp: 0, lat: 0, rpm: .2, gear: 1, dirt: .12, off: 0, hit: 0, land: 0, brk: 0, slip: 0, prevH: null }; }
const GEARS = [0, 11, 18, 26, 35, 44, 56];
function stepCar(c, inp, dt, W) {
  const C = c.C, T = W.T, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = -fz, rz = fx; let vF = c.vx * fx + c.vz * fz, vR = c.vx * rx + c.vz * rz;
  const g0 = W.ground(c.x, c.z, c.i, 14); c.i = g0.i; c.u = g0.u; c.s = g0.s; const off = Math.abs(g0.u) > 5.6; c.off = off ? 1 : 0; c.hit = 0; c.land = 0;
  const G = W.st.grip * C.grip * 9.6 * (off ? .8 : 1); const pl = !c.ai; c.st += clamp(inp.st - c.st, -dt * (pl ? 12 : 5.5), dt * (pl ? 12 : 5.5)); const v = Math.abs(vF), grounded = c.air < .06;
  if (grounded) {
    const de = c.st * (pl ? .8 / (1 + v / 40) : .56 / (1 + v / 24)), lim = G * (inp.hb ? 2.1 : (pl ? 1.85 : 1.32) + .5 * Math.abs(c.st) * Math.abs(c.st) * inp.th * C.slide) / Math.max(v, 4); let tw = clamp(vF * Math.tan(de) / 2.4, -lim, lim);
    const beta = Math.atan2(vR, Math.max(v, 3)); tw += beta * (inp.hb ? .45 : 1 + v * .035) * (Math.abs(beta) > .55 ? 2 : 1) / C.slide; c.w += (tw - c.w) * Math.min(1, dt * (pl ? 13 : inp.hb ? 7 : 6));
    let a = 0; c.brk = 0; if (inp.br > 0) { if (vF > 1.2) { a -= G * .95 * (C.brakeK || 1) * inp.br; c.brk = 1; } else a -= 5 * inp.br * (vF > -9 ? 1 : 0); }
    if (inp.th > 0) a += vF < -1 ? G * .9 : Math.min(C.pow / Math.max(v, 7), G * .82) * inp.th; if (inp.hb) { a -= Math.sign(vF) * G * .38; c.brk = 1; }
    a -= Math.sign(vF) * (.35 + .0021 * v * v + (off ? (1.6 + v * .055) * (C.arazi ? .45 : 1) : 0)); const sl = Math.sin(c.gp || 0) * 9.8; a -= sl * .8; let nv = vF + a * dt; if (inp.th === 0 && inp.br === 0 && Math.abs(nv) < .15) nv = 0; vF = nv;
    const GL = G * (pl ? 1.28 : 1) * (inp.hb ? .5 : 1) * (1 - .22 * inp.th * (C.slide - .1)); vR += clamp(-vR * 9 * dt, -GL * dt, GL * dt); vF -= Math.abs(vR) * .22 * dt * Math.sign(vF);
    c.bpT = -a * .0062; c.brT = c.w * vF * .0052;
  } else { c.w *= 1 - dt * .4; c.bpT = 0; c.brT = 0; }
  c.vx = fx * vF + rx * vR; c.vz = fz * vF + rz * vR; c.yaw -= c.w * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.sp = vF; c.lat = vR; c.slip = Math.abs(vR);
  // pist bariyeri
  c.wall = 0; if (W.st.pist) { const pw = proj(T, c.x, c.z, c.i, 6), lim = 6.35; if (Math.abs(pw.u) > lim) { const s = Math.sign(pw.u), nx = -T.tz[pw.i] * -s, nz = T.tx[pw.i] * -s, ov = Math.abs(pw.u) - lim, vn = c.vx * nx + c.vz * nz; c.x += nx * ov; c.z += nz * ov; if (vn < 0) { c.wall = -vn; c.vx -= nx * vn * 1.25; c.vz -= nz * vn * 1.25; const f = 1 - Math.min(.12, -vn * .012); c.vx *= f; c.vz *= f; const al2 = angDiff(Math.atan2(T.tx[pw.i], T.tz[pw.i]) - c.yaw); if (Math.abs(al2) < 1.2) c.yaw += al2 * .12; } } }
  // engeller
  const kx = c.x >> 4, kz = c.z >> 4; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = W.obs.get((kx + a) + ',' + (kz + b)); if (l) for (const o of l) { if (o[4]) continue; const dx = c.x - o[0], dz = c.z - o[1], rr = o[2] + 1.05, d2 = dx * dx + dz * dz; if (d2 < rr * rr) { const d = Math.sqrt(d2) || .01, nx = dx / d, nz = dz / d, vn = c.vx * nx + c.vz * nz; if (o[3]) { if (!c.ai) o[4] = 1; c.vx *= .96; c.vz *= .96; c.hit = Math.max(c.hit, .25); c.hx = o[0]; c.hz = o[1]; continue; } c.x = o[0] + nx * rr; c.z = o[1] + nz * rr; if (vn < 0) { c.vx -= nx * vn * 1.35; c.vz -= nz * vn * 1.35; c.hit = Math.max(c.hit, Math.min(1, -vn / 12)); c.w += (nx * fz - nz * fx) * vn * .06; } } } }
  // yükseklik + zıplama
  const g = W.ground(c.x, c.z, c.i, 4), h = g.h; if (c.prevH === null) c.prevH = h; const pv = c.vy - 9.8 * 1.25 * dt;
  if (c.y + pv * dt > h + .015 && (c.air > 0 || pv > -4)) { c.vy = pv; c.y += pv * dt; c.air += dt; } else { const gv = (h - c.y) / dt; if (c.air > .18) { c.land = Math.min(1, (gv - c.vy) / 10); c.bpv -= .5 * c.land; } c.vy = clamp(lerp(c.vy, (h - c.prevH) / dt, .35), -14, 9); c.y = h; c.air = 0; } c.prevH = h;
  const q = (a, b) => W.ground(c.x + fx * a + rx * b, c.z + fz * a + rz * b, c.i, 3).h; const gp = Math.atan2(q(1.25, 0) - q(-1.25, 0), 2.5), gr = Math.atan2(q(0, -.75) - q(0, .75), 1.5); c.gp = gp; const k = grounded ? Math.min(1, dt * 14) : Math.min(1, dt * .8); c.pitch += (gp - c.pitch) * k; c.roll += (gr - c.roll) * k;
  c.bpv += ((c.bpT - c.bp) * 90 - c.bpv * 9) * dt; c.bp += c.bpv * dt; c.brv += ((c.brT - c.br) * 90 - c.brv * 9) * dt; c.br += c.brv * dt; c.spin += (inp.hb ? .1 : 1) * vF / C.R * dt; c.dirt = Math.min(.82, c.dirt + dt * v * (W.st.pist ? .00003 : .00022));
  let gi = c.gear; const av = Math.abs(vF) * (50 / 50); if (av > GEARS[gi] * .97 && gi < 6) gi++; else if (gi > 1 && av < GEARS[gi - 1] * .74) gi--; c.shift = gi > c.gear; c.gear = gi; const wsp = c.slip > 3 && inp.th ? .12 : 0; c.rpm += (clamp(av / GEARS[gi] + wsp, .16, 1) - c.rpm) * Math.min(1, dt * 11);
}
function autoInput(c, W, k, lane) { const T = W.T, la = Math.round((5 + Math.abs(c.sp) * .42) / DS), j = Math.min(T.n - 1, c.i + la), cut = clamp(clamp(T.k[j] * 30, -1, 1) * 1.2 + (lane || 0), -3.5, 3.5), tx = T.x[j] - T.tz[j] * cut - c.x, tz = T.z[j] + T.tx[j] * cut - c.z, va = Math.atan2(c.vx, c.vz), hd = Math.abs(c.sp) > 5 ? c.yaw + angDiff(va - c.yaw) * .35 : c.yaw, e = -angDiff(Math.atan2(tx, tz) - hd), vt = T.vm[Math.min(T.n - 1, c.i + 2)] * (k || 1); return { st: clamp(e * 3.1, -1, 1), th: c.sp < vt ? 1 : 0, br: c.sp > vt + 1.5 ? clamp((c.sp - vt) / 4, .3, 1) : 0, hb: 0 }; }

/* ---------- rakipler ---------- */
const RIVALS = [{ n: 'Kemal', car: 'poyraz', k: .955 }, { n: 'Sedef', car: 'yildirim', k: .925 }, { n: 'Murat', car: 'bozkir', k: .89 }];
function placeCar(W, C, i, u) { const c = newCar(W, C, i), T = W.T; c.x -= T.tz[i] * u; c.z += T.tx[i] * u; c.u = u; return c; }
function rivalInput(c, all, W, pl, menu) {
  const R = c.riv; let want = menu ? R.base : R.base + Math.sin(c.s * .012 + R.ph) * .8, slow = 0;
  for (const o of all) { if (o === c) continue; const d = o.s - c.s; if (d > 0 && d < 7 + c.sp * .55 && c.sp > o.sp - 1.5 && Math.abs(o.u - (c.u + R.lane) / 2) < 2.5) { if (!menu) want = o.u + (o.u > 0 ? -2.7 : 2.7); if (d < 5.5 && Math.abs(o.u - c.u) < 1.8) slow = 1; } }
  R.lane += (clamp(want, -3.1, 3.1) - R.lane) * .035;
  // fark açılınca biraz bekler, geride kalınca biraz zorlar
  const gap = c.s - pl.s, k = menu ? .86 * (1 - clamp((gap - R.hold) / 20, -.35, .4)) : R.k * (1 - clamp((gap - 25) / 500, -.05, .13)), i = autoInput(c, W, k, R.lane);
  if (slow) { i.th = 0; i.br = Math.max(i.br, .25); } return i;
}
function carCollide(a, b) { // iki daireli gövde
  if (Math.abs(a.x - b.x) + Math.abs(a.z - b.z) > 8 || Math.abs(a.y - b.y) > 1.5) return 0; let hit = 0;
  for (const p of [1.1, -1.1]) for (const q of [1.1, -1.1]) {
    const ax = Math.sin(a.yaw) * p, az = Math.cos(a.yaw) * p, bx = Math.sin(b.yaw) * q, bz = Math.cos(b.yaw) * q, dx = a.x + ax - b.x - bx, dz = a.z + az - b.z - bz, d = Math.hypot(dx, dz) || .01, R = 1.86; if (d >= R) continue;
    const nx = dx / d, nz = dz / d, pen = (R - d) / 2; a.x += nx * pen; a.z += nz * pen; b.x -= nx * pen; b.z -= nz * pen;
    const vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (vn < 0) { const j = -vn * .62; a.vx += nx * j; a.vz += nz * j; b.vx -= nx * j; b.vz -= nz * j; a.w += clamp((az * nx - ax * nz) * -j * .1, -.8, .8); b.w += clamp((bz * nx - bx * nz) * j * .1, -.8, .8); hit = Math.max(hit, Math.min(1, -vn / 10)); }
  } return hit;
}
