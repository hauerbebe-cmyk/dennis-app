/* Kochen: Jahresplan 2027, Gerichte, Gewürze, Kochbücher.
   Alles liegt in S.kochen und wird wie der Rest gespeichert (Schlüssel „kochen“, siehe speicher.js).
   Monate sind nur die Reihenfolge der Küchen, darum hängen Gewürze an der Küche und wandern beim Tauschen mit. */
'use strict';
const KMON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const KPLAN = [['sichuan', 'Sichuan', 'Schneiden, Chiliöl, Würzpasten rösten'], ['korea', 'Korea', 'Fermentieren'], ['japan', 'Japan', 'Brühen und Miso'], ['italien', 'Italien', 'Teig von Hand'], ['levante', 'Levante', 'Rösten, Säure, Tahini'], ['mexiko', 'Mexiko', 'Tortillas und Salsas'], ['thai', 'Thailand und Vietnam', 'Currypaste und Balance'], ['grill', 'Grill', 'Gemüse als Hauptdarsteller'], ['indien', 'Südindien', 'Gewürze in Öl'], ['aethiopien', 'Äthiopien', 'Berbere und Sauerteig'], ['klassik', 'Deutsche und französische Klassiker', 'Fond, Sauce, Anrichten'], ['menue', 'Dein eigenes Menü', 'Alles zusammen']];
/* gew = Gewürze und Kräuter: Gruppe, dann „Name|küche,küche“ (ohne Küche = Grundausstattung) */
const KVORRAT = {
  gew: { 'Ganz': ['Sichuanpfeffer|sichuan', 'Sternanis|sichuan', 'Sesam|korea', 'Fenchelsaat|italien', 'Muskatnuss|italien', 'Kreuzkümmel|levante,mexiko', 'Koriandersaat|thai,indien', 'Weißer Pfeffer|thai', 'Senfsaat|indien', 'Bockshornklee|indien,aethiopien', 'Schwarzer Kardamom|aethiopien', 'Wacholder|klassik', 'Piment|klassik', 'Kümmel|klassik', 'Schwarzer Pfeffer|', 'Grüner Kardamom|', 'Zimtstangen|', 'Nelken|'], 'Gemahlen, Flocken, Mischungen': ['Chiliflocken|sichuan', 'Gochugaru|korea', 'Shichimi Togarashi|japan', 'Sumach|levante', 'Zaatar|levante', 'Ancho|mexiko', 'Chipotle|mexiko', 'Geräuchertes Paprikapulver|grill', 'Kurkuma|indien', 'Berbere|aethiopien'], 'Kräuter': ['Koriander|sichuan,mexiko,aethiopien', 'Schnittknoblauch|korea', 'Shiso|japan', 'Bärlauch|italien', 'Basilikum|italien', 'Minze|levante', 'Petersilie|levante', 'Mexikanischer Oregano|mexiko', 'Thai-Basilikum|thai', 'Zitronengras|thai', 'Rosmarin|grill', 'Thymian|grill', 'Curryblätter|indien', 'Majoran|klassik', 'Lorbeer|klassik'] }
};
const KART = { gew: ['Gewürze und Kräuter', 'Lieber wenig und frisch. Ganz kaufen, kurz rösten, selbst mahlen.'] };
/* Startstand, muss immer gleich herauskommen (Vergleich mit der Datenbank) */
const kochAnfang = () => ({
  m: KPLAN.map(([id, n, t]) => ({ id, n, t, g: [] })), // Gerichte sucht Dennis selbst aus oder trägt sie ein
  v: Object.keys(KVORRAT).reduce((o, a) => { let i = 0; o[a] = []; Object.keys(KVORRAT[a]).forEach((g) => KVORRAT[a][g].forEach((x) => { const [t, k] = x.replace('!', '').split('|'); o[a].push({ id: a + i++, t, g, m: k ? k.split(',') : [], da: x[0] === '!' }); })); return o; }, {}),
  log: [], schnitt: [], buch: ['Flavour, Ottolenghi']
});

