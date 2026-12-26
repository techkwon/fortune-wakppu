/* 포춘 왁뿌: 그리기. WebGL 1만 쓴다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.WakView = make(); })(this, function () {
  'use strict';
  const D = 8;
  const VERT = `
precision highp float;
attribute vec3 aPos, aNrm; 
#ifdef WAX
attribute vec3 aId, aFan, aTo, aToN, aSo, aSoN; uniform float uMelt, uLow;
uniform sampler2D uCells, uEdges; uniform vec2 uCellSize, uEdgeSize;
varying vec3 vFan, vCrack; varying float vKind;
vec4 cell(float k){ return texture2D(uCells, (vec2(mod(k, uCellSize.x), floor(k / uCellSize.x)) + .5) / uCellSize); }
#endif
uniform mat4 uModel, uVP; uniform mat3 uNrm; uniform vec4 uDent[${D}]; uniform vec4 uDir[${D}];
varying vec3 vN, vP, vR;
varying float vPress, vMorph;
void bend(inout vec3 p, inout vec3 n){ vec3 o = p, m = n;
  for (int i = 0; i < ${D}; i++) { float x = uDir[i].w; if (abs(x) < .0001) continue; float r = uDent[i].w; vec3 e = o - uDent[i].xyz; float d = length(e), g = exp(-d*d/(r*r)), k = (d - 1.7*r), h = exp(-k*k/(r*r*.4));
    p += uDir[i].xyz * x * (.3*h - g); m -= x * (e * 2. / (r*r) * g - .3 * h * 2. * k / (r*r*.4) * e / max(d, .001)); vPress += x * g; }
  n = normalize(m); }
void main(){
  vec3 p = aPos, n = aNrm; vec4 w; vR = aPos; vPress = 0.; vMorph = 0.;
#ifdef WAX
  vec4 q = cell(aId.x * 2.), t = cell(aId.x * 2. + 1.); float mm = t.w < .5 ? t.w * 2. : t.w - 1.; vMorph = mm; bool on = t.w < .5; p = mix(p, (on ? aSo : aTo) * 2., mm); n = mix(n, on ? aSoN : aToN, clamp(mm, 0., 1.)); float qq = dot(q.xyz, q.xyz), s2 = max(qq + q.w*q.w, 1e-6);
  p = 2.*dot(q.xyz, p)*q.xyz + (q.w*q.w - qq)*p + 2.*q.w*cross(q.xyz, p) + t.xyz;
  n = (2.*dot(q.xyz, n)*q.xyz + (q.w*q.w - qq)*n + 2.*q.w*cross(q.xyz, n)) / s2;
  vFan = aFan; vKind = aId.z; vCrack = texture2D(uEdges, (vec2(mod(aId.y, uEdgeSize.x), floor(aId.y / uEdgeSize.x)) + .5) / uEdgeSize).xyz; vCrack.xy *= 1. - step(.3, mm);
  if (t.w < .5) { bend(p, n); w = uModel * vec4(p, 1.); vN = uNrm * n; } else { w = vec4(p, 1.); vN = n; if (uMelt > .5) { float k = smoothstep(uLow + .3, uLow + .06, w.y); w.y = uLow + (w.y - uLow) * mix(1., .3, k); } }
#else
  bend(p, n); w = uModel * vec4(p, 1.); vN = uNrm * n;
#endif
  vP = w.xyz; gl_Position = uVP * w;
}`;
  const LIGHT = `
uniform vec3 uSun, uEye, uBg; uniform sampler2D uShadow; uniform mat4 uSVP;
float depthAt(vec2 u){ vec4 c = texture2D(uShadow, u); return dot(c, vec4(1., 1./255., 1./65025., 0.)); }
float shade(vec3 p, float bias){ vec4 c = uSVP * vec4(p, 1.); vec3 u = c.xyz * .5 + .5; if (u.x < .0 || u.x > 1. || u.y < 0. || u.y > 1.) return 1.; float s = 0.;
  for (int x = 0; x < TAPS; x++) for (int y = 0; y < TAPS; y++) { vec2 o = (vec2(float(x), float(y)) - float(TAPS - 1) * .5) * SPREAD; s += step(u.z - bias, depthAt(u.xy + o)); } return s / float(TAPS*TAPS); }
float box(vec3 r, vec3 d, vec3 x, vec2 h, float b){ float t = dot(r, d); if (t < .05) return 0.; vec3 y = cross(d, x); vec2 u = vec2(dot(r, x), dot(r, y)) / t; vec2 e = smoothstep(h + b, h - b, abs(u)); return e.x * e.y; }
vec3 sky(vec3 r, float b){ // 사진 스튜디오: 큰 창 하나, 긴 띠 하나, 바닥 되비침
  vec3 c = mix(uBg * .62, uBg * 1.05 + .1, smoothstep(-.5, .9, r.y)); vec3 d = normalize(uSun + vec3(0., .1, .25)), x = normalize(cross(vec3(0., 1., 0.), d));
  c += vec3(3.4, 3.3, 3.15) * box(r, d, x, vec2(.42, .5), .03 + b * .9) / (1. + b * 3.);
  vec3 e = normalize(vec3(-uSun.x * 1.5, .25, .35)), z = normalize(cross(vec3(0., 1., 0.), e)); c += vec3(1.5) * box(r, e, z, vec2(.12, .95), .03 + b) / (1. + b * 3.); return c; }
vec3 tone(vec3 c){ c = max(c, 0.); c = c * (1. + c * .16) / (1. + c * .55); return pow(c, vec3(1./2.2)); }
vec3 flat_(vec3 b, vec3 n, vec3 v, float shine){ // 만화 그림: 밝은 면, 그늘, 동그란 반짝임 세 가지 색만
  float k = dot(n, normalize(vec3(-.45, .8, .75))), e = .02; vec3 c = mix(b * vec3(.74, .62, .72) + b * b * .12, b * 1.02 + .015, smoothstep(.12 - e, .12 + e, k)); c = mix(c, c * 1.1 + .1, smoothstep(.8 - e, .8 + e, k) * .55); vec3 h = normalize(vec3(-.42, .72, 1.)); c = mix(c, vec3(1.), smoothstep(.985, .989, dot(n, h)) * shine); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
vec3 wob(vec3 p){ return cos(p * 1.7 + 2.2 * sin(p.yzx * 1.3 + 1.1 * sin(p.zxy * 1.9))); }
`;
  const FACE = `
float seg(vec2 p, vec2 a, vec2 b){ p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0., 1.)); }
uniform mat3 uNose;
vec4 face(vec3 r, vec3 at, vec4 mood, float dx){ // 말랑이 얼굴. x: 먹, y: 볼 빨강, z: 눈빛, w: 혀
  r = uNose * r; if (r.z < .1) return vec4(0.); vec2 p = (r.xy - at.xy) / at.z, q = vec2(abs(p.x), p.y), e = q - vec2(.62, .12); float a = dx / at.z + .004, ow = step(.35, max(mood.x, mood.y));
  float d1 = length(e * vec2(1., .82)) - .165, d2 = min(seg(e, vec2(-.19, -.09), vec2(0., .09)), seg(e, vec2(.19, -.09), vec2(0., .09))) - .052, d = mix(d1, d2, ow);
  float shut = step(.5, mood.z) * step(mood.z, 1.5), wide = step(1.5, mood.z) * step(mood.z, 2.5), wink = step(2.5, mood.z); vec2 n = vec2(q.x - .62, p.y - .22); d = mix(d, max(abs(length(n) - .2) - .05, n.y + .03), shut); d = mix(d, length(e * vec2(1., .86)) - .21, wide); if (wink > .5 && p.x > 0.) d = d2; // 점칠 때: 감은 눈, 번쩍 뜬 눈
  float m1 = max(abs(length(p - vec2(0., -.06)) - .17) - .036, p.y + .1), m2 = max(length((p - vec2(0., -.1)) * vec2(.8, 1.)) - .24, p.y + .1), m = mix(mix(m1, m2, ow), length((p - vec2(0., -.17)) * vec2(1., 1. / (.35 + mood.w))) - .13, max(shut, wide)); m = mix(m, m2, wink); float ink = 1. - smoothstep(-a, a, min(d, m));
  float gl = (1. - smoothstep(-a, a, length(vec2(p.x < 0. ? -p.x : p.x, p.y) - vec2(.57 + (p.x < 0. ? .1 : 0.), .2)) - .052 - wide * .03)) * (1. - ow) * (1. - shut) * (1. - wink * step(0., p.x)), tg = (1. - smoothstep(-a, a, length((p - vec2(0., -.33)) * vec2(.85, 1.)) - .13)) * (1. - smoothstep(-a, a, m2 + .03)) * max(ow, wink);
  return vec4(ink, (1. - smoothstep(.05, .24, length((q - vec2(.93, -.12)) * vec2(1., 1.3)))) * .45, gl, tg); }
float nap(vec3 r, vec3 at, float dx){ // 왁스에 그린 잠든 눈
  if (r.z < .1) return 0.; vec2 p = (r.xy - at.xy) / at.z, q = vec2(abs(p.x) - .64, p.y - .2); float a = dx / at.z + .004, d = max(abs(length(q) - .2) - .045, q.y + .02); return 1. - smoothstep(-a, a, d); }
vec4 doze(vec3 r, vec3 at, float dx){ // 물건과 음식의 겉에 그린 잠든 얼굴. x: 감은 눈과 입, y: 볼 빨강, z: 무늬 위에서도 보이게 두르는 테, w: 매끈한 자리
  if (r.z < .1) return vec4(0.); vec2 p = (r.xy - at.xy) / at.z, q = vec2(abs(p.x) - .62, p.y - .2); float a = dx / at.z + .004, d = min(max(abs(length(q) - .2) - .052, q.y + .02), max(abs(length(vec2(abs(p.x) - .085, p.y + .1)) - .085) - .036, p.y + .1));
  return vec4(1. - smoothstep(-a, a, d), (1. - smoothstep(.07, .2, length((vec2(abs(p.x), p.y) - vec2(.93, -.1)) * vec2(1., 1.35)))) * .75, 1. - smoothstep(.02, .02 + a + .07, d), 1. - smoothstep(.82, 1.06, length((p - vec2(0., .02)) * vec2(.8, 1.45)))); }
float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
`;
  const WAX = `#extension GL_OES_standard_derivatives : enable
precision highp float;
#define TAPS 2
#define SPREAD .0013
varying vec3 vN, vP, vR, vFan, vCrack; varying float vKind, vMorph;
uniform float uToon; uniform vec3 uWax, uWax2, uCut, uFace; uniform vec4 uMat; uniform vec3 uGrain; ${LIGHT}${FACE}
void paint(vec3 r, float px, inout vec3 base, inout float rough, inout float metal, float mid){ // 볼마다 다른 겉무늬가 이 자리에 들어간다
  float k = uGrain.x, a = atan(r.x, r.z);
  /*PAINT*/
}
void main(){
  vec3 n = normalize(vN), v = normalize(uEye - vP); float rough = uMat.x, metal = uMat.y; vec3 base = uWax; float cavity = 1., gloss = 1.;
  if (vKind < .5 || vMorph > .3 && vKind < 2.5) { // 모양이 바뀐 조각은 뒷면까지 겉색으로 칠한다
    vec3 g = wob(vR * uMat.w) + .5 * wob(vR * uMat.w * 2.3 + 4.); n = normalize(n + g * uMat.z);
    paint(vR, length(fwidth(vR)) * .7 + .001, base, rough, metal, vFan.x);
    float d = vFan.x * vFan.z, u = vFan.y / max(1. - vFan.x, .001), on = max(step(u, vCrack.x - .0001), step(1. - vCrack.y, u - .0001)), w = vCrack.z, aa = fwidth(d) + .0005;
    float line = on * (1. - smoothstep(w - aa, w + aa, d)), edge = on * (1. - smoothstep(w, w + .022, d)), haze = on * (1. - smoothstep(w, w + .075, d));
    haze *= .5 + .5 * sin(vR.x * 90. + sin(vR.y * 70.) * 2.) * sin(vR.z * 80. + vR.y * 60.);
    base = mix(base, uCut, clamp(edge * .65 + haze * .4, 0., .85)); metal *= 1. - edge * .7; rough = mix(rough, .6, edge); base = mix(base, uCut * uWax * .8 + uCut * .12, line * .75); cavity = 1. - line * .42; gloss = 1. - line * .8; if (vMorph > .3) { float dark = 1. - smoothstep(.02, .14, dot(uWax, vec3(.3, .6, .1))); base = mix(base, uCut, vKind > .5 ? mix(.2, .62, dark) : .22 * dark); }
  } else if (vKind < 1.5) { base = mix(uCut, uWax, smoothstep(.75, 1., 1. - vFan.x) * .7); metal = 0.; rough = .75; gloss = .35; n = normalize(n + wob(vR * 38.) * .16); }
  else if (vKind < 2.5) { base = mix(uWax, uCut, .55); metal = 0.; rough = .6; gloss = .4; if (dot(n, v) < 0.) n = -n; }
  else { base = vFan * (uGrain.y > .5 ? .82 + .18 * sin(vR.x * 60. + vR.y * 90.) : 1.); metal = uGrain.z; rough = mix(.5, .22, uGrain.z); gloss = .6; if (dot(n, v) < 0.) n = -n; }
  if (uToon > .5) { vec3 q = flat_(base, normalize(vN), v, .9); if (vKind < .5) { vec4 fc = face(vR, uFace, vec4(0.), length(fwidth(vR)) * .7 + .001); q = mix(q, vec3(1., .5, .55), fc.y * 1.3); q = mix(q, vec3(.3, .13, .17), fc.x); q = mix(q, vec3(1.), fc.z); } gl_FragColor = vec4(q, 1.); return; }
  float nl = dot(n, uSun), nv = max(dot(n, v), .001), sh = shade(vP + n * .012, .0035); sh = mix(1., sh, .92);
  vec3 amb = mix(uBg * .42, vec3(.86) + uBg * .16, n.y * .5 + .5) * .62; vec3 sun = vec3(1.75, 1.68, 1.55) * smoothstep(-.18, 1., nl) * sh;
  vec3 r = reflect(-v, n); float f = pow(1. - nv, 5.); vec3 f0 = mix(vec3(.045), base, metal), F = f0 + (1. - f0) * f * (1. - rough * .7);
  vec3 c = base * (1. - metal * .72) * (amb + sun * .72) + base * base * .22 * pow(1. - nv, 2.) * (1. - metal);
  vec3 env = sky(r, rough); env = mix(env, vec3(dot(env, vec3(.33))) * vec3(1.12, 1., .78) + .12, metal * .8); c += env * F * gloss * mix(.55, 1., sh) * (1. + metal * .9); vec3 h = normalize(uSun + v); c += F * pow(max(dot(n, h), 0.), mix(900., 26., sqrt(rough))) * mix(14., 1.2, sqrt(rough)) * sh * gloss;
  gl_FragColor = vec4(tone(c * cavity), 1.);
}`;
  const JELLY = `#extension GL_OES_standard_derivatives : enable
