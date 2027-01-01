/* Speichern: sofort auf dem Gerät (IndexedDB), kurz danach in Supabase.
   Jede Zeile (Einstellung, Habit-Tag, Journal-Eintrag) wird einzeln verglichen, darum gehen
   auch Änderungen ohne Netz oder von zwei Geräten nicht verloren. */
'use strict';
const KV = ['xp', 'coins', 'look', 'wear', 'own', 'deco', 'habits', 'routines', 'boss', 'wheel', 'expenses', 'shop', 'l', 'funde', 'tripDay', 'wort', 'plan', 'pr', 'auto', 'seit', 'tag', 'themen', 'kochen', 'erinner', 'mig', 'rennen', 'schulden', 'buecher', 'lesetage', 'raetsel', 'konzerte', 'alben', 'ideen', 'listen', 'hobbys', 'hobbylog', 'schirm', 'hobbyan', 'rezepte', 'orte', 'vision', 'insta', 'jchips', 'radlog', 'konzertpush', 'stadt', 'betze', 'lohn', 'fokus', 'rueck', 'geb', 'sammel', 'eing', 'tickets', 'farben', 'freunde', 'packen', 'gern', 'gfuer', 'merk', 'tans', 'wplan', 'tipps', 'kkat'];
const js = (v) => v === undefined ? undefined : JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, k) => { o[k] = x[k]; return o; }, {}) : x);

const Geraet = (() => {
  let db; const auf = () => db || (db = new Promise((ok, nein) => { const r = indexedDB.open('dennis-veedel', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); }));
  const tu = async (art, f) => { const d = await auf(); return new Promise((ok, nein) => { const t = d.transaction('kv', art), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nein(t.error); }); };
  return { lies: (k) => tu('readonly', (s) => s.get(k)).catch(() => undefined), setz: (k, v) => tu('readwrite', (s) => s.put(v, k)), weg: (k) => tu('readwrite', (s) => s.delete(k)).catch(() => {}), leer: () => tu('readwrite', (s) => s.clear()).catch(() => {}) };
})();

/* Stimmung pro Tag: der Abend zählt vor dem Morgen */
const tageAus = (l) => { const t = {}, a = {}; l.forEach((e) => { if (e.mood == null) return; const ab = e.typ !== 'morgen'; if (t[e.k] === undefined || (ab && !a[e.k])) { t[e.k] = e.mood; a[e.k] = ab; } }); return t; };