const kNun = () => { const d = new Date(); return d.getFullYear() < 2027 ? 0 : d.getFullYear() > 2027 ? 11 : d.getMonth(); }, kM = () => S.kochen.m[kNun()];
const kWann = (v) => { const i = v.m.map((id) => S.kochen.m.findIndex((x) => x.id === id)).filter((x) => x >= 0).sort((a, b) => a - b); return i.length ? KMON[i.find((x) => x >= kNun()) ?? i[0]] : ''; };
const kGew = (m) => S.kochen.v.gew.filter((x) => x.m.includes(m.id));
const KAUF = ['', 'Schnell', 'Mittel', 'Projekt'], kIdeen = (id) => (KIDEEN[id] || []).map((x) => { const [t, s, a] = x.split('|'); return { t, s, a: +a }; });
const kIdeeZeile = (m, x) => { const an = m.g.some((g) => g.i === x.t); return `<div class="zl"><span class="zt"><b>${esc(x.t)}</b><span class="s">${KAUF[x.a]}: ${esc(x.s)}</span></span>${kreis(`kidee:${m.id}/${kIdeen(m.id).findIndex((y) => y.t === x.t)}`, an, x.t + ' aussuchen')}</div>`; };
/* für „Heute“: nächstes Gericht und was heute gekocht wurde */
const kochLos = () => heuteK() >= '2027-01-01', kochNaechstes = () => kochLos() && kM().g.find((g) => !g.done) || null;
const kochHeute = () => { const k = heuteK(), z = new Set(S.kochen.log.filter((e) => e.k === k).map((e) => e.g)); S.kochen.m.forEach((m) => m.g.forEach((g) => { if (g.k === k) z.add(g.id); })); return z.size; };
let kochZeile = () => { const g = kochNaechstes(); if (!g) return kochLos() && !kM().g.length ? zeile('auf:kochen', '', '', 'Kochen: ' + kM().n, 'Such dir was für diesen Monat aus') : ''; return zeile('auf:gericht/' + g.id, '', '', 'Kochen: ' + g.t, g.s || kM().n); };
const kochIm = (im) => new Set([...S.kochen.log.filter((e) => im(e.k)).map((e) => e.g + e.k), ...S.kochen.m.flatMap((m) => m.g).filter((g) => g.k && im(g.k)).map((g) => g.id + g.k)]).size;
const kStand = (m) => m.g.length ? `${m.g.filter((g) => g.done).length} von ${m.g.length} gekocht` : 'Noch nichts ausgesucht';
const kWahl = (m) => `<button class="breit" data-a="auf:kideen/${m.id}">Aus ${KIDEEN[m.id].length} Ideen aussuchen</button>${zeileNeu('gneu', 'gerichtneu/' + m.id, 'Eigenes Gericht eintragen')}`;
const kGericht = (id) => { for (const m of S.kochen.m) { const g = m.g.find((x) => x.id === id); if (g) return { m, g }; } return null; };
const kGerichte = (m) => m.g.map((g) => `<div class="zl"><button class="zt tipp-an ${g.done ? 'durch' : ''}" data-a="auf:gericht/${g.id}"><b>${esc(g.t)}</b>${g.s ? `<span class="s">${esc(g.s)}</span>` : ''}</button>${kreis('gericht:' + g.id, g.done, g.t + ' gekocht')}</div>`).join('') || '<div class="zl s">Noch nichts ausgesucht. Trag was Eigenes ein oder stöber in den Ideen.</div>';
const kVorratZeile = (a, x, wann) => `<div class="zl"><span class="zt"><b>${esc(x.t)}</b>${wann ? `<span class="s">${wann}</span>` : ''}</span>${x.neu ? `<button class="link klein" data-a="kweg:${a}/${x.id}">Weg</button>` : ''}${kreis(`kda:${a}/${x.id}`, x.da, x.t + ' ist da')}</div>`;
const kEintrag = (e) => `<section class="karte klog"><div class="zw"><b>${esc(e.t)}</b><span class="s">${lang(e.k, { day: 'numeric', month: 'short' })}</span></div>${e.foto && fotoUrl(e.id) ? `<img class="foto" src="${fotoUrl(e.id)}" alt="${esc(e.t)}">` : ''}${e.gut ? `<p><span class="s">Gut war</span><br>${esc(e.gut)}</p>` : ''}${e.neu ? `<p><span class="s">Nächstes Mal</span><br>${esc(e.neu)}</p>` : ''}<button class="link klein" data-a="klogweg:${e.id}">${V.sicher === 'k' + e.id ? 'Wirklich löschen?' : 'Löschen'}</button></section>`;

