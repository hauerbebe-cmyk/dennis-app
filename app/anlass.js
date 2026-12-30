/* Besondere Tage in der Szene. Silvester: ab 18 Uhr vereinzelt Raketen, rund um Mitternacht richtig Feuerwerk über dem Dom. */
'use strict';
const Anlass = {
  probe: 0, art: '', // für die Vorschau: Stärke und Anlass von Hand
  staerke(d = new Date()) { if (this.probe || this.art) return this.probe; const m = d.getMonth(), t = d.getDate(), u = d.getHours() + d.getMinutes() / 60; if (m === 11 && t === 31) return u >= 23.8 ? .5 : u >= 18 ? .1 : 0; if (m === 0 && t === 1) return u < .75 ? 1 : u < 2 ? .35 : u < 4 ? .06 : 0; return this.geb(d) && u >= 19 ? .12 : 0; },
  ostern(j) { const a = j % 19, b = j / 100 | 0, c = j % 100, d = b >> 2, e = b % 4, f = (b + 8) / 25 | 0, g = (b - f + 1) / 3 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return new Date(j, (n / 31 | 0) - 1, n % 31 + 1); },
  karneval(d = new Date()) { if (this.art) return this.art === 'karneval'; if (d.getMonth() === 10 && d.getDate() === 11) return true; const n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - this.ostern(d.getFullYear())) / 864e5); return n >= -52 && n <= -47; }, // Weiberfastnacht bis Veilchendienstag
  advent(d = new Date()) { if (this.art) return this.art === 'advent'; const m = d.getMonth(), t = d.getDate(); if (m === 0) return t <= 6; const h = new Date(d.getFullYear(), 11, 24), vier = 24 - h.getDay(), erster = new Date(d.getFullYear(), 11, vier - 21); return d >= erster; },
  geb(d = new Date()) { return typeof S !== 'undefined' && !!S && !!S.geb && dk(d).slice(5) === S.geb; },
  /* 0 nichts, 1 Spieltag auswärts, 2 Heimspiel */
  spiel(d = new Date()) { if (this.art) return this.art === 'betze' ? 2 : 0; const s = typeof fckSpiel === 'function' && typeof S !== 'undefined' && S ? fckSpiel(dk(d)) : null; return s ? (s.heim ? 2 : 1) : 0; },
  gruss(d = new Date()) { return this.geb(d) ? 'Alles Gute' : d.getMonth() === 0 && d.getDate() === 1 ? 'Frohes Neues' : this.karneval(d) ? 'Alaaf' : ''; }
};
class Feuerwerk {
  constructor(w) {
    this.w = w; const T = THREE, n = 130, r = [], q = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, s = Math.sqrt(1 - y * y), k = .82 + Math.random() * .26; const u = Math.random(), v = Math.random(); for (let j = 0; j < 6; j++) { r.push(Math.cos(a) * s * k, y * k, Math.sin(a) * s * k); q.push(u, v, j / 6); } } // sechs Punkte hintereinander ergeben den Schweif
    this.g = new T.BufferGeometry(); this.g.setAttribute('position', new T.Float32BufferAttribute(r, 3)); this.g.setAttribute('q', new T.Float32BufferAttribute(q, 3));
    this.l = Array.from({ length: 7 }, () => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, c: { value: new T.Color() }, d: { value: new T.Color() }, gr: { value: 4 }, px: { value: w.r.getPixelRatio() } },
      vertexShader: 'attribute vec3 q;uniform float a,gr,px;varying float h;varying float z;void main(){float b=max(0.,a-q.z*(.1+.12*a));vec3 p=position*gr*(1.-exp(-b*2.6));vec4 w=modelMatrix*vec4(p,1.);w.y-=b*b*.5;h=pow(max(0.,1.-a/(2.2+q.x*.9)),1.1)*(1.-q.z*.85)*(a>1.2?.6+.4*sin(a*34.+q.y*40.):1.);z=q.y;vec4 v=viewMatrix*w;gl_PointSize=px*(3.4+2.2*q.x)*46./-v.z*(1.-q.z*.55)*smoothstep(-.12,.32,a);gl_Position=projectionMatrix*v;}',
      fragmentShader: 'uniform vec3 c,d;uniform float a;varying float h;varying float z;void main(){float r=length(gl_PointCoord-.5);vec3 f=mix(z>.62?d:c,vec3(1.),smoothstep(.5,0.,a)*.9+.18);gl_FragColor=vec4(f*1.25,h*smoothstep(.5,.1,r));}' }), e = new T.Points(this.g, m); e.frustumCulled = false; e.visible = false; w.s.add(e); const k = w.glanz(0, 0, 0, 1, 0xffffff, 0), o = w.glanz(0, .3, 7, 1, 0xffffff, 0); k.visible = o.visible = false; o.scale.set(9, 2.6, 1); return { e, m, k, o, t: -1 }; });
    this.warte = .4;
  }
  tick(dt, st) {
    const F = [0xffc27a, 0xff6a5a, 0x7fc4ff, 0x9be38a, 0xd69bff, 0xffe9b0, 0xff8fc0];
    this.warte -= dt; const f = this.l.find((x) => x.t < 0); if (st && this.warte < 0 && f && !this.w.ruhe) { this.warte = (.35 + Math.random() * .9) / Math.max(.06, st); f.t = 0; f.x = -5.5 + Math.random() * 13; f.y = 7.8 + Math.random() * 3; f.z = -7 - Math.random() * 9; f.m.uniforms.gr.value = 2.6 + Math.random() * 2; f.m.uniforms.c.value.setHex(F[Math.random() * 7 | 0]); f.m.uniforms.d.value.setHex(F[Math.random() * 7 | 0]); f.e.rotation.set(Math.random() * 6, Math.random() * 6, 0); }
    for (const x of this.l) { if (x.t < 0) continue; x.t += dt; const a = x.t - .9; x.k.visible = true;
      if (a < 0) { const u = 1 - Math.pow(-a / .9, 2); x.k.position.set(x.x - .5 * (1 - u), 2 + (x.y - 2) * u, x.z); x.k.scale.setScalar(.55); x.k.material.color.setHex(0xffd9a0); x.k.material.opacity = .9; continue; }
      x.e.visible = true; x.e.position.set(x.x, x.y, x.z); x.m.uniforms.a.value = a; x.k.position.set(x.x, x.y, x.z); x.k.material.color.copy(x.m.uniforms.c.value); x.k.scale.setScalar(13); x.k.material.opacity = .75 * Math.exp(-a * 2.4); x.o.visible = true; x.o.position.x = x.x * .8; x.o.material.color.copy(x.m.uniforms.c.value); x.o.material.opacity = .3 * Math.exp(-a * 1.6); if (a > 3.1) { x.t = -1; x.e.visible = x.k.visible = x.o.visible = false; } }
  }
}
/* Konfetti: kleine Papierstücke, die sich beim Fallen drehen */
function konfetti(w) {
  const T = THREE, n = 420, p = [], q = [], c = [], F = [0xd4352f, 0xf6f3ec, 0xf2b33d, 0x3f8f6b, 0x3b78b8, 0xd4352f, 0xf6f3ec].map((x) => new T.Color(x)); for (let i = 0; i < n; i++) { p.push((Math.random() - .5) * 26, Math.random() * 18, Math.random() * 30 - 12); q.push(.5 + Math.random() * .8, Math.random() * 7); const f = F[Math.random() * 7 | 0]; c.push(f.r, f.g, f.b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 2)); g.setAttribute('f', new T.Float32BufferAttribute(c, 3));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, px: { value: w.r.getPixelRatio() }, h: { value: 1 } }, vertexShader: 'attribute vec2 q;attribute vec3 f;uniform float t,px;varying vec3 c;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*.9*q.x,18.);p.x+=sin(t*q.x+q.y)*.6;c=f;a=t*2.4*q.x+q.y;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(3.2+q.x*2.2)*40./-v.z;gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform float h;varying vec3 c;varying float a;void main(){vec2 p=gl_PointCoord-.5;float s=sin(a*.6),k=cos(a*.6);p=vec2(p.x*k-p.y*s,p.x*s+p.y*k);p.y/=max(.18,abs(sin(a)));if(abs(p.x)>.3||abs(p.y)>.3)discard;gl_FragColor=vec4(c*h*(.72+.28*abs(sin(a))),1.);}' });
  const e = new T.Points(g, m); e.frustumCulled = false; w.s.add(e); return e;
}
/* Weihnachtsbaum auf der Domplatte */
function baum(w) {
  const T = THREE, g = new T.Group(); g.position.set(1.05, .84, -.55); w.s.add(g); const gr = w.mat(0x24503a); w.laub.push(gr); w.add(new T.CylinderGeometry(.09, .11, .5, 6), w.mat(0x4a3428), 0, .2, 0, g); [[.95, 1.3, .95], [.78, 1.2, 1.7], [.58, 1.1, 2.45], [.36, .9, 3.15]].forEach(([r, h, y]) => w.add(new T.ConeGeometry(r, h, 12), gr, 0, y, 0, g));
  const F = [0xffc27a, 0xff6a55, 0xffe2ae]; g.li = []; for (let i = 0; i < 34; i++) { const u = i / 34, a = i * 2.4, r = .9 * (1 - u) + .1, y = .7 + u * 2.7, k = w.add(new T.SphereGeometry(.035, 6, 5), new T.MeshBasicMaterial({ color: F[i % 3] }), Math.cos(a) * r, y, Math.sin(a) * r, g); k.castShadow = false; if (Math.sin(a) > -.2) g.li.push(w.glanz(Math.cos(a) * r, y, Math.sin(a) * r + .04, .5, F[i % 3], .6, g)); }
  g.stern = w.glanz(0, 3.75, .1, 1.5, 0xffe2ae, .9, g); w.r.shadowMap.needsUpdate = true; return g;
}
{ const bild = Welt.prototype.bild; Welt.prototype.bild = function (dt) {
  const n = performance.now(); if (!(this.anT > n)) { this.anT = n + 5000; this.an = Anlass.staerke(); this.spiel = Anlass.spiel(); this.kar = Anlass.karneval() || Anlass.geb(); this.adv = Anlass.advent(); }
  if (this.an && !this.fw) this.fw = new Feuerwerk(this); if (this.fw) this.fw.tick(dt, this.an);
  if (this.kar && !this.kon) this.kon = konfetti(this); if (this.kon) { this.kon.visible = !!this.kar; this.kon.material.uniforms.t.value = this.t; this.kon.material.uniforms.h.value = .5 + .5 * (this.tag || 0); }
  if (this.adv && !this.wb) this.wb = baum(this); if (this.wb) { if (this.wb.visible !== !!this.adv) { this.wb.visible = !!this.adv; this.r.shadowMap.needsUpdate = true; } const la = .25 + .75 * (this.la || 0); this.wb.li.forEach((q, i) => { q.material.opacity = la * (.5 + .25 * Math.sin(this.t * 1.6 + i * 1.9)); }); this.wb.stern.material.opacity = la * .95; }
  bild.call(this, dt); }; }
