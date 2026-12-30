/* Besondere Tage in der Szene. Silvester: ab 18 Uhr vereinzelt Raketen, rund um Mitternacht richtig Feuerwerk über dem Dom. */
'use strict';
const Anlass = {
  probe: 0, // für die Vorschau: Stärke von Hand
  staerke(d = new Date()) { if (this.probe) return this.probe; const m = d.getMonth(), t = d.getDate(), u = d.getHours() + d.getMinutes() / 60; if (m === 11 && t === 31) return u >= 23.8 ? .5 : u >= 18 ? .1 : 0; if (m === 0 && t === 1) return u < .75 ? 1 : u < 2 ? .35 : u < 4 ? .06 : 0; return 0; },
  gruss(d = new Date()) { return d.getMonth() === 0 && d.getDate() === 1 ? 'Frohes Neues' : ''; }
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
{ const bild = Welt.prototype.bild; Welt.prototype.bild = function (dt) { const n = performance.now(); if (!(this.anT > n)) { this.anT = n + 5000; this.an = Anlass.staerke(); } if (this.an && !this.fw) this.fw = new Feuerwerk(this); if (this.fw) this.fw.tick(dt, this.an); bild.call(this, dt); }; }