precision highp float;
#define TAPS 2
#define SPREAD .0016
varying vec3 vN, vP, vR; varying float vPress; uniform float uToon; uniform vec3 uJelly, uGlow, uFace; uniform vec4 uMood; uniform float uPat; ${LIGHT}${FACE}
void flesh(vec3 r, float px, inout vec3 b, inout vec3 g, float calm){ // 속살 무늬. calm: 얼굴 둘레는 비운다
  float a = atan(r.x, r.z);
  /*FLESH*/
}
void main(){
  vec3 n = normalize(vN), v = normalize(uEye - vP); n = normalize(n + wob(vR * 6.) * .012);
  float nl = dot(n, uSun), nv = max(dot(n, v), .001), sh = shade(vP + n * .02, .005);
  float px = length(fwidth(vR)) * .7 + .001; vec4 fc = face(vR, uFace, uMood, px); vec3 vQ = uNose * vR; vec3 base = uJelly, glow = uGlow; flesh(vR, px, base, glow, vQ.z > .1 ? smoothstep(1.15, 1.45, length((vQ.xy - uFace.xy) / uFace.z * vec2(.95, 1.4))) : 1.);
  if (uToon > .5) { vec3 q = flat_(base, normalize(vN), v, .85); q = mix(q, vec3(1., .5, .55), fc.y * 1.3); q = mix(q, vec3(.3, .13, .17), fc.x); q = mix(q, vec3(1.), fc.z); q = mix(q, vec3(.98, .45, .5), fc.w); gl_FragColor = vec4(q, 1.); return; }
  vec3 amb = mix(uBg * .4, vec3(.9) + uBg * .15, n.y * .5 + .5) * .66;
  vec3 c = base * (amb + vec3(1.7, 1.64, 1.55) * smoothstep(-.7, 1., nl) * mix(.52, 1., sh) * .68); float dip = clamp(vPress * 7., 0., 1.); c = mix(c, base * 1.06 + glow * .3, dip * .55); c += glow * .1 * (1. - sh); c += glow * (.34 * pow(1. - nv, 1.6) + .3 * smoothstep(.35, -.8, nl)); 
  c = mix(c, vec3(1., .42, .46) * (.35 + .65 * dot(c, vec3(.33))), min(.8, fc.y * (1.15 + uMood.x * .5))); c = mix(c, vec3(.05, .025, .03), fc.x); c = mix(c, vec3(1.), fc.z); c = mix(c, vec3(.95, .2, .22), fc.w);
  vec3 r = reflect(-v, n); float F = .05 + .95 * pow(1. - nv, 5.); c += sky(r, .05) * F * mix(.4, 1., sh); vec3 h = normalize(uSun + v); c += pow(max(dot(n, h), 0.), 420.) * 1.6 * sh;
  gl_FragColor = vec4(tone(c), 1.);
}`;
  const DOZE = { // 볼마다 다르게 할 것. 0은 안 그림(이미 얼굴이 있음), plate는 울퉁불퉁하거나 무늬가 센 볼에 까는 매끈한 자리, k 크기, dx·dy 옮김, ink 먹 색
    snowman: 0, taiyaki: 0, melon: { plate: '#8fd873' }, pineapple: { plate: '#f3b53c' }, strawberry: { ink: '#fff3da' }, grape: { plate: '#8a5fd0', ink: '#fff3da' }, durian: { plate: '#c3c06a' }, coconut: { plate: '#a87a4e' }, dragonfruit: { plate: '#ff7fbe' }, gem: { ink: '#ffffff', plate: '#3f6fe0' }, camera: { ink: '#ffffff', k: 1.05 }, soccer: { ink: '#ffffff', k: 1 }, robot: { k: 1.15 }, rocket: { k: 1.05 },
    lantern: { ink: '#fff3da', rim: '#a8200f' }, knot: { ink: '#fff3da', plate: '#d42a2a' }, yeopjeon: { k: 1.05, ink: '#ffe9c4' }, kite: { k: 1 }, cracker: { ink: '#fff3da' }, yakgwa: { dy: -.37, k: 1.1, ink: '#fff3da' }, mooncake: { plate: '#d99a4e' }, banhchung: { ink: '#fff3da', plate: '#2f8a3f', k: 1.15 }, ketupat: { plate: '#c4dd62' }, clover: { ink: '#fff3da', plate: '#2fa343' }, bamboo: { k: 1 }, dango: { k: 1.05 }, clock: { k: 1.05, dy: -.06 }, heart: { ink: '#fff3da' }, gift: { ink: '#fff3da', rim: '#4a2f9a' }
  };
  const sleepy = b => { // 잠든 얼굴을 스스로 그리지 않는 볼(물건, 과일, 음식)에도 잠든 얼굴을 그린다. 부수면 안에서 깬다
    if (b.asleep || DOZE[b.id] === 0) return ''; const x = b.look.wax, L = [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) / 255), dark = L[0] * .3 + L[1] * .59 + L[2] * .11 < .34, z = DOZE[b.id] || {}, V = c => `vec3(${lin(c).map(v => v.toFixed(4)).join(', ')})`, N = v => v.toFixed(3), light = dark || /^#f/.test(z.ink || '');
    return `; if (uToon < .5) { vec4 z_ = doze(r, vec3(uFace.xy + vec2(${N(z.dx || 0)}, ${N(z.dy || 0)}), uFace.z * ${N(z.k || 1.28)}), px); ${z.plate ? `base = mix(base, ${V(z.plate)}, z_.w * .9); rough = mix(rough, .5, z_.w);` : ''} base = mix(base, ${V(z.rim || (light ? z.plate || '#1c1218' : x))}, z_.z * ${z.plate ? '.9' : light && !z.rim ? '.35' : '.6'}); base = mix(base, ${V(z.cheek || '#ff7a86')}, z_.y); base = mix(base, ${V(z.ink || (dark ? '#fff3da' : '#3a1a16'))}, z_.x); metal = mix(metal, 0., max(z_.x, max(z_.y, ${z.plate ? 'z_.w' : '0.'}))); rough = mix(rough, .6, z_.x); }`; };
  const PAINT = { // 겉무늬. 번호는 look.pat. 새 볼은 paint에 바로 적는다
    1: `float s = sin(a * 9. + 1.1 * sin(r.y * 6.5 + a) + .5 * sin(r.y * 19. + a * 4.) + .3 * sin(r.y * 41.)); base = mix(base, uWax2, smoothstep(.0, .35, s)); base = mix(base, base * vec3(1.15, 1.12, .8), .4 * smoothstep(.6, .95, r.y));`,
    2: `vec3 g = floor(r * 19.); base *= .9 + .1 * smoothstep(.0, .4, length(fract(r * 19.) - .5) - .1 * hash(g)); base = mix(base, vec3(.35, .5, .06), .55 * smoothstep(.62, .78, r.y) * smoothstep(.42, .12, length(r.xz)));`,
    3: `base = mix(uWax2, base, smoothstep(.04, .42, mid)); base = mix(base, vec3(.95, .62, .16), .5 * smoothstep(.5, .7, mid)); base = mix(base, vec3(.16, .2, .03), smoothstep(.84, .95, mid));`,
    4: `float m = length((r.xy - vec2(0., -.27)) * vec2(1., 1.5)) - .33, z = step(.3, r.z); base = mix(base, uWax2, z * (1. - smoothstep(-px, px, m)));
    vec2 n = r.xy - vec2(0., -.13); float nose = max(abs(n.x) * .9 + (-n.y) * .75 - .045, n.y - .035); base = mix(base, vec3(.9, .22, .26), z * (1. - smoothstep(-px, px, nose))); vec2 q = vec2(abs(r.x) - .062, r.y + .2); float w = max(abs(length(q) - .06) - .011, q.y + .005); base = mix(base, vec3(.02, .015, .04), z * (1. - smoothstep(-px, px, w)));
    vec3 e = normalize(vec3(sign(r.x) * .66, .77, .3)); base = mix(base, vec3(.86, .3, .36), 1. - smoothstep(.13, .15, acos(clamp(dot(normalize(r), e), -1., 1.)))); base = mix(base, uWax2, nap(r, uFace, px));`,
    5: `float y = r.y + .1 + .05 * sin(a * 5.); base = mix(uWax2, base, smoothstep(-px - .02, px + .02, y)); vec3 g = r * 3.4; vec2 c = vec2(floor(a * 3.2), floor(r.y * 3.6)); vec2 f = fract(vec2(a * 3.2, r.y * 3.6)) - .5; base = mix(base, base * .55, smoothstep(.1, .14, y) * step(r.z, .55) * (1. - smoothstep(.24, .3, length(f + .2 * (hash(vec3(c, 2.)) - .5))))); base = mix(base, vec3(.02, .06, .09), nap(r, uFace, px));`,
    6: `float f = length((r.xy - vec2(0., -.1)) * vec2(1.02, .92)); float in_ = step(.55, r.z) * (1. - smoothstep(.43 - px, .43 + px, f)); base = mix(base, uWax2, in_); rough = mix(rough, .32, in_); base = mix(base, vec3(.95, .42, .36), in_ * .55 * (1. - smoothstep(.03, .11, length(vec2(abs(r.x) - .27, r.y + .17))))); base = mix(base, vec3(.2, .03, .02), nap(r, uFace, px)); vec2 q = vec2(abs(r.x) - .04, r.y + .22); base = mix(base, vec3(.2, .03, .02), in_ * (1. - smoothstep(-px, px, max(abs(length(q) - .04) - .01, q.y))));`,
    7: `if (r.z > .3) { float R = length(r.xy), t = atan(r.x, r.y), in_ = 1. - smoothstep(.74 - px, .74 + px, R); base = mix(base, uWax2, in_); metal *= 1. - in_; float n = abs(fract(t / 6.28318 * 12. + .5) - .5) / 12. * 6.28318 * R; vec3 ik = vec3(.05, .05, .13);
      base = mix(base, ik, in_ * step(.58, R) * step(R, .68) * (1. - smoothstep(.02 - px, .02 + px, n))); base = mix(base, ik, 1. - smoothstep(-px, px, seg(r.xy, vec2(0.), vec2(-.02, .33)) - .04)); base = mix(base, vec3(.85, .06, .1), 1. - smoothstep(-px, px, seg(r.xy, vec2(.0, -.1), vec2(-.055, .53)) - .022)); base = mix(base, ik, 1. - smoothstep(-px, px, R - .065)); }`,
    9: `vec3 A = abs(r); float top = step(max(A.x, A.z), A.y), b = top > .5 ? min(A.x, A.z) : (A.x > A.z ? A.z : A.x); float rib = 1. - smoothstep(.13 - px, .13 + px, b); vec3 g = fract(r * 2.9 + .5) - .5; vec2 f = top > .5 ? g.xz : (A.x > A.z ? g.zy : g.xy); base = mix(base, base * 1.0 + vec3(.22, .2, .16), 1. - smoothstep(.13 - px * 3., .13 + px * 3., length(f))); base = mix(base, uWax2, rib); rough = mix(rough, .18, rib);`,
    10: `float s = sin(a * 44. + 3. * sin(r.y * 3. + a * 3.)) * .5 + .5, low = smoothstep(-.75, .9, r.y); base = mix(base, vec3(.52, .23, .36), (.10 + .62 * pow(s, 4.)) * low); base *= .93 + .07 * s;`
  }, FLESH = { // 속살 무늬. 번호는 look.jpat. 새 볼은 flesh에 바로 적는다
    1: `float row = floor(r.y * 4.2 + .5); vec2 c = vec2(a * 2.55 + mod(row, 2.) * .5, r.y * 4.2 + .5), f = fract(c) - .5; f.x *= max(.35, length(r.xz)) * 1.5; float s = length(vec2(f.x, f.y * .62 - abs(f.x) * .5)) - .1; b = mix(b, vec3(.035, .012, .01), calm * step(abs(r.y), .72) * (1. - smoothstep(-px * 4., px * 4., s))); b = mix(b, b * vec3(1., 1.25, 1.2), .3 * (.5 + .5 * sin(r.x * 23. + r.y * 31.)));`,
    2: `float s = abs(sin(a * 5.)); b = mix(b * vec3(1., .82, .5), b, smoothstep(.0, .5, s)); b = mix(b, vec3(1., .93, .72), .85 * calm * (1. - smoothstep(.04, .1, s))); b *= .95 + .07 * sin(r.y * 60. + 8. * sin(a * 21.));`,
    3: `b = mix(b, b * vec3(1., .84, .45), .7 * calm * pow(.5 + .5 * sin(a * 26. + sin(r.y * 9.)), 3.));`,
    4: `vec3 c = floor(r * 5.5), f = fract(r * 5.5) - .5; float h = hash(c); vec3 k = h < .25 ? vec3(1., .2, .4) : h < .5 ? vec3(1., .75, .08) : h < .75 ? vec3(.12, .5, 1.) : vec3(.45, .22, .95); f.xy += (vec2(hash(c + 3.), hash(c + 7.)) - .5) * .4; b = mix(b, k, calm * step(.35, fract(h * 7.)) * (1. - smoothstep(.2 - px * 5., .2 + px * 5., length(f))));`,
    5: `g *= 1.7; float s = abs(r.y - .16 - .1 * sin(a * 9.)); b = mix(b, vec3(1., .42, .05), .75 * calm * (1. - smoothstep(.02, .05, s)));`,
    7: `if (r.z > .2) { float R = length(r.xy); b = mix(b, b * vec3(1., .66, .74), calm * (1. - smoothstep(.012, .03, abs(R - .72)))); float t = atan(r.x, r.y); b = mix(b, b * vec3(1., .5, .62), calm * step(.55, R) * step(R, .65) * (1. - smoothstep(.02, .04, abs(fract(t / 6.28318 * 12. + .5) - .5) / 12. * 6.28318 * R))); }`
  };
  const DEPTH = `precision highp float; void main(){ vec3 e = fract(gl_FragCoord.z * vec3(1., 255., 65025.)); e -= e.yzz * vec3(1./255., 1./255., 0.); gl_FragColor = vec4(e, 1.); }`;
  const FLOORV = `attribute vec2 aPos; uniform mat4 uVP; uniform float uFloor; varying vec3 vP; void main(){ vP = vec3(aPos.x * 7., uFloor, aPos.y * 7. - 1.); gl_Position = uVP * vec4(vP, 1.); }`;
  const FLOOR = `precision highp float;