Object.assign(SICHT, {
  kochen() {
    const m = kM(), i = kNun(), offen = m.g.find((g) => !g.done), gew = kGew(m), v = S.kochen.v.gew;
    return seite('Kochen', `<section class="karte jetzt"><div class="k">${heuteK() < '2027-01-04' ? 'Ab 4. Januar' : KMON[i]}</div><h2>${esc(m.n)}</h2><div class="s">${esc(m.t)}</div>${offen ? `<p>Als Nächstes: ${esc(offen.t)}</p><div class="kn"><button class="ja" data-a="auf:gericht/${offen.id}">Zum Gericht</button></div>` : `${m.g.length ? '<p>Alles gekocht. Lust auf noch eins?</p>' : ''}<div class="kn"><button class="ja" data-a="auf:kideen/${m.id}">Gerichte aussuchen</button></div>`}</section>
${S.rezepte.length ? `<button class="karte jetzt gsk" data-a="auf:kochheute"><span class="zt"><b>Was koch ich heute?</b><span class="s">Drei Vorschläge aus deinen Rezepten</span></span>${I('weiter', 22)}</button>` : ''}
${kopf('Deine Gerichte', m.g.length ? `<span class="s">${kStand(m)}</span>` : '')}<section class="karte dicht">${kGerichte(m)}</section>${kWahl(m)}
<button class="karte jetzt gsk" data-a="auf:geschmack"><span class="zt"><b>Geschmacksthesaurus</b><span class="s">Was passt zu Kürbis? ${Object.keys(AROMA).length} Zutaten zum Kombinieren</span></span>${I('weiter', 22)}</button>
${gew.length ? kopf('Diesen Monat probieren') + `<section class="karte dicht">${gew.map((x) => `<div class="zl"><span class="zt ${x.p ? 'durch' : ''}"><b>${esc(x.t)}</b></span>${kreis('kprob:' + x.id, x.p, x.t + ' probiert')}</div>`).join('')}<div class="zl s">${gew.some((x) => x.g !== 'Kräuter') ? 'Gewürze mit etwas Reis testen: roh, trocken geröstet, in Öl erhitzt.' : 'Pur riechen und probieren, dann roh und mitgekocht vergleichen.'}</div></section>` : ''}
${kopf('Alles rund ums Kochen')}<section class="karte dicht">${zeile('auf:rezepte', 'besteck', 'gelb', 'Meine Rezepte', S.rezepte.length ? mz(S.rezepte.length, 'Ein Rezept', 'Rezepte') : 'Speicher dir, was du findest')}${zeile('auf:kjahr', 'kalender', 'blau', 'Jahresplan', 'Zwölf Küchen, eine pro Monat')}${zeile('auf:kvorrat/gew', 'apfel', 'mint', 'Gewürze und Kräuter', `${v.filter((x) => x.da).length} von ${v.length} da`)}${zeile('auf:kbuch', 'buecher', 'blau', 'Kochbücher', `${S.kochen.buch.length} ${S.kochen.buch.length === 1 ? 'Buch' : 'Bücher'}`)}</section>`);
  },
  kjahr() { const n = kNun(); return seite('Jahresplan', S.kochen.m.map((m, i) => `<section class="karte tagz km ${i === n ? 'nun' : ''}"><div><b>${i + 1}</b><span class="s">${KMON[i].slice(0, 3)}</span></div><button class="zt tipp-an" data-a="auf:kmonat/${m.id}"><b>${esc(m.n)}</b><span class="s">${esc(m.t)}</span><span class="s">${kStand(m)}</span></button>${i > n && i < 11 ? `<button class="rund klein" data-a="khoch:${i}" ${i - 1 < n ? 'disabled' : ''} aria-label="${esc(m.n)} einen Monat früher">↑</button>` : ''}</section>`).join(''), 'Mit dem Pfeil tauschst du eine Küche mit dem Monat davor.'); },
  kmonat(id) { const i = S.kochen.m.findIndex((x) => x.id === id), m = S.kochen.m[i]; if (!m) return seite('Monat', ''); const l = kGew(m).map((x) => kVorratZeile('gew', x)).join(''); return seite(m.n, `<section class="karte dicht">${kGerichte(m)}</section>${kWahl(m)}${l ? kopf('Gewürze dazu', '<span class="s">Haken heißt: ist da</span>') + `<section class="karte dicht">${l}</section>` : ''}`, `${KMON[i]}: ${esc(m.t)}`); },
  kideen(id) {
    const m = S.kochen.m.find((x) => x.id === id), l = kIdeen(id), f = V.kauf || 0; if (!m) return seite('Ideen', ''); const zeigt = l.filter((x) => !f || x.a === f), drei = (V.kdrei || []).map((t) => l.find((x) => x.t === t)).filter(Boolean);
    return seite('Ideen: ' + m.n, `${drei.length ? kopf('Wie wär’s damit?', '<button class="link" data-a="kwuerfel:' + id + '">Andere drei</button>') + `<section class="karte dicht">${drei.map((x) => kIdeeZeile(m, x)).join('')}</section>` : `<button class="breit" data-a="kwuerfel:${id}">Schlag mir drei vor</button>`}${zeileNeu('gneu', 'gerichtneu/' + id, 'Eigenes Gericht eintragen')}${kopf('Alle Ideen')}${wahl('kauf', ['Alle', 'Schnell', 'Mittel', 'Projekt'], f)}<section class="karte dicht">${zeigt.map((x) => kIdeeZeile(m, x)).join('')}</section>`, 'Alles vegan. Haken heißt: will ich kochen.');
  },
  gericht(id) {
    const x = kGericht(id); if (!x) return seite('Gericht', ''); const { g } = x, l = S.kochen.log.filter((e) => e.g === id);
    return seite(g.t, `<label class="fe" for="gn">Rezept, Link, Notizen<textarea id="gn" placeholder="Buch und Seite, Link oder Mengen">${esc(g.n)}</textarea></label>${/https?:\/\/\S+/.test(g.n) ? `<a class="breit" target="_blank" rel="noopener" href="${esc(g.n.match(/https?:\/\/\S+/)[0])}">Link öffnen</a>` : ''}
<button class="${g.done ? 'nein' : 'ja'}" data-a="gkocht:${id}">${g.done ? 'Gekocht ✓' : 'Gekocht'}</button>${l.length ? kopf('Bisher') + l.map(kEintrag).join('') : ''}
<details class="karte"><summary>Gericht bearbeiten</summary>${feld('gt1', 'Name', g.t)}${feld('gt2', 'Worum geht’s dabei?', g.s)}<button class="breit" data-a="gerichtok:${id}">Übernehmen</button><button class="weg" data-a="gerichtweg:${id}">Gericht löschen</button></details>`, esc(g.s));
  },
  kvorrat(a) { const v = S.kochen.v[a], k = KART[a]; if (!v) return seite('Vorrat', ''); return seite(k[0], [...new Set(v.map((x) => x.g))].map((g) => kopf(esc(g)) + `<section class="karte dicht">${v.filter((x) => x.g === g).map((x) => kVorratZeile(a, x, x.da ? '' : x.neu ? '' : kWann(x) || 'Grundausstattung')).join('')}</section>`).join('') + zeileNeu('vneu', 'vorratneu/' + a, 'Hinzufügen'), k[1] + ' Haken heißt: ist da.'); },
  kbuch() { return seite('Kochbücher', `<section class="karte dicht">${S.kochen.buch.map((t, i) => `<div class="zl"><span class="zt"><b>${esc(t)}</b></span><button class="link klein" data-a="kbuchweg:${i}">Weg</button></div>`).join('') || '<div class="zl s">Noch leer.</div>'}</section>${zeileNeu('kb', 'kbuchneu', 'Buch hinzufügen')}`, 'Mindestens ein Gericht im Monat aus einem davon.'); }
});

