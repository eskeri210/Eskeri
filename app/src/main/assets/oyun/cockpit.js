'use strict';
/* ---------- direksiyon kamerası: kabin, pilotun elleri, gösterge ----------
   Araba uzayı: +x sol, +y yukarı, +z ön. Renk kanalı a = malzeme:
   0 mat, 1 parlak, 2 metal, 3 ışıklı, 4 ekran (rg = uv), 5 kumaş, 6 karbon, 7 ön cam (rg = uv), 8 ayna, 9 tulum (r<.5 ana renk) */
const CK = { M: {}, sh: 0, hb: 0, g: 1, dir: 1, k: 0, st: 0, ex: 0, ey: 0, ez: 0, fr: 0 };
const cc = (h, a) => [...hex(h), a || 0];
function tube(m, a, b, r, col, seg, r2) { // iki nokta arası boru
  seg = seg || 8; r2 = r2 === undefined ? r : r2; const z = V.norm(V.sub(b, a)), x = V.norm(V.cross(Math.abs(z[1]) > .9 ? [1, 0, 0] : [0, 1, 0], z)), y = V.cross(z, x), n0 = m.v.length / 10;
  for (let i = 0; i <= seg; i++) { const t = i / seg * 6.28318, n = V.add(V.mul(x, Math.cos(t)), V.mul(y, Math.sin(t))); m.vert(V.add(a, V.mul(n, r)), n, col); m.vert(V.add(b, V.mul(n, r2)), n, col); }
  for (let i = 0; i < seg; i++) { const k = n0 + i * 2; m.tri(k, k + 2, k + 3); m.tri(k, k + 3, k + 1); }
}
function ball(m, c, r, col, seg, sq) { seg = seg || 8; sq = sq || [1, 1, 1]; const n0 = m.v.length / 10, R = seg >> 1; for (let i = 0; i <= R; i++) for (let j = 0; j <= seg; j++) { const a = i / R * Math.PI, b = j / seg * 6.28318, n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; m.vert([c[0] + n[0] * r * sq[0], c[1] + n[1] * r * sq[1], c[2] + n[2] * r * sq[2]], V.norm([n[0] / sq[0], n[1] / sq[1], n[2] / sq[2]]), col); } for (let i = 0; i < R; i++) for (let j = 0; j < seg; j++) { const k = n0 + i * (seg + 1) + j; m.tri(k, k + 1, k + seg + 2); m.tri(k, k + seg + 2, k + seg + 1); } }
const chain = (m, pts, r, col, seg) => { for (let i = 0; i < pts.length - 1; i++) { tube(m, pts[i], pts[i + 1], r[i], col, seg, r[i + 1]); ball(m, pts[i + 1], r[i + 1] * 1.0, col, seg); } ball(m, pts[0], r[0], col, seg); };

