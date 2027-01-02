/* Ordnung: Seiten, die zusammengehören, liegen nebeneinander als Reiter statt als eigene Kacheln. Jede Gruppe hat eine Überschrift.
   tab: die Gruppe gehört zu einem Punkt unten in der Leiste, ihre erste Seite ist der Punkt selbst. */
'use strict';
const REITER = [
  { n: 'Habits', tab: 'habits', s: [['habits', 'Woche'], ['statistik', 'Statistik'], ['routinen', 'Routinen']] },
  { n: 'Journal', tab: 'journal', s: [['journal', 'Tagebuch'], ['rueck', 'Rückblick'], ['rad', 'Lebensrad']] },
  { n: 'Kalender', s: [['tag', 'Tag'], ['woche', 'Woche'], ['todokal', 'Monat']] },
  { n: 'Konzerte', s: [['konzmein', 'Deine'], ['konzerte', 'Neu in Köln'], ['tickets', 'Tickets']] },
  { n: 'Spiele', s: [['spiele', 'Spielpläne'], ['sporttv', 'Im TV'], ['tipps', 'Wetttipps']] }
];
const rGruppe = (z) => { const n = String(z || '').split('/')[0]; return REITER.find((g) => g.s.some((x) => x[0] === n)); };
REITER.forEach((g) => g.s.forEach(([k]) => {
  const alt = SICHT[k]; SICHT[k] = (x) => {
    const wurzel = g.tab && V.tab === g.tab && V.weg.length < 2; let h = alt(x).replace(/<h1>[^<]*<\/h1>/, `<h1>${g.n}</h1>`); let u = ''; h = h.replace(/(<\/h1>)<div class="s">([\s\S]*?)<\/div>(<\/header>)/, (_, a, t, e) => { u = t; return a + e; }); if (wurzel) h = h.replace(/<button class="heim"[\s\S]*?<\/button>/, '');
    return h.replace(/<div class="in"[^>]*>/, (m) => m + `<div class="reiter" role="group" aria-label="${g.n}">${g.s.map(([q, n]) => `<button data-a="reiter:${q}" aria-pressed="${q === k}">${n}</button>`).join('')}</div>${u ? `<p class="s reiu">${u}</p>` : ''}`);
  };
}));
AKT.reiter = (k) => {
  const g = rGruppe(k), da = V.weg.length && rGruppe(V.weg[V.weg.length - 1]) === g, w = k === 'rueck' ? 'rueck/0' : k;
  if (da) V.weg.pop(); if (!(g.tab === k && V.tab === k && !V.weg.length)) V.weg.push(w); V.form = null; V.sicher = ''; Gang.tief = V.weg.length; neu();
};
/* aus der Woche in einen Tag, ohne eine Ebene tiefer zu rutschen */
AKT.tagauf = (k) => { V.weg[V.weg.length - 1] = 'tag/' + k; V.zlw = null; V.zlg = false; Gang.tief = V.weg.length; neu(); };
AKT.ideenart = (a) => { V.idee = a; AKT.auf('ideen'); };
/* was bei Habits oder Journal wohnt, öffnet sich auch dort, egal von wo */
{ const alt = AKT.auf; AKT.auf = (z) => { const g = rGruppe(z); if (g && g.tab && V.tab !== g.tab) { AKT.tab(g.tab); if (z.split('/')[0] === g.tab) return; } alt(z); }; }
