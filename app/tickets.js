/* Tickets: Bilder und PDFs zu jedem Event. Ein Eintrag gehört zu einem Konzert, einem Spiel, einem Kalendertermin oder steht für sich.
   S.tickets: { id, ref: 'konzerte|ID' | 'spiel|ID' | 'termin|Datum~Kürzel' | '', t, k, z, o, n, d: [Foto-IDs] }. Die Bilder liegen im privaten Speicher und auf dem Gerät. */
'use strict';
FB.tickets = '#4B4E8C';
const tkVon = (ref) => S.tickets.find((x) => x.ref === ref && x.d.length), terminKey = (e) => (e.all_day ? e.starts_at.slice(0, 10) : dk(new Date(e.starts_at))) + '~' + kurz(e.title), terminVon = (key) => E.events.find((e) => terminKey(e) === key);
/* Name, Tag, Uhrzeit und Ort immer frisch vom Event, falls es sich ändert */
function tkInfo(x) {
  const [a, id] = [x.ref.slice(0, x.ref.indexOf('|')), x.ref.slice(x.ref.indexOf('|') + 1)], b = { t: x.t, k: x.k, z: x.z, o: x.o };
  if (a === 'konzerte') { const c = ob('konzerte', id); if (c) return { ...b, t: c.t, k: c.k, o: c.o || b.o }; } if (a === 'spiel') { const s = slSpiel(id); if (s) return { t: slName(s), k: s.k, z: s.fest ? s.z : '', o: s.o || b.o }; } if (a === 'termin') { const e = terminVon(id); if (e) return { ...b, t: e.title, k: id.slice(0, 10), z: e.all_day ? '' : uhr(e.starts_at) }; } return b;
}
const tkZiel = (x) => x.ref ? x.ref.replace('konzerte|', 'konzert/').replace('|', '/') : 'ticket/' + x.id, tkListe = () => S.tickets.filter((x) => x.d.length || (!x.ref && x.t)).map((x) => ({ x, i: tkInfo(x) })), tkText = (i) => [i.k ? (i.k === heuteK() ? 'Heute' : datum(i.k)) : '', i.z, i.o].filter(Boolean).join(', ');
const tkHeute = (k) => tkListe().filter(({ x, i }) => x.d.length && i.k === k);
const tkLade = (ref, t) => `<label class="${t === 'Ticket dazu' || ref === 'neu' ? 'ja' : 'breit'} fl">${V.tkl === ref ? 'Einen Moment …' : t}<input type="file" id="tkf" data-ref="${esc(ref)}" accept="image/*,application/pdf,.pkpass" multiple></label>`;
const tkBilder = (x) => `<div class="tkr">${x.d.map((id, i) => { const u = fotoUrl(id); return `<button data-a="tkzeig:${x.id}~${i}" aria-label="Ticket ${i + 1} groß zeigen">${u ? `<img src="${u}" alt="">` : I('ticket', 40)}</button>`; }).join('')}</div>`;
/* Ausschnitt auf der Seite eines Events */
const tkTeil = (ref) => { const x = S.tickets.find((q) => q.ref === ref); return !x || !x.d.length ? `<section class="karte">${tkLade(ref, 'Ticket dazu')}<div class="s" style="margin-top:10px">Screenshot, Foto oder PDF. Klappt am Einlass auch ohne Netz.</div></section>` : `<section class="karte"><b>${mz(x.d.length, 'Dein Ticket', 'Tickets')}</b>${tkBilder(x)}<button class="ja" data-a="tkzeig:${x.id}~0">Am Einlass zeigen</button>${tkLade(ref, 'Noch eins dazu')}</section>${notiz('tickets.' + x.id, 'n', 'Platz und Infos', 'Block, Reihe, Einlass, wer mitkommt')}<button class="weg" data-a="tkalle:${x.id}">${V.sicher === 'tk' + x.id ? 'Wirklich löschen?' : x.d.length === 1 ? 'Ticket löschen' : 'Tickets löschen'}</button>`; };
Object.assign(SICHT, {
  tickets() {
    const l = tkListe(), h = heuteK(), z = ({ x, i }) => zeile('auf:' + tkZiel(x), 'ticket', 'blau', i.t || 'Ohne Namen', [tkText(i), x.d.length > 1 ? x.d.length + ' Tickets' : ''].filter(Boolean).join(', ')), k = l.filter(({ i }) => !i.k || i.k >= h).sort((a, b) => (a.i.k || '9') < (b.i.k || '9') ? -1 : 1), v = l.filter(({ i }) => i.k && i.k < h).sort((a, b) => a.i.k < b.i.k ? 1 : -1);
    return bseite('tickets', 'Tickets', `<section class="karte">${tkLade('neu', 'Ticket hochladen')}<div class="s" style="margin:10px 0 14px">Geht für alles, auch wenn es in keinem Kalender steht. Name und Datum trägst du danach ein.</div><button class="breit" data-a="auf:ticketneu">Zu Konzert, Spiel oder Termin</button></section>${k.length ? kopf('Kommt noch') + `<section class="karte dicht">${k.map(z).join('')}</section>` : '<section class="karte s">Noch keine Tickets. Leg sie hier ab, dann hast du am Einlass alles an einem Ort, auch ohne Netz.</section>'}${v.length ? kopf('Erinnerungen') + `<section class="karte dicht">${v.map(z).join('')}</section>` : ''}<details class="karte"><summary>Welche Tickets gehen?</summary><div class="s" style="margin-top:8px">Alles mit festem Code: PDFs, Fotos und Screenshots. Wallet-Tickets machst du am besten als Screenshot. Wechselt der Code ständig, wie bei manchen Handytickets, brauchst du am Einlass weiter die App vom Anbieter.</div></details>`);
  },
  ticketneu() {
    const h = heuteK(), hat = (r) => !!tkVon(r), ko = S.konzerte.filter((x) => x.s === 'geh' && x.k >= h && !hat('konzerte|' + x.id)).sort((a, b) => a.k < b.k ? -1 : 1), s = Sl.l.filter((x) => !slVorbei(x) && slDa(x) && !hat('spiel|' + x.id)), da = new Set(), e = E.events.filter((q) => { const key = terminKey(q); return key.slice(0, 10) >= h && !da.has(key) && da.add(key) && !hat('termin|' + key); }).slice(0, 25), li = (t, l) => l.length ? kopf(t) + `<section class="karte dicht">${l.join('')}</section>` : '';
    return bseite('tickets', 'Wofür?', `${li('Konzerte', ko.map((x) => zeile('auf:konzert/' + x.id, '', '', x.t, [datum(x.k), x.o].filter(Boolean).join(', '))))}${li('Spiele, bei denen du dabei bist', s.map((x) => zeile('auf:spiel/' + x.id, '', '', slName(x), slWann(x))))}<section class="karte dicht">${zeile('auf:spiele', 'pokal', 'rot', 'Ein anderes Spiel', 'Aus dem Spielplan')}${zeile('tkfrei', 'ticket', 'blau', 'Was ganz anderes', 'Name und Datum trägst du selbst ein')}</section>${li('Aus deinem Kalender', e.map((q) => zeile('auf:termin/' + terminKey(q), '', '', q.title, datum(terminKey(q).slice(0, 10)))))}`);
  },
  ticket(id) { const x = ob('tickets', id), p = 'tickets.' + id; if (!x) return bseite('tickets', 'Ticket', '<section class="karte s">Das gibt es nicht mehr.</section>'); return bseite('tickets', x.t || 'Neues Ticket', `<section class="karte form">${an(p, 't', 'Wofür')}${an(p, 'k', 'Wann', 'd')}${an(p, 'z', 'Uhrzeit', '', 'placeholder="Zum Beispiel 20:00"')}${an(p, 'o', 'Wo')}${x.k ? '' : '<div class="s">Mit Datum liegt es an dem Tag oben auf Heute bereit.</div>'}</section>${x.d.length ? `<section class="karte"><b>${mz(x.d.length, 'Dein Ticket', 'Tickets')}</b>${tkBilder(x)}<button class="ja" data-a="tkzeig:${id}~0">Am Einlass zeigen</button>${tkLade('#' + id, 'Noch eins dazu')}</section>` : `<section class="karte">${tkLade('#' + id, 'Ticket dazu')}</section>`}${notiz(p, 'n', 'Platz und Infos', 'Block, Reihe, Einlass, wer mitkommt')}${wegKnopf('ticketweg', id, 'Löschen')}`, esc(tkText(tkInfo(x)))); },
  termin(key) { const e = terminVon(key), x = S.tickets.find((q) => q.ref === 'termin|' + key), t = e ? e.title : x ? x.t : 'Termin'; return bseite('tickets', t, tkTeil('termin|' + key), `${datum(key.slice(0, 10), 1)}${e && !e.all_day ? ', ' + uhr(e.starts_at) : ''}`); }
});

