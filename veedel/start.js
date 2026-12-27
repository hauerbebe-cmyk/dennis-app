/* Start: Login prüfen, Stand vom Gerät zeigen, dann mit der Datenbank abgleichen */
'use strict';
(async () => {
  const C = window.DENNIS_CONFIG || {}, root = document.getElementById('root'), sb = supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } });
  const bild = (n, k) => `<div style="text-align:center"><img src="veedel/img/${n}.webp" alt="" width="130" height="130" class="${k || ''}"></div>`;
  let gestartet = false;
  const los = async (uid) => {
    if (gestartet) return; gestartet = true; const sp = new Speicher(sb, uid), stand = await sp.vomGeraet(), echt = await Geraet.lies(sp.k('echt')); geraet('uid', uid);
    if (echt && echt.tag !== dk(new Date())) echt.foods = [];
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    root.textContent = ''; ReactDOM.createRoot(root).render(React.createElement(Component, { sb, sp, stand, echt, ref: (c) => { if (c) window.veedel = c; } }));
  };
  const login = (fehler) => {
    root.innerHTML = `<form class="start">${bild('ellie', 'bob')}<h1 class="f" style="margin:0;text-align:center;font-size:32px">Hi Dennis</h1>
      <label for="le">E-Mail</label><input class="in" type="email" id="le" autocomplete="username" required><label for="lp">Passwort</label><input class="in" type="password" id="lp" autocomplete="current-password" required>
      <button class="k go f" id="lgo" style="margin-top:8px">Reingehen</button><p role="alert" id="lf" style="margin:0;text-align:center;color:#A3261B"></p></form>`;
    const f = root.querySelector('#lf'); f.textContent = fehler || '';
    root.querySelector('form').onsubmit = async (e) => {
      e.preventDefault(); const b = root.querySelector('#lgo'); b.disabled = true; f.textContent = '';
      const { data, error } = await sb.auth.signInWithPassword({ email: root.querySelector('#le').value.trim(), password: root.querySelector('#lp').value }).catch((x) => ({ error: x }));
      if (error) { b.disabled = false; f.textContent = /invalid login/i.test(error.message) ? 'E-Mail oder Passwort stimmt nicht.' : 'Anmelden hat nicht geklappt: ' + error.message; return; }
      los(data.user.id);
    };
  };
  let r; try { r = await sb.auth.getSession(); } catch (e) { r = { data: {}, error: e }; }
  if (r.data.session) return los(r.data.session.user.id);
  const uid = geraet('uid'); if (uid && r.error && /fetch|network|load failed/i.test(r.error.message + r.error.name)) return los(uid); // kein Netz, aber schon mal hier gewesen
  login();
})();
