/* Compte facultatif. Le mot de passe ne quitte jamais l'appareil : il sert à calculer une adresse secrète
   et une clé de chiffrement. En ligne, il n'y a qu'un bloc chiffré, sans pseudo ni e-mail. */
const Cloud = (() => {
  const PROJECT = 'mystream-1d5de';   // projet Firebase ; vide = compte désactivé
  const COLL = ['list', 'seen', 'likes', 'nope', 'notes'], ONE = ['plats', 'accent', 'only'];
  const enc = new TextEncoder(), dec = new TextDecoder();
  const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const pipe = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S)).arrayBuffer());
  async function derive(name, pw) {
    const k = await crypto.subtle.importKey('raw', enc.encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: enc.encode('mystream|' + name.trim().toLowerCase().normalize('NFC')) }, k, 512));
    return { name: name.trim(), id: hex(b.subarray(0, 32)), key: b64(b.subarray(32)) };
  }
  const aes = (acc, use) => crypto.subtle.importKey('raw', un64(acc.key), 'AES-GCM', false, [use]);
  async function seal(acc, o) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), z = await pipe(enc.encode(JSON.stringify(o)), new CompressionStream('gzip'));
    const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(acc, 'encrypt'), z)), r = new Uint8Array(12 + c.length);
    r.set(iv); r.set(c, 12); return b64(r);
  }
  async function open(acc, s) {
    const b = un64(s), z = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, await aes(acc, 'decrypt'), b.subarray(12)));
    return JSON.parse(dec.decode(await pipe(z, new DecompressionStream('gzip'))));
  }
  async function get(id) {
    const r = await ms.cloud('GET', PROJECT, id); if (r.status === 404) return null; if (r.status !== 200) throw new Error('CLOUD');
    return { d: r.body.fields.d.stringValue, at: r.body.updateTime };
  }
  // false : quelqu'un d'autre a écrit entre-temps, il faut relire.
  async function put(id, d, at) {
    if (d.length > 890000) throw new Error('PLEIN');
    const r = await ms.cloud('PATCH', PROJECT, id, { d, at }); if (r.status === 200) return true;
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
  const A = { on: () => !!PROJECT, state: '', last: () => last };
  A.sync = () => busy || (busy = (async () => {
    const acc = D.acc; if (!acc || !PROJECT) return false; let changed = false;
    try {
      for (let i = 0; i < 4; i++) {
        const r = await get(acc.id); if (!r) { A.state = 'gone'; return changed; }
        const m = merge(await open(acc, r.d)); changed = changed || m.theirs;
        if (D.acc !== acc) return changed;
        if (!m.mine || await put(acc.id, await seal(acc, pack()), r.at)) { A.state = 'ok'; last = Date.now(); break; }
      }
      if (changed) await ms.save(D);
    } catch (e) { A.state = e.message === 'PLEIN' ? 'full' : 'off'; }
    return changed;
  })().finally(() => { busy = null; }));
  A.later = () => { stamp(); if (D.acc && PROJECT) { clearTimeout(timer); timer = setTimeout(() => A.sync().then(A.done), 2500); } };
  A.done = () => {};
  A.create = async (n, p) => { const acc = await derive(n, p); stamp(); for (const c of ONE) D.t[c] = Date.now(); if (await get(acc.id)) throw new Error('EXISTE'); if (!await put(acc.id, await seal(acc, pack()), null)) throw new Error('EXISTE'); D.acc = acc; A.state = 'ok'; last = Date.now(); await ms.save(D); };
  A.login = async (n, p) => { const acc = await derive(n, p); if (!await get(acc.id)) throw new Error('INCONNU'); D.acc = acc; await A.sync(); if (A.state !== 'ok') { delete D.acc; throw new Error('CLOUD'); } await ms.save(D); };
  A.logout = async () => { clearTimeout(timer); delete D.acc; A.state = ''; await ms.save(D); };
  A.remove = async () => { const r = await ms.cloud('DELETE', PROJECT, D.acc.id); if (r.status !== 200) throw new Error('CLOUD'); await A.logout(); };
  A.stamp = stamp;
  return A;
})();
