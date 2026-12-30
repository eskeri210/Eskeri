'use strict';
/* ---------- etaplar ---------- */
const hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));
const mulc = (h, k) => hex(h).map(v => v * k);
const STAGES = [
  { id: 'kapadokya', beam: .14, mist: 0.06, rip: 1, ad: 'Peri Bacaları', yer: 'Kapadokya', not: 'Kuru toprak', seed: 21, len: 2300, grip: 1.0, sun: [.62, .30, .62], sunC: mulc('#ffc08a', 3.1), zen: mulc('#4a78b8', .75), hor: mulc('#ffc79a', .85), gnd: mulc('#b08058', .32), fog: mulc('#f2b489', .85), fogP: [.0021, .93], g1: hex('#94875e'), g2: hex('#b89a70'), rk: hex('#d8b48c'), so: hex('#c79a6a'), rd: hex('#c9a07a'), dust: [.72, .5, .32], cl: .5, mt: 1, mtC: mulc('#a8745c', .7), hill: 26, veg: 'bozkir', snow: 0, wet: 0, head: 0, renk: '#e2703a' },
  { id: 'kackar', beam: .34, mist: 0.2, rip: 0, ad: 'Yayla Yolu', yer: 'Kaçkarlar', not: 'Islak çakıl', seed: 58, len: 2500, grip: .92, sun: [-.5, .62, .45], sunC: mulc('#fff0d2', 2.9), zen: mulc('#3f7cc4', .8), hor: mulc('#cfe3ea', .82), gnd: mulc('#54683c', .3), fog: mulc('#c3d8de', .8), fogP: [.0026, .95], g1: hex('#4f7a2c'), g2: hex('#86a044'), rk: hex('#7d7a70'), so: hex('#7d6244'), rd: hex('#8c7a62'), dust: [.4, .33, .25], cl: .56, mt: 1.7, mtC: mulc('#3f5e4a', .6), hill: 46, veg: 'orman', snow: 0, wet: 1, head: 0, renk: '#3f8f4a' },
  { id: 'uludag', beam: .24, mist: 0.16, rip: 0.8, ad: 'Beyaz Zirve', yer: 'Uludağ', not: 'Kar ve buz', seed: 93, len: 2400, grip: .74, sun: [.55, .42, -.5], sunC: mulc('#ffe2c4', 2.15), zen: mulc('#4c86cf', .8), hor: mulc('#d9e6f5', .85), gnd: mulc('#a9bfdc', .4), fog: mulc('#d2e0f0', .85), fogP: [.0030, .95], g1: hex('#dfe8f2'), g2: hex('#eef4fb'), rk: hex('#6d7078'), so: hex('#cdd8e6'), rd: hex('#c4d0de'), dust: [.85, .9, .97], cl: .46, mt: 1.8, mtC: mulc('#8aa3c4', .8), hill: 40, veg: 'kar', snow: 1, wet: 0, head: 0, renk: '#3b86c8' },
  { id: 'toros', mist: 0.14, rip: 0, pist: 1, beam: 1, ad: 'Toros Gece Pisti', yer: 'Toroslar', not: 'Gece, asfalt', seed: 137, len: 2600, grip: 1.1, sun: [-.45, .5, .6], sunC: mulc('#a8c4ff', .8), zen: mulc('#16306e', 1.05), hor: mulc('#4a6cb0', 1.0), gnd: mulc('#46546e', .5), fog: mulc('#2c4678', .6), fogP: [.0034, .95], g1: hex('#5d6e34'), g2: hex('#8a8248'), rk: hex('#9a8f80'), so: hex('#94714e'), rd: hex('#6a6f78'), dust: [.5, .52, .57], cl: .4, mt: 1.6, mtC: mulc('#101a34', .4), hill: 44, veg: 'toros', snow: 0, wet: 0, head: 1, renk: '#4a4fb0' },
  { id: 'yedigoller', beam: .2, mist: .16, rip: 0, guz: 1, ad: 'Sonbahar Yolu', yer: 'Yedigöller', not: 'Sarı yapraklar', seed: 211, len: 2500, grip: .97, sun: [.55, .44, -.42], sunC: mulc('#ffd9a4', 2.9), zen: mulc('#5a8cc8', .8), hor: mulc('#f2dcc0', .85), gnd: mulc('#7a5a34', .32), fog: mulc('#e6cfae', .82), fogP: [.0024, .94], g1: hex('#8a7434'), g2: hex('#a8683a'), rk: hex('#7f776c'), so: hex('#7a5636'), rd: hex('#957252'), dust: [.5, .37, .24], cl: .48, mt: 1.5, mtC: mulc('#8a5a38', .6), hill: 40, veg: 'orman', snow: 0, wet: 0, head: 0, renk: '#d0791c' },
  { id: 'tuzgolu', beam: .1, mist: .05, rip: .35, fast: 1, dc: '#e4e2dc', ad: 'Beyaz Düzlük', yer: 'Tuz Gölü', not: 'Son sürat', seed: 305, len: 3000, grip: 1.02, sun: [-.5, .4, .55], sunC: mulc('#ffe9d2', 2.0), zen: mulc('#3f86d6', .85), hor: mulc('#f0d8dc', .85), gnd: mulc('#c9c2c0', .4), fog: mulc('#ecd9dc', .84), fogP: [.0014, .95], g1: hex('#d2cdc8'), g2: hex('#dfd6d4'), rk: hex('#b8aca6'), so: hex('#c9c2bc'), rd: hex('#b3aaa4'), dust: [.8, .77, .76], cl: .5, mt: .7, mtC: mulc('#9a86a4', .8), hill: 3, veg: 'tuz', snow: 0, wet: .85, head: 0, renk: '#e08aa0' },
  { id: 'ege', beam: .12, mist: .05, rip: 0, deniz: 1, ad: 'Sahil Yolu', yer: 'Ege', not: 'Deniz kenarı', seed: 418, len: 2500, grip: 1.03, sun: [.5, .58, .45], sunC: mulc('#fff2da', 2.35), zen: mulc('#2f7ed0', .85), hor: mulc('#bfe2f0', .88), gnd: mulc('#8a7c58', .34), fog: mulc('#bfdfea', .82), fogP: [.0016, .94], g1: hex('#6c7a40'), g2: hex('#998e58'), rk: hex('#cbb89a'), so: hex('#c2a27a'), rd: hex('#b89c78'), dust: [.68, .56, .42], cl: .36, mt: 1.1, mtC: mulc('#6a86a0', .7), hill: 30, veg: 'sahil', snow: 0, wet: 0, head: 0, renk: '#1f9ac0' }
];
STAGES.forEach(s => { s.sun = V.norm(s.sun); });
const DS = 2, RAD = [0, 13, 22, 36, 58, 92, 150];

