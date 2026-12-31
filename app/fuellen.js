/* Auffüllen: zeigt, welche Bereiche noch leer sind, und nimmt einen ganzen Text mit Überschriften auf einmal entgegen. */
'use strict';
const FUE = [ // [Name, Icon, Farbe, wohin, schon da?, was fehlt]
  ['Platten', 'platte', 'orange', 'platten/hab', () => S.alben.filter((x) => x.hab).length, 'Welche hast du? Künstler und Album reicht'],
  ['Alben, die du hören willst', 'kopfh', 'mint', 'platten/will', () => S.alben.filter((x) => x.will).length, 'Deine Wunschliste'],
  ['Konzerte mit Ticket', 'ticket', 'orange', 'musik', () => S.konzerte.filter((x) => x.s === 'geh' && (!x.k || x.k >= heuteK())).length, 'Band, Datum, Halle'],
  ['Konzerte, vielleicht', 'ticket', 'blau', 'musik', () => S.konzerte.filter((x) => x.s === 'maybe').length, 'Wo du noch überlegst'],
  ['Konzerte, auf denen du warst', 'stern', 'gelb', 'gewesen', () => S.konzerte.filter(kWar).length, 'Band und Jahr reicht, bewerten kannst du später'],
  ['Bücher im Regal', 'buecher', 'lila', 'regal/hab', () => S.buecher.filter((x) => x.hab).length, 'Autor und Titel, oder ein Foto vom Regal'],
  ['Was du gerade liest', 'buecher', 'blau', 'lesen', () => S.buecher.filter((x) => x.s === 'lese').length, 'Dann zählt die App deine Seiten'],
  ['Leseliste', 'birne', 'mint', 'regal/will', () => S.buecher.filter((x) => x.s === 'will').length, 'Was du noch lesen willst'],
  ['Kochbücher', 'topf', 'orange', 'kbuch', () => S.kochen.buch.length > 1 ? S.kochen.buch.length : 0, 'Welche stehen bei dir?'],
  ['Rezepte', 'besteck', 'gelb', 'rezepte', () => S.rezepte.length, 'Links, oder alles auf einmal aus Recipe Keeper'],
  ['Orte in Köln', 'ort', 'lila', 'koeln', () => S.orte.length, 'Deine Liste aus Google Maps'],
  ['Hobbys', 'ball', 'mint', 'hobbys', () => S.gern.length, 'Was du gern machst, sortiert nach Zeit'],
  ['Serien und Filme', 'film', 'blau', 'sammlung/serien', () => (S.listen.find((x) => x.id === 'serien') || { p: [] }).p.length, 'Was du noch schauen willst'],
  ['Kostümideen', 'maske', 'rot', 'sammlung/kostueme', () => (S.listen.find((x) => x.id === 'kostueme') || { p: [] }).p.length, 'Karneval kommt schneller, als man denkt'],
  ['Geschenkideen', 'geschenk', 'rot', 'ideen', () => S.ideen.filter((x) => x.art === 'geschenk').length, 'Für wen, was, Anlass'],
  ['Sachen, die du kaufen willst', 'tasche', 'mint', 'ideen', () => S.ideen.filter((x) => x.art === 'kauf').length, 'Gern mit Preis'],
  ['Irgendwann mal', 'birne', 'gelb', 'ideen', () => S.ideen.filter((x) => x.art === 'traum').length, 'Träume und Pläne'],
  ['Vision Board', 'bild', 'lila', 'vision', () => S.vision.length, 'Drei Bilder oder Sätze reichen'],
  ['Geld', 'schwein', 'mint', 'geld', () => S.schulden.length, 'Wer dir was schuldet, was regelmäßig rausgeht'],
  ['ToDos', 'kreis', 'blau', 'todos', () => alle().length, 'Alles, was dir im Kopf rumschwirrt'],
  ['Wettbewerbe', 'pokal', 'orange', 'sport', () => S.rennen.length, 'Läufe, die du planst'],
  ['Stadionbesuche', 'pokal', 'rot', 'spiele', () => Object.keys(S.betze).length, 'Wo warst du diese Saison?'],
  ['Wünsche für deine Lichter', 'geschenk', 'gelb', 'lohn', () => S.lohn.w.length, 'Womit willst du dich belohnen?'],
  ['Geburtstag', 'geschenk', 'orange', 'einst', () => S.geb ? 1 : 0, 'Dann feiert Köln mit'],
  ['Erinnerungen', 'glocke', 'orange', 'erinnern', () => Erinner.stand === 'an' ? 1 : 0, 'Sind auf diesem Handy noch aus']
];
const fueLeer = () => FUE.filter((x) => !x[4]());
const fueKarte = () => { const n = fueLeer().length; return n && !geraet('fuelleraus') ? `<section class="karte dicht">${zeile('auf:fehlt', 'stift', 'orange', 'Was noch fehlt', n === 1 ? 'Eine Ecke ist noch leer' : `${n} Ecken sind noch leer`)}</section>` : ''; };
SICHT.fehlt = () => {
  const l = fueLeer(), d = FUE.filter((x) => x[4]()); return seite('Was noch fehlt', `<section class="karte"><div class="zw"><b>${d.length} von ${FUE.length} gefüllt</b></div><div class="bal"><i style="width:${d.length / FUE.length * 100}%"></i></div><div class="kn"><button class="ja" data-a="auf:rein">Alles auf einmal einfügen</button></div></section>${l.length ? kopf('Noch leer') + `<section class="karte dicht">${l.map((x) => zeile('auf:' + x[3], x[1], x[2], x[0], x[5])).join('')}</section>` : '<section class="karte jetzt"><h2>Alles gefüllt</h2></section>'}${d.length ? kopf('Schon da') + `<section class="karte dicht">${d.map((x) => { const n = x[4](); return zeile('auf:' + x[3], x[1], x[2], x[0], ['Geburtstag', 'Erinnerungen'].includes(x[0]) ? 'Eingerichtet' : n === 1 ? 'Ein Eintrag' : n + ' Einträge'); }).join('')}</section>` : ''}<button class="weg still" data-a="fuelleraus">${geraet('fuelleraus') ? 'Hinweis bei Leben wieder zeigen' : 'Hinweis bei Leben ausblenden'}</button>`, 'Kein Muss. Pack rein, was dir hilft.');
};
AKT.fuelleraus = () => { geraet('fuelleraus', geraet('fuelleraus') ? 0 : 1); zeig(); };

