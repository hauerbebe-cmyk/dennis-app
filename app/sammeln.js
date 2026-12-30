/* Sammlung: Fundstücke aus der Fokuszeit. Jede Fokuszeit bringt etwas, das noch fehlt, Doppelte gibt es nicht.
   S.sammel: d = { Kennung: Datum }, pack = noch nicht umgedreht, ort = wohin er am liebsten geht.
   Kennung = Kürzel des Satzes + Platz in der Liste. Deshalb: neue Stücke immer nur hinten anhängen, nie umsortieren. * selten, ** sehr selten. */
'use strict';
const SORTE = [['wald', 'Wald'], ['wasser', 'Am Wasser'], ['koeln', 'Köln'], ['stadion', 'Stadion'], ['floh', 'Flohmarkt'], ['kueche', 'Küche'], ['nacht', 'Nachthimmel'], ['tage', 'Besondere Tage']];
const SR = ['', 'Selten', 'Sehr selten'];
const szick = (s) => zufallK('s' + s), P_ = (d, f, x) => `<path d="${d}" fill="${f}" ${x || ''}/>`, K_ = (x, y, r, f, z) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${z || ''}/>`, L_ = (d, f, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w || 1.5}" stroke-linecap="round" stroke-linejoin="round"/>`, R_ = (x, y, w, h, f, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${f}"/>`;
const sIcon = (n, x, y, g, f, w) => `<g transform="translate(${x - g / 2} ${y - g / 2}) scale(${g / 24})" fill="none" stroke="${f}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round">${BILD[n] || BILD.stern}</g>`;
/* Zeichner. Alles liegt auf 64 mal 64. */
const MAL = {
  pilz: (c, s, d, h = '#EFE4CF') => s === '1' ? P_('M9 19q23 9 46 0-9 13-14 36H26Q22 32 9 19z', c) + L_('M20 25q7 12 9 28M44 25q-6 12-8 28M32 26v27', d || '#B8791F', 1.6) : s === '2' ? P_('M26 36h12l3 20q-9 3-18 0z', h) + `<ellipse cx="32" cy="24" rx="12" ry="17" fill="${c}"/>` + [[27, 16], [36, 17], [31, 24], [25, 27], [38, 28], [32, 34]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.600" ry="3.400" fill="${d}"/>`).join('') : s === '3' ? [[18, 38, .62], [45, 40, .58], [32, 30, .9]].map(([x, y, k]) => `<g transform="translate(${x - 32 * k} ${y - 24 * k}) scale(${k})">${P_('M27 34h10l2 22q-7 3-14 0z', h)}${P_('M12 36q2-20 20-20t20 20z', c)}</g>`).join('') : P_('M25 34h14l3 21q-10 4-20 0z', h) + P_('M7 37Q9 11 32 11t25 26q-25 6-50 0z', c) + P_('M12 32q3-16 17-19-9 6-11 20z', '#fff', 'opacity=".22"') + (d ? [[20, 25, 3], [31, 19, 3.6], [43, 24, 3], [28, 31, 2.5], [39, 33, 2.8], [50, 33, 2]].map(([x, y, r]) => K_(x, y, r, d)).join('') : ''),
  blatt: (s, c, d) => ({
    0: () => P_('M32 6Q52 24 32 54 12 24 32 6z', c) + L_('M32 12v47M32 24l8-6M32 24l-8-6M32 34l9-7M32 34l-9-7M32 44l7-6M32 44l-7-6', d),
    1: () => P_('M32 5l5 12 8-4-2 11 13-3-5 9 7 5-14 8 2 7-13-3-1 6-1-6-13 3 2-7-14-8 7-5-5-9 13 3-2-11 8 4z', c) + L_('M32 14v46M32 44L15 33M32 44l17-11M32 36l-9-12M32 36l9-12', d),
    2: () => P_('M32 5q8 3 6 9 9 0 7 8 8 3 3 10 6 6-2 10-1 8-10 7l-4 4-4-4q-9 1-10-7-8-4-2-10-5-7 3-10-2-8 7-8-2-6 6-9z', c) + L_('M32 12v48M32 26l8-5M32 26l-8-5M32 38l10-6M32 38l-10-6', d),
    3: () => P_('M32 42Q8 40 6 20q12-12 24-8l2 12 2-12q12-4 24 8-2 20-26 22z', c) + L_('M32 42v18M32 42L12 22M32 42L22 16M32 42l20-20M32 42l10-26', d, 1.1),
    4: () => L_('M32 8v52', d, 2) + [[14], [25], [36], [47]].map(([y]) => `<ellipse cx="21" cy="${y}" rx="10" ry="4.300" fill="${c}" transform="rotate(18 21 ${y})"/><ellipse cx="43" cy="${y}" rx="10" ry="4.300" fill="${c}" transform="rotate(-18 43 ${y})"/>`).join('') + `<ellipse cx="32" cy="8" rx="4.300" ry="7" fill="${c}"/>`,
    5: () => [-72, -40, 0, 40, 72].map((a) => `<path d="M32 42q-9-20 0-36 9 16 0 36z" fill="${c}" transform="rotate(${a} 32 42)"/>`).join('') + L_('M32 42v18M32 42V12M32 42l12-24M32 42L20 18', d, 1.2),
    6: () => P_('M32 54Q6 38 10 22 14 8 32 17q18-9 22 5 4 16-22 32z', c) + L_('M32 20v40M32 32l11-8M32 32l-11-8M32 42l9-7M32 42l-9-7', d),
    7: () => P_('M50 6Q48 40 14 56 14 24 50 6z', c) + L_('M47 11Q34 34 10 60M36 24l-2 12M28 33l-2 11', d)
  })[s](),
  vogel: (k, b, f, h, s = '#3A332C', x = '') => L_('M29 50v8M36 50v8M26 58h6M33 58h6', '#7A5A3C', 1.8) + P_('M44 38l16 9-4 3-15-3z', f) + P_('M14 24q2-14 15-13 11 1 14 13 6 8 3 17-5 11-17 11-14 0-15-15z', k) + P_('M15 30q1 21 15 22 9 0 10-9-3-12-17-16z', b) + P_('M28 28q15 0 19 16-14 4-19-16z', f) + P_('M14 24q2-14 15-13 9 1 12 9-14 8-27 4z', h) + (x.includes('w') ? P_('M20 21q7 6 14 1-3 8-12 6z', '#F4F1EA') : '') + (x.includes('h') ? P_('M24 12l3-8 6 8z', h) : '') + P_('M15 19L5 22l10 3z', s) + K_(22, 19, 2, '#16120E') + K_(21.4, 18.400, .7, '#fff'),
  falter: (a, b, m = '', d = '#2A211C') => { const o = 'M31 30Q12 4 5 12q-5 8 4 18 9 7 22 3z', u = 'M31 33Q14 30 12 42q0 13 10 12 8-2 10-18z', x = { p: K_(13, 18, 4.5, b) + K_(13, 18, 2, d) + K_(20, 45, 3.6, b) + K_(20, 45, 1.600, d), r: L_('M31 30Q12 4 5 12q-5 8 4 18', b, 3.5) + L_('M12 42q0 13 10 12', b, 3.5), s: L_('M12 13l9 14M20 14l6 13M9 22l12 8M17 40l3 10', b, 2.6), k: [[10, 15], [17, 19], [12, 24], [22, 25], [18, 41], [23, 47]].map(([p, q]) => R_(p - 2, q - 2, 4.500, 4.500, b, 1)).join(''), f: P_('M5 12q4-4 11 2-3 7-10 6-3-4-1-8z', b), '': '' }[m], w = P_(o, a) + P_(u, a) + x; return w + `<g transform="translate(64 0) scale(-1 1)">${w}</g>` + `<ellipse cx="32" cy="35" rx="2.600" ry="15" fill="${d}"/>` + L_('M31 21q-3-9-8-12M33 21q3-9 8-12', d, 1.3); },
  fisch: (l, h, c, b, f, m = '') => { l = +l; h = +h; const x = 30 - l, y = 32; return P_(`M${30 + l * .8} 32l${12} ${-h * .9}q-4 ${h * .9} 0 ${h * 1.8}z`, f) + P_(`M26 ${y - h * .85}q10 ${-h * .8} 16 ${h * .3}z`, f) + P_(`M${x} 32Q${30 - l * .4} ${y - h * 1.35} ${32 + l * .9} 31v2Q${30 - l * .4} ${y + h * 1.35} ${x} 32z`, c) + P_(`M${x + 1} 33Q${30 - l * .4} ${y + h * 1.35} ${32 + l * .9} 33q${-l} ${h * .4} ${-l * 1.9} 0z`, b) + (m.includes('s') ? [0, 1, 2, 3].map((i) => L_(`M${24 + i * 6} ${y - h * (.62 - i * .1)}q-2 ${h * .5} 0 ${h * .8}`, f, 2.4)).join('') : '') + (m.includes('p') ? [[22, -3], [28, -5], [34, -3], [40, -2], [31, 1]].map(([p, q]) => K_(p, y + q, 1.500, f)).join('') : '') + (m.includes('b') ? L_(`M${x + 1} 33q-3 5-1 10M${x + 3} 34q0 5 3 9`, f, 1.400) : '') + K_(x + 7, 30, 1.9, '#fff') + K_(x + 6.600, 30, 1, '#141414'); },
  schiff: (c, x) => { const W = '#EDE7DA', F = '#9CC4D8', rumpf = P_('M5 40h54l-7 13H13z', c), welle = L_('M3 56q5-4 10 0t10 0 10 0 10 0 10 0 8-1', '#5E93AE', 2.4); return ({ a: () => R_(14, 29, 32, 11, W, 1) + [18, 25, 32, 39].map((q) => R_(q, 32, 4, 4, F)).join('') + R_(22, 20, 14, 9, W, 1), b: () => [[10, '#B7452F'], [21, '#3B6E8C'], [32, '#D39A3A']].map(([q, f]) => R_(q, 30, 10, 10, f)).join('') + R_(15, 20, 10, 10, '#4E7C58') + R_(26, 20, 10, 10, '#8A5A7A') + R_(46, 24, 8, 16, W, 1), c: () => R_(8, 34, 34, 6, '#6B5B4A', 1) + R_(45, 26, 9, 14, W, 1) + R_(47, 29, 5, 4, F), d: () => R_(24, 24, 16, 16, W, 2) + R_(27, 27, 10, 6, F) + R_(42, 18, 6, 22, '#33363F') + R_(42, 21, 6, 4, '#C7302E'), e: () => L_('M31 40V8', '#6B4E3A', 2.4) + P_('M33 9q17 12 18 27H33z', W) + P_('M29 14Q16 24 14 36h15z', '#D8CDB8'), f: () => [18, 28, 38].map((q) => K_(q, 32, 3.4, '#D9A784') + R_(q - 3, 34, 6, 7, '#C7302E', 2) + L_(`M${q} 38l9 16`, '#D8C9A8', 1.8)).join(''), g: () => R_(12, 26, 38, 14, '#7A4A3A', 1) + P_('M9 27l5-8h34l5 8z', '#4A3A3E') + R_(17, 30, 6, 6, '#FFD796') + R_(28, 30, 6, 10, '#3A2A24') + R_(39, 30, 6, 6, '#FFD796'), h: () => R_(16, 30, 26, 10, W, 1) + K_(48, 38, 9, '#A33A2E') + K_(48, 38, 3, W) + L_('M48 29v18M39 38h18', W, 1.600) + R_(22, 14, 5, 16, '#33363F'), i: () => R_(22, 28, 20, 12, W, 2) + R_(25, 31, 14, 4, F) + L_('M44 28q8-14 12-10', '#8CC3E0', 3) + R_(30, 20, 3, 8, '#33363F'), j: () => R_(20, 30, 22, 10, W, 2) + R_(23, 32, 16, 4, F) + R_(28, 25, 7, 4, '#3D7BE0', 1), k: () => L_('M32 40V9', '#6B4E3A', 2.600) + P_('M14 13q18 5 36 0v19q-18 6-36 0z', W) + P_('M20 14.500v19M28 16v19M36 16v19M44 14.500v19', '#C7302E', 'stroke="#C7302E" stroke-width="3.500"') + P_('M59 40q5-9-1-15l-3 3q3 6-2 12z', c), l: () => '', m: () => R_(10, 32, 40, 8, W, 1) + R_(14, 24, 28, 8, W, 1) + R_(18, 17, 16, 7, W, 1) + [16, 23, 30, 37].map((q) => R_(q, 26, 4, 3, F)).join('') + [13, 20, 27, 34, 41].map((q) => R_(q, 34, 4, 3, F)).join('') + R_(36, 12, 5, 12, '#C7302E') })[x]() + (x === 'l' ? P_('M6 38h52L46 53H18z', '#F4F1EA') + P_('M20 38L32 16l12 22z', '#E3DFD4') + L_('M32 16v22M18 53l14-15 14 15', '#B9B4A8', 1.200) : rumpf) + welle; },
  stein: (c, b, m = '', id = 'x') => { const z = szick(id), p = fvieleck(32, 34, 24, 19, 10, z), q = p.map((v) => v.map((n) => n.toFixed(1)).join(',')).join(' '), i = 'st' + kurz(id); return `<clipPath id="${i}"><polygon points="${q}"/></clipPath><polygon points="${q}" fill="${c}"/><g clip-path="url(#${i})">${P_('M0 0h64v30Q30 18 0 36z', '#fff', 'opacity=".16"')}${m === 'b' ? [18, 26, 33, 41, 48].map((y, j) => L_(`M4 ${y}q14 ${j % 2 ? 7 : -7} 28 0t30 0`, b, 3 - (j % 2))).join('') : m === 'p' ? Array.from({ length: 22 }, () => K_(8 + z() * 48, 14 + z() * 40, 1 + z() * 1.800, b)).join('') : m === 'r' ? [15, 11, 7, 3].map((r, j) => `<ellipse cx="33" cy="34" rx="${r * 1.2}" ry="${r}" fill="${j % 2 ? c : b}"/>`).join('') : m === 'k' ? P_('M14 40l18-22 9 14-10 18z', b, 'opacity=".55"') + P_('M41 32l11-9 2 16z', b, 'opacity=".35"') : ''}</g>${m === 'l' ? `<ellipse cx="36" cy="32" rx="7" ry="6" fill="var(--fl)"/><ellipse cx="36" cy="32" rx="7" ry="6" fill="none" stroke="${b}" stroke-width="2"/>` : ''}`; },
  muschel: (s, c, d) => ({ f: () => P_('M32 54q-6 0-7-5Q4 34 8 20 16 8 32 8t24 12q4 14-17 29-1 5-7 5z', c) + L_('M32 50V10M30 49L20 12M34 49l10-37M28 48L11 20M36 48l17-28', d, 1.800), s: () => P_('M48 50Q20 60 12 40 8 20 26 14q18-3 22 12 2 13-11 15-10 0-10-9 1-7 8-6', c) + L_('M48 50Q20 60 12 40 8 20 26 14q18-3 22 12 2 13-11 15-10 0-10-9 1-7 8-6', d, 2.400), t: () => P_('M32 4l5 10q4 3 3 8 5 3 4 9 5 4 3 11 2 14-15 14T17 42q-2-7 3-11-1-6 4-9-1-5 3-8z', c) + L_('M27 14l10 2M24 22l16 3M20 32l24 4M18 43l28 3', d, 2.200), l: () => `<g transform="rotate(-35 32 32)">${R_(6, 25, 52, 14, c, 7)}${L_('M10 32h44M14 28h36M14 36h36', d, 1.300)}</g>`, x: () => P_('M32 4l7 18 19 1-15 12 6 19-17-11-17 11 6-19L6 23l19-1z', c, 'stroke="' + c + '" stroke-width="5" stroke-linejoin="round"') + [[32, 16], [32, 24], [20, 27], [44, 27], [26, 44], [38, 44], [32, 34]].map(([x, y]) => K_(x, y, 1.800, d)).join(''), i: () => K_(32, 34, 21, c) + [0, 1, 2, 3, 4].map((a) => `<g transform="rotate(${a * 72} 32 34)">${[20, 25, 30].map((y) => K_(30, y - 2, 1.300, d) + K_(34, y - 2, 1.300, d)).join('')}</g>`).join('') + K_(32, 34, 2.500, d), o: () => `<ellipse cx="32" cy="34" rx="24" ry="16" fill="${c}" transform="rotate(-14 32 34)"/>` + L_('M12 38q20-22 42-12M16 42q18-18 38-12M24 46q14-12 28-10', d, 1.600), k: () => `<ellipse cx="32" cy="34" rx="18" ry="23" fill="${c}"/>` + L_('M32 14v40M32 20h5M32 26h5M32 32h5M32 38h5M32 44h5', d, 2.200) })[s](),
  karte: (h, m, id) => { const g = { a: ['#8FBAD6', '#F2D2AD', '#E8A33F'], b: ['#33406B', '#D9857A', '#F4C38A'], c: ['#5FA3C7', '#CFE6EE', '#FBE7A8'], d: ['#18213F', '#3D4A78', '#EDE7D8'], e: ['#F0B36B', '#F7E2BC', '#D9603F'] }[h], z = szick(id), hs = (n, y, f) => Array.from({ length: n }, (_, i) => { const w = 44 / n, x = 10 + i * w, k = 9 + z() * 8, q = f || ['#B7634C', '#D9A35C', '#5F7F8C', '#8A9A6B', '#A9756B'][z() * 5 | 0]; return R_(x.toFixed(1), y - k, w - .8, k, q) + P_(`M${x} ${y - k}l${(w - .8) / 2}-5 ${(w - .8) / 2} 5z`, '#4A3F44') + R_(x + w * .3, y - k + 3, 2, 3, '#FFE2AE'); }).join('');
    const M = { h: () => hs(6, 46), t: () => hs(5, 46) + R_(38, 16, 3, 30, '#8C95A3') + `<ellipse cx="39.500" cy="21" rx="6" ry="2.500" fill="#6B7584"/>`, p: () => P_('M10 46q22-14 44-3v9H10z', '#6B9A5B') + [[18, 36, 6], [30, 32, 8], [44, 36, 7]].map(([x, y, r]) => R_(x - 1, y, 2, 11, '#5F4433') + K_(x, y, r, '#3F7A4A')).join(''), b: () => L_('M10 42h44', '#3F5468', 2.400) + L_('M10 42q11-18 22 0 11-18 22 0', '#3F5468', 2.200) + L_('M15 42v-6M21 42v-9M27 42v-6M37 42v-6M43 42v-9M49 42v-6', '#3F5468', 1), d: () => P_('M20 46V26l4-13 4 13v3h3v-3l4-13 4 13v20z', '#4A5060') + hs(6, 47).replace(/height="[\d.]+"/g, (s) => s), k: () => hs(5, 46) + R_(28, 22, 8, 24, '#C9BFA9') + P_('M27 22l5-12 5 12z', '#4F6B62'), f: () => R_(10, 38, 44, 8, '#7D8794') + L_('M18 38V20h14M44 38V18H32', '#C7302E', 2.400) + hs(3, 38, '#8A5F4E'), s: () => P_('M10 46V34q22-8 44 0v12z', '#D8D8D2') + P_('M10 34q22-8 44 0v4q-22-7-44 0z', '#C7302E') + [14, 24, 40, 50].map((x) => R_(x - 1, 22, 2, 14, '#8C95A3')).join(''), z: () => hs(6, 40) + R_(12, 40, 34, 8, '#C7302E', 2) + R_(15, 42, 28, 3, '#FFE2AE'), m: () => hs(5, 44) + [13, 25, 37].map((x, i) => P_(`M${x} 42h11l-2-5h-7z`, i % 2 ? '#C7302E' : '#EFE9DC') + R_(x + 1, 42, 9, 5, '#8A6844')).join('') }[m];
    return `<g transform="rotate(-3 32 32)">${R_(6, 8, 52, 46, '#F7F2E6', 2)}<svg x="9" y="11" width="46" height="36" viewBox="9 11 46 36">${R_(9, 11, 46, 36, g[0])}${P_('M9 28h46v19H9z', g[1])}${K_(47, 19, 4, g[2])}${M()}${R_(9, 46, 46, 4, '#5E8FA6')}</svg></g>`; },
  deckel: (c, f, i) => `<g>${P_(Array.from({ length: 42 }, (_, n) => { const a = n / 42 * Math.PI * 2, r = n % 2 ? 24 : 27; return `${n ? 'L' : 'M'}${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`; }).join('') + 'z', '#A8ADB5')}${K_(32, 32, 22.500, c)}${K_(32, 32, 19, 'none', `stroke="${f}" stroke-width="1.200" opacity=".7"`)}${sIcon(i, 32, 32, 23, f, 1.900)}${P_('M14 26q4-13 18-14-10 5-14 16z', '#fff', 'opacity=".25"')}</g>`,
  orden: (c, d, s, i) => P_('M20 4h9l5 20h-7z', c) + P_('M44 4h-9l-5 20h7z', d) + (s === 's' ? P_(Array.from({ length: 16 }, (_, n) => { const a = n / 16 * Math.PI * 2 - Math.PI / 2, r = n % 2 ? 13 : 20; return `${n ? 'L' : 'M'}${(32 + Math.cos(a) * r).toFixed(1)} ${(41 + Math.sin(a) * r).toFixed(1)}`; }).join('') + 'z', '#D9A441') : s === 'h' ? P_('M32 60Q10 46 14 32q4-10 18-4 14-6 18 4 4 14-18 28z', '#D9A441') : K_(32, 41, 19, '#D9A441')) + K_(32, 41, 12.500, c) + sIcon(i, 32, 41, 16, '#FFF6E2', 2.200),
  bahn: (c, s, m) => { const rad = [16, 26, 40, 50].map((x) => K_(x, 48, 3.600, '#2B2E36') + K_(x, 48, 1.300, '#9AA0AA')).join('') + L_('M2 52.500h60', '#7E7468', 2); return ({ t: () => R_(8, 20, 48, 26, c, 4) + R_(8, 36, 48, 4, s) + [12, 23, 34, 45].map((x) => R_(x, 24, 8, 9, '#CFE3EC', 1)).join('') + L_('M26 20l6-8 6 8M24 11h16', '#4A4D58', 1.600) + rad, z: () => P_('M4 44q4-20 20-24h36v24z', c) + P_('M4 44l2-5h54v5z', s) + P_('M13 32q5-7 11-8h4v8z', '#22303C') + [32, 41, 50].map((x) => R_(x, 25, 6, 6, '#CFE3EC', 1)).join('') + rad, d: () => R_(6, 26, 34, 14, c, 6) + R_(38, 16, 18, 27, c, 1) + R_(42, 20, 9, 9, '#FFE2AE') + R_(12, 14, 6, 13, '#2B2E36') + R_(10, 12, 10, 4, s) + R_(24, 20, 6, 7, s, 2) + K_(17, 47, 5, '#2B2E36') + K_(31, 47, 5, '#2B2E36') + K_(48, 47, 5, '#2B2E36') + K_(12, 8, 3, '#C9CED6') + K_(19, 5, 4, '#DDE1E7') + L_('M2 53h60', '#7E7468', 2), g: () => L_('M2 8h60', '#5A606C', 2) + L_('M32 8v12', '#5A606C', 3) + R_(13, 20, 38, 32, c, 9) + R_(17, 25, 13, 14, '#CFE3EC', 2) + R_(34, 25, 13, 14, '#CFE3EC', 2) + R_(13, 43, 38, 4, s), h: () => L_('M2 10h60', '#5A606C', 3) + R_(16, 10, 4, 8, '#5A606C') + R_(44, 10, 4, 8, '#5A606C') + R_(5, 18, 54, 24, c, 6) + [10, 20, 30, 40, 49].map((x) => R_(x, 23, 7, 9, '#CFE3EC', 1)).join('') + R_(5, 35, 54, 3, s), k: () => R_(6, 12, 52, 34, c, 4) + R_(6, 28, 52, 3, s) + [10, 21, 32, 43].map((x) => R_(x, 16, 8, 8, '#CFE3EC', 1) + R_(x, 34, 8, 7, '#CFE3EC', 1)).join('') + rad, w: () => R_(5, 24, 25, 20, c, 1) + R_(34, 24, 25, 20, s, 1) + L_('M11 24v20M18 24v20M24 24v20M40 24v20M47 24v20M53 24v20', 'rgba(0,0,0,.25)', 1.500) + R_(30, 40, 4, 2, '#2B2E36') + rad, r: () => R_(12, 38, 40, 5, c, 1) + K_(20, 47, 4.500, '#2B2E36') + K_(44, 47, 4.500, '#2B2E36') + L_('M32 38V20M18 16l28 8', s, 3) + L_('M2 53h60', '#7E7468', 2) })[m](); },
  schal: (a, b, c) => { const st = [0, 1, 2, 3, 4, 5].map((i) => [a, b, c || a][i % (c ? 3 : 2)]); return `<g transform="rotate(8 32 32)">${st.map((f, i) => R_(8, 9 + i * 8, 15, 8.200, f)).join('')}${st.map((f, i) => R_(41, 9 + i * 8, 15, 8.200, st[5 - i])).join('')}${P_('M8 14q0-10 24-10t24 10v3q-10-5-24-5T8 17z', a)}${P_('M8 14q0-10 24-10t24 10v3q-10-5-24-5T8 17z', '#000', 'opacity=".12"')}${[9, 13, 17, 21, 42, 46, 50, 54].map((x) => L_(`M${x} 57v5`, x % 2 ? a : b, 1.600)).join('')}</g>`; },
  ticket: (c, f, i) => `<g transform="rotate(-9 32 32)">${P_('M4 18h56v9a5 5 0 0 0 0 10v9H4v-9a5 5 0 0 0 0-10z', c)}${L_('M42 20v3M42 27v3M42 34v3M42 41v3', f, 1.600)}${sIcon(i, 23, 32, 20, f, 1.900)}${R_(47, 25, 8, 2, f)}${R_(47, 31, 8, 2, f)}${R_(47, 37, 5, 2, f)}</g>`,
  ball: (c, d, m) => K_(32, 32, 25, c) + ({ k: P_('M32 22l9 7-3.500 10h-11L23 29z', d) + L_('M32 22V8M41 29l14-5M37.500 39l8 13M26.500 39l-8 13M23 29L9 24', d, 2) + P_('M27 7h10l-5 5zM55 21l3 11-5-3zM45 52l-8 5 1-6zM19 52l8 5-1-6zM9 21L6 32l5-3z', d), l: L_('M8 24h48M7 32h50M8 40h48M32 7v50M20 10v14M44 10v14M20 40v14M44 40v14', d, 1.600), s: P_('M32 15l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z', d), w: L_('M10 20q22 12 44 0M10 44q22-12 44 0M32 7q-14 25 0 50M32 7q14 25 0 50', d, 1.800), t: L_('M12 18q18 14 6 34M52 18q-18 14-6 34', d, 2.200), r: [0, 60, 120].map((a) => `<g transform="rotate(${a} 32 32)">${P_('M28 8q4 24 0 48h8q-4-24 0-48z', d, 'opacity=".85"')}</g>`).join(''), p: Array.from({ length: 13 }, (_, i) => K_(32 + Math.cos(i * 2.4) * i * 1.700, 32 + Math.sin(i * 2.4) * i * 1.700, 2.300, d)).join('') })[m] + P_('M12 24Q18 10 32 9 20 15 16 27z', '#fff', 'opacity=".3"') + K_(32, 32, 25, 'none', 'stroke="rgba(0,0,0,.25)" stroke-width="1.500"'),
  pin: (s, a, b, i) => { const f = { k: 'M32 6a24 24 0 1 0 .1 0z', w: 'M9 9h46v22q0 17-23 25Q9 48 9 31z', r: 'M32 5l25 25-25 25L7 30z', f: 'M8 14h48l-9 17 9 17H8z', e: 'M6 32q0-19 26-19t26 19-26 19T6 32z' }[s]; return `<path d="${f}" fill="${a}" stroke="#C9A24A" stroke-width="3.500" stroke-linejoin="round"/>` + (s === 'k' || s === 'w' ? `<clipPath id="pn${kurz(a + b + s + i)}"><path d="${f}"/></clipPath><g clip-path="url(#pn${kurz(a + b + s + i)})">${P_('M0 34L64 18v16L0 50z', b)}</g>` : P_({ r: 'M32 14l16 16-16 16-16-16z', f: 'M14 24h32v14H14z', e: 'M14 32q0-11 18-11t18 11-18 11-18-11z' }[s], b)) + sIcon(i, 32, 31, 19, hex(b).reduce((x, y) => x + y, 0) > 1.7 ? '#26303F' : '#fff', 2.400); },
  pokal: (c, s, i) => R_(20, 53, 24, 6, '#4A3A34', 1) + R_(24, 48, 16, 5, '#6B5348') + (s === 't' ? K_(32, 26, 21, c) + K_(32, 26, 16, 'none', 'stroke="rgba(0,0,0,.2)" stroke-width="1.500"') + sIcon(i, 32, 26, 20, '#5A431A', 1.900) : s === 'h' ? P_('M22 8h20l-3 28q-7 6-14 0z', c) + R_(30, 36, 4, 13, c) + sIcon(i, 32, 21, 14, '#5A431A', 2) : L_('M18 14H8q0 16 14 18M46 14h10q0 16-14 18', c, 3.500) + P_('M16 8h32q0 28-12 31l1 9h-10l1-9Q16 36 16 8z', c) + sIcon(i, 32, 21, 16, '#5A431A', 2)) + P_('M20 11h4q0 14 4 21-8-6-8-21z', '#fff', 'opacity=".3"'),
  platte: (v, l, h, id) => { const z = szick(id), f = z() * 3 | 0; return R_(4, 10, 40, 44, h, 1.500) + (f === 0 ? K_(22, 32, 13, l) + K_(22, 32, 7, h) : f === 1 ? P_('M4 54L44 14v40z', l) : [16, 24, 32, 40].map((y) => R_(9, y, 26 - z() * 12, 4, l)).join('')) + K_(42, 32, 20, v) + [17, 14, 11].map((r) => K_(42, 32, r, 'none', 'stroke="rgba(255,255,255,.2)" stroke-width=".9"')).join('') + K_(42, 32, 7, l) + K_(42, 32, 1.500, '#F7F2E6') + P_('M42 32L30 17q5-4 10-5z', '#fff', 'opacity=".14"'); },
  kassette: (c, l, s) => R_(5, 14, 54, 37, c, 4) + R_(10, 18, 44, 20, l, 2) + R_(10, 22, 44, 3, s) + R_(19, 27, 26, 9, '#2B2B30', 4.500) + K_(25, 31.500, 3.200, '#F1ECE0') + K_(39, 31.500, 3.200, '#F1ECE0') + P_('M17 51l3-8h24l3 8z', 'rgba(0,0,0,.28)') + K_(9, 47, 1.200, 'rgba(255,255,255,.6)') + K_(55, 47, 1.200, 'rgba(255,255,255,.6)'),
  buch: (c, d, i) => P_('M13 8h36q3 0 3 3v44H16q-5 0-5-5V11q0-3 2-3z', c) + P_('M11 50q0-5 5-5h36v10H16q-5 0-5-5z', '#F3EDDD') + L_('M15 50h36M15 52.500h36', '#CFC6B0', .9) + R_(15, 8, 3, 37, 'rgba(0,0,0,.18)') + K_(35, 26, 11.500, d) + sIcon(i, 35, 26, 15, c, 2.200),
  tasse: (c, d, s) => s === 'g' ? P_('M18 10h28l-4 44H22z', 'rgba(160,190,205,.35)') + P_('M20 24h24l-3 28H23z', d) + P_('M19.500 18h25l-.500 7H20z', c) + L_('M18 10l4 44h20l4-44', 'rgba(120,150,170,.8)', 1.600) : s === 'k' ? R_(12, 48, 38, 4, '#CFC8BA', 2) + P_('M18 28h26v9q0 11-13 11T18 37z', c) + L_('M44 31q8 0 7 6-2 5-8 4', c, 3) + `<ellipse cx="31" cy="28" rx="13" ry="3.600" fill="${d}"/>` + L_('M27 20q-3-4 0-8M35 20q-3-4 0-8', 'rgba(150,150,160,.7)', 1.800) : P_('M10 22h36v20q0 12-12 12H22q-12 0-12-12z', c) + L_('M46 27q11 0 10 9-2 8-11 7', c, 4.500) + `<ellipse cx="28" cy="22" rx="18" ry="5" fill="${d}"/>` + (s === 'h' ? P_('M28 25.500q-7-3.500-4.500-5.500 3-1.500 4.500.8 1.500-2.300 4.500-.8 2.500 2-4.500 5.500z', '#F6EBD8') : '') + P_('M14 28q0 14 4 20-6-4-5.500-20z', '#fff', 'opacity=".25"'),
  planet: (c, d, m = '') => { const i = 'pl' + kurz(c + d + m); return (m.includes('g') ? K_(32, 32, 29, d, 'opacity=".25"') : '') + (m.includes('r') ? `<ellipse cx="32" cy="32" rx="30" ry="8" fill="none" stroke="${d}" stroke-width="4" transform="rotate(-18 32 32)"/>` : '') + `<clipPath id="${i}"><circle cx="32" cy="32" r="${m.includes('k') ? 13 : 20}"/></clipPath><g clip-path="url(#${i})">${R_(8, 8, 48, 48, c)}${m.includes('b') ? [17, 26, 33, 42].map((y, j) => L_(`M8 ${y}q12 ${j % 2 ? 4 : -4} 24 0t24 0`, d, 4 - j % 3)).join('') : ''}${m.includes('c') ? [[25, 24, 4], [38, 30, 5], [28, 39, 3], [40, 43, 3.500], [20, 34, 2]].map(([x, y, r]) => K_(x, y, r, d)).join('') : ''}${m.includes('l') ? P_('M14 20q12-8 18 2t-6 14-14-4zM38 34q12-4 12 6t-12 8z', d) : ''}${P_('M36 6q26 20 6 54h24V6z', '#000', 'opacity=".22"')}</g>` + (m.includes('r') ? `<path d="M3.500 41.300Q22 46 34 39.500 55 31 60.500 22.700" fill="none" stroke="${d}" stroke-width="4"/>` : '') + (m.includes('s') ? P_('M34 28Q60 14 62 4 46 6 30 24z', d, 'opacity=".7"') : ''); },
  stern: (p, l) => { const q = p.split(' ').map((x) => x.split(',').map(Number)); return K_(32, 32, 30, '#141C38') + K_(32, 32, 29, 'none', 'stroke="#3A4A7C" stroke-width="1.500"') + [[10, 28], [50, 12], [54, 44], [18, 52], [40, 56], [24, 8]].map(([x, y]) => K_(x, y, .7, '#8E9CC8')).join('') + '<g transform="translate(5.500 5.500) scale(.83)">' + l.split(' ').map((s) => { const [a, b] = s.split('-').map(Number); return L_(`M${q[a]}L${q[b]}`, '#6F80B8', 1.200); }).join('') + q.map(([x, y], i) => K_(x, y, 2.500 - (i % 3) * .3, '#FFE9B8')).join('') + '</g>'; },
  kristall: (c, d, h, s = 'g') => s === 'g' ? P_('M18 10h28l12 14-26 32L6 24z', c) + P_('M18 10l-12 14h15z', h) + P_('M21 24h22L32 56z', d) + P_('M46 10l12 14H43z', d) + P_('M18 10h28l-3 14H21z', h, 'opacity=".55"') : s === 's' ? [[14, 30, 9, -18], [44, 32, 9, 20], [27, 12, 12, 0]].map(([x, y, w, a]) => `<g transform="rotate(${a} ${x + w / 2} 56)">${P_(`M${x} ${y + 8}l${w / 2}-8 ${w / 2} 8v${48 - y}h-${w}z`, c)}${P_(`M${x + w / 2} ${y}l${w / 2} 8v${48 - y}h-${w / 2}z`, d)}${P_(`M${x} ${y + 8}l${w / 2}-8v12z`, h)}</g>`).join('') : `<ellipse cx="32" cy="33" rx="22" ry="18" fill="${c}"/><ellipse cx="32" cy="33" rx="15" ry="11.500" fill="${d}"/>` + P_('M16 28q6-11 18-11-9 4-14 13z', h, 'opacity=".8"') + K_(38, 38, 3, h, 'opacity=".5"'),
  rakete: (c, d, m) => { const n = m === 'p' ? 9 : m === 'k' ? 24 : 14; return K_(32, 28, 26, c, 'opacity=".12"') + Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = m === 'k' ? 14 + i % 3 * 5 : 22, x = 32 + Math.cos(a) * r, y = 28 + Math.sin(a) * r, g = m === 'p' || m === 'w' ? 10 : 2; return L_(`M${(32 + Math.cos(a) * 6).toFixed(1)} ${(28 + Math.sin(a) * 6).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y + g).toFixed(1)}`, i % 2 ? c : d, m === 'p' ? 3 : 2) + K_(x.toFixed(1), (y + g).toFixed(1), 1.800, i % 2 ? d : c); }).join('') + (m === 'r' ? K_(32, 28, 15, 'none', `stroke="${d}" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"`) : '') + K_(32, 28, 3, '#FFF6DC') + L_('M32 56v6', d, 1.500); },
  glas: (c, m, id) => { const z = szick(id); return P_('M16 20h32q4 2 4 6v26q0 6-6 6H18q-6 0-6-6V26q0-4 4-6z', 'rgba(170,195,205,.35)') + `<clipPath id="gl${kurz(id)}"><path d="M14 30h36v22q0 4-4 4H18q-4 0-4-4z"/></clipPath><g clip-path="url(#gl${kurz(id)})">${R_(12, 30, 40, 28, c)}${Array.from({ length: m === 'p' ? 26 : 15 }, () => { const x = 14 + z() * 36, y = 32 + z() * 24, h = z() > .5; return m === 'p' ? K_(x, y, 1, h ? '#fff' : '#000', 'opacity=".18"') : m === 's' ? `<g transform="translate(${x} ${y}) rotate(${z() * 360 | 0})">${R_(-5, -1.200, 10, 2.400, h ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.25)', 1)}</g>` : m === 't' ? P_(`M${x} ${y - 4}l1.200 3 3-.6-2 2.300 2 2.300-3-.6-1.200 3-1.200-3-3 .6 2-2.300-2-2.300 3 .6z`, h ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.28)') : K_(x, y, 3, h ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.22)'); }).join('')}</g>` + R_(14, 8, 36, 12, '#8A6844', 3) + R_(14, 14, 36, 2, 'rgba(0,0,0,.2)') + R_(20, 38, 24, 12, '#F7F2E6', 1.500) + R_(24, 42, 16, 1.800, '#8A8173') + R_(27, 45.500, 10, 1.500, '#B9B0A0') + P_('M16 26q0-3 3-3v28q-3 0-3-3z', '#fff', 'opacity=".45"'); },
  chili: (c, d, s) => ({ l: () => P_('M20 16q10-4 13 6 3 20 20 32-24 0-33-20-4-12 0-18z', c) + P_('M24 20q3 20 18 30-16-6-20-22z', '#fff', 'opacity=".25"') + P_('M16 18q4-8 14-4l-1 6q-7-2-11 4z', d) + L_('M21 14q-2-6-8-7', d, 3.500), k: () => P_('M14 24q18-10 36 0 4 18-10 26-4 6-8 0-6 4-9-1-12-8-9-25z', c) + P_('M20 26q-2 14 6 20-10-4-9-20z', '#fff', 'opacity=".28"') + P_('M19 24q13-10 26 0-6 0-8 4-5-5-10 0-3-4-8-4z', d) + L_('M32 20V9', d, 3.500), k2: () => K_(32, 36, 18, c) + P_('M20 32q2-9 10-11-6 6-6 14z', '#fff', 'opacity=".3"') + P_('M22 21q10-6 20 0-5 1-6 5-4-4-8 0-1-4-6-5z', d) + L_('M32 19V9', d, 3), d: () => P_('M16 18q8-6 16-2 14 14 18 38-28-6-36-24z', c) + P_('M20 22q4 16 18 26-16-6-20-20z', '#fff', 'opacity=".22"') + P_('M13 20q4-9 17-6l-2 6q-8-1-12 5z', d) + L_('M19 14q-1-5-6-7', d, 3.500) })[s](),
  schale: (c, d, t, id) => { const z = szick(id), T = t.split(','); return L_('M24 13q-4-4 0-9M34 13q-4-4 0-9M43 14q-4-3 0-8', 'rgba(150,155,165,.6)', 2) + P_('M5 28h54q-2 26-20 28H25Q7 54 5 28z', c) + R_(24, 55, 16, 4, c, 1) + `<ellipse cx="32" cy="28" rx="27" ry="9" fill="${c}"/><ellipse cx="32" cy="28" rx="23.500" ry="7" fill="${d}"/>` + Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + .5) / 9), x = 32 + Math.cos(a) * r * 18, y = 27.500 + Math.sin(a) * r * 4.600, f = T[i % T.length], k = i % 3; return k === 0 ? `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.200" ry="2.300" fill="${f}"/>` : k === 1 ? `<rect x="${(x - 3).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="6" height="3.600" rx="1" fill="${f}" transform="rotate(${z() * 50 - 25 | 0} ${x.toFixed(1)} ${y.toFixed(1)})"/>` : K_(x.toFixed(1), y.toFixed(1), 1.900, f); }).join('') + P_('M9 34q3 14 13 19-14-3-16-20z', '#fff', 'opacity=".2"'); },
  tag: (c, i) => P_(Array.from({ length: 24 }, (_, n) => { const a = n / 24 * Math.PI * 2, r = n % 2 ? 25 : 29; return `${n ? 'L' : 'M'}${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`; }).join('') + 'z', '#D9A441') + K_(32, 32, 21, c) + K_(32, 32, 18.500, 'none', 'stroke="#F3D48A" stroke-width="1.200"') + sIcon(i, 32, 32, 24, '#FFF3D6', 1.900)
};
/* Sätze: [Kürzel, Ort, Name, Zeichner, Stücke]. Stück: Name|Werte für den Zeichner */
const SATZ = [
  ['pi', 'wald', 'Pilze', 'pilz', `Fliegenpilz|#C7302E|0|#fff
Steinpilz|#8A5A34|0||#E9D9BC
Pfifferling|#E8A22F|1|#B8791F
Champignon|#EFE9DC|0|
Marone|#5E3A26|0||#C9A170
Birkenpilz|#9A7350|0||#E4DED2
Rotkappe|#B5562B|0||#E9E2D4
*Parasol|#C9AE86|0|#7A5636
Butterpilz|#B07A2C|0||#F0DFA0
*Morchel|#A8834F|2|#6E5230
Stockschwämmchen|#C27C36|3|
Hallimasch|#C99A55|3|
*Violetter Rötelritterling|#7E6AA0|0||#B3A4C9
Grüner Knollenblätterpilz|#8FA05A|0|
**Leuchtpilz|#7FE3C0|3||#D3FFF0`],
  ['bl', 'wald', 'Blätter', 'blatt', `Buche|0|#6F9A4B|#4C7033
Ahorn|1|#D5662B|#9C4218
Eiche|2|#9A7A35|#6B5222
*Ginkgo|3|#E8C13F|#B08E20
Esche|4|#5F8F4C|#3F6632
Kastanie|5|#5D8A45|#3E632E
Linde|6|#84AC52|#5B7D36
Weide|7|#8FB07A|#64865A
Birke|0|#D9B53C|#A08422
Vogelbeere|4|#C7502E|#8E3218
Platane|1|#A9A24A|#77712C
Erle|6|#4F7A4A|#34562F
Blutbuche|0|#7A2F3E|#541D2A
Robinie|4|#8DB56A|#628A45
**Goldenes Ahornblatt|1|#F2C14E|#B98A1E`],
  ['vo', 'wald', 'Vögel', 'vogel', `Rotkehlchen|#8A6F52|#F0E8DA|#75593F|#D9622B
Blaumeise|#E8CF56|#F2E07C|#4C86B8|#3F78B0|#3A332C|w
Kohlmeise|#E3C940|#EFDB6A|#5F7F8C|#22262B|#3A332C|w
Amsel|#26262B|#2F2F35|#1B1B1F|#26262B|#E79A2B
Zaunkönig|#8F6239|#CDA878|#744C29|#8F6239
*Eichelhäher|#C09A84|#E2CDBF|#3F78B0|#B58A73
Kleiber|#6F8FA6|#E0A56B|#567489|#6F8FA6|#3A332C|w
Star|#37343F|#4A4557|#2A2833|#4B4260|#D9B24A
Buchfink|#B8694F|#DDA08B|#4A4F5A|#7D93A6
Grünfink|#8DA647|#B4C468|#6F8636|#8DA647|#E0C8A8
*Stieglitz|#C9A57E|#F2E9D9|#26262B|#C7302E|#EBD9B8|w
Elster|#1F232B|#F4F1EA|#27405A|#1F232B
Rabenkrähe|#1E1E23|#28282E|#141418|#1E1E23
Dompfaff|#D9584A|#EE8374|#5C6470|#1F2025
**Wiedehopf|#DDA06C|#F0CDA4|#2A2723|#D98A4C|#3A332C|h`],
  ['fa', 'wald', 'Falter', 'falter', `Zitronenfalter|#EBD94A|#D98A2B|p|#7A6A2A
Tagpfauenauge|#B5432C|#6FA0D0|p
Admiral|#2B2523|#D9482B|s
Kleiner Fuchs|#DB7A2C|#2B2220|k
Kohlweißling|#F1EFE4|#4A4A4A|f|#5A544C
Bläuling|#6C9BDB|#E9F0FA|r|#3F4A5C
Distelfalter|#E09A5C|#3A2C26|f
Aurorafalter|#F4F1E6|#EE8A2B|f|#5A544C
Schachbrett|#F0EBDD|#33302C|k
*Schwalbenschwanz|#F0D65A|#2B2724|s
Kaisermantel|#DE8A34|#5E3A1C|k
Landkärtchen|#8C4A2B|#F0DDB8|s
*Trauermantel|#5A2430|#F0DE9A|r
*Schillerfalter|#5A4FA3|#E9E6F6|s
**Morphofalter|#2F7FE0|#123A78|r`],
  ['fi', 'wasser', 'Fische', 'fisch', `Rotauge|22|13|#A9B4BC|#E6E9E8|#C7502E
Hecht|28|9|#7C8A4A|#E3DFB8|#A8642E|p
Zander|27|9|#8A8F72|#EDEBDC|#5C6148|s
Flussbarsch|22|12|#8D9A4C|#F0EAC8|#C7502E|s
Barbe|26|9|#9A8458|#EFE3C6|#B5653A|b
Aal|29|4|#4E5338|#C9C08E|#3E422C
Karpfen|22|16|#A9823F|#E9CF94|#7E5A28|b
Brasse|21|17|#A6A08A|#E4DECB|#5E5A4C
Döbel|25|10|#93A0A0|#EDEFE9|#B06042
Rotfeder|21|14|#C2A24A|#F2E4B0|#D1452B
Forelle|25|10|#A4895A|#F1E2C2|#8E3A2C|p
Wels|28|11|#4B4A47|#B9B2A0|#33322F|b
*Lachs|27|11|#9DB0BD|#F2D8CE|#5C6D7A|p
*Maifisch|24|11|#7FA3B8|#EEF3F5|#4C6B7D|p
**Goldener Butt|20|18|#E8B23A|#F8DF92|#B9801E|p`],
  ['si', 'wasser', 'Schiffe', 'schiff', `Ausflugsdampfer|#C7302E|a
Containerschiff|#2F4B66|b
Kiesfrachter|#4A4F5A|c
Schlepper|#8E2F2A|d
Segelboot|#3F6E8C|e
Achter ohne Steuermann|#D9A441|f
Hausboot|#5B6E4E|g
*Schaufelraddampfer|#EFE8DA|h
Feuerlöschboot|#C7302E|i
Polizeiboot|#2F5E9C|j
Tankschiff|#6B4A3A|c
Flusskreuzer|#E9E4D8|m
*Papierschiffchen|#fff|l
*Rote Yacht|#B02A30|e
**Wikingerschiff|#6B4426|k`],
  ['st', 'wasser', 'Steine', 'stein', `Rheinkiesel|#B9B3A4|#8E887A|p
Basalt|#3E4249|#2A2D33|k
Roter Sandstein|#B0604A|#8E4634|b
Quarz|#E9E6DF|#fff|k
Schiefer|#525C68|#38414B|b
Granit|#B7A9A2|#4A4648|p
Feuerstein|#6E675C|#3B362F|k
Kalkstein|#D9CFB6|#B9AD8E|p
Tuff|#C9A878|#9E7F54|p
Jaspis|#A33D2F|#6E241C|b
*Achat|#8E5A46|#F0D9BE|r
*Bernstein|#E39A2C|#FBD27A|k
*Hühnergott|#8C857A|#5E584F|l
Grüne Glasscherbe|#5FA37C|#BFE6CD|k
**Meteorit|#33302E|#C98A3C|p`],
  ['mu', 'wasser', 'Muscheln und Meer', 'muschel', `Herzmuschel|f|#E5CDA8|#B08F62
Miesmuschel|o|#2F3A56|#5E6E94
Auster|o|#B9B2A2|#827A69
Jakobsmuschel|f|#D98A6A|#F4DCCB
Strandschnecke|s|#7E6A52|#4C3E2E
Wellhornschnecke|t|#D9C4A0|#A3875C
Schwertmuschel|l|#C9B48C|#8E7850
Seestern|x|#D9703C|#F6C49A
Seeigel|i|#7A4E72|#E3C9DC
Turmschnecke|t|#B0714A|#7A4527
Sandklaffmuschel|o|#E6DFCD|#B4AA90
Pantoffelschnecke|s|#C99A86|#8E5E4C
*Kaurischnecke|k|#E9D3B4|#8A5A34
*Blauer Seestern|x|#3E74B8|#BBD6F2
**Nautilus|s|#F1E4CE|#A8482C`],
  ['ve', 'koeln', 'Postkarten aus den Veedeln', 'karte', `Altstadt|a|d
Ehrenfeld|b|t
Nippes|c|m
Südstadt|e|h
Belgisches Viertel|b|h
Deutz|a|b
Kalk|e|f
Mülheim|b|b
Lindenthal|c|p
Sülz|a|h
Lövenich|c|k
Rodenkirchen|e|b
Müngersdorf|c|s
Zollstock|a|z
Agnesviertel|e|k
Rheinauhafen|b|f
Braunsfeld|c|h
Poll|a|p
Weiden|e|z
Junkersdorf|c|k
Dellbrück|a|p
Chorweiler|b|z
*Zündorf|e|f
*Eigelstein|d|k
**Dom bei Nacht|d|d`],
  ['kk', 'koeln', 'Kronkorken', 'deckel', `Pils, unfiltriert|#2F5E43|#F1E6C4|baum
Kölsch|#C7302E|#fff|haus
Malzbier|#5A3420|#F0D9A8|herz
Cola|#1E1E22|#E9E4DA|blitz
Orangenlimo|#E9862B|#fff|sonne
Zitronenlimo|#E8D44A|#4A5A1E|sonne
Ingwerlimo|#D9B26A|#5A3A16|blitz
Rhabarberschorle|#D9687E|#fff|apfel
Mate|#33506E|#F2D98A|blitz
Apfelschorle|#8DB04A|#fff|apfel
Wasser|#3F7FB5|#fff|wasser
Alkoholfreies|#4A8FA0|#fff|schuh
Weizen|#E0A83A|#5A3A16|mond
Radler|#7FAF52|#fff|rad
Rauchbier|#7A2A22|#F0C89A|topf
*Sauerbier|#A8487A|#fff|puzzle
**Korken ohne Aufdruck|#D9A441|#7A5414|stern`],
  ['or', 'koeln', 'Karnevalsorden', 'orden', `Weiberfastnacht|#B5345E|#F2C14E|h|herz
Rosenmontag|#C7302E|#fff|k|sonne
Veilchendienstag|#7A5AA8|#F2C14E|k|maske
Kamelle|#E08A2B|#C7302E|s|geschenk
Strüßjer|#4E8A4A|#F2C14E|k|baum
Bützje|#D9486A|#fff|h|herz
Jeck|#2F6FA8|#F2C14E|s|maske
Geisterzug|#2B2F45|#A9B4D8|k|mond
Prunksitzung|#8E2A2C|#D9A441|s|platte
Straßenkarneval|#C7302E|#4E8A4A|k|schuh
Lumpensitzung|#7A5A3A|#D9A441|k|pinsel
Loss mer singe|#2F6F6A|#F2C14E|s|kopfh
*Nubbel|#4A3A2E|#C7302E|k|topf
*Elferrat|#C7302E|#fff|s|stern
**Goldener Pappnas|#D5392F|#D9A441|s|ruhe`],
  ['ba', 'koeln', 'Bahnen', 'bahn', `Straßenbahn|#C7302E|#EFE8DA|t
S-Bahn|#C93A2F|#E9E4DA|z
Regionalexpress|#B02A30|#D8D3C6|k
U-Bahn|#3F6E9C|#EFE8DA|t
Güterzug|#8A5A3E|#4E6B58|w
Schnellzug|#EDEBE4|#C7302E|z
Seilbahn|#E0A83A|#C7302E|g
Museumsbahn|#4E6B3C|#EBD9A8|t
Schienenbus|#A8322C|#EBD9A8|t
*Dampflok|#2B2E36|#C7302E|d
*Schwebebahn|#4C86B8|#E9E4DA|h
*Nachtzug|#23305A|#D9A441|z
Draisine|#8A6844|#4A4D58|r
Bergbahn|#C7502E|#EFE8DA|g
**Goldene Linie 1|#E0B040|#8E2A2C|t`],
  ['sc', 'stadion', 'Schals', 'schal', `Rot-Weiß, natürlich|#C7302E|#F6F1E8
Polen|#F6F1E8|#D5304A
Tschechien|#2F55A0|#F6F1E8|#D0303A
Österreich|#D0303A|#F6F1E8|#D0303A
Dänemark|#C8203A|#F6F1E8
England|#F6F1E8|#CF2030
Schottland|#1F4F9A|#F6F1E8
Irland|#2E8A57|#F6F1E8|#E98A35
Frankreich|#2A4A9C|#F6F1E8|#D0303A
Italien|#2E8A57|#F6F1E8|#CF3038
Spanien|#C2202E|#F0BE3A
Portugal|#23694A|#C2202E
Niederlande|#E9802B|#F6F1E8|#2A4A9C
Belgien|#1E1E22|#F0C83A|#D0303A
Schweden|#2A62A8|#F2CC3A
Norwegen|#C2263A|#F6F1E8|#20386E
Kroatien|#D0303A|#F6F1E8|#2A4A9C
Serbien|#C2303A|#2A4A8C|#F6F1E8
*Island|#2050A0|#F6F1E8|#D0303A
*Färöer|#F6F1E8|#D0303A|#2A62A8
**Schal vom Trödler, 1954|#8E2A2C|#D9CBA8`],
  ['pn', 'stadion', 'Stadionpins', 'pin', `Kaiserslautern|w|#B02A30|#F6F1E8|flagge
Karlsruhe|k|#2F5EA0|#F6F1E8|baum
Köln|k|#C7302E|#F6F1E8|haus
Wien|w|#2E7A52|#F6F1E8|platte
Prag|k|#2E7A52|#F6F1E8|haus
Posen|r|#2F5EA0|#E9E4DA|bahn
Zabrze|w|#C7302E|#2F5EA0|waage
Kattowitz|f|#E0B83A|#2A2A2E|haus
Ostrava|e|#2F5EA0|#9FC0E6|blitz
Münster|k|#23694A|#1E1E22|rad
Düsseldorf|w|#C7302E|#F6F1E8|ort
Leverkusen|r|#1E1E22|#C7302E|pille
Dortmund|k|#E8C832|#1E1E22|herz
Gelsenkirchen|e|#2A5CA8|#F6F1E8|hantel
Hamburg|w|#2A4A8C|#F6F1E8|koffer
St. Pauli|k|#6B4426|#F6F1E8|herz
Berlin|f|#2A5CA8|#F6F1E8|stern
München|r|#C7302E|#2A5CA8|sonne
Lissabon|e|#C2202E|#23694A|bahn
Liverpool|w|#B0202E|#F0D9A8|platte
Neapel|k|#4AA0D8|#F6F1E8|besteck
Belgrad|f|#1E1E22|#C2303A|flagge
Glasgow|e|#2E8A57|#F6F1E8|wasser
Kopenhagen|r|#F6F1E8|#2A5CA8|rad
Dorfplatz ohne Tribüne|k|#7A9A48|#E9DDB8|schuh
*Buenos Aires|w|#2A5CA8|#F0C83A|herz
*Tórshavn|k|#3F78B0|#D0303A|wasser
**Ein Stadion, das es nicht mehr gibt|w|#8A8173|#D9A441|mond`],
  ['ti', 'stadion', 'Eintrittskarten', 'ticket', `Flutlichtspiel|#23305A|#FFE2A6|mond
Kreisliga am Sonntag|#7A9A48|#FFF6E0|baum
Stehplatz|#C7302E|#FFF6E0|schuh
Nullnull im Regen|#5E7688|#EAF1F5|wasser
Pokalabend|#D9A441|#4A3414|pokal
Derby|#8E2A2C|#FFF6E0|blitz
Testspiel im Juli|#E9B45C|#5A3414|sonne
Zweite Mannschaft|#8C95A3|#fff|liste
Letzter Spieltag|#4E6B8C|#FFF6E0|kalender
Auswärtsblock|#2F5D50|#FFF6E0|bahn
Elfmeterschießen|#6E4A8A|#FFF6E0|herz
Nachspielzeit|#C7502E|#FFF6E0|blitz
*Schneespiel mit rotem Ball|#CFE0EA|#C7302E|flagge
*Abbruch wegen Nebel|#B9BEC4|#5A606C|haus
**Aufstieg|#C7302E|#FFE08A|stern`],
  ['bb', 'stadion', 'Bälle', 'ball', `Klassiker|#F4F1EA|#26262B|k
Lederball von früher|#9A6234|#5E3818|l
Roter Winterball|#E0562B|#8E2A16|k
Bolzplatzball|#D9C9A8|#6B5A44|w
Strandball|#F4F1EA|#3F8FC7|r
Tennisball|#D6E04A|#F4F1EA|t
Basketball|#D9782F|#4A2412|w
Handball|#3F6EB0|#F2D04A|k
Volleyball|#F2E9D2|#3F6E9C|w
Hallenball aus Filz|#E8D23F|#8A7A1E|l
Flummi|#7A4FA8|#F29AC0|p
Kickerball|#EFE4C6|#B9A478|w
*Ball mit Stern|#F4F1EA|#C7302E|s
*Gestreifter Ball|#C7302E|#F4F1EA|r
**Goldener Ball vom Dachboden|#E0B040|#8E6414|k`],
  ['po', 'stadion', 'Pokale', 'pokal', `Dorfturnier|#C9CED6|k|baum
Kickerkönig|#D9A441|k|puzzle
Wanderpokal|#C98A4A|h|schuh
Tippspielsieger|#D9A441|h|stift
Fairplay|#A9C4B0|t|herz
Tischtennis, Betriebsfeier|#C9CED6|h|koffer
Ewiger Zweiter|#C9CED6|k|mond
Schnellste Runde|#D9A441|t|blitz
Bester Trikotwäscher|#8FB4CC|t|wasser
Skee-Ball-Meister|#C98A4A|t|ball
Hallencup|#C9CED6|t|haus
Dritte Halbzeit|#D9A441|h|besteck
*Torschützenkönig|#E0B040|k|flagge
*Früh aufgestanden|#E0B040|t|sonne
**Meisterschale der Herzen|#EDEFF2|t|stern`],
  ['pl', 'floh', 'Platten', 'platte', `Soul|#1E1E22|#D9782F|#3A2A4A
Punk|#1E1E22|#E8D44A|#C7302E
Jazz|#1E1E22|#3F78B0|#E9E0CC
Folk aus dem Pub|#1E1E22|#2E7A52|#D9C49A
Krautrock|#1E1E22|#E08A2B|#4E6B58
Ska|#1E1E22|#F4F1EA|#26262B
Funk|#1E1E22|#B5345E|#F2C14E
Disco|#1E1E22|#D98AC0|#3A3F6E
Dub|#1E1E22|#2E8A57|#D9B23A
Indie|#1E1E22|#7FA8B8|#EFE4D2
Shoegaze|#7A5A8E|#E9B4C8|#B5486E
House|#1E1E22|#4AA0D8|#F4F1EA
Techno|#1E1E22|#C9CED6|#26262B
Hip-Hop|#1E1E22|#D9A441|#6B2A2A
Blues|#1E1E22|#2F55A0|#A9BCD2
Surf|#4AB0C0|#F4F1EA|#F2C878
Psychedelic|#C7502E|#F2C14E|#6E4A9C
Grunge|#1E1E22|#8A9A6B|#7A6A5A
Kölsche Tön|#C7302E|#F4F1EA|#F2E4C8
*Durchsichtige Pressung|#BFD6DE|#C7302E|#E9EEF0
*Testpressung|#2B2B30|#F4F1EA|#F4F1EA
**Fehlpressung, zwei B-Seiten|#D9A441|#26262B|#8E2A2C`],
  ['ks', 'floh', 'Kassetten', 'kassette', `Autofahrt Süden|#2B2E36|#F2D08A|#D9603F
Aufgenommen aus dem Radio|#5E6470|#F1ECE0|#3F78B0
Für dich, Seite A|#8E2A4A|#F6DDE4|#D9486A
Schulbus|#3F6E58|#EFE8D2|#E0A83A
Hörspiel, Folge 13|#D9A441|#F6EFDC|#2F4B66
Laufen, schnell|#C7302E|#F6F1E8|#26262B
Regensonntag|#4A6A84|#E3ECF0|#7FA8B8
Partykeller|#5A3A7A|#EFE2F6|#E98AC0
Live, leider verrauscht|#33302E|#D9CFB8|#8A8173
Fankurve 1991|#B02A30|#F6F1E8|#B02A30
Leerkassette, nie benutzt|#E9E4DA|#fff|#C9CED6
Sprachkurs Dänisch|#C8203A|#F6F1E8|#C8203A
*Demo einer Band, die keiner kennt|#1E1E22|#E8D44A|#1E1E22
*Mixtape ohne Beschriftung|#6B7584|#F1ECE0|#F1ECE0
**Durchsichtig mit Goldband|#CFE0E6|#F7F2E6|#D9A441`],
  ['bu', 'floh', 'Bücher', 'buch', `Krimi vom Rhein|#22303C|#C7502E|lupe
Reisebericht|#2F6F7A|#F2D08A|koffer
Kochbuch mit Flecken|#B5562B|#F6E6C8|topf
Gedichte|#6E4A6A|#F0D9E6|stift
Fußballgeschichten|#8E2A2C|#F6F1E8|flagge
Weltraumroman|#23305A|#B9C8F0|mond
Gartenratgeber|#4E7A45|#E9E6B8|baum
Rätselheft, halb gelöst|#D9A441|#FFF6E0|puzzle
Comic|#E0562B|#F2D94A|blitz
Tagebuch von irgendwem|#7A5A3A|#F0E2C4|journal
Fahrplan 1987|#5E6470|#E9E4DA|bahn
Philosophie für unterwegs|#3F4A6E|#DDE3F0|birne
Handbuch für Faultiere|#7E8F5A|#F1EED8|ruhe
*Erstausgabe|#6B2A2A|#D9A441|stern
*Buch mit Widmung|#2F5D50|#F2DDB0|herz
**Schatzkarte zwischen Seite 90 und 91|#8A6844|#F2D79A|ort`],
  ['ge', 'kueche', 'Gewürze', 'glas', `Kurkuma|#E0A21F|p
Sternanis|#7A4A2A|t
Kreuzkümmel|#A9854A|s
Paprika, geräuchert|#A83A22|p
Zimtstangen|#8E5630|s
Kardamom|#93A86A|k
Nelken|#4A2C1E|s
Koriandersaat|#C9A86A|k
Schwarzer Pfeffer|#2E2A28|k
Sumach|#7A2436|p
Zatar|#8A8A4A|p
Chiliflocken|#C2341E|s
Muskat|#9A7048|k
Bockshornklee|#C99A3E|k
Schwarzkümmel|#26262B|k
Wacholder|#33385A|k
Fenchelsaat|#A9B06A|s
Räuchersalz|#B9B4AC|p
*Sichuanpfeffer|#A8443A|k
*Vanille|#3A241A|s
*Asant|#D9B87A|p
**Safran|#D5461E|s`],
  ['ch', 'kueche', 'Chilis', 'chili', `Jalapeño|#4E8A3A|#355F28|d
Cayenne|#CE2A20|#4E7A3A|l
Habanero|#E8862B|#5A8A3E|k
Vogelaugenchili|#D42A1E|#4E7A3A|l
Poblano|#2F5A34|#24462A|d
Peperoni, mild|#E9C93F|#6B8A3A|l
Kirschpaprika|#C22A28|#4E7A3A|k2
Shishito|#8DB04A|#5F7F34|l
Serrano|#6A9A3E|#456E2A|d
Zitronenchili|#F0DE4A|#7A9A3E|k
Lila Paprika|#5E3A72|#3F6A3A|k
*Schokoladen-Habanero|#5A2E20|#4E6A34|k
*Regenbogenchili|#B0508E|#5A8A3E|k2
**Geisterchili|#B01E1A|#3E5A2A|k`],
  ['sa', 'kueche', 'Schüsseln', 'schale', `Ramen|#2F4B66|#D9A45C|#F2E2B0,#4E8A4A,#7A4A2A
Mapo Tofu|#1E1E22|#B5381E|#F6EEDC,#F6EEDC,#5F9A4A
Dal|#C98A3A|#E0A83A|#C2341E,#5F9A4A,#F4E3A8
Pho|#E9E4DA|#D9B47A|#6FA85A,#F1E6CC,#C2341E
Bibimbap|#33302E|#F4EEDC|#E0862B,#5F9A4A,#B5432C,#F2C93A
Linsensuppe|#8A5A3E|#A9652E|#E0862B,#5F9A4A,#6B3A1E
Chili sin Carne|#7A2A22|#9A2E1C|#4A1E16,#F2C93A,#5F9A4A
Minestrone|#EFE4CC|#D9702E|#6FA85A,#F1E6CC,#E0A23A
Borschtsch|#F1ECE0|#A3224A|#fff,#5F9A4A,#C94A74
Laksa|#4E7A74|#E8A24A|#F1E6CC,#C2341E,#6FA85A
Gazpacho|#CFE0E6|#D9442B|#6FA85A,#F4EEDC,#8E2A1E
Kichererbsencurry|#3F6E58|#E0A23A|#F0D08A,#5F9A4A,#C2341E
Misosuppe|#7A2A2A|#C99A5C|#F6EEDC,#2F5A3E,#6FA85A
Kimchi-Eintopf|#26262B|#C93A20|#F6EEDC,#E98A4A,#5F9A4A
Tom Kha|#D9C4A0|#F4E6C6|#D9862B,#6FA85A,#C2341E
Ratatouille|#EFE8DA|#B5482C|#6E4A7A,#7A9A3E,#E0B03A
Hummus|#8FB4CC|#E9D3A0|#C2341E,#7A9A3E,#F0DCA8
Dan-Dan-Nudeln|#8E2A2C|#D9A04A|#F2E2B0,#6B3A1E,#5F9A4A
*Resterampe, überraschend gut|#D9A441|#A98A4A|#C2341E,#5F9A4A,#F2C93A,#6E4A7A
**Dein eigenes Gericht|#C7302E|#F2D08A|#5F9A4A,#C2341E,#fff,#E0862B`],
  ['ka', 'kueche', 'Kaffee', 'tasse', `Espresso|#F1ECE0|#4A2A1A|k
Flat White|#7FA8B8|#C99A6A|h
Mokka vom Herd|#33302E|#2E1A12|k
Filterkaffee|#C7302E|#4E2E1C|b
Cappuccino|#F1ECE0|#D9B48A|h
Cortado|#C99A6A|#8A5A3A|g
Eiskaffee|#F4EEDC|#7A4A2E|g
Hafer-Latte|#E9D3A8|#C49A6C|g
Büroplörre|#8C95A3|#6B4A36|b
Cold Brew|#A9643A|#2E1A12|g
Kaffee am Campingplatz|#3F6E9C|#4A2A1A|b
Kakao mit Hafersahne|#E9A5B0|#7A4A32|h
Türkischer Mokka|#2F6F7A|#3A2014|k
*Lieblingstasse mit Sprung|#D9A441|#5E3A22|b
*Affogato, vegan|#F6EFDC|#5A3420|g
**Der perfekte Schaum|#8E2A2C|#E9CFA4|h`],
  ['pt', 'nacht', 'Planeten und Co.', 'planet', `Merkur|#A39A8E|#7A7268|ck
Venus|#E3BE7E|#C9974E|b
Erde|#3F7FB5|#5F9A5A|l
Mond|#D9D6CE|#B4B0A6|c
Mars|#C2603A|#8E3E22|c
Jupiter|#D9B48A|#A8704A|b
Saturn|#E0C48A|#B9965C|r
Uranus|#9AD0D6|#C9ECEE|r
Neptun|#3F62B8|#6E93E0|b
Pluto|#C9B29A|#A08668|ck
Sonne|#F2A83A|#F7CE6A|gc
Io|#E3CF5A|#B56A2A|ck
Europa|#E4E0D6|#A8705A|bk
Titan|#D99A3E|#F0C27A|gk
*Komet|#CFE6F0|#8FC0DE|ks
*Roter Zwerg|#C7402A|#E9764A|gk
**Schwarzes Loch|#0E0E14|#F0A84A|rgk`],
  ['sb', 'nacht', 'Sternbilder', 'stern', `Großer Wagen|8,20 19,18 28,24 37,28 39,40 54,42 55,29|0-1 1-2 2-3 3-4 4-5 5-6 6-3
Kleiner Wagen|50,10 43,17 37,25 32,34 21,36 24,47 36,45|0-1 1-2 2-3 3-4 4-5 5-6 6-3
Kassiopeia|8,24 20,40 32,26 43,40 56,22|0-1 1-2 2-3 3-4
Orion|18,10 44,12 27,30 32,32 37,34 20,54 46,52|0-1 0-2 1-4 2-3 3-4 2-5 4-6 5-6
Schwan|32,6 32,22 32,38 32,56 12,18 52,28|0-1 1-2 2-3 4-1 1-5
Leier|34,8 28,18 38,22 26,42 36,46|0-1 1-2 2-0 1-3 2-4 3-4
Adler|32,20 26,14 38,26 10,34 32,40 54,48 32,54|1-0 0-2 3-0 0-4 4-6 2-5
Löwe|10,40 26,40 44,34 54,22 48,12 40,14 40,24 22,52|0-1 1-2 2-6 6-5 5-4 4-3 0-7 7-1
Zwillinge|18,8 42,10 20,26 40,28 14,52 26,50 36,50 50,52|0-2 1-3 2-3 2-4 2-5 3-6 3-7
Stier|8,10 26,30 34,34 30,40 40,30 56,10 24,52|0-1 1-3 3-2 2-4 4-5 3-6
Perseus|30,8 32,20 34,32 46,42 54,52 24,40 14,48|0-1 1-2 2-3 3-4 2-5 5-6
Pegasus|14,16 44,12 48,40 18,44 58,50 8,54|0-1 1-2 2-3 3-0 2-4 3-5
Skorpion|10,12 14,22 20,30 26,42 34,52 46,54 54,46 50,38 6,24|0-1 1-8 1-2 2-3 3-4 4-5 5-6 6-7
*Nördliche Krone|12,22 16,36 26,46 38,46 48,38 52,24|0-1 1-2 2-3 3-4 4-5
*Delfin|16,16 28,20 34,30 22,28 50,52|0-1 1-2 2-3 3-0 2-4
**Dein eigenes Sternbild|12,44 22,20 34,34 44,12 54,40 32,54|0-1 1-2 2-3 3-4 4-5 5-0`],
  ['kr', 'nacht', 'Kristalle', 'kristall', `Bergkristall|#DCE8EE|#B4CAD6|#fff|s
Amethyst|#8E5FB8|#6A3F94|#C3A0E0|s
Citrin|#E8B83F|#C08E1E|#F8E08E|s
Rosenquarz|#E8A8B8|#CC8094|#F9D8E0|o
Aquamarin|#7CC6D4|#4E9FB0|#C6EDF4|g
Topas|#E89A3A|#BE6E18|#F9CC88|g
Granat|#8E1F34|#64101F|#C9566C|g
Türkis|#3FB0A8|#2B8A84|#A5E3DE|o
Malachit|#2E8A5A|#1C6240|#8FD0AC|o
Onyx|#26262E|#14141A|#6B6B7A|o
Turmalin|#D9568E|#3F9A6A|#F6B4D0|s
Mondstein|#DDE4EE|#B9C8DE|#fff|o
Fluorit|#6E8FD0|#5FB08E|#C8D8F4|s
*Smaragd|#1F9A5E|#11683C|#7ADCA8|g
*Rubin|#CE1F3E|#94102A|#F4788E|g
*Saphir|#2A55C0|#183684|#86A8F2|g
*Opal|#EDE6E0|#9AD0D0|#F2A8C0|o
**Diamant|#E6F2F8|#B4D4E4|#fff|g`],
  ['ra', 'nacht', 'Feuerwerk', 'rakete', `Goldregen|#F2C14E|#FFE6A0|w
Rote Chrysantheme|#E0443A|#FFB08A|k
Blaue Pfingstrose|#4A8AE0|#BBD8FF|k
Grüner Kreisel|#4EB46A|#CFF5B8|r
Silberpalme|#C9D2DE|#fff|p
Lila Blüte|#9A5FD0|#E6C2FF|k
Orangener Stern|#EE8A2B|#FFE08A|s
Trauerweide|#E0A84A|#FFF0C0|w
Rosa Ring|#E86AA0|#FFD0E4|r
Türkiser Komet|#3FBAC0|#D6FBFA|s
Rot-weiße Rakete|#E0332E|#fff|k
Knallfrosch|#C7502E|#F2C14E|s
*Zweifarbige Palme|#E0443A|#4EB46A|p
*Mitternachtsblau|#3A4FB0|#F2C14E|r
**Die eine, die keiner erwartet hat|#FFC27A|#FF6AC0|w`],
  ['ta', 'tage', 'Besondere Tage', 'tag', `Silvester|#23305A|blitz
Neujahr|#3F78B0|sonne
Erster Schnee|#7FA8C8|wasser
Karneval|#C7302E|maske
Lautern hat gespielt|#8E2A2C|flagge
Geburtstag|#B5345E|geschenk
Advent|#2F5D50|baum
Regentag|#4A6A84|wasser
Vor acht Uhr|#E0862B|sonne
Nach zehn abends|#2B2F55|mond
Sonntagsruhe|#6E8A5A|ruhe
Gewitter|#4A3F6E|blitz
Hitzetag|#D9602B|sonne
Donnerstag, fast Wochenende|#5E6470|koffer`]
];
const TAGWANN = [(d) => d.getMonth() === 11 && d.getDate() === 31, (d) => d.getMonth() === 0 && d.getDate() === 1, () => !!W && [71, 73, 75, 77, 85, 86].includes(W.code), (d) => Anlass.karneval(d), (d) => !!fckSpiel(dk(d)), (d) => Anlass.geb(d), (d) => Anlass.advent(d) && d.getMonth() === 11, () => !!W && [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(W.code), (d) => d.getHours() >= 4 && d.getHours() < 8, (d) => d.getHours() >= 22 || d.getHours() < 3, (d) => d.getDay() === 0, () => !!W && [95, 96, 99].includes(W.code), () => !!W && W.grad >= 30, (d) => d.getDay() === 4 && d.getHours() < 18];
const SATZE = SATZ.map(([k, ort, n, mal, t]) => ({ k, ort, n, mal, l: t.split('\n').map((z, i) => { const s = (z.match(/^\*+/) || [''])[0].length, [name, ...w] = z.slice(s).split('|'); return { id: k + i, i, s, n: name, w, k }; }) })), SALLE = SATZE.flatMap((x) => x.l), SMAP = Object.fromEntries(SALLE.map((x) => [x.id, x])), satz = (k) => SATZE.find((x) => x.k === k);
/* zeichnet ein Stück; Werte, die der Zeichner für den Zufall braucht, hängen als Kennung hinten dran */
const sBild = (x, g) => { const m = satz(x.k).mal, w = [...x.w]; if (m === 'stein') { while (w.length < 3) w.push(''); w.push(x.id); } else if (['karte', 'platte', 'glas', 'schale'].includes(m)) w.push(x.id); return `<svg viewBox="0 0 64 64" width="${g || 64}" height="${g || 64}" aria-hidden="true">${MAL[m](...w)}</svg>`; };
const sHat = (id) => !!S.sammel.d[id] && !S.sammel.pack.includes(id), sZahl = (l) => l.filter((x) => sHat(x.id)).length, sVoll = (z) => sZahl(z.l) === z.l.length;
const sMenge = (m, g) => !g ? 1 : m < 12 ? 1 : m < 22 ? 2 : m < 40 ? 3 : m < 55 ? 5 : 6;
/* sucht n neue Stücke aus: erst was es nur heute gibt, dann vom gewählten Ort, möglichst aus verschiedenen Sätzen */
function sFinde(n) {
  const d = new Date(), neu_ = [], frei = (l) => l.filter((x) => !S.sammel.d[x.id] && !neu_.includes(x)), heute = frei(satz('ta').l).filter((x) => TAGWANN[x.i](d)); if (heute.length) neu_.push(heute[Math.random() * heute.length | 0]);
  while (neu_.length < n) { const a = frei(SALLE).filter((x) => x.k !== 'ta'), ort = S.sammel.ort ? a.filter((x) => satz(x.k).ort === S.sammel.ort) : [], b = ort.length ? ort : a, da = new Set(neu_.map((x) => x.k)), c = b.filter((x) => !da.has(x.k)), l = c.length ? c : b; if (!l.length) break; const g = [10, 7, 3]; let z = Math.random() * l.reduce((s, x) => s + g[x.s], 0); neu_.push(l.find((x) => (z -= g[x.s]) < 0) || l[l.length - 1]); }
  const k = heuteK(); neu_.forEach((x) => { S.sammel.d[x.id] = k; S.sammel.pack.push(x.id); }); V.auf = []; return neu_;
}
const sStueck = (x, da) => `<button class="sk ${da ? '' : 'fehlt'} ${da && x.s ? 'r' + x.s : ''}" ${da ? `data-a="auf:fundst/${x.id}"` : 'disabled'}>${sBild(x, 74)}<b>${da ? esc(x.n) : '?'}</b></button>`;
const packKarte = () => { const p = S.sammel.pack.map((id) => SMAP[id]).filter(Boolean), auf = (V.auf || []).map((id) => SMAP[id]); if (!p.length && !auf.length) return ''; return `<section class="karte pk"><div class="zw"><b>${p.length ? 'Das lag unterwegs' : 'Alles umgedreht'}</b><span class="s">${p.length ? 'Tipp zum Umdrehen' : ''}</span></div><div class="pkg">${auf.map((x) => `<div class="sk auf ${x.s ? 'r' + x.s : ''} ${V.dreh === x.id ? 'dreh' : ''}">${sBild(x, 74)}<b>${esc(x.n)}</b><span class="s">${SR[x.s] || esc(satz(x.k).n)}</span></div>`).join('')}${p.map((x) => `<button class="sk zu" data-a="dreh:${x.id}" aria-label="Fundstück umdrehen">${I('stern', 30)}</button>`).join('')}</div>${p.length > 2 ? '<div class="kn"><button class="breit" data-a="dreh:alle">Alle umdrehen</button></div>' : p.length ? '' : '<div class="kn"><button class="ja" data-a="packzu">Ab in die Sammlung</button></div>'}</section>`; };
const sReihe = () => `<section class="karte dicht">${zeile('auf:funde', 'stern', 'gelb', 'Deine Sammlung', `${sZahl(SALLE)} von ${SALLE.length}${SATZE.some(sVoll) ? ', ' + mz(SATZE.filter(sVoll).length, 'ein Satz komplett', 'Sätze komplett') : ''}`)}</section>`;
Object.assign(SICHT, {
  funde() {
    const n = sZahl(SALLE), neu_ = Object.keys(S.sammel.d).filter((id) => SMAP[id] && sHat(id)).sort((a, b) => S.sammel.d[a] < S.sammel.d[b] ? 1 : -1).slice(0, 6).map((id) => SMAP[id]);
    return bseite('fokus', 'Sammlung', `<section class="karte jetzt fk"><div class="k">Gefunden</div><h2>${n} von ${SALLE.length}</h2><div class="bal"><i style="width:${n / SALLE.length * 100}%"></i></div></section>${packKarte()}${neu_.length ? kopf('Zuletzt gefunden') + `<div class="skg">${neu_.map((x) => sStueck(x, true)).join('')}</div>` : '<p class="s lp">Jede Fokuszeit bringt etwas mit, je länger, desto mehr. Doppelte gibt es nicht.</p>'}
${SORTE.map(([o, name]) => { const l = SATZE.filter((z) => z.ort === o), a = l.flatMap((z) => z.l); return kopf(name, `<span class="s">${sZahl(a)} von ${a.length}</span>`) + `<div class="gitter">${l.map((z) => { const h = z.l.filter((x) => sHat(x.id)), v = h[h.length - 1] || z.l[0]; return `<button class="h ssz ${sVoll(z) ? 'voll' : ''} ${h.length ? '' : 'leer'}" data-a="auf:fundset/${z.k}"><span class="sbi">${sBild(v, 58)}</span><b>${esc(z.n)}</b><span class="s">${sVoll(z) ? 'Komplett' : `${h.length} von ${z.l.length}`}</span></button>`; }).join('')}</div>`; }).join('')}`, 'Alles, was du in deinen Fokuszeiten gefunden hast.');
  },
  fundset(k) { const z = satz(k); if (!z) return seite('Satz', ''); const n = sZahl(z.l); return bseite('fokus', z.n, `<section class="karte ${sVoll(z) ? 'neust' : ''}"><div class="zw"><b>${sVoll(z) ? 'Komplett!' : `${n} von ${z.l.length}`}</b><span class="s">${SORTE.find((o) => o[0] === z.ort)[1]}</span></div><div class="bal"><i style="width:${n / z.l.length * 100}%"></i></div></section><div class="skg">${z.l.map((x) => sStueck(x, sHat(x.id))).join('')}</div>`, z.ort === 'tage' ? 'Die gibt es nur, wenn der Tag passt. Fast alle kommen jedes Jahr wieder.' : ''); },
  fundst(id) { const x = SMAP[id], z = x && satz(x.k); if (!x || !sHat(id)) return seite('Fundstück', ''); return bseite('fokus', x.n, `<section class="karte sgr ${x.s ? 'r' + x.s : ''}">${sBild(x, 210)}</section><section class="karte dicht">${zeile('auf:fundset/' + z.k, 'liste', 'mint', z.n, `Nummer ${x.i + 1} von ${z.l.length}`)}<div class="zl"><span class="zt"><b>Gefunden</b><span class="s">${S.sammel.d[id] === heuteK() ? 'Heute' : datum(S.sammel.d[id], 1)}</span></span></div></section>`, SR[x.s]); }
});
Object.assign(AKT, {
  dreh(id) { const l = id === 'alle' ? [...S.sammel.pack] : [id], voll = new Set(SATZE.filter(sVoll).map((z) => z.k)); S.sammel.pack = S.sammel.pack.filter((x) => !l.includes(x)); V.auf = [...(V.auf || []), ...l]; V.dreh = l.length === 1 ? id : ''; buzz(); gespeichert(); V.dreh = ''; const f = SATZE.find((z) => sVoll(z) && !voll.has(z.k)), x = l.map((q) => SMAP[q]).sort((a, b) => b.s - a.s)[0]; if (f) sag(`Satz komplett: ${f.n}!`); else if (x.s) sag(`${SR[x.s]}: ${x.n}`); },
  packzu() { V.auf = []; AKT.auf('funde'); }, sort(o) { S.sammel.ort = S.sammel.ort === o ? '' : o; const t = $('fokt') && $('fokt').value; gespeichert(); if (t) $('fokt').value = t; }
});