/* ---------- parkur ---------- */
function makeTrack(st) {
  const R = rng(st.seed), n = Math.round(st.len / DS) + 1, K = new Float32Array(n), notes = [];
  let i = 45, h = 0, last = 1;
  while (i < n - 60) {
    const straight = st.fast ? 40 + R() * 110 : R() < .25 ? 40 + R() * 50 : 8 + R() * 22; i += Math.round(straight / DS);
    let dir = h > .75 ? 1 : h < -.75 ? -1 : (R() < .68 ? -last : last); // dir +1 = sağ
    const w = R(); const sev = st.fast ? (w < .08 ? 3 : w < .3 ? 4 : w < .65 ? 5 : 6) : w < .12 ? 1 : w < .3 ? 2 : w < .52 ? 3 : w < .72 ? 4 : w < .88 ? 5 : 6;
    const rad = RAD[sev]; let ang = [0, 2.3, 1.6, 1.15, .85, .6, .42][sev] * (.8 + .4 * R());
    const lim = 1.36; ang = Math.min(ang, dir > 0 ? h + lim : lim - h); if (ang < .28) { last = -last; continue; }
    const len = Math.max(3, Math.round(ang * rad / DS)); if (i + len > n - 45) break;
    notes.push({ i, dir, sev, len: len * DS, kind: 'v' });
    for (let k = 0; k < len; k++) K[i + k] = dir / rad; h -= dir * len * DS / rad; i += len; last = dir;
  }
  const S = new Float32Array(n); for (let a = 0; a < n; a++) { let s = 0; for (let b = -4; b <= 4; b++) s += K[clamp(a + b, 0, n - 1)]; S[a] = s / 9; }
  const T = { n, x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), tx: new Float32Array(n), tz: new Float32Array(n), k: S, notes, len: (n - 1) * DS };
  let yaw = 0, x = 0, z = 0; const o1 = R() * 99;
  for (let a = 0; a < n; a++) {
    T.x[a] = x; T.z[a] = z; T.tx[a] = Math.sin(yaw); T.tz[a] = Math.cos(yaw);
    const s = a * DS; T.y[a] = (vnoise(s / 260, o1) - .5) * st.hill * 1.5 + (vnoise(s / 85, o1 + 7) - .5) * 7 + s * .012;
    yaw -= S[a] * DS; x += Math.sin(yaw) * DS; z += Math.cos(yaw) * DS;
  }
  // tümsekler (zıplama)
  let lastJ = 0; for (let a = 60; a < n - 70; a++) { let ok = a - lastJ > 170; for (let b = -8; ok && b < 24; b++) if (Math.abs(S[a + b]) > .004) ok = false; if (ok) { lastJ = a; notes.push({ i: a - 2, kind: 'z', dir: 0, sev: 0, len: 10 }); for (let b = -14; b < 15; b++) { const d = b * DS; T.y[a + b] += 1.25 * Math.exp(-d * d / (d < 0 ? 110 : 45)); } } }
  notes.sort((a, b) => a.i - b.i);
  const y0 = T.y[20]; for (let a = 0; a < 30; a++) T.y[a] = lerp(y0, T.y[a], smooth(16, 30, a));
  // z -> düzleştirilmiş merkez
  T.zi = zz => { let lo = 0, hi = n - 1; if (zz <= T.z[0]) return 0; if (zz >= T.z[n - 1]) return n - 1; while (hi - lo > 1) { const m = lo + hi >> 1; if (T.z[m] <= zz) lo = m; else hi = m; } return lo; };
  T.sx = new Float32Array(n); T.sy = new Float32Array(n); const W = 24;
  for (let a = 0; a < n; a++) { let sx = 0, sy = 0, c = 0; for (let b = -W; b <= W; b += 3) { const q = clamp(a + b, 0, n - 1); sx += T.x[q]; sy += T.y[q]; c++; } T.sx[a] = sx / c; T.sy[a] = sy / c; }
  return T;
}
const prof = u => { u = Math.abs(u); return u < 4.5 ? .08 * (1 - u * u / 20.25) : u < 6 ? -.12 * (u - 4.5) / 1.5 : -.12 - .5 * (u - 6) / 1.5; };

function proj(T, x, z, i0, r) {
  let bi = i0, bd = 1e9; const a = Math.max(0, i0 - r), b = Math.min(T.n - 1, i0 + r);
  for (let i = a; i <= b; i++) { const dx = x - T.x[i], dz = z - T.z[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } }
  const dx = x - T.x[bi], dz = z - T.z[bi], tx = T.tx[bi], tz = T.tz[bi], t = clamp((dx * tx + dz * tz) / DS, -1, 1);
  const j = clamp(bi + (t > 0 ? 1 : -1), 0, T.n - 1);
  return { i: bi, t, u: -dx * tz + dz * tx, y: lerp(T.y[bi], T.y[j], Math.abs(t)), s: (bi + t) * DS };
}