#define TAPS 4
#define SPREAD .0022
varying vec3 vP; uniform vec3 uShade; uniform vec2 uFoot; ${LIGHT}
void main(){ float s = 1. - shade(vP, .003); float r = length((vP.xz - vec2(uFoot.x, 0.)) * vec2(1., 1.15)); float ao = exp(-r*r/(uFoot.y*uFoot.y)) * .55; float fade = 1. - smoothstep(3.6, 6., length(vP.xz)); float a = (1. - (1. - s * .5) * (1. - ao)) * fade; gl_FragColor = vec4(uShade * a, a); }`;
  const FXV = `attribute vec4 aPos; attribute vec4 aNrm; attribute vec4 aId; uniform mat4 uVP; uniform float uPx; varying vec4 vC; varying vec2 vK; void main(){ gl_Position = uVP * vec4(aPos.xyz, 1.); gl_PointSize = clamp(aPos.w * uPx / gl_Position.w, 1., 480.); vC = aNrm; vK = aId.xy; }`;
  const FX = `#extension GL_OES_standard_derivatives : enable
precision highp float; varying vec4 vC; varying vec2 vK;
void main(){ vec2 p = gl_PointCoord * 2. - 1.; p.y = -p.y; float k = vK.x, c = cos(vK.y), s = sin(vK.y), d, sh = 1.; vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c); vec3 col = vC.rgb;
  if (k < .5) { d = length(p) - .9; }
  else if (k < 1.5) { vec2 a = abs(q); d = pow(a.x, .55) + pow(a.y, .55) - .95; }
  else if (k < 2.5) { d = max(abs(q.x) - .8, abs(q.y) * (1. + 1.6 * abs(sin(vK.y * 1.7))) - .52); sh = .8 + .2 * sin(vK.y * 3.); }
  else if (k < 3.5) { q = p * 1.1; q.y -= .2; d = length(vec2(q.x, q.y > 0. ? q.y * .62 : q.y)) - .62 * (1. - .6 * max(0., q.y)); col += .5 * smoothstep(.2, .0, length(q - vec2(-.2, -.15))); }
  else if (k < 4.5) { q.y += .15; float a = q.x * q.x + q.y * q.y - .45; d = a * a * a - q.x * q.x * q.y * q.y * q.y * 1.4; d *= 6.; }
  else if (k < 5.5) { d = abs(length(p) - .82) - .1 * vC.a; }
  else if (k < 6.5) { d = length(q * vec2(1., 2.1)) - .85; sh = .86 + .14 * q.y; }
  else if (k < 7.5) { d = length(p) - .88; sh = length(p) > .62 ? 1. : .84; }
  else if (k < 8.5) { d = max(abs(q.y) * 7. - .9 + abs(q.x) * .9, abs(q.x) - .95); }
  else if (k > 10.5) { float t = atan(p.y, p.x); d = length(p) - (.38 + .52 * pow(abs(cos(t * 4. + vK.y)), 2.2)); }
  else if (k < 9.5) { float r = length(p); gl_FragColor = vec4(col, 1.) * vC.a * .75 * smoothstep(1., .25, r); return; }
  else { d = length(p) - .86; float r = length(p); float rim = smoothstep(.62, .84, r), hi = 1. - smoothstep(.1, .16, length(p - vec2(-.35, .4))); float aa = fwidth(d) + .01; gl_FragColor = vec4(col, 1.) * vC.a * (rim * .85 + hi + .16) * (1. - smoothstep(-aa, aa, d)); return; }
  float aa = fwidth(d) + .01, a = (1. - smoothstep(-aa, aa, d)) * vC.a; if (a < .01) discard; gl_FragColor = vec4(min(col * sh, 1.) * a, a); }`;
  const RIBV = `attribute vec3 aPos; attribute vec4 aSide; uniform mat4 uModel, uVP; uniform float uWide, uAsp; varying vec2 vS; void main(){ vec4 a = uVP * uModel * vec4(aPos, 1.), b = uVP * uModel * vec4(aPos + aSide.xyz, 1.); vec2 d = normalize((b.xy / b.w - a.xy / a.w) * vec2(uAsp, 1.) + 1e-6); a.xy += vec2(-d.y / uAsp, d.x) * uWide * sign(aSide.w) * a.w; a.z -= .02 * a.w; vS = vec2(abs(aSide.w) - 1., sign(aSide.w)); gl_Position = a; }`;
  const RIB = `precision highp float; varying vec2 vS; uniform float uGo, uFrom; uniform vec3 uInk, uRim; void main(){ if (vS.x > uGo || vS.x < uFrom) discard; gl_FragColor = vec4(mix(uInk, uRim, step(.55, abs(vS.y))), 1.); }`;

  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
  const lin = h => hex(h).map(x => Math.pow(x, 2.2));
  const mm = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const v3 = { sub: (a, b) => a.map((x, i) => x - b[i]), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: a => { const l = Math.hypot(...a); return a.map(x => x / l); } };
  const aim = (e, t) => { const z = v3.norm(v3.sub(e, t)), x = v3.norm(v3.cross([0, 1, 0], z)), y = v3.cross(z, x); return { x, y, z, m: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -v3.dot(x, e), -v3.dot(y, e), -v3.dot(z, e), 1] }; };

  class View {
    constructor(gl, core) {
      this.gl = gl; this.core = core; if (!gl.getExtension('OES_texture_float') || !gl.getExtension('OES_standard_derivatives') || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 2) throw new Error('이 기기의 그래픽 기능이 모자랍니다');
      const P = (v, f, d = '') => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, d + v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); p.log = (p.log || '') + (gl.getShaderInfoLog(x) || ''); }); (/aSide/.test(v) ? ['aPos', 'aNrm', 'aId', 'aFan', 'aSide'] : ['aPos', 'aNrm', 'aId', 'aFan', 'aTo', 'aToN', 'aSo', 'aSoN']).forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('셰이더: ' + p.log + gl.getProgramInfoLog(p)); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
      this.skin = {}; this.dress = b => this.skin[b.id] || (this.skin[b.id] = { wax: P(VERT, WAX.replace('/*PAINT*/', () => (b.paint || PAINT[b.look.pat] || '') + sleepy(b)), '#define WAX\n'), jelly: P(VERT, JELLY.replace('/*FLESH*/', () => b.flesh || FLESH[b.look.jpat] || '')) });
      this.P = { waxD: P(VERT, DEPTH, '#define WAX\n'), jellyD: P(VERT, DEPTH), floor: P(FLOORV, FLOOR), rib: P(RIBV, RIB), fx: P(FXV, FX) }; this.fxB = gl.createBuffer(); this.fx = null;
      const buf = (t, d, u) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u || gl.STATIC_DRAW); return b; }; this.buf = buf;
      this.jel = {}; for (const b of core.BALLS) this.jel[b.id] = null; this.quad = buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
      const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
      this.cellT = tex(); this.edgeT = tex(); this.shT = tex(); this.SH = 1024; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.SH, this.SH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.shT, 0); const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, this.SH, this.SH); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.cam = { w: 1, h: 1, cx: 0, cy: .1, size: .8, lift: .24, shake: [0, 0] }; this.rib = null; this.go = 0; this.lines = []; this.quiet = false;
    }
    load(game) {
      const gl = this.gl, b = game.ball; this.game = game; if (this.wax) gl.deleteBuffer(this.wax); this.wax = this.buf(gl.ARRAY_BUFFER, game.shell.mesh); this.count = game.shell.mesh.length / 12; if (this.morph) for (const x of new Set(this.morph)) gl.deleteBuffer(x); const mo = this.core.BREAK.morph(game.shell, b), m0 = this.buf(gl.ARRAY_BUFFER, mo[0]); this.morph = [m0, mo[1] === mo[0] ? m0 : this.buf(gl.ARRAY_BUFFER, mo[1])];
      if (!this.jel[b.id]) { const j = this.core.jelly(b); this.jel[b.id] = { v: this.buf(gl.ARRAY_BUFFER, j.v), i: this.buf(gl.ELEMENT_ARRAY_BUFFER, j.ix), n: j.ix.length }; } this.dress(b); this.ribbon(null); this.unline();
    }
    scene(s) { this.sc = { bg: lin(s.bg), shade: hex(s.ink).map((x, i) => x * .42 + .02), sun: v3.norm([s.sun, 1.05, .8]) }; }
    ribbon(path) { // 가장 긴 금을 덧그리는 띠
      const gl = this.gl; if (this.rib) gl.deleteBuffer(this.rib.b); this.rib = null; this.go = 0; if (!path || path.length < 2) return; const o = [], n = path.length - 1;
      path.forEach((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(n, i + 1)], d = v3.sub(b, a), k = 1 + i / n; o.push(...p, ...d, k, ...p, ...d, -k); }); this.rib = { b: this.buf(gl.ARRAY_BUFFER, new Float32Array(o)), n: path.length * 2 };
    }
    line(paths, o = {}) { // 볼에 붙은 빛줄기 여러 가닥. 돌려받은 것의 go, from, ink, wide를 바꿔 움직인다. unline()으로 모두 지운다
      const a = [], n0 = p => p.length - 1; for (const path of paths) { const n = n0(path); if (n < 1) continue; path.forEach((p, i) => { const d = v3.sub(path[Math.min(n, i + 1)], path[Math.max(0, i - 1)]), k = 1 + i / n, A = [...p, ...d, k], B = [...p, ...d, -k]; if (!i && a.length) a.push(...a.slice(-7), ...A); a.push(...A, ...B); }); }
      const L = { b: this.buf(this.gl.ARRAY_BUFFER, new Float32Array(a)), n: a.length / 7, go: 1, from: -1, ink: '#ffffff', rim: '#1a0a0a', wide: .013, ...o }; this.lines.push(L); return L; }
    unline() { for (const l of this.lines) this.gl.deleteBuffer(l.b); this.lines = []; }
    camera() { // size: 볼 너비가 화면 너비에서 차지하는 몫, cy: 볼 중심의 높이(-1~1)
      const c = this.cam, asp = c.w / c.h, f = 1 / Math.tan(.26), b = this.game.ball, half = b.fit / Math.min(c.size, c.size * .52 / asp), dist = half * f / asp, e = c.lift, eye = [0, Math.sin(e) * dist + .05, Math.cos(e) * dist], L = aim(eye, [0, b.mid === undefined ? .05 : b.mid, 0]);
      const n = Math.max(.5, dist - 5), r = dist + 9, pr = [f / asp, 0, 0, 0, 0, f, 0, 0, -(c.cx + c.shake[0]), -(c.cy + c.shake[1]), (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; this.eye = eye; this.L = L; this.f = f; this.asp = asp; this.VP = mm(pr, L.m);
    }
    ray(x, y) { const c = this.cam, a = (x - c.cx - c.shake[0]) * this.asp / this.f, b = (y - c.cy - c.shake[1]) / this.f, L = this.L; return [this.eye, v3.norm([0, 1, 2].map(i => L.x[i] * a + L.y[i] * b - L.z[i]))]; }
    attribs(b, stride, list) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); for (const [i, n, o] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, o * 4); } }
    draw(mood = [0, 0]) {
      const gl = this.gl, g = this.game, P = this.P, s = this.sc, b = g.ball, k = b.look; this.camera();
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.cellT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, g.cw, g.ch, 0, gl.RGBA, gl.FLOAT, g.cellTex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.edgeT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 64, g.eh, 0, gl.RGBA, gl.FLOAT, g.edgeTex);
      const S = s.sun, L = aim(S.map(x => x * 6), [0, -.2, .1]), z = 2.7, SVP = mm([1 / z, 0, 0, 0, 0, 1 / z, 0, 0, 0, 0, -1 / 5, 0, 0, 0, -6 / 5, 1], L.m);
      const dn = new Float32Array(D * 4), dd = new Float32Array(D * 4); g.dents.forEach((x, i) => { dn.set([...x.c, x.r], i * 4); dd.set([...x.n, x.x], i * 4); });
      const m = g.mat, sc = g.scale, nm = [0, 1, 2, 4, 5, 6, 8, 9, 10].map((i, j) => m[i] / (sc[j % 3] ** 2));
      const use = p => { const u = p.u; gl.useProgram(p.p); gl.uniformMatrix3fv(u.uNose, false, g.noseM || [1, 0, 0, 0, 1, 0, 0, 0, 1]); gl.uniform1f(u.uMelt, this.core.BREAK.of(b).move === 'melt' ? 1 : 0); gl.uniform1f(u.uLow, g.floor); gl.uniform1i(u.uCells, 0); gl.uniform1i(u.uEdges, 1); gl.uniform1i(u.uShadow, 2); gl.uniform2f(u.uCellSize, g.cw, g.ch); gl.uniform2f(u.uEdgeSize, 64, g.eh); gl.uniformMatrix4fv(u.uModel, false, m); gl.uniformMatrix3fv(u.uNrm, false, nm); gl.uniform4fv(u.uDent, dn); gl.uniform4fv(u.uDir, dd); gl.uniformMatrix4fv(u.uVP, false, this.VP); gl.uniform3fv(u.uSun, S); gl.uniform3fv(u.uEye, this.eye); gl.uniform3fv(u.uBg, s.bg); gl.uniformMatrix4fv(u.uSVP, false, SVP); return u; };
      const J = this.jel[b.id], wax = () => { this.attribs(this.wax, 12, [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 3, 9]]); this.morph.forEach((x, k) => { gl.bindBuffer(gl.ARRAY_BUFFER, x); for (const [i, o] of [[4 + k * 2, 0], [5 + k * 2, 6]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.SHORT, true, 12, o); } }); gl.drawArrays(gl.TRIANGLES, 0, this.count); }, jel = () => { this.attribs(J.v, 6, [[0, 3, 0], [1, 3, 3]]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, J.i); gl.drawElements(gl.TRIANGLES, J.n, gl.UNSIGNED_SHORT, 0); };
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE);
      let u; this.n = (this.n || 0) + 1; if (!this.lite || this.n % (this.lite * 2) === 1) { // 느린 기기(1)에서는 그림자를 한 장 걸러, 아주 느린 기기(2)에서는 네 장에 한 번만 다시 그린다
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.SH, this.SH); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      u = use(P.waxD); gl.uniformMatrix4fv(u.uVP, false, SVP); wax(); u = use(P.jellyD); gl.uniformMatrix4fv(u.uVP, false, SVP); jel(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cam.w, this.cam.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, this.shT);
      if (!g.noFloor) { u = use(P.floor); gl.uniform1f(u.uFloor, g.floor); gl.uniform3fv(u.uShade, s.shade); gl.uniform2f(u.uFoot, g.pos[0], b.foot || .62); gl.depthMask(false); this.attribs(this.quad, 2, [[0, 2, 0]]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); }
      const K = this.dress(b); u = use(K.wax); gl.uniform3fv(u.uWax, lin(k.wax)); gl.uniform3fv(u.uCut, lin(k.cut)); gl.uniform3fv(u.uWax2, lin(k.wax2 || '#fff')); gl.uniform3fv(u.uFace, this.toon ? [b.face[0], b.face[1], b.face[2] * 1.28] : b.face); gl.uniform4f(u.uMat, k.rough, k.metal, k.bump, k.freq); gl.uniform3f(u.uGrain, k.pat || 0, b.rope || 0, k.shiny || 0); gl.uniform1f(u.uToon, this.toon ? 1 : 0); wax();
      u = use(K.jelly); gl.uniform1f(u.uToon, this.toon ? 1 : 0); gl.uniform3fv(u.uJelly, lin(k.jelly)); gl.uniform3fv(u.uGlow, lin(k.glow)); gl.uniform3fv(u.uFace, this.toon ? [b.face[0], b.face[1], b.face[2] * 1.28] : b.face); gl.uniform4f(u.uMood, mood[0], mood[1], mood[2] || 0, mood[3] || 0); gl.uniform1f(u.uPat, k.jpat || 0); jel();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (this.rib && this.go > 0) for (const [w, a, r] of [[.021, '#ffffff', '#1a0a0a']]) { u = use(P.rib); gl.uniform1f(u.uWide, w * .62); gl.uniform1f(u.uAsp, this.asp); gl.uniform1f(u.uGo, this.go); gl.uniform1f(u.uFrom, -1); gl.uniform3fv(u.uInk, hex(a)); gl.uniform3fv(u.uRim, hex(r)); this.attribs(this.rib.b, 7, [[0, 3, 0], [4, 4, 3]]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.rib.n); }
      if (!this.quiet) for (const l of this.lines) if (l.go > 0 && l.n) { u = use(P.rib); gl.uniform1f(u.uWide, l.wide); gl.uniform1f(u.uAsp, this.asp); gl.uniform1f(u.uGo, l.go); gl.uniform1f(u.uFrom, l.from); gl.uniform3fv(u.uInk, hex(l.ink)); gl.uniform3fv(u.uRim, hex(l.rim)); this.attribs(l.b, 7, [[0, 3, 0], [4, 4, 3]]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, l.n); }
      if (this.fx && this.fx.n) { const F = this.fx; u = use(P.fx); gl.uniform1f(u.uPx, this.f * this.cam.h * .5); gl.depthMask(false); gl.bindBuffer(gl.ARRAY_BUFFER, this.fxB); gl.bufferData(gl.ARRAY_BUFFER, F.data.subarray(0, F.n * 12), gl.DYNAMIC_DRAW); this.attribs(this.fxB, 12, [[0, 4, 0], [1, 4, 4], [2, 4, 8]]); gl.drawArrays(gl.POINTS, 0, F.n); gl.depthMask(true); }
    }
  }
  return { View, hex };
});
