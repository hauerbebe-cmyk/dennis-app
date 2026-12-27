// ---------- 3D-Welt (three.js) ----------
const SPOTS = { // x, z, Höhe des Schilds, Standplatz x, z, Trefferbox b, h, t
  haus: [-9, -16, 7.6, -11.6, -20.8, 7, 7, 6], habits: [-17, 4.5, 6.6, -12.2, 7.4, 9, 6, 8], train: [-17, -7.5, 9, -22.6, -4, 11, 8, 9],
  wheel: [-8.6, 5.6, 10.2, -5.4, 8.2, 8, 9, 3], goals: [0, -5, 18.2, 0, 4.4, 8, 17, 15], rout: [11.2, 5.4, 7.6, 9.6, 8.4, 9, 7, 4],
  jour: [18.6, 1, 6.6, 22.6, 2, 5, 6, 6], shop: [4.4, 5.2, 5, 3.6, 7.8, 3.4, 4, 3], bib: [16.8, -8.6, 7.6, 21, -10.6, 6, 7, 6],
  money: [7.6, -17, 6.8, 9.4, -21.4, 6, 6, 6], week: [18, 13, 5.6, 18, 7.6, 5, 5, 10], ged: [-5.6, 13, 2.6, -4.6, 8.6, 5, 3, 4], heim: [0, 7.2, 5, 0, 7.2, 1, 1, 1]
};
const ORDER = ['haus', 'habits', 'train', 'wheel', 'goals', 'rout', 'jour', 'shop', 'bib', 'money', 'week', 'ged'];
const HAIR = ['#1F1815', '#34261D', '#6A4526', '#A8743A', '#DDB765', '#A5482A', '#8E8C88'];
const SKIN = ['#F4C6A2', '#E9B992', '#C98F63', '#9A6440', '#5F3B26'];

