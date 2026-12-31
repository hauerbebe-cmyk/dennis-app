/* Leben: ein Board mit allen Bereichen, dazu ToDos und Ideen.
   Eingaben mit data-o="liste.id.feld" speichern sich von selbst, AKT.um und AKT.sw schalten Felder um. */
'use strict';
const FB = { sport: '#A8452F', todos: '#2B5C82', geld: '#39694F', kochen: '#855F18', lesen: '#684C89', musik: '#2A3A66', ideen: '#9C4468', hobby: '#1D6A70', listen: '#565F75', koeln: '#5A5699', bahn: '#33566B', vision: '#7A3F58', stat: '#6A4B3C', essen: '#4A7038', merk: '#8A4B2E' };
const bseite = (b, t, inhalt, s) => seite(t, inhalt, s, undefined, FB[b]);
const euro = (v) => komma(v, v % 1 ? 2 : 0) + ' €', tage = (k) => Math.round((ausK(k) - ausK(heuteK())) / 864e5), datum = (k, j) => lang(k, { weekday: 'short', day: 'numeric', month: 'short', ...(j || k.slice(0, 4) !== heuteK().slice(0, 4) ? { year: 'numeric' } : {}) });
const wann = (k) => { const n = tage(k); return n < -1 ? `seit ${-n} Tagen fällig` : n === -1 ? 'seit gestern fällig' : n === 0 ? 'heute' : n === 1 ? 'morgen' : n < 7 ? lang(k, { weekday: 'long' }) : datum(k); };
const inTagen = (n) => n === 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`;
const ob = (l, id) => { if (l === 'todo' || l === 'ls') { const f = punkt(id); return f && f.x; } return S[l].find((x) => x.id === id); };
const chips = (a, l, w) => `<div class="chips eng">${l.map(([v, t]) => `<button data-a="${a}:${esc(v)}" aria-pressed="${v === w}">${esc(t)}</button>`).join('')}</div>`;
const an = (p, f, l, typ, x) => { const [o, id] = p.split('.'), v = ob(o, id)[f]; return `<label class="fe" for="o${f}">${l}<input id="o${f}" data-o="${p}.${f}" data-typ="${typ || ''}" ${typ === 'z' ? 'inputmode="decimal"' : typ === 'd' ? 'type="date"' : ''} value="${esc(typ === 'z' ? (v === '' || v == null ? '' : String(v).replace('.', ',')) : v)}" autocomplete="off" ${x || ''}></label>`; };
const notiz = (p, f, l, ph) => { const [o, id] = p.split('.'); return `<label class="fe" for="o${f}">${l}<textarea id="o${f}" data-o="${p}.${f}" placeholder="${ph || ''}">${esc(ob(o, id)[f])}</textarea></label>`; };
const schalter = (p, f, t, s) => { const [o, id] = p.split('.'); return `<div class="zl"><span class="zt"><b>${t}</b>${s ? `<span class="s">${s}</span>` : ''}</span>${kreis(`um:${p}.${f}`, !!ob(o, id)[f], t)}</div>`; };
const sterne = (p, f) => { const [o, id] = p.split('.'), v = ob(o, id)[f] || 0; return `<div class="sterne" role="group" aria-label="Bewertung">${[1, 2, 3, 4, 5].map((n) => `<button data-a="sw:${p}.${f}:${n}" class="${v >= n ? 'an' : ''}" aria-pressed="${v === n}" aria-label="${n} von 5"><svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l2.600 5.500 6 .7-4.500 4.100 1.200 6-5.300-3-5.300 3 1.200-6L3.400 9.700l6-.7z"/></svg></button>`).join('')}</div>`; };
const mz = (n, a, b) => (n === 1 ? a : n + ' ' + b);
const sternText = (v) => v ? '★'.repeat(v) + '☆'.repeat(5 - v) : '';
const wegKnopf = (a, id, t) => `<button class="weg" data-a="${a}:${id}">${V.sicher === id ? 'Wirklich löschen?' : t}</button>`;
const weg = (l, id, t) => { if (!sicher(id)) return; const i = S[l].findIndex((x) => x.id === id), a = S[l].splice(i, 1)[0]; if (a.foto && sp) sp.fotoWeg(a.foto); merke(); AKT.zurueck(); sag(t || 'Gelöscht', a.foto ? null : () => S[l].splice(i, 0, a)); };
const schonDa = (l, x) => { S[l].unshift(x); gespeichert(); return x; };
const lade = (a) => `<input type="file" data-foto="${a}" accept="image/*">`;

// ---- einmaliger Umzug vom alten Aufbau
function umzug() {
  if (S.mig < 1) {
  const neu = (id, name, mini, i, col, ziel, x) => { if (!S.habits.some((h) => h.id === id)) S.habits.push({ ...HB(id, name, mini, 2, i, col, ziel), ...x }); };
  neu('lesen', 'Eine Seite lesen', 'Eine einzige reicht', 'buecher', 'lila', 7); neu('raetsel', 'Ein Rätsel', 'Murdoku oder was anderes', 'puzzle', 'blau', 7); neu('platten', 'Platten hören', 'Drei pro Woche', 'platte', 'orange', 3, { woche: true });
  S.l.buch.forEach((x) => S.buecher.push({ ...BUCH(x.t), s: x.done ? 'gelesen' : 'will' })); [['film', 'film'], ['pod', 'pod'], ['bucket', 'traum']].forEach(([l, a]) => { S.l[l].forEach((x) => S.ideen.push({ ...IDEE(a, x.t), done: x.done })); S.l[l] = []; }); S.l.buch = [];
  S.mig = 1; }
  if (S.mig < 2) {
  // 2: Habits werden gemeinsam neu gemacht, bis dahin pausieren alle außer Wiegen (Verlauf bleibt). Filme und Podcasts ziehen in die Listen.
  ['beine', 'wasser', 'joggen', 'fokus', 'ellie', 'arme', 'journal', 'morgen', 'lesen', 'raetsel', 'platten'].forEach((id) => { const h = S.habits.find((x) => x.id === id); if (h) h.aus = true; });
  const L = S.listen.find((x) => x.id === 'serien') || (S.listen.push({ id: 'serien', n: 'Serien und Filme', ic: 'film', col: 'blau', gr: ['Serie', 'Film', 'Doku'], f: 'Gesehen', st: true, p: [] }), S.listen[S.listen.length - 1]), zu = (x) => ({ id: x.id, t: x.t, done: !!x.done, n: x.n || '', li: x.li || '', ...(x.foto ? { foto: x.foto } : {}) }), pod = S.ideen.filter((x) => x.art === 'pod');
  L.p.push(...S.ideen.filter((x) => x.art === 'film').map(zu)); if (pod.length) S.listen.push({ id: 'podcasts', n: 'Podcasts', ic: 'kopfh', col: 'mint', gr: [], f: 'Gehört', st: true, p: pod.map(zu) });
  S.ideen = S.ideen.filter((x) => !['film', 'pod'].includes(x.art)); S.mig = 2; }
  const da = (id) => S.habits.find((h) => h.id === id), k = heuteK(), hn = (x) => { const h = da(x.id); if (h) { const { log, ...r } = x; Object.assign(h, r); delete h.aus; } else S.habits.push(x); };
  if (S.mig < 3) { // 3: die gemeinsam neu gemachten Habits
  const w = da('wiegen') || HB('wiegen', 'Wiegen', '', 0, 'waage', 'rot', 5); hn({ ...w, mini: 'Wert eintragen, fertig' });
  [HB('frueh', 'Vor 8:30 aufstehen', 'Füße auf den Boden reicht', 0, 'sonne', 'gelb', 7), HB('kreatin', 'Kreatin', 'Einfach ins Wasser rühren', 0, 'pille', 'blau', 7), HB('sport', 'Sport', 'Egal was, Hauptsache bewegt', 1, 'ball', 'orange', 2), HB('essen', 'Gut essen', 'Kurz eintragen, was es gab', 2, 'apfel', 'mint', 5), HB('lesen', 'Eine Seite lesen', 'Eine einzige reicht', 2, 'buecher', 'lila', 7), HB('medi', 'Meditieren', 'Drei Minuten reichen', 2, 'ruhe', 'mint', 2), HB('magnesium', 'Magnesium', 'Liegt am besten neben der Zahnbürste', 2, 'pille', 'lila', 7), HB('insta', 'Höchstens 1 Stunde Insta', 'Minuten eintragen', 2, 'handy', 'rot', 7)].forEach((h) => hn({ ...h, seit: k }));
  S.mig = 3; }
  // 4: zwei kurze Übungen morgens, zwei abends
  if (S.mig < 4) [HB('ueb1', 'Zwei Übungen am Morgen', 'Im Schlafanzug geht auch', 0, 'hantel', 'orange', 5, 2, 'Übungen'), HB('ueb2', 'Zwei Übungen am Abend', 'Neben dem Fernseher reicht', 2, 'hantel', 'blau', 5, 2, 'Übungen')].forEach((h) => { if (!da(h.id)) hn({ ...h, seit: k }); });
  S.habits.sort((a, b) => (a.aus ? 1 : 0) - (b.aus ? 1 : 0) || a.part - b.part);
  // 5: aus „Wichtig“ wird eine Priorität, Morgen und Abend führen durch die Habits
  if (S.mig < 5) { alle().forEach(({ x }) => { if (x.w && !+x.p) x.p = '1'; delete x.w; }); runden(); }
  // 6: Listen mit eigenen Funktionen
  if (S.mig < 6) artenAn();
  if (S.mig < 7) { packUm(); /* „Irgendwann mal“ gibt es nicht mehr, was dort stand, wird eine Idee */ S.ideen.forEach((x) => { if (x.art === 'traum') x.art = 'idee'; }); }
  /* 8: Kreatin und Magnesium werden ein Habit; geschafft ist ein Tag, an dem beides drin war. Die alten pausieren und behalten ihren Verlauf */
  if (S.mig < 8) { const a = da('kreatin'), b = da('magnesium'); if (a && b && !a.aus && !b.aus && !da('krema')) { const log = {}; Object.keys(a.log).forEach((d) => { if (ok(a, d) && ok(b, d)) log[d] = 1; }); S.habits.splice(S.habits.indexOf(a), 0, { ...HB('krema', 'Kreatin und Magnesium', 'Beides zusammen nehmen', a.part, a.ic, a.col, a.ziel), log, ...(a.seit ? { seit: a.seit } : {}) }); a.aus = b.aus = true; S.routines.forEach((r) => { const i = r.steps.findIndex((x) => x.h === 'kreatin' || x.h === 'magnesium'); if (i < 0) return; if (r.steps.some((x) => x.h === 'kreatin')) { const x = r.steps.find((q) => q.h === 'kreatin'); x.h = 'krema'; x.t = 'Kreatin und Magnesium'; } r.steps = r.steps.filter((x) => x.h !== 'magnesium'); }); if (!S.routines.some((r) => r.steps.some((x) => x.h === 'krema'))) { const r = S.routines.find((q) => q.id === 'morgen'); if (r) r.steps.unshift({ t: 'Kreatin und Magnesium', m: 1, h: 'krema', done: false }); } } }
  S.mig = 8; merke(); verknuepfe();
}

// ---- ToDos: Eingang (S.l.ged) und eigene Listen (S.themen). Adresse: liste~id
const TL = () => [{ id: 'ein', n: 'Eingang', ic: 'kopf', col: 'lila', p: S.l.ged }, ...S.themen];
const WDH = [['', 'Nie'], ['tag', 'Täglich'], ['woche', 'Wöchentlich'], ['monat', 'Monatlich']];
const kurz = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
function todoIds() { TL().forEach((L) => { const da = new Set(); L.p.forEach((x) => { if (!x.id || da.has(x.id)) { let i = kurz(x.t), n = 0; while (da.has(i)) i = kurz(x.t + ++n); x.id = i; } da.add(x.id); }); }); }
const todo = (a) => { const [l, id] = a.split('~'), L = TL().find((q) => q.id === l), i = L ? L.p.findIndex((x) => x.id === id) : -1; return i < 0 ? null : { L, x: L.p[i], i }; };
const stueck = (a) => { const [l, id] = a.split('~'), L = S.listen.find((q) => q.id === l), i = L ? L.p.findIndex((x) => x.id === id) : -1; return i < 0 ? null : { L, x: L.p[i], i }; }, punkt = (a) => todo(a) || stueck(a);
const alle = () => TL().flatMap((L) => L.p.map((x) => ({ L, x }))), offen = () => alle().filter(({ x }) => !x.done);
/* Priorität: p 1 hoch, 2 mittel, 3 niedrig, ohne p noch nicht entschieden */
const PRIO = [['1', 'Hoch'], ['2', 'Mittel'], ['3', 'Niedrig']], rang = (x) => +x.p || 4, prZ = (x) => +x.p && !x.done ? `<i class="pr p${+x.p}" role="img" aria-label="Priorität ${PRIO[x.p - 1][1]}">${+x.p}</i>` : '';
const jetzt_ = (x) => x.d && x.d <= heuteK() ? 0 : 1, nachPrio = (a, b) => jetzt_(a.x) - jetzt_(b.x) || rang(a.x) - rang(b.x) || ((a.x.d || '9') < (b.x.d || '9') ? -1 : (a.x.d || '9') > (b.x.d || '9') ? 1 : 0);
const mitPrio = (n) => offen().filter(({ x }) => +x.p === n && jetzt_(x)).sort(nachPrio), ohnePrio = () => offen().filter(({ x }) => !+x.p).sort(nachPrio);
const faellig = () => offen().filter(({ x }) => x.d && x.d <= heuteK()).sort(nachPrio);
const todoHeute = () => { const k = heuteK(); return alle().filter(({ x }) => (x.done && x.k === k) || x.zu === k).length; };
const todoVorschlag = () => { const h = (jHigh(heuteK()) || {}).t, a = [...faellig().sort((p, q) => (q.x.t === h) - (p.x.t === h)), ...mitPrio(1).filter(({ x }) => !x.d)], z = new Set(a.map((q) => q.L.id)); S.themen.forEach((L) => { if (z.has(L.id)) return; const x = L.p.filter((q) => !q.done && !q.d).sort((p, q) => rang(p) - rang(q))[0]; if (x) a.push({ L, x }); }); return a; };
const weiter = (k, r) => { const h = heuteK(); let d = ausK(k); const tagN = d.getDate(); do { if (r === 'monat') { const m = new Date(d.getFullYear(), d.getMonth() + 1, 1); d = new Date(m.getFullYear(), m.getMonth(), Math.min(tagN, new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())); } else if (r === 'jahr') d = new Date(d.getFullYear() + 1, d.getMonth(), tagN); else d = plus(d, r === 'woche' ? 7 : 1); } while (dk(d) <= h); return dk(d); };
function todoHaken(l, id) {
  const f = todo(l + '~' + id); if (!f) return; const { x } = f, alt = JSON.parse(JSON.stringify(x)), zur = () => { Object.keys(x).forEach((k) => delete x[k]); Object.assign(x, alt); }; buzz();
  if (!x.done && x.r) { x.d = weiter(x.d || heuteK(), x.r); x.zu = heuteK(); (x.u || []).forEach((u) => { u.done = false; }); gespeichert(); sag('Erledigt, kommt wieder ' + wann(x.d), zur); return; }
  x.done = !x.done; if (x.done) x.k = heuteK(); else delete x.k; gespeichert(); sag(x.done ? 'Erledigt' : 'Wieder offen', zur); if (x.done) Blick.an(1);
}
/* „Müll raus morgen!“ -> Text, Datum, hohe Priorität */
function lies(t) {
  const x = { done: false }; t = t.trim(); if (/!$/.test(t)) { x.p = '1'; t = t.replace(/\s*!+$/, ''); }
  const TG = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'], m = t.match(/^(.+?)\s+(?:am\s+|bis\s+)?(heute|morgen|übermorgen|sonntag|montag|dienstag|mittwoch|donnerstag|freitag|samstag|\d{1,2}\.\d{1,2}\.)$/i);
  if (m) { const w = m[2].toLowerCase(), n = new Date(); let d = null; if (w === 'heute') d = n; else if (w === 'morgen') d = plus(n, 1); else if (w === 'übermorgen') d = plus(n, 2); else if (TG.includes(w)) d = plus(n, ((TG.indexOf(w) - n.getDay() + 6) % 7) + 1); else { const [a, b] = w.split('.').map(Number); d = new Date(n.getFullYear(), b - 1, a); if (d.getMonth() !== b - 1) d = null; else if (dk(d) < heuteK()) d = new Date(n.getFullYear() + 1, b - 1, a); } if (d) { x.d = dk(d); t = m[1].replace(/[\s,]+$/, ''); } }
  return { id: neuId('a'), t, ...x };
}
const todoZeile = ({ L, x }, mit) => { const u = (x.u || []).length ? `${x.u.filter((q) => q.done).length} von ${x.u.length}` : '', s = [x.d && !x.done ? wann(x.d) : '', mit ? L.n : '', u, x.r ? (WDH.find((w) => w[0] === x.r) || [])[1] : ''].filter(Boolean).join(', '); return `<div class="zl"><button class="zt tipp-an ${x.done ? 'durch' : ''}" data-a="auf:todo/${L.id}~${x.id}"><b>${prZ(x)}${esc(x.t)}</b>${s ? `<span class="s ${x.d && x.d < heuteK() && !x.done ? 'rot' : ''}">${esc(s)}</span>` : ''}</button>${kreis(`todo:${L.id}~${x.id}`, x.done, x.t)}</div>`; };
const TIPP = 'Zum Beispiel: Müll raus morgen!';

/* Termine aus den Bereichen für „Heute“ (nah dran) und „Woche“ (genau an dem Tag) */
function anstehend(k, genau) {
  const l = [], n = (d) => genau ? d === k : tage(d) >= 0 && tage(d) <= 3;
  S.konzerte.forEach((x) => { if (x.s === 'geh' && x.k && n(x.k)) l.push({ t: x.t, s: 'Konzert' + (genau ? '' : ' ' + inTagen(tage(x.k))) + (x.o ? ', ' + x.o : ''), a: 'konzert/' + x.id }); });
  S.rennen.forEach((x) => { if (x.k && (genau ? x.k === k : tage(x.k) >= 0 && tage(x.k) <= 7)) l.push({ t: x.t, s: 'Wettbewerb' + (genau ? '' : ' ' + inTagen(tage(x.k))), a: 'rennen/' + x.id }); });
  Sl.l.forEach((x) => { if (x.fest && slDa(x) && (genau ? x.k === k && !(x.v.includes('fck') && termine(k).some(fckLies)) : tage(x.k) > 0 && tage(x.k) <= 3)) l.push({ t: slName(x), s: (genau ? x.l : 'Spiel ' + inTagen(tage(x.k))) + (x.z ? ', ' + x.z : ''), a: 'spiel/' + x.id }); });
  S.schulden.forEach((x) => { if (!x.done && x.r === 'ich' && x.d && (genau ? x.d === k : tage(x.d) <= 3)) l.push({ t: (x.t || x.w) + ' bezahlen', s: euro(x.a) + (genau ? '' : ', ' + wann(x.d)), a: 'schuld/' + x.id }); });
  if (genau) offen().forEach(({ L, x }) => { if (x.d === k) l.push({ t: x.t, s: 'ToDo, ' + L.n }); }); else faellig().slice(0, 4).forEach(({ L, x }) => l.push({ todo: todoZeile({ L, x }, true) })); return l;
}
const anZeile = (x) => x.todo || zeile('auf:' + x.a, '', '', x.t, x.s);

// ---- Board
const kachel = (a, b, n, i, gross, klein, mehr, x) => `<button data-a="auf:${a}" class="b ${x || ''}" style="--b:${FB[b]}"><span class="bg">${I(i, 120)}</span><span class="bk">${I(i, 21)}${n}</span>${mehr || ''}<span class="bz">${gross}</span><span class="bs">${klein}</span></button>`;
/* wie kachel, mit Bild dahinter, wenn es eins gibt */
const fotoKachel = (a, b, n, i, u, gross, klein, x) => u ? `<button data-a="auf:${a}" class="b vis ${x || ''}" style="--b:${FB[b]}"><img src="${u}" alt=""><span class="bk">${I(i, 21)}${n}</span><span class="bz">${gross}<span class="bs">${klein}</span></span></button>` : kachel(a, b, n, i, gross, klein, '', x);
const buchKachel = (x) => (a, b, n, i, gross, klein) => kachel(a, b, n, i, gross, klein, `<span class="bcov">${cover(x, 'buecher')}</span>`), KOCHBILD = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 340"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#7a4a1e"/><stop offset="1" stop-color="#3a2114"/></linearGradient><radialGradient id="b" cy=".9" r=".75"><stop stop-color="#ffb24d" stop-opacity=".75"/><stop offset="1" stop-color="#ffb24d" stop-opacity="0"/></radialGradient></defs><path fill="url(#a)" d="M0 0h300v340H0z"/><circle cx="150" cy="210" r="170" fill="url(#b)"/><g fill="none" stroke="#ffe9c9" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"><path d="M105 120q-16-20 0-40t0-38"/><path d="M198 112q-16-20 0-40t0-38"/></g><g><path d="M128 74q26 2 44-20 6 30-20 42-16 6-24-22z" fill="#6f9a4b"/><path d="M130 76q18 4 34-12" fill="none" stroke="#3f6530" stroke-width="3"/><g transform="translate(88 142)"><circle r="19" fill="#e8883a"/><circle r="12" fill="#f3a75c"/><circle r="4" fill="#e8883a"/></g><path d="M196 126q34 2 44 32-30-2-52-16z" fill="#c9382c"/><path d="M196 126q-8-4-10-14" stroke="#5d7f3a" stroke-width="6" fill="none" stroke-linecap="round"/><g transform="translate(150 134)"><path d="M-7 8h14l4 24h-22z" fill="#a9c37a"/><circle cx="-13" cy="0" r="14" fill="#5b8a45"/><circle cx="12" cy="-1" r="15" fill="#4e7c3c"/><circle cy="-11" r="15" fill="#699a50"/></g><path d="M64 182l22-10 8 20-22 8z" fill="#f2e3c4"/><path d="M212 178l24-4 4 20-24 4z" fill="#f2e3c4"/></g><path d="M40 196h220q-10 66-110 66T40 196z" fill="#23262d"/><path d="M40 196h220q-1 7-4 13H44q-3-6-4-13z" fill="#3b4049"/><path d="M256 199l40-22" stroke="#23262d" stroke-width="13" stroke-linecap="round"/><path d="M112 262q-20 26 4 42-4-18 12-28 0 20 14 32 6-20 2-34 18 12 14 34 22-16 12-46z" fill="#ff9a3c"/><path d="M132 268q-8 18 8 30 2-16 10-24 6 12 4 24 14-12 6-30z" fill="#ffd27a"/></svg>');
Object.assign(SICHT, {
  leben() {
    const r = rNaechstes(), p = heutePlan(), f = faellig().length, o = offen().length, m = summe('mir'), i = summe('ich'), bu = S.buecher.find((x) => x.s === 'lese'), ko = kNaechstes(), hp = S.habits.find((h) => h.id === 'platten'), co = S.alben.filter((x) => x.c).slice(0, 4), id = S.ideen.filter((x) => !x.done).length, [kc] = esSumme(heuteK()), hz = hobbyZeit(0), kg = kochNaechstes(), hw = S.habits.find((h) => h.id === 'lesen');
    return `<header class="titel zeil"><h1>Leben</h1><button class="rund still such1" data-a="finden" aria-label="Suche">${I('lupe', 26)}</button><button class="rund still" data-a="auf:einst" aria-label="Einstellungen">${I('regler', 26)}</button></header><div class="in">${wFeld()}${fueKarte()}<div class="board">
