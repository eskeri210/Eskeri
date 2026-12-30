'use strict';
/* ---------- matematik ---------- */
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
};
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const angDiff = a => Math.atan2(Math.sin(a), Math.cos(a));
const M = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  persp(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  },
  ortho(r, t, n, f) {
    return new Float32Array([1 / r, 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  },
  look(e, c, up) {
    const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]);
  },
  // araç: +z ön, +y yukarı, +x sol
  car(p, yaw, pitch, roll) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(-pitch), sp = Math.sin(-pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    const R = (x, y, z) => {
      const x1 = x * cr - y * sr, y1 = x * sr + y * cr;
      const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp;
      return [x1 * cy + z2 * sy, y2, -x1 * sy + z2 * cy];
    };
    const a = R(1, 0, 0), b = R(0, 1, 0), c = R(0, 0, 1);
    return new Float32Array([a[0], a[1], a[2], 0, b[0], b[1], b[2], 0, c[0], c[1], c[2], 0, p[0], p[1], p[2], 1]);
  },
  local(x, y, z, yaw, spin, sc) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), c = Math.cos(spin), s = Math.sin(spin), k = sc || 1;
    return new Float32Array([cy * k, 0, -sy * k, 0, sy * s, c, cy * s, 0, sy * c, -s, cy * c, 0, x, y, z, 1]);
  },
  pt: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]
};
function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const H2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function vnoise(x, y) {
  const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(H2(a, b), H2(a + 1, b), u), lerp(H2(a, b + 1), H2(a + 1, b + 1), u), v);
}
const fbm = (x, y, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s; };

/* ---------- WebGL ---------- */
const cv = document.getElementById('c');
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });

const COMMON = `#version 300 es
precision highp float; precision highp int; precision mediump sampler2DShadow;
`;
const LIGHT = `
uniform vec3 uCam,uSun,uSunC,uZen,uHor,uGnd,uFog; uniform vec4 uFogP; uniform float uTime;
uniform mat4 uShM; uniform highp sampler2DShadow uSh; uniform sampler2D uNoi;
uniform vec3 uHP,uHD; uniform float uHead,uNq; uniform sampler2D uNrm;
// normal map: rg = çakıl, ba = kaya. Üç yönden izdüşüm, dik yüzeylerde uzamaz
vec3 rockN(vec3 p,vec3 n,float s){ vec3 w=n*n; w*=w; w/=w.x+w.y+w.z; vec2 x=texture(uNrm,p.zy*s).ba*2.-1.,y=texture(uNrm,p.xz*s).ba*2.-1.,z=texture(uNrm,p.xy*s).ba*2.-1.; return vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z.x,z.y,0.)*w.z; }
// süzülen bulut gölgesi: iki katman, birbirini büken gürültü
float clouds(vec3 p){ if(uNq<.5) return 1.; vec2 q=(p.xz-uSun.xz/max(uSun.y,.3)*p.y)*.0021+uTime*vec2(.0052,.0031); vec4 a=texture(uNoi,q); float n=texture(uNoi,q*2.3+(a.xw-.5)*.35).r*.45+a.r*.55; return mix(1.,.36,smoothstep(.5,.62,n)); }
float shadow0(vec3 p,vec3 n);
float shadow(vec3 p,vec3 n){ return shadow0(p,n)*clouds(p); }
float shadow0(vec3 p,vec3 n){
  vec4 q=uShM*vec4(p+n*.09,1.); vec3 s=q.xyz*.5+.5;
  float e=max(abs(q.x),abs(q.y)); if(e>.98||s.z>1.) return 1.;
  float t=1./float(textureSize(uSh,0).x); s.z-=.0011;
  float r=texture(uSh,s+vec3(-.6,-.9,0)*t)+texture(uSh,s+vec3(.9,-.5,0)*t)+texture(uSh,s+vec3(.5,.9,0)*t)+texture(uSh,s+vec3(-.9,.6,0)*t);
  return mix(r*.25,1.,smoothstep(.8,.98,e));
}
vec3 skyc(vec3 d){
  float y=d.y; vec3 c=mix(uHor,uZen,pow(clamp(y,0.,1.),.55));
  c=mix(c,uGnd*.7,smoothstep(.02,-.25,y));
  float s=max(dot(d,uSun),0.); c+=uSunC*(pow(s,6.)*.09+pow(s,60.)*.18); return c;
}
vec3 fogit(vec3 c,vec3 p){
  vec3 v=p-uCam; float l=length(v); v/=l;
  float f=1.-exp(-pow(l*uFogP.x,1.35)); f*=uFogP.y;
  if(uNq>.5){ vec2 q=p.xz*.0047+uTime*vec2(.006,.0035); float n=texture(uNoi,q).r*.6+texture(uNoi,q*2.9-uTime*.004).a*.4; f*=.72+.56*n; f+=uFogP.z*smoothstep(.42,.68,n)*(1.-exp(-l*.03))*smoothstep(14.,-3.,p.y-uCam.y); f=min(f,.97); }
  float s=max(dot(v,uSun),0.); vec3 fc=mix(uFog,uFog*.75+uSunC*.22,pow(s,5.));
  return mix(c,fc,clamp(f,0.,1.));
}
uniform sampler2D uLM; uniform vec4 uLMB; uniform float uLMk;
vec3 lampRaw(vec2 q){ vec3 c=texture(uLM,(q-uLMB.xy)*uLMB.zw).rgb; return c*c*1.35+c*.32; }
vec3 lamps(vec3 p,vec3 n){ if(uLMk<.5) return vec3(0); return lampRaw(p.xz)*(.42+.58*max(n.y,0.))*1.9; }
vec3 headO(vec3 p,vec3 n);
vec3 heads(vec3 p,vec3 n){ return headO(p,n)+lamps(p,n); }
vec3 headO(vec3 p,vec3 n){
  if(uHead<.01) return vec3(0); vec3 v=p-uHP; float l=length(v); v/=l;
  float a=dot(v,uHD); float k=smoothstep(.80,.985,a)*1.25+smoothstep(.35,.95,a)*.16;
  return vec3(1.,.93,.78)*uHead*k*(.35+.65*max(dot(n,-v),0.))*82./(17.+l*.4+l*l*.022);
}
vec3 amb(vec3 n){ return mix(uGnd,mix(uHor,uZen,.55),n.y*.5+.5); }
vec3 tone(vec3 c){ c=max(c,0.)*.64; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
`;
function prog(vs, fs, attrs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t); gl.shaderSource(o, COMMON + s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) + '\n' + s.slice(0, 200));
    gl.attachShader(p, o);
  }
  attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
  return {
    p, u, set(o) {
      for (const k in o) {
        const a = u[k]; if (!a) continue; const v = o[k];
        switch (a[1]) {
          case gl.FLOAT: gl.uniform1f(a[0], v); break;
          case gl.FLOAT_VEC2: gl.uniform2fv(a[0], v); break;
          case gl.FLOAT_VEC3: gl.uniform3fv(a[0], v); break;
          case gl.FLOAT_VEC4: gl.uniform4fv(a[0], v); break;
          case gl.FLOAT_MAT4: gl.uniformMatrix4fv(a[0], false, v); break;
          default: gl.uniform1i(a[0], v);
        }
      }
    }
  };
}

