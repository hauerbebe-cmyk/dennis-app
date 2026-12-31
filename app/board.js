/* Vision Board als geklebte Collage: Punktpapier, Fotos, Klebeband, Handschrift.
   S.vision: { id, t: Satz, foto?, a?: Bildbeschreibung ohne Satz, col, gr }. Die Reihenfolge der Einträge ist die Reihenfolge auf dem Papier.
   Maße in cqw, also in Prozent der Papierbreite, dadurch sieht es auf jedem Gerät gleich aus. */
'use strict';
const VBF = ['#33405C', '#3E6B6F', '#B8735A', '#C2A44A', '#6B6E3E', '#6E4A5C'];
/* fester Zufall aus der Kennung, damit nichts beim Neuzeichnen springt */
const vbZ = (id, n) => { let h = 7 + n * 131; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const vbDreh = (id, n) => ((vbZ(id, n) % 27) - 13) / 10;
const vbKritzel = [
  '<svg viewBox="0 0 60 40"><path d="M4 26c5-14 9-14 10-3s6 9 10-4 9-12 10-2 5 9 9-2 7-9 11-5"/></svg>',
  '<svg viewBox="0 0 60 40"><path class="v" d="M8 30L2 12l12 12zM22 24L22 4l8 18zM38 25L50 8l-3 18z"/></svg>',
  '<svg viewBox="0 0 60 40"><path class="v" d="M6 20a3 3 0 1 0 6 0 3 3 0 1 0-6 0M18 20a3 3 0 1 0 6 0 3 3 0 1 0-6 0M30 20a3 3 0 1 0 6 0 3 3 0 1 0-6 0M42 20a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/></svg>',
  '<svg viewBox="0 0 60 40"><path d="M30 38C30 24 28 14 34 3M31 28c-9 1-14-3-16-9 8-1 14 2 16 9zM30.500 20c8 1 13-2 16-8-8-2-14 1-16 8zM31 13c-6 0-10-3-12-8 7-1 11 2 12 8z"/></svg>',
  '<svg viewBox="0 0 60 40"><path d="M30 6l4 9.500 10 .8-7.700 6.700 2.400 10L30 27.500 21.300 33l2.400-10L16 16.300l10-.8z"/></svg>'
].map((s) => s.replace('<svg', '<svg aria-hidden="true"'));
const vbK = (n, l, t, w, r) => `<i class="vbk" style="left:${l}cqw;top:${t}cqw;width:${w}cqw;rotate:${r || 0}deg">${vbKritzel[n % vbKritzel.length]}</i>`;
const vbBand = (id, n, l, t, w, r) => `<i class="vbb b${vbZ(id, n) % 4}" style="left:${l}cqw;top:${t}cqw;width:${w}cqw;rotate:${r}deg;--f:${VBF[vbZ(id, n + 3) % VBF.length]}"></i>`;
const vbKasten = (x, l, t, w, h, r, k, inhalt) => `<button class="${k}" data-a="auf:visionb/${x.id}" aria-label="${esc(x.t || x.a || 'Bild')}" style="left:${l}cqw;top:${t}cqw;width:${w}cqw;height:${h}cqw;rotate:${r}deg;--f:${VBF.filter((_, i) => i !== 3)[vbZ(x.id, 5) % 5]}">${inhalt}</button>`;
const vbFoto = (x, l, t, w, h) => { const u = fotoUrl(x.foto); return vbKasten(x, l, t, w, h, vbDreh(x.id, 1), 'vbf', u ? `<img src="${u}" alt="">` : ''); };
/* größte Schrift, bei der alle Wörter in die Fläche passen: Umbruch wird mit mittleren Buchstabenbreiten nachgerechnet */
const vbGross = (t, w, h, f, lh, max) => { const l = t.split(/\s+/).map((q) => q.length); for (let g = max; g > 3; g -= .25) { const b = Math.floor(w / (g * f)); if (Math.max(...l) > b) continue; let z = 1, c = 0; l.forEach((q) => { if (c && c + 1 + q > b) { z++; c = q; } else c += (c ? 1 : 0) + q; }); if (z * g * lh <= h) return g; } return 3; };
const vbText = (x, l, t, w, h, stil) => { const [f, lh, max, p] = [[.46, 1.05, 14, 1], [.56, 1.5, 6.6, 4], [.7, 1.12, 9.5, 3.5], [.46, 1.08, 11, 3]][stil]; return vbKasten(x, l, t, w, h, vbDreh(x.id, 2) * .8, 'vbt s' + stil, `<span style="font-size:${vbGross(x.t, w - 2 * p, h - (stil ? 4 : 0), f, lh, max).toFixed(2)}cqw">${esc(x.t)}</span>`); };
const vbTitel = () => { const d = new Date(); return `<div class="vbr" style="height:27cqw"><div class="vbj">${d.getFullYear() + (d.getMonth() === 11 ? 1 : 0)}</div><div class="vbu">vision board</div>${vbK(1, 77, 1, 13, 20)}${vbK(0, 5, 15, 13, -14)}${vbK(2, 80, 18, 11, 0)}</div>`; };
/* Zeilen: zwei Ziele mit Bild, abwechselnd links und rechts groß; ein breites; drei kleine Bilder; zwei Zettel */
const vbReihe = {
  zwei(a, b, links, n) {
    const m = (l, w) => links ? l : 100 - l - w; return `<div class="vbr" style="height:80cqw">${vbFoto(a, m(0, 57), 0, 57, 53)}${vbText(b, m(60, 40), 1, 40, 27, 1 + n % 3)}${vbFoto(b, m(59.5, 40.5), 30, 40.5, 48.5)}${vbText(a, m(1, 55), 56, 55, 22, n % 2 ? 2 : 0)}${vbBand(a.id, 1, m(-3, 17), 1.5, 17, links ? -38 : 38)}${vbBand(b.id, 2, m(52, 17), 28, 17, links ? 14 : -14)}${vbK(n, m(47, 11), 71, 11, links ? 8 : -8)}</div>`;
  },
  breit(a, n) { return `<div class="vbr" style="height:58cqw">${vbFoto(a, 0, 0, 100, 53)}${vbText(a, n % 2 ? 40 : 5, 39, 55, 17, 3)}${vbBand(a.id, 1, -3, 2, 18, -36)}${vbBand(a.id, 4, 85, 2, 18, 36)}</div>`; },
  klein(l, n) { const w = l.length === 3 ? 31.6 : 48.4, h = l.length === 3 ? 38 : 40; return `<div class="vbr" style="height:${h + 3}cqw">${l.map((x, i) => vbFoto(x, i * (w + (l.length === 3 ? 2.6 : 3.2)), i % 2 ? 1.5 : 0, w, h)).join('')}${vbBand(l[0].id, 6, w - 7, h / 3, 17, 82)}${l[2] ? vbBand(l[2].id, 7, 2 * w - 3.5, h * .55, 15, 96) : ''}</div>`; },
  zettel(l, n) { const w = l.length === 2 ? 48.5 : 72; return `<div class="vbr" style="height:33cqw">${l.map((x, i) => vbText(x, l.length === 2 ? i * 51.5 : 14, i * 1.5, w, 29, 1 + (n + i) % 3)).join('')}${vbBand(l[0].id, 8, l.length === 2 ? 41 : 40, 0, 18, -8)}${l.length === 1 ? vbK(n, 0, 9, 12, 0) + vbK(n + 1, 88, 9, 12, 0) : ''}</div>`; }
};
function vbBoard() {
  const z = S.vision.filter((x) => x.foto && x.t), s = S.vision.filter((x) => x.foto && !x.t), t = S.vision.filter((x) => !x.foto && x.t), r = []; let n = 0;
  const klein = () => { if (!s.length) return; const k = s.length === 1 || s.length === 2 || s.length === 4 ? Math.min(2, s.length) : 3; if (k === 1) { r.push(`<div class="vbr" style="height:56cqw">${vbFoto(s[0], 0, 0, 100, 53)}${vbBand(s[0].id, 1, 41, -3, 18, -4)}</div>`); s.shift(); } else r.push(vbReihe.klein(s.splice(0, k), n)); };
  while (z.length || s.length || t.length) {
    if (z.length >= 2 && !(z.length === 3 && n)) r.push(vbReihe.zwei(z.shift(), z.shift(), n % 2 === 0, n)); else if (z.length) r.push(vbReihe.breit(z.shift(), n)); else if (!s.length) { r.push(vbReihe.zettel(t.splice(0, 2), n)); if (!r.titel) { r.titel = 1; r.push(vbTitel()); } n++; continue; }
    if (!r.titel) { r.titel = 1; r.push(vbTitel()); } if (n % 2 === 0 || !z.length) klein(); if (t.length) r.push(vbReihe.zettel(t.splice(0, 2), n)); n++;
  }
  return `<div class="vbp"><div class="vbi">${r.join('')}</div></div>`;
}
SICHT.vision = () => bseite('vision', 'Vision Board', `${S.vision.length ? vbBoard() : '<section class="karte s">Bilder und Sätze, die dir zeigen, wo du hinwillst. Screenshots gehen auch.</section>'}<label class="ja fl">Bilder dazu<input type="file" id="vf" accept="image/*" multiple></label>${zeileNeu('vt', 'visionneu', 'Oder ein Satz, der dich antreibt')}<div class="s lp">Tipp auf ein Bild oder einen Zettel, um ihn zu ändern, das Foto zu tauschen oder ihn nach vorn zu holen.</div>`);
SICHT.visionb = (id) => { const x = ob('vision', id), p = 'vision.' + id; if (!x) return bseite('vision', 'Vision Board', '<section class="karte s">Das hängt nicht mehr am Board.</section>'); return bseite('vision', 'Vision Board', `${notiz(p, 't', x.foto ? 'Satz dazu, darf auch leer sein' : 'Dein Satz', '')}${fotoTeil(p, x)}<button class="breit" data-a="visionvor:${id}">Ganz nach vorn</button>${wegKnopf('visionweg', id, 'Vom Board nehmen')}`); };
