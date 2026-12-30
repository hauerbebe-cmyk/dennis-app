/* Garmin-Werte: jede Kachel hat eine eigene Seite mit Einschätzung, Gründen und Verlauf.
   Verglichen wird vor allem mit deinen eigenen letzten 30 Tagen. Feste Grenzen kommen von Garmin (Body Battery, Stress, HRV-Bereich, Schlafphasen),
   der WHO (150 Minuten Bewegung pro Woche) und aus Lancet Public Health 2025 (7.000 Schritte). */
'use strict';
const GF = { gut: ['Gut', '#5FA97F'], ok: ['Okay', '#E0A94A'], mies: ['Nicht so gut', '#D0675A'], lauf: ['Läuft noch', '#8792AF'] };
const gTage = () => { const a = E.gm || [], ab = E.daily.length ? E.daily[0].date : '9'; return [...a.filter((d) => d.date < ab), ...E.daily]; };
async function gmHol() { if (!sb || E.gm || gmHol.an) return; gmHol.an = true; const { data, error } = await sb.from('garmin_daily').select('date,data').gte('date', dk(plus(new Date(), -125))).order('date').then((x) => x, (e) => ({ error: e })); gmHol.an = false; if (error) { console.warn(error); return; } E.gm = data.map((d) => ({ ...d.data, date: d.date })); hinter(); }
const gVor = (k, n) => dk(plus(ausK(k), -n)), gAn = (k) => gTage().find((d) => d.date === k), zst = (v) => { const m = Math.round(v * 60); return `${Math.floor(m / 60)}:${zwei(m % 60)} h`; }, gDauer = (m) => Math.round(m) === 1 ? 'Eine Minute' : m < 60 ? `${Math.round(m)} Minuten` : zst(m / 60);
/* deine üblichen Werte aus den 30 Tagen davor: Mitte und der Bereich, in dem du meistens liegst */
function ueblich(f, k) { const w = typeof f === 'function' ? f : (d) => d[f], v = gTage().filter((d) => d.date < k && d.date >= gVor(k, 30)).map(w).filter((x) => x != null).sort((a, b) => a - b), q = (p) => { const i = (v.length - 1) * p, u = Math.floor(i); return v[u] + (v[Math.min(v.length - 1, u + 1)] - v[u]) * (i - u); }; return v.length < 7 ? null : { m: q(.5), lo: q(.2), hi: q(.8), n: v.length }; }
const bettMin = (d) => { if (!d.sleep_start) return null; const [h, m] = d.sleep_start.split(':').map(Number); return (h < 15 ? h + 24 : h) * 60 + m; }, bettUhr = (m) => { const x = Math.round(m) % 1440; return zwei(Math.floor(x / 60)) + ':' + zwei(x % 60); };
const woMin = (k) => { let s = 0, n = 0; for (let i = 0; i < 7; i++) { const d = gAn(gVor(k, i)); if (d && d.intensity_min != null) { s += d.intensity_min; n++; } } return n ? s : null; };
const bierAm = (k) => E.foods.filter((f) => f.day === k && f.is_beer).length, sportAm = (k) => E.acts.filter((a) => a.date === k && (a.duration_min || 0) >= 10), sportText = (a) => `${esc(sportName(a.type))}, ${gDauer(a.duration_min)}`;

