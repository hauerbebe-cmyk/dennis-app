/* Empfängt Erinnerungen. Speichert bewusst nichts zwischen, damit Updates der App sofort ankommen. */
'use strict';
self.window = self; importScripts('config.js?v=2');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => e.waitUntil((async () => {
  let n = null;
  try { // der Text kommt direkt aus der eigenen Datenbank
    const a = await self.registration.pushManager.getSubscription(), C = self.DENNIS_CONFIG || {}, st = new AbortController(), t = setTimeout(() => st.abort(), 8000);
    const r = await fetch(C.supabaseUrl + '/rest/v1/rpc/erinner_holen', { method: 'POST', signal: st.signal, headers: { 'Content-Type': 'application/json', apikey: C.supabaseKey }, body: JSON.stringify({ adresse: a.endpoint }) }); clearTimeout(t); if (r.ok) n = await r.json();
  } catch (x) {}
  await self.registration.showNotification(n && n.titel || 'Schau kurz rein', { body: n ? n.inhalt : 'In deinem Köln ist noch was offen.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'dennis', renotify: true, data: { ziel: n && n.ziel || './' } });
})()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil((async () => {
  const z = new URL(e.notification.data && e.notification.data.ziel || './', self.registration.scope), l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const c = l.find((x) => { const u = new URL(x.url); return !u.pathname.endsWith('klassik.html'); }); if (c) { try { await c.focus(); } catch (x) {} c.postMessage({ auf: z.searchParams.get('auf') || '' }); return; } await self.clients.openWindow(z.href);
})()); });