${kachel('sport', 'sport', 'Sport', 'schuh', r ? tage(r.k) : 'Los', r ? `${tage(r.k) === 1 ? 'Tag' : 'Tage'} bis ${esc(r.t)}` : 'Trag dein nächstes Rennen ein', istTraining(p) ? `<span class="bm">Heute<b>${esc(p.title)}</b>${p.done ? 'geschafft' : esc(planText(p))}</span>` : '', 'gr')}
${kachel('todos', 'todos', 'ToDos', 'kreis', f || o, f ? `heute fällig, ${o} offen` : o ? 'offen' : 'Alles erledigt')}
${kachel('geld', 'geld', 'Finanzen', 'schwein', i ? euro(i) : m ? euro(m) : laAboSumme() ? euro(Math.round(laAboSumme())) : '0 €', i ? (m ? `zu zahlen, ${euro(m)} kriegst du` : 'musst du noch zahlen') : m ? 'kriegst du noch' : laAboSumme() ? 'im Monat für Abos' : 'Alles quitt')}
${fotoKachel('kochen', 'kochen', 'Kochen', 'topf', KOCHBILD, `<span class="wort">${esc(kM().n)}</span>`, kg ? esc(kg.t) : `Küche im ${KMON[kNun()]}`)}
${(bu && bu.c ? buchKachel(bu) : kachel)('lesen', 'lesen', 'Lesen', 'buecher', bu && bu.p ? Math.round((bu.seite || 0) / bu.p * 100) + ' %' : `<span class="wort">${bu ? 'Seite ' + (bu.seite || 0) : 'Regal'}</span>`, bu ? esc(bu.t) : hw && ok(hw, heuteK()) ? 'Heute schon gelesen' : 'Eine Seite reicht')}
${kachel('musik', 'musik', 'Musik', 'platte', ko ? tage(ko.k) || 'Heute' : hp ? `${inWoche(hp, heuteK())} von ${hp.ziel}` : S.alben.filter((x) => x.hab).length, ko ? `${tage(ko.k) === 0 ? 'ist' : tage(ko.k) === 1 ? 'Tag bis' : 'Tage bis'} ${esc(ko.t)}` : 'Platten diese Woche', co.length ? `<span class="bc">${co.map((x) => cover(x, 'alben')).join('')}</span>` : '', 'gr')}
${spielKachel()}
${kachel('fokus', 'fokus', 'Fokuszeit', 'baum', S.fokus.an ? '<span class="wort">Läuft</span>' : fokusSumme(0) ? dauer(fokusSumme(0)) : '<span class="wort">Handy weg</span>', S.fokus.an ? esc(S.fokus.an.t || 'Dranbleiben') : fokusSumme(0) ? 'diese Woche' : 'Fünf Minuten reichen', '', 'gr')}
${kachel('ideen', 'ideen', 'Ideen', 'birne', id || '', id ? 'gemerkt' : 'Wünsche und Geschenke')}
${merkKachel()}
${fotoKachel('koeln', 'koeln', 'Köln', 'ort', weltBild('stadt'), S.orte.filter((x) => x.s === 'will').length || '<span class="wort">Los</span>', S.orte.some((x) => x.s === 'will') ? 'willst du noch hin' : 'Restaurants und mehr')}
${kachel('hobbys', 'hobby', 'Hobbys', 'ball', S.hobbyan.h ? '<span class="wort">Läuft</span>' : S.gern.length || '<span class="wort">Los</span>', S.hobbyan.h ? esc((hob(S.hobbyan.h) || {}).t) : S.gern.length ? 'Sachen, die du gern machst' : 'Was machst du gern?')}
${kachel('listen', 'listen', 'Listen', 'liste', S.listen.length, S.listen.slice(0, 2).map((x) => esc(x.n)).join(', ') || 'Leg dir eine an')}
${kachel('essen', 'essen', 'Essen', 'apfel', komma(kc), `von ${komma(kcalZiel(heuteK(), p))} kcal`)}
${kachel('bahn', 'bahn', 'Bahn', 'bahn', `<span id="bahnk">${bahnKurz()}</span>`, 'ab Lövenich')}
${ticketKachel()}
${farbKachel()}
${kachel('statistik', 'stat', 'Statistik', 'balken', habitWoche(), 'Habits geschafft diese Woche', '', 'gr')}
${visionKachel()}</div><div class="board drei">${[['freunde', 'Freunde', 'herz'], ['stadt', 'Dein Köln', 'haus'], ['woche', 'Woche', 'kalender'], ['rueck/0', 'Rückblick', 'karten'], ['rad', 'Lebensrad', 'rad'], ['routinen', 'Routinen', 'sonne'], ['sichern', 'Sicherung', 'laptop'], ['rein', 'Einfügen', 'plus'], ['einst', 'Einstellungen', 'regler']].map(([a, n, q]) => `<button class="b flach" data-a="auf:${a}">${I(q, 26)}<span>${n}</span></button>`).join('')}</div></div>`;
  },
  todos() {
    const f = faellig(), da = new Set(f.map((q) => q.x)), e = S.l.ged.filter((x) => !x.done && !+x.p && !da.has(x)), op = ohnePrio().length;
    return bseite('todos', 'ToDos', `<form class="neu gross" data-f="gedanke"><input id="ged" placeholder="Neues ToDo" aria-label="Neues ToDo" autocomplete="off"><button class="rund" aria-label="Hinzufügen">${I('plus')}</button></form>
${f.length ? kopf('Heute dran') + `<section class="karte dicht">${f.map((x) => todoZeile(x, true)).join('')}</section>` : ''}${op ? `<button class="breit prk" data-a="prio">${op === 1 ? 'Ein ToDo' : op + ' ToDos'} priorisieren</button>` : ''}${PRIO.map(([n, t]) => { const w = mitPrio(+n); return w.length ? kopf(t) + `<section class="karte dicht">${w.map((x) => todoZeile(x, true)).join('')}</section>` : ''; }).join('')}
${e.length ? kopf('Eingang', '<span class="s">Noch ohne Priorität</span>') + `<section class="karte dicht">${e.map((x) => todoZeile({ L: TL()[0], x })).join('')}</section>` : ''}
${kopf('Listen', offen().length ? '<button class="link" data-a="auf:todoalle">Alles auf einmal</button>' : '')}<div class="gitter">${S.themen.map((t) => { const o = t.p.filter((x) => !x.done); return `<button class="h th" data-a="auf:todoliste/${t.id}">${ic(t.ic, t.col)}<b>${esc(t.n)}</b><span class="s zwei">${o.length ? esc(o[0].t) : 'Nichts offen'}</span>${o.length ? `<span class="zahl">${o.length}</span>` : ''}</button>`; }).join('')}<button class="h plus" data-a="auf:listeneu">Neue Liste</button></div>`, 'Datum einfach dazuschreiben: „Müll raus morgen“. Ein ! am Ende heißt hohe Priorität.');
  },
  todoprio() {
    const l = ohnePrio().filter(({ x }) => !V.prs.includes(x.id)), n = V.prn, q = l[0]; if (!q) return bseite('todos', 'Priorisieren', `<section class="karte jetzt"><h2>${n ? 'Fertig sortiert' : 'Für jetzt reicht’s'}</h2><div class="s">${n ? `${n === 1 ? 'Ein ToDo hat' : n + ' ToDos haben'} jetzt eine Priorität.` : 'Der Rest wartet einfach.'}</div><div class="kn"><button class="ja" data-a="zurueck">Zu den ToDos</button></div></section>`); const { L, x } = q, a = L.id + '~' + x.id;
    return bseite('todos', 'Priorisieren', `<section class="karte jetzt lf prf"><div class="k">${l.length === 1 ? 'Das letzte' : 'Noch ' + l.length}</div><h2>${esc(x.t)}</h2><div class="s">${esc([L.n, x.d ? wann(x.d) : ''].filter(Boolean).join(', '))}</div>${PRIO.map(([k, t], i) => `<button class="breit" data-a="prset:${k}:${a}"><i class="pr p${k}">${k}</i><span><b>${t}</b><span class="s">${['Muss bald sein oder bringt mich echt weiter', 'Will ich machen, eilt aber nicht', 'Nett, wenn mal Luft ist'][i]}</span></span></button>`).join('')}<div class="prw"><button class="link" data-a="prspaeter:${x.id}">Überspringen</button><button class="link" data-a="prweg:${a}">Brauch ich nicht mehr</button></div></section>`);
  },
  todoalle() { return bseite('todos', 'Alles', TL().map((L) => { const o = L.p.filter((x) => !x.done); return o.length ? kopf(esc(L.n)) + `<section class="karte dicht">${o.map((x) => ({ L, x })).sort(nachPrio).map((x) => todoZeile(x)).join('')}</section>` : ''; }).join('') || '<section class="karte s">Nichts offen. Genieß es.</section>'); },
  todoliste(id) {
    const t = S.themen.find((x) => x.id === id); if (!t) return seite('Liste', ''); const o = t.p.filter((x) => !x.done), f = t.p.filter((x) => x.done);
    return bseite('todos', t.n, `${zeileNeu('sn', 'todoneu/' + id, TIPP)}<section class="karte dicht">${o.map((x) => ({ L: t, x })).sort(nachPrio).map((x) => todoZeile(x)).join('') || '<div class="zl s">Nichts offen.</div>'}</section><label class="fe" for="tn">Notizen<textarea id="tn" data-o="themen.${id}.notiz" placeholder="Alles, was du dir dazu merken willst">${esc(t.notiz)}</textarea></label>${f.length ? kopf('Geschafft', `<button class="link" data-a="aufraeumen:${id}">Aufräumen</button>`) + `<section class="karte dicht">${f.slice(-10).reverse().map((x) => todoZeile({ L: t, x })).join('')}</section>` : ''}<details class="karte"><summary>Liste bearbeiten</summary>${feld('thn', 'Name', t.n)}${farbwahl(t.col, t.ic)}<button class="breit" data-a="listeok:${id}">Übernehmen</button><button class="weg" data-a="listeweg:${id}">${V.sicher === id ? 'Wirklich löschen, mit allen ToDos?' : 'Liste löschen'}</button></details>`);
  },
  listeneu() { return bseite('todos', 'Neue Liste', `<section class="karte form">${feld('thn', 'Wie heißt sie?', '', 'placeholder="Zum Beispiel Garten"')}${farbwahl()}<button class="ja" data-a="listeok:">Anlegen</button></section>`); },
  todo(a) {
    const f = todo(a); if (!f) return seite('ToDo', '<section class="karte s">Das gibt es nicht mehr.</section>'); const { L, x } = f, p = 'todo.' + a, sa = dk(plus(new Date(), (6 - new Date().getDay() + 7) % 7)), h = heuteK(), mo = dk(plus(new Date(), 1));
    return bseite('todos', 'ToDo', `<section class="karte form"><label class="fe" for="ot">Was<textarea id="ot" class="kl" data-o="${p}.t">${esc(x.t)}</textarea></label><div class="fe">Priorität${chips(`swd:${p}.p`, [['', 'Keine'], ...PRIO], String(x.p || ''))}</div><div class="fe">Wann${chips(`swd:${p}.d`, [['', 'Egal'], [h, 'Heute'], [mo, 'Morgen'], ...(sa !== h && sa !== mo ? [[sa, 'Samstag']] : [])], x.d || '')}<input type="date" id="od" class="dat" data-o="${p}.d" data-typ="d" value="${esc(x.d || '')}" aria-label="Datum"></div><div class="fe">Liste${chips('todozu:' + a, TL().map((l) => [l.id, l.n]), L.id)}</div><div class="fe">Wiederholen${chips(`swd:${p}.r`, WDH, x.r || '')}</div></section>
${kopf('Kleine Schritte')}${(x.u || []).length ? `<section class="karte dicht">${x.u.map((u, i) => `<div class="zl"><span class="zt ${u.done ? 'durch' : ''}"><b>${esc(u.t)}</b></span><button class="link klein" data-a="uweg:${a}~${i}">Weg</button>${kreis(`unter:${a}~${i}`, u.done, u.t)}</div>`).join('')}</section>` : ''}${zeileNeu('un', 'unterneu/' + a, 'Erster kleiner Schritt')}${x.done || S.fokus.an ? '' : `<button class="breit" data-a="fokusstart:5:todo:${a}">Nur 5 Minuten anfangen</button>`}${notiz(p, 'n', 'Notiz', 'Link, Maße, was auch immer')}<button class="breit" data-a="todofertig:${a}">${x.done ? 'Wieder öffnen' : 'Erledigt'}</button>${wegKnopf('todoweg', a, 'ToDo löschen')}`);
  },

  // ---- Ideen
  ideen() {
    const a = V.idee || 'kauf', l = S.ideen.filter((x) => x.art === a), o = l.filter((x) => !x.done), f = l.filter((x) => x.done), z = (x) => `<div class="zl"><button class="zt tipp-an ${x.done ? 'durch' : ''}" data-a="auf:idee/${x.id}"><b>${esc(x.t)}</b><span class="s">${esc([x.pr ? euro(x.pr) : '', x.an, x.n ? x.n.split('\n')[0] : ''].filter(Boolean).join(', '))}</span></button>${kreis('um:ideen.' + x.id + '.done', x.done, x.t)}</div>`;
    const su = o.reduce((n, x) => n + (+x.pr || 0), 0), g = a === 'geschenk' ? [...S.gfuer.map((p) => p.t), ...(o.some((x) => !x.w) ? [''] : [])] : ['', 'Wohnung'], gleich = (x, y) => fold(x || '').trim() === fold(y || '').trim(); if (['kauf', 'geschenk'].includes(a)) o.forEach((x) => { if (!g.some((w) => gleich(w, x.w))) g.push(x.w); });
    /* Geschenke: jede Person hat ihr eigenes Fach, auch wenn noch nichts drin ist. Kaufen: für mich und für die Wohnung. */
    const fach = (w, i) => { const q = o.filter((x) => gleich(x.w, w)), p = a === 'geschenk' && !q.length && S.gfuer.find((y) => y.t === w); return kopf(esc(w || (a === 'geschenk' ? 'Noch offen' : 'Für mich')), p ? `<button class="link" data-a="gfweg:${p.id}">Entfernen</button>` : q.length ? `<span class="s">${q.length}</span>` : '') + `<section class="karte dicht">${q.map(z).join('')}<div class="gfn">${zeileNeu('if' + i, 'ideefach/' + i, a === 'geschenk' ? w ? 'Idee für ' + esc(w) : 'Idee, für wen auch immer' : w ? 'Was fehlt noch?' : 'Was hättest du gern?')}</div></section>`; };
    V.idf = g; return bseite('ideen', 'Ideen', `${chips('ideeart', IART.map(([k, n]) => { const c = S.ideen.filter((x) => x.art === k && !x.done).length; return [k, n + (c ? ' ' + c : '')]; }), a)}${['kauf', 'geschenk'].includes(a) ? g.map(fach).join('') + (a === 'geschenk' ? kopf('Wer fehlt noch?') + zeileNeu('gfp', 'gfperson', 'Name') : su ? `<div class="fuss">Zusammen ${euro(su)}</div>` : '') : zeileNeu('in', 'ideeneu', 'Was für eine Idee?') + (o.length ? `<section class="karte dicht">${o.map(z).join('')}</section>` : '<section class="karte s">Hier ist noch nichts.</section>')}${f.length ? kopf({ kauf: 'Gekauft', geschenk: 'Verschenkt' }[a] || 'Gemacht') + `<section class="karte dicht">${f.slice(0, 20).map(z).join('')}</section>` : ''}`);
  },
  idee(id) { const x = ob('ideen', id), p = 'ideen.' + id; if (!x) return seite('Idee', ''); return bseite('ideen', 'Idee', `<section class="karte form">${an(p, 't', 'Was')}${x.art === 'kauf' ? `<div class="fe">Für${chips(`sw:${p}.w`, [['', 'Mich'], ['Wohnung', 'Die Wohnung'], ...(x.w && x.w !== 'Wohnung' ? [[x.w, x.w]] : [])], x.w || '')}</div>` : x.art === 'geschenk' ? an(p, 'w', 'Für wen') + an(p, 'an', 'Anlass', '', 'placeholder="Geburtstag, Weihnachten"') : ''}${['kauf', 'geschenk'].includes(x.art) ? an(p, 'pr', 'Preis in Euro', 'z') : ''}${an(p, 'li', 'Link', '', 'inputmode="url" placeholder="https://"')}${/^https?:\/\//.test(x.li || '') ? `<a class="breit" target="_blank" rel="noopener" href="${esc(x.li)}">Link öffnen</a>` : ''}${notiz(p, 'n', 'Notiz', 'Größe, Farbe, Laden')}<div class="fe">Gehört zu${chips(`sw:${p}.art`, IART, x.art)}</div></section>${fotoTeil(p, x)}${wegKnopf('ideeweg', id, 'Idee löschen')}`); }
});
const IART = [['kauf', 'Kaufen'], ['geschenk', 'Geschenke'], ['idee', 'Ideen']], IDEE = (art, t) => ({ id: neuId('i') + kurz(t), art, t, w: '', an: '', pr: '', li: '', n: '', done: false });
const fotoTeil = (p, x) => `<section class="karte">${x.foto && fotoUrl(x.foto) ? `<img class="foto" style="margin:0 0 14px" src="${fotoUrl(x.foto)}" alt="Foto">` : ''}<label class="breit fl">${x.foto ? 'Anderes Foto' : 'Foto dazu'}${lade(p)}</label></section>`;

