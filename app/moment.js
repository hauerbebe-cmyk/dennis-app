/* Kleine Momente: der Blick aufs Haus, dessen Licht gerade angeht, und weiche Übergänge zwischen den Seiten. */
'use strict';
const Blick = { t: 0, da: false,
  /* art 1: die Häuserzeile, 2: der Dom. Ist die Szene ohnehin zu sehen, passiert hier nichts. */
  an(art) {
    if (!welt || document.hidden || welt.ruhe || (!$('szene').hidden && scrollY < $('szene').offsetHeight * .5 && !this.da)) return; const b = $('blick'), c = $('c'); clearTimeout(this.t); clearTimeout(this.t2);
    if (!this.da) { this.da = true; b.append(c); } welt.nahZ = Math.max(art, welt.nahZ || 0); welt.pause = false; welt.groesse(); requestAnimationFrame(() => b.classList.add('da')); this.t = setTimeout(() => this.aus(), welt.nahZ === 2 ? 3400 : 2300);
  },
  aus() { const b = $('blick'); b.classList.remove('da'); this.t2 = setTimeout(() => { $('szene').prepend($('c')); this.da = false; welt.nahZ = 0; pause(); if (!$('szene').hidden) welt.bild(.001); }, 320); }
};
/* vor, zurück oder Tabwechsel; merkt sich beim Zurückgehen, wie weit gescrollt war */
const Gang = { tief: 0, y: [], tab: '',
  vor() { this.alt = scrollY; },
  nach() { const n = V.weg.length, r = n > this.tief ? 'vor' : n < this.tief ? 'rueck' : 'tab', s = $('seite'); if (r === 'vor') { this.y.length = this.tief; this.y[this.tief] = this.alt; } const y = r === 'rueck' && this.tab === V.tab ? this.y[n] || 0 : 0; this.tief = n; this.tab = V.tab; s.classList.remove('gvor', 'grueck', 'gtab'); void s.offsetWidth; s.classList.add('g' + r); scrollTo(0, y); }
};
