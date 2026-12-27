/* Kleine Laufzeit: übersetzt die Vorlage in index.html (<template id="tpl">) einmalig in React-Elemente.
   {{wert}} = Platzhalter, <sc-if value>, <sc-for list as>. */
'use strict';
const Laufzeit = (() => {
  const h = React.createElement, F = React.Fragment;
  const weg = (p) => { const a = p.trim().split('.'); return a.length === 1 ? (sc) => sc[a[0]] : (sc) => a.reduce((o, k) => o == null ? o : o[k], sc); };
  const wert = (v) => { // Text mit Platzhaltern -> Funktion oder fester Wert
    const ganz = v.match(/^\{\{([^}]*)\}\}$/); if (ganz) return { f: weg(ganz[1]) };
    if (!v.includes('{{')) return { fest: v };
    const t = v.split(/\{\{([^}]*)\}\}/).map((x, i) => i % 2 ? weg(x) : x);
    return { f: (sc) => { let s = ''; for (const x of t) { if (typeof x === 'string') s += x; else { const y = x(sc); if (y != null) s += y; } } return s; } };
  };
  const stile = new Map(), stil = (s) => {
    let o = stile.get(s); if (o) return o; o = {};
    s.split(';').forEach((d) => { const i = d.indexOf(':'); if (i > 0) { const k = d.slice(0, i).trim(); o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = d.slice(i + 1).trim(); } });
    if (stile.size > 3000) stile.clear(); stile.set(s, o); return o;
  };
  const NAME = { class: 'className', for: 'htmlFor', onclick: 'onClick', onchange: 'onChange', onkeydown: 'onKeyDown', inputmode: 'inputMode', tabindex: 'tabIndex' };
  const name = (k) => NAME[k] || (/^(aria|data)-/.test(k) ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));
  const kinder = (n) => { const l = [...n.childNodes].map(bau).filter(Boolean); return (sc) => l.map((f, i) => f(sc, i)); };
  function bau(n) {
    if (n.nodeType === 3) { if (/^\s*\n\s*$/.test(n.data)) return null; const w = wert(n.data); return w.f ? (sc) => { const x = w.f(sc); return x == null ? null : String(x); } : () => w.fest; }
    if (n.nodeType !== 1) return null;
    const t = n.localName, k = kinder(n);
    if (t === 'sc-if') { const w = wert(n.getAttribute('value')); return (sc, key) => w.f(sc) ? h(F, { key }, ...k(sc)) : null; }
    if (t === 'sc-for') { const w = wert(n.getAttribute('list')), as = n.getAttribute('as'); return (sc, key) => h(F, { key }, ...(w.f(sc) || []).map((x, i) => { const s2 = Object.create(sc); s2[as] = x; return h(F, { key: x && x.key !== undefined ? x.key : i }, ...k(s2)); })); }
    const fest = {}, dyn = [];
    for (const a of n.attributes) {
      const p = name(a.name), w = wert(a.value);
      if (w.f) dyn.push([p, p === 'style' ? (sc) => stil(w.f(sc)) : p === 'checked' || p === 'disabled' ? (sc) => !!w.f(sc) : w.f]);
      else fest[p] = p === 'style' ? stil(w.fest) : w.fest;
    }
    const leer = !n.childNodes.length;
    return (sc, key) => { const p = { key, ...fest }; for (const [a, f] of dyn) p[a] = f(sc); return leer ? h(t, p) : h(t, p, ...k(sc)); };
  }
  let ansicht = null;
  return class extends React.Component {
    render() { if (!ansicht) ansicht = kinder(document.getElementById('tpl').content); return h(F, null, ...ansicht(this.renderVals())); }
  };
})();