// ---- Ablegen
const tkBild = (f) => new Promise((gut, nein) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const m = Math.min(1, 2200 / Math.max(i.width, i.height)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(i.width * m); c.height = Math.round(i.height * m); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); gut(c.toDataURL('image/jpeg', .9)); }; i.onerror = () => { URL.revokeObjectURL(u); nein(new Error('kein Bild')); }; i.src = u; });
/* PDF-Seiten werden zu Bildern. Der PDF-Leser ist groß und wird erst hier geladen. */
const pdfLeser = () => window.pdfjsLib ? Promise.resolve(window.pdfjsLib) : new Promise((gut, nein) => { const s = document.createElement('script'); s.src = 'app/pdf.js?v=3.11'; s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'app/pdf.worker.js?v=3.11'; gut(window.pdfjsLib); }; s.onerror = () => { s.remove(); nein(new Error('PDF-Leser')); }; document.head.append(s); });
async function tkPdf(f) {
  const L = await pdfLeser(), p = await L.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise, l = [];
  for (let i = 1; i <= Math.min(p.numPages, 12); i++) { const s = await p.getPage(i), r = s.getViewport({ scale: 1 }), v = s.getViewport({ scale: Math.min(4, 2000 / Math.max(r.width, r.height)) }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); await s.render({ canvasContext: c.getContext('2d', { alpha: false }), viewport: v, background: '#fff' }).promise; l.push(c.toDataURL('image/jpeg', .9)); c.width = c.height = 0; }
  p.destroy(); return l;
}
async function tkRein(ref, dateien) {
  if (V.tkl) return; V.tkl = ref; zeig(); const l = []; let schlecht = '';
  for (const f of dateien) { try { if (/\.pkpass$/i.test(f.name) || /pkpass/.test(f.type)) schlecht = 'Wallet-Tickets kann ich nicht lesen. Mach davon einen Screenshot'; else if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) l.push(...await tkPdf(f)); else l.push(await tkBild(f)); } catch (e) { console.warn('Ticket', e); schlecht = 'Das konnte ich nicht lesen. Versuch’s mit einem Screenshot'; } }
  V.tkl = ''; if (!l.length) { zeig(); sag(schlecht || 'Da war nichts drin'); return; }
  let x = ref === 'neu' ? null : ref[0] === '#' ? ob('tickets', ref.slice(1)) : S.tickets.find((q) => q.ref === ref); if (!x) { if (ref[0] === '#') { zeig(); return; } x = { id: neuId('t'), ref: ref === 'neu' ? '' : ref, t: '', k: '', z: '', o: '', n: '', d: [] }; S.tickets.push(x); }
  const ids = l.map((u, i) => { const id = Date.now() * 100 + i; fotos[id] = u; return id; }); if (sp) for (let i = 0; i < l.length; i++) await sp.fotoNeu(ids[i], l[i]); x.d.push(...ids); Object.assign(x, tkInfo(x)); const c = ref.startsWith('konzerte|') && ob('konzerte', ref.slice(9)); if (c) c.ti = true;
  if (ref.startsWith('spiel|')) { const s = slSpiel(ref.slice(6)); if (s && !slDa(s)) S.betze['s~' + s.id] = { g: s.heim ? s.g : s.h, heim: !!s.heim, v: s.heim || s.v[0], k: s.k, da: true }; }
  buzz(); gespeichert(); if (ref === 'neu') AKT.auf('ticket/' + x.id); sag(schlecht || (ref === 'neu' ? 'Ist drin. Wofür ist es?' : l.length === 1 ? 'Ticket ist drin' : l.length + ' Tickets sind drin'));
}
document.addEventListener('change', (e) => { const t = e.target; if (t.id === 'tkf' && t.files.length) tkRein(t.dataset.ref, [...t.files]); });
/* Bilder für die nächsten Wochen schon aufs Gerät holen, damit sie ohne Netz da sind */
const tkVorrat = () => { const h = heuteK(), b = dk(plus(new Date(), 30)); tkListe().forEach(({ x, i }) => { if (i.k >= h && i.k <= b) x.d.forEach(fotoUrl); }); };

