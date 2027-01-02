/* Eingang von Claude: Was Dennis im Chat sagt, kommt als fertiges Paket in „geteilt“ an und wird hier einsortiert.
   Paket: {"claude":1,"id":"…","e":[{"art":"ort",…},{"art":"rezept",…},{"art":"text","t":"# Platten\n…"}]} */
'use strict';
const eIstPaket = (x) => /^\s*\{\s*"claude"\s*:/.test(x.inhalt || '');
const ELISTEN = ['orte', 'rezepte', 'alben', 'buecher', 'konzerte', 'ideen', 'gern', 'vision', 'rennen', 'freunde', 'gfuer', 'merk'], ESEITE = { orte: 'ort/', rezepte: 'rezept/', alben: 'album/', buecher: 'buch/', konzerte: 'konzert/', ideen: 'idee/', gern: 'hobby/', rennen: 'rennen/', freunde: 'freund/', merk: 'merkding/' };
const eListe = (p) => p.startsWith('P:') ? (S.packen.b.find((b) => b.id === p.slice(2)) || { p: [] }).p : p === 'ged' ? S.l.ged : p === 'kbuch' ? S.kochen.buch : p === 'listen' ? S.listen : p.startsWith('L:') ? (S.listen.find((L) => L.id === p.slice(2)) || { p: [] }).p : S[p] || [];
const eTeil = (k) => { const i = k.indexOf('|'); return [k.slice(0, i), k.slice(i + 1)]; }, eKey = (x) => typeof x === 'string' ? '=' + x : String(x.id);
const eAlle = () => { const m = new Map(), n = (p) => eListe(p).forEach((x) => m.set(p + '|' + eKey(x), x)); [...ELISTEN, 'ged', 'kbuch', 'listen'].forEach(n); S.listen.forEach((L) => n('L:' + L.id)); S.packen.b.forEach((b) => n('P:' + b.id)); Object.keys(S.betze).forEach((k) => m.set('betze|' + k, S.betze[k])); return m; };
const eFind = (k) => { const [p, id] = eTeil(k); return p === 'farben' ? S.farben : p === 'betze' ? S.betze[id] : eListe(p).find((x) => eKey(x) === id); }, eName = (k, x) => typeof x === 'string' ? x : x.t || x.n || x.a || (k.startsWith('betze|') ? x.g : '') || 'Eintrag';
const eText = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 200), eLink = (v) => /^https?:\/\//i.test(v || '') ? eText(v, 900) : '', eNum = (v, max) => v === '' || v == null || !isFinite(+v) ? '' : Math.max(0, Math.min(max, +v));
async function eFoto(x, url) { if (!/^data:image\/(jpeg|png|webp);base64,/.test(url || '')) return; const id = Date.now() * 100 + Math.floor(Math.random() * 100); fotos[id] = url; if (sp) await sp.fotoNeu(id, url); x.foto = id; }
/* gleicher Link oder gleicher Name; zwei Filialen mit eigenem Maps-Link bleiben zwei */
const eGleich = (y, li, t) => (li && y.li === li) || (fold(y.t).trim() === fold(t).trim() && !([li, y.li].every((u) => /google\.[a-z.]+\/maps\/place/.test(u || ''))));
/* gibt es den Eintrag schon, werden nur die mitgeschickten Angaben geändert; der alte Stand bleibt für „Rückgängig“ */
async function eLege(l, neu_, werte, foto, alt, auch) {
  const da = S[l].find((y) => eGleich(y, werte.li, neu_.t) && (!auch || auch(y))); if (!da) { Object.assign(neu_, werte); await eFoto(neu_, foto); S[l].unshift(neu_); return; }
  alt.push([l + '|' + da.id, JSON.parse(JSON.stringify(da))]); Object.assign(da, werte); await eFoto(da, foto);
}
const nurDa = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length)));
const EPAKET = {
  async ort(x, alt) { const t = eText(x.t, 120); if (!t) return; const pt = eNum(x.pt, 10), c = eText(x.stadt, 60), w = nurDa({ stadt: c, v: eText(x.v, 60), n: eText(x.n, 1000), li: eLink(x.li), art: OART.some((a) => a[0] === x.typ) ? x.typ : '', tg: (Array.isArray(x.tg) ? x.tg : []).map((q) => eText(q, 40)).filter(Boolean).slice(0, 8), pt, st: pt === '' ? '' : Math.max(1, Math.round(pt / 2)), s: pt !== '' || x.s === 'war' ? 'war' : x.s === 'will' ? 'will' : '' }); /* gleicher Name in einer anderen Stadt ist ein anderer Ort */ await eLege('orte', ORT(t, { art: ratArt(t) }), w, x.foto, alt, (y) => !c || fold(oStadt(y)) === fold(oStadt({ stadt: c })) || (w.li && y.li === w.li)); },
  async rezept(x, alt) { const t = eText(x.t, 120); if (!t) return; const w = nurDa({ will: x.will ? true : '', li: eLink(x.li), n: eText(x.n, 2000), gr: eText(x.gr, 30), por: eText(x.por, 60), zeit: eNum(x.zeit, 3000), kc: eNum(x.kc, 5000), pr: eNum(x.pr, 500), zut: (Array.isArray(x.zut) ? x.zut : []).map((z) => eText(z, 200)).filter(Boolean).slice(0, 80).map((z) => z.startsWith('#') ? { t: z.replace(/^#+\s*/, ''), done: false, kopf: true } : { t: z, done: false }), sch: (Array.isArray(x.sch) ? x.sch : [x.sch]).map((z) => eText(z, 2000)).filter(Boolean).slice(0, 60).join('\n') }); await eLege('rezepte', REZEPT(t, ''), w, x.foto, alt); },
  /* ohne Satz (still) hängt nur das Bild am Board; alles aus dem Paket kommt in dessen Reihenfolge ans Ende */
  async vision(x, alt) { const t = eText(x.t, 200), y = S.vision.find((q) => fold(x.still ? q.a || '' : q.t).trim() === fold(t).trim()); if (!t) return; let z = y; if (y) alt.push(['vision|' + y.id, JSON.parse(JSON.stringify(y))]); else { z = { id: neuId('w') + kurz(t), t: x.still ? '' : t, col: 'blau', gr: false, ...(x.still ? { a: t } : {}) }; } await eFoto(z, x.foto); S.vision = [...S.vision.filter((q) => q !== z), z]; },
  /* eigene Liste umbauen (typ, Gruppen) und füllen; vorhandene Einträge werden am Namen erkannt */
  liste(x, alt) {
    const L = S.listen.find((q) => q.id === x.id || fold(q.n) === fold(eText(x.t, 60))) || (LART[x.typ] && laMuss(x.typ)); if (!L) return; alt.push(['listen|' + L.id, JSON.parse(JSON.stringify(L))]); const gr = (Array.isArray(x.gr) ? x.gr : []).map((g) => eText(g, 40)).filter(Boolean);
    if (LART[x.typ]) { L.art = x.typ; L.f = LART[x.typ].f || L.f; } if (gr.length) L.gr = gr;
    (Array.isArray(x.p) ? x.p : []).forEach((q) => { const t = eText(q.t, 120); if (!t) return; let y = L.p.find((r) => fold(r.t).trim() === fold(t).trim()); if (!y) { y = { id: neuId('e') + kurz(t), t, done: false, n: '', li: '' }; L.p.push(y); } Object.assign(y, nurDa({ g: eText(q.g, 40), n: eText(q.n, 1000), w: eText(q.w, 80) })); if (q.da) y.da = true; if (q.done) y.done = true; Object.entries(q.werte || {}).forEach(([f, v]) => { if (f !== 'id' && ['string', 'number', 'boolean'].includes(typeof v)) y[f] = v; }); if (Array.isArray(q.m) && !(y.m || []).length) y.m = q.m.slice(0, 200).map((o) => nurDa({ t: eText(o.t, 120), o: eText(o.o, 60), c: /^\d{5,25}$/.test(o.c || '') ? o.c : '', li: eLink(o.li) })); if (Array.isArray(q.u) && !(y.u || []).length) y.u = q.u.map((u) => ({ t: eText(u, 80), done: false })); });
  },
  /* vorhandenen Eintrag umbenennen, ändern oder wegnehmen; wo ist der Name der Liste, falls es den Namen öfter gibt */
  aendern(x, alt) {
    const t = fold(eText(x.t, 200)).trim(), wo = fold(eText(x.wo, 60)).trim(), l = [...eAlle()].filter(([k, y]) => typeof y === 'object' && fold(eName(k, y)).trim() === t && (!wo || fold(eWas(k)).trim() === wo)); if (l.length !== 1) return; const [k, y] = l[0], a = JSON.parse(JSON.stringify(y)); alt.push([k, a]);
    if (x.weg) { const q = eListe(eTeil(k)[0]); q.splice(q.indexOf(y), 1); return; } if (x.neu) { if (y.t !== undefined) y.t = eText(x.neu, 200); else y.n = eText(x.neu, 200); }
    Object.entries(x.werte || {}).forEach(([f, v]) => { if (f !== 'id' && ['string', 'number', 'boolean'].includes(typeof v)) y[f] = v; });
  },
  async hobby(x, alt) { const t = eText(x.t, 80); if (!t) return; const zl = (Array.isArray(x.zl) ? x.zl : []).filter((c) => HK.some((k) => k[0] === c)); await eLege('gern', GERN(t), nurDa({ zl, n: eText(x.n, 1000), kat: HKAT.some((k) => k[0] === x.kat) ? x.kat : '' }), x.foto, alt); },
  farben(x, alt) { const l = (q) => (Array.isArray(q) ? q : []).filter((y) => Array.isArray(y) && /^#[0-9a-f]{6}$/i.test(y[1])).map((y) => [eText(y[0], 40), y[1].toUpperCase()]).slice(0, 30), gut = l(x.gut); if (!gut.length) return; alt.push(['farben|x', JSON.parse(JSON.stringify(S.farben))]); S.farben = { t: eText(x.t, 60), s: eText(x.s, 80), gut, neutral: l(x.neutral), weg: l(x.weg), metall: eText(x.metall, 160) }; },
  text(x) { reinTu(reinLies(eText(x.t, 60000)).filter((a) => !a.frei)); }
};
async function eTu(p, am) {
  const vor = eAlle(), alt = []; for (const x of Array.isArray(p.e) ? p.e : []) { try { /* nurneu: was schon da ist, bleibt unberührt */ if (x.nurneu && S[{ ort: 'orte', rezept: 'rezepte' }[x.art]]?.some((y) => eGleich(y, x.li, eText(x.t, 120)))) continue; if (EPAKET[x.art]) await EPAKET[x.art](x, alt); } catch (e) { console.warn('Eingang', x.art, e); } } todoIds();
  const neu_ = [...eAlle().keys()].filter((k) => !vor.has(k)); S.eing.unshift({ id: eText(p.id, 80), k: dk(new Date(am || Date.now())), neu: neu_, alt, ok: false }); S.eing.length = Math.min(S.eing.length, 30); return neu_.length + alt.length;
}
let eLauf = false;
async function eHol(zeilen) {
  if (eLauf || !zeilen.length || !sp || sp.status !== 'ok') return; eLauf = true; let n = 0; const fertig = [];
  try {
    for (const z of zeilen.slice().sort((a, b) => a.am < b.am ? -1 : 1)) { let p; try { p = JSON.parse(z.inhalt); } catch (e) { console.warn('Eingang unlesbar', z.id); continue; } if (!(p.claude >= 1 && p.claude <= 7) || !p.id) continue; /* höhere Zahl: braucht eine neuere App, bleibt liegen */ if (!S.eing.some((q) => q.id === eText(p.id, 80))) n += await eTu(p, z.am); fertig.push(z.id); }
    if (n) { gespeichert(); sag(n === 1 ? 'Claude hat dir was reingelegt' : `Claude hat dir ${n} Sachen reingelegt`); } else if (fertig.length) merke();
    for (let i = 0; i < 40 && fertig.length; i++) { await new Promise((f) => setTimeout(f, 1500)); if (sp.status !== 'ok' || sp.offen(S)) continue; const { error } = await sb.from('geteilt').delete().in('id', fertig).then((x) => x, (e) => ({ error: e })); if (error) console.warn('Eingang', error); break; } // erst löschen, wenn alles gesichert ist
  } finally { eLauf = false; }
}
const eZiel = (k) => { const [p, id] = eTeil(k); return ESEITE[p] ? ESEITE[p] + id : p === 'ged' ? 'todo/ein~' + id : p.startsWith('P:') ? 'pbaustein/' + p.slice(2) : p.startsWith('L:') ? `stueck/${p.slice(2)}~${id}` : p === 'listen' ? 'sammlung/' + id : { kbuch: 'kbuch', gfuer: 'ideen', betze: 'spiele', vision: 'vision', farben: 'farben' }[p] || 'fehlt'; };
const eWas = (k) => { const p = eTeil(k)[0]; return { orte: 'Ort', rezepte: 'Rezept', alben: 'Platte', buecher: 'Buch', konzerte: 'Konzert', ideen: 'Idee', gern: 'Hobby', gfuer: 'Geschenke für', vision: 'Vision Board', rennen: 'Wettbewerb', ged: 'ToDo', kbuch: 'Kochbuch', merk: 'Merkliste', betze: 'Stadion', farben: 'Farbskala', listen: 'Neue Liste', freunde: 'Freunde' }[p] || (p.startsWith('P:') ? 'Packliste' : p.startsWith('L:') ? (S.listen.find((L) => L.id === p.slice(2)) || {}).n || 'Liste' : ''); };
/* eine Karte für alles Neue, je Paket zum Aufklappen, damit „Heute“ kurz bleibt */
const eKarte = () => {
  const l = S.eing.filter((q) => !q.ok).map((q) => [q, [...q.neu.map((k) => [k, '']), ...q.alt.map(([k]) => [k, ', geändert'])].map(([k, z]) => [k, eFind(k), z]).filter((y) => y[1])]).filter(([, z]) => z.length); if (!l.length) return ''; const ges = l.reduce((n, [, z]) => n + z.length, 0);
  const titel = (z) => { const m = new Map(); z.forEach(([k]) => { const w = eWas(k); m.set(w, (m.get(w) || 0) + 1); }); return [...m].slice(0, 3).map(([w, n]) => n > 1 ? `${n} × ${w}` : w).join(', ') + (m.size > 3 ? ' und mehr' : ''); };
  return kopf('Von Claude', `<span class="s">${ges === 1 ? 'Eine neue Sache' : ges + ' neue Sachen'}</span>`) + `${l.length > 3 ? `<details class="karte" data-lo="eal" ${(V.lo || {}).eal ? 'open' : ''}><summary>${esc(titel(l.flatMap((q) => q[1])))}</summary><div class="dicht">` : '<section class="karte dicht">'}${l.map(([q, z]) => z.length === 1 ? `<div class="zl"><button class="zt tipp-an" data-a="auf:${esc(eZiel(z[0][0]))}"><b>${esc(eName(z[0][0], z[0][1]))}</b><span class="s">${esc(eWas(z[0][0]) + z[0][2])}</span></button><button class="link klein" data-a="eweg:${esc(q.id)}">Rückgängig</button></div>` : `<details class="epk" data-lo="e${esc(q.id)}" ${(V.lo || {})['e' + q.id] ? 'open' : ''}><summary>${esc(titel(z))}</summary>${z.slice(0, 5).map(([k, x, w]) => zeile('auf:' + eZiel(k), 'plus', 'orange', eName(k, x), eWas(k) + w)).join('')}${z.length > 5 ? `<div class="zl"><span class="s">und ${z.length - 5} mehr</span></div>` : ''}<button class="link klein" data-a="eweg:${esc(q.id)}">Paket rückgängig machen</button></details>`).join('')}${l.length > 3 ? '</div></details>' : '</section>'}<button class="breit" data-a="ealle">Passt alles so</button>`;
};
Object.assign(AKT, {
  ealle() { S.eing.forEach((q) => { q.ok = true; q.alt = []; }); buzz(); gespeichert(); },
  eok(id) { const q = S.eing.find((x) => x.id === id); if (q) { q.ok = true; q.alt = []; gespeichert(); } },
  eweg(id) {
    const q = S.eing.find((x) => x.id === id); if (!q) return; q.neu.slice().reverse().forEach((k) => { const [p, i] = eTeil(k), x = eFind(k); if (!x) return; if (p === 'betze') { delete S.betze[i]; return; } const l = eListe(p); l.splice(l.indexOf(x), 1); if (x.foto && sp) sp.fotoWeg(x.foto); });
    q.alt.forEach(([k, a]) => { const x = eFind(k); if (!x) { const [p] = eTeil(k); if (p !== 'betze' && p !== 'farben') eListe(p).push(a); return; } if (x.foto && x.foto !== a.foto && sp) sp.fotoWeg(x.foto); Object.keys(x).forEach((f) => { delete x[f]; }); Object.assign(x, a); }); q.ok = true; q.neu = []; q.alt = []; buzz(); gespeichert(); sag('Wieder raus');
  }
});