/* ---------- dünya ---------- */
const CELL = 4, CH = 16;
let folAtlasCache = {};
function buildWorld(st) {
  const T = makeTrack(st), R = rng(st.seed * 7 + 3), W = { st, T, bufs: [], obs: new Map() };
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < T.n; i++) { x0 = Math.min(x0, T.x[i]); x1 = Math.max(x1, T.x[i]); z0 = Math.min(z0, T.z[i]); z1 = Math.max(z1, T.z[i]); }
  const D = 208; x0 -= D; x1 += D; z0 -= 120; z1 += D;
  const cx = Math.ceil((x1 - x0) / CELL / CH), cz = Math.ceil((z1 - z0) / CELL / CH), nx = cx * CH + 1, nz = cz * CH + 1;
  const ds = new Float32Array(nx * nz).fill(1e4), wy = new Float32Array(nx * nz), ww = new Float32Array(nx * nz), Hh = new Float32Array(nx * nz);
  for (let i = 0; i < T.n; i++) {
    const a = Math.floor((T.x[i] - x0) / CELL), b = Math.floor((T.z[i] - z0) / CELL);
    for (let q = Math.max(0, b - 10); q <= Math.min(nz - 1, b + 11); q++) for (let p = Math.max(0, a - 10); p <= Math.min(nx - 1, a + 11); p++) {
      const dx = x0 + p * CELL - T.x[i], dz = z0 + q * CELL - T.z[i], d2 = dx * dx + dz * dz, k = q * nx + p; if (d2 < ds[k]) ds[k] = d2; const w = 1 / ((d2 + 1) * (d2 + 1)); wy[k] += w * T.y[i]; ww[k] += w;
    }
  }
  const sd = st.seed * 13.7;
  const sea = st.deniz ? Math.min(...T.y) - 5 : -1e5; W.sea = sea;
  const natural = (x, z) => {
    const i = T.zi(z), off = x - T.sx[i], ao = Math.abs(off), side = vnoise(z / 210, sd) - .5;
    let h = T.sy[i] + side * Math.sign(off) * smooth(4, 90, ao) * st.hill * 1.1;
    h += (fbm(x / 95 + sd, z / 95, 4) - .47) * st.hill * smooth(0, 70, ao + 8) * 1.3 + (fbm(x / 22, z / 22 + sd, 2) - .37) * (st.fast ? .5 : 4);
    h += smooth(110, 420, ao) * (fbm(x / 260 + 3, z / 260 + sd, 3) - .25) * st.hill * 3.2; if (st.deniz) { if (off > 0) { const c = 20 + 26 * vnoise(z / 90, sd + 5); h = lerp(h, sea - 7, smooth(c, c + 42, off)); if (off > 300) { const isl = smooth(.6, .72, fbm(x / 170, z / 170 + sd, 2)); h += isl * 44; } } else h = Math.max(h, sea + 3) + smooth(10, 160, ao) * 16; } return h;
  };
  for (let q = 0; q < nz; q++) for (let p = 0; p < nx; p++) {
    const k = q * nx + p, d = Math.sqrt(ds[k]); let h; const x = x0 + p * CELL, z = z0 + q * CELL;
    if (ww[k] > 0) { const r = wy[k] / ww[k] - .32, t = smooth(8, 38, d); h = t >= 1 ? natural(x, z) : lerp(r, natural(x, z), t); if (t < 1 && t > 0 && d < 20) h += smooth(8, 11, d) * (vnoise(x / 5, z / 5) - .35) * .9; } else h = natural(x, z);
    Hh[k] = h; ds[k] = d;
  }
  W.hAt = (x, z) => { const X = clamp((x - x0) / CELL, 0, nx - 1.001), Z = clamp((z - z0) / CELL, 0, nz - 1.001), a = X | 0, b = Z | 0, u = X - a, v = Z - b, k = b * nx + a; return lerp(lerp(Hh[k], Hh[k + 1], u), lerp(Hh[k + nx], Hh[k + nx + 1], u), v); };
  W.dAt = (x, z) => { const X = clamp((x - x0) / CELL, 0, nx - 1.001), Z = clamp((z - z0) / CELL, 0, nz - 1.001), a = X | 0, b = Z | 0, u = X - a, v = Z - b, k = b * nx + a; return Math.min(99, lerp(lerp(ds[k], ds[k + 1], u), lerp(ds[k + nx], ds[k + nx + 1], u), v)); };
  W.ground = (x, z, i0, r) => { const p = proj(T, x, z, i0, r || 4); if (Math.abs(p.u) < 7.4) { const e = p.y + prof(p.u), g = W.hAt(x, z); p.h = Math.abs(p.u) < 5.5 ? e : Math.max(e, g); } else p.h = W.hAt(x, z); return p; };
  // zemin ağı
  const tv = new Float32Array(nx * nz * 9);
  for (let q = 0; q < nz; q++) for (let p = 0; p < nx; p++) {
    const k = q * nx + p, o = k * 9, l = Hh[q * nx + Math.max(0, p - 1)], r = Hh[q * nx + Math.min(nx - 1, p + 1)], d = Hh[Math.max(0, q - 1) * nx + p], u = Hh[Math.min(nz - 1, q + 1) * nx + p], n = V.norm([l - r, 2 * CELL, d - u]);
    tv.set([x0 + p * CELL, Hh[k], z0 + q * CELL, n[0], n[1], n[2], Math.min(ds[k], 99), 0, 0], o);
  }
  const ti = [], chunks = [];
  for (let b = 0; b < cz; b++) for (let a = 0; a < cx; a++) {
    const mx = x0 + (a + .5) * CH * CELL, mz = z0 + (b + .5) * CH * CELL, i = T.zi(mz); let near = 1e9; for (let j = Math.max(0, i - 130); j < Math.min(T.n, i + 130); j += 6) near = Math.min(near, Math.hypot(T.x[j] - mx, T.z[j] - mz)); if (near > D) continue;
    const s = ti.length; let lo = 1e9, hi = -1e9;
    for (let q = b * CH; q < (b + 1) * CH; q++) for (let p = a * CH; p < (a + 1) * CH; p++) { const k = q * nx + p; ti.push(k, k + nx, k + nx + 1, k, k + nx + 1, k + 1); lo = Math.min(lo, Hh[k]); hi = Math.max(hi, Hh[k]); }
    chunks.push({ s, n: ti.length - s, x: mx, z: mz, y: (lo + hi) / 2, r: Math.hypot(46, (hi - lo) / 2) });
  }
  const mk = (v, i) => { const vb = vbuf(v), ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW); W.bufs.push(vb, ib); return { vb, ib, n: i.length }; };
  W.ter = mk(tv, new Uint32Array(ti)); W.ter.chunks = chunks;
  // uzak arazi
  { const C = 34, E = 760, ax = Math.ceil((x1 - x0 + 2 * E) / C), az = Math.ceil((z1 - z0 + 2 * E) / C), v = new Float32Array((ax + 1) * (az + 1) * 9), ii = [], hh = [];
    for (let q = 0; q <= az; q++) for (let p = 0; p <= ax; p++) { const x = x0 - E + p * C, z = z0 - E + q * C; let h = natural(x, z); const i = T.zi(z); let nr = Math.abs(x - T.sx[i]); for (let j = Math.max(0, i - 150); j < Math.min(T.n, i + 150); j += 10) nr = Math.min(nr, Math.hypot(T.x[j] - x, T.z[j] - z)); hh.push(h - (nr < 165 ? 28 : 1.2)); }
    for (let q = 0; q <= az; q++) for (let p = 0; p <= ax; p++) { const k = q * (ax + 1) + p, g = (a, b) => hh[clamp(b, 0, az) * (ax + 1) + clamp(a, 0, ax)], n = V.norm([g(p - 1, q) - g(p + 1, q), 2 * C, g(p, q - 1) - g(p, q + 1)]); v.set([x0 - E + p * C, hh[k], z0 - E + q * C, n[0], n[1], n[2], 99, 0, 0], k * 9); if (p < ax && q < az) ii.push(k, k + ax + 1, k + ax + 2, k, k + ax + 2, k + 1); }
    W.far = mk(v, new Uint32Array(ii)); }
  // yol şeridi
  { const us = [-7.5, -6, -4.5, -2.6, -.9, .9, 2.6, 4.5, 6, 7.5], m = us.length, v = new Float32Array(T.n * m * 9), ii = [];
    for (let i = 0; i < T.n; i++) for (let j = 0; j < m; j++) { const u = us[j], x = T.x[i] - T.tz[i] * u, z = T.z[i] + T.tx[i] * u, a = Math.max(0, i - 1), b = Math.min(T.n - 1, i + 1), sl = (T.y[b] - T.y[a]) / ((b - a) * DS), e = .4, du = (prof(u + e) - prof(u - e)) / (2 * e); const n = V.norm([-sl * T.tx[i] + du * T.tz[i], 1, -sl * T.tz[i] - du * T.tx[i]]); v.set([x, T.y[i] + prof(u), z, n[0], n[1], n[2], u, i * DS, T.k[i]], (i * m + j) * 9); if (i < T.n - 1 && j < m - 1) { const k = i * m + j; ii.push(k, k + 1, k + m + 1, k, k + m + 1, k + m); } }
    W.road = mk(v, new Uint32Array(ii)); W.road.per = (m - 1) * 6; }

  /* nesne yerleşimi */
  const I = {}; const put = (t, i, x, y, z, s, rot, rnd, va, wd) => { (I[t] = I[t] || []).push([i, x, y, z, s, rot, rnd, va || 0, wd || 1]); };
  const ob = (x, z, r, soft) => { const k = (x >> 4) + ',' + (z >> 4); if (!W.obs.has(k)) W.obs.set(k, []); W.obs.get(k).push([x, z, r, soft || 0]); };
  const at = (i, u) => [T.x[i] - T.tz[i] * u, T.z[i] + T.tx[i] * u];
  const slope = (x, z) => Math.hypot(W.hAt(x + 3, z) - W.hAt(x - 3, z), W.hAt(x, z + 3) - W.hAt(x, z - 3)) / 6;
  const veg = st.veg, dens = { bozkir: 1.1, orman: 7.5, kar: 5.5, toros: 5, tuz: 0, sahil: 2.6 }[veg];
  for (let i = 0; i < T.n; i++) {
    const near0 = i < 26 || i > T.n - 34;
    for (let c = 0; c < dens; c++) {
      if (dens < 2 && R() > .75) continue; const e = R(), off = (9 + (e * e) * 170) * (R() < .5 ? -1 : 1), [x, z] = at(i, off), d = W.dAt(x, z), sl = slope(x, z); if (d < (st.pist ? 13 : st.guz || st.deniz ? 11.5 : 8.2) || (near0 && d < 16) || sl > .95) continue;
      if (fbm(x / 60, z / 60 + 9, 2) < .3 && veg !== 'bozkir' && d < 60) continue;
      const y = W.hAt(x, z) - .25, r = R(); if (y < sea + 1.2) continue;
      if (veg === 'bozkir') { if (r < .55) { put('bush', i, x, y + .15, z, 1.1 + R() * 1.5, R() * 6, R(), 0, 1.2); } else if (r < .72) { put('leaf', i, x, y, z, 5 + R() * 4, R() * 6, R(), 0); ob(x, z, .45); } }
      else if (veg === 'sahil') { if (r < .4) put('bush', i, x, y + .1, z, 1 + R() * 1.6, R() * 6, R(), 0, 1.3); else if (r < .74) { put('leaf', i, x, y, z, 4.5 + R() * 3, R() * 6, R(), 0, 1.15); ob(x, z, .45); } else { put('pine', i, x, y, z, 7 + R() * 5, R() * 6, R(), 0, 1.25); ob(x, z, .45); } }
      else if (veg === 'orman' && r < (st.guz ? .8 : .24)) { put('leaf', i, x, y, z, 7 + R() * 5, R() * 6, R(), R() < .5 ? 0 : 1); ob(x, z, .45); }
      else { put('pine', i, x, y, z, (veg === 'orman' ? 10 : 8) + R() * 8, R() * 6, R(), R() < .5 ? 0 : 1, .9 + R() * .3); if (d < 40) ob(x, z, .45); }
    }
    for (let c = 0; c < (veg === 'kar' ? 1 : veg === 'tuz' ? 0 : 6); c++) { const off = (5.4 + R() * R() * 24) * (R() < .5 ? -1 : 1), [x, z] = at(i, off), d = W.dAt(x, z); if (d < (st.pist ? 9 : 5)) continue; put('grass', i, x, W.hAt(x, z) + (d < 7.5 ? .05 : -.04), z, .35 + R() * (veg === 'orman' ? .65 : .5), R() * 6, R(), R() < .3 ? 1 : 0, 1.5); }
    if (R() < .22) { const off = (9 + R() * R() * 90) * (R() < .5 ? -1 : 1), [x, z] = at(i, off), d = W.dAt(x, z), s = .4 + R() * R() * 2.6; if (d > 8 + s) { put('rock', i, x, W.hAt(x, z) - s * .25, z, s, R() * 6, R(), 0, 1 + R() * .4); if (d < 40) ob(x, z, s * .95); } }
    if (!st.pist && R() < .3) { const off = (4.9 + R() * 2) * (R() < .5 ? -1 : 1), [x, z] = at(i, off); put('rock', i, x, W.hAt(x, z) + .2, z, .1 + R() * .16, R() * 6, R(), 0, 1.2); }
    if (veg === 'bozkir' && R() < .2) { const off = (17 + R() * 110) * (R() < .5 ? -1 : 1), [x, z] = at(i, off), d = W.dAt(x, z), s = 6 + R() * 12, wd = .8 + R() * .5; if (d > 7 + s * .4) { put(R() < .5 ? 'chim' : 'chim2', i, x, W.hAt(x, z) - 1, z, s, R() * 6, R(), 0, wd); if (d < 45) ob(x, z, s * .24 * wd); } }
    if (R() < (st.deniz ? .06 : st.fast ? 0 : .012) && !near0) { const off = (24 + R() * 40) * (R() < .5 ? -1 : 1), [x, z] = at(i, off); if (W.dAt(x, z) > 20 && slope(x, z) < .45) { if (W.hAt(x, z) > sea + 2) put(st.deniz ? 'houseE' : 'house', i, x, W.hAt(x, z) - .5, z, 1, Math.atan2(T.tx[i], T.tz[i]) + (R() - .5), R(), 0); ob(x, z, 4.6); } }
    if (veg === 'bozkir' && i % 38 === 9) { const [x, z] = at(i, (R() - .5) * 520); put('ball', i, x, T.y[i] + 60 + R() * 75, z, 8 + R() * 4, R() * 6, R()); }
  }
  // virajlar: oklar, seyirci, saman
  for (const nt of T.notes) {
    if (nt.kind !== 'v' || nt.sev > 4) continue; const mid = Math.min(T.n - 8, nt.i + (nt.len / DS / 2 | 0)), outer = -nt.dir;
    for (let k = -3; k <= 3; k++) { const i = clamp(mid + k * (nt.sev < 3 ? 2 : 4), 2, T.n - 3), [x, z] = at(i, outer * (st.pist ? 8 : 6.6)); put(st.pist ? 'arrowN' : 'arrow', i, x, W.hAt(x, z) + .1, z, 1, Math.atan2(T.tx[i], T.tz[i]) + (nt.dir > 0 ? 0 : Math.PI), 0, 0); ob(x, z, .3, 1); }
    if (R() < .75) { const i = mid, sd2 = R() < .75 ? outer : -outer; for (let k = 0; k < 16; k++) { const j = clamp(i + ((R() - .5) * 18 | 0), 2, T.n - 3), [x, z] = at(j, sd2 * (10 + R() * 5)); if (W.dAt(x, z) > 9) put('man', j, x, W.hAt(x, z), z, .95 + R() * .12, Math.atan2(T.x[j] - x, T.z[j] - z) + (R() - .5) * .5, R()); }
      for (let k = -6; k <= 6; k++) { const j = clamp(i + k * 2, 2, T.n - 3), [x, z] = at(j, sd2 * 8.6); if (!st.pist && W.dAt(x, z) > 7.4) put('tape', j, x, W.hAt(x, z), z, 1, Math.atan2(T.tx[j], T.tz[j]), 0); } }
    if (nt.sev < 4 && !st.pist) for (let k = 0; k < 3; k++) { const j = clamp(nt.i + (nt.len / DS | 0) + k * 2, 2, T.n - 3), [x, z] = at(j, outer * 7.2); put('hay', j, x, W.hAt(x, z) - .05, z, 1, R() * .4 + Math.atan2(T.tx[j], T.tz[j]), R()); ob(x, z, .75, 1); }
  }
  // start / finiş
  W.start = 16; W.finish = T.n - 26;
  for (const [i, t] of [[W.start + 3, 'archS'], [W.finish, 'archF']]) { put(st.pist ? t + 'N' : t, i, T.x[i], T.y[i], T.z[i], 1, Math.atan2(T.tx[i], T.tz[i]), .5, 0, st.pist ? 1.22 : 1); for (const u of st.pist ? [-7.6, 7.6] : [-6.2, 6.2]) { const p = at(i, u); ob(p[0], p[1], .5); } for (let k = 0; k < 46; k++) { const j = clamp(i + ((R() - .5) * 26 | 0), 1, T.n - 2), sd3 = R() < .5 ? -1 : 1, [x, z] = at(j, sd3 * (8.8 + R() * 4.5)); put('man', j, x, W.hAt(x, z), z, .95 + R() * .12, Math.atan2(T.x[j] - x, T.z[j] - z) + (R() - .5) * .5, R()); } for (let k = -8; k <= 8; k++) for (const sd4 of [-1, 1]) { const j = clamp(i + k * 2, 1, T.n - 2), [x, z] = at(j, sd4 * 7.7); put('tape', j, x, W.hAt(x, z), z, 1, Math.atan2(T.tx[j], T.tz[j]), 0); } }
  for (let k = 0; k < 5; k++) { const i = W.start + 2 + k * 3, u = 13.5 + (k % 2), [x, z] = at(i, k % 2 ? u : -u); put('tent', i, x, W.hAt(x, z), z, 1, Math.atan2(T.tx[i], T.tz[i]), R()); ob(x, z, 2.2); }

  // gece pisti: bariyerler, direkler, neon taklar ve ışık haritası
  W.lamps = []; if (st.pist) {
    const yw = i => Math.atan2(T.tx[i], T.tz[i]);
    { const m = new Mesh(), g0 = hex('#8f969e').concat(0), g1 = hex('#c4301c').concat(0), g2 = hex('#e8e8e4').concat(0), PT2 = [[7.12, -.62], [7.2, .44], [7.26, .5], [7.4, .5], [7.46, -.7]], P3 = (i, s, e) => { const p = at(i, s * e[0]); return [p[0], T.y[i] + e[1], p[1]]; };
      for (let i = 0; i < T.n - 1; i++) for (const s of [-1, 1]) { const cr = Math.abs(T.k[i]) > .01, base = cr ? ((i >> 1) % 2 ? g1 : g2) : g0, led = cr ? [1.7, .4, .04, 3] : [.06, .95, 1.7, 3]; for (let q = 0; q < 4; q++) m.quad(P3(i, s, PT2[q]), P3(i + 1, s, PT2[q]), P3(i + 1, s, PT2[q + 1]), P3(i, s, PT2[q + 1]), q === 1 || q === 2 ? led : base); m.quad(P3(i, s, [7.135, .1]), P3(i + 1, s, [7.135, .1]), P3(i + 1, s, [7.14, .16]), P3(i, s, [7.14, .16]), led); }
      W.rail = m.done(); W.bufs.push(W.rail.vb, W.rail.ib); }
    for (let i = 8, k = 0; i < T.n - 4; i += 12, k++) { const s = k % 2 ? 1 : -1, [x, z] = at(i, s * 8.3), h = at(i, s * 4.9), y = T.y[i] - .5; put('lamp', i, x, y, z, 1, yw(i) + (s > 0 ? 0 : Math.PI), R()); W.lamps.push({ i, x: h[0], y: y + 7.72, z: h[1], c: k % 5 === 4 ? [.62, .78, 1] : [1, .84, .6] }); }
    for (let i = 95, k = 0; i < W.finish - 40; i += 118, k++) { const t = k % 2 ? 'gateB' : 'gateA'; put(t, i, T.x[i], T.y[i] - .4, T.z[i], 1, yw(i), 0); W.lamps.push({ i, x: T.x[i], y: T.y[i] + 6.4, z: T.z[i], c: k % 2 ? [1, .2, .75] : [.1, .8, 1], gate: 1 }); }
    const S = 1.7, c = document.createElement('canvas'), bw = (nx - 1) * CELL, bh = (nz - 1) * CELL; c.width = Math.ceil(bw / S); c.height = Math.ceil(bh / S); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.scale(1 / S, 1 / S); g.translate(-x0, -z0); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round';
    for (const [w, a] of [[34, .05], [22, .07], [15, .09]]) { g.strokeStyle = `rgba(120,190,255,${a})`; g.lineWidth = w; g.beginPath(); for (let i = 0; i < T.n; i += 2) g.lineTo(T.x[i], T.z[i]); g.stroke(); }
    for (const l of W.lamps) { const r = l.gate ? 17 : 21, q = g.createRadialGradient(l.x, l.z, 0, l.x, l.z, r), C = l.c.map(v => v * 255 | 0).join(); q.addColorStop(0, `rgba(${C},.72)`); q.addColorStop(.3, `rgba(${C},.44)`); q.addColorStop(.62, `rgba(${C},.13)`); q.addColorStop(1, `rgba(${C},0)`); g.fillStyle = q; g.beginPath(); g.arc(l.x, l.z, r, 0, 7); g.fill(); }
    W.lm = texFrom(c, { clamp: 1 }); W.lmB = [x0, z0, 1 / bw, 1 / bh]; W.lmC = c; W.lamps.sort((a, b) => a.i - b.i);
  }
  W.mo = I; W.box = [x0, x0 + (nx - 1) * CELL, z0, z0 + (nz - 1) * CELL];
  W.inst = {};
  for (const t in I) { const a = I[t].sort((p, q) => p[0] - q[0]), f = new Float32Array(a.length * 8), idx = new Uint32Array(T.n + 1); let c = 0; a.forEach((e, k) => { f.set([e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8]], k * 8); while (c <= e[0]) idx[c++] = k; }); while (c <= T.n) idx[c++] = a.length; const b = vbuf(f); W.bufs.push(b); W.inst[t] = { b, idx, n: a.length }; }

  // hedef hız (oto pilot)
  T.vm = new Float32Array(T.n); for (let i = 0; i < T.n; i++) { let k = 0; for (let j = -2; j < 3; j++) k = Math.max(k, Math.abs(T.k[clamp(i + j, 0, T.n - 1)])); T.vm[i] = Math.min(46, Math.sqrt(st.grip * 8.9 / Math.max(k, .003))); }
  for (let i = T.n - 2; i >= 0; i--) T.vm[i] = Math.min(T.vm[i], Math.sqrt(T.vm[i + 1] ** 2 + 2 * st.grip * 6.2 * DS));
  if (!folAtlasCache[st.id]) folAtlasCache[st.id] = foliageAtlas(st); W.atlas = folAtlasCache[st.id];
  return W;
}
function freeWorld(W) { if (W.lm) gl.deleteTexture(W.lm); W.bufs.forEach(b => gl.deleteBuffer(b)); }