const kListe = (l, i, t) => { const a = l.splice(i, 1)[0]; gespeichert(); sag(t || 'Gelöscht', () => l.splice(i, 0, a)); };
Object.assign(AKT, {
  kauf(i) { V.kauf = +i; zeig(); }, kwuerfel(id) { const m = S.kochen.m.find((x) => x.id === id), alt = V.kdrei || [], frei = kIdeen(id).filter((x) => !m.g.some((g) => g.i === x.t)), l = frei.filter((x) => !alt.includes(x.t)); V.kdrei = (l.length >= 3 ? l : frei).map((x) => [Math.random(), x.t]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]); if (!V.kdrei.length) sag('Du hast schon alle ausgesucht'); zeig(); },
  khoch(i) { i = +i; const m = S.kochen.m; m.splice(i - 1, 0, m.splice(i, 1)[0]); buzz(); gespeichert(); sag(`${m[i - 1].n} ist jetzt im ${KMON[i - 1]}`, () => m.splice(i, 0, m.splice(i - 1, 1)[0])); },
  gkocht(id) { HAK.gericht(id); },
  klogweg(id) { if (!sicher('k' + id)) return; const e = S.kochen.log.find((x) => x.id === +id); if (e.foto && sp) sp.fotoWeg(e.id); S.kochen.log = S.kochen.log.filter((x) => x !== e); gespeichert(); },
  gerichtok(id) { const { g } = kGericht(id), t = wert('gt1'); if (!t) { $('gt1').focus(); return; } g.t = t; g.s = wert('gt2'); V.offen = false; merke(); neu(); sag('Übernommen'); },
  gerichtweg(id) { const { m, g } = kGericht(id), i = m.g.indexOf(g); m.g.splice(i, 1); merke(); AKT.zurueck(); sag('Gericht gelöscht', () => m.g.splice(i, 0, g)); },
  kweg(x) { const [a, id] = x.split('/'), l = S.kochen.v[a]; kListe(l, l.findIndex((y) => y.id === id)); }, kbuchweg(i) { kListe(S.kochen.buch, +i); }
});
Object.assign(HAK, {
  kidee(y) {
    const [id, i] = y.split('/'), x = kIdeen(id)[i], m = S.kochen.m.find((q) => q.id === id), j = m.g.findIndex((g) => g.i === x.t); buzz();
    if (j >= 0) { const g = m.g.splice(j, 1)[0]; gespeichert(); sag(x.t + ' ist wieder raus', () => m.g.splice(j, 0, g)); return; } const g = { id: neuId('g'), i: x.t, t: x.t, s: x.s, n: '', done: false }; m.g.push(g); gespeichert(); sag('Ausgesucht: ' + x.t, () => { m.g = m.g.filter((q) => q !== g); });
  },
  gericht(id) { const { g } = kGericht(id), alt = g.k; g.done = !g.done; if (g.done) g.k = heuteK(); else delete g.k; buzz(); gespeichert(); sag(g.done ? 'Gekocht' : 'Wieder offen', () => { g.done = !g.done; if (alt) g.k = alt; else delete g.k; }); },
  kprob(id) { const x = S.kochen.v.gew.find((y) => y.id === id); if (x.p) delete x.p; else x.p = true; buzz(); gespeichert(); },
  kda(y) { const [a, id] = y.split('/'), x = S.kochen.v[a].find((z) => z.id === id); x.da = !x.da; buzz(); gespeichert(); sag(x.t + (x.da ? ' ist da' : ' fehlt'), () => { x.da = !x.da; }); }
});
Object.assign(FORM, {
  gerichtneu(id) { const t = wert('gneu'); if (!t) return; S.kochen.m.find((m) => m.id === id).g.push({ id: neuId('g'), t, s: '', n: '', done: false }); $('gneu').value = ''; gespeichert(); },
  vorratneu(a) { const t = wert('vneu'); if (!t) return; S.kochen.v[a].push({ id: neuId('v'), t, g: 'Eigenes', m: [], da: true, neu: true }); $('vneu').value = ''; gespeichert(); sag(t + ' ist dabei'); },
  kbuchneu() { const t = wert('kb'); if (!t) return; S.kochen.buch.push(t); $('kb').value = ''; gespeichert(); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'gn') { const x = kGericht(V.weg[V.weg.length - 1].split('/')[1]); if (x) { x.g.n = e.target.value; merke(); } } });

