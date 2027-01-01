/* Spiele: die Spielpläne von sechs Vereinen nach Datum. Die Liste kommt aus dem Köln Konzert Tracker (spiele.json) und liegt auch auf dem Gerät.
   S.betze merkt sich, wo Dennis dabei ist: { 's~Spiel-ID': { g, heim, v, k, da } }, ältere Einträge heißen wie ihr Datum und sind vom FCK. */
'use strict';
FB.spiele = '#8E2A2C';
const VEREIN = { koe: ['1. FC Köln', 'FC', '#B4282D', 'FC'], vik: ['Viktoria Köln', 'VIK', '#3B4048', 'Viktoria'], for: ['Fortuna Köln', 'SCF', '#8A3B52', 'Fortuna'], fck: ['1. FC Kaiserslautern', 'FCK', '#6E1B22', 'FCK'], kec: ['Kölner Haie', 'KEC', '#22496B', 'Haie'], rsk: ['RheinStars Köln', 'RS', '#A8571C', 'RheinStars'] };
const Sl = { l: [], stand: '', aus: [], zeit: 0, an: false, fehler: 0,
  async hol() {
    if (this.an || Date.now() - this.zeit < 30 * 6e4 || Date.now() - this.fehler < 30000) return; this.an = true;
    try {
      if (!this.l.length) { const g = await Geraet.lies('spielplan'); if (g && !this.l.length) { this.lies(g); hinter(); } }
      const r = await fetch(Kz.url + 'spiele.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('spiele.json ' + r.status); const d = await r.json(); this.lies(d); this.zeit = Date.now(); this.fehler = 0; Geraet.setz('spielplan', d).catch(() => {});
    } catch (e) { console.warn('Spiele', e); this.fehler = Date.now(); }
    this.an = false; hinter();
  },
  lies(d) { this.l = (d.spiele || []).filter((x) => x && x.id && /^\d{4}-\d\d-\d\d$/.test(x.k) && Array.isArray(x.v) && x.v.some((v) => VEREIN[v])); this.stand = d.stand || ''; this.aus = d.probleme || []; }
};
const slFilter = () => (geraet('spielf') || []).filter((v) => VEREIN[v]), slHeimF = () => !!geraet('spielh');
const slPasst = (x) => { const f = slFilter(); return (!f.length || x.v.some((v) => f.includes(v))) && (!slHeimF() || !!x.heim); };
const slKurz = (n) => { const v = Object.values(VEREIN).find((q) => q[0] === n); return v ? { FC: '1. FC Köln', FCK: 'Kaiserslautern' }[v[3]] || n : n; }, slName = (x) => `${slKurz(x.h)} – ${slKurz(x.g)}`;
const slSpiel = (id) => Sl.l.find((x) => x.id === id), slDaKey = (x) => S.betze['s~' + x.id] ? 's~' + x.id : x.v.includes('fck') && S.betze[x.k] ? x.k : '', slDa = (x) => { const k = slDaKey(x); return !!k && !!S.betze[k].da; };
const slTagText = (k) => lang(k, { weekday: 'short', day: 'numeric', month: 'short' }), slSpanne = (x) => { const a = x.ab || x.k, b = x.bis || x.k; return a.slice(5, 7) === b.slice(5, 7) ? `${+a.slice(8)}. bis ${lang(b, { day: 'numeric', month: 'short' })}` : `${lang(a, { day: 'numeric', month: 'short' })} bis ${lang(b, { day: 'numeric', month: 'short' })}`; };
const slWann = (x) => x.fest ? [x.k === heuteK() ? 'Heute' : slTagText(x.k), x.z].filter(Boolean).join(', ') : slSpanne(x), slVorbei = (x) => !!x.erg || (x.fest ? x.k : x.bis || x.k) < heuteK();
const slMarke = (v) => `<span class="vm" style="--f:${VEREIN[v][2]}">${VEREIN[v][1]}</span>`, slMarken = (x) => `<span class="vms">${x.v.filter((v) => VEREIN[v]).map(slMarke).join('')}</span>`;
const slZeile = (x) => `<div class="zl sz"><button class="szb" data-a="auf:spiel/${esc(x.id)}">${slMarken(x)}<span class="zt"><b>${esc(slName(x))}</b><span class="s">${esc(slWann(x))}${x.erg ? '' : ', ' + esc(x.heim ? 'Heimspiel' : 'auswärts')}</span>${x.fest || x.erg ? '' : '<span class="offen">Noch nicht terminiert</span>'}${tkVon('spiel|' + x.id) ? '<span class="offen tk">Ticket dabei</span>' : ''}</span>${x.erg ? `<span class="erg">${esc(x.erg.replace(/\s*\(.*/, ''))}</span>` : ''}</button>${kreis('spiel:' + x.id, slDa(x), (slVorbei(x) ? 'War dabei: ' : 'Bin dabei: ') + slName(x))}</div>`;
/* alle Stadion- und Hallenbesuche, auch die alten FCK-Einträge */
const stadion = () => Object.entries(S.betze).filter(([, x]) => x.da).map(([key, x]) => ({ ...x, key, k: x.k || key.slice(0, 10), v: x.v || 'fck' }));
const slHeute = (k) => Sl.l.filter((x) => x.fest && x.k === k && (slPasst(x) || slDa(x)));
Object.assign(SICHT, {
  spiele() {
    Sl.hol(); const f = slFilter(), alt = !!V.slalt, h = heuteK(), l = Sl.l.filter((x) => slPasst(x) && slVorbei(x) === alt), n = V.sln || 40, z = (alt ? l.slice().reverse() : l).slice(0, n), mon = [...new Set(z.map((x) => x.k.slice(0, 7)))], war = stadion().filter((x) => x.k <= h).sort((a, b) => a.k < b.k ? 1 : -1), jahr = (k) => { const [j, m] = k.split('-').map(Number), a = m >= 7 ? j : j - 1; return `${a}/${zwei((a + 1) % 100)}`; }, ns = war.filter((x) => jahr(x.k) === jahr(h)).length;
    return bseite('spiele', 'Spiele', `${spTab('spiele')}<div class="chips eng vf"><button data-a="slf" aria-pressed="${!f.length}">Alle</button>${Object.keys(VEREIN).map((v) => `<button data-a="slf:${v}" aria-pressed="${f.includes(v)}">${VEREIN[v][3]}</button>`).join('')}</div><div class="chips eng vf"><button data-a="slh" aria-pressed="${slHeimF()}">Nur Heimspiele</button><button data-a="slalt" aria-pressed="${alt}">Vergangene</button></div>
${mon.map((m) => kopf(lang(m + '-01', { month: 'long', year: 'numeric' })) + `<section class="karte dicht">${z.filter((x) => x.k.startsWith(m)).map(slZeile).join('')}</section>`).join('') || `<section class="karte s">${Sl.l.length ? 'Hier steht gerade nichts.' : Sl.fehler ? 'Der Spielplan lädt gerade nicht. Versuch’s gleich nochmal.' : 'Hole die Spielpläne …'}</section>`}${l.length > n ? '<button class="breit" data-a="slmehr">Mehr zeigen</button>' : ''}
${war.length ? kopf('Da warst du', `<span class="s">${ns === 1 ? 'Ein Spiel' : ns + ' Spiele'} in der Saison ${jahr(h)}</span>`) + `<section class="karte dicht">${war.slice(0, 30).map((x) => `<div class="zl">${slMarke(VEREIN[x.v] ? x.v : 'fck')}<span class="zt"><b>${x.heim ? 'Gegen ' : 'Bei '}${esc(x.g)}</b><span class="s">${datum(x.k, 1)}</span></span>${kreis('stadion:' + x.key, true, 'War dabei: ' + x.g)}</div>`).join('')}</section>` : ''}
<div class="fuss">${Sl.aus.length ? esc(Sl.aus.join(', ')) + ': Stand kann älter sein. ' : ''}${Sl.stand ? `Stand ${datum(dk(new Date(Sl.stand)))}, ${uhr(Sl.stand)}. ` : ''}Daten von <a href="https://www.openligadb.de/">OpenLigaDB</a> und <a href="https://www.hessenschau.de/sport/ergebnisse-tabellen/index.html">hessenschau.de</a></div>`, 'Der Kreis heißt: bin dabei.');
  },
  spiel(id) {
    const x = slSpiel(id), t = tkVon('spiel|' + id); if (!x) return bseite('spiele', t ? t.t : 'Spiel', t ? tkTeil('spiel|' + id) : '<section class="karte s">Das Spiel finde ich gerade nicht.</section>'); const v = slVorbei(x), n = tage(x.k);
    return bseite('spiele', slName(x), `<section class="karte jetzt">${x.erg ? `<div class="k">Endstand</div><h2>${esc(x.erg)}</h2>` : x.fest ? `<div class="k">${n === 0 ? 'Heute' : n > 0 ? inTagen(n).replace(/^./, (c) => c.toUpperCase()) : 'Vorbei'}</div><h2>${esc(slTagText(x.k))}${x.z ? ', ' + x.z : ''}</h2>` : `<div class="k">Noch nicht terminiert</div><h2>${esc(slSpanne(x))}</h2>`}<div class="s">${esc(x.fest || x.erg ? x.o || (x.heim ? 'Heimspiel' : 'Auswärts') : 'Tag und Uhrzeit legt die Liga noch fest. Sobald sie stehen, sind sie hier.')}</div></section>${tvZuSpiel(x)}
<section class="karte dicht"><div class="zl"><span class="zt"><b>${v ? 'Ich war dabei' : 'Ich bin dabei'}</b></span>${kreis('spiel:' + id, slDa(x), v ? 'Ich war dabei' : 'Ich bin dabei')}</div></section>${tkTeil('spiel|' + id)}${x.o ? `<a class="breit" target="_blank" rel="noopener" href="https://maps.apple.com/?q=${encodeURIComponent(x.o + (x.heim === 'fck' ? ' Kaiserslautern' : ' Köln'))}">Weg zum ${/arena/i.test(x.o) ? 'Spiel' : 'Stadion'}</a>` : ''}`, `${esc(x.l)}, ${x.r}. Spieltag`);
  }
});
SICHT.betze = SICHT.spiele;
HAK.spiel = (id) => { const x = slSpiel(id), key = slDaKey(x) || 's~' + id, alt = S.betze[key]; if (alt) delete S.betze[key]; else S.betze[key] = { g: x.heim ? x.g : x.h, heim: !!x.heim, v: x.heim || x.v[0], k: x.k, da: true }; buzz(); gespeichert(); sag(alt ? 'Wieder raus' : slVorbei(x) ? 'Ist notiert' : 'Viel Spaß beim Spiel', () => { if (alt) S.betze[key] = alt; else delete S.betze[key]; }); };
HAK.stadion = (key) => { const alt = S.betze[key]; if (!alt) return; delete S.betze[key]; gespeichert(); sag('Wieder raus', () => { S.betze[key] = alt; }); };
Object.assign(AKT, {
  slf(v) { const f = slFilter(); geraet('spielf', !v ? [] : f.includes(v) ? f.filter((q) => q !== v) : [...f, v]); V.sln = 40; zeig(); }, slh() { geraet('spielh', !slHeimF()); zeig(); }, slalt() { V.slalt = !V.slalt; V.sln = 40; zeig(); }, slmehr() { V.sln = (V.sln || 40) + 60; zeig(); }
});
const slNaechstes = () => Sl.l.find((x) => slPasst(x) && !slVorbei(x));
const spielKachel = () => { Sl.hol(); const n = slNaechstes(), t = n && Math.max(0, tage(n.k)), d = Sl.l.filter((x) => slPasst(x) && !slVorbei(x)).slice(0, 3); return kachel('spiele', 'spiele', 'Spiele', 'pokal', n ? (n.k === heuteK() ? '<span class="wort">Heute</span>' : t === 1 ? '<span class="wort">Morgen</span>' : t) : '<span class="wort">Spielpläne</span>', n ? `${t > 1 ? 'Tage bis ' : ''}${esc(slName(n))}` : 'Sechs Vereine, nach Datum', d.length ? `<span class="bm">${[...new Set(d.flatMap((x) => x.v))].filter((v) => VEREIN[v]).slice(0, 3).map(slMarke).join(' ')}</span>` : '', 'gr'); };