// ---- Großansicht
const Tk = { wach: null,
  auf(id, i) {
    const x = ob('tickets', id); if (!x) return; this.zu(); const d = document.createElement('div'); d.id = 'tkv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Ticket'); const n = tkInfo(x);
    d.innerHTML = `<div class="tkk"><span><b>${esc(n.t || 'Ticket')}</b><span class="s">${esc([tkText(n), x.n.split('\n')[0]].filter(Boolean).join(', '))}</span></span><button class="rund" data-tkzu aria-label="Schließen">×</button></div><div class="tks">${x.d.map((f) => { const u = fotoUrl(f); return `<div>${u ? `<img src="${u}" alt="Ticket">` : '<p>Das Bild lädt noch. Mach gleich nochmal auf.</p>'}</div>`; }).join('')}</div>${x.d.length > 1 ? `<div class="tkp">${+i + 1} von ${x.d.length}</div>` : ''}`;
    document.body.append(d); document.documentElement.classList.add('tkan'); const s = d.querySelector('.tks'), p = d.querySelector('.tkp'); s.scrollLeft = +i * s.clientWidth; if (p) s.addEventListener('scroll', () => { p.textContent = `${Math.round(s.scrollLeft / s.clientWidth) + 1} von ${x.d.length}`; }, { passive: true }); const z = d.querySelector('[data-tkzu]'); z.onclick = () => this.zu(); z.focus();
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { if ($('tkv')) this.wach = w; else w.release(); }).catch(() => {});
  },
  zu() { const d = $('tkv'); if (d) d.remove(); document.documentElement.classList.remove('tkan'); if (this.wach) this.wach.release().catch(() => {}); this.wach = null; }
};
addEventListener('keydown', (e) => { if (e.key === 'Escape') Tk.zu(); });
Object.assign(AKT, {
  tkzeig(z) { const [id, i] = z.split('~'); Tk.auf(id, i || 0); },
  tkfrei() { S.tickets = S.tickets.filter((x) => x.d.length || x.t || x.ref); const x = { id: neuId('t'), ref: '', t: '', k: '', z: '', o: '', n: '', d: [] }; S.tickets.push(x); merke(); V.weg.pop(); AKT.auf('ticket/' + x.id); },
  tkalle(id) { if (!sicher('tk' + id)) return; const x = ob('tickets', id); x.d.forEach((f) => { if (sp) sp.fotoWeg(f); delete fotos[f]; }); S.tickets.splice(S.tickets.indexOf(x), 1); gespeichert(); sag('Gelöscht'); },
  ticketweg(id) { if (!sicher(id)) return; const x = ob('tickets', id); x.d.forEach((f) => { if (sp) sp.fotoWeg(f); delete fotos[f]; }); S.tickets.splice(S.tickets.indexOf(x), 1); merke(); AKT.zurueck(); sag('Gelöscht'); }
});
const ticketKachel = () => { const l = tkListe().filter(({ x, i }) => x.d.length && i.k >= heuteK()).sort((a, b) => a.i.k < b.i.k ? -1 : 1); return kachel('tickets', 'tickets', 'Tickets', 'ticket', l.length || '<span class="wort">Ablage</span>', l.length ? 'Als Nächstes ' + esc(l[0].i.t) : 'Für alle Events'); };