function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function makeAvatar(look, wear) {
  const T = THREE, G = new T.Group(), P = { G }, M = {};
  const m = (c, o) => { const k = c + JSON.stringify(o || 0); return M[k] || (M[k] = new T.MeshStandardMaterial({ color: c, roughness: 0.72, ...o })); };
  const add = (g, mat, x, y, z, p) => { const e = new T.Mesh(g, mat); e.position.set(x, y, z); e.castShadow = true; e.receiveShadow = true; p.add(e); return e; };
  const skin = m(SKIN[look.skin]), hair = m(HAIR[look.hairC], { roughness: 0.9 }), red = m('#C8001A'), top = look.top ? red : m('#E8A23A', { roughness: 0.85 }), white = m('#FFFFFF'), ink = m('#1B1A17'), gold = m('#FFC93C', { metalness: 0.55, roughness: 0.3 });
  const hop = P.hop = new T.Group(); G.add(hop);
  // Beine
  const shoe = m(wear.fuesse === 'neon' ? '#C6FF2E' : '#F1EEE7', wear.fuesse === 'neon' ? { emissive: '#7FB800', emissiveIntensity: 0.5 } : {});
  P.legs = [-1, 1].map((s) => {
    const l = new T.Group(); l.position.set(s * 0.17, 0.74, 0); hop.add(l);
    add(new T.CapsuleGeometry(0.135, 0.36, 6, 14), m('#26324F'), 0, -0.3, 0, l);
    const f = add(new T.SphereGeometry(0.17, 18, 12), shoe, 0, -0.62, 0.07, l); f.scale.set(0.95, 0.68, 1.5);
    add(new T.CylinderGeometry(0.172, 0.172, 0.05, 20), m(wear.fuesse === 'neon' ? '#FF4F9A' : '#C8001A'), 0, -0.712, 0.07, l).scale.z = 1.5;
    return l;
  });
  // Oberkörper
  const body = P.body = new T.Group(); body.position.y = 0.72; hop.add(body);
  const tor = add(new T.CapsuleGeometry(0.33, 0.36, 8, 22), top, 0, 0.4, 0, body); tor.scale.set(1.06, 1, 0.86);
  add(new T.TorusGeometry(0.2, 0.075, 10, 22), m(look.top ? '#A30016' : '#D18C2A'), 0, 0.77, -0.02, body).rotation.x = Math.PI / 2 - 0.25;
  const bib = look.top ? tex(256, 180, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = '#C8001A'; g.fillRect(0, 0, w, 46); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = '700 32px "Barlow Condensed", sans-serif'; g.fillText('21KÖLN', w / 2, 35); g.fillStyle = '#16140F'; g.font = '700 74px "Barlow Condensed", sans-serif'; g.fillText('DENNIS', w / 2, 134, w - 60); })
    : tex(256, 230, (g, w, h) => { g.clearRect(0, 0, w, h); g.lineWidth = 9; g.lineCap = 'round'; const C = ['#2E8C78', '#1F2B2A'], z = (x0, y0, dx, dy, n) => { for (let i = 0; i < n; i++) { g.strokeStyle = C[i % 2]; g.beginPath(); const x = x0 + dx * i, y = y0 + dy * i; g.moveTo(x - dx * 0.35 - dy * 0.3, y - dy * 0.35 - dx * 0.3); g.quadraticCurveTo(x + dy * 0.2, y + dx * 0.2, x + dx * 0.55 + dy * 0.3, y + dy * 0.55 + dx * 0.3); g.stroke(); } }; z(58, 34, 20, 0, 8); z(58, 196, 20, 0, 8); z(50, 50, 0, 20, 8); z(206, 50, 0, 20, 8); });
  const bg = new T.CylinderGeometry(0.362, 0.362, 0.3, 18, 1, true, -0.72, 1.44);
  const bm = add(bg, new T.MeshStandardMaterial({ map: bib, roughness: 0.8, side: T.DoubleSide, transparent: !look.top, alphaTest: look.top ? 0 : 0.3, visible: !(wear.hals === 'medaille' && !look.top) }), 0, look.top ? 0.36 : 0.34, -0.045, body); bm.scale.set(1, look.top ? 1 : 1.12, 0.98); if (!look.top) bm.castShadow = false;
  if (look.chain && wear.hals !== 'schal') { const sil = m('#E3E6EA', { metalness: 0.75, roughness: 0.25 }); for (let i = 0; i <= 34; i++) { const u = (i / 34 - 0.5) * 2, x = 0.215 * Math.sin(u * 1.75), y = 0.79 - 0.27 * Math.pow(Math.cos(u * 1.45), 1.3), q = Math.max(0, y - 0.58), rr = Math.sqrt(0.33 * 0.33 - q * q), z = 0.86 * Math.sqrt(Math.max(0.005, rr * rr - x * x / 1.12)) + 0.02 + q * 0.42; const e = add(new T.SphereGeometry(0.0145, 8, 6), sil, x, y, z, body); e.scale.set(1.25, 1, 0.8); } }
  P.arms = [-1, 1].map((s) => {
    const a = new T.Group(); a.position.set(s * 0.37, 0.62, 0); body.add(a);
    add(new T.CapsuleGeometry(0.105, 0.34, 6, 14), top, 0, -0.22, 0, a); add(new T.SphereGeometry(0.115, 14, 12), skin, 0, -0.5, 0.01, a); return a;
  });
  // Kopf
  const head = P.head = new T.Group(); head.position.y = 0.82; body.add(head);
  add(new T.SphereGeometry(0.46, 32, 26), skin, 0, 0.42, 0, head).scale.set(1, 1.04, 0.95);
  [-1, 1].forEach((s) => add(new T.SphereGeometry(0.1, 14, 12), skin, s * 0.455, 0.4, 0, head).scale.set(0.6, 1, 0.9));
  add(new T.SphereGeometry(0.058, 14, 12), m(SKIN[Math.min(4, look.skin + 1)]), 0, 0.37, 0.45, head);
  P.eyes = [-1, 1].map((s) => {
    const e = new T.Group(); e.position.set(s * 0.165, 0.46, 0.4); head.add(e);
    add(new T.SphereGeometry(0.066, 16, 14), ink, 0, 0, 0, e).scale.set(0.85, 1.15, 0.6); add(new T.SphereGeometry(0.021, 8, 8), new T.MeshBasicMaterial({ color: '#FFFFFF' }), 0.02, 0.03, 0.038, e); return e;
  });
  P.brows = [-1, 1].map((s) => { const b = add(new T.CapsuleGeometry(0.026, 0.115, 4, 8), hair, s * 0.17, 0.605, 0.405, head); b.rotation.z = Math.PI / 2; return b; });
  P.cheeks = [-1, 1].map((s) => { const c = add(new T.SphereGeometry(0.07, 12, 10), new T.MeshBasicMaterial({ color: '#E8705A', transparent: true, opacity: 0.35 }), s * 0.27, 0.32, 0.33, head); c.scale.z = 0.35; c.castShadow = false; return c; });
  if (look.beard) {
    const k = look.beard, bc = new T.Color(HAIR[look.hairC]); if (k === 2) bc.lerp(new T.Color(SKIN[look.skin]), 0.1);
    const bmt = k === 1 ? new T.MeshStandardMaterial({ color: bc, transparent: true, opacity: 0.42, roughness: 1 }) : new T.MeshStandardMaterial({ color: bc, roughness: 0.95 }), R = k === 1 ? 0.468 : k === 2 ? 0.476 : 0.5;
    const g = new T.SphereGeometry(R, 44, 26, -0.12, Math.PI + 0.24, Math.PI * (k === 2 ? 0.56 : 0.62), Math.PI * (k === 2 ? 0.36 : 0.3));
    if (k === 2) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), f = 1 - Math.min(1, Math.abs(x) / 0.4), lim = -0.09 - 0.2 * f * f * (3 - 2 * f); if (y > lim) { const q = Math.sqrt(Math.max(0.0001, (R * R - lim * lim) / Math.max(0.0001, R * R - y * y))); p.setXYZ(i, x * Math.min(q, 1) * 0.985, lim, p.getZ(i) * Math.min(q, 1) * 0.985); } } g.computeVertexNormals(); }
    const b = add(g, bmt, 0, 0.42, 0, head); b.scale.set(1.005, 1.045, 0.965); b.castShadow = k > 1;
    if (k === 2) [-1, 1].forEach((s) => { const u = add(new T.CapsuleGeometry(0.03, 0.115, 5, 10), bmt, s * 0.08, 0.3, 0.442, head); u.rotation.set(0.1, s * 0.3, Math.PI / 2 - s * 0.28); u.scale.z = 0.7; });
  }
  const lip = m('#7A2A26'), mz = look.beard === 3 ? 0.475 : look.beard === 2 ? 0.437 : 0.425, my = look.beard === 2 ? 0.215 : 0.235;
  const arc = (r, a, flip) => { const g = new T.Group(); const e = add(new T.TorusGeometry(r, 0.021, 8, 18, a), lip, 0, 0, 0, g); e.rotation.z = flip ? (Math.PI - a) / 2 : Math.PI + (Math.PI - a) / 2; e.position.y = flip ? -r * 0.8 : r * 0.8; g.position.set(0, my, mz); g.rotation.x = 0.25; head.add(g); return g; };
  const grin = new T.Group(); grin.position.set(0, my + 0.03, mz - 0.01); grin.rotation.x = 0.2; head.add(grin);
  add(new T.CylinderGeometry(0.115, 0.115, 0.03, 22, 1, false, -Math.PI / 2, Math.PI), lip, 0, 0, 0, grin).rotation.x = Math.PI / 2; add(new T.BoxGeometry(0.17, 0.03, 0.035), white, 0, -0.018, 0.003, grin);
  P.mouth = [arc(0.11, 1.7, true), arc(0.3, 0.55, false), arc(0.125, 2.0, false), grin];
  // Haare
  const hatOn = wear.kopf === 'narr' || wear.kopf === 'muetze';
  const cap = (r, th) => { const h = add(new T.SphereGeometry(r, 30, 18, 0, Math.PI * 2, 0, th), hair, 0, 0.44, -0.025, head); h.rotation.x = -0.32; h.scale.set(1.02, 1.04, 1); return h; };
  if (look.hair === 0) { cap(0.485, 1.45); if (!hatOn) for (let i = -2; i <= 2; i++) { const f = add(new T.SphereGeometry(0.13, 12, 10), hair, i * 0.12, 0.82 - Math.abs(i) * 0.035, 0.24, head); f.scale.set(1, 0.7, 1.1); f.rotation.z = -0.3; } }
  if (look.hair === 1) { cap(0.47, 1.4); for (let i = 0; i < 34; i++) { const a = i * 2.4, y = 1 - (i / 34) * 0.95, q = Math.sqrt(1 - y * y), z = Math.sin(a) * q; if (z > 0.55 && y < 0.6) continue; if (hatOn && y > 0.45) continue; add(new T.SphereGeometry(0.13, 10, 8), hair, Math.cos(a) * q * 0.44, 0.46 + y * 0.42, z * 0.42 - 0.03, head); } }
  if (look.hair === 2) { cap(0.495, 1.5); const b = add(new T.CapsuleGeometry(0.34, 0.3, 8, 20), hair, 0, 0.2, -0.2, head); b.scale.set(1.15, 1, 0.6); }
  if (look.hair === 4) {
    const lock = (x, y, z, r, sx, sy, sz, rz, ry) => { const e = add(new T.SphereGeometry(r, 14, 12), hair, x, y, z, head); e.scale.set(sx, sy, sz); e.rotation.set(0, ry || 0, rz || 0); return e; };
    cap(0.488, 1.5); lock(0, 0.26, -0.24, 0.36, 1.08, 0.95, 0.72);
    if (!hatOn) { // Pony, zur Seite gestrichen, mit Scheitel
      [[0.13, 0.83, 0.27, 0.17, 1.15, 0.62, 1, -0.25], [-0.03, 0.82, 0.31, 0.17, 1.3, 0.6, 0.95, 0.12], [-0.19, 0.765, 0.3, 0.16, 1.35, 0.6, 0.9, 0.5], [-0.325, 0.665, 0.22, 0.14, 1.2, 0.68, 0.95, 0.85], [0.28, 0.76, 0.24, 0.15, 1.15, 0.65, 1, -0.7], [0.37, 0.65, 0.16, 0.125, 0.85, 1.05, 1, -0.35], [0.02, 0.93, 0.08, 0.2, 1.25, 0.55, 1.1, 0.1], [-0.22, 0.88, 0.05, 0.17, 1.2, 0.6, 1.1, 0.45], [0.24, 0.89, 0.02, 0.17, 1.2, 0.6, 1.1, -0.45]].forEach((l) => lock(...l));
      lock(-0.47, 0.67, 0.06, 0.07, 1.5, 0.55, 0.8, 0.5); lock(0.48, 0.7, -0.02, 0.06, 1.5, 0.5, 0.8, -0.6);
    }
    [-1, 1].forEach((s) => { lock(s * 0.43, 0.56, 0.06, 0.12, 0.62, 1.35, 1.15, -s * 0.05); lock(s * 0.455, 0.4, -0.12, 0.13, 0.6, 1.35, 1.1, 0); });
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8) , c = Math.cos(a), q = Math.sin(a); lock(c * 0.42, 0.2 + (i % 2) * 0.05, q * 0.36 - 0.06, 0.14, 0.95, 1.2, 0.9, 0); lock(c * 0.47, 0.06 + (i % 2) * 0.035, q * 0.4 - 0.05, 0.085, 1.25, 0.72, 1, -c * 0.7); }
  }
  // Brille
  const ring = (dark) => { const g = new T.Group(); g.position.set(0, 0.46, 0.45); head.add(g); [-1, 1].forEach((s) => { add(new T.TorusGeometry(0.115, 0.017, 8, 24), ink, s * 0.165, 0, 0, g); if (dark) add(new T.CylinderGeometry(0.115, 0.115, 0.02, 22), m('#15161C', { roughness: 0.15, metalness: 0.5 }), s * 0.165, 0, 0, g).rotation.x = Math.PI / 2; const t = add(new T.BoxGeometry(0.02, 0.025, 0.42), ink, s * 0.29, 0.02, -0.2, g); t.rotation.y = -s * -0.42; }); add(new T.BoxGeometry(0.1, 0.02, 0.02), ink, 0, 0.02, 0, g); };
  if (wear.augen === 'sonne') ring(true); else if (look.glasses) ring(false);
  // Sachen aus dem Schrank
  if (wear.kopf === 'muetze') { const c = add(new T.SphereGeometry(0.53, 28, 16, 0, Math.PI * 2, 0, 1.25), red, 0, 0.48, -0.02, head); c.rotation.x = -0.18; add(new T.TorusGeometry(0.49, 0.075, 10, 28), white, 0, 0.63, 0.02, head).rotation.x = Math.PI / 2 - 0.18; add(new T.SphereGeometry(0.13, 14, 12), white, 0, 1.06, -0.12, head); }
  if (wear.kopf === 'narr') { const c = add(new T.SphereGeometry(0.53, 28, 16, 0, Math.PI * 2, 0, 1.25), red, 0, 0.48, -0.02, head); c.rotation.x = -0.18; add(new T.TorusGeometry(0.5, 0.05, 10, 28), gold, 0, 0.64, 0.02, head).rotation.x = Math.PI / 2 - 0.18;
    [[-1, '#2E8B57'], [1, '#FFC93C'], [0, '#C8001A']].forEach(([s, col]) => { const h = new T.Group(); h.position.set(s * 0.24, 0.86, s ? 0 : -0.1); h.rotation.z = -s * 0.75; if (!s) h.rotation.x = -0.5; head.add(h); add(new T.ConeGeometry(0.2, 0.55, 14), m(col), 0, 0.2, 0, h); add(new T.SphereGeometry(0.075, 12, 10), gold, 0, 0.5, 0, h); }); }
  if (wear.kopf === 'kopfh') { add(new T.TorusGeometry(0.52, 0.035, 10, 28, Math.PI), ink, 0, 0.44, 0, head); [-1, 1].forEach((s) => { add(new T.CylinderGeometry(0.15, 0.15, 0.12, 20), red, s * 0.51, 0.42, 0, head).rotation.z = Math.PI / 2; }); }
  if (wear.kopf === 'krone') { const k = new T.Group(); k.position.set(0, 0.9, -0.04); k.rotation.x = -0.12; head.add(k); add(new T.CylinderGeometry(0.31, 0.28, 0.16, 24, 1, true), m('#FFC93C', { metalness: 0.55, roughness: 0.3, side: T.DoubleSide }), 0, 0, 0, k); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; add(new T.ConeGeometry(0.085, 0.2, 8), gold, Math.sin(a) * 0.3, 0.16, Math.cos(a) * 0.3, k); add(new T.SphereGeometry(0.035, 8, 8), red, Math.sin(a) * 0.3, 0.27, Math.cos(a) * 0.3, k); } }
  if (wear.hals === 'schal') { for (let i = 0; i < 12; i++) { const s = add(new T.TorusGeometry(0.27, 0.095, 10, 6, Math.PI / 6 + 0.02), i % 2 ? white : red, 0, 0.8, 0, body); s.rotation.set(Math.PI / 2, 0, i * Math.PI / 6); } for (let i = 0; i < 5; i++) add(new T.BoxGeometry(0.17, 0.11, 0.05), i % 2 ? white : red, 0.17, 0.68 - i * 0.105, 0.34 - Math.abs(i - 2) * 0.008, body); }
  if (wear.hals === 'medaille') { [-1, 1].forEach((s) => { const b = add(new T.BoxGeometry(0.055, 0.46, 0.02), red, s * 0.1, 0.62, 0.325, body); b.rotation.z = -s * 0.42; }); add(new T.CylinderGeometry(0.13, 0.13, 0.04, 26), gold, 0, 0.4, 0.38, body).rotation.x = Math.PI / 2; }
  if (wear.ruecken === 'umhang') { const g = new T.PlaneGeometry(0.95, 1.15, 10, 10); g.translate(0, -0.575, 0); P.cape = add(g, m('#FFC93C', { side: T.DoubleSide, roughness: 0.6 }), 0, 0.8, -0.3, body); P.capeBase = g.attributes.position.array.slice(); }
  if (wear.ruecken === 'rucksack') { const r = add(new T.CapsuleGeometry(0.24, 0.26, 8, 18), m('#2E6B50'), 0, 0.42, -0.4, body); r.scale.set(1.1, 1, 0.7); add(new T.BoxGeometry(0.3, 0.18, 0.08), m('#24543F'), 0, 0.28, -0.58, body); }
  P.jump = 0;
  P.tick = (t, dt, bat, mood, walk, calm) => {
    const k = Math.max(0, Math.min(1, (bat - 25) / 70)), sp = calm ? 0 : 1;
    P.jump = Math.max(0, P.jump - dt);
    const j = P.jump > 0 ? Math.abs(Math.sin(P.jump * 5.2)) * 0.55 * sp : 0, w = walk ? Math.sin(t * 13) : 0;
    hop.position.y = j + (walk ? Math.abs(w) * 0.07 : 0);
    hop.scale.y = 1 + Math.sin(t * (1.4 + k * 1.6)) * 0.012 * sp;
    body.rotation.x = (1 - k) * 0.26 + (walk ? 0.12 : 0); head.rotation.x = (1 - k) * 0.24 - (walk ? 0.1 : 0);
    head.rotation.z = Math.sin(t * 0.8) * 0.05 * sp; head.rotation.y = walk ? 0 : Math.sin(t * 0.5) * 0.22 * k * sp;
    P.legs[0].rotation.x = w * 0.8; P.legs[1].rotation.x = -w * 0.8;
    const wave = !walk && !j && k > 0.55 && sp && (t % 7) < 1.6;
    P.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.x = walk ? -w * 0.9 * -s : (1 - k) * -0.28; a.rotation.z = j ? s * 2.6 : s * (0.12 + k * 0.16 + Math.sin(t * 2) * 0.03 * sp); });
    if (wave) P.arms[1].rotation.z = 2.5 + Math.sin(t * 11) * 0.3;
    const blink = sp && (t % 3.7) < 0.13 ? 0.1 : 1; P.eyes.forEach((e) => { e.scale.y = Math.max(0.1, (0.5 + 0.5 * k) * blink); });
    const f = mood === null || mood === undefined ? (k < 0.25 ? 1 : k < 0.75 ? 2 : 3) : [0, 1, 1, 2, 3][mood], face = j ? 3 : f;
    P.mouth.forEach((x, i) => { x.visible = i === face; });
    P.brows.forEach((b, i) => { b.rotation.z = Math.PI / 2 + (i ? 1 : -1) * (face === 0 ? -0.35 : face === 1 ? -0.1 : -0.06); b.position.y = 0.6 + (face === 3 ? 0.035 : 0); });
    P.cheeks.forEach((c) => { c.material.opacity = 0.12 + k * 0.33; });
    if (P.cape) { const a = P.cape.geometry.attributes.position, b = P.capeBase; for (let i = 0; i < a.count; i++) { const y = -b[i * 3 + 1]; a.array[i * 3 + 2] = -y * (walk ? 0.55 : 0.16) - Math.sin(y * 4 - t * (walk ? 9 : 2.4) + b[i * 3] * 2) * 0.06 * y * sp; } a.needsUpdate = true; P.cape.geometry.computeVertexNormals(); }
  };
  return P;
}

