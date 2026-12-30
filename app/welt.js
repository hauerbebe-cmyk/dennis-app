/* Köln am Rhein, in Echtzeit: Sonnenstand und Wetter bestimmen Himmel, Licht und Wasser.
   Jeder geschaffte Habit macht ein Haus vorne hell, jeder geschaffte Schritt eins dahinter, alle Habits den Dom. */
'use strict';
const mixe = (a, b, t) => a + (b - a) * t, stufe = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mixC = (a, b, t) => a.map((v, i) => mixe(v, b[i], t));
/* Sonnenhöhe über Köln in Grad, vormittags früh = true */
function sonne(d) {
  const R = Math.PI / 180, n = d.getTime() / 864e5 + 2440587.5 - 2451545, g = (357.528 + .9856003 * n) * R, l = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = 23.439 * R;
  const de = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), H = ((18.697374558 + 24.06570982441908 * n) % 24) * 15 * R + 6.96 * R - ra, p = 50.94 * R;
  return { h: Math.asin(Math.sin(p) * Math.sin(de) + Math.cos(p) * Math.cos(de) * Math.cos(H)) / R, frueh: Math.sin(H) < 0 };
}
//           Höhe  oben       Mitte      Horizont   Wasser tief Wasser hell Glitzern
const TAGE = [[-9, '#080D1C', '#28345B', '#3B4469', '#121B30', '#202E49', '#31466B'], [-3, '#26315C', '#80698F', '#E09F8B', '#27304F', '#5A5474', '#D9A08F'], [4, '#5C8CBC', '#A9C2D6', '#F2D2AD', '#2F5870', '#5D8796', '#F4DDBE'], [14, '#4A90CC', '#8DC0E0', '#D7E8EE', '#25657F', '#4A90A6', '#CFEAF0']].map((z) => [z[0], ...z.slice(1).map(hex)]);
const GRAU = [['#0D121E', '#1B2334', '#323B50', '#10171F', '#1F2936', '#34404F'], ['#8996A3', '#A8B3BC', '#C8D0D4', '#47606B', '#6C858E', '#A9BCC1']].map((z) => z.map(hex));
const FARBEN = [0x865a4e, 0x9a8262, 0x5f7284, 0x75806f, 0x8f6c62, 0x776a7e, 0x9c8d7c, 0x586a74, 0x846c55];
class Welt {
  constructor(canvas, n) {
    const T = THREE; this.c = canvas; this.n = n; this.ziel = Array(n).fill(0); this.ist = Array(n).fill(0); this.dom = 0; this.domZ = 0; this.t = 0; this.dreh = 0; this.drehZ = 0; this.hin = 0; this.wz = { cover: .3, regen: 0, schnee: 0, liegt: 0, nebel: 0, blitz: 0, wind: 8 }; this.wi = null; this.uhrzeit = null; this.dachM = []; this.bodenM = []; this.lampen = [];
    let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647; this.z = z;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    const S = this.s = new T.Scene(); S.fog = new T.FogExp2(0x222c4c, 0.0075);
    this.cam = new T.PerspectiveCamera(27, 1, 1, 700);
    this.hemi = new T.HemisphereLight(0x7d9ad6, 0x141a2a, 1.25); S.add(this.hemi); const m = this.dir = new T.DirectionalLight(0xa9c1f2, 1.9); m.position.set(16, 22, -8); m.castShadow = true; m.shadow.mapSize.set(1024, 1024); Object.assign(m.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 5, far: 60 }); m.shadow.bias = -0.0008; m.shadow.normalBias = 0.03; S.add(m);
    const vorn = this.vorn = new T.DirectionalLight(0x6d82b8, 0.8); vorn.position.set(-8, 9, 18); S.add(vorn);
    this.glanzT = this.schein(); this.himmel(); this.wasser(); this.insel(); this.domBau(); this.haeuser(); this.bruecke(); this.gruen(); this.ferne(); this.boot(); this.leute(); this.niederschlag(); r.shadowMap.needsUpdate = true;
  }
  mat(c, o) { return new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o }); }
  add(g, m, x, y, z, p) { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; (p || this.s).add(e); return e; }
  schein() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.42)'); g.addColorStop(.5, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
  glanz(x, y, z, gr, c, o, p) { const m = new THREE.SpriteMaterial({ map: this.glanzT, color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), e = new THREE.Sprite(m); e.position.set(x, y, z); e.scale.setScalar(gr); (p || this.s).add(e); return e; }
  himmel() {
    this.hm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null }, b: { value: null }, c: { value: null }, st: { value: 1 }, hz: { value: .75 }, asp: { value: 1 }, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `uniform vec3 a,b,c;uniform float st,hz,asp,t;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float y=clamp((1.-u.y)/(1.-hz),0.,1.);vec3 k=y<.6?mix(a,b,y/.6):mix(b,c,smoothstep(.6,1.,y));
 vec2 g=vec2(u.x*asp,u.y)*46.,i=floor(g),f=fract(g)-.5;float r=h(i);vec2 o=(vec2(h(i+7.),h(i+13.))-.5)*.7;
 k+=vec3(.85,.9,1.)*smoothstep(.07*(.6+h(i+3.)),.0,length(f-o))*step(.72,r)*st*(1.-y)*(.65+.35*sin(t*1.5+r*90.));gl_FragColor=vec4(k,1.);}` });
    const e = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.hm); e.frustumCulled = false; e.renderOrder = -10; this.s.add(e);
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 46; i++) { const px = 40 + this.z() * 176, m = 1 - Math.abs(px - 128) / 118, py = 84 - this.z() * 44 * m, rr = 12 + this.z() * 26 * m, g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); }
    const tx = new THREE.CanvasTexture(c); this.wolken = Array.from({ length: 13 }, (_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })), k = 34 + this.z() * 44; sp.scale.set(k, k * .42, 1); sp.position.set(-90 + i * 14.5, 14 + this.z() * 26, -230 - this.z() * 60); sp.renderOrder = -5; sp.ab = i / 13; this.s.add(sp); return sp; });
  }
  wasser() {
    this.wm = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, w: { value: 0 }, n1: { value: 1 }, sp: { value: 1 }, wd: { value: 1 }, a: { value: null }, b: { value: null }, c: { value: null }, hz: { value: null }, sc: { value: null }, fg: { value: .0098 } }, vertexShader: 'varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `uniform float t,w,n1,sp,wd,fg;uniform vec3 a,b,c,hz,sc;varying vec3 p;
