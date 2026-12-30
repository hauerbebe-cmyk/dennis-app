/* Konzerte in Köln: zeigt, was der Köln Konzert Tracker findet (eigenes Repo, gleiche Adresse), und übernimmt sie in „Konzerte“ oder „Vielleicht“.
   Die Liste liegt auch auf dem Gerät, damit sie ohne Netz da ist. Gespeichert wird in der Datenbank nur, was du dir merkst. */
'use strict';
const Kz = { l: null, stand: '', aus: [], zeit: 0, an: false, fehler: 0, url: '../koeln-konzert-tracker/', NEU: 7,
  async hol() {
    if (this.an || Date.now() - this.zeit < 30 * 6e4 || Date.now() - this.fehler < 30000) return; this.an = true;
    try {
      if (!this.l) { const g = await Geraet.lies('konzertliste'); if (g && !this.l) { this.lies(g.e, g.st); hinter(); } }
      const h = async (d) => { const r = await fetch(this.url + d, { cache: 'no-cache' }); if (!r.ok) throw new Error(d + ' ' + r.status); return r.json(); }, e = await h('known_events.json'), st = await h('status.json').catch(() => ({}));
      this.lies(e, st); this.zeit = Date.now(); this.fehler = 0; Geraet.setz('konzertliste', { e, st }).catch(() => {});
    } catch (e) { console.warn('Konzerte', e); this.fehler = Date.now(); }
    this.an = false; hinter();
  },
  lies(e, st) {
    const tag = new Map();
    e.forEach((x) => { if (!x.artist || !x.date) return; const zeit = x.date.length > 10 ? new Date(x.date) : null, k = zeit && !isNaN(zeit) ? dk(zeit) : x.date.slice(0, 10), tm = x.source === 'ticketmaster', y = { id: x.id, t: x.artist.trim(), k, u: zeit && !isNaN(zeit) ? uhr(zeit) : '', o: /^(cologne|köln)$/i.test(x.venue || '') ? '' : (x.venue || '').replace(/^GLORIA$/, 'Gloria'), li: /^https:\/\//.test(x.url || '') ? x.url : '', b: /^https:\/\//.test(x.image_url || '') ? x.image_url : '', da: x.moved_up ? '' : x.added_at || '', tm };
      const s = k + '|' + kzName(y.t), z = tag.get(s) || []; tag.set(s, z); const d = z.find((q) => q.tm !== tm); // gleicher Abend, gleicher Name, andere Quelle: ein Konzert
      if (!d) { z.push(y); return; } const [a, b] = d.tm ? [y, d] : [d, y]; Object.assign(d, { ...a, o: a.o || b.o, b: a.b || b.b, li: a.li || b.li, da: a.da && b.da ? (a.da < b.da ? a.da : b.da) : '', tm: false }); });
    this.l = [...tag.values()].flat().sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : a.t.localeCompare(b.t, 'de'));
    const q = Object.entries(st || {}); this.stand = q.map(([, v]) => v.last_ok || '').sort().pop() || ''; this.aus = q.filter(([, v]) => v.failures).map(([n]) => n.replace(/^./, (c) => c.toUpperCase()));
  }
};
const kzName = (t) => t.toLowerCase().split(/\s[-–|]\s|:\s|\s\|/)[0].replace(/[^\p{L}\p{N}]/gu, ''), kzDa = () => (Kz.l || []).filter((x) => x.k >= heuteK()), kzNeu = () => { const ab = new Date(Date.now() - Kz.NEU * 864e5).toISOString(); return kzDa().filter((x) => x.da >= ab).sort((a, b) => a.da > b.da ? -1 : a.da < b.da ? 1 : a.k < b.k ? -1 : 1); };
const kzMein = (x) => S.konzerte.find((y) => y.q === x.id || (y.k === x.k && y.t && kzName(y.t) === kzName(x.t)));
const kzPlatten = () => { const n = (t) => ' ' + t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ', a = [...new Set(S.alben.map((x) => n(x.a)))].filter((x) => x.length > 4 && !/^ (various( artists)?|diverse|soundtrack) $/.test(x)); return a.length ? kzDa().filter((x) => { const t = n(x.t); return a.some((k) => t.includes(k)); }) : []; };
const kzBild = (x, gr) => `<span class="cov ${gr ? 'gr' : 'kzb'}" style="--f:${COL[FARBE[parseInt(kurz(x.t), 36) % 6]]}"><span class="kzi">${I('ticket', gr ? 64 : 24)}</span>${x.b ? `<img src="${esc(x.b)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
const kzZeile = (x) => { const m = kzMein(x); return `<button class="zl" data-a="auf:kk/${esc(x.id)}">${kzBild(x)}<span class="zt"><b>${esc(x.t)}</b><span class="s">${esc([datum(x.k), x.o].filter(Boolean).join(', '))}</span>${m ? `<span class="s kzm">${m.s === 'geh' ? 'Du gehst hin' : 'Vielleicht'}</span>` : ''}</span><span class="pf">${I('weiter', 20)}</span></button>`; };
const kzQuelle = (x) => /eventim\./.test(x.li) ? ' bei Eventim' : /ticketmaster\./.test(x.li) ? ' bei Ticketmaster' : '';
const kzTickets = (x) => /^https:\/\//.test(x.li || '') ? `<a class="breit" target="_blank" rel="noopener" href="${esc(x.li)}">Tickets${kzQuelle(x)}</a>` : '';
/* Ausschnitt auf der Musik-Seite */
const kzMusik = () => { Kz.hol(); const n = kzNeu(), a = kzDa().length; return a ? `${kopf('Neu in Köln', `<button class="link" data-a="kzauf">Alle ${a}</button>`)}<section class="karte dicht">${n.slice(0, 3).map(kzZeile).join('') || '<div class="zl s">Diese Woche ist nichts dazugekommen.</div>'}${n.length > 3 ? `<button class="zl" data-a="kzauf:neu"><span class="zt"><b>${mz(n.length - 3, 'Noch ein neues', 'weitere neue')}</b></span><span class="pf">${I('weiter', 20)}</span></button>` : ''}</section>` : Kz.fehler ? `${kopf('Neu in Köln')}<section class="karte s">Die Konzertliste lädt gerade nicht.</section>` : ''; };

Object.assign(SICHT, {
  konzerte() {
    Kz.hol(); if (!Kz.l) return bseite('musik', 'Konzerte in Köln', `<section class="karte s">${Kz.fehler ? 'Die Liste lädt gerade nicht. Versuch’s gleich nochmal.' : 'Hole die Konzerte …'}</section>`);
    const pl = kzPlatten(), f = V.kf === 'platten' && !pl.length ? 'alle' : V.kf || 'alle', q = (V.kq || '').trim().toLowerCase(), basis = f === 'neu' ? kzNeu() : f === 'platten' ? pl : kzDa(), l = q ? basis.filter((x) => q.split(/\s+/).every((w) => (x.t + ' ' + x.o + ' ' + datum(x.k) + ' ' + lang(x.k, { month: 'long', year: 'numeric' })).toLowerCase().includes(w))) : basis, n = V.kn || 40, z = l.slice(0, n), mon = f === 'neu' ? [''] : [...new Set(z.map((x) => x.k.slice(0, 7)))];
    return bseite('musik', 'Konzerte in Köln', `<input id="kq" class="such" type="search" placeholder="Band, Location oder Monat" aria-label="Konzerte suchen" value="${esc(V.kq || '')}">${chips('kzf', [['alle', 'Alle ' + kzDa().length], ['neu', 'Neu ' + kzNeu().length], ...(pl.length ? [['platten', 'Aus deinen Platten ' + pl.length]] : [])], f)}
${z.length ? mon.map((m) => (m ? kopf(lang(m + '-01', { month: 'long', year: 'numeric' })) : '') + `<section class="karte dicht">${z.filter((x) => x.k.startsWith(m)).map(kzZeile).join('')}</section>`).join('') : `<section class="karte s">${q ? 'Nichts gefunden.' : 'In den letzten sieben Tagen ist nichts dazugekommen.'}</section>`}${l.length > n ? '<button class="breit" data-a="kzmehr">Mehr zeigen</button>' : ''}<div class="fuss">${Kz.aus.length ? esc(Kz.aus.join(' und ')) + ' liefert gerade nicht. ' : ''}${Kz.stand ? `Stand ${datum(dk(new Date(Kz.stand)))}, ${uhr(Kz.stand)}. ` : ''}Von Eventim und Ticketmaster.</div>`);
  },
  kk(id) {
    const x = (Kz.l || []).find((y) => y.id === id); if (!x) { Kz.hol(); return bseite('musik', 'Konzert', `<section class="karte s">${Kz.an ? 'Hole das Konzert …' : 'Das Konzert ist gerade nicht in der Liste.'}</section>`); } const m = kzMein(x);
    return bseite('musik', x.t, `<div class="gc">${kzBild(x, 1)}</div><section class="karte"><b>${lang(x.k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b><div class="s">${esc([x.u ? x.u + ' Uhr' : '', x.o || 'Köln, Location steht beim Ticket'].filter(Boolean).join(', '))}</div></section>${m ? `<section class="karte dicht">${zeile('auf:konzert/' + m.id, 'ticket', m.s === 'geh' ? 'orange' : 'blau', m.s === 'geh' ? 'Du gehst hin' : 'Steht bei Vielleicht', 'Ticket, Preis und Notizen')}</section>` : `<div class="kn kzk"><button class="ja" data-a="kznimm:geh.${esc(id)}">Ich geh hin</button><button class="breit" data-a="kznimm:maybe.${esc(id)}">Vielleicht</button></div>`}${kzTickets(x)}`, tage(x.k) >= 0 ? inTagen(tage(x.k)).replace(/^./, (c) => c.toUpperCase()) : '');
  }
});
Object.assign(AKT, {
  kzauf(f) { V.kf = f || 'alle'; V.kq = ''; V.kn = 40; AKT.auf('konzerte'); }, kzf(f) { V.kf = f; V.kn = 40; zeig(); }, kzmehr() { V.kn = (V.kn || 40) + 60; zeig(); },
  kznimm(z) { const i = z.indexOf('.'), s = z.slice(0, i), x = Kz.l.find((y) => y.id === z.slice(i + 1)); if (!x || kzMein(x)) return; const n = { id: neuId('k'), t: x.t, k: x.k, o: x.o, s, pr: '', ti: false, st: 0, n: '', li: x.li, q: x.id }; buzz(); schonDa('konzerte', n); sag(s === 'geh' ? 'Steht bei deinen Konzerten' : 'Steht bei Vielleicht', () => { S.konzerte = S.konzerte.filter((y) => y !== n); }); }
});
{ // Zurück aus einem Konzert landet wieder an derselben Stelle der Liste
  const a = AKT.auf, z = AKT.zurueck; let y = 0;
  AKT.auf = (x) => { if (V.weg[V.weg.length - 1] === 'konzerte') y = scrollY; a(x); };
  AKT.zurueck = () => { const v = V.weg[V.weg.length - 1] || ''; z(); if (v.startsWith('kk/') && V.weg[V.weg.length - 1] === 'konzerte') scrollTo(0, y); };
}
document.addEventListener('input', (e) => { if (e.target.id === 'kq') { V.kq = e.target.value; V.kn = 40; zeig(); } });