function makeEllie() { // Ellie: grau-schwarz geflecktes Zottelfell, weiße Schnauze und Brust, Halstuch
  const T = THREE, G = new T.Group(), hop = new T.Group(), E = { G, jump: 0 }; G.add(hop);
  const f = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true }), gr = f('#8D929C'), li = f('#C3C6CC'), da = f('#2C2E35'), wh = f('#F8F4EA'), tan = f('#CFA07C'), bl = new T.MeshStandardMaterial({ color: '#15151A', roughness: 0.25 }), pk = f('#F3A9C0'), or = f('#F04E23');
  const geo = new T.IcosahedronGeometry(1, 2), gl = new T.IcosahedronGeometry(1, 1), b = (m, x, y, z, a, c, d, p, rz, rx) => { const e = new T.Mesh(a > 0.12 ? geo : gl, m); e.position.set(x, y, z); e.scale.set(a, c === undefined ? a : c, d === undefined ? a : d); e.rotation.set(rx || 0, 0, rz || 0); e.castShadow = e.receiveShadow = true; (p || hop).add(e); return e; };
  b(gr, 0, 0.52, -0.02, 0.25, 0.24, 0.42); b(gr, 0, 0.52, -0.3, 0.26, 0.26, 0.24); b(da, 0, 0.66, -0.12, 0.2, 0.13, 0.32); b(da, 0.17, 0.55, -0.3, 0.13, 0.16, 0.17); b(da, -0.18, 0.58, 0.02, 0.1, 0.13, 0.16); b(li, 0.2, 0.47, 0.05, 0.1, 0.14, 0.15); b(li, -0.18, 0.44, -0.24, 0.12, 0.13, 0.16); b(gr, 0, 0.35, -0.08, 0.17, 0.09, 0.3);
  b(wh, 0, 0.5, 0.3, 0.2, 0.24, 0.17); b(wh, 0, 0.36, 0.3, 0.14, 0.13, 0.13); [-1, 1].forEach((s) => b(li, s * 0.16, 0.55, 0.24, 0.11, 0.17, 0.13));
  E.legs = [[-1, 0.24], [1, 0.24], [1, -0.34], [-1, -0.34]].map(([s, z]) => { const l = new T.Group(); l.position.set(s * 0.14, 0.38, z); hop.add(l); b(z > 0 ? li : gr, 0, -0.1, 0, 0.1, 0.18, 0.11, l); b(z > 0 ? wh : li, 0, -0.24, 0.01, 0.085, 0.11, 0.09, l); b(wh, 0, -0.33, 0.045, 0.085, 0.055, 0.115, l); return l; });
  const ta = E.tail = new T.Group(); ta.position.set(0, 0.62, -0.48); hop.add(ta); [[0.02, -0.06, 0.1, gr], [0.13, -0.13, 0.115, da], [0.25, -0.15, 0.115, gr], [0.36, -0.11, 0.09, wh]].forEach(([y, z, q, m]) => b(m, 0, y, z, q, q * 1.1, q, ta));
  const h = E.head = new T.Group(); h.position.set(0, 0.88, 0.36); h.scale.setScalar(1.12); hop.add(h);
  b(gr, 0, 0.02, 0, 0.27, 0.255, 0.25, h); b(li, 0, 0.17, 0.09, 0.19, 0.12, 0.17, h); b(wh, -0.04, 0.25, 0.1, 0.1, 0.07, 0.11, h, 0.3); b(li, 0.08, 0.24, 0.08, 0.09, 0.07, 0.1, h, -0.4); b(wh, 0, 0.11, 0.21, 0.055, 0.13, 0.07, h);
  [-1, 1].forEach((s) => {
    b(li, s * 0.115, 0.15, 0.2, 0.09, 0.05, 0.07, h, -s * 0.3); b(gr, s * 0.2, 0.1, 0.12, 0.08, 0.11, 0.1, h); b(da, s * 0.14, 0.055, 0.19, 0.062, 0.062, 0.064, h, s * 0.4); b(bl, s * 0.12, 0.065, 0.25, 0.042, 0.046, 0.03, h); const k = new T.Mesh(gl, new T.MeshBasicMaterial({ color: '#FFFFFF' })); k.scale.setScalar(0.012); k.position.set(s * 0.12 + 0.012, 0.085, 0.279); h.add(k);
    const e = new T.Group(); e.position.set(s * 0.22, 0.14, -0.01); e.rotation.z = s * 0.32; h.add(e); (E.ears || (E.ears = [])).push(e); b(da, s * 0.03, -0.05, 0, 0.1, 0.12, 0.12, e); b(da, s * 0.045, -0.2, 0.015, 0.095, 0.15, 0.115, e); b(da, s * 0.05, -0.32, 0.02, 0.07, 0.08, 0.09, e);
    b(gr, s * 0.17, -0.1, 0.1, 0.1, 0.13, 0.11, h); b(tan, s * 0.085, -0.1, 0.285, 0.056, 0.05, 0.07, h);
  });
  b(wh, 0, -0.04, 0.27, 0.132, 0.105, 0.15, h); b(wh, 0, -0.14, 0.22, 0.1, 0.06, 0.11, h); b(bl, 0, 0.012, 0.41, 0.056, 0.046, 0.04, h);
  E.zunge = b(f('#F0768B'), 0, -0.155, 0.35, 0.035, 0.05, 0.016, h);
  const ring = new T.Mesh(new T.TorusGeometry(0.2, 0.055, 8, 18), pk); ring.position.set(0, 0.67, 0.26); ring.rotation.x = Math.PI / 2 + 0.55; ring.castShadow = true; hop.add(ring);
  [[0.05, 0.47, 0.46, 0.15], [-0.19, 0.56, 0.42, -1.05]].forEach(([x, y, z, q]) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = q; hop.add(g); b(pk, 0, 0.05, 0, 0.05, 0.06, 0.028, g); b(or, 0, -0.06, 0.005, 0.052, 0.1, 0.022, g); }); b(pk, -0.04, 0.6, 0.45, 0.05, 0.045, 0.04);
  E.tick = (t, dt, walk, calm) => { const o = calm ? 0 : 1; E.jump = Math.max(0, E.jump - dt); const j = E.jump > 0 ? Math.abs(Math.sin(E.jump * 6)) * 0.35 * o : 0, w = walk ? Math.sin(t * 16) : 0; hop.position.y = j + (walk ? Math.abs(w) * 0.08 : 0); E.legs.forEach((l, i) => { l.rotation.x = (i % 2 ? w : -w) * 0.7; }); ta.rotation.y = Math.sin(t * (walk || j ? 16 : 8)) * 0.55 * o; h.rotation.z = walk ? 0 : Math.sin(t * 0.7) * 0.13 * o; h.rotation.y = walk ? 0 : Math.sin(t * 0.43) * 0.2 * o; h.rotation.x = walk ? 0 : -0.06; E.ears.forEach((e, i) => { e.rotation.x = walk ? w * 0.25 : Math.sin(t * 1.3 + i) * 0.04 * o; }); E.zunge.visible = walk || j > 0 || (t % 9) < 4; };
  return E;
}