function buildCockpit(C) {
  const m = new Mesh(), hw = C.W / 2, wb = hw * .915, wr = hw * .74, H = C.H, B = C.belt, zB = C.ws[0], zT = C.ws[1], ex = hw * .44, o = { ex, ey: H - .235, ez: -.17 };
  const flock = cc('#26282a', 5), dark = cc('#17191a', 5), cage = cc('#e8e4da', 1), carb = cc('#1c1f21', 6), met = cc('#9aa0a2', 2), red = cc('#d8260f', 1), blk = cc('#0c0d0e', 1);
  // göğüs
  const pf = [[zB - .02, B - .03], [zB - .1, B + .012], [.74, B + .03], [.62, B + .034], [.565, B + .012], [.55, B - .06], [.6, B - .3], [.62, B - .5]], w = z => lerp(wb, hw * .93, .4) - .02;
  for (let i = 0; i < pf.length - 1; i++) { const [z0, y0] = pf[i], [z1, y1] = pf[i + 1]; m.quad([w(), y0, z0], [-w(), y0, z0], [-w(), y1, z1], [w(), y1, z1], flock); }
  // gösterge kutusu ve ekranı
  const gy = B - .006, gz = .535; m.box([ex, gy - .005, gz + .05], [.25, .135, .1], carb); m.box([ex, gy + .068, gz + .03], [.27, .012, .16], dark);
  m.quad([ex + .112, gy - .062, gz - .003], [ex - .112, gy - .062, gz - .003], [ex - .112, gy + .055, gz - .004], [ex + .112, gy + .055, gz - .004], [0, 0, 0, 0]);
  { const k = m.v.length - 40; [[0, 1], [.5, 1], [.5, 0], [0, 0]].forEach((u, i) => { m.v[k + i * 10 + 6] = u[0]; m.v[k + i * 10 + 7] = u[1]; m.v[k + i * 10 + 9] = 4; }); }
  // orta konsol: düğmeler, sigortalar, isim plakası
  const cx = -.02; m.box([cx, B - .07, .57], [.27, .2, .07], carb); const pal = ['#e0301e', '#f0b41c', '#2fbf5a', '#2f86e0']; for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) { const x = cx + .1 - k * .05, y = B - .03 - r * .055; m.box([x, y, .532], [.03, .034, .008], blk); if ((r + k) % 3) tube(m, [x, y, .53], [x, y + (k % 2 ? .014 : -.012), .507], .004, met, 6); else ball(m, [x, y, .526], .009, cc(pal[(r * 2 + k) % 4], 3), 8); }
  { const y = B - .135; m.quad([cx + .11, y - .02, .531], [cx - .11, y - .02, .531], [cx - .11, y + .02, .531], [cx + .11, y + .02, .531], [0, 0, 0, 0]); const k = m.v.length - 40; [[.5, .25], [1, .25], [1, .02], [.5, .02]].forEach((u, i) => { m.v[k + i * 10 + 6] = u[0]; m.v[k + i * 10 + 7] = u[1]; m.v[k + i * 10 + 9] = 4; }); }
  m.box([cx, .52, .2], [.2, .22, .8], dark); m.quad([hw * .95, .3, 1], [-hw * .95, .3, 1], [-hw * .95, .3, -1.4], [hw * .95, .3, -1.4], cc('#3a3d3e', 2));
  // tavan, kapılar, arka
  const yr = H - .035; m.quad([wr, yr, zT], [-wr, yr, zT], [-wr, yr, -1], [wr, yr, -1], cc('#8f8f8a', 5)); m.box([0, H - .045, zT + .015], [wr * 2, .05, .05], dark);
  for (const s of [-1, 1]) {
    m.quad([s * (hw - .06), .3, zB], [s * (hw - .06), .3, -1.2], [s * (hw - .075), B - .01, -1.2], [s * (hw - .075), B - .01, zB], carb); m.box([s * (hw - .085), B + .005, -.1], [.07, .035, 2.1], dark);
    tube(m, [s * (hw - .1), .42, .62], [s * (hw - .1), B - .06, -.75], .022, cage); tube(m, [s * (hw - .1), B - .06, .62], [s * (hw - .1), .42, -.75], .022, cage);
    // A direği, takla kafesi
    const a = [s * wb * .985, B - .02, zB - .03], b = [s * wr * .985, H - .04, zT]; chain(m, [a, b], [.03, .028], dark, 8); const a2 = [s * (wb * .93), B - .1, zB - .22], b2 = [s * (wr * .91), H - .075, zT - .06]; chain(m, [[s * (hw - .1), .35, .66], a2, b2, [s * wr * .91, H - .075, -.62], [s * (hw - .1), .4, -.72]], [.021, .021, .021, .021, .021], cage, 10);
    tube(m, V.lerp(a2, b2, .72), [s * wr * .5, H - .075, zT - .07], .017, cage); m.box([s * wr * .72, H - .08, zT - .055], [.1, .05, .05], red); m.box([s * wr * .8, H - .085, -.3], [.06, .055, .4], cc('#2a2d2f', 5));
  }
  tube(m, [wr * .91, H - .075, zT - .06], [-wr * .91, H - .075, zT - .06], .021, cage, 10); tube(m, [wr * .91, H - .075, -.62], [-wr * .91, H - .075, -.62], .021, cage, 10);
  // iç ayna + telsiz
  m.box([-.02, H - .115, zT + .02], [.25, .062, .02], blk); m.quad([.095, H - .14, zT + .008], [-.135, H - .14, zT + .008], [-.135, H - .09, zT + .005], [.095, H - .09, zT + .005], cc('#ffffff', 8));
  // yangın söndürücü, saat
  tube(m, [-.5, .42, .5], [-.2, .42, .5], .055, red, 12); m.box([ex - .26, B + .055, .6], [.09, .045, .04], blk); ball(m, [ex - .26, B + .055, .578], .014, cc('#ff4a1c', 3), 8);
  // kopilot: dizler, yol notu defteri, kollar
  const p = -ex, su = [0, 0, 0, 9], sw = [1, 1, 1, 9], gl2 = cc('#cfcabf', 5); for (const s of [-1, 1]) { chain(m, [[p + s * .13, .56, -.2], [p + s * .12, .69, .3], [p + s * .1, .36, .66]], [.095, .08, .06], su, 10); chain(m, [[p + s * .25, H - .42, -.26], [p + s * .3, .76, -.02], [p + s * .13, .79, .2]], [.062, .052, .04], su, 10); tube(m, [p + s * .165, .784, .158], [p + s * .145, .787, .185], .043, sw, 10); ball(m, [p + s * .115, .795, .225], .045, gl2, 10, [1, .7, 1.15]); for (let f = 0; f < 4; f++) tube(m, [p + s * (.1 - f * .012), .802, .235 + f * .016], [p + s * (.052 - f * .01), .815, .238 + f * .018], .0095, gl2, 6); }
  { const y0 = .765, y1 = .84, z0 = .14, z1 = .38; m.quad([p + .135, y0, z0], [p - .135, y0, z0], [p - .135, y1, z1], [p + .135, y1, z1], [0, 0, 0, 0]); const k = m.v.length - 40; [[.5, 1], [1, 1], [1, .28], [.5, .28]].forEach((u, i) => { m.v[k + i * 10 + 6] = u[0]; m.v[k + i * 10 + 7] = u[1]; m.v[k + i * 10 + 9] = 4; }); }
  o.cab = m.done();
  // ön cam: kir, silecek izi, güneş bandı
  { const g = new Mesh(), N = 6; for (let i = 0; i <= N; i++) for (let j = 0; j <= 1; j++) { const u = i / N, q = 1 - u * 2, Y = lerp(B + .005, H - .035, j); g.vert([q * lerp(wb, wr, j) * .97, Y, lerp(zB - .045, zT + .01, j) - .05 * q * q * (1 - j)], [0, .5, -.86], [u, j, 0, 7]); } for (let i = 0; i < N; i++) { const k = i * 2; g.tri(k, k + 2, k + 3); g.tri(k, k + 3, k + 1); } o.glass = g.done(); }
  // direksiyon (kendi uzayı: xy düzlemi, sürücü -z tarafında)
  { const g = new Mesh(), R = .168, S = 44, n0 = 0, q = 10; const sue = cc('#1a1b1c', 5), yel = cc('#ffd21f', 5); for (let i = 0; i <= S; i++) for (let j = 0; j <= q; j++) { const a = i / S * 6.28318, b = j / q * 6.28318, c = Math.cos(a), s = Math.sin(a), n = [c * Math.cos(b), s * Math.cos(b), Math.sin(b)], r = .0155 + (Math.abs(Math.sin(a * 0 + b)) > 2 ? 1 : 0); g.vert([c * R + n[0] * r, s * R + n[1] * r, n[2] * r], n, Math.abs(a - Math.PI / 2) < .1 ? yel : sue); } for (let i = 0; i < S; i++) for (let j = 0; j < q; j++) { const k = i * (q + 1) + j; g.tri(k, k + q + 1, k + q + 2); g.tri(k, k + q + 2, k + 1); }
    const al = cc('#2b2f31', 2); for (const a of [.12, Math.PI - .12, -Math.PI / 2]) { const c = Math.cos(a), s = Math.sin(a), w2 = a < 0 ? .026 : .02, P2 = (r, w3, z) => [c * r - s * w3, s * r + c * w3, z]; for (const z of [.004, .009]) g.quad(P2(.04, -w2, z + .018), P2(R, -w2 * .8, z), P2(R, w2 * .8, z), P2(.04, w2, z + .018), al); for (const r of [.085, .115]) ball(g, P2(r, 0, .006), .008, blk, 8, [1, 1, .4]); }
    g.lathe([[.001, .0], [.046, .0], [.052, .008], [.052, .03], [.03, .045], [.03, .14]].map(e => [e[0], e[1]]), 20, [0, 0, 0], blk, { ax: 'z' }); g.lathe([[.001, -.002], [.03, -.002], [.031, .002]], 18, [0, 0, 0], cc('#d8260f', 1), { ax: 'z' });
    for (const [x, y, h] of [[.075, .045, '#2fbf5a'], [-.075, .045, '#e0301e'], [.062, -.05, '#f0b41c'], [-.062, -.05, '#2f86e0']]) { g.box([x, y, .008], [.034, .03, .012], blk); ball(g, [x, y, 0], .0105, cc(h, 1), 10, [1, 1, .6]); } o.wheel = g.done(); o.R = R; }
  // sol eldiven, simit merkezine göre: +x dışarı, y simit boyunca, -z sürücü
  for (const s of [1, -1]) { const g = new Mesh(), G1 = cc('#cfcabf', 5), GP = cc('#23262a', 5), G2 = [1, 1, 1, 9], G3 = [0, 0, 0, 9], X = (x, y, z) => [x * s, y, z];
    ball(g, X(.03, -.004, -.016), .036, G1, 14, [.92, 1.28, .82]); ball(g, X(.036, .012, -.03), .024, G3, 12, [.95, 1.25, .62]); ball(g, X(.034, -.038, -.036), .027, GP, 10);
    for (let f = 0; f < 4; f++) { const y = .038 - f * .0235, r = f === 3 ? .0095 : .0112, l = f === 3 ? .85 : 1; chain(g, [X(.041, y, -.012), X(.036, y * 1.02, .02), X(.008, y * 1.03, .033 * l), X(-.017 * l, y, .024), X(-.0245 * l, y * .97, .003)], [r * 1.2, r * 1.12, r, r * .95, r * .82], f % 2 ? G1 : G1, 8); tube(g, X(.0385, y * 1.01, .003), X(.037, y * 1.02, .013), r * 1.24, GP, 8); ball(g, X(.046, y, -.004), r * .95, G3, 8, [.6, .8, 1]); }
    chain(g, [X(.035, .026, -.036), X(.012, .05, -.032), X(-.012, .054, -.018)], [.0155, .0135, .011], G1, 8);
    chain(g, [X(.036, -.036, -.044), X(.044, -.052, -.082)], [.0275, .03], G2, 12); tube(g, X(.0395, -.0435, -.062), X(.041, -.0465, -.07), .0315, G3, 12); o[s > 0 ? 'hl' : 'hr'] = g.done(); }
  o.wrist = [.043, -.05, -.076];
  // kol parçası (z boyunca 0..1) ve vites, el freni kolları
  { const g = new Mesh(); g.lathe([[.6, -.02], [.95, .03], [1.04, .16], [1.0, .32], [1.05, .45], [.98, .6], [1.03, .74], [.95, .9], [.9, 1.0], [.5, 1.02]], 16, [0, 0, 0], (t, a) => Math.abs(a - 1.57) < .42 ? [1, 1, 1, 9] : [0, 0, 0, 9], { ax: 'z' }); o.limb = g.done(); }
  { const g = new Mesh(); g.lathe([[.032, -.24], [.03, -.17], [.011, -.16], [.01, -.03]], 12, [0, 0, 0], met); ball(g, [0, 0, 0], .025, blk, 12, [1, 1.25, 1]); tube(g, [0, -.045, 0], [0, -.035, 0], .014, red, 10); o.lev = g.done(); }
  { const g = new Mesh(); g.lathe([[.014, -.34], [.012, -.09]], 10, [0, 0, 0], met); g.lathe([[.001, .062], [.016, .058], [.0185, .03], [.0185, -.07], [.014, -.09]].reverse(), 12, [0, 0, 0], red); o.brk = g.done(); }
  return o;
}
function initCockpit() {
  P.cab = prog(`in vec3 aP;in vec3 aN;in vec4 aC;uniform mat4 uVP,uM;out vec3 p,n,l;out vec4 c;void main(){vec4 w=uM*vec4(aP,1.);p=w.xyz;n=mat3(uM)*aN;l=aP;c=aC;gl_Position=uVP*w;}`, LIGHT + `in vec3 p,n,l;in vec4 c;out vec4 o;uniform mat4 uIB;uniform vec3 uC1,uC2,uSL,uDirtC;uniform vec4 uBx;uniform vec3 uBy;uniform float uDirt;uniform sampler2D uT;
// güneş ışını camdan mı giriyor, tavana mı çarpıyor
float sunIn(vec3 q){ float t0=(uBy.x-q.y)/max(uSL.y,.02); vec3 r=q+uSL*t0; float roof=smoothstep(.05,-.03,abs(r.x)-uBx.x)*smoothstep(.06,-.03,r.z-uBx.z);
  float tx=(sign(uSL.x)*uBx.y-q.x)/(abs(uSL.x)<.02?.02*sign(uSL.x+1e-5):uSL.x),tz=uSL.z>.02?(uBx.w-q.z)/uSL.z:9.; float ye=q.y+uSL.y*min(tx,tz); return (1.-roof)*smoothstep(uBy.y-.03,uBy.y+.05,ye); }
void main(){ int m=int(c.a+.5); vec3 v=normalize(uCam-p),N=normalize(n); if(dot(N,v)<0.) N=-N; vec3 q=(uIB*vec4(p,1.)).xyz; float S=shadow(p+uSun*2.4,vec3(0));
  if(m==7){ vec2 u=c.rg; float n1=texture(uNoi,u*vec2(1.1,.5)).r,n2=texture(uNoi,u*vec2(5.,2.4)+.3).b,n3=texture(uNoi,u*vec2(11.,5.)).g; float d=uDirt*(.16+.5*smoothstep(.4,.75,n1)+.7*smoothstep(.62,.8,n2)); vec2 a1=(u-vec2(.36,-.06))*vec2(1.55,.75),a2=(u-vec2(.8,-.06))*vec2(1.55,.75); float r1=length(a1),r2=length(a2); float wp=max(smoothstep(.7,.68,r1)*smoothstep(.1,.13,r1),smoothstep(.62,.6,r2)*smoothstep(.1,.13,r2)*step(.0,a2.y)); float ed=smoothstep(.03,.0,abs(r1-.7))*.5+smoothstep(.03,.0,abs(r2-.62))*.4; d=mix(d,d*.1,wp)+ed*uDirt*(.4+n1); d+=uDirt*.25*smoothstep(.16,.0,u.y);
    float g=pow(max(dot(-v,uSun),0.),10.); vec3 col=uDirtC*(uSunC*S*(.16+1.1*g)+amb(vec3(0,1,0))*.8); float a=clamp(d*(.42+.5*g),0.,.8); float gl=S*g*.05; vec3 ex=uSunC*gl; o=vec4(tone(col)*a+ex*.35,a);
    float b=smoothstep(.855,.865,u.y); vec4 tx=texture(uT,vec2(.5+clamp((u.x-.3)/.4,0.,1.)*.5,.02+.23*(1.-(clamp((u.y-.865)/.135,0.,1.))))); vec3 bc=mix(uC1*.35,vec3(.7),(step(.3,u.x)*step(u.x,.7))*tx.r*0.); o=mix(o,vec4(tone(bc*(uSunC*S*.25+amb(vec3(0,1,0))*.5)),1.),b*.94); return; }
  vec3 b=c.rgb,e=vec3(0); float gs=.1,rf=.03; 
  if(m==9){ b=c.r<.5?uC1:uC2; b=mix(b,vec3(dot(b,vec3(.33))),.12); }
  if(m==4){ vec3 t=pow(texture(uT,c.rg).rgb,vec3(2.2)); bool pg=c.r>.5; b=pg?t*.85:vec3(.01); e=pg?t*(uHead*.35):t*(1.1+.5*uHead); gs=pg?.05:.6; }
  if(m==5||m==9){ vec2 w=abs(N.y)>.6?l.xz:(abs(N.x)>abs(N.z)?l.zy:l.xy); float t=texture(uNoi,w*(m==9?3.:7.)).b,f=texture(uNoi,w*31.).g; b*=.72+.3*t+.3*f; vec2 g=texture(uNrm,w*(m==9?1.1:3.)).ba*2.-1.; vec3 tg=normalize(cross(vec3(.01,1,.02),N)); N=normalize(N+(tg*g.x+cross(N,tg)*g.y)*(m==9?.55:.4)); }
  if(m==6){ vec2 w=(abs(N.y)>.6?l.xz:(abs(N.x)>abs(N.z)?l.zy:l.xy))*90.; vec2 i=floor(w); float k=mod(i.x+i.y,4.)<2.?1.:.45; b=vec3(.05,.054,.058)*k; gs=.8; rf=.05; }
  if(m==1){ gs=.8; rf=.05; } if(m==2){ gs=.65; rf=.22; } if(m==3){ e=b*(1.2+uHead*.8); }
  float sun=sunIn(q)*S; float nl=max(dot(N,uSun),0.); float sk=.5+.5*dot(normalize(mat3(uIB)*N),normalize(vec3(0.,.35,.95))); float ao=smoothstep(uBy.y-.62,uBy.y+.12,q.y)*.8+.2;
  vec3 A=mix(uGnd*.6,mix(uHor,uZen,.35),.35+.65*sk)*(.26+.6*sk)*ao; vec3 col=b*(uSunC*nl*sun+A+uSunC*S*.035*ao+vec3(.012,.02,.03)*uHead+lamps(p,N)*(.12+.3*sk)*ao);
  vec3 R=reflect(-v,N); vec3 rl=normalize(mat3(uIB)*R); float win=smoothstep(-.05,.2,rl.y)*smoothstep(.95,.5,rl.y); float F=rf+(1.-rf)*pow(1.-max(dot(N,v),0.),5.); vec3 rs=skyc(R)*win*.7+uGnd*.08; col=mix(col,rs,F*gs);
  if(m==8){ vec3 s=skyc(R); float hz=texture(uNoi,vec2(atan(R.x,R.z)*.8,.4)).r*.14-.05; col=mix(uGnd*.8,s,smoothstep(hz-.02,hz+.03,R.y+.1))*.75; }
  vec3 h=normalize(uSun+v); float sp=max(dot(N,h),0.); col+=uSunC*sun*gs*(pow(sp,m==2?45.:140.)*(m==2?.7:1.6)+pow(sp,14.)*.04)+e; o=vec4(tone(col),1.); }`, ['aP', 'aN', 'aC']);
  const c = CK.cv = document.createElement('canvas'); c.width = 512; c.height = 256; CK.g2 = c.getContext('2d'); CK.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, CK.t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const g = CK.g2; g.fillStyle = '#10181b'; g.fillRect(256, 0, 256, 66); g.fillStyle = '#f7f2e6'; g.font = "italic 900 38px 'Kanit',Arial Black,sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOZ RALLİ', 384, 36);
}
function dash2D(c) { // canlı gösterge ve kopilotun defteri
  const g = CK.g2, W = 256, k = c.gear, v = Math.round(Math.abs(c.sp) * 3.6), r = c.rpm; g.save(); g.fillStyle = '#05080a'; g.fillRect(0, 0, 256, 256); g.scale(.5, 1);
  for (let i = 0; i < 12; i++) { const on = r > .45 + i * .045, col = i < 5 ? '#27d65a' : i < 9 ? '#ffc21a' : '#ff2a12'; g.fillStyle = on && (r < .95 || CK.fr % 4 < 2) ? col : '#1a2226'; g.beginPath(); g.arc(38 + i * 39.6, 22, 14, 0, 7); g.fill(); }
  g.fillStyle = '#16323a'; g.fillRect(20, 46, 472, 26); g.fillStyle = r > .9 ? '#ff3b1c' : '#39d3ff'; g.fillRect(20, 46, 472 * r, 26); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '900 170px Arial Black,Arial,sans-serif'; g.fillText(c.sp < -.5 ? 'R' : Math.abs(c.sp) < .3 ? 'N' : k, 110, 168);
  g.font = '900 104px Arial,sans-serif'; g.fillText(v, 330, 132); g.font = '700 32px Arial,sans-serif'; g.fillStyle = '#8fb3bd'; g.fillText('km/s', 460, 148); g.fillStyle = '#ffd21f'; g.font = '700 46px Arial,sans-serif'; g.fillText(fmt(G.t + G.pen).slice(0, -1), 310, 214); g.fillStyle = '#8fb3bd'; g.font = '700 30px Arial,sans-serif'; g.fillText(Math.round(90 + r * 690) * 10, 450, 216); g.restore();
  const N = G.W.T.notes, key = G.W.st.id + G.ni; if (key !== CK.pg) { CK.pg = key; g.fillStyle = '#f4eed8'; g.fillRect(256, 72, 256, 184); g.strokeStyle = '#b9c7cf'; g.lineWidth = 1.5; for (let y = 106; y < 256; y += 36) { g.beginPath(); g.moveTo(262, y); g.lineTo(506, y); g.stroke(); } g.textAlign = 'left'; g.font = "700 30px 'Saira Condensed',Arial,sans-serif"; for (let i = 0; i < 5; i++) { const n = N[G.ni + i]; if (!n) break; g.fillStyle = i ? '#1c2a44' : '#d8260f'; g.fillText((i ? '' : '› ') + (n.kind === 'z' ? 'Tümsek !' : (n.dir > 0 ? 'Sağ ' : 'Sol ') + n.sev) , 272, 92 + i * 36); g.fillStyle = '#7a8088'; g.fillText(Math.round(n.i * DS / 10) * 10 + ' m', 420, 92 + i * 36); } }
  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, CK.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, CK.cv);
}
/* matris yardımcıları */
const basis = (x, y, z, p) => new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]);
const mixM = (a, b, t) => { const c = k => [lerp(a[k], b[k], t), lerp(a[k + 1], b[k + 1], t), lerp(a[k + 2], b[k + 2], t)], y = V.norm(c(4)); let z = c(8); z = V.norm(V.sub(z, V.mul(y, V.dot(z, y)))); return basis(V.cross(y, z), y, z, c(12)); };
const invR = m => { const a = [m[0], m[1], m[2]], b = [m[4], m[5], m[6]], c = [m[8], m[9], m[10]], p = [m[12], m[13], m[14]]; return new Float32Array([a[0], b[0], c[0], 0, a[1], b[1], c[1], 0, a[2], b[2], c[2], 0, -V.dot(a, p), -V.dot(b, p), -V.dot(c, p), 1]); };
const limbM = (a, b, r, up) => { const d = V.sub(b, a), L = Math.hypot(...d), z = V.mul(d, 1 / L), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return basis(V.mul(x, r), V.mul(y, r), V.mul(z, L), a); };
function elbow(S, W, a, b, pole) { let d = V.sub(W, S), L = Math.hypot(...d); const n = V.mul(d, 1 / L); L = Math.min(L, (a + b) * .995); const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), q = V.norm(V.sub(pole, V.mul(n, V.dot(pole, n)))); return V.add(S, V.add(V.mul(n, x), V.mul(q, h))); }
function cockStep(c, dt, inp) { // el, kol ve baş hareketi
  CK.st += (c.st - CK.st) * Math.min(1, dt * 24); if (c.gear !== CK.g) { CK.dir = c.gear > CK.g ? 1 : -1; CK.g = c.gear; if (Math.abs(c.sp) > 1 && !CK.hbOn) CK.sh = .5; } CK.sh = Math.max(0, CK.sh - dt); CK.hbOn = !!inp.hb; CK.hb += ((inp.hb ? 1 : 0) - CK.hb) * Math.min(1, dt * 13);
  const lat = clamp(c.w * c.sp * .0016, -.03, .03), lon = clamp(-(c.bpT || 0) * .35, -.03, .03); CK.ex += (lat - CK.ex) * Math.min(1, dt * 6); CK.ez += (-lon - CK.ez) * Math.min(1, dt * 6); const v = Math.abs(c.sp), b = Math.min(1, v / 25) * (c.air > .05 ? 0 : 1) * (c.off ? 1.7 : 1); CK.ey += ((vnoise(G.now * 11, 3) - .5) * .011 * b - clamp(c.vy, -4, 4) * .0015 - CK.ey) * Math.min(1, dt * 18); CK.fr++;
}
function cockCam(c) {
  const o = CK.M[c.C.id] || (CK.M[c.C.id] = buildCockpit(c.C)), m = mats(c).b, sk = G.shake * .05, q0 = camP(3), F0 = G.free || { a: 0, h: 0, d: 1 }, q = { d: q0.d * F0.d, h: q0.h, a: q0.a + F0.a, p: q0.p + F0.h, f: q0.f }, look = clamp(CK.st * .2 + c.w * .1, -.34, .34) + q.a, X = clamp((1 - q.d) * .22, -.2, .12), Y = clamp(q.h * .2, -.12, .07), e = M.pt(m, [o.ex + CK.ex + rnd() * sk, o.ey + Y + CK.ey + rnd() * sk, o.ez + X + CK.ez]), a = -.165 + q.p, t = M.pt(m, [o.ex + CK.ex - Math.sin(look) * 5, o.ey + Y + CK.ey * .3 + Math.sin(a) * 5, o.ez + X + Math.cos(look) * 5]);
  return { e, t, fov: 1.13 + q.f + Math.abs(c.sp) * .0012, r: (c.roll + c.br) * -.55 + CK.ex * .8, near: .05, cock: 1 };
}
function cockDraw(U, c, mb) {
  const o = CK.M[c.C.id], C = c.C, hw = C.W / 2, ib = invR(mb), sl = [ib[0] * U.uSun[0] + ib[4] * U.uSun[1] + ib[8] * U.uSun[2], ib[1] * U.uSun[0] + ib[5] * U.uSun[1] + ib[9] * U.uSun[2], ib[2] * U.uSun[0] + ib[6] * U.uSun[1] + ib[10] * U.uSun[2]], pc = paintOf(C.id); if (CK.fr % 3 === 0 || !CK.pg) dash2D(c);
  const L6 = [[0, 3, 0], [1, 3, 3], [2, 4, 6]]; gl.useProgram(P.cab.p); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, CK.t); P.cab.set(U); P.cab.set({ uT: 6, uIB: ib, uSL: sl, uBx: [hw * .74, hw * .85, C.ws[1], C.ws[0]], uBy: [C.H - .03, C.belt, 0], uC1: hex(pc[1]), uC2: hex(pc[2]), uDirt: c.dirt }); gl.disable(gl.CULL_FACE);
  const D = (q, m) => { P.cab.set({ uM: M.mul(mb, m) }); attr(q.vb, 10, L6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, 0); }, I = basis([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]);
  D(o.cab, I); const ti = .4, ct = Math.cos(ti), sn = Math.sin(ti), th = CK.st * 1.4, wp = [o.ex, o.ey - .292, .345], c1 = Math.cos(th), s1 = Math.sin(th), Wb = M.mul(basis([1, 0, 0], [0, ct, sn], [0, -sn, ct], wp), basis([c1, s1, 0], [-s1, c1, 0], [0, 0, 1], [0, 0, 0])); D(o.wheel, Wb); tube;
  // kollar: vites yukarı çekilir, aşağı itilir; el freni çekilir
  const T = .5 - CK.sh, on = CK.sh > 0 ? smooth(0, .13, T) * (1 - smooth(.29, .5, T)) : 0, pull = CK.sh > 0 ? smooth(.13, .19, T) * (1 - smooth(.25, .33, T)) * CK.dir : 0, la = -.1 - pull * .24, lp = [.135, C.belt - .035, .3], hp = [.045, C.belt - .02, .33], ha = -.1 - CK.hb * .24;
  const piv = (p, a, h) => { const y = [0, Math.cos(a), Math.sin(a)], z = [0, -Math.sin(a), Math.cos(a)]; return basis([1, 0, 0], y, z, V.add([p[0], p[1] - h, p[2]], V.mul(y, h))); }, Lm = piv(lp, la, .24), Hm = piv(hp, ha, .34); D(o.lev, Lm); D(o.brk, Hm);
  // eller
  const grip = s => M.mul(Wb, basis([1, 0, 0], [0, 1, 0], [0, 0, 1], [s * o.R, .012, 0])), lh = grip(1); let rh = grip(-1); const onL = (Q, dy) => { const y = [Q[4], Q[5], Q[6]]; let x = [.62, 0, .78]; x = V.norm(V.sub(x, V.mul(y, V.dot(x, y)))); return basis(x, y, V.cross(x, y), [Q[12] + y[0] * dy, Q[13] + y[1] * dy, Q[14] + y[2] * dy]); };
  if (CK.hb > .02) rh = mixM(rh, onL(Hm, -.01), smooth(0, .45, CK.hb)); else if (on > 0) { rh = mixM(rh, onL(Lm, .0), on); rh[13] += Math.sin(on * Math.PI) * .035; }
  D(o.hl, lh); D(o.hr, rh); const sy = o.ey - .3, sz = o.ez - .06; for (const [s, h] of [[1, lh], [-1, rh]]) { const w = M.pt(h, [o.wrist[0] * s, o.wrist[1], o.wrist[2]]), S = [o.ex + s * .235, sy, sz], E = elbow(S, w, .29, .265, [s * .6, -1, -.3]), up = [s * .3, 1, -.2]; D(o.limb, limbM(S, E, .054, up)); D(o.limb, limbM(E, w, .039, up)); }
  gl.enable(gl.CULL_FACE);
}
function cockGlass(U, c, mb) { const o = CK.M[c.C.id]; gl.useProgram(P.cab.p); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, CK.t); P.cab.set({ uM: mb, uDirt: Math.max(.12, c.dirt) , uDirtC: U.uDC }); attr(o.glass.vb, 10, [[0, 3, 0], [1, 3, 3], [2, 4, 6]]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.glass.ib); gl.drawElements(gl.TRIANGLES, o.glass.n, gl.UNSIGNED_INT, 0); }