/* Was die Erholung in der Nacht auf Tag k beeinflusst haben kann: [+1 gut, -1 schlecht, Text] */
function einfluss(k, ohneSchlaf) {
  const d = gAn(k) || {}, g = gVor(k, 1), v = gAn(g) || {}, l = [], uB = ueblich(bettMin, k), uS = ueblich('stress_avg', k), b = bettMin(d), bier = bierAm(g), sp_ = sportAm(g), last = sp_.reduce((s, a) => s + (a.training_load || 0), 0), spaet = sp_.find((a) => a.start && a.start >= '19:30');
  if (bier) l.push([-1, `${bier === 1 ? 'Ein Bier' : bier + ' Bier'} am Abend davor. Alkohol drückt die Erholung meistens deutlich.`]);
  if (!ohneSchlaf && d.sleep_h != null) { if (d.sleep_h < 6) l.push([-1, `Kurze Nacht mit nur ${zst(d.sleep_h)}`]); else if (d.sleep_h >= 7) l.push([1, `Genug geschlafen, ${zst(d.sleep_h)}`]); }
  if (b != null && uB) { const x = b - uB.m; if (x >= 45) l.push([-1, `Erst um ${d.sleep_start} geschlafen, sonst eher gegen ${bettUhr(uB.m)}`]); else if (x <= -30) l.push([1, `Früher im Bett als sonst, schon um ${d.sleep_start}`]); }
  if (last >= 150) l.push([-1, `Hartes Training am Tag davor (${sp_.map(sportText).join(' und ')})`]); else if (spaet) l.push([-1, `Später Sport am Abend davor, Start um ${spaet.start}`]); else if (!sp_.length && gAn(g)) l.push([1, 'Kein Training am Tag davor, also Zeit zum Erholen']);
  if (v.stress_avg != null && uS) { if (v.stress_avg >= uS.m + 6) l.push([-1, `Viel Stress am Tag davor (${Math.round(v.stress_avg)}, sonst um ${Math.round(uS.m)})`]); else if (v.stress_avg <= uS.m - 5) l.push([1, `Ruhiger Tag davor, Stress nur ${Math.round(v.stress_avg)}`]); }
  return l;
}
const RAT = 'In deinen Daten seh ich keinen klaren Grund. Eine Erkältung, Alkohol, spätes Essen oder ein warmes Zimmer können auch dahinterstecken.';
const vgl = (v, u, z) => u ? `Sonst liegst du bei etwa ${z(u.m)}.` : '';

