/* Compte facultatif : connexion par e-mail avec Firebase (Google), liste rangée dans Firestore.
   Les règles de la base ne laissent chacun lire et écrire que sa propre liste. */
const Cloud = (() => {
  const PROJECT = 'mystream-1d5de';   // projet Firebase ; vide = compte désactivé
  const KEY = 'AIzaSyAEkUNSE5gtZr0UFFg0Dq-ImelIhsyytiE';   // identifiant public du projet, pas un secret
  const COLL = ['list', 'seen', 'likes', 'nope', 'notes'], ONE = ['plats', 'accent', 'only'];
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const pipe = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S)).arrayBuffer());
  const zip = async o => b64(await pipe(enc.encode(JSON.stringify(o)), new CompressionStream('gzip')));
  const unzip = async b => JSON.parse(dec.decode(await pipe(b, new DecompressionStream('gzip'))));

  /* Connexion */
  let tok = null;
  async function auth(kind, body) {
    let r; try { r = await ms.auth(kind, KEY, body, I18N.lang); } catch { throw new Error('CLOUD'); }
    if (r.status === 200) return r.body;
    throw new Error(String(r.body?.error?.message || 'CLOUD').split(' ')[0]);
  }
  const keep = r => { tok = { id: r.idToken || r.id_token, end: Date.now() + (+(r.expiresIn || r.expires_in) - 90) * 1000 }; };
  async function token() {
    if (tok && Date.now() < tok.end) return tok.id;
    try { const r = await auth('refresh', { refresh_token: D.acc.rt }); keep(r); D.acc.rt = r.refresh_token; return tok.id; }
    catch (e) { if (/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|INVALID_GRANT_TYPE|MISSING_REFRESH_TOKEN/.test(e.message)) throw new Error('RELOG'); throw new Error('CLOUD'); }
  }
  async function get() {
    const r = await ms.cloud('GET', PROJECT, 'u/' + D.acc.uid, { tok: await token() }); if (r.status === 404) return null;
    if (r.status === 401) tok = null; if (r.status !== 200) throw new Error('CLOUD');
    return { d: r.body.fields.d.stringValue, at: r.body.updateTime };
  }
  // false : un autre appareil a écrit entre-temps, il faut relire.
  async function put(d, at) {
    if (d.length > 890000) throw new Error('PLEIN');
    const r = await ms.cloud('PATCH', PROJECT, 'u/' + D.acc.uid, { d, at, tok: await token() }); if (r.status === 200) return true;
    if ([400, 409, 412].includes(r.status) && /FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND/.test(JSON.stringify(r.body))) return false;
    throw new Error('CLOUD');
  }

  /* Chaque élément a la date de son dernier changement : au mélange, le plus récent gagne, suppressions comprises. */
  let snap = null;
  const flat = () => { const m = new Map(); for (const c of COLL) for (const k in D[c]) m.set(c + '|' + k, JSON.stringify(D[c][k])); for (const c of ONE) m.set(c, JSON.stringify(D[c])); return m; };
  function stamp() {
    const now = flat(), t = D.t = D.t || {}, d = Date.now();
    if (!snap) { snap = now; for (const k of now.keys()) if (!t[k]) t[k] = ONE.includes(k) ? 1 : d; return; }
    for (const [k, v] of now) if (snap.get(k) !== v) t[k] = d;
    for (const k of snap.keys()) if (!now.has(k)) t[k] = d;
    for (const k in t) if (!now.has(k) && d - t[k] > 180 * 864e5) delete t[k];
    snap = now;
  }
  const pack = () => { stamp(); const o = { t: D.t }; for (const c of [...COLL, ...ONE]) o[c] = D[c]; return o; };
  function merge(o) {
    stamp(); let mine = false, theirs = false; const t = D.t, all = new Set([...Object.keys(t), ...Object.keys(o.t || {})]);
    const order = [...all].sort((a, b) => (o.t?.[a] || 0) - (o.t?.[b] || 0));
    for (const k of order) {
      const a = t[k] || 0, b = o.t?.[k] || 0; if (a === b) continue; if (a > b) { mine = true; continue; }
      const i = k.indexOf('|'), c = i < 0 ? k : k.slice(0, i); t[k] = b;
      if (i < 0) { if (ONE.includes(c) && o[c] !== undefined) D[c] = o[c]; } else if (COLL.includes(c)) { const x = k.slice(i + 1); if (o[c] && x in o[c]) D[c][x] = o[c][x]; else delete D[c][x]; }
      theirs = true;
    }
    snap = flat(); return { mine, theirs };
  }
  let busy = null, timer, last = 0;
  const A = { on: () => !!PROJECT, state: '', last: () => last, in: () => !!(D.acc && D.acc.rt && !D.acc.relog) };
  A.sync = () => busy || (busy = (async () => {
    const acc = D.acc; if (!A.in() || !PROJECT) return false; let changed = false;
    try {
      for (let i = 0; i < 4; i++) {
        const r = await get(), m = r ? merge(await unzip(un64(r.d))) : { mine: true, theirs: false }; changed = changed || m.theirs;
        if (D.acc !== acc) return changed;
        if (!m.mine || await put(await zip(pack()), r?.at)) { A.state = 'ok'; last = Date.now(); break; }
      }
      await ms.save(D);
    } catch (e) {
      A.state = { PLEIN: 'full', RELOG: 'relog' }[e.message] || 'off';
      if (e.message === 'RELOG' && D.acc === acc) { acc.relog = true; await ms.save(D); }
    }
    return changed;
  })().finally(() => { busy = null; }));
  A.later = () => { stamp(); if (A.in() && PROJECT) { clearTimeout(timer); timer = setTimeout(() => A.sync().then(A.done), 2500); } };
  A.done = () => {};
  async function enter(r, email) {
    if (busy) await busy; keep(r); D.acc = { email, uid: r.localId, rt: r.refreshToken };
    await A.sync(); await ms.save(D);
    if (D.old) { const o = D.old; await ms.cloud('DELETE', PROJECT, 'c/' + o, {}).then(x => { if (x.status === 200) delete D.old; }, () => {}); await ms.save(D); }
  }
  A.create = async (email, password) => {
    const r = await auth('signUp', { email, password, returnSecureToken: true });
    stamp(); for (const c of ONE) D.t[c] = Date.now();
    auth('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: r.idToken }).catch(() => {});
    await enter(r, email);
  };
  A.login = async (email, password) => enter(await auth('signInWithPassword', { email, password, returnSecureToken: true }), email);
  A.reset = email => auth('sendOobCode', { requestType: 'PASSWORD_RESET', email });
  A.logout = async () => { clearTimeout(timer); tok = null; delete D.acc; A.state = ''; await ms.save(D); };
  A.remove = async () => {
    const t = await token(), uid = D.acc.uid; await auth('delete', { idToken: t });
    await ms.cloud('DELETE', PROJECT, 'u/' + uid, { tok: t }).catch(() => {}); await A.logout();
  };
  // Comptes « pseudo » de la 1.8.0 : on récupère leur liste chiffrée une dernière fois, puis on repasse par un e-mail.
  A.legacy = async () => {
    const o = D.acc; if (!o?.key) return false;
    try {
      const r = await ms.cloud('GET', PROJECT, 'c/' + o.id, {});
      if (r.status === 200) {
        const b = un64(r.body.fields.d.stringValue), k = await crypto.subtle.importKey('raw', un64(o.key), 'AES-GCM', false, ['decrypt']);
        merge(await unzip(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k, b.subarray(12)))));
      } else if (r.status !== 404) return false;
    } catch { return false; }
    D.old = o.id; delete D.acc; await ms.save(D); return true;
  };
  A.stamp = stamp;
  return A;
})();