/* ---------- bitki dokuları ---------- */
function foliageAtlas(st) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'), R = rng(st.seed + 1), snow = st.snow; g.lineCap = 'round';
  const col = (h, s, l, a) => `hsla(${h},${s}%,${l}%,${a === undefined ? 1 : a})`;
  // çam x2 : 0..255, 256..511 ; y 0..511
  for (let v = 0; v < 2; v++) {
    const X = 128 + v * 256; g.strokeStyle = '#3a2a1e'; g.lineWidth = 7; g.beginPath(); g.moveTo(X, 511); g.lineTo(X, 30); g.stroke();
    const N = 52; for (let k = 0; k < N; k++) {
      const t = k / N, y = 14 + t * 452, w = (8 + Math.pow(t, .82) * (v ? 92 : 108)) * (.78 + .3 * R()), nb = 7;
      for (let b = 0; b < nb; b++) { const dir = R() * 2 - 1, L = w * dir, droop = Math.abs(L) * (.22 + .2 * R()), ex = X + L, ey = y + droop;
        g.strokeStyle = '#2b2018'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + L * .5, y + droop * .2, ex, ey); g.stroke();
        const m = 6 + Math.abs(L) * .42; for (let q = 0; q < m; q++) { const f = q / m, px = lerp(X, ex, f), py = y + droop * f * f, li = 9 + 15 * R() + 8 * f + (1 - t) * 3; g.strokeStyle = snow && R() < .5 ? col(212, 40, 78 + 18 * R()) : col(st.veg === 'toros' ? 92 : 108 + 26 * R(), 30 + 18 * R(), li); g.lineWidth = snow ? 2.4 : 1.6; const nl = 7 + 8 * R(), a = 1.2 + (R() - .5) * 1.7; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * nl * (dir > 0 ? 1 : -1), py + Math.sin(a) * nl * .8); g.stroke(); } }
    }
  }
  // yapraklı x2 : 512..1023
  for (let v = 0; v < 2; v++) {
    const X = 640 + v * 256; g.strokeStyle = v && st.veg === 'orman' ? '#8d8a80' : '#4a382a'; g.lineWidth = 13; g.beginPath(); g.moveTo(X, 511); g.quadraticCurveTo(X + 8, 380, X, 260); g.stroke();
    g.lineWidth = 5; for (let k = 0; k < 9; k++) { const y = 390 - k * 22, d = (k % 2 ? 1 : -1) * (40 + 40 * R()); g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + d * .5, y - 40, X + d, y - 80 - 30 * R()); g.stroke(); }
    const bl = []; for (let k = 0; k < 24; k++) { const a = R() * 6.28, r = Math.sqrt(R()); bl.push([X + Math.cos(a) * r * 78, 180 + Math.sin(a) * r * 128, 26 + 22 * R()]); } bl.sort((a, b) => b[1] - a[1]);
    for (const [bx, by, br] of bl) for (let q = 0; q < 210; q++) { const a = R() * 6.28, r = Math.sqrt(R()) * br, px = bx + Math.cos(a) * r, py = by + Math.sin(a) * r * .8, li = 13 + 22 * (1 - (py - by + br) / (2 * br)) + 9 * R() + (by < 170 ? 5 : 0); g.fillStyle = st.veg === 'bozkir' ? col(58 + 22 * R(), 26, li + 2) : (st.guz ? col(v ? 6 + 24 * R() : 28 + 22 * R(), 74, li * 1.1 + 12) : st.veg === 'sahil' ? col(72 + 20 * R(), 20, li + 6) : col(78 + 24 * R(), 36, li)); g.save(); g.translate(px, py); g.rotate(R() * 6); g.beginPath(); g.ellipse(0, 0, 4.6, 2.5, 0, 0, 7); g.fill(); g.restore(); }
  }
  // ot x2: y 512..767 , çalı: 512..767
  const dry = st.veg === 'bozkir' || st.veg === 'toros' || st.veg === 'sahil' || st.guz;
  for (let v = 0; v < 2; v++) { const X = v * 256; for (let k = 0; k < 150; k++) { const x = X + 40 + R() * 176, h = 90 + R() * 150, b = (R() - .5) * 90; g.strokeStyle = snow ? col(44, 26, 40 + 26 * R()) : dry ? col(38 + 14 * R(), 30, 30 + 26 * R()) : col(78 + 26 * R(), 50, 18 + 24 * R()); g.lineWidth = 2 + 2.6 * R(); g.beginPath(); g.moveTo(x, 767); g.quadraticCurveTo(x, 767 - h * .6, clamp(x + b, X + 6, X + 250), 767 - h); g.stroke(); if (v && !snow && R() < .16) { g.fillStyle = dry ? '#e8d9a0' : ['#fff', '#ffd84a', '#d977c8'][R() * 3 | 0]; g.beginPath(); g.arc(clamp(x + b, X + 8, X + 248), 767 - h, 6, 0, 7); g.fill(); } } }
  for (let q = 0; q < 1500; q++) { const a = R() * 3.14, r = Math.sqrt(R()), px = 640 + Math.cos(a) * r * 112, py = 764 - Math.sin(a) * r * 190; g.fillStyle = dry ? col(58 + 20 * R(), 28, 16 + 22 * R() + (764 - py) * .07) : col(85, 40, 14 + 18 * R()); g.beginPath(); g.ellipse(px, py, 5.5, 3, R() * 6, 0, 7); g.fill(); }
  return texFrom(c, { clamp: 1 });
}

