'use strict';
/* Bütün sesler burada üretilir, dosya yok. */
const AU = { on: false };
function audioInit() {
  if (AU.ctx) { if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { }); return; }
  const X = window.AudioContext || window.webkitAudioContext; if (!X) return; const c = AU.ctx = new X(); AU.on = true;
  const g = (v, to) => { const n = c.createGain(); n.gain.value = v; n.connect(to); return n; };
  AU.master = g(SV.set.ses ? .8 : 0, c.destination); AU.fx = g(1, AU.master); AU.mus = g(0, AU.master);
  const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.nb = nb;
  const sh = c.createWaveShaper(), cu = new Float32Array(257); for (let i = 0; i < 257; i++) cu[i] = Math.tanh((i / 128 - 1) * 2.6); sh.curve = cu;
  AU.eg = g(0, AU.fx); AU.ef = c.createBiquadFilter(); AU.ef.type = 'lowpass'; AU.ef.frequency.value = 600; AU.ef.Q.value = 1.2; sh.connect(AU.ef); AU.ef.connect(AU.eg);
  AU.os = [['sawtooth', .5, .5], ['square', 1, .26], ['sawtooth', 1.503, .2], ['triangle', .25, .55]].map(([t, m, v]) => { const o = c.createOscillator(); o.type = t; o.connect(g(v, sh)); o.start(); return [o, m]; });
  const noise = (type, f, q) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const n = g(0, AU.fx); s.connect(b); b.connect(n); s.start(); return [n, b]; };
  AU.grv = noise('bandpass', 900, .6); AU.sld = noise('bandpass', 1700, 1.4); AU.wnd = noise('lowpass', 420, .4);
  AU.step = 0; AU.next = c.currentTime + .1;
}
const setG = (n, v, t) => n.gain.setTargetAtTime(v, AU.ctx.currentTime, t || .06);
function carAudio(c, th, act) {
  if (!AU.ctx) return; const f = 38 + c.rpm * 150; for (const [o, m] of AU.os) o.frequency.setTargetAtTime(f * m * 2, AU.ctx.currentTime, .025);
  AU.ef.frequency.setTargetAtTime((300 + c.rpm * 1500 + th * 1300) * (G.cam === 3 ? .62 : 1), AU.ctx.currentTime, .05); setG(AU.eg, act * (.1 + .1 * th + c.rpm * .06)); const v = Math.min(1, Math.abs(c.sp) / 35), gr = c.air > .05 ? 0 : 1;
  setG(AU.grv[0], act * v * (G.cam === 3 ? .34 : .22) * gr * (c.off ? 1.6 : G.W.st.pist ? .4 : 1)); AU.grv[1].frequency.setTargetAtTime(500 + v * 900, AU.ctx.currentTime, .1); setG(AU.sld[0], act * Math.min(.3, Math.max(0, c.slip - 1.5) * (G.W.st.pist ? .085 : .045)) * gr); setG(AU.wnd[0], act * v * v * .25);
  if (c.shift && act > .5) pop(.09, 900);
}
function pop(v, f, d) { if (!AU.ctx) return; const c = AU.ctx, s = c.createBufferSource(); s.buffer = AU.nb; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8; const g = c.createGain(), t = c.currentTime; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + (d || .13)); s.connect(b); b.connect(g); g.connect(AU.fx); s.start(t, Math.random()); s.stop(t + (d || .13) + .02); }
function tone(f, d, v, type, when, to) { if (!AU.ctx) return; const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), t = when || c.currentTime; o.type = type || 'square'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(to || AU.fx); o.start(t); o.stop(t + d + .03); return o; }
const ui = () => { pop(.12, 2400, .05); tone(520, .07, .05, 'triangle'); };
function musicTick() {
  if (!AU.ctx || AU.ctx.state !== 'running') return; const c = AU.ctx, sp = 60 / 126 / 4; if (AU.next < c.currentTime - .5) AU.next = c.currentTime + .05; if (AU.mus.gain.value < .004) { AU.next = c.currentTime + .05; return; }
  const ro = [45, 45, 41, 43], mt = n => 440 * Math.pow(2, (n - 69) / 12), ar = [0, 7, 12, 15, 12, 7, 10, 12, 0, 7, 12, 14, 12, 7, 5, 7];
  while (AU.next < c.currentTime + .16) {
    const s = AU.step % 16, bar = (AU.step >> 4) % 8, r = ro[bar % 4], t = AU.next; AU.step++; AU.next += sp;
    if (s % 4 === 0) { const o = tone(130, .22, .7, 'sine', t, AU.mus); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .1); }
    const nz = (v, f, d) => { const q = c.createBufferSource(); q.buffer = AU.nb; const b = c.createBiquadFilter(); b.type = 'highpass'; b.frequency.value = f; const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); q.connect(b); b.connect(g); g.connect(AU.mus); q.start(t, Math.random()); q.stop(t + d); };
    if (s % 8 === 4) nz(.32, 1500, .15); if (s % 2 === 0) nz(s % 4 === 2 ? .15 : .06, 7500, .05);
    if (s % 4 !== 0) tone(mt(r - 12), .15, .3, 'sawtooth', t, AU.mus); if (bar > 1) tone(mt(r + 12 + ar[s]), .2, .075, 'square', t, AU.mus); if (s === 0) for (const k of [0, r === 45 ? 3 : 4, 7]) tone(mt(r + 12 + k), 1.7, .06, 'sawtooth', t, AU.mus);
  }
}
function say(t) { if (!SV.set.kopilot || !SV.set.ses ) return; if (window.TozAndroid) { try { TozAndroid.say(t); } catch (e) { } return; } if (!window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = 'tr-TR'; u.rate = 1.35; const v = speechSynthesis.getVoices().find(x => /^tr/i.test(x.lang)); if (!v && speechSynthesis.getVoices().length) return; if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }
