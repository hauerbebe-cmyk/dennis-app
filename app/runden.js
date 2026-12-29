/* Routinen: Schritt für Schritt durch einen Ablauf. Ein Schritt ist entweder frei (done), hängt an einem Habit (h, bei den Übungen dazu u = welche)
   oder am Journal (j = morgen/abend). Verbundene Schritte haben keinen eigenen Haken, sie schauen beim Habit nach. */
'use strict';
const RUNDEN = {
  morgen: ['Morgen', 'sonne', 'gelb', [{ t: 'Wiegen', m: 1, h: 'wiegen' }, { t: 'Kreatin', m: 1, h: 'kreatin' }, { t: 'Wandsitzen', m: 2, h: 'ueb1', u: 0 }, { t: 'Split Squat', m: 2, h: 'ueb1', u: 1 }, { t: 'Dein Highlight für heute', m: 2, j: 'morgen' }], ['Glas Wasser', 'Wiegen', 'Übung 1', 'Übung 2', 'Tag anschauen']],
  abend: ['Abend', 'mond', 'lila', [{ t: 'Liegestütz', m: 2, h: 'ueb2', u: 0 }, { t: 'Plank', m: 2, h: 'ueb2', u: 1 }, { t: 'Magnesium', m: 1, h: 'magnesium' }, { t: 'Eine Seite lesen', m: 5, h: 'lesen' }, { t: 'Auf den Tag schauen', m: 3, j: 'abend' }], ['Arm-Übung', 'Bauch-Übung', 'Sachen für morgen', 'Ein Satz ins Journal', 'Handy weg']]
};
/* einmalig aus umzug(): die vorgegebenen Schritte werden durch verbundene ersetzt, eigene Schritte bleiben */
function runden() {
  Object.entries(RUNDEN).reverse().forEach(([id, [name, i, col, st, alt]]) => {
    const da = S.routines.find((r) => r.id === id || r.name === name), eigen = da ? da.steps.filter((x) => !alt.includes(x.t)) : [], neu_ = st.filter((x) => x.j || S.habits.some((h) => h.id === x.h && !h.aus)).map((x) => ({ ...x, done: false })), z = neu_.pop();
    const r = { id, name, ic: i, col, steps: [...neu_, ...eigen, z] }; if (da) Object.assign(da, r); else S.routines.unshift(r);
  });
}
const rHabit = (x) => x.h && S.habits.find((h) => h.id === x.h), rName = (x) => { const h = rHabit(x); return h && x.u == null ? h.name : x.t; };
const rFertig = (x) => { const h = rHabit(x), k = heuteK(); return x.j ? !!jFind(k, x.j) : h ? (x.u == null ? ok(h, k) : uAn(h, k, x.u)) : x.done; };
const rZahl = (r) => r.steps.filter(rFertig).length, rRest = (r) => r.steps.filter((x) => !rFertig(x)).reduce((n, x) => n + x.m, 0);
const rText = (r) => { const d = rZahl(r), n = r.steps.length; return !n ? 'Noch keine Schritte' : d === n ? 'Heute geschafft' : `${d ? `${d} von ${n} geschafft` : `${n} Schritte`}, ${d ? 'noch ' : ''}${rRest(r)} Min.`; };
const rundeKarte = () => { const t = teil(), i = S.routines.findIndex((r) => r.id === (t === 0 ? 'morgen' : t === 2 ? 'abend' : '-')), r = S.routines[i]; return !r || !r.steps.length || rZahl(r) === r.steps.length ? '' : `<button class="karte runde" data-a="los:${i}">${ic(r.ic, r.col)}<span class="zt"><b>${r.id === 'morgen' ? 'Durch den Morgen' : 'Durch den Abend'}</b><span class="s">${rText(r)}</span></span><span class="st">${rZahl(r) ? 'Weiter' : 'Los'}</span></button>`; };
Object.assign(SICHT, {
  routinen() { return seite('Routinen', S.routines.map((r, i) => { const d = rZahl(r); return `<section class="karte rt">${ic(r.ic, r.col)}<span class="zt"><b>${esc(r.name)}</b><span class="s">${rText(r)}</span></span><button class="nein" data-a="auf:routine/${i}">Ändern</button><button class="ja schmal" data-a="los:${i}">${d && d < r.steps.length ? 'Weiter' : 'Los'}</button></section>`; }).join('') + zeileNeu('rn', 'routineneu', 'Neue Routine'), 'Immer nur ein Schritt. Habits werden gleich mit abgehakt.'); },
  routine(i) {
    const r = S.routines[i]; if (!r) return seite('Routine', ''); const frei = aktiv().filter((h) => !r.steps.some((x) => x.h === h.id));
    return seite(r.name, `<section class="karte dicht">${r.steps.map((x, j) => `<div class="zl"><span class="zt"><b>${esc(rName(x))}</b><span class="s">${x.m} Min.${x.j ? ', Journal' : rHabit(x) ? ', hakt den Habit ab' : ''}</span></span>${j ? `<button class="rund klein" data-a="rhoch:${i}/${j}" aria-label="${esc(rName(x))} nach oben">↑</button>` : ''}<button class="link klein" data-a="rweg:${i}/${j}">Weg</button></div>`).join('') || '<div class="zl s">Noch keine Schritte.</div>'}</section>${frei.length ? `<section class="karte"><b>Habit dazu</b>${chips('rhabit:' + i, frei.map((h) => [h.id, h.name]))}</section>` : ''}<form class="neu" data-f="rschritt"><input id="rt" placeholder="Eigener Schritt" aria-label="Schritt" autocomplete="off"><input id="rm" class="kurz" inputmode="numeric" placeholder="Min." aria-label="Minuten"><button class="rund" aria-label="Hinzufügen">${I('plus')}</button></form><button class="weg" data-a="routineweg:${i}">${V.sicher === 'r' + i ? 'Wirklich löschen?' : 'Routine löschen'}</button>`);
  },
  lauf() {
    const r = V.lauf && S.routines[V.lauf.i]; if (!r) return seite('Routine', ''); const j = r.steps.findIndex((x, n) => !rFertig(x) && !V.lauf.aus.includes(n)), x = r.steps[j], d = rZahl(r), nach = r.steps.find((q, n) => n > j && !rFertig(q) && !V.lauf.aus.includes(n));
    if (!x) return seite(r.name, `<section class="karte jetzt"><h2>${d === r.steps.length ? 'Fertig!' : 'Für jetzt reicht’s'}</h2><div class="s">${d} von ${r.steps.length} Schritten geschafft.</div><div class="kn"><button class="ja" data-a="zurueck">Schön</button></div></section>`);
    if (V.lauf.j !== j) { V.lauf.j = j; V.lauf.bis = Date.now() + x.m * 6e4; }
    const h = rHabit(x), u = h && x.u != null && UEB[x.h] ? UEB[x.h][x.u] : null, knopf = (a, t) => `<div class="kn"><button class="ja" data-a="${a}">${t}</button><button class="nein" data-a="laus:${j}">Überspringen</button></div>`;
    const teil_ = x.j ? `<div class="s utext">${x.j === 'morgen' ? 'Eine Sache, über die du heute Abend froh bist.' : 'Dein Journal, ein Mond reicht.'}</div>${knopf('ljournal:' + x.j, 'Ins Journal')}` : u ? `<div class="s">${uMass(h, u)}</div><p class="s utext">${u.w}</p>${u.h ? `<div id="uz" class="ugross">${uSek(h)} Sekunden</div><button class="breit" id="uk" data-a="ustart:${h.id}">Uhr starten</button>` : ''}${knopf('lok:' + j, 'Geschafft')}` : h && h.id === 'wiegen' ? `<div class="s">${gwText()}</div>${eingabe('gewicht', 'kg', 'Heute in kg', 'inputmode="decimal"')}<div class="kn"><button class="nein" data-a="laus:${j}">Überspringen</button></div>` : h && HEXTRA[h.id] ? `<div class="s">${esc(h.mini)}</div>${knopf('lextra:' + h.id, HEXTRA[h.id].k)}` : `${h ? `<div class="s">${esc(h.mini)}</div>` : ''}${x.m > 1 ? `<div id="uhr">${restZeit()}</div>` : ''}${knopf('lok:' + j, 'Geschafft')}`;
    return seite(r.name, `<section class="karte jetzt lf"><div class="k">Schritt ${j + 1} von ${r.steps.length}</div><h2>${esc(rName(x))}</h2>${teil_}</section>${nach ? `<div class="s" style="text-align:center">Danach: ${esc(rName(nach))}</div>` : ''}`);
  }
});
Object.assign(AKT, {
  los(i) { const r = S.routines[i]; V.lauf = { i: +i, aus: [], j: -1 }; if (r.steps.length && rZahl(r) === r.steps.length) r.steps.forEach((x) => { x.done = false; }); AKT.auf('lauf'); },
  lok(j) { const x = S.routines[V.lauf.i].steps[j], h = rHabit(x); uUhr.stopp(); if (!h) { x.done = true; buzz(); gespeichert(); } else if (x.u != null) HAK.ueb(x.h + '/' + x.u); else setz(h.id, heuteK(), h.woche ? (h.log[heuteK()] || 0) + 1 : h.soll); },
  laus(j) { uUhr.stopp(); V.lauf.aus.push(+j); zeig(); }, lextra(id) { HEXTRA[id].a(); }, ljournal(t) { AKT.tab('journal'); V.jt = t; zeig(true); },
  rhabit(z) { const [i, id] = z.split(':'), s = S.routines[i].steps, h = S.habits.find((x) => x.id === id), neu_ = UEB[id] ? UEB[id].map((u, n) => ({ t: u.t, m: 2, h: id, u: n, done: false })) : [{ t: h.name, m: id === 'lesen' || id === 'medi' ? 5 : 1, h: id, done: false }], e = s.length && s[s.length - 1].j ? s.length - 1 : s.length; s.splice(e, 0, ...neu_); buzz(); gespeichert(); }
});