class Speicher {
  constructor(sb, uid) { this.sb = sb; this.uid = uid; this.base = new Map(); this.def = new Map(); this.status = 'laden'; this.zuletzt = null; this.ruf = () => {}; this.hol = null; }
  k(x) { return this.uid + '|' + x; }
  setze(st) { if (st === 'ok') this.zuletzt = new Date(); this.status = st; this.ruf(); }
  // ---- Zustand <-> Zeilen
  zeilen(s) {
    const m = new Map();
    KV.forEach((k) => { const v = k === 'habits' ? s.habits.map(({ log, ...h }) => h) : k === 'tag' ? { tagK: s.tagK, energy: s.energy, treats: s.treats, ord: s.ord[s.tagK] || [] } : s[k]; if (v !== undefined && v !== null) m.set('kv|' + k, js(v)); });
    s.habits.forEach((h) => Object.keys(h.log).forEach((d) => { if (h.log[d] > 0) m.set('log|' + h.id + '|' + d, String(h.log[d])); }));
    s.entries.forEach((e) => m.set('jour|' + e.id, js({ k: e.k, typ: e.typ, mood: e.mood, q: e.q, t: e.t, g: e.g, gut: e.gut, foto: !!e.foto, zeit: e.zeit })));
    return m;
  }
  zustand(m) {
    const s = {}, logs = {}, entries = [];
    m.forEach((v, key) => { const [a, b, c] = key.split('|'); if (a === 'log') (logs[b] = logs[b] || {})[c] = +v; else if (a === 'jour') entries.push({ id: +b, ...JSON.parse(v) }); else if (b === 'tag') { const t = JSON.parse(v); s.tagK = t.tagK; s.energy = t.energy; s.treats = t.treats; s.ord = { [t.tagK]: t.ord || [] }; } else s[b] = JSON.parse(v); });
    if (s.habits) s.habits = s.habits.map((h) => ({ ...h, log: logs[h.id] || {} }));
    s.entries = entries.sort((a, b) => a.k === b.k ? b.id - a.id : a.k < b.k ? 1 : -1);
    s.tage = tageAus(s.entries);
    return s;
  }
  // ---- Gerät
  async vomGeraet() { const g = await Geraet.lies(this.k('stand')); if (!g) return null; this.base = new Map(g.base); return { ...this.zustand(new Map(g.zeilen)), entwurf: g.entwurf }; }
  async aufsGeraet(s) { await Geraet.setz(this.k('stand'), { zeilen: [...this.zeilen(s)], base: [...this.base], entwurf: s.j && (s.j.t || s.j.foto) ? s.j : null }); }
  // ---- Supabase
  async alles(tab, spalten, ord) { const l = []; for (let i = 0; ; i += 1000) { let q = this.sb.from(tab).select(spalten); ord.forEach((o) => { q = q.order(o); }); const { data, error } = await q.range(i, i + 999); if (error) throw error; l.push(...data); if (data.length < 1000) return l; } }
  async fern() {
    const [kv, log, jour] = await Promise.all([this.alles('veedel_state', 'key,value', ['key']), this.alles('habit_log', 'habit_id,date,n', ['habit_id', 'date']), this.alles('journal', 'id,date,typ,mood,frage,text,tags,gut,foto,zeit', ['id'])]), m = new Map();
    kv.forEach((r) => m.set('kv|' + r.key, js(r.value))); log.forEach((r) => m.set('log|' + r.habit_id + '|' + r.date, String(r.n)));
    jour.forEach((r) => m.set('jour|' + r.id, js({ k: r.date, typ: r.typ, mood: r.mood, q: r.frage, t: r.text, g: r.tags, gut: r.gut, foto: r.foto, zeit: r.zeit })));
    return m;
  }
  mische(lokal, fern) { // unverändert hier -> Stand aus der Datenbank, sonst gewinnt die eigene Änderung
    const neu = new Map();
    new Set([...lokal.keys(), ...fern.keys()]).forEach((k) => {
      const L = lokal.get(k), R = fern.get(k), alt = this.base.get(k), B = alt === undefined ? this.def.get(k) : alt; let v = L;
      if (L === undefined) v = alt === undefined ? R : undefined; else if (L === B && L !== R) v = R === undefined && (alt === undefined || k.startsWith('kv|')) ? L : R;
      if ((k === 'kv|xp' || k === 'kv|coins') && B !== undefined && L !== B && R !== undefined && R !== B) v = js(Math.max(0, +R + +L - +B)); // auf beiden Geräten gesammelt: beides zählt
      if (v !== undefined) neu.set(k, v);
    });
    return neu;
  }
  art(e) { const c = String(e && (e.code || '')), t = String(e && e.message || e); return c === 'PGRST205' || c === '42P01' || /schema cache/.test(t) ? 'fehlt' : /fetch|network|load failed|timeout|abort/i.test(t) || !navigator.onLine ? 'offline' : 'fehler'; }
  /* gleicht ab: lies() liefert den aktuellen Zustand, setz(teil) übernimmt Neues */
  async abgleich(lies, setz) {
    if (this.lauf) { this.noch = true; return this.lauf; }
    this.lauf = (async () => {
      try {
        if (this.status !== 'ok') this.setze(this.status === 'laden' ? 'laden' : 'sichert');
        const fern = await this.fern(), lokal = this.zeilen(lies()), neu = this.mische(lokal, fern); this.base = fern;
        if ([...neu].some(([k, v]) => lokal.get(k) !== v) || [...lokal.keys()].some((k) => !neu.has(k))) await setz(this.zustand(neu));
        await this.sende(lies); this.setze('ok');
      } catch (e) { console.warn('Abgleich', e); this.fehler = String(e && e.message || e); this.setze(this.art(e)); }
    })();
    await this.lauf; this.lauf = null; if (this.noch) { this.noch = false; return this.schicke(lies); }
  }
  async schicke(lies) { // nur eigene Änderungen
    if (this.lauf) { this.noch = true; return this.lauf; } if (this.status === 'laden') return;
    if (this.status !== 'ok' && this.status !== 'sichert') return this.nachholen && this.nachholen();
    this.lauf = (async () => { try { this.setze('sichert'); await this.sende(lies); this.setze('ok'); } catch (e) { console.warn('Sichern', e); this.fehler = String(e && e.message || e); this.setze(this.art(e)); } })();
    await this.lauf; this.lauf = null; if (this.noch) { this.noch = false; return this.schicke(lies); }
  }
  offen(s) { const l = this.zeilen(s); return [...l].some(([k, v]) => this.base.get(k) !== v) || [...this.base.keys()].some((k) => !k.startsWith('kv|') && !l.has(k)); }
  async sende(lies) {
    const L = this.zeilen(lies()), sb = this.sb, u = this.uid, zeit = new Date().toISOString(), gut = (r) => { if (r.error) throw r.error; }, kv = [], log = [], jour = [], wegL = {}, wegJ = [];
    L.forEach((v, k) => { if (this.base.get(k) === v) return; const [a, b, c] = k.split('|'); if (a === 'kv') kv.push([k, v, { user_id: u, key: b, value: JSON.parse(v), updated_at: zeit }]); else if (a === 'log') log.push([k, v, { user_id: u, habit_id: b, date: c, n: +v, updated_at: zeit }]); else { const e = JSON.parse(v); jour.push([k, v, { user_id: u, id: +b, date: e.k, typ: e.typ, mood: e.mood, frage: e.q, text: e.t, tags: e.g, gut: e.gut, foto: e.foto, zeit: e.zeit, updated_at: zeit }]); } });
    this.base.forEach((_, k) => { if (L.has(k)) return; const [a, b, c] = k.split('|'); if (a === 'log') (wegL[b] = wegL[b] || []).push(c); else if (a === 'jour') wegJ.push(b); });
    const hoch = async (tab, l, konflikt) => { for (let i = 0; i < l.length; i += 500) { const t = l.slice(i, i + 500); gut(await sb.from(tab).upsert(t.map((x) => x[2]), { onConflict: konflikt })); t.forEach(([k, v]) => this.base.set(k, v)); } };
    await hoch('journal', jour, 'user_id,id'); await hoch('habit_log', log, 'user_id,habit_id,date'); await hoch('veedel_state', kv, 'user_id,key');
    for (const h of Object.keys(wegL)) for (let i = 0; i < wegL[h].length; i += 100) { const t = wegL[h].slice(i, i + 100); gut(await sb.from('habit_log').delete().eq('habit_id', h).in('date', t)); t.forEach((d) => this.base.delete('log|' + h + '|' + d)); }
    if (wegJ.length) { gut(await sb.from('journal').delete().in('id', wegJ)); wegJ.forEach((j) => this.base.delete('jour|' + j)); }
    await this.aufsGeraet(lies()); this.fotoOffen = false; await this.fotosHoch().catch((e) => { console.warn('Foto', e); this.fotoOffen = true; });
  }
  // ---- Fotos: eigener privater Speicher, Pfad <Nutzer>/<Eintrag>.jpg
  pfad(id) { return this.uid + '/' + id + '.jpg'; }
  async merkListe(n, f) { this.kette = (this.kette || Promise.resolve()).then(async () => { const l = f(await Geraet.lies(this.k(n)) || []); await Geraet.setz(this.k(n), l); }).catch(() => {}); return this.kette; }
  async fotoNeu(id, url) { await Geraet.setz(this.k('foto|' + id), url); await this.merkListe('fotoHoch', (l) => [...l, id]); }
  async fotoWeg(id) { await Geraet.weg(this.k('foto|' + id)); await this.merkListe('fotoHoch', (l) => l.filter((x) => x !== id)); await this.merkListe('fotoWeg', (l) => [...l, id]); }
  async fotosHoch() {
    const eimer = this.sb.storage.from('journal');
    for (const id of await Geraet.lies(this.k('fotoHoch')) || []) { const url = await Geraet.lies(this.k('foto|' + id)); if (url) { const b = await (await fetch(url)).blob(), r = await eimer.upload(this.pfad(id), b, { contentType: 'image/jpeg', upsert: true }); if (r.error) throw r.error; } await this.merkListe('fotoHoch', (l) => l.filter((x) => x !== id)); }
    const w = await Geraet.lies(this.k('fotoWeg')) || []; if (w.length) { const r = await eimer.remove(w.map((id) => this.pfad(id))); if (r.error) throw r.error; await this.merkListe('fotoWeg', (l) => l.filter((x) => !w.includes(x))); }
  }
  async foto(id) {
    const da = await Geraet.lies(this.k('foto|' + id)); if (da) return da; const { data, error } = await this.sb.storage.from('journal').download(this.pfad(id)); if (error) throw error;
    const url = await new Promise((ok, nein) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = nein; r.readAsDataURL(data); }); Geraet.setz(this.k('foto|' + id), url).catch(() => {}); return url;
  }
}