Object.assign(AKT, {
  prio() { V.prs = []; V.prn = 0; AKT.auf('todoprio'); }, prspaeter(id) { V.prs.push(id); zeig(); },
  prset(z) { const i = z.indexOf(':'), f = todo(z.slice(i + 1)); if (!f) return; f.x.p = z.slice(0, i); V.prn++; buzz(); gespeichert(); sag(PRIO[f.x.p - 1][1] + ': ' + f.x.t, () => { delete f.x.p; V.prn--; }); },
  prweg(a) { const f = todo(a); if (!f) return; f.L.p.splice(f.i, 1); buzz(); gespeichert(); sag('Gelöscht', () => f.L.p.splice(f.i, 0, f.x)); },
  um(z) { const [l, id, f] = z.split('.'), x = ob(l, id); x[f] = !x[f]; buzz(); gespeichert(); },
  sw(z) { const i = z.indexOf(':'), [l, id, f] = z.slice(0, i).split('.'), x = ob(l, id), w = z.slice(i + 1), n = f === 'st' || f === 'km' ? +w : w; x[f] = f === 'st' && x[f] === n ? 0 : n; if ($('o' + f)) $('o' + f).value = String(x[f]).replace('.', ','); buzz(); gespeichert(); },
  swd(z) { const i = z.indexOf(':'), [l, id, f] = z.slice(0, i).split('.'), v = z.slice(i + 1), x = ob(l, id); if (v) x[f] = v; else delete x[f]; const e = $('od'); if (e && f === 'd') e.value = v; gespeichert(); },
  ideeart(a) { V.idee = a; neu(); }, gfweg(id) { const i = S.gfuer.findIndex((x) => x.id === id), a = S.gfuer.splice(i, 1)[0]; buzz(); gespeichert(); sag(a.t + ' ist raus', () => S.gfuer.splice(i, 0, a)); }, ideeweg(id) { weg('ideen', id); },
  todozu(z) { const i = z.indexOf(':'), f = todo(z.slice(0, i)), n = TL().find((q) => q.id === z.slice(i + 1)); if (!f || f.L.id === n.id) return; f.L.p.splice(f.i, 1); n.p.push(f.x); V.weg[V.weg.length - 1] = `todo/${n.id}~${f.x.id}`; gespeichert(); sag('Liegt jetzt bei ' + n.n); },
  todofertig(a) { const [l, id] = a.split('~'); todoHaken(l, id); AKT.zurueck(); }, todoweg(a) { if (!sicher(a)) return; const f = todo(a); f.L.p.splice(f.i, 1); merke(); AKT.zurueck(); sag('Gelöscht', () => f.L.p.splice(f.i, 0, f.x)); },
  uweg(z) { const [l, id, i] = z.split('~'), { x } = punkt(l + '~' + id), u = x.u.splice(i, 1)[0]; gespeichert(); sag('Gelöscht', () => x.u.splice(i, 0, u)); },
  aufraeumen(id) { const t = S.themen.find((x) => x.id === id), alt = t.p; t.p = t.p.filter((x) => !x.done); gespeichert(); sag('Aufgeräumt', () => { t.p = alt; }); },
  listeok(id) { const n = wert('thn'); if (!n) { $('thn').focus(); return; } const f = V.form; if (id) { Object.assign(S.themen.find((t) => t.id === id), { n, col: f.col, ic: f.ic }); V.form = null; V.offen = false; gespeichert(); sag('Übernommen'); } else { const t = { id: neuId('t'), n, ic: f.ic, col: f.col, notiz: '', p: [] }; S.themen.push(t); merke(); V.weg.pop(); AKT.auf('todoliste/' + t.id); } },
  listeweg(id) { if (!sicher(id)) return; S.themen = S.themen.filter((t) => t.id !== id); merke(); AKT.zurueck(); }
});
Object.assign(HAK, { um: AKT.um, todo(a) { const [l, id] = a.split('~'); todoHaken(l, id); }, unter(z) { const [l, id, i] = z.split('~'), u = punkt(l + '~' + id).x.u[i]; u.done = !u.done; buzz(); gespeichert(); } });
Object.assign(FORM, {
  gedanke() { const t = wert('ged'); if (!t) return; if (/^https?:\/\/\S+$/.test(t)) { $('ged').value = ''; merkNeu({ li: t }); return; } const x = lies(t); S.l.ged.unshift(x); $('ged').value = ''; gespeichert(); sag(x.d ? 'Notiert für ' + wann(x.d) : 'Liegt im Eingang bei ToDos', () => { S.l.ged.splice(S.l.ged.indexOf(x), 1); }); },
  todoneu(id) { const t = wert('sn'); if (!t) return; S.themen.find((x) => x.id === id).p.push(lies(t)); $('sn').value = ''; gespeichert(); $('sn').focus(); },
  unterneu(a) { const t = wert('un'); if (!t) return; const { x } = punkt(a); (x.u = x.u || []).push({ t, done: false }); $('un').value = ''; gespeichert(); $('un').focus(); },
  ideefach(i) { const f = 'if' + i, w = V.idf[+i], t = wert(f); if (!t) return; const e = t.match(wEuro), x = { ...IDEE(V.idee || 'kauf', wGross((e ? t.replace(e[0], '') : t).replace(/[,\s]+$/, '').trim() || t)), w, pr: e ? zahlAus(e[1]) : '' }; $(f).value = ''; schonDa('ideen', x); sag('Gemerkt', wraus(S.ideen, x)); $(f).focus({ preventScroll: true }); },
  gfperson() { const l = wert('gfp').split(/\s*[,;]\s*/).map((t) => wGross(t.trim())).filter((t) => t && !S.gfuer.some((p) => fold(p.t) === fold(t))), n = l.map((t) => ({ id: neuId('g') + kurz(t), t })); $('gfp').value = ''; if (!n.length) return; S.gfuer.push(...n); buzz(); gespeichert(); sag(mz(n.length, 'Ist dabei', 'sind dabei'), () => n.forEach((x) => wraus(S.gfuer, x)())); },
  ideeneu() { const t = wert('in'), a = V.idee || 'idee'; if (!t) return; const x = IDEE(a, t); $('in').value = ''; schonDa('ideen', x); sag('Gemerkt', () => { S.ideen.splice(S.ideen.indexOf(x), 1); }); }
});
document.addEventListener('input', (e) => { const t = e.target, o = t.dataset.o; if (!o || t.type === 'date') return; const [l, id, f] = o.split('.'), x = ob(l, id); if (!x) return; x[f] = t.dataset.typ === 'z' ? (t.value.trim() ? zahlAus(t.value) : '') : t.value; merke(); });
document.addEventListener('change', async (e) => {
  const t = e.target, o = t.dataset.o; if (o) { const [l, id, f] = o.split('.'), x = ob(l, id); if (x && t.type === 'date') { if (t.value) x[f] = t.value; else if (l === 'todo') delete x[f]; else x[f] = ''; gespeichert(); } return; }
  if (t.dataset.foto && t.files[0]) { const [l, id] = t.dataset.foto.split('.'), x = ob(l, id); try { const u = await verkleinert(t.files[0]); if (x.foto && sp) sp.fotoWeg(x.foto); x.foto = Date.now(); fotos[x.foto] = u; if (sp) await sp.fotoNeu(x.foto, u); gespeichert(); } catch (y) { sag('Das Bild kann ich nicht lesen'); } }
});