// ---- Alles auf einmal: Text mit Überschriften
const datumLies = (t) => { const m = t.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{2,4})?/), j = !m && t.match(/^\s*((?:19|20)\d\d)\s*$/); if (j) return j[1] + '-07-01'; if (!m) return ''; const y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : '', d = new Date(+(y || new Date().getFullYear()), +m[2] - 1, +m[1]); if (d.getMonth() !== +m[2] - 1) return ''; if (!y && dk(d) < heuteK()) d.setFullYear(d.getFullYear() + 1); return dk(d); };
const rTeile = (z) => z.split(/\s*[,;|]\s*/).filter(Boolean), rGleich = (a, b) => fold(a || '').trim() === fold(b || '').trim();
const rBuch = (x_) => (z) => { const [t, a] = wPaar(z); return { l: S.buecher, x: { ...BUCH(t, a), ...x_ }, da: (y) => rGleich(y.t, t) && (!a || !y.a || rGleich(y.a, a)) }; }, rAlbum = (x_) => (z) => { const [t, a] = wPaar(z); return { l: S.alben, x: { ...ALBUM(t, a), ...x_ }, da: (y) => rGleich(y.t, t) && (!a || !y.a || rGleich(y.a, a)) }; };
const rKonzert = (s) => (z) => { const p = rTeile(z), i = p.findIndex((q, n) => n && datumLies(q)), k = i > 0 ? datumLies(p[i]) : '', o = p.filter((q, n) => n && n !== i && !/^ticket$/i.test(q)).join(', '); return { l: S.konzerte, x: { id: neuId('k') + kurz(z), t: p[0], k, o, s, pr: '', ti: p.some((q) => /^ticket$/i.test(q)), st: 0, n: p.some((q, n) => n && /^(19|20)\d\d$/.test(q)) ? 'Genaues Datum fehlt noch' : '' }, da: (y) => rGleich(y.t, p[0]) && (y.k || '') === k }; };
const rOrt = (s) => (z) => { const [t, v = '', ...n] = rTeile(z); return { l: S.orte, x: ORT(t, { v, s, n: n.join(', ') }), da: (y) => rGleich(y.t, t) }; }, rIdee = (art, fw) => (z) => { const m = art === 'geschenk' && z.match(/^([^:]{2,30}):\s*(.+)$/), e = z.match(wEuro), t = wGross((m ? m[2] : z).replace(wEuro, '').replace(/[,\s]+$/, '').trim()), x = { ...IDEE(art, t), w: m ? wGross(m[1]) : fw || '', pr: e ? zahlAus(e[1]) : '' }; return { l: S.ideen, x, da: (y) => y.art === art && rGleich(y.t, t) && rGleich(y.w, x.w) }; };
const rListe = (id, g) => (z) => { const L = S.listen.find((x) => x.id === id); return L ? { l: L.p, x: { id: neuId('e') + kurz(z), t: z, done: false, n: '', li: '', ...(g ? { g } : {}) }, da: (y) => rGleich(y.t, z) } : null; };
const REIN = [
  [['platten', 'meine platten', 'alben'], 'Platten', rAlbum({ hab: true })], [['will ich horen', 'platten wunschliste', 'alben wunschliste'], 'Will ich hören', rAlbum({ will: true })],
  [['konzerte', 'konzerte mit ticket'], 'Konzerte', rKonzert('geh')], [['konzerte vielleicht', 'vielleicht'], 'Konzerte, vielleicht', rKonzert('maybe')], [['da war ich', 'konzerte gewesen', 'gewesen'], 'Da war ich', rKonzert('geh')],
  [['bucher', 'bucher im regal', 'regal'], 'Bücher', rBuch({ hab: true })], [['gelesen'], 'Gelesen', rBuch({ s: 'gelesen' })], [['lese ich', 'lese gerade'], 'Lese ich gerade', rBuch({ s: 'lese', hab: true })], [['will ich lesen', 'leseliste'], 'Will ich lesen', rBuch({ s: 'will' })],
  [['kochbucher'], 'Kochbücher', (z) => ({ l: S.kochen.buch, x: z, da: (y) => rGleich(y, z) })], [['rezepte'], 'Rezepte', (z) => { const li = linkIn(z), t = z.replace(li, '').replace(/[,\s]+$/, '').trim() || quelle(li); return { l: S.rezepte, x: REZEPT(t, li), da: (y) => li ? y.li === li : rGleich(y.t, t) }; }],
  [['orte', 'restaurants', 'will ich hin'], 'Orte in Köln', rOrt('will')], [['war ich schon', 'orte gewesen'], 'Orte, da warst du', rOrt('war')],
  ...[['', 'Hobbys', 'hobbys', 'hobbies', 'was ich gern mache'], ['tag', 'Tagesfüllend', 'tagesfullend', 'den ganzen tag'], ['std', 'Ein paar Stunden', 'ein paar stunden', 'paar stunden'], ['stunde', 'Eine Stunde', 'eine stunde'], ['min', 'Ein paar Minuten', 'ein paar minuten', 'paar minuten']].map(([c, n, ...w]) => [w, n, (z) => ({ l: S.gern, x: GERN(z, c), da: (y) => rGleich(y.t, z) })]),
  [['serien'], 'Serien', rListe('serien', 'Serie')], [['filme'], 'Filme', rListe('serien', 'Film')], [['dokus'], 'Dokus', rListe('serien', 'Doku')], [['kostume', 'kostumideen'], 'Kostümideen', (z) => { const L = S.listen.find((q) => q.art === 'kostuem'); if (!L) return rListe('kostueme')(z); const x = laNeu(L, z); return { l: L.p, x, da: (y) => rGleich(y.t, x.t) }; }],
  [['geschenke fur', 'geschenkliste'], 'Geschenke für', (z) => ({ l: S.gfuer, x: { id: neuId('g') + kurz(z), t: wGross(z) }, da: (y) => rGleich(y.t, z) })], [['wohnung', 'fur die wohnung'], 'Für die Wohnung', rIdee('kauf', 'Wohnung')], [['geschenke', 'geschenkideen'], 'Geschenkideen', rIdee('geschenk')], [['kaufen', 'will ich kaufen', 'wunsche'], 'Will ich kaufen', rIdee('kauf')], [['ideen'], 'Ideen', rIdee('idee')], [['irgendwann', 'irgendwann mal', 'traume'], 'Irgendwann mal', rIdee('traum')],
  [['vision', 'vision board'], 'Vision Board', (z) => ({ l: S.vision, x: { id: neuId('w') + kurz(z), t: z, col: FARBE[S.vision.length % 6], gr: false }, da: (y) => rGleich(y.t, z) })],
  [['todos', 'todo', 'aufgaben'], 'ToDos', (z) => { const x = lies(z); return { l: S.l.ged, x, da: (y) => rGleich(y.t, x.t) && !y.done }; }],
  [['wettbewerbe', 'laufe', 'rennen'], 'Wettbewerbe', (z) => { const p = rTeile(z), k = p.slice(1).map(datumLies).find(Boolean) || '', km = (p.slice(1).map((q) => q.match(/^(\d+(?:[.,]\d+)?)\s*km$/i)).find(Boolean) || [])[1]; return { l: S.rennen, x: { id: neuId('r') + kurz(z), t: p[0], k, km: km ? zahlAus(km) : '', o: '', z: '', an: false, e: '', n: '' }, da: (y) => rGleich(y.t, p[0]) }; }],
  [['stadion', 'stadionbesuche', 'betze'], 'Stadionbesuche', (z) => { const p = rTeile(z), k = p.slice(1).map(datumLies).find(Boolean); if (!k) return null; const h = !/^bei\s/i.test(p[0]); return { o: S.betze, k, x: { g: p[0].replace(/^(bei|gegen)\s+/i, ''), heim: h, da: true } }; }],
  [['belohnungen', 'lichter'], 'Belohnungen', (z) => { const m = z.match(/^(.+?)[,\s]+(\d{1,4})$/), t = m ? m[1] : z; return { l: S.lohn.w, x: { id: neuId('w') + kurz(z), t, p: m ? Math.max(1, +m[2]) : 100 }, da: (y) => rGleich(y.t, t) }; }]
];
/* liest den Text, legt noch nichts ab: [{ n: Überschrift, e: [{ z, w }] }] */
function reinLies(text) {
  const g = []; let a = null; text.split('\n').forEach((q) => { const roh = q.trim(), z = roh.replace(/^(?:\d{1,3}[.)]|[-*•–])\s+/, '').trim(); if (!z || /^```/.test(z)) return; const u = roh.match(/^#+\s*(.+?):?$/) || roh.match(/^([^:,]{3,40}):$/); if (u) { const f = fold(u[1]).trim(), r = REIN.find((x) => x[0].includes(f)); a = { n: r ? r[1] : u[1].trim(), r, e: [] }; g.push(a); return; } if (!a) { a = { n: 'Ohne Überschrift', r: null, frei: true, e: [] }; g.push(a); } a.e.push(z); }); return g.filter((x) => x.e.length);
}
/* legt alles ab, überspringt Doppelte; liefert, wie viele neu sind und wie man es zurücknimmt */
function reinTu(g) {
  let n = 0, dop = 0; const zur = []; g.forEach((a) => { let L = null; if (!a.r && !a.frei) { L = S.listen.find((x) => rGleich(x.n, a.n)); if (!L) { L = { id: neuId('l') + kurz(a.n), n: a.n, ic: 'liste', col: FARBE[S.listen.length % 6], gr: [], f: 'Erledigt', p: [] }; S.listen.push(L); zur.push(wraus(S.listen, L)); } }
    a.e.forEach((z) => { if (a.frei) { if (gwNur(z)) return; const w = wohin(z).tu(); if (w) zur.push(w); n++; return; } const e = L ? { l: L.p, x: { id: neuId('e') + kurz(z), t: z, done: false, n: '', li: '' }, da: (y) => rGleich(y.t, z) } : a.r[2](z); if (!e) { dop++; return; } if (e.o) { if (e.o[e.k]) { dop++; return; } e.o[e.k] = e.x; zur.push(() => { delete e.o[e.k]; }); n++; return; } const alt = e.l.find(e.da); if (alt) { if (typeof alt === 'object') ['hab', 'will', 's'].forEach((f) => { if (e.x[f] && !alt[f] && 'hab' in alt) { const v = alt[f]; alt[f] = e.x[f]; zur.push(() => { alt[f] = v; }); } }); dop++; return; } e.l.push(e.x); zur.push(wraus(e.l, e.x)); n++; }); });
  return { n, dop, zur: () => zur.reverse().forEach((f) => f()) };
}
const gwNur = (z) => wohin(z).z === 'Gewicht'; // Gewicht nicht aus Listen
const reinVor = () => { const g = reinLies($('rtx') ? $('rtx').value : ''); return g.length ? `<section class="karte dicht">${g.map((a) => `<div class="zl"><span class="zt"><b>${esc(a.n)}</b><span class="s">${esc(a.e.slice(0, 3).join(' · '))}${a.e.length > 3 ? ' …' : ''}${a.r || a.frei ? '' : ' (wird eine eigene Liste)'}</span></span><b>${a.e.length}</b></div>`).join('')}</section><button class="ja" data-a="reintu">Alles übernehmen</button>` : ''; };
SICHT.rein = () => seite('Alles auf einmal', `<label class="fe" for="rtx">Text einfügen<textarea id="rtx" style="min-height:190px" placeholder="# Platten&#10;Daft Punk – Discovery&#10;&#10;# Konzerte&#10;Beispielband, 12.3.2027, Palladium&#10;&#10;# Orte&#10;Café am Eck, Ehrenfeld"></textarea></label><div id="rvor" class="findl"></div><details class="karte"><summary>Diese Überschriften kenne ich</summary><p class="s" style="margin-top:8px">${REIN.map((x) => x[1].replace(', vielleicht', ' vielleicht').replace(', da warst du', ' gewesen')).join(', ')}. Alles andere wird eine eigene Liste.</p></details>`, 'Überschrift mit #, darunter eins pro Zeile. Doppelte überspringe ich.');
document.addEventListener('input', (e) => { if (e.target.id === 'rtx') $('rvor').innerHTML = reinVor(); });
AKT.reintu = () => { const r = reinTu(reinLies($('rtx').value)); todoIds(); merke(); AKT.zurueck(); sag(r.n ? `${mz(r.n, 'Ein Eintrag ist', 'Einträge sind')} drin${r.dop ? `, ${r.dop} übersprungen` : ''}` : 'Da war nichts Neues dabei', r.n ? r.zur : null); };
