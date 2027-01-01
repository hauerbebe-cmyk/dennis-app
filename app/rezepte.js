/* Rezepte: Mengen umrechnen, Schritte lesen und eine ganze Sammlung aus der App Recipe Keeper einlesen (Export als ZIP). */
'use strict';
const BRUCH = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': .125 };
const RZZAHL = '\\d+\\s+\\d\\/\\d|\\d+\\/\\d+|\\d+\\s?[½¼¾⅓⅔⅛]|[½¼¾⅓⅔⅛]|\\d{1,3}(?:\\.\\d{3})+|\\d+(?:[.,]\\d+)?', RZMENGE = new RegExp(`(^|[\\s(])(${RZZAHL})(?:(\\s*[-–]\\s*)(${RZZAHL}))?(?!\\s*(?:%|°|cm\\b|mm\\b))(?![\\d.,/])`);
const rzWert = (t) => { let m = t.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/); if (m) return (+m[1] || 0) + m[2] / m[3]; m = t.match(/^(\d*)\s?([½¼¾⅓⅔⅛])$/); if (m) return (+m[1] || 0) + BRUCH[m[2]]; return /^\d{1,3}(\.\d{3})+$/.test(t) ? +t.replace(/\./g, '') : +t.replace(',', '.'); };
const rzZahl = (n) => { const g = Math.floor(n + .02), r = n - g, b = Object.keys(BRUCH).find((k) => Math.abs(BRUCH[k] - r) < .02); if (n < 10 && b) return (g || '') + b; if (Math.abs(r) < .03) return String(g); return String(n >= 20 ? Math.round(n) : Math.round(n * 10) / 10 || Math.round(n * 100) / 100).replace('.', ','); };
/* rechnet die erste Menge einer Zutat um: „200 g Nudeln“ mal zwei */
const rzMal = (t, f) => f === 1 ? t : t.replace(RZMENGE, (_, v, a, s, b) => v + rzZahl(rzWert(a) * f) + (b ? s + rzZahl(rzWert(b) * f) : ''));
const rzPor = (x) => { const m = String(x.por || '').match(/(\d+)(?:\s*[-–]\s*\d+)?\s*([A-Za-zÄÖÜäöüß]*)/); if (!m || !+m[1]) return null; const w = m[2]; return { n: +m[1], w: !w || /^(servings?|portion(en)?|port)$/i.test(w) ? 'Portionen' : w }; };
const rzFuer = (x) => { const p = rzPor(x); return p ? (V.rp && V.rp.id === x.id ? V.rp.n : p.n) : 1; }, rzFaktor = (x) => { const p = rzPor(x); return p ? rzFuer(x) / p.n : 1; };
const rzSchritte = (t) => String(t || '').split('\n').map((z) => z.replace(/^\s*(?:Schritt\s*)?\d{1,2}[.):]\s+/i, '').trim()).filter(Boolean), rzTitel = (z) => /^.{2,40}:$/.test(z);
const rzMeta = (x) => [x.zeit ? `${x.zeit} Min.` : '', x.kc ? `${komma(x.kc)} kcal pro Portion` : ''].filter(Boolean).join(', ');
/* x.will: noch nicht gekocht, aber vorgemerkt. Mit „Gekocht“ geht der Haken von selbst weg. */
const RWILL = 'Will ich ausprobieren', rzWunsch = () => { const l = S.rezepte.filter((x) => x.will); return kopf(RWILL, l.length ? `<span class="s">${l.length}</span>` : '') + zeileNeu('rzw', 'rzwill', 'Name oder Link') + (l.length ? `<section class="karte dicht">${l.slice(0, 5).map((x) => { const u = x.foto && fotoUrl(x.foto); return `<button class="zl" data-a="auf:rezept/${x.id}">${u ? `<img class="mini" src="${u}" alt="">` : ic('besteck', 'gelb')}<span class="zt"><b>${esc(x.t)}</b>${x.li || x.zeit ? `<span class="s">${esc([x.zeit ? x.zeit + ' Min.' : '', x.li ? quelle(x.li) : ''].filter(Boolean).join(', '))}</span>` : ''}</span><span class="pf">${I('weiter', 20)}</span></button>`; }).join('')}${l.length > 5 ? `<button class="zl link" data-a="rzwalle">Alle ${l.length} zeigen</button>` : ''}</section>` : '<section class="karte s">Noch leer. Hier sammelst du Rezepte, die du irgendwann mal kochen willst.</section>'); };
const rzGruppen = () => { const da = new Set(S.rezepte.map((x) => x.gr).filter(Boolean)); if (S.rezepte.some((x) => x.zeit && x.zeit <= 30)) da.add('Schnell'); return [...(S.rezepte.some((x) => x.will) ? [RWILL] : []), ...RGR.filter((g) => da.has(g)), ...[...da].filter((g) => !RGR.includes(g))]; }, rzInGr = (x, g) => !g || (g === RWILL && !!x.will) || x.gr === g || (g === 'Schnell' && x.zeit > 0 && x.zeit <= 30);

