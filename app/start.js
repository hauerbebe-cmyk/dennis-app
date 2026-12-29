/* Start: Login prüfen, Stand vom Gerät zeigen, dann mit der Datenbank abgleichen */
'use strict';
(async () => {
  const C = window.DENNIS_CONFIG || {}, sb = supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } });
  let gestartet = false;
  const los = async (uid) => {
    if (gestartet) return; gestartet = true; const sp = new Speicher(sb, uid), stand = await sp.vomGeraet(), echt = await Geraet.lies(sp.k('echt')); geraet('uid', uid);
    if (echt && echt.tag !== heuteK()) echt.foods = echt.foods || []; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    starteApp({ sb, sp, stand, echt });
  };
  const login = () => {
    $('start').innerHTML = `<h1>Moin, Dennis</h1><form><label class="fe" for="le">E-Mail<input type="email" id="le" autocomplete="username" required></label><label class="fe" for="lp">Passwort<input type="password" id="lp" autocomplete="current-password" required></label><button class="ja" id="lgo">Reingehen</button><p role="alert" id="lf"></p></form>`;
    const f = $('lf'); $('start').querySelector('form').onsubmit = async (e) => {
      e.preventDefault(); const b = $('lgo'); b.disabled = true; f.textContent = '';
      const { data, error } = await sb.auth.signInWithPassword({ email: $('le').value.trim(), password: $('lp').value }).catch((x) => ({ error: x }));
      if (error) { b.disabled = false; f.textContent = /invalid login/i.test(error.message) ? 'E-Mail oder Passwort stimmt nicht.' : 'Anmelden hat nicht geklappt: ' + error.message; return; } los(data.user.id);
    };
  };
  let r; try { r = await sb.auth.getSession(); } catch (e) { r = { data: {}, error: e }; }
  if (r.data.session) return los(r.data.session.user.id);
  const uid = geraet('uid'); if (uid && r.error && /fetch|network|load failed/i.test(r.error.message + r.error.name)) return los(uid); // kein Netz, aber schon mal hier gewesen
  login();
})();
