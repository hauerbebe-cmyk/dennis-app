/* Empfängt Erinnerungen und hält die App auf dem Gerät bereit, damit sie auch ohne Netz startet.
   Die Startseite kommt immer zuerst aus dem Netz, damit Updates sofort da sind. Erst wenn alle ihre Dateien geladen sind, ersetzt sie den alten Stand. */
'use strict';
self.window = self; importScripts('config.js?v=2');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
const LAGER = 'dennis-app', DAZU = ['app/figtree.woff2', 'app/serif.woff2', 'manifest.json'], start = () => new URL('./', self.registration.scope).href;
async function merken(antwort) {
  const c = await caches.open(LAGER), t = await antwort.clone().text(), l = [...t.matchAll(/(?:src|href)="((?!https?:|data:|#)[^"]+)"/g)].map((m) => m[1]).concat(DAZU).map((x) => new URL(x, self.registration.scope).href), da = (await c.keys()).map((r) => r.url), neu = l.filter((u) => !da.includes(u));
  await Promise.all(neu.map(async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u); await c.put(u, r); })); await c.put(start(), antwort); await Promise.all(da.filter((u) => u !== start() && !l.includes(u)).map((u) => c.delete(u)));
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), sc = new URL(self.registration.scope); if (e.request.method !== 'GET' || u.origin !== sc.origin || !u.pathname.startsWith(sc.pathname)) return; const pfad = u.pathname.slice(sc.pathname.length);
  if (pfad === '' || pfad === 'index.html') { // höchstens vier Sekunden warten, dann der Stand vom Gerät
    const netz = fetch(e.request), alt = () => caches.match(start()); e.waitUntil(netz.then((r) => r.ok && !r.redirected ? merken(r.clone()) : 0).catch(() => {}));
    e.respondWith((async () => { const r = await Promise.race([netz.catch(() => null), new Promise((f) => setTimeout(f, 4000, null))]); return r || await alt() || netz; })()); return;
  }
  if (pfad.startsWith('app/') || /^(config\.js|manifest\.json|icon-)/.test(pfad)) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
self.addEventListener('push', (e) => e.waitUntil((async () => {
  if (e.notification) return; // steckt schon alles drin, das iPhone zeigt sie selbst (update_9.sql)
  let n = null; try { const d = e.data && e.data.json(), m = d && d.notification; if (m && m.title) n = { titel: m.title, inhalt: m.body || '', ziel: m.navigate || './' }; } catch (x) {}
  if (!n) try { // ohne Text: aus der eigenen Datenbank holen
    const a = await self.registration.pushManager.getSubscription(), C = self.DENNIS_CONFIG || {}, st = new AbortController(), t = setTimeout(() => st.abort(), 5000);
    const r = await fetch(C.supabaseUrl + '/rest/v1/rpc/erinner_holen', { method: 'POST', signal: st.signal, headers: { 'Content-Type': 'application/json', apikey: C.supabaseKey }, body: JSON.stringify({ adresse: a.endpoint }) }); clearTimeout(t); if (r.ok) n = await r.json();
  } catch (x) {}
  await self.registration.showNotification(n && n.titel || 'Schau kurz rein', { body: n ? n.inhalt : 'In deinem Köln ist noch was offen.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'dennis', renotify: true, data: { ziel: n && n.ziel || './' } });
})()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil((async () => {
  const z = new URL(e.notification.data && e.notification.data.ziel || './', self.registration.scope), l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const c = l.find((x) => { const u = new URL(x.url); return !u.pathname.endsWith('klassik.html'); }); if (c) { try { await c.focus(); } catch (x) {} c.postMessage({ auf: z.searchParams.get('auf') || '' }); return; } await self.clients.openWindow(z.href);
})()); });
