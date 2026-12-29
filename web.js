/* Version site : remplace la partie Windows de l'appli par le navigateur. */
(() => {
  const API = 'https://api.themoviedb.org/3', VERSION = '1.9.0';
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const good = k => /^[\w.-]{20,400}$/.test(k || '');
  // Le lien partagé contient #cle=… : on garde la clé dans ce navigateur et on nettoie l'adresse.
  const h = new URLSearchParams(location.hash.slice(1)).get('cle');
  if (good(h)) set('mystream-cle', h);
  let key = good(h) ? h : get('mystream-cle') || '';
  if (location.hash) history.replaceState(null, '', location.pathname);
  // Lien ouvert alors que le site l'était déjà : on recharge pour prendre la clé et nettoyer l'adresse.
  addEventListener('hashchange', () => { if (location.hash) location.reload(); });
  const cache = new Map(), queue = []; let running = 0;
  const slot = () => new Promise(r => { if (running < 8) { running++; r(); } else queue.push(r); });
  const free = () => { const n = queue.shift(); if (n) n(); else running--; };
  async function api(p, params = {}, k = key) {
    const u = new URL(API + p);
    for (const [a, b] of Object.entries({ language: 'fr-FR', ...params })) if (b !== '' && b != null) u.searchParams.set(a, b);
    const id = u.toString(), hit = cache.get(id);
    if (hit && k === key && Date.now() - hit.t < 18e5) return hit.v;
    const headers = {};
    if (k.length > 60) headers.authorization = 'Bearer ' + k; else u.searchParams.set('api_key', k);
    await slot();
    try {
      for (let i = 0; ; i++) {
        let r;
        try { r = await fetch(u, { headers }); } catch { if (i < 1) continue; throw new Error('RESEAU'); }
        if (r.status === 429 && i < 3) { await new Promise(s => setTimeout(s, 1200 * (i + 1))); continue; }
        if (r.status === 401) throw new Error('CLE');
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const v = await r.json();
        if (cache.size > 1500) cache.clear();
        cache.set(id, { t: Date.now(), v });
        return v;
      }
    } finally { free(); }
  }
  window.ms = {
    web: true, api,
    init: async () => { let store = {}; try { store = JSON.parse(get('mystream-donnees')) || {}; } catch {} return { store, hasKey: !!key, version: VERSION }; },
    save: async d => set('mystream-donnees', JSON.stringify(d)),
    setKey: async k => { k = k.trim(); if (!good(k)) throw new Error('CLE'); await api('/configuration', {}, k); key = k; set('mystream-cle', k); cache.clear(); },
    trailer: async k => { window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(k), '_blank', 'noopener'); },
    tmdbSite: async () => { window.open('https://www.themoviedb.org/settings/api', '_blank', 'noopener'); },
    siteUp: async () => true,
    cloud: async (method, project, doc, w = {}) => {
      const u = new URL(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${doc}`), o = { method, headers: {} };
      if (w.tok) o.headers.authorization = 'Bearer ' + w.tok;
      if (method === 'PATCH') {
        u.searchParams.set(w.at ? 'currentDocument.updateTime' : 'currentDocument.exists', w.at || 'false');
        o.headers['content-type'] = 'application/json'; o.body = JSON.stringify({ fields: { d: { stringValue: w.d } } });
      }
      const r = await fetch(u, o); return { status: r.status, body: await r.json().catch(() => ({})) };
    },
    auth: async (kind, k, body, lang) => {
      const re = kind === 'refresh', u = re ? 'https://securetoken.googleapis.com/v1/token?key=' : `https://identitytoolkit.googleapis.com/v1/accounts:${kind}?key=`;
      const r = await fetch(u + encodeURIComponent(k), { method: 'POST', headers: re ? { 'content-type': 'application/x-www-form-urlencoded' } : { 'content-type': 'application/json', 'x-firebase-locale': lang },
        body: re ? new URLSearchParams({ grant_type: 'refresh_token', ...body }).toString() : JSON.stringify(body) });
      return { status: r.status, body: await r.json().catch(() => ({})) };
    },
    share: () => navigator.clipboard.writeText(location.origin + location.pathname + '#cle=' + encodeURIComponent(key)),
    restart: async () => location.reload(), onUpdate() {}
  };
})();