const P = {};
function initPrograms() {
  /* zemin + yol */
  P.ter = prog(`in vec3 aP;in vec3 aN;in vec3 aR;uniform mat4 uVP;out vec3 p,n,r;void main(){p=aP;n=aN;r=aR;gl_Position=uVP*vec4(aP,1.);}`,
    LIGHT + `in vec3 p,n,r;out vec4 o;
uniform vec3 uG1,uG2,uRk,uSo,uRd; uniform float uRoad,uSnow,uWet,uRip,uAsf;uniform vec4 uNP;uniform vec3 uNC;
void main(){
  vec3 N=normalize(n); vec2 q=p.xz; float dist=length(p-uCam); vec2 wp=uNq>.5?(texture(uNoi,q*.0019).ra-.5)*.55+(texture(uNoi,q*.013).ar-.5)*.07:vec2(0);
  vec4 a=texture(uNoi,q*.0061+wp),b=texture(uNoi,q*.047+a.xy*.2),c=texture(uNoi,q*.31);
  float dd=exp(-dist*.02); float sl=1.-N.y; vec3 col; float spec=0.; float glz=0.,asf=0.; vec3 em=vec3(0);
  float bx=0.,bz=0.; if(dist<70.&&uNq<.5){ bx=texture(uNoi,(q+vec2(.05,0))*.31).b-c.b; bz=texture(uNoi,(q+vec2(0,.05))*.31).b-c.b; }
  vec3 soil=uSo*(.72+.45*b.r+.25*(c.g-.5));
  vec3 gr=mix(uG1,uG2,smoothstep(.3,.7,a.r+.35*(b.r-.5)))*(.62+.5*c.r+.3*b.a);
  vec3 rk=uRk*(.55+.55*b.g+.35*texture(uNoi,vec2(p.x+p.z,p.y*3.)*.05).r);
  if(uNq>.5){ float ly=p.y*.55+(b.a-.5)*3.2+(a.a-.5)*7.; float bd=texture(uNoi,vec2(.37,ly*.031)).r; rk*=.62+.85*smoothstep(.28,.72,bd); rk=mix(rk,rk*vec3(1.16,.9,.74),smoothstep(.55,.7,texture(uNoi,vec2(.81,ly*.017)).a)); gr*=.78+.5*smoothstep(.3,.7,a.a); gr=mix(gr,soil,smoothstep(.56,.7,b.a*.55+a.r*.5)*.55); }
  float rkm=smoothstep(.2,.42,sl+.16*(b.r-.5));
  col=mix(gr,rk,rkm);
  if(uSnow>.5){ float s=smoothstep(.5,.28,sl+.2*(b.r-.5)); col=mix(rk,vec3(.86,.91,.98)*(.86+.16*b.r+.05*c.g),s); }
  if(uRoad>.5){
    float u=r.x,au=abs(u)+(b.r-.5)*2.2;
    vec4 f=texture(uNoi,q*.83+b.xy*.1); float ps=smoothstep(.35,.75,b.a+.3*(a.a-.5)); vec3 rd=uRd*(.62+.5*b.r+(.16+.3*ps)*(f.b-.42)+.1*ps*(c.b-.4)+.12*(c.g-.5)*dd+.2*(a.r-.5)); if(uNq<.5){ bx=bx*.12*ps+(texture(uNoi,(q+vec2(.02,0))*.83+b.xy*.1).b-f.b)*(.15+.5*ps)*step(dist,70.); bz=bz*.12*ps+(texture(uNoi,(q+vec2(0,.02))*.83+b.xy*.1).b-f.b)*(.15+.5*ps)*step(dist,70.); } if(uSnow>.5){bx*=.35;bz*=.35;rd=mix(rd,uRd*(.8+.3*b.r),.7);}
    float ru=min(abs(u-.85+.35*(a.g-.5)),abs(u+.85+.35*(a.g-.5)));
    float rut=smoothstep(.55,.1,ru); rd*=1.-.24*rut;
    rd=mix(rd,uRd*1.14*(.8+.35*f.b),smoothstep(.6,0.,abs(abs(u)-2.3+.5*(b.g-.5)))*.45);
    float mid=smoothstep(.5,.05,abs(u))*smoothstep(.45,.62,a.a+.3*(b.r-.5)); rd=mix(rd,gr*.8,mid*.6*(1.-uSnow));
    float e=smoothstep(3.4,4.8,au); col=mix(rd,mix(soil,col,smoothstep(4.6,6.8,au)),e);
    if(uAsf>.5){ float g1=texture(uNoi,q*1.3).g,g2=texture(uNoi,q*.55).b; float U=abs(u); col=vec3(.052,.056,.066)*(.75+.35*b.r+.35*g1+.25*g2)*(1.-.22*rut); 
      float wx=fwidth(u)+.01; float ln=1.-smoothstep(.07,.07+wx,abs(U-4.55)); ln=max(ln,(1.-smoothstep(.06,.06+wx,U))*step(.5,fract(r.y/7.))); col=mix(col,vec3(.62,.63,.6)*(.8+.3*b.r),ln*.9);
      float kb=smoothstep(.009,.014,abs(r.z))*smoothstep(4.72,4.76,U)*smoothstep(5.62,5.58,U); col=mix(col,step(.5,fract(r.y/3.))>.5?vec3(.62,.03,.02):vec3(.72),kb);
      col=mix(col,vec3(.13,.135,.14)*(.7+.5*b.g),smoothstep(5.62,5.66,U)); float led=smoothstep(.075,.03,abs(U-5.72)); em=led*mix(vec3(.05,.9,1.7),vec3(1.8,.4,.04),smoothstep(.009,.014,abs(r.z)))*1.5; e=0.; asf=1.; }
    float pud=uWet*smoothstep(.55,.66,a.a*.5+b.a*.5)*(1.-e)*(.35+.65*rut);
    glz=pud; col*=1.-.55*pud; bx*=1.-pud; bz*=1.-pud;
    spec=uWet*.25*(1.-e)+uSnow*.25*rut;
  } else { float d=r.x; col=mix(mix(soil,gr,.25),col,smoothstep(7.,13.,d+(b.r-.5)*7.)); if(uSnow>.5) col=mix(vec3(.84,.89,.96)*(.85+.2*b.r),col,smoothstep(6.,14.,d)); }
  if(uNq>.5&&uRoad<.5&&uRip>.01){ bx*=.3; bz*=.3; }
  if(uRip>.01&&uNq>.5&&dist<120.){ float of=uRoad>.5?smoothstep(4.2,6.5,abs(r.x)):1.; vec2 rd2=vec2(.83,.56); float ph=dot(q,rd2)*4.6+(b.r-.5)*9.+(a.r-.5)*30.; float am=uRip*of*smoothstep(.3,.5,b.a*.5+a.r*.5)*exp(-dist*.022)*(1.-rkm); float cs=cos(ph)+.35*cos(ph*2.+1.); bx+=rd2.x*cs*.34*am; bz+=rd2.y*cs*.34*am; col*=1.+.2*sin(ph)*am; }
  vec3 nm=vec3(0); float cav=1.;
  if(uNq>.5&&dist<95.){ float nd=exp(-dist*.012)*smoothstep(95.,70.,dist); float onR=uRoad>.5?1.-smoothstep(3.6,5.6,abs(r.x)):0.;
    vec2 g1=texture(uNrm,q*.36).rg*2.-1., g2=texture(uNrm,vec2(q.y,-q.x)*.137+.37).rg*2.-1.; g2=vec2(-g2.y,g2.x);
    float mx=smoothstep(.35,.65,b.a); vec2 gv=mix(g1,g2,.35+.3*mx); float gk=mix(.42,.95,onR)*(.55+.75*mx);
    if(uSnow>.5){ vec2 s1=texture(uNrm,q*.043+.2).rg*2.-1.; gv=s1*.2+g2*.13+g1*.16*onR; gk=.9; }
    if(asf>.5) gk=.16; gv*=gk*(1.-rkm*(1.-onR))*(1.-glz); nm=vec3(gv.x,0.,gv.y); cav=1.-.5*min(1.,dot(gv,gv)*1.1)*nd;
    if(rkm>.02&&onR<.9) nm+=rockN(p,N,.17)*1.35*rkm*(1.-onR);
    nm*=nd; if(uRip<.01||uRoad>.5){ float kp=uRip>.01?smoothstep(4.2,6.5,abs(r.x)):0.; bx*=kp; bz*=kp; } spec+=.05*onR*(1.-uSnow); }
  N=normalize(N+vec3(-bx,0,-bz)*1.6*dd+nm); col*=cav;
  vec3 vd=normalize(uCam-p); float sh=shadow(p,normalize(n)); float nl=max(dot(N,uSun),0.);
  vec3 L=uSunC*nl*sh+amb(N)*(.75+.25*b.r)+headO(p,N)+lamps(p,N)*(.3+.7*sh);
  vec3 h=normalize(uSun+vd); col*=L;
  col+=uSunC*sh*pow(max(dot(N,h),0.),40.)*spec;
  if(glz>.01){ vec3 R=reflect(-vd,normalize(vec3(bx*.2,1.,bz*.2))); float F=.05+.95*pow(1.-max(vd.y,0.),4.); col=mix(col,skyc(R),glz*clamp(F*1.3+.08,0.,1.)); }
  if(asf>.5){ vec3 R=reflect(-vd,normalize(N+vec3(0,.6,0))); float F=.04+.5*pow(1.-max(dot(vd,N),0.),4.); col+=(lampRaw(p.xz+R.xz*7.)*.9+skyc(R)*.35)*F*(.6+.6*b.r); }
  if(uNC.r+uNC.g+uNC.b>.01){ vec2 d=p.xz-uNP.xy; vec2 c2=max(abs(vec2(d.x*uNP.w-d.y*uNP.z,d.x*uNP.z+d.y*uNP.w))-vec2(.5,1.6),0.); em+=uNC*exp(-dot(c2,c2)*3.4)*(.55+.5*b.r); }
  col+=em;
  if(uSnow>.5){ float g=texture(uNoi,q*1.7).g; col+=uSunC*sh*smoothstep(.93,1.,g)*.5*dd; }
  o=vec4(tone(fogit(col,p)),1.);
}`, ['aP', 'aN', 'aR']);

  /* yapraklı kartlar */
  const folV = (sh) => `in vec3 aP;in vec3 aN;in vec2 aU;in vec4 aI;in vec4 aJ;uniform mat4 uVP;uniform float uTime2;uniform vec4 uCell;uniform sampler2D uNoi;out vec3 p,n;out vec2 t;out float k,k0;
void main(){float c=cos(aJ.x),s=sin(aJ.x);vec3 q=aP*vec3(aI.w*aJ.w,aI.w,aI.w*aJ.w);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);
q.xz+=vec2(sin(uTime2*1.7+aI.x*.3),cos(uTime2*1.3+aI.z*.3))*.022*q.y*(.4+.6*aP.y);
float gu=textureLod(uNoi,aI.xz*.011-uTime2*vec2(.05,.03),0.).r;gu=smoothstep(.38,.72,gu);q.xz+=vec2(.8,.5)*gu*q.y*aP.y*(aI.w<2.?.55:.055);k0=gu;
p=q+aI.xyz;n=normalize(vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c));t=uCell.xy+vec2((aJ.z+aU.x)*uCell.z,aU.y*uCell.w);k=aJ.y;gl_Position=uVP*vec4(p,1.);}`;
  const fa = ['aP', 'aN', 'aU', 'aI', 'aJ'];
  P.fol = prog(folV(), LIGHT + `in vec3 p,n;in vec2 t;in float k,k0;out vec4 o;uniform sampler2D uT;uniform vec3 uTint;uniform float uFade;
void main(){ vec4 c=texture(uT,t); float dist=length(p-uCam); float a=c.a; a=(a-.38)/max(fwidth(a),.001)+.5; if(uFade>0.) a*=1.-smoothstep(uFade*.7,uFade,dist); if(a<.3) discard;
  vec3 col=pow(c.rgb/max(c.a,.02),vec3(2.2))*uTint*(.75+.5*k)*(1.+.28*k0); if(uNq>.5) col*=.7+.6*texture(uNoi,p.xz*.012).r; vec3 N=normalize(n);
  float sh=shadow(p,vec3(0,1,0)*2.); vec3 vd=normalize(p-uCam); float w=max(dot(N,uSun)*.55+.45,0.);
  float tr=pow(max(dot(vd,uSun),0.),4.)*.6; vec3 L=uSunC*sh*(w+tr*vec3(.9,1.,.4))*.85+amb(N)*.95+heads(p,-vd);
  o=vec4(tone(fogit(col*L,p)),clamp(a,0.,1.)); }`, fa);
  P.folS = prog(folV(), `in vec3 p,n;in vec2 t;in float k;uniform sampler2D uT;void main(){if(texture(uT,t).a<.45)discard;}`, fa);

  /* renkli nesneler (kaya, ev, seyirci...) */
  const objV = `in vec3 aP;in vec3 aN;in vec4 aC;in vec4 aI;in vec4 aJ;uniform mat4 uVP;uniform float uTime2;uniform float uKind;out vec3 p,n;out vec4 c;out float h;
void main(){float C=cos(aJ.x),s=sin(aJ.x);vec3 q=aP;
if(uKind>.5&&uKind<1.5){float f=uTime2*(5.+aJ.y*4.)+aJ.y*40.;q.y+=abs(sin(f))*.14*step(.35,aJ.y);if(aC.a>1.5){float a=sin(f*1.0+aP.x*3.)*.5;q.x+=(q.y-1.35)*a*.5;}}
q*=aI.w*vec3(aJ.w,1.,aJ.w);if(uKind>1.5)q.y+=sin(uTime2*.25+aJ.y*20.)*4.;
q=vec3(q.x*C+q.z*s,q.y,-q.x*s+q.z*C);p=q+aI.xyz;n=normalize(vec3(aN.x*C+aN.z*s,aN.y,-aN.x*s+aN.z*C));c=aC;h=aJ.y;
if(uKind>.5&&aC.a>.5){vec3 pal=.5+.45*cos(6.283*(h*7.+vec3(0.,.33,.67)));c.rgb=mix(c.rgb,pal,uKind>1.5?.0:1.)*1.;if(uKind>1.5){vec3 q2=.5+.5*cos(6.283*(h*3.+vec3(0.,.12,.55)));c.rgb=aC.r>.5?q2:mix(q2,vec3(1.,.93,.8),.85);}}
gl_Position=uVP*vec4(p,1.);}`;
  const oa = ['aP', 'aN', 'aC', 'aI', 'aJ'];
  P.obj = prog(objV, LIGHT + `in vec3 p,n;in vec4 c;in float h;out vec4 o;uniform float uKind,uGrain,uSnow;
void main(){ vec3 N=normalize(n); vec3 col=c.rgb;
  vec3 w=abs(N); vec2 q=w.y>.6?p.xz:(w.x>w.z?p.zy:p.xy); vec4 t=texture(uNoi,q*.11),t2=texture(uNoi,q*.7);
  if(uKind<.5&&c.a<.5) col*=mix(1.,(.6+.5*t.r+.35*t2.b)*(.85+.3*h),uGrain);
  if(uNq>.5&&uKind<.5&&c.a<.5&&uGrain>.9){ vec4 w1=texture(uNoi,vec2(p.x+p.z,p.y*.6)*.035); float ly=p.y*.9+(w1.r-.5)*3.+(t.a-.5)*.8; float bd=texture(uNoi,vec2(.29,ly*.043)).r; col*=.34+.5*smoothstep(.3,.7,bd); col=mix(col,col*vec3(1.2,.84,.66),smoothstep(.5,.66,texture(uNoi,vec2(.63,ly*.021)).a)*.8); col*=1.-.3*smoothstep(.55,.72,texture(uNoi,vec2(p.x+p.z,p.y*.12)*.13).r); }
  if(uKind<.5&&c.a<.5) col=mix(col,vec3(.88,.93,1.),uSnow*smoothstep(.45,.75,N.y+.3*(t.r-.5)));
  vec3 N0=N; float dist=length(p-uCam); if(uNq>.5&&uKind<.5&&c.a<.5&&uGrain>.4&&dist<90.){ vec3 r1=uGrain>.9?rockN(p,N,.2)*1.4:rockN(p,N,.5)*.45; col*=1.-.4*min(1.,dot(r1,r1)*.7)*exp(-dist*.012); N=normalize(N+r1*exp(-dist*.012)); }
  float sh=shadow(p,N0); vec3 L=uSunC*max(dot(N,uSun),0.)*sh+amb(N)+heads(p,N);
  if(uKind>1.5) L+=uSunC*.25;
  col*=L; if(c.a>2.5) col=c.rgb*1.6; o=vec4(tone(fogit(col,p)),1.); }`, oa);
  P.objS = prog(objV, `in vec3 p,n;in vec4 c;in float h;void main(){}`, oa);

  /* araba */
  const carV = `in vec3 aP;in vec3 aN;in vec3 aU;uniform mat4 uVP,uM;out vec3 p,n,l;out vec3 t;void main(){vec4 w=uM*vec4(aP,1.);p=w.xyz;n=mat3(uM)*aN;l=aP;t=aU;gl_Position=uVP*w;}`;
  P.car = prog(carV, LIGHT + `in vec3 p,n,l,t;out vec4 o;uniform vec3 uC1,uC2,uRim,uTin;uniform float uDirt,uBrake,uGhost,uLiv,uWheel;uniform vec3 uCut;uniform sampler2D uDec;uniform vec3 uDirtC;
void main(){ if(uCut.x>0.&&uWheel<.5&&l.z<uCut.y&&abs(l.x)<uCut.x&&l.y<uCut.z&&l.y>.28) discard; int m=int(t.z+.5); vec3 N=normalize(n),v=normalize(uCam-p); if(dot(N,v)<-.2) N=-N;
  if(uGhost>.5){ float F=pow(1.-max(dot(N,v),0.),1.5); o=vec4(mix(vec3(.55,.85,1.),vec3(1.),F),.16+.5*F); return; }
  vec3 b=vec3(.03),e=vec3(0); float gloss=.3,refl=.04,al=1.,dk=1.;
  if(m==0){ b=uC1; float y=l.y-.55-l.z*uLiv*.12;
     if(uLiv>2.5){ if(uLiv>3.5&&uLiv<4.5){ float q=texture(uNoi,l.zy*.16+l.x*.05).r*.62+texture(uNoi,l.zy*.42+l.x*.21+.4).a*.38; if(q>.52) b=uC2; else if(q<.4) b=mix(uC1,uC2,.35)*.55; } else if(uLiv>4.5&&uLiv<5.5){ vec2 q=floor(vec2(l.z,abs(N.y)>.75?l.x:l.y)*7.5); float f=smoothstep(.75,-1.2,l.z); if(mod(q.x+q.y,2.)<.5&&fract(sin(dot(q,vec2(12.9,78.2)))*4375.)<f*1.25) b=uC2; } else if(uLiv>5.5) b=mix(uC2,uC1,smoothstep(-1.5,1.2,l.z+l.y*.4)); }
     else if(uLiv<.5){ if(abs(l.y-.62)<.055) b=uC2; if(abs(abs(l.x)-.22)<.09&&l.y>.72) b=uC2; }
     else if(uLiv<1.5){ float d=l.y-.46-(l.z+.4)*.17; if(d<0.) b=uC2; if(d>.03&&d<.06) b=uC2; }
     else { float d=l.z+l.y*1.1; if(d<-.35) b=uC2; if(d>-.22&&d<-.12) b=uC2; if(abs(l.x)<.16&&l.z>0.) b=uC2; }
     float fl=texture(uNoi,l.xz*9.+l.y*7.).g; gloss=1.; refl=.05; b*=.92+.16*fl; }
  else if(m==1){ b=vec3(.022); gloss=.25; }
  else if(m==2){ b=uTin; gloss=1.; refl=.1; }
  else if(m==3){ b=uWheel>.5?uRim:vec3(.6); gloss=.7; refl=.25; }
  else if(m==4){ b=vec3(.8,.82,.8); gloss=1.; refl=.15; e=vec3(1.,.93,.75)*(.25+uHead*2.2); }
  else if(m==5){ b=vec3(.45,.01,.01); gloss=.9; e=vec3(1.,.05,.02)*(.12+uHead*.3+uBrake*1.8); }
  else if(m==6){ float g=texture(uNoi,l.yz*1.3).b; b=vec3(.03+.02*g); gloss=.05; }
  else if(m==7){ vec4 d=texture(uDec,t.xy); if(d.a<.4) discard; b=pow(d.rgb/d.a,vec3(2.2)); gloss=.8; refl=.04; }
  else if(m==8){ b=vec3(.62,.12,.03); gloss=.3; }
  float dn=texture(uNoi,l.zy*.5+l.x*.2).r; float dm=clamp(uDirt*(1.35-l.y*1.0+.9*(dn-.5)-.25*l.z*.5),0.,.93); if(uNq>.5){ float sp=texture(uNoi,l.zy*1.35+l.x*.4).b*.6+texture(uNoi,l.zy*.62+.3).a*.55; dm=max(dm,smoothstep(.62-.22*uDirt,.7-.18*uDirt,sp+.22*(.55-l.y))*smoothstep(1.15,.45,l.y)*min(1.,uDirt*2.2)); } if(m==2) dm*=.35; if(m==7) dm*=.45; if(m==4||m==5) dm*=.3; if(m==6) dm=min(.75,dm+.2*uDirt);
  if(uNq>.5&&dm>.05&&m!=2){ vec2 mn=texture(uNrm,l.zy*1.1+l.x*.3).rg*2.-1.; vec3 tg=normalize(cross(vec3(0,1,0),N)+vec3(1e-4)); N=normalize(N+(tg*mn.x+cross(N,tg)*mn.y)*dm*.55); }
  b=mix(b,uDirtC,dm); gloss*=1.-dm; refl*=1.-dm;
  float sh=shadow(p,N); float nl=max(dot(N,uSun),0.); float ao=smoothstep(-.1,.55,l.y+(uWheel>.5?.5:.0))*.6+.4;
  vec3 c=b*(uSunC*nl*sh+amb(N)*ao+headO(p,N)*.2+lamps(p,N)*1.15);
  vec3 R=reflect(-v,N); float F=refl+(1.-refl)*pow(1.-max(dot(N,v),0.),5.); vec3 rs=skyc(R);
  float hz=texture(uNoi,vec2(atan(R.x,R.z)*.6,.3)).r*.22-.04; rs=mix(uGnd*.6,rs,smoothstep(hz-.03,hz+.05,R.y));
  c=mix(c,rs,F*gloss*ao); vec3 h=normalize(uSun+v); float s=max(dot(N,h),0.);
  c+=uSunC*sh*(pow(s,380.)*5.*gloss+pow(s,28.)*.18*gloss)+e; o=vec4(tone(fogit(c,p)),1.); }`, ['aP', 'aN', 'aU']);
  P.carS = prog(carV, `in vec3 p,n,l,t;void main(){}`, ['aP', 'aN', 'aU']);

  /* gökyüzü */
  P.sky = prog(`in vec2 aP;out vec2 q;void main(){q=aP;gl_Position=vec4(aP,.99999,1.);}`, LIGHT + `in vec2 q;out vec4 o;uniform mat4 uIV;uniform vec2 uTan,uOf;uniform float uCl,uStar,uMt;uniform vec3 uMtC;
void main(){ vec3 d=normalize(mat3(uIV)*vec3((q+uOf)*uTan,-1.)); vec3 c=skyc(d);
  float s=max(dot(d,uSun),0.);
  if(uStar>.5){ vec2 g=d.xz/(abs(d.y)+.35)*70.; vec2 i=floor(g); float r=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5); float a=smoothstep(.985,1.,r)*smoothstep(.35,.05,length(fract(g)-.5)); c+=a*(.6+.4*sin(uTime*2.+r*90.))*smoothstep(.02,.3,d.y)*1.2; }
  if(d.y>.01&&uCl>0.){ vec2 u=d.xz/(d.y+.12)*.085+uTime*.0011; float n=texture(uNoi,u).r*.6+texture(uNoi,u*2.7+.3).r*.28+texture(uNoi,u*7.).a*.12; float m=texture(uNoi,u+uSun.xz*.02).r;
    float k=smoothstep(1.-uCl,1.-uCl+.24,n)*smoothstep(.01,.16,d.y); vec3 cc=mix(uHor*.9+uZen*.2,uSunC*.42+uHor*.55,clamp(.45+(n-m)*2.6+pow(s,4.)*.6,0.,1.)); c=mix(c,cc,k*.88); }
  c+=uSunC*(smoothstep(.99935,.9997,s)*(uStar>.5?3.:7.)+pow(s,700.)*.9);
  float az=atan(d.x,d.z)/6.28318; for(int i=0;i<3;i++){ float f=float(i); float hh=(texture(uNoi,vec2(az*(1.+f)+f*.31,.13+f*.27)).r-.33)*(.34-.07*f)*uMt+texture(uNoi,vec2(az*(7.+f*3.),.6+f*.1)).r*.02*uMt-.012*f;
    float k=smoothstep(hh+.0016,hh-.0016,d.y); vec3 mc=mix(uMtC,uFog,.78-.2*f+smoothstep(hh,-.02,d.y)*.2); mc+=uSunC*pow(s,5.)*.12; c=mix(c,mc,k); }
  o=vec4(tone(c),1.); }`, ['aP']);

  /* parçacık */
  P.par = prog(`in vec2 aP;in vec4 aI;in vec4 aC;in vec2 aJ;uniform mat4 uVP;uniform vec3 uR,uUp;out vec2 t;out vec4 c;out vec3 p;out float k;void main(){float a=aJ.x,s=sin(a),e=cos(a);vec2 aQ=aP;if(aJ.y>3.5)aQ.y*=abs(sin(a*2.3))*.95+.05;vec2 q=vec2(aQ.x*e-aQ.y*s,aQ.x*s+aQ.y*e)*aI.w;p=aI.xyz+uR*q.x+uUp*q.y;t=aP*.5+.5;c=aC;k=aJ.y;gl_Position=uVP*vec4(p,1.);}`,
    LIGHT + `in vec2 t;in vec4 c;in vec3 p;in float k;out vec4 o;void main(){ vec2 q=t*2.-1.; float r=dot(q,q); float a; vec3 col=c.rgb;
  if(k>4.5){ if(abs(q.x)>.9||abs(q.y)>.9) discard; col*=uSunC*.5+amb(vec3(0,1,0))+heads(p,normalize(uCam-p)); o=vec4(tone(col+c.rgb*.25)*c.a,c.a); return; } // konfeti
  if(k>3.5){ if(q.x*q.x+q.y*q.y*(2.2+1.6*q.x)>.95) discard; col*=(1.-.35*smoothstep(.12,.0,abs(q.y)))*(uSunC*.6*shadow(p,vec3(0))+amb(vec3(0,1,0))+heads(p,normalize(uCam-p))); o=vec4(tone(fogit(col,p))*c.a,c.a); return; } // yaprak, saman
  if(r>1.) discard;
  if(k>2.5){ float ri=smoothstep(.2,.9,r); a=c.a*(1.-smoothstep(.75,1.,r))*(.72+.28*ri); vec3 w=mix(col,skyc(vec3(q.x*.5,.8,.2)),.55)*1.1+uSunC*(.12+.5*pow(max(0.,1.-length(q-vec2(.3,.45))*2.),2.))*shadow(p,vec3(0))+heads(p,normalize(uCam-p))*.5; o=vec4(tone(fogit(w,p))*a,a); return; } // su
  if(k>1.5){ float e=texture(uNoi,q*.17+vec2(c.g*7.,c.r*5.)).r; if(r>1.9*e-.12) discard; col*=uSunC*(.35+.55*clamp(q.y+.4,0.,1.))*shadow(p,vec3(0))+amb(vec3(0,1,0))+heads(p,normalize(uCam-p)); a=min(1.,c.a); o=vec4(tone(fogit(col,p))*a,a); return; } // taş, çamur
  if(k>.5){ a=pow(1.-r,2.5)*c.a; o=vec4(col*a,0.); return; }
  float n=texture(uNoi,t*.35+c.a*.1+p.xz*.004).r; a=(1.-r)*smoothstep(.2,.75,n+.45*(1.-r))*c.a; float near=k>.2?smoothstep(.4,1.6,length(p-uCam)):smoothstep(1.,4.6,length(p-uCam)); a*=near;
  vec3 vv=normalize(p-uCam); col*=uSunC*(.27+.2*q.y+.35*(n-.4)+.22*pow(max(dot(vv,uSun),0.),6.)*(1.-r))*shadow(p,vec3(0))+amb(vec3(0,1,0))*1.3+heads(p,normalize(uCam-p))*.35; col=tone(fogit(col,p)); o=vec4(col*a,a); }`, ['aP', 'aI', 'aC', 'aJ']);

  /* hava: kar / polen / yaprak */
  P.wea = prog(`in vec4 aP;uniform mat4 uVP;uniform vec3 uCam2,uFall;uniform float uTime2,uSz,uNr;out float a;void main(){vec3 b=vec3(26.,16.,26.);vec3 q=aP.xyz*b+uFall*uTime2*(.7+.6*aP.w)+vec3(sin(uTime2+aP.w*30.),0.,cos(uTime2*.8+aP.w*50.))*.5;q=mod(q-uCam2+b*.5,b)-b*.5+uCam2;gl_Position=uVP*vec4(q,1.);float w=gl_Position.w;gl_PointSize=clamp(uSz*(.5+aP.w)/w,1.,14.);a=smoothstep(13.,8.,length(q-uCam2))*smoothstep(.4+uNr,1.5+uNr,w);}`,
    `in float a;uniform vec4 uCol;out vec4 o;void main(){float r=length(gl_PointCoord-.5);float k=smoothstep(.5,.15,r)*a*uCol.a;o=vec4(uCol.rgb*k,k);}`, ['aP']);

  /* deniz */
  P.sea = prog(`in vec2 aP;uniform mat4 uVP;uniform vec3 uCe;out vec3 p;void main(){vec2 q=aP*abs(aP)*1500.;p=vec3(uCe.x+q.x,uCe.y,uCe.z+q.y);gl_Position=uVP*vec4(p,1.);}`, LIGHT + `in vec3 p;out vec4 o;void main(){ vec3 v=uCam-p; float d=length(v); v/=d; vec2 q=p.xz; float f=exp(-d*.006);
  vec2 a=q*.021+uTime*vec2(.006,.004),b=q*.083-uTime*vec2(.009,-.012); float e=.04; vec2 n=vec2(texture(uNoi,a+vec2(e,0)).r-texture(uNoi,a-vec2(e,0)).r,texture(uNoi,a+vec2(0,e)).r-texture(uNoi,a-vec2(0,e)).r)*.5+vec2(texture(uNoi,b+vec2(e,0)).a-texture(uNoi,b-vec2(e,0)).a,texture(uNoi,b+vec2(0,e)).a-texture(uNoi,b-vec2(0,e)).a)*.42*f;
  vec3 N=normalize(vec3(-n.x,1.,-n.y)); float F=.03+.97*pow(1.-max(dot(N,v),0.),5.); vec3 R=reflect(-v,N); R.y=abs(R.y); float big=texture(uNoi,q*.0016).r; vec3 deep=mix(vec3(.004,.10,.17),vec3(.02,.30,.33),smoothstep(.35,.7,big)); vec3 c=deep*(uSunC*.42*clouds(p)+amb(vec3(0,1,0))*.8); c=mix(c,skyc(R),clamp(F,0.,1.)*.85);
  float g=pow(max(dot(R,uSun),0.),220.); c+=uSunC*g*2.2; float w=texture(uNoi,b*1.7).b*texture(uNoi,a*2.3).r; c+=vec3(.8)*smoothstep(.42,.5,w)*.35*f; o=vec4(tone(fogit(c,p)),1.); }`, ['aP']);

  /* hacimsel ışık hüzmesi */
  P.vol = prog(`in vec3 aP;uniform mat4 uVP,uM;uniform vec3 uDm;out vec3 p,n;out float z;void main(){float r=mix(uDm.x,uDm.y,aP.z);vec4 w=uM*vec4(aP.xy*r,aP.z*uDm.z,1.);p=w.xyz;n=mat3(uM)*vec3(aP.xy*uDm.z,-(uDm.y-uDm.x));z=aP.z;gl_Position=uVP*w;}`,
    LIGHT + `in vec3 p,n;in float z;out vec4 o;uniform vec4 uCo;uniform vec3 uDr;void main(){ vec3 v=p-uCam; float d=length(v); v/=d; float f=abs(dot(normalize(n),v)); float al=max(dot(v,uDr),0.); float a=(f*f*.6+.08+.36*al*al*al)*pow(1.-z,1.45)*smoothstep(0.,.025,z);
  float t=texture(uNoi,p.xz*.055+vec2(p.y*.09-uTime*.03,uTime*.022)).r*.65+texture(uNoi,p.xz*.19+p.y*.21+uTime*.03).a*.35; a*=.45+1.15*smoothstep(.25,.75,t); a*=smoothstep(.3,6.5,d)*exp(-d*.008)*(1.-.82*pow(max(dot(-v,uDr),0.),3.)); o=vec4(uCo.rgb*a*uCo.a,0.); }`, ['aP']);

  /* lastik izi */
  P.skd = prog(`in vec3 aP;in float aA;uniform mat4 uVP;out float a;out vec3 p;void main(){a=aA;p=aP;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=.0006*gl_Position.w;}`, `in float a;in vec3 p;uniform vec3 uCol;out vec4 o;void main(){o=vec4(uCol*a,a);}`, ['aP', 'aA']);

  /* post */
  const qv = `in vec2 aP;out vec2 t;void main(){t=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
  P.bri = prog(qv, `in vec2 t;out vec4 o;uniform sampler2D uT;void main(){vec2 e=1./vec2(textureSize(uT,0));vec3 c=(texture(uT,t+e*vec2(-1,-1)).rgb+texture(uT,t+e*vec2(1,-1)).rgb+texture(uT,t+e*vec2(-1,1)).rgb+texture(uT,t+e).rgb)*.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.72,1.,l),1.);}`, ['aP']);
  P.blr = prog(qv, `in vec2 t;out vec4 o;uniform sampler2D uT;uniform vec2 uD;void main(){vec3 c=texture(uT,t).rgb*.227;c+=(texture(uT,t+uD*1.385).rgb+texture(uT,t-uD*1.385).rgb)*.316;c+=(texture(uT,t+uD*3.23).rgb+texture(uT,t-uD*3.23).rgb)*.0703;o=vec4(c,1.);}`, ['aP']);
  P.pos = prog(qv, `in vec2 t;out vec4 o;uniform sampler2D uT,uB;uniform float uSpd,uAsp,uFl,uSat;void main(){vec2 d=t-vec2(.5,.48);float r=length(d*vec2(uAsp>1.?1.:uAsp*1.4,uAsp>1.?1./uAsp*1.4:1.));vec3 c=texture(uT,t).rgb;
  if(uSpd>.02){float k=uSpd*smoothstep(.2,.75,r)*.05;for(int i=1;i<5;i++)c+=texture(uT,t-d*k*float(i)).rgb;c/=5.;}
  c+=texture(uB,t).rgb*.42; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=mix(c,c*c*(3.-2.*c),.22); c*=1.-.38*smoothstep(.35,1.,r); c=mix(c,vec3(1.),uFl); o=vec4(c,1.);}`, ['aP']);
}

/* ---------- tamponlar ---------- */
function vbuf(data, dyn) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; }
// layout: [[konum, bileşen, offset(float)]...]
function attr(buf, stride, layout, div, base) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  for (const [loc, n, off] of layout) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, (off + (base || 0) * stride) * 4); gl.vertexAttribDivisor(loc, div || 0); }
}
class Mesh { // köşe: 9 ya da 10 float; tris listesi
  constructor() { this.v = []; this.i = []; }
  vert(p, n, c) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], ...c); return this.v.length / (6 + c.length) - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  quad(a, b, c, d, col, uv) { // ccw
    const n = V.norm(V.cross(V.sub(b, a), V.sub(d, a))); const f = k => uv ? [uv[k][0], uv[k][1], col] : col;
    const i = this.vert(a, n, f(0)); this.vert(b, n, f(1)); this.vert(c, n, f(2)); this.vert(d, n, f(3)); this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3);
  }
  box(c, s, col, tap) {
    const [x, y, z] = c, a = s[0] / 2, b = s[1] / 2, d = s[2] / 2, k = tap === undefined ? 1 : tap;
    const p = (i, j, l) => [x + i * a * (j > 0 ? k : 1), y + j * b, z + l * d * (j > 0 ? k : 1)];
    this.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), col); this.quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), col);
    this.quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), col); this.quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), col);
    this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), col); this.quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), col);
  }
  // profil: [r,y]; eksen y  (axis='x' ise yatık)
  lathe(prof, seg, c, col, o) {
    o = o || {}; const base = this.v.length / (6 + (typeof col === 'function' ? col(0, 0) : col).length), n = prof.length;
    for (let j = 0; j <= seg; j++) for (let i = 0; i < n; i++) {
      const a = j / seg * 6.28318, w = o.w ? o.w(a, i / (n - 1)) : 1, r = prof[i][0] * w;
      const p0 = prof[Math.max(0, i - 1)], p1 = prof[Math.min(n - 1, i + 1)]; let nr = p1[1] - p0[1], ny = p0[0] - p1[0]; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
      let p = [Math.cos(a) * r, prof[i][1], -Math.sin(a) * r], q = [Math.cos(a) * nr, ny, -Math.sin(a) * nr];
      if (o.ax === 'x') { p = [p[1], p[2], p[0]]; q = [q[1], q[2], q[0]]; } if (o.ax === 'z') { p = [p[2], p[0], p[1]]; q = [q[2], q[0], q[1]]; }
      this.vert(V.add(p, c), q, typeof col === 'function' ? col(i / (n - 1), a) : col);
    }
    for (let j = 0; j < seg; j++) for (let i = 0; i < n - 1; i++) { const a = base + j * n + i, b = a + n; this.tri(a, b, b + 1); this.tri(a, b + 1, a + 1); }
  }
  grid(nu, nv, f, col, flip) { // f(u,v)->p, yumuşak normaller
    const P0 = [], base = this.v.length / 9; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P0.push(f(i / nu, j / nv, i, j));
    const at = (i, j) => P0[clamp(i, 0, nu) * (nv + 1) + clamp(j, 0, nv)];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { let n = V.norm(V.cross(V.sub(at(i + 1, j), at(i - 1, j)), V.sub(at(i, j + 1), at(i, j - 1)))); if (flip) n = V.mul(n, -1); this.vert(at(i, j), n, col); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * (nv + 1) + j, b = a + nv + 1; if (flip) { this.tri(a, b + 1, b); this.tri(a, a + 1, b + 1); } else { this.tri(a, b, b + 1); this.tri(a, b + 1, a + 1); } }
  }
  done() { const vb = vbuf(new Float32Array(this.v)); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(this.i), gl.STATIC_DRAW); return { vb, ib, n: this.i.length }; }
}

function texFrom(src, o) {
  o = o || {}; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  if (src.data && !src.getContext) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, src.w, src.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src.data);
  else { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  gl.generateMipmap(gl.TEXTURE_2D); const w = o.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}
let NOID = null;
// ekran kartındaki gürültünün aynısını işlemcide okur (birikintinin yerini bilmek için)
function noiAt(u, v, ch) { const x = u * 256 - .5, y = v * 256 - .5, a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, h = (i, j) => NOID[((j & 255) * 256 + (i & 255)) * 4 + ch] / 255; return lerp(lerp(h(a, b), h(a + 1, b), f), lerp(h(a, b + 1), h(a + 1, b + 1), f), g); }
function puddleAt(x, z, u, nq) { const w = nq ? [(noiAt(x * .0019, z * .0019, 0) - .5) * .55 + (noiAt(x * .013, z * .013, 3) - .5) * .07, (noiAt(x * .0019, z * .0019, 3) - .5) * .55 + (noiAt(x * .013, z * .013, 0) - .5) * .07] : [0, 0], s = x * .0061 + w[0], t = z * .0061 + w[1], ar = noiAt(s, t, 0), ag = noiAt(s, t, 1), aa = noiAt(s, t, 3), ba = noiAt(x * .047 + ar * .2, z * .047 + ag * .2, 3), ru = Math.min(Math.abs(u - .85 + .35 * (ag - .5)), Math.abs(u + .85 + .35 * (ag - .5))); return Math.abs(u) > 4 ? 0 : smooth(.55, .66, aa * .5 + ba * .5) * (.35 + .65 * smooth(.55, .1, ru)); }
function noiseTex() {
  const S = 256, d = new Uint8Array(S * S * 4), r = rng(5);
  const tile = (per, seed) => (x, y) => { const X = x * per / S, Y = y * per / S, a = Math.floor(X), b = Math.floor(Y); let u = X - a, v = Y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (i, j) => H2((i % per) + seed, (j % per) + seed * 3); return lerp(lerp(h(a, b), h(a + 1, b), u), lerp(h(a, b + 1), h(a + 1, b + 1), u), v); };
  const f = s => { const o = [4, 8, 16, 32, 64].map((p, i) => tile(p, s + i * 57)); return (x, y) => { let v = 0, a = .52; for (const n of o) { v += a * n(x, y); a *= .5; } return v; }; };
  const A = f(11), B = f(911), N = 26, pts = []; for (let i = 0; i < N * N; i++) pts.push([r(), r(), .5 + .5 * r()]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = x * N / S, Y = y * N / S, a = Math.floor(X), b = Math.floor(Y); let m = 9, br = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = pts[((b + j + N) % N) * N + (a + i + N) % N], e = Math.hypot(a + i + q[0] - X, b + j + q[1] - Y); if (e < m) { m = e; br = q[2]; } }
    const k = (y * S + x) * 4; d[k] = 255 * A(x, y); d[k + 1] = 255 * r(); d[k + 2] = 255 * clamp((1 - m * 1.25) * br + .12, 0, 1); d[k + 3] = 255 * B(x, y);
  }
  NOID = d;
  return texFrom({ data: d, w: S, h: S });
}

// Yükseklik haritalarından normal map üretir (512x512, döşenebilir)
function normalTex() {
  const S = 512, G = new Float32Array(S * S), K = new Float32Array(S * S), R = rng(77);
  const cells = (N, cb) => { const P = new Float32Array(N * N * 3); for (let i = 0; i < P.length; i++) P[i] = R(); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x * N / S, Y = y * N / S, a = X | 0, b = Y | 0; let m = 9, m2 = 9, v = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = (((b + j + N) % N) * N + (a + i + N) % N) * 3, dx = a + i + P[k] - X, dy = b + j + P[k + 1] - Y, d = dx * dx + dy * dy; if (d < m) { m2 = m; m = d; v = P[k + 2]; } else if (d < m2) m2 = d; } cb(y * S + x, Math.sqrt(m), Math.sqrt(m2), v); } };
  const val = (N, sd) => { const o = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x * N / S, Y = y * N / S, a = X | 0, b = Y | 0; let u = X - a, v = Y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (i, j) => H2(i % N + sd, j % N + sd * 5); o[y * S + x] = lerp(lerp(h(a, b), h(a + 1, b), u), lerp(h(a, b + 1), h(a + 1, b + 1), u), v); } return o; };
  // çakıl: üç boy taş, seyrek dağılmış, aralarında ince kum
  for (const [N, h, keep] of [[13, 5.2, .5], [27, 3, .62], [58, 1.5, .8]]) cells(N, (i, d, e, v) => { if (v < keep) { const r = .3 + .3 * v, t = 1 - d * d / (r * r); if (t > 0) G[i] = Math.max(G[i], h * Math.sqrt(t) * (.55 + .6 * v)); } });
  const f1 = val(128, 3), f2 = val(37, 9); for (let i = 0; i < G.length; i++) G[i] += f1[i] * .9 + f2[i] * 1.4;
  // kaya: sırtlar + çatlaklar
  [[5, 15], [11, 9], [23, 5], [49, 2.6], [101, 1.3]].forEach(([N, h], o) => { const n = val(N, 20 + o * 7); for (let i = 0; i < K.length; i++) K[i] += h * (1 - Math.abs(n[i] * 2 - 1)); });
  cells(7, (i, d, e) => { K[i] -= 6 * (1 - smooth(0, .09, e - d)); }); cells(17, (i, d, e) => { K[i] -= 2.2 * (1 - smooth(0, .12, e - d)); });
  const D = new Uint8Array(S * S * 4), w = S - 1; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4; [[G, .62], [K, .42]].forEach(([H, s], q) => { const dx = (H[y * S + (x - 1 & w)] - H[y * S + (x + 1 & w)]) * s, dy = (H[(y - 1 & w) * S + x] - H[(y + 1 & w) * S + x]) * s, l = 1 / Math.hypot(dx, dy, 1); D[k + q * 2] = 127.5 + 127.5 * dx * l; D[k + q * 2 + 1] = 127.5 + 127.5 * dy * l; }); }
  return texFrom({ data: D, w: S, h: S });
}

/* ---------- ekran hedefleri ---------- */
const RT = { w: 0, h: 0, scale: 1, sh: null, shS: 0 };
function mkTex(w, h) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
function resizeRT(w, h, ms) {
  if (RT.w === w && RT.h === h) return;
  for (const k of ['main', 'b1', 'b2']) if (RT[k]) { gl.deleteTexture(RT[k].t); gl.deleteFramebuffer(RT[k].f); }
  if (RT.ms) { gl.deleteFramebuffer(RT.ms); gl.deleteRenderbuffer(RT.rc); gl.deleteRenderbuffer(RT.rd); }
  RT.w = w; RT.h = h; RT.main = mkTex(w, h); const bw = Math.max(8, w >> 2), bh = Math.max(8, h >> 2); RT.b1 = mkTex(bw, bh); RT.b2 = mkTex(bw, bh);
  RT.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, RT.ms); const s = Math.min(ms, gl.getParameter(gl.MAX_SAMPLES));
  RT.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, RT.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, RT.rc);
  RT.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, RT.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, RT.rd);
}
function shadowRT(S) {
  if (RT.shS === S) return; if (RT.sh) { gl.deleteTexture(RT.sh); gl.deleteFramebuffer(RT.shF); }
  RT.shS = S; RT.sh = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, RT.sh); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  RT.shF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, RT.shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, RT.sh, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
}