/* Jeder Wert: w = Zahl eines Tages, z = Anzeige, urteil(d) = [Einstufung, Satz, Gründe, Tipp], band = üblicher Bereich im Verlauf */
const GW = {
  schlaf: { n: 'Schlaf', w: (d) => d.sleep_h, z: zst, c: 'sleep', ziel: 7,
    urteil(d) {
      const s = d.sleep_score, h = d.sleep_h, q = d.sleep_q || {}, l = [], p = (x, n) => { const y = q[x]; if (!y || y[0] == null) return; const gut = /EXCELLENT|GOOD/.test(y[1]); l.push([gut ? 1 : -1, `${n} ${y[0]} %, ${gut ? 'passt' : y[0] < y[2] ? 'zu wenig' : 'etwas viel'} (ideal ${Math.round(y[2])} bis ${Math.round(y[3])} %)`]); }, uS = ueblich('sleep_stress', d.date);
      const soll = d.sleep_need_h; l.push([h >= 7 ? 1 : -1, `${zst(h)} geschlafen${soll ? `, dein Bedarf laut Garmin waren ${zst(soll)}` : ''}`]);
      p('deep', 'Tiefschlaf'); p('rem', 'Traumschlaf (REM)'); if (d.awake_h > .5) l.push([-1, `${gDauer(d.awake_h * 60)} wach gelegen`]); else if (d.awake_h != null) l.push([1, 'Kaum wach gelegen']);
      if (d.sleep_stress != null && uS) { if (d.sleep_stress >= uS.m + 3) l.push([-1, `Dein Körper war nachts unruhiger als sonst (Stress ${Math.round(d.sleep_stress)}, sonst ${Math.round(uS.m)})`]); else if (d.sleep_stress <= uS.m - 3) l.push([1, `Dein Körper war nachts ruhiger als sonst (Stress ${Math.round(d.sleep_stress)})`]); }
      einfluss(d.date, true).filter((x) => x[0] < 0).forEach((x) => l.push(x));
      const u = s != null ? (s >= 80 ? 'gut' : s >= 60 ? 'ok' : 'mies') : h >= 7 ? 'gut' : h >= 6 ? 'ok' : 'mies';
      return [u, `${s != null ? `Garmin gibt der Nacht ${s} von 100 Punkten. ` : ''}${h < 6 ? 'Vor allem war sie zu kurz.' : h < 7 ? 'Etwas mehr Schlaf würde dir guttun.' : u === 'gut' ? 'Lang genug und erholsam.' : 'Lang genug, aber nicht so erholsam.'}`, l, h < 7 ? 'Heute eine halbe Stunde früher ins Bett bringt mehr als jeder Trick.' : u === 'gut' ? '' : 'Gleiche Bettzeit an allen Tagen hilft am meisten.'];
    },
    mehr: (d) => [['Punkte', d.sleep_score], ['Eingeschlafen', d.sleep_start], ['Aufgewacht', d.sleep_end], ['Tiefschlaf', d.deep_h != null && zst(d.deep_h)], ['REM', d.rem_h != null && zst(d.rem_h)], ['Leichter Schlaf', d.light_h != null && zst(d.light_h)]],
    was: 'Garmin erkennt an Puls und Bewegung, wann du schläfst und in welcher Phase. Im Tiefschlaf erholt sich der Körper, im REM-Schlaf eher der Kopf. Die Phasen sind geschätzt, die Dauer ist recht zuverlässig. Für Erwachsene werden mindestens sieben Stunden empfohlen.' },
  hrv: { n: 'HRV', w: (d) => d.hrv_night, z: (v) => Math.round(v) + ' ms', c: 'recovery', band: (d) => d.hrv_base_low ? [d.hrv_base_low, d.hrv_base_high] : null,
    urteil(d) {
      const v = d.hrv_night, a = d.hrv_base_low, b = d.hrv_base_high, st = { BALANCED: 'ausgeglichen', UNBALANCED: 'nicht ganz ausgeglichen', LOW: 'niedrig', POOR: 'schwach' }[d.hrv_status], w = d.hrv_week != null && st ? ` Dein Wochenschnitt ist ${d.hrv_week} ms, das nennt Garmin ${st}.` : '';
      if (!a) return ['ok', 'Garmin kennt deinen normalen Bereich noch nicht, dafür braucht die Uhr drei Wochen.', einfluss(d.date), ''];
      const u = v < a - 3 ? 'mies' : v < a ? 'ok' : v > b + 6 ? 'ok' : 'gut'; return [u, (v < a ? `Unter deinem normalen Bereich von ${a} bis ${b} ms.` : v > b ? `Über deinem normalen Bereich von ${a} bis ${b} ms, meistens ein Zeichen von guter Erholung.` : `In deinem normalen Bereich von ${a} bis ${b} ms.`) + w, einfluss(d.date), u === 'mies' ? 'Eine einzelne Nacht sagt wenig. Bleibt es zwei, drei Tage so, mach beim Training langsam.' : ''];
    },
    mehr: (d) => [['Wochenschnitt', d.hrv_week && d.hrv_week + ' ms'], ['Dein Bereich', d.hrv_base_low && `${d.hrv_base_low} bis ${d.hrv_base_high}`]],
    was: 'HRV misst, wie stark die Abstände zwischen deinen Herzschlägen nachts schwanken. Mehr Schwankung heißt meistens: entspannt und erholt. Der Wert ist bei jedem anders, darum zählt nur der Vergleich mit dir selbst, nicht mit anderen.' },
  ruhepuls: { n: 'Ruhepuls', w: (d) => d.rhr, z: (v) => String(Math.round(v)), c: 'recovery',
    urteil(d) {
      const u = ueblich('rhr', d.date), x = u ? d.rhr - u.m : 0, r = !u ? 'ok' : x >= 5 ? 'mies' : x >= 2.5 ? 'ok' : 'gut';
      return [r, !u ? 'Für einen Vergleich brauche ich noch ein paar Tage mehr.' : x >= 2.5 ? `${Math.round(x)} Schläge höher als sonst, da liegst du bei etwa ${Math.round(u.m)}.` : x <= -2.5 ? `${Math.round(-x)} Schläge niedriger als sonst. Das ist meistens ein gutes Zeichen.` : `So wie immer, dein Normalwert ist etwa ${Math.round(u.m)}.`, einfluss(d.date), r === 'mies' ? 'Fühlst du dich auch schlapp, kann sich ein Infekt ankündigen oder noch nachwirken. Dann lieber Pause.' : ''];
    },
    mehr: (d) => [['Schnitt 7 Tage', d.rhr_7d]],
    was: 'So oft schlägt dein Herz pro Minute, wenn du ganz ruhig bist. Bei Erwachsenen sind 60 bis 100 normal, wer Ausdauer trainiert, liegt oft darunter. Mit mehr Läufen sinkt er über Monate. Steigt er plötzlich um fünf oder mehr, arbeitet dein Körper gerade an etwas.' },
  battery: { n: 'Body Battery', w: (d) => d.bb_max, z: (v) => String(Math.round(v)), c: 'recovery',
    urteil(d) {
      const v = d.bb_max, u = ueblich('bb_max', d.date), g = gAn(gVor(d.date, 1)) || {}, l = [], T = { SLEEP: 'Schlaf', NAP: 'Nickerchen', RECOVERY: 'Ruhepause', STRESS: 'Stressige Phase', ACTIVITY: 'Sport' };
      (d.bb_events || []).slice().sort((a, b) => Math.abs(b.bb) - Math.abs(a.bb)).slice(0, 5).forEach((e) => { if (!e.bb) return; const a = e.typ === 'ACTIVITY' && sportAm(d.date).find((x) => x.start === e.um); l.push([e.bb > 0 ? 1 : -1, `${a ? esc(sportName(a.type)) : T[e.typ] || 'Aktivität'} ${e.um ? 'um ' + e.um : ''}, ${gDauer(e.min)}: ${e.bb > 0 ? '+' : '−'}${Math.abs(e.bb)}`]); });
      if (g.bb_min != null && g.bb_min <= 15) l.push([-1, `Am Tag davor warst du bis auf ${g.bb_min} runter, da reicht eine Nacht oft nicht zum Vollladen`]);
      einfluss(d.date).filter((x) => x[0] < 0).forEach((x) => l.push(x));
      const r = v <= 25 ? 'mies' : v <= 50 || (u && v < u.m - 12) ? 'ok' : 'gut'; return [r, `Dein höchster Stand war ${v} von 100. Garmin nennt das ${v <= 25 ? 'wenig' : v <= 50 ? 'mittlere' : v <= 75 ? 'hohe' : 'sehr hohe'} Reserve. ${vgl(v, u, (x) => Math.round(x))}`, l, r === 'mies' ? 'Heute nur locker, die Batterie lädt vor allem im Schlaf.' : ''];
    },
    mehr: (d) => [['Tiefster Stand', d.bb_min], ['Geladen', d.bb_charged != null && '+' + d.bb_charged], ['Verbraucht', d.bb_drained != null && '−' + d.bb_drained]],
    was: 'Eine Art Akku-Anzeige für deinen Körper von 0 bis 100. Schlaf und Ruhe laden sie auf, Sport und Stress leeren sie. Garmin berechnet sie aus HRV, Stress, Schlaf und Bewegung.' },
  stress: { n: 'Stress', w: (d) => d.stress_avg, z: (v) => String(Math.round(v)), c: 'recovery', heute: true,
    urteil(d) {
      const v = d.stress_avg, u = ueblich('stress_avg', d.date), uH = ueblich('stress_high_min', d.date), uR = ueblich('stress_rest_min', d.date), l = [], ht = d.date === heuteK();
      if (!ht && d.stress_rest_min != null) l.push([uR && d.stress_rest_min < uR.m - 60 ? -1 : 1, `${gDauer(d.stress_rest_min)} richtig zur Ruhe gekommen${uR ? `, sonst ${gDauer(uR.m)}` : ''}`]);
      if (d.stress_high_min != null) l.push([d.stress_high_min >= 60 || (uH && d.stress_high_min > uH.hi + 15) ? -1 : 1, d.stress_high_min ? `${gDauer(d.stress_high_min)} mit hohem Stress${uH ? `, sonst ${gDauer(uH.m)}` : ''}` : 'Kein hoher Stress']);
      if (d.sleep_h != null && d.sleep_h < 6) l.push([-1, `Kurze Nacht mit ${zst(d.sleep_h)}, da ist der Körper schneller angespannt`]); const b = bierAm(d.date); if (b) l.push([-1, `${b === 1 ? 'Ein Bier' : b + ' Bier'} an dem Tag, das zählt für die Uhr als Stress`]);
      const s = sportAm(d.date); if (s.length) l.push([0, `${s.map(sportText).join(' und ')}. Beim Sport selbst misst die Uhr keinen Stress, danach ist er oft noch etwas höher.`]);
      const r = v > 50 || (u && v > u.m + 9) ? 'mies' : v <= 25 || !u || v <= u.m + 3 ? 'gut' : 'ok'; return [r, `${ht ? 'Bis jetzt im Schnitt' : 'Im Schnitt'} ${Math.round(v)} von 100. Garmin nennt das ${v <= 25 ? 'Ruhe' : v <= 50 ? 'niedrig' : v <= 75 ? 'mittel' : 'hoch'}${r === 'mies' && v <= 50 ? ', für dich ist es aber viel' : ''}. ${vgl(v, u, (x) => Math.round(x))}`, l, r === 'mies' ? 'Fünf Minuten ruhig atmen oder eine Runde an der Luft senken den Wert oft messbar.' : ''];
    },
    mehr: (d) => [['Ruhe', d.stress_rest_min != null && zst(d.stress_rest_min / 60)], ['Niedrig', d.stress_low_min != null && zst(d.stress_low_min / 60)], ['Mittel', d.stress_med_min != null && zst(d.stress_med_min / 60)], ['Hoch', d.stress_high_min != null && zst(d.stress_high_min / 60)]],
    was: 'Die Uhr schließt aus deinen Herzschlägen, ob der Körper gerade angespannt oder entspannt ist. Das ist nicht dasselbe wie Stress im Kopf: Auch Koffein, Alkohol, Hitze, Verdauung oder eine Erkältung treiben den Wert hoch.' },
  schritte: { n: 'Schritte', w: (d) => d.steps, z: (v) => komma(v), c: 'training', heute: true, balken: true, ziel: 7000,
    urteil(d) {
      const v = d.steps, u = ueblich('steps', d.date), ht = d.date === heuteK(), l = [], wt = ausK(d.date).getDay(), gl = gTage().filter((x) => x.date < d.date && ausK(x.date).getDay() === wt && x.steps != null).slice(-6).map((x) => x.steps), s = sportAm(d.date);
      s.forEach((a) => l.push([1, `${sportText(a)}${a.distance_km ? `, ${komma(a.distance_km, 1)} km` : ''}`])); if (!s.length) l.push([ht || v >= 7000 ? 0 : -1, ht ? 'Noch kein Sport aufgezeichnet' : 'Kein Sport aufgezeichnet']);
      if (gl.length >= 3) { const m = gl.reduce((a, b) => a + b, 0) / gl.length, tn = lang(d.date, { weekday: 'long' }); l.push([ht ? 0 : v >= m * .9 ? 1 : -1, `An einem ${tn} machst du sonst etwa ${komma(Math.round(m / 100) * 100)}`]); }
      let w = 0, n = 0; for (let i = 0; i < 7; i++) { const x = gAn(gVor(d.date, i + (ht ? 1 : 0))); if (x && x.steps != null) { w += x.steps; n++; } } if (n >= 4) l.push([w / n >= 7000 ? 1 : 0, `Schnitt der ${ht ? 'letzten' : ''} sieben Tage: ${komma(Math.round(w / n / 100) * 100)}`.replace('der  ', 'der ')]);
      const r = v >= 7000 ? 'gut' : ht ? 'lauf' : v >= 4000 ? 'ok' : 'mies'; return [r, `${v >= 7000 ? 'Über 7.000, das ist ein richtig guter Bereich.' : ht ? `Bis 7.000 fehlen noch ${komma(7000 - v)}.` : v >= 4000 ? 'Solide, aber unter 7.000.' : 'Ein ruhiger Tag.'} ${vgl(v, u, (x) => komma(Math.round(x / 100) * 100))}`, l, r === 'mies' ? 'Einzelne ruhige Tage sind völlig in Ordnung, vor allem wenn du krank bist.' : ''];
    },
    mehr: (d) => [['Aktiv verbrannt', d.active_kcal != null && komma(d.active_kcal) + ' kcal'], ['Ziel von Garmin', d.steps_goal && komma(d.steps_goal)]],
    was: 'Ab etwa 7.000 Schritten am Tag ist der größte Teil des Nutzens für die Gesundheit erreicht, das zeigt eine große Auswertung von 2025. Schon 4.000 sind deutlich besser als 2.000. Die berühmten 10.000 sind schön, aber kein Muss.' },
  bewegung: { n: 'Aktive Minuten', w: (d) => woMin(d.date), z: (v) => komma(v), c: 'training', heute: true, balken: true, ziel: 150, unter: 'Letzte 7 Tage',
    urteil(d) {
      const v = woMin(d.date), ab = gVor(d.date, 6), l = E.acts.filter((a) => a.date >= ab && a.date <= d.date && a.duration_min >= 10).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 6).map((a) => [1, `${datum(a.date)}: ${sportText(a)}${a.avg_hr ? `, Puls ${a.avg_hr}` : ''}`]); if (!l.length) l.push([-1, 'In diesen sieben Tagen ist kein Sport aufgezeichnet']);
      const r = v >= 150 ? 'gut' : v >= 75 ? 'ok' : 'mies'; return [r, `${komma(v)} Minuten in sieben Tagen. ${v >= 150 ? 'Damit schaffst du die Empfehlung der WHO von 150.' : `Empfohlen sind 150, es fehlen ${150 - v}.`}`, l, r === 'gut' ? '' : 'Ein lockerer Lauf von 40 Minuten bringt oft schon mehr als die Hälfte. Krank zählt nicht, dann ist Pause richtig.'];
    },
    mehr: (d) => [['An dem Tag', d.intensity_min != null && d.intensity_min + ' Min'], ['Aktiv verbrannt', d.active_kcal != null && komma(d.active_kcal) + ' kcal']],
    was: 'Minuten, in denen dein Puls spürbar höher ist als in Ruhe. Anstrengende Minuten zählen doppelt. Hier siehst du immer die Summe der letzten sieben Tage.' }
};
const gLetzter = (g) => [...gTage()].reverse().find((d) => g.w(d) != null), gUrteil = (g, d) => { const r = g.urteil(d); return { u: r[0], satz: r[1].trim(), l: r[2], tipp: r[3] }; };
const gMarke = (u) => `<span class="gm"><i style="background:${GF[u][1]}"></i>${GF[u][0]}</span>`;
function werte() { gmHol(); const l = gTage().slice(-21); return Object.entries(GW).map(([id, g]) => { const d = gLetzter(g); if (!d || d.date < gVor(heuteK(), 21)) return ''; const v = l.map((x) => ({ v: g.w(x) })); return `<button class="wt" data-a="gw:${id}"><span class="s">${g.n}</span><b>${g.z(g.w(d))}</b>${gMarke(gUrteil(g, d).u)}${verlauf(v, 'v')}<span class="s">${g.unter || (d.date === heuteK() ? 'Heute' : datum(d.date))}</span></button>`; }).join(''); }
/* Die Uhr schickt nur was, wenn sie sich mit dem Handy verbunden hat */
const gStand = () => { const d = [...gTage()].reverse().find((x) => x.rhr != null || x.steps != null), n = d ? -tage(d.date) : 0; return n >= 2 ? `<section class="karte tipp"><b>Deine Uhr hat sich seit ${n} Tagen nicht gemeldet</b><div class="s">Letzte Daten von ${lang(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}. Öffne kurz Garmin Connect, dann kommen die fehlenden Tage beim nächsten Abruf nach.</div></section>` : ''; };
function gKurve(g, k, n) {
  const l = Array.from({ length: n }, (_, i) => { const x = gVor(heuteK(), n - 1 - i), d = gAn(x); return { k: x, v: d ? g.w(d) : null }; }), da = l.filter((x) => x.v != null); if (da.length < 2) return '<div class="s">Noch zu wenig Daten für einen Verlauf.</div>';
  const d = gAn(k) || {}, u = g.band ? g.band(d) : g.ziel ? null : (() => { const q = ueblich(g.w, k); return q && [q.lo, q.hi]; })(), alle_ = [...da.map((x) => x.v), ...(u || []), ...(g.ziel ? [g.ziel] : [])], mi = g.balken ? 0 : Math.min(...alle_), ma = Math.max(...alle_), sp_ = (ma - mi || 1) * (g.balken ? 0 : .08), lo = mi - sp_, hi = ma + sp_, X = (i) => 6 + i * 308 / (n - 1), Y = (v) => 116 - (v - lo) / (hi - lo) * 108, wahlI = l.findIndex((x) => x.k === k); let p = '', auf = true; l.forEach((x, i) => { if (x.v == null) { auf = true; return; } p += (auf ? 'M' : 'L') + X(i).toFixed(1) + ' ' + Y(x.v).toFixed(1); auf = false; });
  const allein = l.map((x, i) => [x, i]).filter(([x, i]) => x.v != null && (!l[i - 1] || l[i - 1].v == null) && (!l[i + 1] || l[i + 1].v == null));
  return `<svg class="kurve" viewBox="0 0 320 122" role="img" aria-label="${g.n} der letzten ${n} Tage, von ${g.z(Math.min(...da.map((x) => x.v)))} bis ${g.z(Math.max(...da.map((x) => x.v)))}">${u ? `<rect x="0" y="${Y(u[1]).toFixed(1)}" width="320" height="${Math.max(2, Y(u[0]) - Y(u[1])).toFixed(1)}" rx="4" fill="#5FA97F" opacity=".22"/>` : ''}${g.ziel ? `<line x1="0" x2="320" y1="${Y(g.ziel).toFixed(1)}" y2="${Y(g.ziel).toFixed(1)}" stroke="#5FA97F" stroke-width="1.500" stroke-dasharray="4 4"/>` : ''}${g.balken ? l.map((x, i) => x.v ? `<rect x="${(X(i) - 124 / n).toFixed(1)}" y="${Y(x.v).toFixed(1)}" width="${(248 / n).toFixed(1)}" height="${(116 - Y(x.v)).toFixed(1)}" rx="1.500" fill="${i === wahlI ? 'var(--lt)' : 'var(--licht)'}" opacity="${i === wahlI ? 1 : .55}"/>` : '').join('') : `<path d="${p}" fill="none" stroke="var(--licht)" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>${allein.map(([x, i]) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="2" fill="var(--licht)"/>`).join('')}${wahlI >= 0 && l[wahlI].v != null ? `<circle cx="${X(wahlI)}" cy="${Y(l[wahlI].v)}" r="5.500" fill="var(--licht)" stroke="var(--fl)" stroke-width="2"/>` : ''}`}</svg><div class="s zw"><span>${datum(l[0].k)}</span><span>Heute</span></div><div class="s" style="margin-top:8px">${u ? (g.band ? 'Grün: dein normaler Bereich' : 'Grün: da liegst du meistens') : `Gestrichelt: ${g.z(g.ziel)}${g.n === 'Schlaf' ? '' : ' als Ziel'}`}</div>`;
}
Object.assign(SICHT, {
  gw(id) {
    const g = GW[id]; gmHol(); if (!g) return bseite('sport', 'Garmin', ''); const t = gTage().filter((d) => g.w(d) != null).map((d) => d.date), k = t.includes(V.gk) ? V.gk : t[t.length - 1]; if (!k) return bseite('sport', g.n, '<section class="karte s">Noch keine Werte da.</section>');
    const i = t.indexOf(k), d = gAn(k), r = gUrteil(g, d), vor = r.u === 'gut' ? 1 : -1, l = r.l.slice().sort((a, b) => (b[0] === vor) - (a[0] === vor)).slice(0, 7), schlecht = r.l.some((x) => x[0] < 0), m = g.mehr(d).filter((x) => x[1] || x[1] === 0), co = E.coach && Array.isArray(E.coach.insights) && k >= gVor(heuteK(), 1) && E.coach.insights.find((x) => x.id === g.c), er = ['hrv', 'ruhepuls'].includes(id);
    return bseite('sport', g.n, `<div class="mk"><button class="rund" data-a="gtag:${t[i - 1] || ''}" ${i ? '' : 'disabled'} aria-label="Tag davor">${I('zurueck')}</button><b>${k === heuteK() ? 'Heute' : k === gVor(heuteK(), 1) ? 'Gestern' : lang(k, { weekday: 'short', day: 'numeric', month: 'long' })}</b><button class="rund" data-a="gtag:${t[i + 1] || ''}" ${i < t.length - 1 ? '' : 'disabled'} aria-label="Tag danach">${I('weiter')}</button></div>
<section class="karte jetzt gwk"><span class="cz">${g.z(g.w(d))}</span>${gMarke(r.u)}<p>${r.satz}</p></section>
${l.length || r.u !== 'gut' ? kopf(er || id === 'battery' ? 'Das spielt vermutlich rein' : 'Warum') + `<section class="karte dicht">${l.map(([v, x]) => `<div class="zl gz"><i class="${v > 0 ? 'p' : v < 0 ? 'm' : ''}" aria-label="${v > 0 ? 'Gut' : v < 0 ? 'Schlecht' : 'Info'}">${v > 0 ? '+' : v < 0 ? '−' : '·'}</i><span class="zt">${x}</span></div>`).join('')}${er && !schlecht && ['ok', 'mies'].includes(r.u) ? `<div class="zl s">${RAT}</div>` : ''}</section>` : ''}${r.tipp ? `<section class="karte tipp">${r.tipp}</section>` : ''}
${kopf('Verlauf')}<section class="karte">${wahl('gzeit', ['30 Tage', '90 Tage'], V.gz ? 1 : 0)}${gKurve(g, k, V.gz ? 90 : 30)}</section>
${m.length ? `<div class="werte">${m.map(([n, v]) => `<div class="wt"><span class="s">${n}</span><b>${v}</b></div>`).join('')}</div>` : ''}
${co ? `${kopf('Dein Coach')}<section class="karte"><p>${esc(co.text)}</p>${co.as_of ? `<div class="s" style="margin-top:8px">Stand ${datum(co.as_of)}</div>` : ''}</section>` : ''}
${kopf('Was ist das?')}<section class="karte"><p>${g.was}</p></section><div class="fuss">Eine Einschätzung aus deinen Uhrdaten, keine Diagnose. Fühlst du dich anders, als die Zahl sagt, zählt dein Gefühl.</div>`);
  }
});
Object.assign(AKT, { gw(id) { V.gk = ''; AKT.auf('gw/' + id); }, gtag(k) { V.gk = k; zeig(); }, gzeit(i) { V.gz = i === '1'; zeig(); } });
