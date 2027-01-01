/* Sport im TV: was live läuft, im Free-TV, bei WOW, DAZN, MagentaSport und Prime Video. Die Liste macht tv.py im Köln Konzert Tracker (tv.json), dreimal am Tag.
   Filter je Gerät: tvanb (Anbieter), tvart (Sportarten), tvklein (kleine Ligen zeigen). Ein Sporttag geht bis 5 Uhr früh. */
'use strict';
const TVA = { frei: ['Free-TV', '#3F6E5A'], wow: ['WOW', '#6A4A86'], dazn: ['DAZN', '#2C3440'], magenta: ['Magenta', '#B01562'], prime: ['Prime', '#1F6F9E'] };
const TVS = { fussball: 'Fußball', eishockey: 'Eishockey', basketball: 'Basketball', handball: 'Handball', football: 'Football', tennis: 'Tennis', darts: 'Darts', wintersport: 'Wintersport', radsport: 'Radsport', motorsport: 'Motorsport', golf: 'Golf', snooker: 'Snooker', volleyball: 'Volleyball', hockey: 'Hockey', baseball: 'Baseball', rugby: 'Rugby', kampfsport: 'Kampfsport', leichtathletik: 'Leichtathletik', pferdesport: 'Pferdesport', sonst: 'Sonstiges' };
const Tv = { l: [], stand: '', aus: [], zeit: 0, an: false, fehler: 0,
  async hol() {
    if (this.an || Date.now() - this.zeit < 30 * 6e4 || Date.now() - this.fehler < 30000) return; this.an = true;
    try {
      if (!this.l.length) { const g = await Geraet.lies('sporttv'); if (g && !this.l.length) { this.lies(g); hinter(); } }
      const r = await fetch(Kz.url + 'tv.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('tv.json ' + r.status); const d = await r.json(); this.lies(d); this.zeit = Date.now(); this.fehler = 0; Geraet.setz('sporttv', d).catch(() => {});
    } catch (e) { console.warn('Sport im TV', e); this.fehler = Date.now(); }
    this.an = false; hinter();
  },
  lies(d) { this.l = (d.sport || []).filter((x) => x && x.id && x.ts && Array.isArray(x.c)).map((x) => ({ ...x, c: x.c.filter((c) => TVA[c[1]]) })).filter((x) => x.c.length).map((x) => { const m = x.t.match(/^(.+), (\d+\. Spieltag|Week \d+[^,]*)$/); return m ? { ...x, t: m[1], sp: m[2] } : x; }).map((x) => ({ ...x, tag: dk(new Date((x.ts - 5 * 3600) * 1000)) })); this.stand = d.stand || ''; this.aus = d.probleme || []; }
};
const tvAnb = () => (geraet('tvanb') || []).filter((a) => TVA[a]), tvArt = () => (geraet('tvart') || []).filter((a) => TVS[a]), tvHeute = () => dk(new Date(Date.now() - 5 * 36e5));
/* ohne Endzeit rechnen wir mit zweieinhalb Stunden */
const tvEnde = (x) => { if (!x.e) return x.ts + 9000; const m = (zlMin(x.e) - zlMin(x.z) + 1440) % 1440; return x.ts + m * 60; }, tvVorbei = (x) => tvEnde(x) < Date.now() / 1000, tvLaeuft = (x) => x.ts <= Date.now() / 1000 && !tvVorbei(x);
const tvAnbieter = (x) => [...new Set(x.c.map((c) => c[1]))], tvGrund = (x) => { const a = tvAnb(); return (!a.length || tvAnbieter(x).some((q) => a.includes(q))) && (!x.n || !!geraet('tvklein')); }, tvPasst = (x) => { const s = tvArt(); return tvGrund(x) && (!s.length || s.includes(x.s)); };
/* deine Vereine, auch wenn der Sender sie etwas anders schreibt; zweite Mannschaften, Jugend und Frauen zählen nicht */
const TVV = [['fck', /kaiserslautern/i], ['koe', /\b1\. ?fc k(ö|oe)ln\b/i], ['vik', /viktoria k(ö|oe)ln/i], ['for', /fortuna k(ö|oe)ln/i], ['kec', /k(ö|oe)lner haie/i], ['rsk', /rheinstars/i]], tvVerein = (x) => { if (/\bU\d\d\b|\bII\b|frauen/i.test(x.t + ' ' + x.w)) return ''; const v = TVV.find((q) => q[1].test(x.t)); return v ? v[0] : ''; };
const tvMarken = (x) => `<span class="tvm">${[...new Map(x.c.map(([n, a]) => [a === 'wow' ? 'WOW' : a === 'prime' ? 'Prime' : a === 'magenta' && !/digital/i.test(n) ? 'Magenta' : n, a]))].slice(0, 4).map(([n, a]) => `<i style="--f:${TVA[a][1]}">${esc(n)}</i>`).join('')}</span>`;
/* Sky zeigt dasselbe oft auf drei Kanälen, zwei reichen in der Liste */
const tvSender = (x, n) => { const l = x.c.map((c) => c[0]); return l.length > n ? `${l.slice(0, n).join(', ')} und ${l.length - n} mehr` : l.join(', '); };
const tvZeile = (x) => { const v = tvVerein(x); return `<button class="zl tvz ${tvVorbei(x) ? 'vorbei' : ''}" data-a="auf:sendung/${esc(x.id)}"><span class="tvu"><b>${esc(x.z)}</b>${tvLaeuft(x) ? '<i>läuft</i>' : ''}</span><span class="zt"><b>${v ? slMarke(v) + ' ' : ''}${esc(x.t)}</b><span class="s">${esc([x.w && x.w !== x.t ? x.w : TVS[x.s], x.sp].filter(Boolean).join(', '))}</span>${tvMarken(x)}</span></button>`; };
const tvChips = (akt, l, w) => `<div class="gsf"><div class="chips eng">${l.map(([k, n]) => `<button data-a="${akt}:${k}" aria-pressed="${k === w}">${n}</button>`).join('')}</div></div>`;
const spTab = (a) => `<div class="wahl">${[['spiele', 'Spielpläne'], ['sporttv', 'Im TV'], ['tipps', 'Tipps']].map(([k, n]) => `<button data-a="sptab:${k}" aria-pressed="${k === a}">${n}</button>`).join('')}</div>`;
SICHT.sporttv = () => {
  Tv.hol(); const h = tvHeute(), tage_ = [...new Set(Tv.l.map((x) => x.tag))].filter((k) => k >= h).sort().slice(0, 8), k = tage_.includes(V.tvk) ? V.tvk : tage_[0], a = tvAnb(), s = tvArt(), alleTag = Tv.l.filter((x) => x.tag === k), grund = alleTag.filter(tvGrund), arten = Object.keys(TVS).map((q) => [q, grund.filter((x) => x.s === q).length]).filter(([q, n]) => n || s.includes(q)).sort((x, y) => y[1] - x[1]);
  const l = alleTag.filter(tvPasst), da = l.filter((x) => !tvVorbei(x)), weg_ = l.length - da.length, zeig_ = V.tvalt ? l : da, mein = Tv.l.filter((x) => tvVerein(x) && !tvVorbei(x)).slice(0, 4), klein = alleTag.filter((x) => x.n && (!a.length || tvAnbieter(x).some((q) => a.includes(q))) && (!s.length || s.includes(x.s))).length, block = [['Vormittag', 5, 12], ['Nachmittag', 12, 18], ['Abend', 18, 24], ['Nachts', 0, 5]];
  const hz = (x) => +x.z.slice(0, 2), knopf = (q, n, an, akt) => `<button data-a="${akt}:${q}" aria-pressed="${an}">${n}</button>`;
  return bseite('spiele', 'Spiele', `${spTab('sporttv')}${tage_.length ? `${tvChips('tvtag', tage_.map((q) => [q, q === h ? 'Heute' : tage(q) === 1 ? 'Morgen' : lang(q, { weekday: 'short', day: 'numeric', month: 'numeric' }).replace('.,', '')]), k)}<div class="chips eng vf tva">${Object.entries(TVA).map(([q, [n]]) => knopf(q, n, a.includes(q), 'tvanb')).join('')}</div><div class="gsf"><div class="chips eng">${arten.map(([q, n]) => knopf(q, `${TVS[q]} ${n}`, s.includes(q), 'tvart')).join('')}</div></div>
${k === h && mein.length ? kopf('Deine Vereine') + `<section class="karte dicht">${mein.map((x) => tvZeile(x).replace('<span class="tvu"><b>' + x.z, `<span class="tvu"><b>${x.tag === h ? '' : `<em>${wpKurz(x.tag)}</em>`}${x.z}`)).join('')}</section>` : ''}
${block.map(([n, v, b]) => { const q = zeig_.filter((x) => hz(x) >= v && hz(x) < b); return q.length ? kopf(n) + `<section class="karte dicht">${q.map(tvZeile).join('')}</section>` : ''; }).join('') || `<section class="karte s">${l.length ? 'Für heute ist alles gelaufen.' : 'Mit diesen Filtern läuft da nichts.'}</section>`}
${weg_ && !V.tvalt ? `<button class="breit" data-a="tvalt">${mz(weg_, 'Eine gelaufene', 'gelaufene')} zeigen</button>` : ''}${klein ? `<section class="karte dicht"><div class="zl"><span class="zt"><b>Kleine Ligen zeigen</b><span class="s">${mz(klein, 'Eine Übertragung', 'Übertragungen')} an dem Tag, zum Beispiel College-Basketball</span></span>${kreis('tvklein', !!geraet('tvklein'), 'Kleine Ligen zeigen')}</div></section>` : ''}` : `<section class="karte s">${Tv.fehler ? 'Das Programm lädt gerade nicht. Versuch’s gleich nochmal.' : 'Hole das Programm …'}</section>`}
<div class="fuss">${Tv.aus.length ? esc(Tv.aus.join(', ')) + ': Stand kann älter sein. ' : ''}${Tv.stand ? `Stand ${datum(dk(new Date(Tv.stand)))}, ${uhr(Tv.stand)}. ` : ''}Nur live, ohne Gewähr. Bei DAZN ohne Extra-Pässe wie NHL.TV. Daten von MagentaTV, Amazon, ran, <a href="https://www.magentasport.de/programm">MagentaSport</a> und <a href="https://tvheute.at/dazn-programm/heute-im-tv">tvheute.at</a></div>`);
};
SICHT.sendung = (id) => {
  const x = Tv.l.find((q) => q.id === id); if (!x) { Tv.hol(); return bseite('spiele', 'Sport im TV', '<section class="karte s">Die Übertragung finde ich gerade nicht mehr.</section>'); } const t = alle().find((q) => q.x.tv === id && !q.x.done), v = tvVerein(x), sp = v && Sl.l.find((q) => q.k === x.k && q.v.includes(v));
  return bseite('spiele', x.t, `<section class="karte jetzt"><div class="k">${esc(wGross(tDatum(x.k)))}</div><h2>${x.z} Uhr</h2><div class="s">${tvLaeuft(x) ? 'Läuft gerade' + (x.e ? ', bis etwa ' + x.e : '') : tvVorbei(x) ? 'Ist vorbei' : x.e ? 'Bis etwa ' + x.e : 'Sendebeginn, Anpfiff meist etwas später'}</div></section>${kopf('Hier läuft es')}<section class="karte dicht">${x.c.map(([n, a]) => `<div class="zl"><span class="zt"><b>${esc(n)}</b></span><span class="tvm"><i style="--f:${TVA[a][1]}">${TVA[a][0]}</i></span></div>`).join('')}</section>
${tvVorbei(x) ? '' : t ? `<button class="breit" data-a="auf:todo/${esc(t.L.id + '~' + t.x.id)}">Erinnerung steht, 10 Minuten vorher</button>` : x.ts * 1000 > Date.now() ? `<button class="ja voll" data-a="tverin:${esc(id)}">Erinner mich 10 Minuten vorher</button>` : ''}${sp ? `<button class="breit" data-a="auf:spiel/${esc(sp.id)}">Zum Spiel</button>` : ''}`, esc([TVS[x.s], x.w, x.sp].filter((q, i, l) => q && l.indexOf(q) === i).join(', ')));
};
/* auf der Seite eines Spiels: wo es läuft */
const tvZuSpiel = (s) => { if (!s.fest || s.erg) return ''; Tv.hol(); const l = Tv.l.filter((x) => x.k === s.k && s.v.includes(tvVerein(x))); return l.length ? kopf('Im TV') + `<section class="karte dicht">${l.map(tvZeile).join('')}</section>` : ''; };
const tvUm = (k, v) => { const l = geraet(k) || []; geraet(k, l.includes(v) ? l.filter((q) => q !== v) : [...l, v]); zeig(); };
Object.assign(AKT, {
  sptab(a) { V.weg.pop(); AKT.auf(a); }, tvtag(k) { V.tvk = k; V.tvalt = false; zeig(); }, tvanb(a) { tvUm('tvanb', a); }, tvart(a) { tvUm('tvart', a); }, tvalt() { V.tvalt = true; zeig(); },
  tverin(id) { const x = Tv.l.find((q) => q.id === id), e = { id: neuId('t'), t: 'Schauen: ' + x.t, done: false, d: x.k, z: x.z, er: 10, tv: id, n: 'Läuft auf ' + tvSender(x, 3), ...(x.e ? { mi: Math.round((tvEnde(x) - x.ts) / 60) } : {}) }; S.l.ged.unshift(e); buzz(); gespeichert(); sag(`Ich klingel um ${zlZeit((zlMin(x.z) + 1430) % 1440)} Uhr`, wraus(S.l.ged, e)); }
});
HAK.tvklein = () => { geraet('tvklein', !geraet('tvklein')); zeig(); };
FB.tv = '#3D4F66';
const tvKachel = () => { Tv.hol(); const l = Tv.l.filter((x) => x.tag === tvHeute() && tvPasst(x) && !tvVorbei(x)), n = l.filter(tvLaeuft).length; return kachel('sporttv', 'tv', 'Sport im TV', 'film', l.length || '<span class="wort">Programm</span>', l.length ? (n ? `heute noch, ${n} ${n === 1 ? 'läuft' : 'laufen'} gerade` : 'heute noch live') : 'Was läuft wo?'); };
