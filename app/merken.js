/* Merken: Geteiltes aus anderen Apps einsortieren, Rezepte und das Vision Board. */
'use strict';
const linkIn = (t) => (String(t).match(/https?:\/\/[^\s<>"]+/) || [''])[0], hostVon = (u) => { try { return new URL(u).hostname.replace(/^(www|m)\./, ''); } catch (e) { return ''; } };
const quelle = (u) => { const h = hostVon(u); return /instagram/.test(h) ? 'Instagram' : /tiktok/.test(h) ? 'TikTok' : /youtu/.test(h) ? 'YouTube' : /maps|goo\.gl/.test(h + u) ? 'Google Maps' : h; };
const teilName = (x) => { const u = linkIn(x.inhalt), t = x.inhalt.replace(u, '').trim().split('\n')[0]; return t ? t.slice(0, 90) : 'Von ' + (quelle(u) || 'irgendwo'); };
const teilKarte = () => E.geteilt.length ? kopf('Frisch geteilt') + `<section class="karte dicht">${E.geteilt.slice(0, 5).map((x) => zeile('auf:einordnen/' + x.id, 'plus', 'orange', teilName(x), 'Wohin damit?')).join('')}</section>` : '';
const teilFund = (id) => id === 'neu' ? V.teil : E.geteilt.find((x) => String(x.id) === id);
const teilWeg = async (id) => { if (id === 'neu') { V.teil = null; return; } E.geteilt = E.geteilt.filter((x) => String(x.id) !== id); if (sb) { const { error } = await sb.from('geteilt').delete().eq('id', id).then((x) => x, (e) => ({ error: e })); if (error) console.warn(error); } };
const ZIELE = [['rezept', 'Rezept', 'besteck'], ['ort', 'Ort in Köln', 'ort'], ['serie', 'Serie oder Film', 'film'], ['buch', 'Buch', 'buecher'], ['album', 'Album', 'platte'], ['geschenk', 'Geschenk', 'geschenk'], ['kauf', 'Will ich kaufen', 'tasche'], ['idee', 'Idee', 'birne'], ['kostuem', 'Kostüm', 'maske'], ['todo', 'ToDo', 'kreis']];

// ---- Rezepte
const REZEPT = (t, li) => ({ id: neuId('z') + kurz(t), t, li: li || '', zut: [], sch: '', n: '', st: 0, k: '', gr: '', por: '', zeit: '', kc: '', pr: '' }), RGR = ['Schnell', 'Hauptgericht', 'Suppe', 'Salat', 'Backen', 'Sauce', 'Dessert'];
const ZTRENN = /^\W*(zutaten|ingredients|du brauchst|ihr braucht|was du brauchst|einkaufsliste)\b/i, STRENN = /^\W*(zubereitung|anleitung|so geht|so machst|schritte|instructions|method|directions|los geht)/i, PUNKT = /^\s*(?:[-–•*·▪️✅➡️👉🔸🔹]+|\d+\s*[x×]?\s*(?=\D)|½|¼|¾|(?:ein|eine|etwas|prise|handvoll)\b)/i;
/* zerlegt eine kopierte Bildunterschrift in Titel, Zutaten und Zubereitung */
function rezeptLies(text) {
  const l = text.replace(/\r/g, '').split('\n').map((x) => x.trim()).filter((x) => x && !/^(#\S+\s*)+$/.test(x) && !/^[.\-_•\s]+$/.test(x)), r = { t: '', zut: [], sch: [] }; let teil_ = '', hatte = l.some((x) => ZTRENN.test(x));
  l.forEach((x, i) => {
    if (/^https?:\/\/\S+$/.test(x)) return; if (ZTRENN.test(x)) { teil_ = 'z'; const rest = x.replace(/^[^:]*:?\s*/, ''); if (x.includes(':') && rest) rest.split(/,\s*(?!\d)/).forEach((q) => r.zut.push(q)); return; } if (STRENN.test(x)) { teil_ = 's'; const rest = x.includes(':') ? x.replace(/^[^:]*:\s*/, '') : ''; if (rest) r.sch.push(rest); return; }
    if (!r.t && !teil_) { r.t = x.replace(/[#*_]|\p{Extended_Pictographic}|\uFE0F/gu, '').trim() || x; return; } if (teil_ === 'z') { if (/^(für|teig|sauce|soße|topping|dressing|marinade)[^:]{0,40}:$/i.test(x)) return; r.zut.push(x.replace(/^[-–•*·▪️✅➡️👉🔸🔹\s]+/, '')); return; }
    if (!hatte && !teil_ && PUNKT.test(x) && x.length < 70 && !/^\d+[.)]\s/.test(x)) r.zut.push(x.replace(/^[-–•*·▪️✅➡️👉🔸🔹\s]+/, '')); else r.sch.push(x);
  }); return { t: r.t.slice(0, 80), zut: r.zut.map((t) => t.trim()).filter(Boolean).map((t) => ({ t, done: false })), sch: r.sch.join('\n') };
}

Object.assign(SICHT, {
  einordnen(id) { const x = teilFund(id); if (!x) return seite('Einsortieren', '<section class="karte s">Ist schon einsortiert.</section>'); const u = linkIn(x.inhalt); return bseite('listen', 'Wohin damit?', `<section class="karte"><b>${esc(teilName(x))}</b>${u ? `<div class="s" style="overflow-wrap:anywhere;margin-top:4px">${esc(u.slice(0, 120))}</div><a class="breit" style="margin-top:14px" target="_blank" rel="noopener" href="${esc(u)}">Nochmal ansehen</a>` : ''}</section><div class="gitter ziele">${ZIELE.map(([z, n, i]) => `<button class="h zi" data-a="teilzu:${z}|${id}">${I(i, 26)}<b>${n}</b></button>`).join('')}</div><button class="weg" data-a="teilweg:${id}">Brauch ich nicht</button>`); },
  teilen() {
    const s = V.tsch, C = window.DENNIS_CONFIG || {}, k = (t, w, i) => `<div class="kop"><div><span class="s">${t}</span><code>${esc(w)}</code></div><button class="klar" data-a="kopier:${i}">Kopieren</button></div>`;
    if (s === undefined) { V.tsch = null; holTeil(false); }
    return bseite('listen', 'Aus Instagram teilen', `<section class="karte"><p style="margin:0">Einmal einrichten, dann steht „In die App“ beim Teilen neben WhatsApp und Co. Geht mit Instagram, Maps, Safari und allem anderen, was einen Link teilt.</p></section>${s === null || s === undefined ? '<section class="karte s">Hole deinen Schlüssel …</section>' : s === '' ? '<section class="karte s">Der Datenbank fehlt noch das Update 4. Danach geht es hier weiter.</section>' : `
<section class="karte schritt"><b>1. Neuen Kurzbefehl anlegen</b><p>App „Kurzbefehle“ öffnen, oben rechts auf Plus. Nenn ihn „In die App“.</p></section>
<section class="karte schritt"><b>2. Beim Teilen anzeigen</b><p>Unten auf das i tippen und „Im Share-Sheet anzeigen“ einschalten.</p></section>
<section class="karte schritt"><b>3. Aktion „Inhalte von URL abrufen“ hinzufügen</b><p>Als URL kommt das hier rein:</p>${k('URL', C.supabaseUrl + '/rest/v1/rpc/merken', 0)}</section>
<section class="karte schritt"><b>4. Mehr anzeigen und ausfüllen</b><p>Methode: POST. Bei Header einen neuen anlegen:</p>${k('Header', 'apikey', 1)}${k('Wert', C.supabaseKey, 2)}<p>Haupttext: JSON, zwei Felder vom Typ Text:</p>${k('Feld 1', 'schluessel', 3)}${k('Wert, geheim', s, 4)}${k('Feld 2', 'inhalt', 5)}<p>Als Wert für „inhalt“ wählst du die Variable „Kurzbefehleingabe“.</p></section>
<section class="karte schritt"><b>5. Fertig</b><p>Bei Instagram auf Teilen, dann „Teilen über“ und „In die App“. Es taucht hier unter „Frisch geteilt“ auf.</p></section>
<button class="weg" data-a="teilneu">${V.sicher === 'teilneu' ? 'Wirklich? Der alte Kurzbefehl geht dann nicht mehr' : 'Neuen Schlüssel erzeugen'}</button>`}`);
  }
});
const visionKachel = () => { const b = S.vision.filter((x) => x.foto), t = Math.floor(ausK(heuteK()) / 864e5), x = b.length ? b[t % b.length] : null, u = x && fotoUrl(x.foto), w = S.vision.filter((q) => q.t), s = w.length ? w[t % w.length].t : ''; return `<button class="b gr vis" data-a="auf:vision" style="--b:${FB.vision}">${u ? `<img src="${u}" alt="">` : `<span class="bg">${I('bild', 120)}</span>`}<span class="bk">${I('bild', 21)}Vision Board</span><span class="bz"><span class="wort">${esc(s || (S.vision.length ? '' : 'Wo willst du hin?'))}</span></span></button>`; };
async function holTeil(neuer) { if (!sb) { V.tsch = 'beispiel-schluessel'; hinter(); return; } const r = await sb.rpc('teilen_schluessel', { neu: neuer }).then((x) => x, (e) => ({ error: e })); if (r.error) { console.warn(r.error); V.tsch = /fetch|network/i.test(r.error.message || '') ? undefined : ''; if (V.tsch === undefined) { sag('Grad kein Netz, versuch’s gleich nochmal'); return; } } else V.tsch = r.data; zeig(); }
const teilWerte = () => { const C = window.DENNIS_CONFIG || {}; return [C.supabaseUrl + '/rest/v1/rpc/merken', 'apikey', C.supabaseKey, 'schluessel', V.tsch, 'inhalt']; };
Object.assign(AKT, {
  teilzu(z) {
    const i = z.indexOf('|'), art = z.slice(0, i), id = z.slice(i + 1), x = teilFund(id), u = linkIn(x.inhalt), roh = x.inhalt.replace(u, '').trim(), t = roh ? roh.split('\n')[0].slice(0, 80) : 'Von ' + (quelle(u) || 'irgendwo'); let ziel = '';
    if (art === 'rezept') { const r = { ...REZEPT(t, u) }; if (roh.split('\n').length > 3) Object.assign(r, rezeptLies(roh)); S.rezepte.unshift(r); ziel = 'rezept/' + r.id; } else if (art === 'ort') { const o = { ...ORT(t), li: u }; S.orte.unshift(o); ziel = 'ort/' + o.id; } else if (art === 'serie' || art === 'kostuem') { const L = S.listen.find((q) => q.id === (art === 'serie' ? 'serien' : 'kostueme')); if (!L) { sag('Die Liste gibt es nicht mehr'); return; } const e = { id: neuId('e'), t, done: false, n: '', li: u }; L.p.push(e); ziel = `stueck/${L.id}~${e.id}`; }
    else if (art === 'buch') { const b = { ...BUCH(t), s: 'will', n: u }; S.buecher.unshift(b); ziel = 'buch/' + b.id; } else if (art === 'album') { const a = { ...ALBUM(t), will: true, n: u }; S.alben.unshift(a); ziel = 'album/' + a.id; } else if (art === 'todo') { const e = { id: neuId('a'), t, done: false, n: u }; S.l.ged.unshift(e); ziel = 'todo/ein~' + e.id; } else { const e = { ...IDEE(art, t), li: u }; S.ideen.unshift(e); ziel = 'idee/' + e.id; }
    teilWeg(id); buzz(); merke(); V.weg.pop(); AKT.auf(ziel); sag('Einsortiert. Gib ihm noch einen Namen');
  },
  teilweg(id) { teilWeg(id); AKT.zurueck(); }, teilneu() { if (!sicher('teilneu')) return; V.tsch = null; holTeil(true); }, async kopier(i) { try { await navigator.clipboard.writeText(teilWerte()[i]); buzz(); sag('Kopiert'); } catch (e) { sag('Halt den Text gedrückt und kopier ihn von Hand'); } },
  rzg(g) { V.rg = g; zeig(); }, rezeptweg(id) { weg('rezepte', id); }, rztext(id) { const x = ob('rezepte', id), t = $('rzt').value; if (!t.trim()) return; const r = rezeptLies(t); x.zut = r.zut; x.sch = r.sch; if (/^Von /.test(x.t) && r.t) x.t = r.t; merke(); neu(); sag(r.zut.length ? `${mz(r.zut.length, 'Eine Zutat', 'Zutaten')} erkannt` : 'Übernommen'); },
  rzzweg(z) { const [id, i] = z.split('~'), l = ob('rezepte', id).zut, a = l.splice(i, 1)[0]; gespeichert(); sag('Gelöscht', () => l.splice(i, 0, a)); },
  rzkauf(id) { const x = ob('rezepte', id), f = rzFaktor(x), o = rzOffen(x).filter((z) => !z.done).map((z) => ({ id: neuId('v') + kurz(z.t), t: rzMal(z.t, f), g: 'Eigenes', m: [kM().id], da: false, neu: true })); if (!o.length) { sag('Du hast schon alles'); return; } S.kochen.v.zut.push(...o); gespeichert(); sag(mz(o.length, 'Eine Zutat', 'Zutaten') + ' auf der Einkaufsliste', () => { S.kochen.v.zut = S.kochen.v.zut.filter((v) => !o.includes(v)); }); },
  rzmonat(id) { const x = ob('rezepte', id), m = kM(); if (m.g.some((g) => g.rz === id && !g.done)) { sag('Steht schon bei Kochen'); return; } const g = { id: neuId('g'), t: x.t, s: '', n: [x.li, x.zut.map((z) => z.t).join('\n'), x.sch].filter(Boolean).join('\n\n'), done: false, rz: id }; m.g.push(g); gespeichert(); sag('Steht jetzt bei Kochen', () => { m.g.splice(m.g.indexOf(g), 1); }); },
  rzgekocht(id) { const x = ob('rezepte', id), alt = x.k; x.k = heuteK(); x.zut.forEach((z) => { z.done = false; }); buzz(); gespeichert(); sag('Lecker?', () => { x.k = alt; }); },
  visionweg(id) { weg('vision', id, 'Vom Board genommen'); }, visionvor(id) { const i = S.vision.findIndex((x) => x.id === id); S.vision.unshift(S.vision.splice(i, 1)[0]); merke(); AKT.zurueck(); sag('Ist jetzt vorn'); }
});
HAK.rzz = (z) => { const [id, i] = z.split('~'), q = ob('rezepte', id).zut[i]; q.done = !q.done; buzz(); gespeichert(); };
Object.assign(FORM, {
  rezeptneu() { const t = wert('rzn'); if (!t) return; const u = linkIn(t), n = t.replace(u, '').trim() || 'Von ' + quelle(u), x = REZEPT(n, u); $('rzn').value = ''; schonDa('rezepte', x); AKT.auf('rezept/' + x.id); }, rzzneu(id) { const t = wert('rzz'); if (!t) return; ob('rezepte', id).zut.push({ t, done: false }); $('rzz').value = ''; gespeichert(); $('rzz').focus(); },
  visionneu() { const t = wert('vt'); if (!t) return; S.vision.unshift({ id: neuId('w'), t, col: FARBE[S.vision.length % 6], gr: false }); $('vt').value = ''; gespeichert(); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'rzq') { V.rq = e.target.value; zeig(); } });
document.addEventListener('change', async (e) => { const t = e.target; if (t.id !== 'vf' || !t.files.length) return; const l = [...t.files].slice(0, 20); sag(l.length === 1 ? 'Kommt aufs Board' : l.length + ' Bilder kommen aufs Board'); let n = 0; for (const f of l) { try { const u = await verkleinert(f), id = Date.now() * 10 + n++; fotos[id] = u; if (sp) await sp.fotoNeu(id, u); S.vision.unshift({ id: neuId('w') + n, t: '', foto: id, gr: false }); } catch (x) { sag('Ein Bild konnte ich nicht lesen'); } } gespeichert(); });
