/* Merkliste: alles, was Dennis irgendwo gesehen hat und nicht verlieren will. Bild oder Link rein, fertig. Einsortieren geht später oder nie.
   S.merk = [{ id, t: Name, li: Link, n: Notiz, foto, k: Tag }]. Was über „Teilen“ kommt, landet von selbst hier. */
'use strict';
const MERK = (x) => ({ id: neuId('m') + Math.random().toString(36).slice(2, 6), t: '', li: '', n: '', k: heuteK(), ...x });
const merkVon = (x) => [x.li ? quelle(x.li) : x.foto ? 'Bild' : 'Notiz', x.k ? datum(x.k) : ''].filter(Boolean).join(', ');
const merkBild = (x) => { const u = x.foto && fotoUrl(x.foto); return u ? `<img src="${u}" alt="" loading="lazy">` : `<span class="rl" style="--f:${COL[/insta/i.test(x.li) ? 'lila' : /tiktok|youtu/i.test(x.li) ? 'rot' : x.li ? 'blau' : 'gelb']}">${I(/insta|tiktok|youtu/i.test(x.li) ? 'film' : x.li ? 'merk' : 'stift', 40)}</span>`; };
const merkKachel = () => { const l = S.merk, b = l.find((x) => x.foto && fotoUrl(x.foto)); return fotoKachel('merk', 'merk', 'Merkliste', 'merk', b ? fotoUrl(b.foto) : '', l.length || '<span class="wort">Los</span>', l.length ? 'Sachen für später' : 'Gesehen und gemerkt', 'gr'); };
/* neuer Eintrag aus einem Text mit oder ohne Link */
function merkNeu(x) { const e = MERK(x); S.merk.unshift(e); buzz(); gespeichert(); sag('Steht auf der Merkliste', () => { S.merk.splice(S.merk.indexOf(e), 1); }); return e; }
const merkText = (t) => { const li = linkIn(t), z = t.replace(li, '').trim().split('\n').map((q) => q.trim()).filter(Boolean); return { li, t: (z[0] || '').slice(0, 90), n: z.slice(z[0] && z[0].length > 90 ? 0 : 1).join('\n') }; };
/* Geteiltes übernehmen: erst speichern, dann aus dem Eingang löschen */
let merkLauf = false;
async function merkHol() {
  if (merkLauf || !E.geteilt.length || !S.mig || (sp && sp.status !== 'ok')) return; merkLauf = true; const l = E.geteilt.slice().sort((a, b) => a.id - b.id), neu_ = l.filter((x) => !S.merk.some((q) => q.id === 'g' + x.id));
  try {
    neu_.forEach((x) => S.merk.unshift(MERK({ ...merkText(x.inhalt), id: 'g' + x.id, k: x.am ? dk(new Date(x.am)) : heuteK() }))); E.geteilt = []; gespeichert(); if (neu_.length) sag(neu_.length === 1 ? 'Neu auf der Merkliste' : `${neu_.length} Sachen neu auf der Merkliste`); if (!sb) return;
    for (let i = 0; i < 40; i++) { await new Promise((f) => setTimeout(f, 1500)); if (sp.status !== 'ok' || sp.offen(S)) continue; const { error } = await sb.from('geteilt').delete().in('id', l.map((x) => x.id)).then((x) => x, (e) => ({ error: e })); if (error) console.warn('Merkliste', error); break; }
  } finally { merkLauf = false; }
}
Object.assign(SICHT, {
  merk() {
    const q = fold(V.mq || '').trim(), l = S.merk.filter((x) => !q || fold([x.t, x.n, quelle(x.li || '')].join(' ')).includes(q));
    return bseite('merk', 'Merkliste', `<label class="ja fl mkf">Screenshot dazu<input type="file" id="mkf" accept="image/*" multiple></label>${zeileNeu('mkn', 'merkneu', 'Link oder kurze Notiz')}${S.merk.length > 10 ? `<input id="mkq" class="such" type="search" placeholder="Suchen" aria-label="Suchen" value="${esc(V.mq || '')}">` : ''}
${l.length ? `<div class="gitter rz">${l.map((x) => `<button class="rzk" data-a="auf:merkding/${x.id}">${merkBild(x)}<b>${esc(x.t || (x.li ? 'Von ' + quelle(x.li) : 'Screenshot'))}</b><span class="s">${esc(merkVon(x))}</span></button>`).join('')}</div>` : `<section class="karte s">${S.merk.length ? 'Nichts gefunden.' : 'Noch leer. Alles, was du irgendwo siehst und nicht vergessen willst, kommt hier rein.'}</section>`}
<section class="karte dicht">${zeile('auf:teilen', 'handy', 'orange', 'Direkt aus Instagram', 'Einmal einrichten, dann über „Teilen“')}</section>`, 'Gesehen, gemerkt. Sortieren kannst du später.');
  },
  merkding(id) {
    const x = ob('merk', id), p = 'merk.' + id, u = x && x.foto && fotoUrl(x.foto); if (!x) return bseite('merk', 'Merkliste', '<section class="karte s">Ist schon einsortiert.</section>');
    return bseite('merk', x.t || (x.li ? 'Von ' + quelle(x.li) : 'Screenshot'), `${u ? `<img class="foto mkb" src="${u}" alt="Dein Bild">` : ''}${/^https?:/.test(x.li) ? `<a class="ja fl" target="_blank" rel="noopener" href="${esc(x.li)}">Bei ${esc(quelle(x.li))} ansehen</a>` : ''}<section class="karte form">${an(p, 't', 'Was ist das?')}${notiz(p, 'n', 'Notiz', 'Warum willst du dir das merken?')}</section>${kopf('Wohin damit?', '<span class="s">Wenn du magst</span>')}${chips('teilzu', ZIELE.filter((z) => z[0] !== 'merk').map(([z, n]) => [`${z}|m:${id}`, n]))}${u ? '' : fotoTeil(p, x)}${wegKnopf('merkweg', id, 'Brauch ich nicht mehr')}`, esc(merkVon(x)));
  }
});
AKT.merkweg = (id) => weg('merk', id);
FORM.merkneu = () => { const t = wert('mkn'); if (!t) return; $('mkn').value = ''; merkNeu(merkText(t)); };
document.addEventListener('input', (e) => { if (e.target.id === 'mkq') { V.mq = e.target.value; zeig(); } });
document.addEventListener('change', async (e) => { const t = e.target; if (t.id !== 'mkf' || !t.files.length) return; const l = [...t.files].slice(0, 20); let n = 0; sag(l.length === 1 ? 'Kommt drauf' : l.length + ' Bilder kommen drauf'); for (const f of l) { try { const u = await verkleinert(f, 1700), id = Date.now() * 10 + n; fotos[id] = u; if (sp) await sp.fotoNeu(id, u); S.merk.unshift(MERK({ foto: id })); n++; } catch (x) { sag('Ein Bild konnte ich nicht lesen'); } } gespeichert(); if (n) sag(n === 1 ? 'Steht auf der Merkliste' : n + ' Bilder stehen auf der Merkliste'); });