float h(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=p.xz;float e=distance(cameraPosition,p);
 float wl=n(vec2(q.x*.55+t*.12*wd,q.y*2.6-t*.1))*.6+n(vec2(q.x*1.5-t*.2*wd,q.y*6.+t*.15))*.4;
 vec3 k=mix(a,b,wl);k=mix(k,c,smoothstep(.69,.84,wl)*.62*smoothstep(130.,18.,e));
 float mo=exp(-pow((q.x-3.6+(q.y+6.)*.17)/2.8,2.))*smoothstep(-6.,-40.,q.y);k=mix(k,sc,mo*smoothstep(.42,.75,wl)*.62*sp);
 float ufer=smoothstep(4.5,0.,abs(q.y-5.6))*smoothstep(8.5,5.,abs(q.x))*step(4.,q.y);
 float str=.35+.65*n(vec2(q.x*2.2,q.y*.35+t*.05));k+=vec3(.62,.34,.14)*ufer*str*smoothstep(.34,.75,wl)*w*n1;
 float rl=length(vec2(q.x/8.1,q.y/5.3));k=mix(k,c,smoothstep(.06,0.,abs(rl-1.05-.02*sin(t*.7)-.03*wl))*.5);
 float f=1.-exp(-pow(e*fg,2.));gl_FragColor=vec4(mix(k,hz,f),1.);}` });
    const e = new THREE.Mesh(new THREE.PlaneGeometry(900, 620), this.wm); e.rotation.x = -Math.PI / 2; e.position.set(0, 0, -280); this.s.add(e);
  }
  insel() {
    const T = THREE, f = (k, dz) => { const sh = new T.Shape(); for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2, u = 1 + .035 * Math.sin(a * 3 + 1) + .02 * Math.sin(a * 5), x = Math.cos(a), y = Math.sin(a), q = v => Math.sign(v) * Math.pow(Math.abs(v), .72); sh.lineTo(q(x) * 7.7 * k * u, q(y) * 4.7 * k * u); } return new T.ExtrudeGeometry(sh, { depth: dz, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2, curveSegments: 40 }); };
    [[1, .5, 0x4a4f5e, -.1], [.965, .16, 0x5d6170, .5], [.86, .1, 0x2f4038, .62]].forEach(([k, d, c, y]) => { const mm = this.mat(c); if (y > .4) this.bodenM.push(mm); const e = this.add(f(k, d), mm, 0, y, 0); e.rotation.x = -Math.PI / 2; });
    const pl = this.add(new T.BoxGeometry(8.4, .06, 2.1), this.mat(0x6b6a72), .3, .82, -.45); pl.castShadow = false; const pr = this.add(new T.BoxGeometry(11.6, .06, .8), this.mat(0x65656f), 0, .82, 3.0); pr.castShadow = false;
    for (let i = -5; i <= 5; i++) { const x = i * 1.12; this.add(new T.CylinderGeometry(.018, .028, .72, 6), this.mat(0x20242f), x, 1.18, 3.35); const k = this.add(new T.SphereGeometry(.055, 8, 6), new T.MeshBasicMaterial({ color: 0xffdda6 }), x, 1.57, 3.35); k.castShadow = false; this.lampen.push([this.glanz(x, 1.57, 3.35, .85, 0xffb766, .55), .55]); }
    const l = new T.PointLight(0xffb066, 7, 9); l.position.set(-3, 2, 3.8); this.s.add(l); const l2 = l.clone(); l2.position.x = 3.4; this.s.add(l2); this.pl = [l, l2];
  }
  domBau() {
    const T = THREE, G = this.domG = new T.Group(), st = this.mat(0x5b6070), st2 = this.mat(0x4a4f60), da = this.mat(0x2e3a45); this.dachM.push(da); G.position.set(-2.55, .84, -1.75); this.s.add(G);
    this.dmF = new T.MeshStandardMaterial({ color: 0x20283a, emissive: 0xffa245, emissiveIntensity: 0, roughness: .6 }); const B = (w, h, d, x, y, z, m) => this.add(new T.BoxGeometry(w, h, d), m || st, x, y, z, G);
    const dach = (w, h, l, x, y, z, ry) => { const sh = new T.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, h); sh.lineTo(w / 2, 0); const e = this.add(new T.ExtrudeGeometry(sh, { depth: l, bevelEnabled: false }), da, x, y, z, G); e.rotation.y = ry || 0; return e; };
    B(1.25, 2.0, 3.6, 0, 1, -1.1); dach(1.35, .95, 3.65, 0, 2, -2.95); B(2.5, 1.15, 3.2, 0, .57, -1.1, st2); B(3.1, 2.0, 1.0, 0, 1, -1.5); dach(1.1, .8, 3.1, -1.55, 2, -1.5, Math.PI / 2);
    this.add(new T.ConeGeometry(.16, 1.5, 6), da, 0, 3.6, -1.5, G);
    [-1, 1].forEach((q) => { const x = q * .72; B(1.02, 2.5, 1.02, x, 1.25, .85); B(.84, 1.35, .84, x, 3.1, .85); const o = this.add(new T.CylinderGeometry(.34, .42, .95, 8), st, x, 4.2, .85, G); o.rotation.y = Math.PI / 8; const h = this.add(new T.ConeGeometry(.38, 2.15, 8), st2, x, 5.72, .85, G); h.rotation.y = Math.PI / 8; B(.035, .3, .035, x, 6.9, .85); B(.17, .035, .035, x, 6.92, .85);
      for (const a of [-1, 1]) for (const b of [-1, 1]) { [[.5, 2.5, .72, .1], [.41, 3.78, .8, .085]].forEach(([w, y, hh, rr]) => this.add(new T.ConeGeometry(rr, hh, 4), st2, x + a * w, y + hh / 2, .85 + b * w, G)); }
      [[.17, .95, .62], [.17, 1.0, 2.0 - .1], [.15, .9, 3.1]].forEach(([w, h, y], i) => { for (const a of [-1, 1]) { this.add(new T.PlaneGeometry(w, h), this.dmF, x + a * .2, y + .06, .85 + (i < 2 ? .515 : .425), G).castShadow = false; } }); for (const a of [-1, 0, 1]) B(.07, 2.6, .1, x + a * .46, 1.3, 1.37, st2); });
    const rs = this.add(new T.CircleGeometry(.24, 20), this.dmF, 0, 1.75, 1.0, G); rs.castShadow = false; B(.5, 2.6, .5, 0, 1.3, .7); dach(.62, .7, .3, 0, 2.6, .72); rs.position.z = .96; this.add(new T.PlaneGeometry(.3, .55), this.dmF, 0, .35, .96, G).castShadow = false;
    for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { const e = this.add(new T.PlaneGeometry(.2, .75), this.dmF, q * .632, 1.45, -2.6 + i * .55, G); e.rotation.y = q * Math.PI / 2; e.castShadow = false; const k = this.add(new T.ConeGeometry(.07, .5, 4), st2, q * 1.2, 1.4, -2.6 + i * .55, G); k.castShadow = false; }
    this.dl = [[-.2, .7, 3.1, 26], [-2.4, 1.2, 1.6, 14], [2.2, 1.0, 1.8, 12]].map(([x, y, z, i]) => { const l = new T.PointLight(0xffbe74, 0, 9); l.position.set(x, y, z); l.i = i; G.add(l); return l; }); this.dg = this.glanz(0, 3.6, 1.1, 9, 0xffa850, 0, G);
  }
  reihe(n) { // eine Zeile Häuser, so viele wie Habits heute
    n = Math.max(3, Math.min(11, n)); if (this.h && this.h.length === n) return; if (this.hG) { this.s.remove(this.hG); this.hG.traverse((o) => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.dachM = this.dachM.filter((m) => !m.reihe); }
    const T = THREE, F = FARBEN; this.h = []; this.ist = Array(n).fill(0); this.hG = new T.Group(); this.s.add(this.hG); const br = Math.min(.98, 9.4 / n), x0 = -br * n / 2 + br / 2 + .15;
    for (let i = 0; i < n; i++) {
      const g = new T.Group(), hh = 1.35 + this.z() * .75, w = br * .95, m = this.mat(F[i % F.length]), fm = new T.MeshStandardMaterial({ color: 0x161d2c, emissive: 0xff9d3c, emissiveIntensity: 0, roughness: .5 }), d = 1.05, dm = this.mat([0x3a3f4e, 0x4b3f43, 0x353d49][i % 3]); dm.reihe = 1; this.dachM.push(dm); g.position.set(x0 + i * br, .84, 1.75 + (i % 2 ? .06 : 0)); this.hG.add(g); this.add(new T.BoxGeometry(w, hh, d), m, 0, hh / 2, 0, g);
      const sh = new T.Shape(), gh = w * .78; sh.moveTo(-w / 2, 0); if (i % 3 === 1) { [[-.5, .2], [-.36, .2], [-.36, .46], [-.2, .46], [-.2, .75], [.2, .75], [.2, .46], [.36, .46], [.36, .2], [.5, .2]].forEach(([a, b]) => sh.lineTo(a * w, b * gh * 1.2)); } else sh.lineTo(0, gh); sh.lineTo(w / 2, 0); this.add(new T.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: false }), m, 0, hh, d / 2 - .1, g);
      const ds = new T.Shape(); ds.moveTo(-w / 2 - .04, -.03); ds.lineTo(0, gh * .93); ds.lineTo(w / 2 + .04, -.03); this.add(new T.ExtrudeGeometry(ds, { depth: d - .06, bevelEnabled: false }), dm, 0, hh, -d / 2, g); this.add(new T.BoxGeometry(.12, .4, .12), this.mat(0x4a4148), w * .24, hh + gh * .75, -.2, g);
      const et = Math.floor(hh / .48); for (let y = 0; y < et; y++) for (const a of [-1, 0, 1]) { if (y === 0 && a === 0) { this.add(new T.PlaneGeometry(.17, .32), this.mat(0x2a1f1c), 0, .17, d / 2 + .006, g).castShadow = false; continue; } const e = this.add(new T.PlaneGeometry(w * .17, .23), fm, a * w * .29, .24 + y * .46, d / 2 + .008, g); e.castShadow = false; } const gi = this.add(new T.PlaneGeometry(.13, .18), fm, 0, hh + gh * .3, d / 2 + .008, g); gi.castShadow = false;
      const l = new T.PointLight(0xffa850, 0, 4.2); l.position.set(0, .75, 1.15); g.add(l); const s = this.glanz(0, hh * .5, .75, 2.5, 0xff9a45, 0, g), voll = new T.Color(F[i % F.length]), hs = {}; voll.getHSL(hs); const matt = new T.Color().setHSL(hs.h, hs.s * .3, hs.l * .82), rauch = [0, 1, 2].map(() => { const q = new T.Sprite(new T.SpriteMaterial({ map: this.glanzT, color: 0xdfe5ee, transparent: true, opacity: 0, depthWrite: false })); g.add(q); return q; }); this.h.push({ fm, l, s, g, m, voll, matt, rauch, rx: w * .24, ry: hh + gh * .75 + .25 });
    }
    this.r.shadowMap.needsUpdate = true;
  }
  haeuser() {
    this.reihe(this.n); const T = THREE, F = FARBEN; this.hinten = [];
    [[2.2, -1.9, .3], [3.5, -2.1, -.1], [4.7, -1.5, -.5], [1.1, -2.9, .1], [-5.6, -.9, .5], [-5.2, -2.3, .2]].forEach(([x, z, ry], i) => { const g = new T.Group(), h = .8 + this.z() * .5; g.position.set(x, .84, z); g.rotation.y = ry; this.s.add(g); this.add(new T.BoxGeometry(1, h, .95), this.mat(F[(i * 4 + 2) % 9]), 0, h / 2, 0, g); const sh = new T.Shape(); sh.moveTo(-.55, 0); sh.lineTo(0, .55); sh.lineTo(.55, 0); const dm = this.mat(0x39404f); this.dachM.push(dm); this.add(new T.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }), dm, 0, h, -.5, g); const fm = new T.MeshStandardMaterial({ color: 0x1b2333, emissive: 0xff9d3c, emissiveIntensity: 0, roughness: .5 }); [-.24, .24].forEach((a) => { this.add(new T.PlaneGeometry(.17, .22), fm, a, h * .55, .482, g).castShadow = false; }); this.hinten.push({ fm, s: this.glanz(0, h * .5, .7, 2.2, 0xff9a45, 0, g), v: 0 }); });
  }
  bruecke() {
    const T = THREE, G = new T.Group(), st = this.mat(0x4c5a68, { roughness: .7 }); G.position.set(-27, 0, -17); G.scale.set(1.25, 1.55, 1.25); this.s.add(G); this.add(new T.BoxGeometry(46, .14, .85), st, 21, 1.05, 0, G);
    for (let b = 0; b < 5; b++) { const x0 = b * 8.2 + .4, w = 7.8; this.add(new T.BoxGeometry(.55, 1.5, 1.1), this.mat(0x565b69), x0 - .1, .35, 0, G); for (const q of [-1, 1]) { const c = new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new T.Vector3(x0 + w * i / 12, 1.1 + 1.75 * (1 - Math.pow(i / 6 - 1, 2)), q * .4))); this.add(new T.TubeGeometry(c, 26, .06, 5), st, 0, 0, 0, G); for (let i = 1; i < 12; i++) { const h = 1.75 * (1 - Math.pow(i / 6 - 1, 2)); this.add(new T.BoxGeometry(.03, h, .03), st, x0 + w * i / 12, 1.1 + h / 2, q * .4, G); } } for (let i = 0; i < 3; i++) this.lampen.push([this.glanz(x0 + 1.4 + i * 2.6, 1.3, .5, .55, 0xffc27a, .6, G), .6]); }
    this.zug = new T.Group(); for (let i = 0; i < 3; i++) { this.add(new T.BoxGeometry(1.5, .3, .3), this.mat(0x7e2f2f), i * 1.58, 1.34, 0, this.zug); const f = this.add(new T.BoxGeometry(1.3, .1, .31), new T.MeshBasicMaterial({ color: 0xffd898 }), i * 1.58, 1.39, 0, this.zug); f.castShadow = false; } G.add(this.zug);
  }
  gruen() {
    const T = THREE, st = this.mat(0x3a302b), F = [0x30483f, 0x3b5446, 0x2a4142].map((c) => this.mat(c)); this.laub = F; const baum = (x, z, k, y) => { const g = new T.Group(); g.position.set(x, y || .8, z); g.scale.setScalar(k); this.s.add(g); this.add(new T.CylinderGeometry(.035, .06, .55, 6), st, 0, .27, 0, g); for (let i = 0; i < 5; i++) { const a = i * 2.4; this.add(new T.IcosahedronGeometry(.23 + this.z() * .1, 2), F[i % 3], Math.cos(a) * .17, .62 + i * .085, Math.sin(a) * .17, g); } };
    [[-6.2, 1.6, 1], [-5.7, 2.4, .85], [5.6, 2.1, 1], [6.2, 1.2, .9], [5.9, .3, .8], [-6.5, .4, .9], [-4.6, -3.1, 1], [-3.6, -3.7, .8], [.2, -3.4, .9], [2.6, -3.3, 1], [4.2, -3.1, .9], [5.6, -2.5, .8], [1.4, -.9, .8], [3.2, -.55, .75], [-6.3, -1.9, .8], [-.4, -2.2, .7]].forEach(([x, z, k]) => baum(x, z, k * 1.15));
  }
  ferne() {
    const T = THREE, F = this.fern = new T.Group(), m = new T.MeshBasicMaterial({ color: 0x2b3657, fog: false }), m2 = new T.MeshBasicMaterial({ color: 0x25325230 & 0xffffff }); m2.fog = false; m2.color.set(0x323d60); let x = -95; while (x < 95) { const w = 2 + this.z() * 4.5, h = 1.2 + Math.pow(this.z(), 2.4) * 7, z = -150 - this.z() * 12, e = new T.Mesh(new T.BoxGeometry(w, h, 2), this.z() > .5 ? m : m2); e.position.set(x, h / 2, z); F.add(e); for (let i = 0; i < 2; i++) if (this.z() > .45) this.lampen.push([this.glanz(x + (this.z() - .5) * w, .4 + this.z() * h * .8, z + 1.2, 2, this.z() > .8 ? 0xa9c4ff : 0xffbf7d, .5, F), .5]); x += w * .92; }
    const tu = new T.Mesh(new T.CylinderGeometry(.16, .34, 11, 8), m2); tu.scale.setScalar(2.1); tu.position.set(37, 11.5, -150); F.add(tu); const k = new T.Mesh(new T.CylinderGeometry(.95, .6, .9, 12), m2); k.scale.setScalar(2); k.position.set(37, 17, -150); F.add(k); this.rot = this.glanz(37, 23.4, -149, 3.2, 0xff5a4a, .8, F);
    m.toneMapped = m2.toneMapped = false; this.fm = [m, m2]; const mo = this.mo = new T.Mesh(new T.CircleGeometry(2.1, 40), new T.MeshBasicMaterial({ color: 0xe9ecf4, fog: false, transparent: true, toneMapped: false })); mo.scale.setScalar(1.25); mo.position.set(31, 19.6, -190); F.add(mo); this.mg = this.glanz(31, 19.6, -189, 34, 0xa9bbe6, .4, F);
   F.scale.setScalar(2.2); this.s.add(F);
  }
  boot() { const T = THREE, g = this.b = new T.Group(); this.s.add(g); const sh = new T.Shape(); sh.moveTo(-1.1, -.24); sh.lineTo(.8, -.24); sh.quadraticCurveTo(1.25, -.1, 1.4, 0); sh.quadraticCurveTo(1.25, .1, .8, .24); sh.lineTo(-1.1, .24); const r = this.add(new T.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: false }), this.mat(0xb9bcc4), 0, .02, 0, g); r.rotation.x = -Math.PI / 2; this.add(new T.BoxGeometry(1.3, .2, .36), this.mat(0xd6d3cb), -.2, .34, 0, g); const f = this.add(new T.BoxGeometry(1.2, .08, .37), new T.MeshBasicMaterial({ color: 0xffcf8c }), -.2, .35, 0, g); f.castShadow = false; this.glanz(-.2, .4, .3, 1.7, 0xffb05c, .5, g); }
  leute() { // winzig: einer mit Hund auf der Promenade
    const T = THREE, g = this.p = new T.Group(); g.position.set(0, .85, 3.05); this.s.add(g); this.add(new T.CapsuleGeometry(.055, .17, 4, 8), this.mat(0xc89a35), 0, .2, 0, g); this.add(new T.SphereGeometry(.05, 10, 8), this.mat(0xb98d74), 0, .385, 0, g); const hd = this.hd = new T.Group(); g.add(hd); this.add(new T.CapsuleGeometry(.036, .1, 4, 8), this.mat(0xb8bac2), 0, .085, 0, hd).rotation.z = Math.PI / 2; this.add(new T.SphereGeometry(.036, 8, 6), this.mat(0x4a4d58), .085, .13, 0, hd);
  }
  niederschlag() {
    const T = THREE, bau = (n, k, src, fr, art) => { const g = new T.BufferGeometry(), po = [], q = []; for (let i = 0; i < n; i++) { const x = (this.z() - .5) * 30, y = this.z() * 20, z = this.z() * 34 - 16, v = .8 + this.z() * .5; for (let e = 0; e < k; e++) { po.push(x, y, z); q.push(v, e); } } g.setAttribute('position', new T.Float32BufferAttribute(po, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 2)); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: 0 }, wd: { value: 0 }, c: { value: new T.Color(1, 1, 1) }, px: { value: 2 } }, vertexShader: src, fragmentShader: fr }), e = new T[art](g, m); e.frustumCulled = false; e.visible = false; this.s.add(e); return e; };
    this.regen = bau(620, 2, 'attribute vec2 q;uniform float t,wd;void main(){vec3 p=position;float y=mod(p.y-t*17.*q.x,20.);p.y=y+q.y*.75;p.x+=(q.y*.75-y)*-.02*wd;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', 'uniform float o;uniform vec3 c;void main(){gl_FragColor=vec4(c,o*.4);}', 'LineSegments');
    this.flocken = bau(480, 1, 'attribute vec2 q;uniform float t,wd,px;void main(){vec3 p=position;float y=mod(p.y-t*1.35*q.x,20.);p.y=y;p.x+=sin(t*.8*q.x+p.z*3.)*.5+(20.-y)*.012*wd;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*q.x*62./-v.z;gl_Position=projectionMatrix*v;}', 'uniform float o;uniform vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,o*smoothstep(.5,.2,d));}', 'Points');
  }
  licht(l, schritte, dom) { this.reihe(l.length); this.ziel = l; this.domZ = dom ? 1 : 0; this.hinZ = schritte || 0; }
  wetter(w) { this.wz = { ...this.wz, ...w }; }
  /* mischt alle Farben neu: h = Sonnenhöhe */
  stimmung(w, h) {
    let i = 0; while (i < TAGE.length - 2 && h > TAGE[i + 1][0]) i++; const A = TAGE[i], B = TAGE[i + 1], u = Math.max(0, Math.min(1, (h - A[0]) / (B[0] - A[0]))), tag = this.tag = stufe(-7, 7, h), g = Math.pow(w.cover, 1.6) * .94, f = [1, 2, 3, 4, 5, 6].map((k) => mixC(mixC(A[k], B[k], u), mixC(GRAU[0][k - 1], GRAU[1][k - 1], tag), g)), C = THREE.Color, S = (c, v, x) => c.setRGB(...v.map((q) => q * (x || 1)), THREE.SRGBColorSpace), bl = this.blitzt || 0;
    if (bl) for (let k = 0; k < 3; k++) f[k] = mixC(f[k], [.86, .9, 1], bl * .6); if (w.nebel) { f[1] = mixC(f[1], f[2], w.nebel * .9); f[0] = mixC(f[0], f[2], w.nebel * .7); }
    this.obenC = '#' + f[0].map((q) => Math.round(q * 255).toString(16).padStart(2, '0')).join(''); this.oben = f[0][0] * .3 + f[0][1] * .59 + f[0][2] * .11; if (this.beiStimmung) this.beiStimmung();
    const H = this.hm.uniforms, W = this.wm.uniforms, nacht = 1 - tag; H.a.value = new THREE.Vector3(...f[0]); H.b.value = new THREE.Vector3(...f[1]); H.c.value = new THREE.Vector3(...f[2]); H.st.value = nacht * nacht * Math.max(0, 1 - w.cover * 1.25) * (1 - w.nebel);
    W.a.value = new THREE.Vector3(...f[3]); W.b.value = new THREE.Vector3(...f[4]); W.c.value = new THREE.Vector3(...f[5]); W.hz.value = H.c.value; W.n1.value = .25 + .75 * nacht; W.sp.value = Math.max(0, 1 - w.cover * 1.15) * (1 - w.nebel); W.wd.value = .7 + w.wind / 28; W.fg.value = mixe(.0098, .026, w.nebel);
    const gold = stufe(-6, -1, h) * (1 - stufe(5, 14, h)), kl = 1 - g; W.sc.value = new THREE.Vector3(...mixC(mixC([.78, .83, .95], [1, .97, .88], tag), [1, .78, .55], gold));
    S(this.s.fog.color, f[2], .8); this.s.fog.density = mixe(.0075, .034, w.nebel) * mixe(1, .75, tag);
    S(this.hemi.color, mixC([.49, .6, .84], mixC([.78, .88, 1], [.86, .89, .92], g), tag)); S(this.hemi.groundColor, mixC([.08, .1, .165], [.42, .43, .4], tag)); this.hemi.intensity = mixe(1.25, 2.7, tag) + bl * 3;
    S(this.dir.color, mixC(mixC([.66, .76, .95], [1, .95, .86], tag), [1, .72, .48], gold * .9)); this.dir.intensity = mixe(mixe(1.9, .5, w.cover), mixe(3.6, .55, g), tag) * (1 - w.nebel * .7); S(this.vorn.color, mixC([.43, .51, .72], [.9, .92, .95], tag)); this.vorn.intensity = mixe(.8, 2.7, tag);
    this.r.toneMappingExposure = mixe(1.15, .98, tag); const la = this.la = stufe(3, -3, h) + (1 - stufe(3, -3, h)) * Math.max(w.nebel * .8, w.cover > .9 && h < 8 ? .4 : 0); this.lampen.forEach(([q, o]) => { q.material.opacity = o * la; }); this.pl.forEach((l) => { l.intensity = 7 * la; });
    const fe = mixC(f[2], mixC([.13, .17, .33], mixC([.42, .54, .66], [.5, .56, .6], g), tag), mixe(.72, .6, tag) * (1 - w.nebel * .92)); S(this.fm[0].color, fe); S(this.fm[1].color, mixC(fe, f[2], .22)); this.mo.material.opacity = Math.max(0, 1 - Math.max(0, w.cover - .35) * 1.9) * (1 - w.nebel); S(this.mo.material.color, mixC(mixC([.92, .93, .96], [1, .985, .93], tag), [1, .88, .7], gold)); S(this.mg.material.color, mixC([.66, .73, .9], [1, .86, .62], stufe(-7, -2, h))); this.mg.material.opacity = (.4 + .25 * tag) * (.25 + .75 * this.mo.material.opacity) * (1 - w.nebel); this.mg.scale.setScalar(34 + 14 * tag);
    this.wolken.forEach((q) => { S(q.material.color, mixC(mixC([.2, .25, .38], mixC([1, 1, 1], [.72, .76, .8], g), tag), [.98, .74, .66], gold * (1 - g * .8) * .8)); q.material.opacity = stufe(q.ab * .75, q.ab * .75 + .3, w.cover) * mixe(.55, .92, tag) * (1 - w.nebel * .8); });
    const we = new C(0xe4eaf3), sn = w.liegt; [[this.dachM, .92], [this.bodenM, .8], [this.laub, .5]].forEach(([l, k]) => l.forEach((m) => { if (!m.ur) m.ur = m.color.clone(); m.color.copy(m.ur).lerp(we, sn * k); }));
    this.regen.visible = w.regen > .02; this.regen.material.uniforms.o.value = w.regen * mixe(.75, .95, tag); this.regen.material.uniforms.c.value.setRGB(...mixC([.62, .72, .92], [.93, .96, .98], tag)); this.regen.material.uniforms.wd.value = w.wind; this.regen.geometry.setDrawRange(0, Math.round(1240 * (.3 + .7 * w.regen))); this.flocken.visible = w.schnee > .02; this.flocken.material.uniforms.o.value = w.schnee * .95; this.flocken.material.uniforms.wd.value = w.wind; this.flocken.material.uniforms.px.value = this.r.getPixelRatio() * 2.1; this.schatten = (this.schatten || 0) + 1;
  }
  groesse() { const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || (w === this.w && h === this.hh)) return; this.w = w; this.hh = h; this.r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.hm.uniforms.asp.value = w / h; this.neu = true; }
  bild(dt) {
    this.groesse(); if (!this.ruhe) this.t += dt; const t = this.t, k = 1 - Math.exp(-dt * 3.2); let su = 0;
    // Wetter gleitet weich, Farben nur neu mischen, wenn sich etwas bewegt
    if (!this.uhrT || this.uhrT < performance.now()) { this.uhrT = performance.now() + 30000; this.hz = this.uhrzeit === null ? sonne(new Date()).h : this.uhrzeit; }
    const kw = this.wi ? 1 - Math.exp(-dt * 1.6) : 1; if (!this.wi) { this.wi = { ...this.wz }; this.hi = this.hz; this.neu = true; } for (const q in this.wz) { const d = this.wz[q] - this.wi[q]; if (Math.abs(d) > .002) { this.wi[q] += d * kw; this.neu = true; } } if (Math.abs(this.hz - this.hi) > .01) { this.hi += (this.hz - this.hi) * kw; this.neu = true; }
    let bl = 0; if (this.wi.blitz > .5 && !this.ruhe) { const q = t % 9; bl = q < .12 ? 1 - q * 5 : q > .2 && q < .34 ? .6 : 0; } if (bl !== this.blitzt) { this.blitzt = bl; this.neu = true; } if (this.neu) { this.neu = false; this.stimmung(this.wi, this.hi); }
    const tag = this.tag, hell = mixe(1, .42, tag);
    this.h.forEach((h, i) => { this.ist[i] += ((this.ziel[i] || 0) - this.ist[i]) * k; const v = this.ist[i], u = v * (1 + .03 * Math.sin(t * 3 + i * 2)); h.fm.emissiveIntensity = .02 + mixe(1.9, 1.35, tag) * u; h.l.intensity = 3.6 * u * hell; h.s.material.opacity = .13 * u * hell; h.m.color.copy(h.matt).lerp(h.voll, mixe(.55, 0, tag) + mixe(.45, 1, tag) * v); h.rauch.forEach((q, j) => { const a = (t * .16 + j / 3 + i * .21) % 1; q.position.set(h.rx + a * a * (.3 + this.wi.wind * .03), h.ry + a * 1.5, -.2); q.scale.setScalar(.16 + a * .75); q.material.opacity = v * .3 * Math.sin(a * Math.PI) * mixe(.45, 1, tag); }); su += v; });
    this.hinten.forEach((h, i) => { h.v += ((i < this.hinZ ? 1 : 0) - h.v) * k; h.fm.emissiveIntensity = 1.8 * h.v; h.s.material.opacity = .22 * h.v * hell; });
    this.dom += (this.domZ - this.dom) * k * .5; this.dmF.emissiveIntensity = .03 + 1.7 * this.dom; this.dl.forEach((l) => { l.intensity = l.i * this.dom * mixe(1, .6, tag); }); this.dg.material.opacity = .3 * this.dom * mixe(1, .8, tag);
    [this.regen, this.flocken].forEach((e) => { e.material.uniforms.t.value = t; }); this.hm.uniforms.t.value = t; this.wolken.forEach((q) => { q.position.x += dt * (this.ruhe ? 0 : .12 + this.wi.wind * .035); if (q.position.x > 105) q.position.x -= 205; });
    this.wm.uniforms.t.value = t; this.wm.uniforms.w.value = .3 + .7 * su / this.h.length; this.dreh += (this.drehZ - this.dreh) * k; const a = this.dreh + Math.sin(t * .07) * .035 - .06, d = 37; this.cam.position.set(Math.sin(a) * d, 9.4, Math.cos(a) * d); this.cam.lookAt(.1, this.nahZ === 1 ? 2.75 : 4.7, 0);
    const bx = ((t * .28 + 9) % 34) - 15; this.b.position.set(bx, .02 + Math.sin(t) * .015, -8.5); const px = Math.sin(t * .11) * 4.6, ri = Math.cos(t * .11) > 0 ? 1 : -1; this.p.position.x = px; this.p.position.y = .85 + Math.abs(Math.sin(t * 5)) * .012; this.hd.position.x = ri * .24; this.hd.scale.x = ri; this.zug.position.x = 40 - ((t * 1.7) % 62); this.rot.material.opacity = .3 + .45 * (Math.sin(t * 2) > 0 ? 1 : 0);
    this.r.render(this.s, this.cam);
  }
  lauf() { if (this.id) return; let v = 0; const f = (n) => { this.id = requestAnimationFrame(f); if (this.pause || n - v < 30) return; const dt = Math.min(.1, (n - v) / 1000); v = n; this.bild(dt); }; this.id = requestAnimationFrame(f); }
}
