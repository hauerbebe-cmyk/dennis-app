/* Erinnerungen: Zeiten liegen in S.erinner, verschickt wird aus der Datenbank (update_4.sql), empfangen in sw.js */
'use strict';
const erinnerAnfang = () => [{ id: 'mittag', zeit: '12:30', art: 'jetzt', text: '', an: true }, { id: 'abend', zeit: '20:30', art: 'journal', text: '', an: true }];
const EART = [['jetzt', 'Was gerade dran ist', 'Kommt nur, wenn noch was offen ist'], ['journal', 'Journal', 'Kommt nur, wenn du noch nichts geschrieben hast'], ['todos', 'ToDos', 'Kommt nur, wenn was fällig ist'], ['eigen', 'Eigener Text', 'Kommt jeden Tag']];
const Erinner = {
  stand: 'laden', pub: '', // laden | nichthier | gesperrt | fehlt | offline | aus | an
  geht: () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
  key() { const s = this.pub.replace(/-/g, '+').replace(/_/g, '/'); return Uint8Array.from(atob(s + '='.repeat(-s.length & 3)), (c) => c.charCodeAt(0)); },
  gleich(a) { const k = a && a.options && a.options.applicationServerKey; return !k || [...new Uint8Array(k)].join() === [...this.key()].join(); },
  async pruefe() {
    if (!sb) { this.stand = 'aus'; return; } if (!this.geht()) { this.stand = 'nichthier'; return; }
    try {
      this.reg = await navigator.serviceWorker.register('sw.js'); const { data, error } = await sb.rpc('erinner_schluessel'); if (error) throw error; this.pub = data; sb.rpc('app_stand').then((r) => { this.sieben = !r.error; }, () => {}); let a = await this.reg.pushManager.getSubscription();
      if (Notification.permission === 'denied') { this.stand = 'gesperrt'; return; } if (a && !this.gleich(a)) { await a.unsubscribe(); a = null; }
      if (a && Notification.permission === 'granted' && geraet('erinnern') !== 0) { await this.melde(a); this.stand = 'an'; } else this.stand = 'aus';
    } catch (e) { console.warn('Erinnerungen', e); const c = String(e && e.code || ''); this.stand = ['PGRST202', '42883', '42P01'].includes(c) || /schema cache/.test(e && e.message || '') ? 'fehlt' : 'offline'; }
  },
  async melde(a) { const { error } = await sb.from('push_abo').upsert({ endpoint: a.endpoint, geraet: /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : 'Gerät' }, { onConflict: 'endpoint' }); if (error) throw error; },
  async an() {
    const p = await Notification.requestPermission(); if (p !== 'granted') { this.stand = p === 'denied' ? 'gesperrt' : 'aus'; zeig(); return; }
    try { const r = await navigator.serviceWorker.ready, a = await r.pushManager.getSubscription() || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: this.key() }); await this.melde(a); geraet('erinnern', 1); this.stand = 'an'; sag('Erinnerungen sind an'); } catch (e) { console.warn(e); sag('Hat nicht geklappt: ' + (e && e.message || 'kein Netz')); } zeig();
  },
  async aus() { try { const a = await this.reg.pushManager.getSubscription(); if (a) { const { error } = await sb.from('push_abo').delete().eq('endpoint', a.endpoint); if (error) throw error; await a.unsubscribe(); } geraet('erinnern', 0); this.stand = 'aus'; sag('Auf diesem Gerät sind sie aus'); } catch (e) { sag('Grad kein Netz, versuch’s gleich nochmal'); } zeig(); },
  async test() { sag('Moment, ich klingel mal an'); const { data, error } = await sb.rpc('erinner_test'); sag(error ? 'Hat nicht geklappt: ' + error.message : data === 0 ? 'Dieses Handy ist noch nicht angemeldet' : data >= 200 && data < 300 ? 'Unterwegs, müsste gleich da sein' : 'Der Push-Dienst sagt nein (' + data + ')'); if (!error && (data === 404 || data === 410)) { await this.pruefe(); zeig(); } }
};
const erinnerText = () => ({ laden: 'Moment', nichthier: 'Klappt nur in der App auf dem Homescreen', gesperrt: 'Vom iPhone gesperrt', fehlt: 'Brauchen noch ein Datenbank-Update', offline: 'Gerade kein Netz', aus: 'Aus', an: (() => { const l = S.erinner.filter((x) => x.an && !String(x.id).startsWith('fokus')).map((x) => x.zeit).sort(); return l.length ? 'Um ' + l.join(' und ') : 'An, aber ohne Zeiten'; })() })[Erinner.stand];
const erinnerKarte = () => Erinner.stand === 'aus' && sb && geraet('erinnern') === undefined && (geraet('erinnerfrage') || 0) < Date.now() ? `<section class="karte"><b>Soll ich dich erinnern?</b><div class="s">Ein-, zweimal am Tag, und nur wenn noch was offen ist.</div><div class="kn"><button class="ja" data-a="ean">Gerne</button><button class="nein" data-a="espaeter">Später</button></div></section>` : '';
Object.assign(SICHT, {
  erinnern() {
    const st = Erinner.stand, t = { laden: 'Moment, ich schau nach.', nichthier: 'Öffne die App über das Icon auf deinem Homescreen. Im Browser dürfen Web-Apps auf dem iPhone nicht erinnern.', gesperrt: 'Dein iPhone lässt keine Mitteilungen zu. Geh in die iPhone-Einstellungen, dort auf Mitteilungen, dann auf Dennis, und schalte sie ein.', fehlt: 'Der Datenbank fehlt noch das Update 4. Danach kannst du sie hier einschalten.', offline: 'Ich komme gerade nicht an die Datenbank.', aus: 'Auf diesem Gerät sind sie noch aus.', an: 'Auf diesem Gerät sind sie an.' }[st];
    return seite('Erinnerungen', `<section class="karte"><div>${t}</div>${st === 'aus' ? '<div class="kn"><button class="ja" data-a="ean">Einschalten</button></div>' : st === 'an' ? '<div class="kn"><button class="ja" data-a="etest">Test schicken</button><button class="nein" data-a="eaus">Ausschalten</button></div>' : st === 'laden' || !sb ? '' : '<div class="kn"><button class="ja" data-a="enochmal">Nochmal prüfen</button></div>'}</section>
${S.erinner.map((x, i) => String(x.id).startsWith('fokus') ? '' : `<section class="karte form"><div class="er"><input type="time" step="300" id="ez${i}" data-ez="${i}" value="${esc(x.zeit)}" aria-label="Uhrzeit"><span class="zt"></span>${kreis('ean:' + i, x.an, 'Erinnerung um ' + x.zeit)}</div>${wahl('eart' + i, EART.map((a) => ['Dran', 'Journal', 'ToDos', 'Eigenes'][EART.indexOf(a)]), EART.findIndex((a) => a[0] === x.art))}${x.art === 'eigen' ? `<input class="such" id="et${i}" data-et="${i}" value="${esc(x.text)}" placeholder="Woran soll ich dich erinnern?" aria-label="Text">` : ''}<div class="er"><span class="s zt">${EART.find((a) => a[0] === x.art)[2]}</span><button class="link klein" data-a="erweg:${i}">Weg</button></div></section>`).join('')}${S.erinner.length < 6 ? '<button class="breit" data-a="eneu">Noch eine Zeit</button>' : ''}${kopf('Konzerte')}<section class="karte"><div class="er"><span class="zt"><b>Neue Konzerte in Köln</b><span class="s">Tagsüber, alles in einer Mitteilung</span></span>${kreis('kpush', S.konzertpush.an, 'Neue Konzerte melden')}</div>${st === 'an' && S.konzertpush.an ? '<div class="kn"><button class="breit" data-a="ktest">Test schicken</button></div>' : ''}</section>`, 'Lieber wenige, dann nimmst du sie ernst. Auf fünf Minuten genau, nach Kölner Zeit.');
  }
});
Object.assign(AKT, {
  ean() { Erinner.an(); }, eaus() { Erinner.aus(); }, etest() { Erinner.test(); }, async enochmal() { Erinner.stand = 'laden'; zeig(); await Erinner.pruefe(); zeig(); }, espaeter() { geraet('erinnerfrage', Date.now() + 3 * 864e5); zeig(); },
  eneu() { S.erinner.push({ id: neuId('e'), zeit: '17:30', art: 'eigen', text: '', an: true }); gespeichert(); }, erweg(i) { const a = S.erinner.splice(i, 1)[0]; gespeichert(); sag('Gelöscht', () => S.erinner.splice(i, 0, a)); }
});
for (let i = 0; i < 6; i++) AKT['eart' + i] = (j) => { S.erinner[i].art = EART[j][0]; gespeichert(); };
AKT.ktest = async () => { sag('Moment, ich klingel mal an'); const { data, error } = await sb.rpc('konzert_test'); sag(error ? (error.code === 'PGRST202' ? 'Der Datenbank fehlt noch das Update 6' : 'Hat nicht geklappt: ' + error.message) : data === 0 ? 'Dieses Handy ist noch nicht angemeldet' : data >= 200 && data < 300 ? 'Unterwegs, müsste gleich da sein' : 'Der Push-Dienst sagt nein (' + data + ')'); };
HAK.kpush = () => { S.konzertpush = { an: !S.konzertpush.an }; buzz(); gespeichert(); };
HAK.ean = (i) => { S.erinner[i].an = !S.erinner[i].an; buzz(); gespeichert(); };
document.addEventListener('input', (e) => { const d = e.target.dataset; if (d.et !== undefined) { S.erinner[+d.et].text = e.target.value; merke(); } });
document.addEventListener('change', (e) => { const d = e.target.dataset; if (d.ez !== undefined && /^\d\d:\d\d$/.test(e.target.value)) { const [h, m] = e.target.value.split(':').map(Number); S.erinner[+d.ez].zeit = zwei(h) + ':' + zwei(Math.floor(m / 5) * 5); e.target.value = S.erinner[+d.ez].zeit; merke(); } });
/* aus einer Mitteilung direkt an die richtige Stelle */
function springAuf(z) { if (!z || (z === 'heute' && S.fokus.an)) { if (S.fokus.an) { AKT.tab('leben'); AKT.auf('fokus'); } return; } const [a, id] = z.split('/'); if (a === 'journal') AKT.tab('journal'); else if (a === 'todos') { AKT.tab('leben'); AKT.auf('todos'); } else if (a === 'kochen') { AKT.tab('leben'); AKT.auf('kochen'); } else if (a === 'konzerte' || a === 'kk') { AKT.tab('leben'); AKT.auf('musik'); Kz.zeit = 0; AKT.kzauf(a === 'kk' ? 'neu' : id); if (a === 'kk') AKT.auf(z); } else { AKT.tab('heute'); if (a === 'h') { const i = dran().findIndex((x) => x.id === id); if (i >= 0) { V.vor = i; zeig(); } } } }
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (S && e.data && 'auf' in e.data) springAuf(e.data.auf || 'heute'); });