Object.assign(SICHT, {
  rezepte() {
    const gr = rzGruppen(), f = gr.includes(V.rg) ? V.rg : '', q = fold(V.rq || '').trim(), l = S.rezepte.filter((x) => rzInGr(x, f) && (!q || fold(x.t + ' ' + x.zut.map((z) => z.t).join(' ')).includes(q)));
    return bseite('kochen', 'Rezepte', `<form class="neu gross" data-f="rezeptneu"><input id="rzn" placeholder="Name oder Link" aria-label="Neues Rezept" autocomplete="off"><button class="rund" aria-label="Hinzufügen">${I('plus')}</button></form>${S.rezepte.length > 8 ? `<input id="rzq" class="such" type="search" placeholder="Name oder Zutat" aria-label="Suchen" value="${esc(V.rq || '')}">` : ''}${gr.length ? chips('rzg', [['', 'Alle'], ...gr.map((g) => [g, g])], f) : ''}${l.length ? `<div class="gitter rz">${l.map((x) => { const u = x.foto && fotoUrl(x.foto); return `<button class="rzk" data-a="auf:rezept/${x.id}">${u ? `<img src="${u}" alt="">` : `<span class="rl" style="--f:${COL[FARBE[parseInt(kurz(x.t), 36) % 6]]}">${I('besteck', 40)}</span>`}<b>${esc(x.t)}</b><span class="s">${x.st ? `<span class="st">${sternText(x.st)}</span>` : esc(x.zeit ? `${x.zeit} Min.` : [x.gr, x.li ? quelle(x.li) : ''].filter(Boolean).join(', '))}</span></button>`; }).join('')}</div>` : `<section class="karte s">${S.rezepte.length ? 'Nichts gefunden.' : 'Noch leer. Füg einen Link ein, hol deine Sammlung oder richte das Teilen ein.'}</section>`}
${V.rkl ? `<section class="karte s" role="status">${esc(V.rkl)}</section>` : `<label class="breit fl">Sammlung aus Recipe Keeper holen<input type="file" id="rkf" accept=".zip,.html,application/zip,text/html"></label>`}<section class="karte dicht">${zeile('auf:teilen', 'handy', 'orange', 'Direkt aus Instagram', 'Einmal einrichten, dann einfach teilen')}</section>`);
  },
  rezept(id) {
    const x = ob('rezepte', id), p = 'rezepte.' + id; if (!x) return seite('Rezept', ''); ['por', 'zeit', 'kc', 'pr'].forEach((f) => { if (x[f] == null) x[f] = ''; }); const u = x.foto && fotoUrl(x.foto), po = rzPor(x), f = rzFaktor(x), sch = rzSchritte(x.sch), lesbar = sch.length > 1, weg_ = V.rs && V.rs.id === id ? V.rs.l : []; let nr = 0;
    return bseite('kochen', x.t, `${u ? `<img class="foto rzf" style="margin:0" src="${u}" alt="">` : ''}${/^https?:/.test(x.li) ? `<a class="breit" target="_blank" rel="noopener" href="${esc(x.li)}">Bei ${esc(quelle(x.li))} ansehen</a>` : ''}
<section class="karte dicht">${schalter(p, 'will', RWILL)}</section>
${!x.zut.length && !x.sch ? `<section class="karte form"><label class="fe" for="rzt">Rezepttext<textarea id="rzt" style="min-height:130px" placeholder="Kopier die Beschreibung aus Instagram hier rein. Zutaten und Schritte sortiere ich."></textarea></label><button class="ja" data-a="rztext:${id}">Übernehmen</button></section>` : ''}
${kopf('Zutaten')}${po && x.zut.length ? `<div class="amt rzp"><button class="rund" data-a="rzpor:${id}~-1" aria-label="Weniger">−</button><b>Für ${rzFuer(x)} ${esc(po.w)}</b><button class="rund" data-a="rzpor:${id}~1" aria-label="Mehr">+</button></div>` : ''}${x.zut.length ? `<section class="karte dicht">${x.zut.map((z, i) => z.kopf ? `<div class="zl rzh"><b>${esc(z.t)}</b></div>` : `<div class="zl"><span class="zt ${z.done ? 'durch' : ''}">${esc(rzMal(z.t, f))}</span><button class="link klein" data-a="rzzweg:${id}~${i}">Weg</button>${kreis(`rzz:${id}~${i}`, z.done, z.t + ' ist da')}</div>`).join('')}</section>` : ''}${zeileNeu('rzz', 'rzzneu/' + id, 'Zutat, zum Beispiel 200 g Linsen')}
${lesbar ? kopf('Zubereitung') + `<section class="karte dicht rzs">${sch.map((z, i) => rzTitel(z) ? `<div class="zl rzh"><b>${esc(z.slice(0, -1))}</b></div>` : `<button class="zl" data-a="rzschritt:${id}~${i}" aria-pressed="${weg_.includes(i)}"><span class="rzn">${++nr}</span><span class="zt ${weg_.includes(i) ? 'durch' : ''}">${esc(z)}</span></button>`).join('')}</section>` : notiz(p, 'sch', 'Zubereitung', 'Schritt für Schritt oder nur das Wichtigste')}<button class="breit" data-a="rzmonat:${id}">Koche ich im ${KMON[kNun()]}</button><button class="ja" data-a="rzgekocht:${id}">${x.k ? 'Nochmal gekocht' : 'Gekocht'}</button>${x.kc ? `<button class="breit" data-a="rzess:${id}">Eine Portion gegessen, ${komma(x.kc)} kcal</button>` : ''}${x.k ? `<section class="karte"><b>Wie war’s?</b><div class="s">Zuletzt ${esc(datum(x.k))}</div>${sterne(p, 'st')}</section>` : ''}${notiz(p, 'n', 'Notizen', 'Was du ändern würdest')}${fotoTeil(p, x)}
<details class="karte"><summary>Angaben ändern</summary><div class="form" style="margin-top:12px">${an(p, 't', 'Name')}${an(p, 'li', 'Link', '', 'inputmode="url"')}<div class="fe">Art${chips(`sw:${p}.gr`, [['', 'Keine'], ...RGR.map((g) => [g, g]), ...(x.gr && !RGR.includes(x.gr) ? [[x.gr, x.gr]] : [])], x.gr)}</div>${an(p, 'por', 'Portionen')}<div class="zwei-f">${an(p, 'zeit', 'Minuten', 'z')}${an(p, 'kc', 'kcal pro Portion', 'z')}</div>${lesbar ? notiz(p, 'sch', 'Zubereitung, ein Schritt pro Zeile', '') : ''}</div></details>${wegKnopf('rezeptweg', id, 'Rezept löschen')}`, esc(rzMeta(x)));
  }
});
Object.assign(AKT, {
  rzwalle() { V.rg = RWILL; V.rq = ''; AKT.auf('rezepte'); },
  rzpor(z) { const [id, d] = z.split('~'), x = ob('rezepte', id); V.rp = { id, n: Math.max(1, Math.min(40, rzFuer(x) + +d)) }; zeig(); },
  rzschritt(z) { const [id, i] = z.split('~'), l = V.rs && V.rs.id === id ? V.rs.l : []; V.rs = { id, l: l.includes(+i) ? l.filter((q) => q !== +i) : [...l, +i] }; buzz(); zeig(); },
  rzess(id) { const x = ob('rezepte', id); esNeu([{ name: x.t, kcal: +x.kc, protein: +x.pr || 0 }], heuteK()); }
});