/* ---------- nesne modelleri ---------- */
const OBJ = {};
function buildObjects() {
  const card = (n, w, tilt) => { const m = new Mesh(); for (let k = 0; k < n; k++) { const a = k / n * Math.PI, c = Math.cos(a), s = Math.sin(a), p = (u, v) => [c * u * w, v, s * u * w]; const ns = (u, v) => V.norm([c * u * 1.2 - s * .25, .45 + v * .5, s * u * 1.2 + c * .25]); const i = m.vert(p(-.5, 0), ns(-.5, 0), [0, 1]); m.vert(p(.5, 0), ns(.5, 0), [1, 1]); m.vert(p(.5, 1), ns(.5, 1), [1, 0]); m.vert(p(-.5, 1), ns(-.5, 1), [0, 0]); m.tri(i, i + 1, i + 2); m.tri(i, i + 2, i + 3); } return m.done(); };
  const e = 1 / 1024, cell = (x, y) => [x / 1024 + e, y / 1024 + e, .25 - 2 * e, .0];
  OBJ.pine = { ...card(4, .5), fol: 1, cell: [0, 0, .25, .5] }; OBJ.leaf = { ...card(4, .56), fol: 1, cell: [.5, 0, .25, .5] };
  OBJ.grass = { ...card(2, 1), fol: 1, cell: [0, .5 + e, .25, .25 - e], fade: 85, noS: 1 }; OBJ.bush = { ...card(3, 1.1), fol: 1, cell: [.5, .5 + e, .25, .25 - e] };
  const c4 = (h, a) => [...hex(h), a || 0];
  { const m = new Mesh(); const pr = []; for (let i = 0; i <= 6; i++) { const a = -1.4 + i / 6 * 2.97; pr.push([Math.max(0.01, Math.cos(a)), Math.sin(a) * .8 + .2]); } m.lathe(pr, 9, [0, 0, 0], c4('#8d857a'), { w: (a, t) => .78 + .36 * H2(Math.round(a * 1.43) % 9, Math.round(t * 6) + 3) }); OBJ.rock = { ...m.done(), gr: 1 }; }
  for (const [k, sd] of [['chim', 1], ['chim2', 5]]) { const m = new Mesh(), pr = []; const cap = sd === 1; for (let i = 0; i <= 14; i++) { const t = i / 14; let r = .27 * Math.pow(1 - t * .8, .8) + .02 * Math.sin(t * 22); if (cap && t > .74) r = .17 * Math.sqrt(Math.max(0, 1 - ((t - .85) / .155) ** 2)) + .001; if (!cap && i === 14) r = .01; pr.push([r, t]); }
    m.lathe(pr, 14, [0, 0, 0], (t) => cap && t > .74 ? c4('#7c5a48') : t < .4 ? c4('#e2c29c') : t < .6 ? c4('#dcae88') : c4('#e8cfae'), { w: (a, t) => .86 + .22 * vnoise(Math.cos(a) * 2 + sd * 5 + 4, Math.sin(a) * 2 + t * 3 + 9) }); if (!cap) for (const [y, z] of [[.18, .25], [.34, .2], [.3, -.21]]) m.box([.02 * sd, y, z], [.05, .07, .05], c4('#3a2a20')); OBJ[k] = { ...m.done(), gr: 1 }; }
  { const m = new Mesh(), w = c4('#d9cdb6'), wd = c4('#6d4a32'); m.box([0, 1.6, 0], [7, 3.2, 5.6], w); m.box([0, .5, 0], [7.25, 1.6, 5.85], c4('#8b8274')); const r = c4('#a8492f'); m.quad([-4, 3, 3.3], [4, 3, 3.3], [4, 5, 0], [-4, 5, 0], r); m.quad([4, 3, -3.3], [-4, 3, -3.3], [-4, 5, 0], [4, 5, 0], r); m.quad([-4, 2.95, 3.3], [-4, 5, 0], [-4, 5, 0], [-4, 2.95, -3.3], r);
    for (const s of [-1, 1]) { const i = m.vert([s * 3.5, 3.2, 2.8], [s, 0, 0], w); m.vert([s * 3.5, 3.2, -2.8], [s, 0, 0], w); m.vert([s * 3.5, 4.75, 0], [s, 0, 0], w); m.tri(i, i + 1, i + 2); }
    m.box([-2, 5, .8], [.6, 1.4, .6], c4('#8b8274')); for (const s of [-1, 1]) { m.box([0, 1.45, s * 2.85], [1, 2.1, .12], wd); for (const x of [-2.2, 2.2]) { m.box([x, 1.95, s * 2.83], [1.15, 1.15, .1], wd); m.box([x, 1.95, s * 2.87], [.9, .9, .1], [1, .72, .32, 3]); } } OBJ.house = { ...m.done(), gr: .5 }; }
  { const m = new Mesh(), w = c4('#f4f1ea'), bl = c4('#1d62b4'); m.box([0, 1.7, 0], [6.4, 3.4, 5.4], w); m.box([0, 3.5, 0], [6.7, .3, 5.7], w); m.box([1.5, 4.5, -.6], [3, 2, 3.6], w); m.box([1.5, 5.6, -.6], [3.2, .2, 3.8], w); m.box([-3.6, .5, 1.2], [1.6, 1, 2.6], w); for (const s of [-1, 1]) { m.box([-.6, 1.35, s * 2.74], [1.05, 2.1, .12], bl); for (const x of [-2.2, 1.7]) { m.box([x, 1.95, s * 2.74], [1.1, 1.1, .1], bl); m.box([x, 1.95, s * 2.78], [.74, .84, .08], c4('#23323c')); } } for (const s of [-1, 1]) m.box([s * 3.24, 1.9, .4], [.1, 1.1, 1], bl); m.box([-1.2, 2.75, 3.3], [3.2, .1, 1.3], bl); OBJ.houseE = { ...m.done(), gr: .25 }; }
  { const m = new Mesh(), sk = c4('#c58f6c'), sh = [.6, .6, .6, 1], pn = c4('#2c3444'); m.box([-.09, .42, 0], [.14, .84, .17], pn); m.box([.09, .42, 0], [.14, .84, .17], pn); m.box([0, 1.12, 0], [.4, .6, .24], sh, .86); m.lathe([[.01, 1.44], [.09, 1.47], [.115, 1.57], [.09, 1.68], [.01, 1.72]], 8, [0, 0, 0], sk); m.lathe([[.118, 1.6], [.1, 1.7], [.01, 1.75]], 8, [0, 0, -.01], c4('#2a2019')); for (const s of [-1, 1]) { m.box([s * .27, 1.52, .03], [.1, .5, .11], [.6, .6, .6, 2]); m.box([s * .27, 1.8, .03], [.08, .1, .08], [...sk.slice(0, 3), 0]); } OBJ.man = { ...m.done(), kind: 1 }; }
  { const m = new Mesh(); m.box([0, .5, 0], [.07, 1, .07], c4('#e8e4da')); for (let k = 0; k < 8; k++) m.box([0, .82, -1.75 + k * .5], [.012, .1, .5], k % 2 ? c4('#f4f1ea') : c4('#e0301e')); OBJ.tape = { ...m.done(), gr: 0 }; }
  { const m = new Mesh(); m.lathe([[.01, -.6], [.6, -.6], [.62, 0], [.6, .6], [.01, .6]], 16, [0, .62, 0], c4('#c9a04c'), { ax: 'x' }); OBJ.hay = { ...m.done(), gr: 1 }; }
  { const m = new Mesh(), k = c4('#14181a'), y = [.85, .06, .02, .6]; m.box([-.4, .35, 0], [.06, .7, .06], c4('#777777')); m.box([.4, .35, 0], [.06, .7, .06], c4('#777777')); m.box([0, .95, 0], [1.25, .72, .05], c4('#f6f2e6'));
    // ok işareti (sürücüye bakan yüz: -z). sağ = -x
    const rq = (a, b, c, d, k) => m.quad(d, c, b, a, k), chev = x => { const z = -.032; rq([x + .16, 1.22, z], [x - .08, 1.22, z], [x - .3, .95, z], [x - .06, .95, z], y); rq([x - .06, .95, z], [x - .3, .95, z], [x - .08, .68, z], [x + .16, .68, z], y); }; chev(.36); chev(-.02);
    const c2 = x => { const z = .032; rq([x - .06, .95, z], [x - .3, .95, z], [x - .08, 1.22, z], [x + .16, 1.22, z], y); rq([x + .16, .68, z], [x - .08, .68, z], [x - .3, .95, z], [x - .06, .95, z], y); }; c2(.36); c2(-.02); OBJ.arrow = { ...m.done(), gr: 0 }; }
  { const m = new Mesh(), w = c4('#f2efe6'); for (const s of [-1, 1]) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box([s * 1.4 * a * a * (a) * .0 + a * 1.5, 1, b * 1.5], [.06, 2, .06], w); break; } const t = [1.7, 2, 1.7]; const col = c4('#e0301e'), c2 = w; m.quad([-1.7, 2, 1.7], [1.7, 2, 1.7], [0, 3.1, 0], [0, 3.1, 0], col); m.quad([1.7, 2, -1.7], [-1.7, 2, -1.7], [0, 3.1, 0], [0, 3.1, 0], col); m.quad([1.7, 2, 1.7], [1.7, 2, -1.7], [0, 3.1, 0], [0, 3.1, 0], c2); m.quad([-1.7, 2, -1.7], [-1.7, 2, 1.7], [0, 3.1, 0], [0, 3.1, 0], c2); m.box([0, .45, .6], [2.2, .9, .6], c4('#28505e')); OBJ.tent = { ...m.done(), gr: 0 }; }
  { const m = new Mesh(), pr = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = -1.15 + t * 2.72; pr.push([Math.max(.01, Math.cos(a) * (t < .45 ? .9 + .1 * t : 1)), Math.sin(a) * 1.12 + (t < .15 ? -.12 : 0)]); } const base = m; const seg = 24; m.lathe(pr, seg, [0, 0, 0], (t, a) => [Math.floor(a / 6.2832 * 12 + .01) % 2 ? 1 : .2, 0, 0, 1]); m.box([0, -1.75, 0], [.3, .24, .3], c4('#7a5230')); for (const x of [-.13, .13]) for (const z of [-.13, .13]) m.box([x, -1.4, z], [.012, .55, .012], c4('#444444')); OBJ.ball = { ...m.done(), kind: 2 }; }
  // gece pisti parçaları (a = 3: ışıyan yüzey)
  { const em = (r, g, b) => [r, g, b, 3], st = c4('#5c666e'), dk = c4('#20272c');
    for (const [k, col] of [['rail', em(.1, .75, 1.3)], ['railB', em(1.3, .5, .08)]]) { const m = new Mesh(); m.box([0, .55, 0], [.22, 1.1, 2.12], c4(k === 'rail' ? '#8a9199' : '#a13a2a'), .7); m.box([.115, .93, 0], [.03, .07, 2.12], col); m.box([0, 1.13, 0], [.07, .05, 2.12], col); OBJ[k] = { ...m.done(), gr: .3 }; }
    { const m = new Mesh(); m.lathe([[.17, 0], [.12, .5], [.07, 7.6]], 10, [0, 0, 0], st); m.box([1.75, 7.75, 0], [3.7, .1, .1], st); m.box([3.35, 7.72, 0], [1.05, .13, .42], dk); m.box([3.35, 7.635, 0], [.95, .05, .34], em(2.6, 2.2, 1.6)); m.box([.0, 3.2, 0], [.2, .7, .2], dk); m.box([.11, 3.2, 0], [.02, .5, .1], em(.2, 1.1, 1.5)); OBJ.lamp = { ...m.done(), gr: 0 }; }
    for (const [k, c1, c2] of [['gateA', em(.08, 1.1, 1.8), em(1.6, .15, 1.0)], ['gateB', em(1.8, .15, 1.0), em(.08, 1.1, 1.8)]]) { const m = new Mesh(), P2 = [[-8.4, 0], [-8.4, 4.9], [-6.6, 6.9], [6.6, 6.9], [8.4, 4.9], [8.4, 0]]; const seg = (a, b, w, o, col) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.2)), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L; for (let i = 0; i < n; i++) { const q = t => [a[0] + dx * L * t, a[1] + dy * L * t], p0 = q(i / n), p1 = q((i + 1) / n), nn = [-dy * w, dx * w]; for (const z of [-1, 1]) { const f = [[p0[0] - nn[0], p0[1] - nn[1], z * o], [p1[0] - nn[0], p1[1] - nn[1], z * o], [p1[0] + nn[0], p1[1] + nn[1], z * o], [p0[0] + nn[0], p0[1] + nn[1], z * o]]; z > 0 ? m.quad(f[0], f[1], f[2], f[3], col) : m.quad(f[3], f[2], f[1], f[0], col); } for (const s of [-1, 1]) { const e = [[p0[0] + s * nn[0], p0[1] + s * nn[1], -o], [p1[0] + s * nn[0], p1[1] + s * nn[1], -o], [p1[0] + s * nn[0], p1[1] + s * nn[1], o], [p0[0] + s * nn[0], p0[1] + s * nn[1], o]]; s < 0 ? m.quad(e[0], e[1], e[2], e[3], col) : m.quad(e[3], e[2], e[1], e[0], col); } } };
      for (let i = 0; i < 5; i++) { seg(P2[i], P2[i + 1], .26, .3, dk); seg(P2[i], P2[i + 1], .07, .34, c1); } for (let i = -5; i <= 5; i++) if (i % 2 === 0) seg([i * 1.05 - .5, 6.35], [i * 1.05 + .3, 6.35], .05, .2, c2); seg([-5.9, 6.05], [5.9, 6.05], .05, .2, c2); OBJ[k] = { ...m.done(), gr: 0 }; }
    { const m = new Mesh(), y = em(1.9, .42, .04); m.box([0, .5, .05], [.1, 1.2, .1], st); m.box([0, 1.5, 0], [1.75, 1.15, .1], dk); m.box([0, 2.1, 0], [1.75, .05, .12], y); m.box([0, .9, 0], [1.75, .05, .12], y); const q = (a, b, c, d) => { m.quad(d, c, b, a, y); }; for (const x of [.5, -.05]) for (const z of [-.062, .062]) { const A = [[x + .22, 1.95, z], [x - .1, 1.95, z], [x - .42, 1.5, z], [x - .1, 1.5, z]], B = [[x - .1, 1.5, z], [x - .42, 1.5, z], [x - .1, 1.05, z], [x + .22, 1.05, z]]; for (const f of [A, B]) z < 0 ? q(...f) : m.quad(...f, y); } OBJ.arrowN = { ...m.done(), gr: 0 }; }
  }
  // tak
  for (const [k0, txt, N] of [['archS', 'START'], ['archF', 'FİNİŞ'], ['archS', 'START', 1], ['archF', 'FİNİŞ', 1]]) { const k = k0; const m = new Mesh(), r = hex(k === 'archS' ? '#e0301e' : '#15242a').concat(0), w = N ? [1.6, 1.5, 1.25, 3] : c4('#f6f2e8'); for (const s of [-1, 1]) { m.box([s * 6.2, 2.6, 0], [.9, 5.4, .9], r); m.box([s * 6.2, 1.1, 0], [.95, .5, .95], w); m.box([s * 6.2, 3.9, 0], [.95, .3, .95], w); } m.box([0, 5.6, 0], [13.3, 1.3, .8], r);
    const F = { S: '01111,10000,01110,00001,11110', T: '11111,00100,00100,00100,00100', A: '01110,10001,11111,10001,10001', R: '11110,10001,11110,10010,10001', F: '11111,10000,11110,10000,10000', I: '00100,00000,00100,00100,00100', N: '10001,11001,10101,10011,10001', Ş: '01111,10000,01110,00001,11110', }; const T2 = [...txt].map(ch => F[ch === 'İ' ? 'I' : ch]); T2.forEach((g, gi) => g.split(',').forEach((row, y) => [...row].forEach((b, x) => { if (b === '1') { const px = (T2.length * 6 / 2 - (gi * 6 + x) - 1) * .17; for (const s of [-1, 1]) m.box([s < 0 ? px : -px, 5.6 + (2 - y) * .18, s * .43], [.172, .182, .05], w); } })));
    if (k === 'archF') { m.box([txt.length * 3 * .17 - (4 * 6 + 2) * .17 - .17, 5.6 - .5, -.43], [.17, .14, .05], w); for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) m.box([-5.75 + i * .5, .1 - .06 + 0, j * .5 - .25], [.5, .1, .5], (i + j) % 2 ? w : c4('#111111')); }
    OBJ[k + (N ? 'N' : '')] = { ...m.done(), gr: 0 }; }
}