class Szene3D {
  constructor(canvas, mode, cb) {
    const T = THREE; this.c = canvas; this.mode = mode; this.cb = cb || {}; this.s = {}; this.t = 0; this.rot = mode === 'me' ? 0.08 : 0; this.vr = 0; this.zoom = 1; this.mix = [];
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFSoftShadowMap;
    this.r.toneMapping = T.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.15;
    this.sc = new T.Scene(); this.sc.background = new T.Color('#A8D8EC'); this.cam = new T.PerspectiveCamera(30, 1, 1, 300);
    this.W = new T.Group(); this.sc.add(this.W);
    this.hemi = new T.HemisphereLight('#FFFFFF', '#8A9A70', 1.5); this.sc.add(this.hemi);
    const sun = this.sun = new T.DirectionalLight('#FFF1D6', 2.6); sun.position.set(-26, 38, 26); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
    const q = mode === 'me' ? 4 : 32; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 5, far: 110 }); this.sc.add(sun);
    this.mats = {}; this.dyn = [];
    this.win = new T.MeshLambertMaterial({ color: '#7FA3B3', emissive: '#FFC24A', emissiveIntensity: 0 });
    this.lamp = new T.MeshLambertMaterial({ color: '#FFF3C9', emissive: '#FFD76A', emissiveIntensity: 0 });
    this.ava = new T.Group(); this.W.add(this.ava);
    if (mode === 'me') this.stage(); else this.world();
    this.confetti(); this.size(); this.bind();
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas.parentElement);
    this.vis = true; this.io = new IntersectionObserver((e) => { this.vis = e[e.length - 1].isIntersecting; }); this.io.observe(canvas);
    let last = performance.now();
    const loop = (n) => { this.raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (n - last) / 1000); last = n; if (this.vis && !document.hidden) this.frame(dt); };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); this.off(); this.sc.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((x) => { if (x.map) x.map.dispose(); x.dispose(); }); }); this.r.dispose(); this.r.forceContextLoss(); }
  m(c) { return this.mats[c] || (this.mats[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true })); }
  put(g, c, x, y, z, p) { const e = new THREE.Mesh(g, typeof c === 'string' ? this.m(c) : c); e.position.set(x, y, z); e.castShadow = true; e.receiveShadow = true; (p || this.W).add(e); return e; }
  box(w, h, d, c, x, y, z, p) { return this.put(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, p); }
  cyl(a, b, h, n, c, x, y, z, p) { return this.put(new THREE.CylinderGeometry(a, b, h, n), c, x, y + h / 2, z, p); }
  cone(r, h, n, c, x, y, z, p) { return this.put(new THREE.ConeGeometry(r, h, n), c, x, y + h / 2, z, p); }
  ball(r, c, x, y, z, p, d) { return this.put(new THREE.IcosahedronGeometry(r, d === undefined ? 1 : d), c, x, y, z, p); }
  roof(w, h, d, c, x, y, z, p) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return this.put(g, c, x, y, z, p); }
  grp(x, z, ry, dyn) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; if (dyn) g.userData.dyn = true; this.W.add(g); return g; }
  slab(z0, z1, top, depth, c) {
    const R = 26, s = new THREE.Shape(), pt = (z, sgn) => sgn * Math.sqrt(R * R - z * z), N = 40, L = [], Q = [];
    const a0 = Math.asin(Math.max(-1, z0 / R)), a1 = Math.asin(Math.min(1, z1 / R));
    for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; Q.push([Math.cos(a) * R, Math.sin(a) * R]); L.unshift([-Math.cos(a) * R, Math.sin(a) * R]); }
    [...Q, ...L].forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return this.put(g, c, 0, top - depth, 0);
  }
  world() {
    const T = THREE, W = this.W, win = this.win, PI = Math.PI;
    // Insel
    this.slab(-26, 9.6, 0, 1.3, '#7DB35E'); this.slab(16.4, 26, 0, 1.3, '#7DB35E'); this.slab(-25.99, 25.99, -1.3, 0.9, '#C9A36B'); this.slab(8.6, 9.65, 0.06, 1.4, '#D9CDB4'); this.slab(16.35, 17.1, 0.06, 1.4, '#D9CDB4');
    const rock = new T.CylinderGeometry(25.6, 9, 13, 22, 4), rp = rock.attributes.position;
    for (let i = 0; i < rp.count; i++) { const y = rp.getY(i); if (y < 6) { const n = Math.sin(rp.getX(i) * 1.7) * Math.cos(rp.getZ(i) * 1.3); rp.setX(i, rp.getX(i) * (1 + n * 0.09)); rp.setZ(i, rp.getZ(i) * (1 + n * 0.09)); rp.setY(i, y + n * 1.2); } }
    rock.computeVertexNormals(); this.put(rock, '#8A6B4C', 0, -8.7, 0); this.put(new T.ConeGeometry(8.6, 8, 11), '#76593F', 1, -18.6, 0).rotation.x = PI;
    // Rhein mit Wasserfällen
    this.watM = new T.MeshStandardMaterial({ color: '#3F93C9', roughness: 0.25, metalness: 0.1, flatShading: true });
    const wg = new T.PlaneGeometry(45.6, 7, 44, 7); wg.rotateX(-PI / 2); this.wat = new T.Mesh(wg, this.watM); this.wat.position.set(0, -0.42, 13); this.wat.receiveShadow = true; this.wat.userData.dyn = true; W.add(this.wat); this.watB = wg.attributes.position.array.slice();
    this.fallT = tex(64, 128, (g, w, h) => { g.fillStyle = '#5FAEDB'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + (i % 4) * 0.15) + ')'; g.fillRect((i * 23) % 64, (i * 41) % 128, 3 + i % 4, 18 + (i * 7) % 30); } }); this.fallT.wrapS = this.fallT.wrapT = T.RepeatWrapping; this.fallT.repeat.set(2, 2);
    this.fallM = new T.MeshLambertMaterial({ map: this.fallT, transparent: true, opacity: 0.92, side: T.DoubleSide });
    [-1, 1].forEach((s) => { const f = this.put(new T.PlaneGeometry(6.6, 9), this.fallM, s * 23, -4.9, 13); f.rotation.y = s * PI / 2; f.userData.dyn = true; f.castShadow = false; for (let i = 0; i < 6; i++) { const b = this.ball(0.7 + (i % 3) * 0.25, '#EAF6FC', s * 23.2, -9.3, 10.6 + i, null, 1); b.userData.dyn = true; b.castShadow = false; this.mix.push((t) => { b.scale.setScalar(0.85 + Math.sin(t * 3 + i * 2) * 0.2); }); } });
    // Domplatte und Wege
    this.cyl(8.6, 8.6, 0.12, 36, '#D8D0BF', 0, 0, -1.5); this.cyl(6.2, 6.2, 0.14, 36, '#E6DFD0', 0, 0.02, -0.5);
    ORDER.forEach((k) => { if (k === 'goals' || k === 'ged') return; const p = SPOTS[k], a = Math.atan2(p[3], p[4] + 1.5), L = Math.hypot(p[3], p[4] + 1.5); const w = this.box(1.5, 0.07, Math.max(1, L - 7.5), '#D9CDB4', Math.sin(a) * (L + 7.5) / 2, 0, -1.5 + Math.cos(a) * (L + 7.5) / 2); w.rotation.y = a; w.castShadow = false; });
    this.dom(); this.altstadt(); this.rad(); this.stadion(); this.haus(); this.cafe(); this.bude(); this.bib(); this.tresor(); this.bruecke(); this.umland();
    this.merge();
    this.park = this.grp(-17, 4.5, 0, true); this.deutz = this.grp(0, 0, 0, true); this.deco = this.grp(0, 0, 0, true); this.hin = new T.Group(); this.sc.add(this.hin);
    // Boot, Flaschenpost, Hund
    const bo = this.boot = this.grp(0, 13.6, 0, true); this.box(4.6, 0.7, 1.5, '#F6F3EC', 0, -0.4, 0, bo); const bug = this.cone(0.75, 1.3, 4, '#F6F3EC', 2.9, -0.7, 0, bo); bug.rotation.z = -PI / 2; bug.position.y = -0.05; this.box(2.8, 0.75, 1.1, '#C8001A', -0.3, 0.3, 0, bo); for (let i = 0; i < 4; i++) this.box(0.4, 0.34, 1.14, win, -1.3 + i * 0.65, 0.5, 0, bo); this.cyl(0.2, 0.24, 0.8, 10, '#16140F', -0.8, 1.05, 0, bo);
    const fl = this.fl = this.grp(-5.6, 12, 0.5, true), gl = new T.MeshStandardMaterial({ color: '#7FD6A6', transparent: true, opacity: 0.72, roughness: 0.1 }), k = new T.Group(); k.rotation.z = -1.1; fl.add(k);
    this.cyl(0.42, 0.42, 1.3, 14, gl, 0, -0.6, 0, k); this.cone(0.42, 0.45, 14, gl, 0, 0.7, 0, k); this.cyl(0.15, 0.15, 0.55, 10, gl, 0, 0.95, 0, k); this.cyl(0.17, 0.17, 0.25, 10, '#A8794A', 0, 1.45, 0, k); this.cyl(0.24, 0.24, 0.9, 10, '#FFFFFF', 0, -0.4, 0, k);
    const d = this.dog = this.grp(1.9, 6.4, 0.3, true); d.scale.setScalar(1.85); this.E = makeEllie(); d.add(this.E.G);
    // Himmel
    this.clM = new T.MeshLambertMaterial({ color: '#FFFFFF', emissive: '#B9CDD8', flatShading: true }); this.cl = []; [[-24, 17, -12, 1.5], [22, 20, -14, 1.8], [-14, 24, -24, 2.1], [27, 13, 8, 1.2], [-29, 11, 10, 1.3]].forEach(([x, y, z, s]) => { const g = new T.Group(); g.position.set(x, y, z); [[0, 0, 1.3], [1.4, -0.2, 1], [-1.4, -0.2, 0.95], [0.6, 0.6, 0.95]].forEach(([a, b, r]) => { const e = this.ball(r, this.clM, a, b, 0, g, 2); e.castShadow = e.receiveShadow = false; }); g.scale.setScalar(s); this.sc.add(g); this.cl.push(g); });
    const sp = []; for (let i = 0; i < 320; i++) { const a = i * 2.399, y = -20 + (i * 37 % 100); sp.push(Math.cos(a) * 130, y, -60 - Math.abs(Math.sin(a)) * 80); } const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); this.stars = new T.Points(sg, new T.PointsMaterial({ color: '#FFFFFF', size: 2, sizeAttenuation: false })); this.sc.add(this.stars);
    this.mond = new T.Mesh(new T.SphereGeometry(4.6, 28, 20), new T.MeshBasicMaterial({ color: '#FFF3C9' })); this.mond.position.set(24, 27, -70); this.sc.add(this.mond);
    this.pl = [[0, 5, 5, 60], [-17, 8, -7.5, 90], [11, 5, 9, 50]].map(([x, y, z, i]) => { const l = new T.PointLight('#FFC36B', 0, 22, 1.6); l.position.set(x, y, z); l.userData.i = i; W.add(l); return l; });
    // Trefferflächen
    this.hits = ORDER.map((k) => { const p = SPOTS[k], b = new T.Mesh(new T.BoxGeometry(p[5], p[6], p[7])); b.position.set(p[0], p[6] / 2 - (k === 'ged' ? 1 : 0), p[1]); b.visible = false; b.userData.k = k; W.add(b); return b; });
    this.pos = [0, 7.2]; this.ava.position.set(0, 0.1, 7.2); this.ava.scale.setScalar(1.75);
  }
  dom() {
    const T = THREE, g = this.grp(0, -5), S = '#747C8D', D = '#5A6172', L = '#868EA0', win = this.win;
    this.box(4.6, 7, 11, S, 0, 0, -1.5, g); this.roof(5, 3, 11, D, 0, 7, -1.5, g); this.box(8.4, 3.4, 9, S, 0, 0, -1.5, g); this.box(9.6, 6.6, 2.8, S, 0, 0, -3, g); const q = this.roof(2.9, 2.6, 9.6, D, 0, 6.6, -3, g); q.rotation.y = Math.PI / 2;
    this.cyl(3.1, 3.1, 6, 8, S, 0, 0, -7.4, g); this.cone(3.2, 3, 8, D, 0, 6, -7.4, g); this.cone(0.55, 4.4, 6, L, 0, 9.6, -3, g);
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 5; i++) { this.box(0.5, 5, 0.5, L, s * 4.4, 0, 2.2 - i * 1.9, g); this.cone(0.36, 1.5, 4, L, s * 4.4, 5, 2.2 - i * 1.9, g); this.box(0.12, 1.9, 0.75, win, s * 4.22, 0.9, 1.3 - i * 1.9, g); this.box(0.12, 2.2, 0.7, win, s * 2.32, 4.2, 1.3 - i * 1.9, g); }
      const x = s * 2.35; this.box(3.1, 8.6, 3.1, S, x, 0, 4.4, g); this.box(3.4, 0.3, 3.4, L, x, 4.1, 4.4, g); this.box(3.4, 0.3, 3.4, L, x, 7, 4.4, g);
      this.cyl(1.25, 1.35, 1.9, 8, S, x, 8.6, 4.4, g); this.cone(1.35, 6.4, 8, D, x, 10.4, 4.4, g); this.box(0.12, 0.9, 0.12, L, x, 16.7, 4.4, g); this.box(0.5, 0.12, 0.12, L, x, 17.15, 4.4, g);
      [-1, 1].forEach((a) => [-1, 1].forEach((b) => { this.box(0.6, 9.4, 0.6, L, x + a * 1.45, 0, 4.4 + b * 1.45, g); this.cone(0.46, 2.1, 4, L, x + a * 1.45, 9.4, 4.4 + b * 1.45, g); }));
      for (let i = 0; i < 3; i++) this.cone(0.2, 0.8, 4, L, x + (i - 1) * 0.7, 12.2 - Math.abs(i - 1) * 0.6, 5.3 - Math.abs(i - 1) * 0.2, g);
      [2.1, 4.9].forEach((y) => { [-0.55, 0.55].forEach((a) => { this.box(0.55, 1.7, 0.1, win, x + a, y, 5.97, g); this.box(0.1, 1.7, 0.55, win, x + s * 1.57, y, 4.4 + a, g); }); });
      this.box(0.9, 1.6, 0.12, '#3B2A22', x, 0, 5.98, g);
    });
    this.box(1.7, 7, 2.6, S, 0, 0, 4.4, g); this.roof(1.9, 1.9, 2.6, D, 0, 7, 4.4, g); const r = this.cyl(0.72, 0.72, 0.14, 18, win, 0, 4.4, 5.78, g); r.rotation.x = Math.PI / 2; r.position.y = 5; this.box(1.2, 2.3, 0.14, '#3B2A22', 0, 0, 5.7, g); this.roof(1.5, 0.9, 0.3, L, 0, 2.3, 5.72, g);
  }
  altstadt() {
    const C = ['#D9573F', '#F0B840', '#4E8FB3', '#F0E8D6', '#5B9A6F']; this.rw = [];
    C.forEach((c, i) => {
      const g = this.grp(7.8 + i * 1.72, 5.4), h = [4, 4.7, 3.8, 4.5, 4.1][i], mt = new THREE.MeshLambertMaterial({ color: '#7FA3B3', emissive: '#FFC24A', emissiveIntensity: 0 }); this.rw.push(mt);
      this.box(1.66, h, 2.6, c, 0, 0, 0, g); this.roof(1.76, 1.5, 2.7, i % 2 ? '#7A3B30' : '#9A4A3A', 0, h, 0, g);
      [-1, 1].forEach((s) => { for (let y = 1.5; y < h - 0.6; y += 1.15) [-0.4, 0.4].forEach((x) => { this.box(0.48, 0.7, 0.08, '#FFFFFF', x, y - 0.05, s * 1.3, g).castShadow = false; this.box(0.36, 0.58, 0.1, mt, x, y + 0.01, s * 1.32, g).castShadow = false; }); });
      this.box(0.5, 0.95, 0.1, '#4A3226', 0, 0, 1.32, g); this.box(0.3, 0.7, 0.3, '#7A3B30', 0.45, h + 0.6, -0.5, g);
    });
  }
  rad() {
    const T = THREE, f = this.grp(-8.6, 5.6), w = this.wh = this.grp(-8.6, 5.6, 0, true); w.position.y = 5.2;
    [-1, 1].forEach((s) => [-1, 1].forEach((x) => { const b = this.cyl(0.13, 0.17, 5.8, 6, '#59606E', x * 1.15, -0.2, s * 0.8, f); b.rotation.z = x * 0.42; b.position.y = 2.6; })); this.box(3.6, 0.3, 2.4, '#B9AE98', 0, 0, 0, f);
    [-0.45, 0.45].forEach((z) => { w.add(Object.assign(new T.Mesh(new T.TorusGeometry(3.7, 0.09, 6, 40), this.m('#F6F3EC')), { castShadow: true })); w.children[w.children.length - 1].position.z = z; for (let i = 0; i < 4; i++) { const s = this.box(0.07, 7.4, 0.07, '#F6F3EC', 0, 0, z, w); s.position.y = 0; s.rotation.z = i * Math.PI / 4; } });
    const n = this.cyl(0.35, 0.35, 1.5, 14, '#C8001A', 0, 0, 0, w); n.position.y = 0; n.rotation.x = Math.PI / 2;
    this.gond = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, g = new T.Group(); g.position.set(Math.cos(a) * 3.7, Math.sin(a) * 3.7, 0); w.add(g); const mt = new T.MeshLambertMaterial({ color: '#8FC9A8', flatShading: true }); this.box(0.8, 0.55, 0.75, mt, 0, -0.8, 0, g); this.cone(0.68, 0.35, 8, mt, 0, -0.05, 0, g); this.box(0.06, 0.4, 0.06, '#59606E', 0, -0.3, 0.3, g); return { g, mt }; });
  }
  stadion() {
    const g = this.grp(-17, -7.5, -1.95 + Math.PI / 2 - 0.2); this.box(6, 0.12, 4, '#4FA045', 0, 0.02, 0, g); [-2, 0, 2].forEach((x) => { this.box(1, 0.13, 4, '#5DB352', x, 0.02, 0, g); }); this.box(0.06, 0.15, 4, '#FFFFFF', 0, 0.02, 0, g);
    [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) { this.box(8.6, 0.7 + i * 0.7, 0.62, i % 2 ? '#FFFFFF' : '#C8001A', 0, 0, s * (2.5 + i * 0.6), g); this.box(0.62, 0.7 + i * 0.7, 5 + i * 0.4, i % 2 ? '#FFFFFF' : '#C8001A', s * (3.5 + i * 0.6), 0, 0, g); } this.box(10, 0.22, 2.2, '#EDE7DA', 0, 3.6, s * 3.7, g); this.box(2.2, 0.22, 5.4, '#EDE7DA', s * 4.4, 3.6, 0, g);
      [-1, 1].forEach((x) => { this.box(0.5, 7, 0.5, '#CFC8B8', x * 4.9, 0, s * 4.3, g); this.box(0.56, 1.8, 0.56, this.lamp, x * 4.9, 5, s * 4.3, g); }); this.box(9.6, 0.05, 0.05, '#CFC8B8', 0, 6.4, s * 4.3, g); });
  }
  haus() {
    const g = this.grp(-9, -16, Math.atan2(-9, -16)); this.box(4.6, 3, 3.6, '#EBD9B6', 0, 0, 0, g); const r = this.roof(4.4, 2.2, 5.2, '#B5443A', 0, 3, 0, g); r.rotation.y = Math.PI / 2; this.box(0.6, 1.7, 0.6, '#8F352D', 1.3, 3.7, -0.6, g); this.box(0.95, 1.7, 0.12, '#5A3B2A', 0, 0, 1.82, g);
    [-1.45, 1.45].forEach((x) => { this.box(1, 1, 0.1, '#FFFFFF', x, 1.1, 1.8, g); this.box(0.82, 0.82, 0.12, this.win, x, 1.19, 1.82, g); }); for (let i = 0; i < 9; i++) if (i !== 4) this.box(0.14, 0.7, 0.14, '#FFFFFF', -3 + i * 0.75, 0, 4, g); [-1.7, 1.7].forEach((x) => this.box(2.6, 0.1, 0.08, '#FFFFFF', x, 0.42, 4, g)); [[-2.6, 3], [2.5, 3.1], [2.9, 0.4]].forEach(([x, z]) => this.ball(0.55, '#4E8F4A', x, 0.4, z, g));
    this.rauch = Array.from({ length: 4 }, (_, i) => { const b = this.ball(0.3, '#F3F0EA', 0, 0, 0, null, 1); b.userData.dyn = true; b.castShadow = false; return b; });
  }
  cafe() {
    const g = this.grp(18.6, 1, Math.PI / 2); this.box(4, 3.2, 3.2, '#E8C9B4', 0, 0, -0.4, g); this.box(4.3, 0.3, 3.5, '#5A3B2A', 0, 3.2, -0.4, g); for (let i = 0; i < 7; i++) { const a = this.box(0.6, 0.12, 1.4, i % 2 ? '#F6F3EC' : '#2E6B50', -1.8 + i * 0.6, 2.1, 1.7, g); a.rotation.x = 0.35; }
    [-1.2, 1.2].forEach((x) => this.box(1.1, 1.2, 0.1, this.win, x, 0.7, 1.22, g)); this.box(0.8, 1.7, 0.12, '#5A3B2A', 0, 0, 1.22, g); this.cyl(0.75, 0.5, 0.95, 16, '#FFFFFF', 0, 3.5, -0.4, g); const h = this.put(new THREE.TorusGeometry(0.3, 0.09, 8, 16), '#FFFFFF', 0.8, 4, -0.4, g); this.cyl(0.62, 0.62, 0.06, 16, '#5A3B2A', 0, 4.4, -0.4, g);
    [[-1.5, 3.4, '#C8001A'], [1.4, 3.6, '#F0B840']].forEach(([x, z, c]) => { this.cyl(0.5, 0.5, 0.08, 12, '#FFFFFF', x, 0.75, z, g); this.cyl(0.06, 0.06, 2.1, 6, '#59606E', x, 0, z, g); this.cone(1.05, 0.55, 8, c, x, 1.9, z, g); });
  }
  bude() {
    const g = this.grp(4.4, 5.2); this.box(2.5, 2.3, 2, '#F6F3EC', 0, 0, 0, g); this.box(2.1, 0.9, 0.1, this.win, 0, 1.1, 1.02, g); this.box(2.3, 0.18, 0.5, '#8A5A34', 0, 0.95, 1.1, g); this.box(2.5, 0.8, 0.1, '#4E8FB3', 0, 0.08, 1.02, g); for (let i = 0; i < 6; i++) { const a = this.box(0.45, 0.1, 1.1, i % 2 ? '#FFFFFF' : '#C8001A', -1.125 + i * 0.45, 2.15, 1.35, g); a.rotation.x = 0.4; }
    const t = tex(256, 64, (c, w, h) => { c.fillStyle = '#16140F'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFD23F'; c.font = '700 50px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText('BÜDCHEN', w / 2, 50); }); this.schild = new THREE.MeshLambertMaterial({ map: t, emissive: '#FFFFFF', emissiveMap: t, emissiveIntensity: 0 });
    this.box(2.7, 0.2, 2.2, '#16140F', 0, 2.3, 0, g); const s = this.box(2.6, 0.66, 0.16, this.schild, 0, 2.55, 0.9, g); s.userData.dyn = true; [['#F0B840', -1.7], ['#5B9A6F', -2.15]].forEach(([c, x]) => this.box(0.4, 0.45, 0.4, c, x, 0, 0.9, g));
  }
  bib() {
    const g = this.grp(16.8, -8.6, Math.atan2(16.8, -8.6)); let y = 0; [['#C8001A', 5.4, 1.1, 3.8, 0.05], ['#F0B840', 4.9, 0.9, 3.6, -0.12], ['#4E8FB3', 5.1, 1.2, 3.7, 0.1], ['#2E6B50', 4.4, 0.9, 3.4, -0.06]].forEach(([c, w, h, d, r], i) => { const b = new THREE.Group(); b.position.y = y; b.rotation.y = r; g.add(b); this.box(w, h, d, c, 0, 0, 0, b); this.box(w - 0.2, h - 0.3, d, '#F7F1E1', 0.16, 0.15, 0.06, b); this.box(0.14, h + 0.02, 0.5, '#FFE9A8', -w / 2, 0, 0.7, b); y += h; }); this.box(1, 1.7, 0.2, '#5A3B2A', 0, 0, 1.96, g); [-1.6, 1.6].forEach((x) => this.box(0.7, 0.6, 0.2, this.win, x, 0.25, 1.96, g)); [-1, 1].forEach((s) => { const p = this.box(1.3, 0.08, 1.7, '#FFFFFF', s * 0.62, y + 0.18, 0, g); p.rotation.z = s * 0.22; });
  }
  tresor() {
    const g = this.grp(7.6, -17, Math.atan2(7.6, -17)); this.box(5, 0.4, 4, '#CFC5AE', 0, 0, 0, g); this.box(4.2, 3, 3, '#D8CDB4', 0, 0.4, -0.2, g); [-1.8, -0.95, 0.95, 1.8].forEach((x) => this.cyl(0.2, 0.24, 2.9, 10, '#F3EFE6', x, 0.4, 1.6, g)); this.box(4.8, 0.4, 3.9, '#F3EFE6', 0, 3.4, 0, g); this.roof(4.8, 1.3, 3.9, '#B9AE98', 0, 3.8, 0, g); [[0.95, '#8D95A5', 0.2], [0.65, '#B9C0CE', 0.32]].forEach(([r, c, d]) => { const v = this.cyl(r, r, d, 20, c, 0, 0, 1.4, g); v.rotation.x = Math.PI / 2; v.position.y = 1.75; }); [0, 1, 2].forEach((i) => { const b = this.box(0.12, 1, 0.12, '#59606E', 0, 1.25, 1.62, g); b.position.y = 1.75; b.rotation.z = i * Math.PI / 3; }); [[-2.6, 2.2], [-2.3, 2.7]].forEach(([x, z], i) => this.cyl(0.4, 0.4, 0.3 + i * 0.3, 14, '#FFD23F', x, 0, z, g));
  }
  bruecke() {
    const T = THREE, g = this.grp(18, 13); this.box(3.2, 0.35, 11, '#2E5548', 0, 0.6, 0, g); [-5.1, 5.1].forEach((z) => this.box(3.2, 0.6, 1.1, '#CFC5AE', 0, 0, z, g)); this.box(2.6, 2.6, 0.8, '#B9AE98', 0, -2, 0, g);
    [-1.5, 1.5].forEach((x) => [-2.6, 2.6].forEach((z) => { const a = this.put(new T.TorusGeometry(2.45, 0.17, 6, 18, Math.PI), '#4C8A76', x, 0.9, z, g); a.rotation.y = Math.PI / 2; [-1.4, 0, 1.4].forEach((q) => this.box(0.1, Math.sqrt(6 - q * q), 0.1, '#4C8A76', x, 0.9, z + q, g)); }));
    const z = this.zug = this.grp(18, 13, 0, true); [-1.45, 1.45].forEach((q) => { this.box(1.25, 1.15, 2.7, '#C8001A', 0, 1, q, z); this.box(1.3, 0.42, 2.3, this.win, 0, 1.45, q, z); this.box(1.1, 0.12, 2.5, '#F6F3EC', 0, 2.15, q, z); });
  }
  umland() {
    const tr = (x, z, s, c, k) => { this.cyl(0.13 * s, 0.17 * s, 0.9 * s, 6, '#6B4A32', x, 0, z); if (k) { this.cone(0.95 * s, 1.5 * s, 7, c, x, 0.7 * s, z); this.cone(0.7 * s, 1.3 * s, 7, c, x, 1.6 * s, z); } else this.ball(0.95 * s, c, x, 1.65 * s, z); };
    [[-3, -21, 1.3, 1], [1.5, -22.5, 1.5, 0], [-1, -18.5, 1.1, 1], [3, -14.8, 1.2, 0], [-14.5, -13.5, 1.3, 1], [-22, 1.2, 1.2, 1], [13, -12.6, 1.1, 0], [22, -4, 1.3, 1], [20.4, 6, 1.2, 0], [13.2, -1.5, 1.2, 0], [12, -5, 1.4, 1], [-10.5, -3.5, 1.3, 0], [-10, -8, 1.2, 1], [-23, 7, 1.1, 0], [-12, 20.5, 1.4, 1], [-15, 19, 1.2, 0], [12.5, 20.6, 1.3, 1], [14.5, 19, 1.1, 0], [2, 24, 1.3, 1], [-4, 23.6, 1.4, 0]].forEach(([x, z, s, k], i) => tr(x, z, s, ['#4E8F4A', '#3F7D4A', '#6BA552', '#D98A3D'][i % 4], k));
    const g = this.grp(13.8, -16.2); this.cyl(0.55, 0.9, 1.2, 10, '#B9AE98', 0, 0, 0, g); this.cyl(0.3, 0.5, 9.4, 10, '#D5CFC2', 0, 0.8, 0, g); this.cyl(1.5, 0.7, 0.8, 14, '#C9C2B4', 0, 9, 0, g); this.cyl(1.5, 1.5, 0.5, 14, this.win, 0, 9.8, 0, g); this.cyl(0.9, 1.5, 0.5, 14, '#C9C2B4', 0, 10.3, 0, g); this.cyl(0.08, 0.2, 4.4, 6, '#C8001A', 0, 10.7, 0, g);
    [[-5.4, 8.9], [2.9, 8.9], [6.3, 8.9], [-12.8, 8.9], [15.4, 8.9], [-5.6, 2], [5.8, 1], [-8, 17], [0, 17], [8, 17]].forEach(([x, z]) => { this.cyl(0.05, 0.08, 1.9, 6, '#2B2E36', x, 0, z); this.ball(0.24, this.lamp, x, 2, z); });
    [[4.6, 8.9], [11.4, 8.9]].forEach(([x, z]) => { this.box(1.3, 0.1, 0.45, '#8A5A34', x, 0.4, z); this.box(1.3, 0.45, 0.08, '#8A5A34', x, 0.5, z - 0.22); });
  }
  merge() { // alles Unbewegte zu wenigen Netzen zusammenfassen, damit es auf dem Handy flüssig läuft
    this.W.updateMatrixWorld(true); const by = new Map(), kill = [], inv = this.W.matrixWorld.clone().invert(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
    const go = (o) => { if (o.userData.dyn || o === this.ava) return; if (o.isMesh) { const k = o.material.uuid + o.castShadow; if (!by.has(k)) by.set(k, { mt: o.material, cs: o.castShadow, p: [], n: [] }); const b = by.get(k), g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, M = inv.clone().multiply(o.matrixWorld), P = g.attributes.position, N = g.attributes.normal; nm.getNormalMatrix(M); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); } kill.push(o); } o.children.forEach(go); };
    this.W.children.forEach(go); kill.forEach((o) => { o.parent.remove(o); o.geometry.dispose(); });
    by.forEach((b) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); const e = new THREE.Mesh(g, b.mt); e.castShadow = b.cs; e.receiveShadow = true; this.W.add(e); });
  }
  stage() {
    const T = THREE, fr = new T.DirectionalLight('#FFE3D2', 1.1); fr.position.set(4, 3, 9); this.sc.add(fr); this.cyl(1.3, 1.45, 0.26, 48, '#C8001A', 0, -0.26, 0); this.cyl(1.19, 1.19, 0.06, 48, '#F6F3EC', 0, -0.02, 0); const r = this.put(new T.TorusGeometry(1.31, 0.04, 8, 60), '#FFD23F', 0, 0, 0); r.rotation.x = Math.PI / 2; this.ava.position.set(-0.4, 0.04, -0.1); this.E = makeEllie(); this.E.G.position.set(0.62, 0.04, 0.28); this.E.G.rotation.y = -0.3; this.E.G.scale.setScalar(1.05); this.W.add(this.E.G);
    this.gl = Array.from({ length: 26 }, (_, i) => { const e = new T.Mesh(new T.OctahedronGeometry(0.035 + (i % 3) * 0.015), new T.MeshBasicMaterial({ color: i % 2 ? '#FFD23F' : '#FFFFFF' })); this.W.add(e); return e; });
  }
  confetti() { const T = THREE, n = 150; this.cf = new T.InstancedMesh(new T.PlaneGeometry(0.2, 0.32), new T.MeshBasicMaterial({ side: T.DoubleSide }), n); this.cf.frustumCulled = false; this.cf.count = 0; const c = new T.Color(); ['#C8001A', '#FFFFFF', '#FFD23F', '#4E8FB3', '#5B9A6F'].forEach((h, j) => { for (let i = j; i < n; i += 5) this.cf.setColorAt(i, c.set(h)); }); this.cp = []; this.W.add(this.cf); }
  puff(y) { if (this.pf) { this.empty(this.pf.g); this.turm.remove(this.pf.g); } const g = new THREE.Group(); this.turm.add(g); for (let i = 0; i < 8; i++) this.ball(1, '#FFFFFF', 0, 0, 0, g, 1).castShadow = false; this.pf = { g, t: 0, y }; if (this.P) this.P.jump = 0.9; if (this.E) this.E.jump = 0.8; }
  feier() {
    if (this.P) this.P.jump = 1.8; if (this.E) this.E.jump = 1.6; if (this.calm.matches) return; const k = this.mode === 'me' ? 0.32 : 1, a = this.ava.position; this.cp = Array.from({ length: 150 }, () => ({ x: a.x, y: a.y + 3.5 * k * (k < 1 ? 2 : 1), z: a.z, vx: (Math.random() - 0.5) * 11 * k, vy: (5 + Math.random() * 9) * k, vz: (Math.random() - 0.5) * 11 * k, r: Math.random() * 6 })); this.ct = 2.8; this.cf.count = 150;
  }
  size() { const p = this.c.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.wide = w / h; }
  bind() {
    const c = this.c, L = []; const on = (e, t, f, o) => { e.addEventListener(t, f, o); L.push(() => e.removeEventListener(t, f, o)); }; this.off = () => L.forEach((f) => f()); let d = null;
    on(c, 'pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, m: 0 }; this.vr = 0; this.aim = null; try { c.setPointerCapture(e.pointerId); } catch (x) {} });
    on(c, 'pointermove', (e) => { if (!d) return; const dx = e.clientX - d.x; d.m += Math.abs(dx) + Math.abs(e.clientY - d.y); d.x = e.clientX; d.y = e.clientY; const q = this.fokus ? 0.0042 : 0.0065; this.rot += dx * q; this.vr = dx * q; });
    const los = () => { d = null; if (this.fokus && !this.run) { this.vr = 0; this.aim = Math.round(this.rot / (2 * Math.PI)) * 2 * Math.PI; } }; on(c, 'pointercancel', los);
    on(c, 'pointerup', (e) => { if (d && d.m < 9 && this.hits) { const b = c.getBoundingClientRect(), r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam); if (r.intersectObject(this.dog, true).length) { this.E.jump = 1.1; if (this.cb.dog) this.cb.dog(); } else if (r.intersectObject(this.ava, true).length) { if (this.fokus) { this.P.jump = 1.2; if (this.cb.ich) this.cb.ich(); } else if (this.cb.me) this.cb.me(); } else if (!this.fokus) { const h = r.intersectObjects(this.hits)[0]; if (h && this.cb.pick) this.cb.pick(h.object.userData.k); } } else if (d && d.m < 9 && this.P) { this.P.jump = 1.2; this.E.jump = 1; } los(); });
    on(c, 'webglcontextlost', (e) => { e.preventDefault(); if (this.cb.lost && this.r) this.cb.lost(); });
  }
  turn(a) { this.vr = 0; this.aim = (this.aim === null || this.aim === undefined ? this.rot : this.aim) + a; }
  goTo(k, done) {
    if (this.calm.matches || this.run) { done(); return; }
    const p = SPOTS[k], c = (x, z) => ({ a: Math.atan2(x, z + 5), r: Math.max(8.8, Math.hypot(x, z + 5)) }), A = c(this.pos[0], this.pos[1]), B = c(p[3], p[4]); let da = B.a - A.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    let t = -Math.atan2(p[3], p[4]) - this.rot; while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; this.vr = 0; this.aim = this.rot + t;
    this.run = { A, B, da, t: 0, d: Math.min(1.7, 0.6 + (Math.abs(da) * 12 + Math.abs(B.r - A.r)) / 26), done, end: [p[3], p[4]] };
  }
  sync(s) {
    const o = this.s, T = THREE; this.s = s; const night = s.night, me = this.mode === 'me';
    const key = JSON.stringify([s.look, s.wear]); if (key !== this.ak) { this.ak = key; this.ava.clear(); this.P = makeAvatar(s.look, s.wear); this.ava.add(this.P.G); }
    if (o.night !== night) { this.hemi.color.set(night && !me ? '#8FA2FF' : '#FFFFFF'); this.hemi.groundColor.set(me ? '#E9C3AC' : night ? '#2A2F55' : '#8A9A70'); this.hemi.intensity = me ? 2.3 : night ? 1.05 : 1.5; this.sun.color.set(night && !me ? '#A9B8FF' : '#FFF1D6'); this.sun.intensity = me ? 1.9 : night ? 0.95 : 2.6; }
    if (o.phase !== s.phase) {
      const F = [['#86B4F2', '#FFD0BF', '#FFF0F2', 1.45, '#FFD2A0', 2.3, '#5FA5D6'], ['#6FBDF0', '#D9F1FB', '#FFFFFF', 1.5, '#FFF1D6', 2.6, '#3F93C9'], ['#4B4A9E', '#FF9C78', '#E6CFFF', 1.25, '#FF9A5C', 2.3, '#7A6BB8'], ['#0C123A', '#2F3A80', '#8FA2FF', 1.05, '#A9B8FF', 0.95, '#2B5FA5']][s.phase];
      if (this.bgT) this.bgT.dispose(); this.bgT = tex(4, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0.05, F[0]); q.addColorStop(0.85, F[1]); g.fillStyle = q; g.fillRect(0, 0, w, h); }); this.sc.background = this.bgT;
      if (!me) { this.hemi.color.set(F[2]); this.hemi.intensity = F[3]; this.sun.color.set(F[4]); this.sun.intensity = F[5]; }
    }
    if (me) return;
    if (o.night !== night) { this.win.color.set(night ? '#FFD98A' : '#7FA3B3'); this.win.emissiveIntensity = night ? 0.95 : 0; this.lamp.emissiveIntensity = night ? 1.2 : 0; this.schild.emissiveIntensity = night ? 0.9 : 0; this.stars.visible = night; this.mond.material.color.set(night ? '#FFF3C9' : '#FFE08A'); this.pl.forEach((l) => { l.intensity = night ? l.userData.i : 0; }); this.watM.color.set(night ? '#2B5FA5' : '#3F93C9'); this.fallM.color.set(night ? '#7F96D8' : '#FFFFFF'); this.clM.color.set(night ? '#4A578F' : '#FFFFFF'); this.clM.emissive.set(night ? '#2B3568' : '#B9CDD8'); }
    if (o.phase !== s.phase) { const an = s.phase >= 2; this.watM.color.set(['#6FA9DA', '#3F93C9', '#8C78C4', '#2B5FA5'][s.phase]); this.win.color.set(an ? '#FFD98A' : '#7FA3B3'); this.win.emissiveIntensity = an ? 0.95 : 0; this.lamp.emissiveIntensity = an ? 1.2 : 0; this.schild.emissiveIntensity = an ? 0.9 : 0; this.pl.forEach((l) => { l.intensity = an ? l.userData.i * (night ? 1 : 0.5) : 0; }); this.clM.color.set(['#FFE6E0', '#FFFFFF', '#FFC2A8', '#4A578F'][s.phase]); this.clM.emissive.set(['#D9B8C4', '#B9CDD8', '#8A5F96', '#2B3568'][s.phase]); this.mond.material.color.set(['#FFE3B0', '#FFE08A', '#FFB45E', '#FFF3C9'][s.phase]); this.mond.position.y = [16, 27, 11, 27][s.phase]; }
    this.rw.forEach((m, i) => { const on = s.lit > i; m.emissiveIntensity = on ? 1 : 0; m.color.set(on ? '#FFD98A' : s.phase >= 2 ? '#39456F' : '#7FA3B3'); });
    this.gond.forEach((g, i) => g.mt.color.set(s.wheel[i]));
    const pk = s.trees.join(); if (pk !== this.pk) { this.pk = pk; this.empty(this.park); s.trees.slice(0, 12).forEach((n, i) => { const a = i * 2.4, r = i ? 1.3 + Math.sqrt(i) * 1.15 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.85, k = Math.min(1.75, 0.55 + n * 0.034), c = ['#4E8F4A', '#D98A3D', '#3F7D4A', '#E58FA8', '#6BA552'][i % 5]; this.cyl(0.14 * k, 0.2 * k, 1.1 * k, 7, '#6B4A32', x, 0, z, this.park); if (i % 3 === 2) { this.cone(1 * k, 1.5 * k, 8, c, x, 0.8 * k, z, this.park); this.cone(0.74 * k, 1.4 * k, 8, c, x, 1.7 * k, z, this.park); } else { this.ball(0.95 * k, c, x, 1.75 * k, z, this.park); this.ball(0.62 * k, c, x + 0.6 * k, 1.45 * k, z + 0.2, this.park); this.ball(0.55 * k, c, x - 0.55 * k, 1.55 * k, z - 0.15, this.park); } }); }
    const dk0 = s.days.join(); if (dk0 !== this.lv) { this.lv = dk0; this.empty(this.deutz); s.days.forEach((n, i) => { if (!n) return; const C = s.dayC, x = -11.5 + i * 2.55, z = 19.4 + (i % 2) * 0.7, H = 0.85; for (let k = 0; k < n; k++) { this.box(1.85, H, 1.7, C[(i * 2 + k) % C.length], x, k * H, z, this.deutz); [-0.45, 0.45].forEach((q) => { this.box(0.4, 0.42, 1.76, this.win, x + q, k * H + 0.22, z, this.deutz).castShadow = false; }); } this.roof(2.1, 0.95, 1.9, n >= 5 ? '#FFC531' : '#B5443A', x, n * H, z, this.deutz); }); }
    const tk = s.turm.join(); if (tk !== this.tk) { const alt = this.tk === undefined ? -1 : this.tn; this.tk = tk; this.tn = s.turm.length; this.baue(s.turm, alt >= 0 && s.turm.length > alt); }
    const dk = JSON.stringify(s.deco); if (dk !== this.dk) { this.dk = dk; this.empty(this.deco); this.empty(this.hin); this.bal = null;
      if (s.deco.ballon) { const b = this.bal = new T.Group(); this.deco.add(b); for (let i = 0; i < 8; i++) { const e = this.put(new T.SphereGeometry(2, 4, 14, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#FFFFFF' : '#C8001A', 0, 0, 0, b); e.scale.y = 1.12; } this.box(0.9, 0.7, 0.9, '#8A5A34', 0, -3.7, 0, b); [-1, 1].forEach((x) => [-1, 1].forEach((z) => { const r = this.box(0.04, 1.5, 0.04, '#5A3B2A', x * 0.6, -3.1, z * 0.6, b); r.rotation.set(z * 0.25, 0, -x * 0.25); })); }
      if (s.deco.lichter) { this.lk = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const x = -12.8 + j * 5.6 + i * 0.62, y = 2.9 - Math.sin(i / 8 * Math.PI) * 0.75, e = this.ball(0.15, new T.MeshBasicMaterial({ color: ['#FFD23F', '#FF5C6C', '#7FE0A8', '#7FC4FF'][i % 4] }), x, y, 9.1, this.deco, 0); e.castShadow = false; } }
      if (s.deco.regen) ['#E2384D', '#F28C38', '#FFD23F', '#5FBF72', '#4A9BD6', '#7A62C9'].forEach((c, i) => { const e = this.put(new T.TorusGeometry(24 - i * 0.6, 0.31, 6, 60, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.62 }), 4, 0, -30, this.hin); e.castShadow = false; e.receiveShadow = false; }); }
  }
  baue(cs, neu) { // Haus von heute: jede erledigte Sache ist ein Stockwerk
    const g = this.turm || (this.turm = this.grp(-3.15, 6.9, 0.12, true)), H = 1; this.empty(g); this.fl0 = [];
    this.box(2.5, 0.14, 2.3, '#CFC5AE', 0, 0, 0, g);
    if (!cs.length) { [[-0.95, -0.8], [0.95, -0.8], [-0.95, 0.8], [0.95, 0.8]].forEach(([x, z]) => this.box(0.12, 0.7, 0.12, '#FFFFFF', x, 0.1, z, g)); [-0.8, 0.8].forEach((z) => this.box(1.9, 0.08, 0.05, '#F0483E', 0, 0.55, z, g)); return; }
    cs.forEach((c, i) => { const f = new THREE.Group(); f.position.y = 0.14 + i * H; g.add(f); this.box(2, H, 1.8, c, 0, 0, 0, f); this.box(2.1, 0.1, 1.9, '#FFFFFF', 0, H - 0.1, 0, f); [-0.5, 0.5].forEach((x) => { if (!i && x > 0) { this.box(0.5, 0.78, 0.1, '#6B4A32', x, 0.02, 0.9, f); return; } this.box(0.56, 0.58, 0.06, '#FFFFFF', x, 0.18, 0.9, f); this.box(0.42, 0.44, 0.1, this.win, x, 0.25, 0.9, f); }); this.box(0.1, 0.44, 0.5, this.win, 1, 0.25, 0, f); this.box(0.1, 0.44, 0.5, this.win, -1, 0.25, 0, f); this.fl0.push({ g: f, y: f.position.y, v: 0 }); });
    const d = new THREE.Group(), y = 0.14 + cs.length * H, voll = cs.length >= 5; d.position.y = y; g.add(d); this.roof(2.4, 1.15, 2.1, voll ? '#FFC531' : '#C8443A', 0, 0, 0, d); if (voll) { this.box(0.08, 1.3, 0.08, '#FFFFFF', 0, 1, 0, d); this.box(0.75, 0.42, 0.06, '#C8001A', 0.4, 1.85, 0, d); }
    this.dach = { g: d, y, v: 0 }; if (neu && !this.calm.matches) { const l = this.fl0[this.fl0.length - 1]; l.g.position.y = l.y + 6.5; d.position.y = y + 9.5; l.fall = this.dach.fall = true; this.staub = 0; }
  }
  empty(g) { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); g.clear(); }
  frame(dt) {
    const T = THREE, s = this.s, calm = this.calm.matches; if (!this.P) return; this.t += calm ? 0 : dt; const t = this.t, me = this.mode === 'me';
    if (this.aim !== null && this.aim !== undefined) { this.rot += (this.aim - this.rot) * (calm ? 1 : Math.min(1, dt * 5)); if (Math.abs(this.aim - this.rot) < 0.002) this.aim = null; } else { this.rot += this.vr; this.vr *= 0.93; if (Math.abs(this.vr) < 0.0002) this.vr = 0; }
    this.W.rotation.y = this.rot;
    let walk = false;
    if (this.run) { const r = this.run; r.t = Math.min(1, r.t + dt / r.d); walk = true; const e = r.t < 0.5 ? 2 * r.t * r.t : 1 - 2 * (1 - r.t) * (1 - r.t), a = r.A.a + r.da * e, q = r.A.r + (r.B.r - r.A.r) * e, x = Math.sin(a) * q, z = Math.cos(a) * q - 5, dx = x - this.pos[0], dz = z - this.pos[1]; if (Math.hypot(dx, dz) > 0.001) this.ava.rotation.y = Math.atan2(dx, dz); this.pos = [x, z]; this.ava.position.set(x, 0.1, z); if (r.t >= 1) { this.run = null; r.done(); if (!this.c.isConnected || !this.r) return; } }
    else if (!me) { let q = -this.rot - this.ava.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); this.ava.rotation.y += q * Math.min(1, dt * 4); }
    this.P.tick(t, dt, s.bat, s.mood, walk, calm);
    if (me) {
      this.E.tick(t, dt, false, calm); const z = this.wide < 0.85 ? 7.6 : 6.9; this.cam.position.set(0, 1.7, z); this.cam.lookAt(0, 1.32, 0); const k = Math.max(0, (s.bat - 60) / 40); this.gl.forEach((g, i) => { const a = i * 2.4 + t * 0.5, y = (i * 0.37 + t * 0.35) % 2.8; g.position.set(Math.cos(a) * (1.05 + i % 3 * 0.15), y, Math.sin(a) * (1.05 + i % 3 * 0.15)); g.scale.setScalar(k * Math.sin(y / 2.8 * Math.PI)); g.rotation.y = t * 2; });
    } else {
      [...(this.fl0 || []), this.dach].forEach((f) => { if (!f || !f.fall) return; f.v -= 34 * dt; f.g.position.y += f.v * dt; if (f.g.position.y <= f.y) { f.g.position.y = f.y; if (Math.abs(f.v) > 2.2) { if (f !== this.dach && !f.hit) { f.hit = 1; this.puff(f.y); if (this.cb.plumps) this.cb.plumps(); } f.v = -f.v * 0.24; } else { f.fall = false; f.v = 0; } } });
      if (this.pf) { this.pf.t += dt; const k = this.pf.t / 0.55; this.pf.g.children.forEach((b, i) => { const a = i / 8 * Math.PI * 2; b.position.set(Math.cos(a) * (1.1 + k * 1.1), this.pf.y + 0.15 + k * 0.35, Math.sin(a) * (1 + k * 1.1)); b.scale.setScalar(Math.max(0.01, (1 - k) * 0.42)); }); if (k >= 1) { this.empty(this.pf.g); this.turm.remove(this.pf.g); this.pf = null; } }
      const fk = this.fokus, rr = this.rot; this.deutz.visible = !fk || (this.K && this.K[0] > 45); const px = this.pos[0] * Math.cos(rr) + this.pos[1] * Math.sin(rr), pz = -this.pos[0] * Math.sin(rr) + this.pos[1] * Math.cos(rr), th = Math.min(3, Math.max(0, (this.tn || 0) - 3) * 0.7);
      const d = fk ? (this.wide < 1.6 ? 23 : 21) + th * 2.6 : (this.wide < 1 ? 74 : 64) / this.zoom, G = fk ? [d, px - (this.run ? 0 : 0.55), 2.9 + th * 0.75, pz, 0.22] : [d, 0, 5.4 - (this.zoom - 1) * 2.6, (this.zoom - 1) * 6, 0.42], K = this.K || (this.K = G.slice()), e5 = calm ? 1 : Math.min(1, dt * 4.2); G.forEach((v, i) => { K[i] += (v - K[i]) * e5; });
      this.cam.position.set(K[1], K[2] + K[0] * K[4], K[3] + K[0] * 0.92); this.cam.lookAt(K[1], K[2], K[3]); { const l = this.pl[0], q = -this.rot; l.position.set(this.pos[0] + Math.sin(q) * 4, 6, this.pos[1] + Math.cos(q) * 4); }
      if (this.fr = !this.fr) { const p = this.wat.geometry.attributes.position, b = this.watB; for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = Math.sin(b[i * 3] * 0.9 + t * 1.6) * 0.09 + Math.cos(b[i * 3 + 2] * 1.7 + t * 1.2 + b[i * 3] * 0.3) * 0.08; p.needsUpdate = true; }
      this.fallT.offset.y = t * 0.55; this.mix.forEach((f) => f(t)); this.wh.rotation.z = t * 0.12; this.gond.forEach((g) => { g.g.rotation.z = -t * 0.12; });
      const bx = ((t * 1.1) % 46) - 23; this.boot.position.set(bx, Math.sin(t * 1.3) * 0.08, 14.3); this.boot.visible = Math.abs(bx) < 20; this.fl.position.y = Math.sin(t * 1.7) * 0.14 - 0.1; this.fl.rotation.z = Math.sin(t * 1.1) * 0.12;
      const zz = (t % 9) / 9; this.zug.position.z = 13 + (zz - 0.5) * 16; this.zug.visible = Math.abs(zz - 0.5) < 0.2; this.zug.scale.setScalar(1);
      this.rauch.forEach((b, i) => { const q = (t * 0.28 + i / 4) % 1, a = Math.atan2(-9, -16), lx = 1.3 + q * 0.9, lz = -0.6; b.position.set(-9 + Math.cos(a) * lx + Math.sin(a) * lz, 5.5 + q * 2.8, -16 - Math.sin(a) * lx + Math.cos(a) * lz); b.scale.setScalar(0.5 + q * 1.5); b.visible = q < 0.92; });
      this.cl.forEach((c, i) => { c.position.x += dt * (calm ? 0 : 0.35 + i * 0.05); if (c.position.x > 40) c.position.x = -40; });
      if (this.bal) this.bal.position.set(-13 + Math.sin(t * 0.13) * 5, 15 + Math.sin(t * 0.6) * 0.5, 1 + Math.cos(t * 0.13) * 5);
      const D = this.dog, ry = this.ava.rotation.y, tx = this.pos[0] + Math.cos(ry) * 2.1 - Math.sin(ry) * (walk ? 1.6 : 0), tz = this.pos[1] - Math.sin(ry) * 2.1 - Math.cos(ry) * (walk ? 1.6 : 0), ex = tx - D.position.x, ez = tz - D.position.z, l = Math.hypot(ex, ez); if (l > 0.25) { const v = Math.min(1, dt * 6); D.position.x += ex * v; D.position.z += ez * v; D.rotation.y = l > 0.6 ? Math.atan2(ex, ez) : D.rotation.y; } else { let q = ry + 0.3 - D.rotation.y; D.rotation.y += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 3); } D.position.y = 0.1; this.E.tick(t, dt, walk || l > 0.6, calm);
    }
    if (this.ct > 0) { this.ct -= dt; const m = this.dm || (this.dm = new T.Object3D()), g = me ? 4.5 : 14; this.cp.forEach((p, i) => { p.vy -= g * dt; p.vx *= 0.985; p.vz *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; m.position.set(p.x, p.y, p.z); m.rotation.set(p.r + t * 7, p.r * 2 + t * 5, 0); m.scale.setScalar((me ? 0.4 : 1.2) * Math.min(1, this.ct)); m.updateMatrix(); this.cf.setMatrixAt(i, m.matrix); }); this.cf.instanceMatrix.needsUpdate = true; if (this.ct <= 0) this.cf.count = 0; }
    this.r.render(this.sc, this.cam); if (!me) { if (this.lab) this.lab.style.opacity = this.fokus ? 0 : 1; if (!this.fokus) this.labels(); }
  }
  labels() {
    const el = this.lab; if (!el) return; const w = this.c.clientWidth, h = this.c.clientHeight, v = this.lv3 || (this.lv3 = new THREE.Vector3()), L = [];
    ORDER.forEach((k, i) => { const e = el.getElementsByTagName('button')[i]; if (!e) return; const p = SPOTS[k]; v.set(p[0], 0, p[1]).applyMatrix4(this.W.matrixWorld); const z = v.z; v.set(p[0], p[2], p[1]).applyMatrix4(this.W.matrixWorld).project(this.cam); L.push({ e, z: k === 'goals' ? 60 : z, x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, w: e.offsetWidth || 90 }); });
    L.sort((a, b) => b.z - a.z); v.set(this.pos[0], 0, this.pos[1]).applyMatrix4(this.W.matrixWorld).project(this.cam); const ax = (v.x + 1) / 2 * w, ay = (1 - v.y) / 2 * h; v.set(this.pos[0], 5, this.pos[1]).applyMatrix4(this.W.matrixWorld).project(this.cam); const at = (1 - v.y) / 2 * h, T = [[0, 0, 120, 70], [w - 120, 0, 120, 70], [ax - 20, at, 40, ay - at]], M = [];
    L.forEach((o) => { const x = o.x - o.w / 2, y = Math.max(8, o.y - 34), ok = o.z > -9 && x > 2 && x + o.w < w - 2 && y < h - 96 && !M.concat(T).some((q) => x < q[0] + q[2] + 4 && x + o.w + 4 > q[0] && y < q[1] + q[3] + 3 && y + 37 > q[1]); if (ok) M.push([x, y, o.w, 34]); o.e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; o.e.style.visibility = ok ? 'visible' : 'hidden'; });
  }
}