// ---- Recipe Keeper: ZIP lesen, Rezepte herauslösen
async function zipLies(datei) {
  const b = await datei.arrayBuffer(), v = new DataView(b), r = new Map(); let e = b.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('kein ZIP');
  const MAX = 0xFFFFFFFF, g8 = (q) => Number(v.getBigUint64(q, true)); let p = v.getUint32(e + 16, true), zahl = v.getUint16(e + 10, true); if ((p === MAX || zahl === 0xFFFF) && e > 20 && v.getUint32(e - 20, true) === 0x07064b50) { const q = g8(e - 12); zahl = g8(q + 32); p = g8(q + 48); }
  for (let i = zahl; i > 0 && v.getUint32(p, true) === 0x02014b50; i--) {
    const art = v.getUint16(p + 10, true), n = v.getUint16(p + 28, true), ex = v.getUint16(p + 30, true), ko = v.getUint16(p + 32, true), name = new TextDecoder().decode(new Uint8Array(b, p + 46, n));
    let gr = v.getUint32(p + 20, true), o = v.getUint32(p + 42, true); if (gr === MAX || o === MAX || v.getUint32(p + 24, true) === MAX) for (let q = p + 46 + n, bis = q + ex; q + 4 <= bis; q += 4 + v.getUint16(q + 2, true)) { if (v.getUint16(q, true) !== 1) continue; let w = q + 4; if (v.getUint32(p + 24, true) === MAX) w += 8; if (gr === MAX) { gr = g8(w); w += 8; } if (o === MAX) o = g8(w); break; } // große Schreibweise (ZIP64)
    r.set(name.replace(/\\/g, '/'), async () => { const a = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), roh = new Blob([new Uint8Array(b, a, gr)]); return art ? new Response(roh.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob() : roh; }); p += 46 + n + ex + ko;
  } return r;
}
const rkKlein = new Set(['mit', 'und', 'in', 'im', 'aus', 'dem', 'der', 'den', 'die', 'das', 'auf', 'vom', 'von', 'nach', 'oder', 'à', 'e', 'al', 'alla']), rkTitel = (t) => /[a-zäöüß]/.test(t) || !/[A-ZÄÖÜ]{4}/.test(t) ? t : t.toLowerCase().split(' ').map((w, i) => i && rkKlein.has(w) ? w : wGross(w)).join(' ');
const rkMin = (t) => { const m = String(t || '').match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/); return m ? (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
/* macht aus der Exportseite eine Liste von Rezepten, Bilder nur als Dateinamen */
function rkLies(html) {
  const sauber = (t) => String(t || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('.recipe-details')].map((d) => {
    const g = (n) => d.querySelector(`[itemprop="${n}"]`), t = (n) => sauber(g(n) && g(n).textContent), c = (n) => (g(n) && g(n).getAttribute('content')) || '', ab = (n) => g(n) ? [...g(n).querySelectorAll('p')].map((q) => sauber(q.textContent)) : [];
    const roh = ab('recipeIngredients'), teile = roh.includes(''), a = g('recipeSource') && g('recipeSource').querySelector('a'), q = (a && a.getAttribute('href')) || t('recipeSource'), je = c('recipeNutServingSize'), x = REZEPT(rkTitel(t('name')) || 'Ohne Namen', /^https?:/.test(q) ? q : '');
    x.zut = roh.map((z, i) => ({ z, k: /^.{2,45}:$/.test(z) || (teile && z.length < 40 && !/[\d½¼¾⅓⅔]/.test(z) && (!i || !roh[i - 1]) && !!roh[i + 1]) })).filter((y) => y.z).map(({ z, k }) => k ? { t: wGross(z.replace(/:$/, '')), done: false, kopf: true } : { t: z.replace(/^(?:g|ml|EL|TL|kg)\s+(?=[A-ZÄÖÜ])/, ''), done: false });
    x.sch = ab('recipeDirections').filter((z) => z.replace(/^\d+[.)]\s*/, '')).join('\n'); if (!x.zut.length && x.sch) { const r = rezeptLies(x.sch); if (r.zut.length) { x.zut = r.zut; x.sch = r.sch; } }
    x.gr = t('recipeCourse').split(',')[0].trim(); x.por = t('recipeYield') || ((d.textContent.match(/für (\d+ Portionen)/) || [])[1] || ''); if (!/[a-zäöü]/.test(x.por)) x.por = x.por.replace(/[A-ZÄÖÜ]{3,}/, (w) => wGross(w.toLowerCase())); x.zeit = rkMin(c('prepTime')) + rkMin(c('cookTime')) || ''; x.st = Math.min(5, +c('recipeRating') || 0); x.n = [t('recipeNotes'), q && !x.li ? 'Quelle: ' + q : ''].filter(Boolean).join('\n');
    if (+c('recipeNutCalories') && !/^\s*100\s*g/i.test(je)) { x.kc = Math.round(+c('recipeNutCalories')); x.pr = +c('recipeNutProtein') || ''; }
    return { x, fotos: [...new Set([...d.querySelectorAll('img')].map((i) => i.getAttribute('src')))] };
  });
}
/* wie weiß ein Bild ist: Bildschirmfotos vom Rezepttext sollen nicht aufs Kärtchen */
const rkWeiss = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const k = c.getContext('2d'); k.drawImage(i, 0, 0, 32, 32); const p = k.getImageData(0, 0, 32, 32).data; let n = 0; for (let j = 0; j < p.length; j += 4) if (p[j] > 238 && p[j + 1] > 238 && p[j + 2] > 238) n++; ok(n / 1024); }; i.onerror = () => ok(1); i.src = u; });
async function rkHol(datei) {
  if (V.rkl) return; V.rkl = 'Ich lese deine Sammlung …'; zeig(); let neu_ = 0, voll = 0, bild = 0; const dazu = [];
  try {
    const z = /\.html?$/i.test(datei.name) ? null : await zipLies(datei), seite_ = z ? [...z.keys()].find((n) => /(^|\/)recipes\.html$/i.test(n)) || [...z.keys()].find((n) => /\.html?$/i.test(n)) : '', html = await (z ? z.get(seite_)() : datei).then((b) => b.text()), l = rkLies(html); if (!l.length) throw new Error('keine Rezepte');
    for (let i = 0; i < l.length; i++) {
      const { x, fotos: fo } = l[i]; V.rkl = `Rezept ${i + 1} von ${l.length}`; if (i % 4 === 0) zeig();
      let ziel = S.rezepte.find((y) => (x.li && y.li === x.li) || fold(y.t).trim() === fold(x.t).trim()); if (ziel && (ziel.zut.length || ziel.sch)) continue;
      if (ziel) { voll++; const { id, t, foto, st, k } = ziel; Object.assign(ziel, x, { id, t: /^Von /.test(t) ? x.t : t, foto, st: st || x.st, k }); } else { ziel = x; x.id += i; dazu.push(x); neu_++; }
      if (ziel.foto || !z) continue; let best = null; for (const n of fo.slice(0, 4)) { const h = z.get(n); if (!h) continue; try { const u = await verkleinert(new Blob([await h()], { type: 'image/jpeg' })), w = fo.length > 1 ? await rkWeiss(u) : 0; if (!best || w < best.w - .1) best = { u, w }; } catch (e) { console.warn('Bild', n, e); } }
      if (best && !(best.w > .75)) { const id = Date.now() * 100 + i; fotos[id] = best.u; if (sp) await sp.fotoNeu(id, best.u); ziel.foto = id; bild++; }
    }
    S.rezepte.unshift(...dazu); V.rkl = ''; gespeichert();
    sag(neu_ || voll ? `${mz(neu_ + voll, 'Ein Rezept ist', 'Rezepte sind')} drin${bild ? `, ${bild} mit Foto` : ''}` : 'Die hast du alle schon', dazu.length ? () => { dazu.forEach((x) => { const i = S.rezepte.indexOf(x); if (i >= 0) S.rezepte.splice(i, 1); if (x.foto && sp) sp.fotoWeg(x.foto); }); } : null);
  } catch (e) { console.warn('Recipe Keeper', e); if (dazu.length) S.rezepte.unshift(...dazu); V.rkl = ''; gespeichert(); sag(dazu.length ? `Nur ${dazu.length} Rezepte geschafft, probier’s nochmal` : 'Damit kann ich nichts anfangen. Nimm den Export aus Recipe Keeper als ZIP'); }
}
document.addEventListener('change', (e) => { const t = e.target; if (t.id === 'rkf' && t.files[0]) rkHol(t.files[0]); });
/* mit Name bleibt man auf der Seite, bei einem Link geht das Rezept auf, damit man den Text einfügen kann */
FORM.rzwill = () => { const t = wert('rzw'); if (!t) return; const u = linkIn(t), n = t.replace(u, '').trim(), da = S.rezepte.find((y) => u ? y.li === u : fold(y.t).trim() === fold(n)); $('rzw').value = ''; if (da) { const alt = da.will; da.will = true; gespeichert(); sag(da.t + ' ist vorgemerkt', () => { da.will = alt; }); return; } const x = { ...REZEPT(n || 'Von ' + quelle(u), u), will: true }; schonDa('rezepte', x); if (u) { AKT.auf('rezept/' + x.id); return; } sag('Gemerkt', wraus(S.rezepte, x)); $('rzw').focus(); };
