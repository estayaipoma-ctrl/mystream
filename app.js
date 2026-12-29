/* MyStream : interface */
const $ = s => document.querySelector(s);
const view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (p, w) => p ? `https://image.tmdb.org/t/p/${w}${p}` : '';
// Pays : celui choisi dans les réglages, sinon celui du fuseau horaire de l'appareil (aucune position demandée).
let REGION = 'FR', AUTO = 'FR', LANDS = [];
const api = (p, q = {}) => ms.api(p, { language: I18N.tmdb, ...q });
const land = c => { try { return I18N.names.of(c); } catch { return c; } };
function detect(codes) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  for (const c of codes) { try { const l = new Intl.Locale('und-' + c); if ((l.getTimeZones ? l.getTimeZones() : l.timeZones || []).includes(tz)) return c; } catch {} }
  const c = (navigator.language || '').split('-')[1]?.toUpperCase();
  return codes.includes(c) ? c : 'FR';
}

// Données gardées sur le PC. plats : clés des plateformes cochées.
let D = { plats: [], list: {}, seen: {}, likes: {}, nope: {}, notes: {}, hk: 'all', filt: { p: [], pl: [], g: [], e: '', d: '', x: [], open: false }, theme: 'dark', region: '', lang: '', kind: 'movie', accent: '#ffb224', only: true, ready: false };
let P = [];               // plateformes regroupées : {key,name,logo,ids,rank,extra,link}
let byId = new Map();     // identifiant TMDB -> plateforme
let hist = [], cur = null, token = 0;

const save = () => { Cloud.later(); return ms.save(D).catch(() => toast("Impossible d'enregistrer tes données")); };
const lightOS = matchMedia('(prefers-color-scheme: light)');
function theme() {
  const l = D.theme === 'light' || (D.theme === 'auto' && lightOS.matches);
  document.documentElement.classList.toggle('light', l);
  const b = $('#sun'); b.textContent = l ? '☾' : '☀'; b.title = l ? 'Passer en mode sombre' : 'Passer en mode clair'; b.setAttribute('aria-label', b.title);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = l ? '#f3f5f8' : '#0d1117';
}
lightOS.addEventListener('change', theme);
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 4200); }
const errText = e => e.message === 'CLE' ? "Ta clé TMDB n'est pas acceptée. Vérifie-la dans les réglages."
  : e.message === 'RESEAU' ? "Pas de réponse d'Internet. Vérifie ta connexion et réessaie." : "Le catalogue n'a pas répondu. Réessaie dans un instant.";

/* ---------- Plateformes ---------- */
// Les formules avec pub d'une même plateforme comptent pour une seule.
const baseName = n => n.replace(/\s+(standard |basic )?with ads$/i, '').replace(/^netflix basic.*$/i, 'Netflix').trim();
// Boutiques où tout se loue ou s'achète : pas des abonnements, donc pas à cocher.
const SHOP = /^(amazon video|google play|microsoft store|apple itunes|rakuten tv|youtube|premiere max)$|store|\bvod\b/i;
async function loadPlats() {
  if (!LANDS.length) {
    LANDS = (await api('/watch/providers/regions')).results.map(x => x.iso_3166_1);
    AUTO = detect(LANDS); LANDS.sort((x, y) => land(x).localeCompare(land(y), I18N.lang));
  }
  REGION = LANDS.includes(D.region) ? D.region : AUTO;
  const [a, b, wa, wb] = await Promise.all([{ watch_region: REGION }, {}].flatMap(q => ['movie', 'tv'].map(t => api('/watch/providers/' + t, q))));
  const m = new Map(); byId = new Map();
  for (const p of [...a.results, ...b.results]) {
    const name = baseName(p.provider_name), key = name.toLowerCase();
    let g = m.get(key);
    if (!g) m.set(key, g = { key, name, logo: p.logo_path, ids: [], rank: 9999, extra: /channel|cha[iî]ne/i.test(name) });
    if (!g.ids.includes(p.provider_id)) g.ids.push(p.provider_id);
    g.rank = Math.min(g.rank, p.display_priorities?.[REGION] ?? p.display_priority ?? 999);
    byId.set(p.provider_id, g);
  }
  // Plateformes qui n'existent que dans d'autres pays : regions donne, pour chaque pays, ses identifiants.
  const w = new Map();
  for (const p of [...wa.results, ...wb.results]) {
    const name = baseName(p.provider_name), key = name.toLowerCase(), at = Object.keys(p.display_priorities || {});
    if (m.has(key) || !at.length || SHOP.test(name) || /channel|cha[iî]ne/i.test(name)) continue;
    let g = w.get(key);
    if (!g) w.set(key, g = { key, name, logo: p.logo_path, ids: [], away: true, regions: {} });
    if (!g.ids.includes(p.provider_id)) g.ids.push(p.provider_id);
    for (const c of at) { g.regions[c] = g.regions[c] || []; if (!g.regions[c].includes(p.provider_id)) g.regions[c].push(p.provider_id); }
  }
  S = [...m.values()].filter(p => SHOP.test(p.name));
  P = [...m.values()].filter(p => !SHOP.test(p.name)).sort((x, y) => x.rank - y.rank);
  W = [...w.values()].sort((x, y) => x.name.localeCompare(y.name, I18N.lang));
  side();
}
let W = [], S = [];
// Boutiques accessibles dans une appli : abonné à Prime, on peut aussi louer sur Amazon Video, etc.
const LINK = [[/^amazon prime video/i, /^amazon video$/i], [/^canal\+/i, /^canal vod$/i], [/^apple tv(\+| plus)?$/i, /^apple tv store$|^apple itunes$/i], [/^youtube/i, /^youtube$/i], [/^arte$/i, /^arte vod$/i], [/^rakuten/i, /^rakuten tv$/i]];
const stores = l => S.filter(b => l.some(p => LINK.some(([a, c]) => a.test(p.name) && c.test(b.name))));
const mine = () => [...P, ...W].filter(p => D.plats.includes(p.key));
// Pays d'une plateforme étrangère : les grands d'abord, pour les noms et les recherches.
const BIG = ['US', 'GB', 'CA', 'BE', 'CH', 'ES', 'DE', 'IT', 'JP'];
const homes = p => Object.keys(p.regions).sort((a, b) => (BIG.indexOf(a) + 1 || 99) - (BIG.indexOf(b) + 1 || 99) || land(a).localeCompare(land(b), I18N.lang));
// TMDB ne cherche que dans un pays à la fois : on regroupe les plateformes par pays.
function groups(l) {
  const g = {};
  for (const p of l) { const c = p.away ? homes(p)[0] : REGION; (g[c] = g[c] || []).push(...(p.away ? p.regions[c] : p.ids)); }
  return Object.entries(g).map(([region, ids]) => ({ region, ids: ids.join('|') }));
}
const myIds = () => { const g = groups(mine()); return g.length ? g : [{ region: REGION, ids: '0' }]; };
function side() { $('#mine').innerHTML = mine().slice(0, 12).map(p => `<img src="${img(p.logo, 'w92')}" title="${esc(p.name)}" alt="${esc(p.name)}">`).join(''); }

// Où regarder un titre. all : une étiquette par plateforme, les siennes d'abord, puis le gratuit, puis le payant.
// ok : celles de ses applis où c'est inclus (vide = titre grisé).
function where(wp) {
  const r = wp?.results?.[REGION] || {}, m = new Map();
  for (const k of ['flatrate', 'free', 'ads', 'rent', 'buy']) for (const x of r[k] || []) {
    const g = byId.get(x.provider_id) || { key: baseName(x.provider_name).toLowerCase(), name: baseName(x.provider_name), logo: x.logo_path };
    if (!m.has(g.key)) m.set(g.key, { ...g, k: new Set() });
    m.get(g.key).k.add(k);
  }
  const shop = new Set(stores(mine()).map(b => b.key)), lab = g => {
    const h = x => g.k.has(x), free = h('free') || h('ads'), inc = free || h('flatrate');
    const how = h('free') ? 'sans abonnement' : h('ads') && !h('flatrate') ? 'avec pubs' : h('flatrate') ? 'abonnement' : h('rent') && h('buy') ? 'location ou achat' : h('rent') ? 'location' : 'achat';
    return { ...g, free: free && !(h('flatrate') && !h('free')), how, inc, mine: inc && D.plats.includes(g.key), store: !inc && shop.has(g.key) };
  }, all = [...m.values()].map(lab);
  // Ses plateformes étrangères : on regarde dans leurs pays à elles.
  for (const p of W) if (D.plats.includes(p.key)) for (const c of homes(p)) {
    const o = wp?.results?.[c], k = new Set(['flatrate', 'free', 'ads'].filter(x => (o?.[x] || []).some(y => p.ids.includes(y.provider_id))));
    if (k.size) { all.push({ ...lab({ ...p, k }), land: c }); break; }
  }
  all.sort((a, b) => (b.mine - a.mine) || (b.free - a.free) || (b.inc - a.inc) || (b.store - a.store));
  return { all, ok: all.filter(g => g.mine) };
}
// Gratuit, Abonnement (inclus dans une formule) ou Payant (à louer ou acheter en plus).
const tag = g => g.free ? 'Gratuit' : g.inc ? 'Abonnement' : 'Payant';
const label = (g, long) => `<span class="lab ${g.mine || g.store ? 'mine' : ''}" title="${esc(`${g.name} : ${tag(g).toLowerCase()}${g.how === 'abonnement' ? '' : ', ' + g.how}`)}"><img src="${img(g.logo, 'w92')}" alt=""><span class="nm">${esc(g.name)}</span><i class="${g.free ? 'fr' : g.inc ? 'ab' : ''}">${tag(g)}${long && g.how !== 'abonnement' ? ' · ' + g.how : ''}</i>${g.land ? flag(g.land) + (long ? `<span data-raw>${esc(land(g.land))}</span>` : '') : ''}</span>`;
// Où c'est inclus ailleurs dans le monde, une ligne par plateforme : les siennes d'abord, puis les plus répandues.
function abroad(wp) {
  const m = new Map();
  for (const [c, r] of Object.entries(wp?.results || {})) if (c !== REGION) for (const k of ['flatrate', 'free', 'ads']) for (const x of r[k] || []) {
    const name = baseName(x.provider_name), key = name.toLowerCase();
    if (/channel|cha[iî]ne/i.test(name)) continue;
    if (!m.has(key)) m.set(key, { key, name, logo: x.logo_path, at: new Set(), paid: false });
    const g = m.get(key); g.at.add(c); if (k === 'flatrate') g.paid = true;
  }
  return [...m.values()].sort((a, b) => D.plats.includes(b.key) - D.plats.includes(a.key) || b.at.size - a.at.size);
}
const labels = (w, n, long) => w.all.length ? w.all.slice(0, n).map(g => label(g, long)).join('') + (w.all.length > n ? `<span class="lab more">+${w.all.length - n}</span>` : '') : '<span class="lab none">Pas en streaming</span>';
const whereOf = (type, id) => api(`/${type}/${id}/watch/providers`).then(where).catch(() => where(null));

/* ---------- Titres ---------- */
const norm = (x, type) => ({
  id: x.id, type: type || x.media_type, title: x.title || x.name, orig: x.original_title || x.original_name, poster: x.poster_path, back: x.backdrop_path, over: x.overview,
  year: (x.release_date || x.first_air_date || '').slice(0, 4), note: x.vote_count > 10 ? x.vote_average : 0, genres: x.genre_ids || (x.genres || []).map(g => g.id)
});
const tkey = t => t.type + ':' + t.id;
const slim = t => ({ id: t.id, type: t.type, title: t.title, poster: t.poster, year: t.year, note: t.note, genres: t.genres });
const store = new Map();
const stars = k => `<div class="st" data-st="${k}" role="group" aria-label="Ta note">${[1, 2, 3, 4, 5].map(n => `<button data-note="${n}" class="${n <= (D.notes[k] || 0) ? 'on' : ''}" aria-label="${n} sur 5" aria-pressed="${n === D.notes[k]}">★</button>`).join('')}</div>`;
const seenTxt = on => on ? 'Vu ✓' : 'Déjà vu ?';
function card(t) {
  const k = tkey(t), s = !!D.seen[k];
  store.set(k, { ...store.get(k), ...t });
  return `<div class="card ${s ? 'seen' : ''}" data-card="${k}"><button class="op" data-open="${k}" title="${esc(t.title)}"><div class="poster">${t.poster ? `<img class="p" loading="lazy" src="${img(t.poster, 'w342')}" alt="">` : esc(t.title)}</div>
  <b>${esc(t.title)}</b><small>${[t.type === 'tv' ? 'Série' : 'Film', t.year, t.note ? t.note.toFixed(1).replace('.', ',') + '/10' : ''].filter(Boolean).join(' · ')}</small><div class="wh"></div></button><button class="sb" data-vu="${k}" aria-pressed="${s}">${seenTxt(s)}</button>${s ? stars(k) : ''}</div>`;
}
// Dès qu'une affiche approche de l'écran, on cherche où la voir : étiquettes, et grisé si ce n'est pas dans ses applis.
const eye = new IntersectionObserver(es => es.forEach(async e => {
  if (!e.isIntersecting) return;
  const c = e.target; eye.unobserve(c);
  const [type, id] = c.dataset.card.split(':'), w = await whereOf(type, id);
  c.querySelector('.wh').innerHTML = labels(w, 2);
  c.classList.toggle('off', !w.ok.length && !(cur?.name === 'home' && D.filt.p.includes('rent') && w.all.some(g => g.store)));
}), { root: view, rootMargin: '500px 300px' });
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) (n.matches('.card[data-card]') ? [n] : n.querySelectorAll('.card[data-card]')).forEach(c => eye.observe(c)); }))).observe(view, { childList: true, subtree: true });
const skel = n => `<div class="row sk">${'<div class="card"><div class="poster"></div></div>'.repeat(n)}</div>`;
async function discover(type, extra = {}, ids = myIds()) {
  const q = { sort_by: 'popularity.desc', include_adult: 'false', ...extra };
  if (ids?.length > 1) {
    const l = await Promise.all(ids.map(g => discover(type, extra, [g]))), had = new Set(), items = [];
    for (let i = 0; i < 20; i++) for (const x of l) { const t = x.items[i]; if (t && !had.has(t.id)) { had.add(t.id); items.push(t); } }
    return { items, pages: Math.max(...l.map(x => x.pages)), total: l.reduce((n, x) => n + x.total, 0) };
  }
  if (ids) Object.assign(q, { watch_region: ids[0].region, with_watch_providers: ids[0].ids });
  if (q.page > 500) return { items: [], pages: 0, total: 0 };
  const r = await api('/discover/' + type, q);
  return { items: r.results.map(x => norm(x, type)), pages: Math.min(r.total_pages, 500), total: r.total_results || 0 };
}
const ids = () => D.only ? myIds() : '';
const empty = (h, p, b = '') => `<div class="empty"><h2>${h}</h2><p>${p}</p><div class="acts">${b}</div></div>`;
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- Filtres de l'accueil ---------- */
// nom, identifiant film, identifiant série (0 : TMDB n'a pas ce genre)
const FG = [['Action', 28, 10759], ['Animation', 16, 16], ['Aventure', 12, 10759], ['Comédie', 35, 35], ['Crime', 80, 80], ['Documentaire', 99, 99], ['Drame', 18, 18], ['Famille', 10751, 10751], ['Fantastique', 14, 10765], ['Guerre', 10752, 10768], ['Histoire', 36, 0], ['Horreur', 27, 0], ['Musique', 10402, 0], ['Mystère', 9648, 9648], ['Romance', 10749, 0], ['Science-fiction', 878, 10765], ['Thriller', 53, 0], ['Western', 37, 37]];
const kinds = () => D.hk === 'all' ? ['movie', 'tv'] : [D.hk];
const gid = (g, type) => g[type === 'tv' ? 2 : 1];
const FP = [['abo', 'Dans mes applis'], ['free', 'Gratuit'], ['rent', 'À louer ou acheter']];
const FE = [['new', 'Depuis 2020', '2020-01-01', ''], ['10', 'Années 2010', '2010-01-01', '2019-12-31'], ['00', 'Années 2000', '2000-01-01', '2009-12-31'], ['old', 'Avant 2000', '', '1999-12-31']];
const FD = [['s', "Moins d'1 h 30", '', 90], ['m', '1 h 30 à 2 h', 90, 120], ['l', 'Plus de 2 h', 120, '']];
const FX = [['top', 'Bien notés (7+)'], ['anime', 'Animes japonais'], ['fresh', 'Pas encore vus']];
const nFilt = () => { const f = D.filt; return f.g.length + f.p.length + myPl().length + (f.e ? 1 : 0) + (f.d ? 1 : 0) + f.x.length; };
const myPl = () => mine().filter(p => D.filt.pl.includes(p.key));
function filtBar() {
  const f = D.filt, n = nFilt();
  const c = (k, v, txt, on) => `<button class="chip ${on ? 'on' : ''}" aria-pressed="${!!on}" data-f="${k}" data-v="${esc(v)}">${esc(txt)}</button>`;
  const grp = (h, l) => `<div class="fg"><b>${h}</b><div class="chips">${l}</div></div>`;
  return `<div class="fbar"><button class="btn ${n ? 'on' : ''}" data-f="open" aria-expanded="${f.open}">Filtres${n ? ` (${n})` : ''}<span>${f.open ? '▴' : '▾'}</span></button>${n ? '<button class="btn" data-f="clear">Tout effacer</button>' : ''}<button class="btn" data-rnd="cat">Au hasard</button></div>
  ${f.open ? `<div class="fpan">${grp('Prix', FP.map(x => c('p', x[0], x[1], f.p.includes(x[0]))).join(''))}
    ${mine().length ? grp('Mes applis', mine().map(p => c('pl', p.key, p.name, f.pl.includes(p.key))).join('')) : ''}
    ${grp('Genres', FG.filter(x => f.g.includes(x[0]) || kinds().some(t => gid(x, t))).map(x => c('g', x[0], x[0], f.g.includes(x[0]))).join(''))}
    ${grp('Époque', FE.map(x => c('e', x[0], x[1], f.e === x[0])).join(''))}
    ${f.d || D.hk !== 'tv' ? grp('Durée des films', FD.map(x => c('d', x[0], x[1], f.d === x[0])).join('')) : ''}
    ${grp('En plus', FX.map(x => c('x', x[0], x[1], f.x.includes(x[0]))).join(''))}</div>` : ''}`;
}
function setFilt(k, v) {
  const f = D.filt, sw = (l, x) => l.includes(x) ? l.filter(y => y !== x) : [...l, x];
  if (k === 'open') f.open = !f.open;
  else if (k === 'clear') D.filt = { p: [], pl: [], g: [], e: '', d: '', x: [], open: f.open };
  else if (k === 'e' || k === 'd') f[k] = f[k] === v ? '' : v;
  // « Gratuit » et « À louer » s'excluent, mais chacun se combine avec ses applis.
  else if (k === 'p') { const o = { free: 'rent', rent: 'free' }[v]; f.p = sw(f.p, v).filter(x => f.p.includes(v) || x !== o); }
  else f[k] = sw(f[k], v);
  save();
}
// Une demande par sorte (films, séries) et par type de prix, mélangées sans doublon.
async function filtered(extra = () => ({}), page = 1) {
  const f = D.filt, reqs = [], pl = myPl(), free = f.p.includes('free'), rent = f.p.includes('rent');
  const base = pl.length ? pl : f.p.includes('abo') ? mine() : null, shops = base ? stores(base) : [], keys = new Set((base || []).map(p => p.key)), skeys = new Set(shops.map(b => b.key));
  for (const type of kinds()) {
    const q = { ...extra(type), page }, day = type === 'tv' ? 'first_air_date' : 'primary_release_date';
    const g = FG.filter(x => f.g.includes(x[0])).map(x => gid(x, type)).filter(Boolean);
    // Un genre ou une durée qui n'existe pas pour les séries : on ne montre pas de séries.
    if ((f.g.length && !g.length) || (f.d && type === 'tv')) continue;
    if (f.x.includes('anime')) { q.with_original_language = 'ja'; q.with_genres = [...new Set([16, ...g])].join(','); }
    else if (g.length) q.with_genres = [...new Set(g)].join('|');
    const e = FE.find(x => x[0] === f.e), d = FD.find(x => x[0] === f.d);
    if (e) { if (e[2]) q[day + '.gte'] = e[2]; if (e[3]) q[day + '.lte'] = e[3]; }
    if (d) { q['with_runtime.gte'] = d[2] || 40; if (d[3]) q['with_runtime.lte'] = d[3]; }
    if (f.x.includes('top')) { q['vote_average.gte'] = 7; q['vote_count.gte'] = Math.max(q['vote_count.gte'] || 0, 100); }
    if (rent) {
      if (!base) reqs.push([type, { ...q, watch_region: REGION, with_watch_monetization_types: 'rent|buy', without_watch_providers: P.flatMap(p => p.ids).join('|') }, '', '']);
      else if (shops.length) reqs.push([type, { ...q, without_watch_providers: mine().filter(p => !p.away).flatMap(p => p.ids).join('|') }, [{ region: REGION, ids: shops.flatMap(b => b.ids).join('|') }], '']);
    } else if (base) reqs.push([type, q, base.length ? groups(base) : myIds(), '']);
    else if (free) reqs.push([type, { ...q, watch_region: REGION, with_watch_monetization_types: 'free|ads' }, '', '']);
    if (!pl.length && !f.p.length) reqs.push([type, q, '', '']);
  }
  const got = await Promise.all(reqs.map(async x => { const r = await discover(x[0], x[1], x[2]); return { ...r, items: page > r.pages ? [] : r.items.map(t => ({ ...t, src: x[3] })) }; }));
  // TMDB répond « peut aussi se louer » ou « a une offre gratuite quelque part » : on garde ce qui l'est vraiment.
  // Avec ses applis : payant dedans et pas déjà compris dans un de ses abonnements.
  const keep = w => rent ? base ? !w.ok.length && w.all.some(g => skeys.has(g.key) && !g.inc) : w.all.length && !w.all.some(g => g.inc)
    : w.all.some(g => g.free && (!base || keys.has(g.key)));
  if (free || rent) for (const l of got) { const w = await Promise.all(l.items.map(t => whereOf(t.type, t.id))); l.items = l.items.filter((t, i) => keep(w[i])); }
  const items = [], had = new Set();
  for (let i = 0; i < 20; i++) for (const l of got) { const t = l.items[i]; if (t && !had.has(tkey(t)) && !(f.x.includes('fresh') && D.seen[tkey(t)])) { had.add(tkey(t)); items.push(t); } }
  return { items, pages: Math.max(0, ...got.map(x => x.pages)), total: got.reduce((n, x) => n + x.total, 0) };
}
const SORTS = [['Populaires', () => ({})], ['Mieux notés', () => ({ sort_by: 'vote_average.desc', 'vote_count.gte': 200 })],
  ['Plus récents', t => t === 'tv' ? { sort_by: 'first_air_date.desc', 'first_air_date.lte': today(), 'vote_count.gte': 3 } : { sort_by: 'primary_release_date.desc', 'primary_release_date.lte': today(), 'vote_count.gte': 3 }]];
/* ---------- Pages ---------- */
const MOODS = [
  ['Me marrer', { movie: { with_genres: '35' }, tv: { with_genres: '35' } }],
  ["De l'action", { movie: { with_genres: '28' }, tv: { with_genres: '10759' } }],
  ['Flipper', { movie: { with_genres: '27' }, tv: { with_genres: '9648' } }],
  ['Me retourner le cerveau', { movie: { with_genres: '878|9648' }, tv: { with_genres: '10765|9648' } }],
  ['Un anime', { movie: { with_genres: '16', with_original_language: 'ja' }, tv: { with_genres: '16', with_original_language: 'ja' } }],
  ['Une histoire vraie', { movie: { with_genres: '36' }, tv: { with_genres: '99' } }],
  ['Surprends-moi', { movie: {}, tv: {} }]
];
const pages = {
  // Le catalogue entier, chargé au fur et à mesure. arg.n : nombre de pages déjà vues, pour le bouton retour.
  async home(arg, live) {
    if (!arg) arg = cur.arg = { n: 1, s: 0 };
    const w = { all: 'films et séries', movie: 'films', tv: 'séries' }[D.hk], few = nFilt() > 0;
    view.innerHTML = filtBar() + (few ? '' : `<div id="hero"></div><section id="new"><h2>Sortis récemment</h2>${skel(7)}</section>`)
      + `<section id="cat"><h2>${few ? 'Avec tes filtres' : `${D.hk === 'tv' ? 'Toutes' : 'Tous'} les ${w}`} <small id="tot"></small></h2><div class="chips">${SORTS.map((x, i) => `<button class="chip ${arg.s === i ? 'on' : ''}" data-sort="${i}">${x[0]}</button>`).join('')}</div><div class="grid"></div><div id="end">${skel(7)}</div></section>`;
    const grid = view.querySelector('#cat .grid'), end = $('#end'), had = new Set();
    let page = 0, busy = false, done = false;
    const more = async () => {
      if (busy || done || !live()) return;
      busy = true;
      try {
        const r = await filtered(SORTS[arg.s][1], page + 1);
        if (!live()) return;
        page++; arg.n = Math.max(arg.n, page);
        const l = r.items.filter(t => !had.has(tkey(t))); l.forEach(t => had.add(tkey(t)));
        grid.insertAdjacentHTML('beforeend', l.map(t => card(t)).join(''));
        if (page === 1) {
          // TMDB plafonne son compteur : au-delà, le chiffre ne veut rien dire.
          $('#tot').textContent = r.total && r.total < 10000 && !D.filt.p.includes('free') ? r.total.toLocaleString(I18N.lang) + ' titres' : '';
          const pool = l.filter(t => t.back && t.over && !D.seen[tkey(t)]).slice(0, 12), t = pool[Math.floor(Math.random() * pool.length)];
          if (t && $('#hero')) whereOf(t.type, t.id).then(w => { if (live()) $('#hero').innerHTML = hero(t, `<button class="btn main" data-open="${tkey(t)}">Plus d'infos</button>${listBtn(t)}${togBtn('seen', tkey(t))}`, w); });
        }
        if (page >= r.pages) { done = true; end.innerHTML = had.size ? `<p class="foot">${page >= 500 ? "Le catalogue s'arrête là pour cette liste. Ajoute un filtre ou utilise la recherche pour trouver le reste." : "T'as tout vu !"}</p>` : empty('Rien avec ces filtres', 'Enlèves-en un ou deux pour élargir.', few ? '<button class="btn main" data-f="clear">Tout effacer</button>' : ''); }
      } finally { busy = false; }
    };
    const fail = e => { if (live()) { end.innerHTML = `<p class="foot">${errText(e)}</p><button class="btn" id="again">Réessayer</button>`; $('#again').onclick = () => { end.innerHTML = skel(7); more().then(watch, fail); }; } };
    // On continue tant que le bas de la page est proche.
    const near = () => end.getBoundingClientRect().top < view.getBoundingClientRect().bottom + 1400;
    const watch = async () => { while (live() && !done && !busy && near()) await more(); };
    view.onscroll = () => { if (cur.name === 'home' && live() && !$('#again')) watch().catch(fail); };
    if (!few) filteredNew(live);
    const want = arg.n; await more();
    while (live() && !done && page < want) await more();
    if (live()) setTimeout(() => watch().catch(fail));
  },
  async flow(arg, live) {
    view.innerHTML = `<h1 class="head" style="font-size:28px">Ce soir, t'as envie de quoi ?</h1><div class="chips">${MOODS.map((m, i) => `<button class="chip ${arg?.i === i ? 'on' : ''}" data-mood="${i}">${esc(m[0])}</button>`).join('')}</div><div id="pick"></div>`;
    if (!arg) return;
    const ex = MOODS[arg.i][1][D.kind], base = { ...ex, 'vote_count.gte': D.kind === 'tv' ? 60 : 200, 'vote_average.gte': 6 };
    const first = await discover(D.kind, base, ids());
    const page = 1 + Math.floor(Math.random() * Math.min(first.pages, 8));
    const r = page > 1 ? await discover(D.kind, { ...base, page }, ids()) : first;
    if (!live()) return;
    const ok = l => l.filter(t => !D.seen[tkey(t)] && !D.nope[tkey(t)] && tkey(t) !== arg.last);
    const mix = l => l.map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    // On vérifie que le titre est vraiment inclus (pas juste à louer) avant de le proposer.
    let t = null, w;
    for (const c of [...mix(ok(r.items)), ...(r === first ? [] : mix(ok(first.items)))].slice(0, 15)) {
      w = await whereOf(c.type, c.id);
      if (!live()) return;
      if (w.ok.length || !D.only) { t = c; break; }
    }
    if (!t) { $('#pick').innerHTML = empty('Plus rien dans cette ambiance', 'Essaie une autre envie, ou passe des films aux séries en haut à droite.'); return; }
    arg.last = tkey(t);
    $('#pick').innerHTML = hero(t, `<button class="btn main" data-again="${arg.i}">Un autre</button>${listBtn(t)}<button class="btn" data-vu="${tkey(t)}" data-i="${arg.i}">Déjà vu</button><button class="btn" data-nope="${tkey(t)}" data-i="${arg.i}">Pas pour moi</button><button class="btn" data-open="${tkey(t)}">Plus d'infos</button>`, w);
  },
  async foryou(_, live) {
    // Poids d'un titre : ta note d'abord, sinon « J'adore ». Une mauvaise note l'écarte.
    const pull = k => D.notes[k] ? [0, 0, 0, 1, 3, 4][D.notes[k]] : D.likes[k] ? 3 : 1;
    const src = Object.entries({ ...D.seen, ...D.list, ...D.likes }).filter(([k]) => !D.nope[k] && pull(k)).sort((a, b) => pull(b[0]) - pull(a[0])).map(([, v]) => v).slice(0, 14);
    if (!src.length) { view.innerHTML = empty('Dis-moi ce que t’aimes', "Ouvre quelques films que t'as déjà vus et clique sur « J'adore ». Je te sortirai des trucs du même genre, dispos sur tes plateformes.", '<button class="btn main" data-go="home">Voir le catalogue</button>'); return; }
    view.innerHTML = `<h1 class="head" style="font-size:28px">Pour toi</h1><p class="lead">Calculé avec tes notes, ce que t'as adoré, vu ou mis dans ta liste.</p>${skel(7)}`;
    const score = new Map();
    await Promise.all(src.map(async s => {
      const r = await api(`/${s.type}/${s.id}/recommendations`).catch(() => ({ results: [] }));
      r.results.forEach((x, i) => {
        const t = norm(x, s.type), k = tkey(t);
        if (D.seen[k] || D.nope[k] || D.likes[k] || D.list[k]) return;
        const o = score.get(k) || { t, n: 0 };
        o.n += pull(tkey(s)) * (1 - i / 30); score.set(k, o);
      });
    }));
    const best = [...score.values()].sort((a, b) => b.n - a.n).slice(0, 70);
    const got = await withWhere(best.map(b => b.t));
    if (!live()) return;
    const show = got.filter(x => !D.only || x.w.ok.length).slice(0, 40);
    view.querySelector('.row').outerHTML = show.length ? `<div class="grid">${show.map(x => card(x.t)).join('')}</div>` : empty('Rien sur tes plateformes', "J'ai trouvé des idées mais aucune n'est dispo chez toi. Ajoute d'autres titres que t'aimes pour élargir.");
  },
  async list() {
    const sec = (h, l, x = '') => l.length ? `<section><h2>${h}</h2>${x}<div class="grid">${l.map(t => card(t)).join('')}</div></section>` : '';
    const seen = Object.values(D.seen).reverse();
    if (D.lsort === 'note') seen.sort((a, b) => (D.notes[tkey(b)] || 0) - (D.notes[tkey(a)] || 0));
    const by = `<div class="chips"><button class="chip ${D.lsort === 'note' ? '' : 'on'}" data-ls="date">Derniers ajoutés</button><button class="chip ${D.lsort === 'note' ? 'on' : ''}" data-ls="note">Mes mieux notés</button></div>`;
    view.innerHTML = sec('À regarder', Object.values(D.list).reverse(), Object.keys(D.list).length > 1 ? '<div class="chips"><button class="btn main" data-rnd="list">Au hasard</button></div>' : '') + sec("J'adore", Object.values(D.likes).reverse()) + sec('Déjà vus', seen, seen.length > 1 ? by : '') || empty('Ta liste est vide', 'Ouvre un film ou une série et clique sur « Ma liste » pour le garder ici.', '<button class="btn main" data-go="home">Voir le catalogue</button>');
  },
  // --- 3. Quelle appli vaut le coup, selon les titres « À regarder »
  async best(arg, live) {
    const top = '<h1 class="head" style="font-size:28px">Quelle appli vaut le coup ?</h1>', l = Object.values(D.list).reverse().slice(0, 150);
    if (!l.length) { view.innerHTML = top + empty('Ajoute des titres à ta liste', "Mets les films et séries que tu veux voir dans « Ma liste ». Je te dirai quelle appli en a le plus.", '<button class="btn main" data-go="home">Voir le catalogue</button>'); return; }
    view.innerHTML = top + '<p class="lead">Je compte…</p>';
    const got = await withWhere(l); if (!live()) return;
    const m = new Map(); let have = 0, none = 0;
    for (const x of got) {
      const inc = x.w.all.filter(g => g.inc), ok = inc.some(g => g.mine);
      if (ok) have++; if (!inc.length) none++;
      for (const g of inc) { const o = m.get(g.key) || { ...g, l: [], more: 0, free: true }; o.l.push(x.t); if (!g.free) o.free = false; if (!ok) o.more++; m.set(g.key, o); }
    }
    // Ses applis où rien de sa liste n'est dispo
    for (const p of mine()) if (!m.has(p.key)) m.set(p.key, { ...p, l: [], more: 0, mine: true });
    const rank = [...m.values()].sort((a, b) => b.l.length - a.l.length || b.more - a.more), n = got.length, s = x => x > 1 ? 's' : '';
    const add = rank.filter(p => !p.mine && p.more).sort((a, b) => b.more - a.more || b.free - a.free)[0], idle = rank.filter(p => p.mine && !p.l.length);
    view.innerHTML = `${top}<div class="sum"><p>Avec tes applis, tu peux regarder <b>${have} titre${s(have)} sur ${n}</b> de ta liste.</p>
      ${add ? `<p>Celle qui t'apporterait le plus : <b>${esc(add.name)}</b>, avec ${add.more} titre${s(add.more)} de plus${add.free ? ', et elle est gratuite' : ''}.</p>` : have + none >= n ? "<p>Aucune autre appli ne t'apporterait un titre de plus.</p>" : ''}
      ${idle.length ? `<p>Rien de ta liste en ce moment sur ${esc(idle.map(p => p.name).join(', '))}.</p>` : ''}${none ? `<p>${none} titre${s(none)} sur aucune appli : seulement à louer ou acheter, ou pas dispo.</p>` : ''}</div>
      <div class="ranks">${rank.slice(0, 15).map(p => `<details class="rank ${p.mine ? 'mine' : ''}"><summary><img src="${img(p.logo, 'w92')}" alt=""><span class="rn"><b>${esc(p.name)}</b><small>${[p.mine ? "Tu l'as" : p.more ? `+${p.more} titre${s(p.more)} que t'as pas ailleurs` : 'Rien de plus que tes applis', p.free && p.l.length ? 'Gratuit' : ''].filter(Boolean).join(' · ')}</small></span><span class="bar"><i style="width:${p.l.length / n * 100}%"></i></span><b class="ct">${p.l.length}/${n}</b></summary><div class="row">${p.l.map(t => card(t)).join('')}</div></details>`).join('')}</div>
      <p class="foot">Calculé avec les titres « À regarder » de Ma liste. Les prix des abonnements ne sont pas pris en compte.</p>`;
  },
  async search({ q }, live) {
    view.innerHTML = skel(7);
    const r = await api('/search/multi', { query: q, include_adult: 'false' });
    const got = await withWhere(r.results.filter(x => x.media_type === 'movie' || x.media_type === 'tv').map(x => norm(x)));
    if (!live()) return;
    if (!got.length) { view.innerHTML = empty(`Rien trouvé pour « ${esc(q)} »`, "Vérifie l'orthographe ou essaie le titre original."); return; }
    // Ce qu'il a d'abord, le reste ensuite (grisé par la carte).
    const l = [...got.filter(x => x.w.ok.length), ...got.filter(x => !x.w.ok.length)];
    view.innerHTML = `<p class="lead">En couleur : dans tes applis. En gris : ailleurs, avec l'étiquette de l'appli où c'est dispo.</p><div class="grid">${l.map(x => card(x.t)).join('')}</div>`;
  },
  async title({ k, rnd }, live) {
    const [type, id] = k.split(':');
    view.innerHTML = '<div class="hero"></div>' + skel(7);
    const x = await api(`/${type}/${id}`, { append_to_response: 'videos,credits,recommendations,watch/providers', include_video_language: I18N.lang + ',en' });
    if (!live()) return;
    const t = { ...norm(x, type), dur: type === 'tv' ? `${x.number_of_seasons} saison${x.number_of_seasons > 1 ? 's' : ''}` : x.runtime ? `${Math.floor(x.runtime / 60)} h ${String(x.runtime % 60).padStart(2, '0')}` : '', gen: x.genres.map(g => g.name).join(', ') };
    store.set(k, t);
    const w = where(x['watch/providers']), far = abroad(x['watch/providers']);
    const v = (x.videos?.results || []).filter(v => v.site === 'YouTube' && /trailer|teaser/i.test(v.type)).sort((a, b) => (b.iso_639_1 === I18N.lang) - (a.iso_639_1 === I18N.lang) || (b.type === 'Trailer') - (a.type === 'Trailer'))[0];
    const cast = (x.credits?.cast || []).slice(0, 8).map(c => c.name).join(', ');
    const boss = type === 'tv' ? (x.created_by || []).map(c => c.name) : (x.credits?.crew || []).filter(c => c.job === 'Director').map(c => c.name);
    view.innerHTML = hero(t, `${rnd ? `<button class="btn main" data-rnd="${rnd}">Un autre au hasard</button>` : ''}${v ? `<button class="btn" data-trailer="${esc(v.key)}">Bande-annonce</button>` : ''}${listBtn(t)}${togBtn('seen', k)}${togBtn('likes', k)}`)
      + `<section class="rate"><h2>Ta note</h2>${stars(k)}<small>${D.notes[k] ? D.notes[k] + ' sur 5' : 'Clique sur une étoile'}</small></section><section><h2>Où le regarder</h2>${w.all.length ? `${w.ok.length ? '' : `<p class="lead">${w.all.some(g => g.store) ? 'Pas compris dans tes abonnements, mais dispo ici :' : 'Pas dans tes applis, mais dispo ici :'}</p>`}<div class="labs">${labels(w, 99, true)}</div>` : `<p class="lead">Pas dispo en streaming pour le moment (${land(REGION)}).</p>`}</section>
      ${far.length ? `<section><details ${w.all.some(g => g.inc) ? '' : 'open'}><summary>Dans les autres pays (${far.length} plateforme${far.length > 1 ? 's' : ''})</summary><div class="far">${far.slice(0, 25).map(g => { const at = [...g.at].sort((a, b) => (BIG.indexOf(a) + 1 || 99) - (BIG.indexOf(b) + 1 || 99) || land(a).localeCompare(land(b), I18N.lang)); return `<div><img src="${img(g.logo, 'w92')}" alt=""><span><b>${esc(g.name)}</b> <i class="${g.paid ? 'ab' : 'fr'}">${g.paid ? 'Abonnement' : 'Gratuit'}</i><small>${at.slice(0, 4).map(c => `<span class="ct1" data-raw>${flag(c)}${esc(land(c))}</span>`).join('')}${at.length > 4 ? `<span title="${esc(at.slice(4).map(land).join(', '))}">et ${at.length - 4} autres pays</span>` : ''}</small></span></div>`; }).join('')}</div></details></section>` : ''}
      ${t.over.length > 190 ? `<section style="max-width:72ch">${esc(t.over)}</section>` : ''}
      ${boss.length || cast ? `<section class="cast">${boss.length ? `<div><b>De</b> ${esc(boss.join(', '))}</div>` : ''}${cast ? `<div><b>Avec</b> ${esc(cast)}</div>` : ''}</section>` : ''}
      ${x.recommendations?.results.length ? `<section><h2>Dans le même genre</h2><div class="row">${x.recommendations.results.map(r => card(norm(r, type))).join('')}</div></section>` : ''}`;
  },
  async settings() {
    const box = p => { const on = D.plats.includes(p.key); return `<div class="plat ${on ? 'on' : ''}"><label><input type="checkbox" data-plat="${esc(p.key)}" ${on ? 'checked' : ''}><img src="${img(p.logo, 'w92')}" alt=""><span>${esc(p.name)}${p.away ? `<small>${homes(p).slice(0, 3).map(c => `<span class="ct1">${flag(c)}${esc(land(c))}</span>`).join('')}${homes(p).length > 3 ? `+${homes(p).length - 3}` : ''}</small>` : ''}</span></label></div>`; };
    const main = P.filter(p => !p.extra), ex = P.filter(p => p.extra);
    const cols = ['#ffb224', '#ff5d5d', '#4cc9f0', '#5ee08a', '#b794ff', '#ff8fc7'];
    view.innerHTML = `<div class="panel"><h1>Tes applis</h1><p class="lead">Coche celles que t'as. Les films et séries dispo dessus seront en couleur, les autres en gris avec l'appli où les trouver.</p>
      <label class="check"><input type="checkbox" id="only" ${D.only ? 'checked' : ''}> Dans Flow et Pour toi, proposer seulement ce qui est dans mes applis</label>
      <label class="pays"><span>Ton pays</span>${flag(REGION)}<select id="pays"><option value="">Automatique (${esc(land(AUTO))})</option>${LANDS.map(c => `<option value="${c}" ${c === D.region ? 'selected' : ''}>${esc(land(c))}</option>`).join('')}</select></label>
      <label class="pays"><span>Langue</span><select id="lang"><option value="">Automatique (${I18N.LANGS[I18N.auto]})</option>${Object.entries(I18N.LANGS).map(([c, n]) => `<option data-raw value="${c}" ${c === D.lang ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="pays"><span>Apparence</span><select id="theme">${[['dark', 'Sombre'], ['light', 'Clair'], ['auto', "Comme l'appareil"]].map(x => `<option value="${x[0]}" ${x[0] === D.theme ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label>
      ${Cloud.on() ? account() : ''}
      <h2 class="head" style="margin-top:26px">Mes applis</h2>
      <div class="field"><input id="pf" type="search" placeholder="Trouver une plateforme" aria-label="Trouver une plateforme"></div>
      <div class="plats">${main.map(box).join('')}</div>
      ${ex.length ? `<details ${ex.some(p => D.plats.includes(p.key)) ? 'open' : ''}><summary>Chaînes en option chez Amazon, Apple… (${ex.length})</summary><div class="plats">${ex.map(box).join('')}</div></details>` : ''}
      <details id="world" ${W.some(p => D.plats.includes(p.key)) ? 'open' : ''}><summary>Applis des autres pays (${W.length})</summary><p class="lead">Coche-les si tu y as accès. Leurs étiquettes indiqueront le pays. Certaines ne marchent que sur place.</p><div class="plats">${W.map(box).join('')}</div></details>
      ${D.ready ? '' : '<div class="acts"><button class="btn main" id="go">C\'est bon, on y va</button></div>'}
      ${D.ready ? `<div id="shbox" hidden><h2 class="head" style="margin-top:34px">Partager MyStream</h2><p class="lead">Copie un lien vers le site à envoyer à ta famille ou à tes potes. Chacun coche ses applis et a sa propre liste. Le lien contient la clé TMDB qui ouvre le catalogue : envoie-le seulement à des gens que tu connais.</p><div class="acts" style="margin:0 0 26px"><button class="btn main" id="share">Copier le lien</button></div></div>
      <h2 class="head">Couleur</h2><div class="chips">${cols.map(c => `<button class="sw ${c === D.accent ? 'on' : ''}" style="background:${c}" data-col="${c}" aria-label="Couleur ${c}"></button>`).join('')}</div>
      <h2 class="head">Clé TMDB</h2><p class="lead">${ms.web ? 'Elle est enregistrée dans ce navigateur.' : 'Elle est enregistrée et chiffrée sur ton PC.'}</p><div class="acts" style="margin:0"><button class="btn" id="chkey">Changer de clé</button></div>` : ''}
      <p class="foot">Version ${esc(version)}. Les films, séries et affiches viennent de TMDB, et les disponibilités de JustWatch. Cette appli utilise l'API de TMDB mais n'est ni approuvée ni certifiée par TMDB.</p></div>`;
    $('#only').onchange = e => { D.only = e.target.checked; save(); };
    $('#theme').onchange = e => { D.theme = e.target.value; theme(); save(); };
    if (Cloud.on()) accountWire();
    $('#lang').onchange = async e => { D.lang = e.target.value; await save(); location.reload(); };
    $('#pays').onchange = async e => { D.region = e.target.value; save(); try { await loadPlats(); } catch (x) { return toast(errText(x)); } if (cur.name === 'settings') redo(); toast(`Catalogue réglé sur : ${land(REGION)}`); };
    $('#pf').oninput = e => { const s = e.target.value.toLowerCase(); if (s) view.querySelectorAll('.panel details').forEach(x => x.open = true); view.querySelectorAll('.plat').forEach(x => x.hidden = !x.textContent.toLowerCase().includes(s)); };
    if ($('#go')) $('#go').onclick = () => { if (!D.plats.length) return toast('Coche au moins une plateforme'); D.ready = true; save(); go('home'); };
    if ($('#share')) ms.siteUp().then(up => { if (up && $('#shbox')) $('#shbox').hidden = false; });
    if ($('#share')) $('#share').onclick = () => ms.share().then(() => toast('Lien copié, tu peux le coller où tu veux'), () => toast('Impossible de copier le lien'));
    if ($('#chkey')) $('#chkey').onclick = () => go('key');
  },
  async key() {
    view.innerHTML = `<div class="panel"><h1>Il manque juste une clé</h1>${ms.web ? "<p class='lead'>Si on t'a envoyé MyStream, rouvre le lien complet du message : la clé est dedans.</p>" : ''}<p class="lead">C'est elle qui donne accès au catalogue des films et séries. Elle est gratuite et tu ne la fais qu'une fois.</p>
      <ol class="steps"><li>Ouvre TMDB et crée un compte, ou connecte-toi.</li><li>Va dans les paramètres du compte, puis « API », et demande une clé pour un usage personnel.</li><li>Copie la « Clé d'API » et colle-la ici.</li></ol>
      <div class="acts"><button class="btn" id="ot">Ouvrir TMDB</button></div>
      <div class="field"><input id="k" type="password" autocomplete="off" placeholder="Colle ta clé ici" aria-label="Clé TMDB"><button class="btn main" id="ks">Valider</button></div><p class="err" id="ke"></p></div>`;
    $('#ot').onclick = () => ms.tmdbSite();
    const ok = async () => {
      $('#ks').disabled = true; $('#ke').textContent = '';
      try { await ms.setKey($('#k').value); await loadPlats(); hist = []; go(D.ready ? 'home' : 'settings'); }
      catch (e) { if ($('#ke')) { $('#ke').textContent = e.message === 'CLE' ? "TMDB n'accepte pas cette clé. Recopie-la en entier et réessaie." : errText(e); $('#ks').disabled = false; } }
    };
    $('#ks').onclick = ok; $('#k').onkeydown = e => { if (e.key === 'Enter') ok(); };
  }
};
// Au hasard : dans sa liste (ce qu'il peut regarder d'abord), ou dans le catalogue en respectant les filtres.
async function lucky(from, not) {
  let l;
  if (from === 'list') {
    const all = await withWhere(Object.values(D.list)), rest = all.filter(x => tkey(x.t) !== not), got = rest.length ? rest : all, ok = got.filter(x => x.w.ok.length);
    l = (ok.length ? ok : got).map(x => x.t);
  } else {
    const q = () => ({ 'vote_count.gte': 50 }), f = await filtered(q);
    const p = 1 + Math.floor(Math.random() * Math.min(f.pages, 60));
    l = (p > 1 ? await filtered(q, p) : f).items.filter(t => !D.seen[tkey(t)] && !D.nope[tkey(t)]);
    if (!l.length) l = f.items;
  }
  if (l.length > 1) l = l.filter(t => tkey(t) !== not);
  if (!l.length) return toast(from === 'list' ? 'Ta liste est vide' : 'Rien avec ces filtres');
  const t = l[Math.floor(Math.random() * l.length)]; store.set(tkey(t), { ...store.get(tkey(t)), ...t });
  return go('title', { k: tkey(t), rnd: from }, cur.arg?.rnd ? {} : undefined);
}
async function filteredNew(live) {
  const el = $('#new');
  try {
    const { items } = await filtered(t => t === 'tv' ? { 'first_air_date.gte': ago(200), 'first_air_date.lte': today() } : { 'primary_release_date.gte': ago(200), 'primary_release_date.lte': today() });
    if (live()) items.length ? el.querySelector('.row').outerHTML = `<div class="row">${items.map(t => card(t)).join('')}</div>` : el.remove();
  } catch { if (live()) el.remove(); }
}
const ago = d => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
const withWhere = l => Promise.all(l.map(async t => ({ t, w: await whereOf(t.type, t.id) })));
function hero(t, acts, w) {
  store.set(tkey(t), { ...store.get(tkey(t)), ...t });
  return `<div class="hero" style="${t.back ? `background-image:url('${img(t.back, 'w1280')}')` : ''}"><div><h1>${esc(t.title)}</h1><div class="meta">${[t.year, t.dur, t.gen, t.note ? t.note.toFixed(1).replace('.', ',') + '/10' : ''].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</div>${t.over ? `<p>${esc(t.over)}</p>` : ''}${w ? `<div class="labs">${labels(w, 4, true)}</div>` : ''}<div class="acts">${acts}</div></div></div>`;
}
const TOG = { list: ['Ma liste', 'Dans ma liste ✓'], seen: ['Déjà vu', 'Déjà vu ✓'], likes: ["J'adore", "J'adore ✓"] };
const togBtn = (n, k) => `<button class="btn ${D[n][k] ? 'on' : ''}" data-tog="${n}" data-k="${k}">${TOG[n][D[n][k] ? 1 : 0]}</button>`;
const listBtn = t => { const k = tkey(t), on = D.list[k]; return `<button class="btn ${on ? 'on' : ''}" data-tog="list" data-k="${k}">${on ? 'Dans ma liste ✓' : 'Ma liste'}</button>`; };

/* ---------- Compte facultatif ---------- */
const accErr = e => /EMAIL_EXISTS/.test(e.message) ? 'Un compte existe déjà avec cet e-mail. Connecte-toi, ou utilise « Mot de passe oublié ? ».'
  : /INVALID_LOGIN|EMAIL_NOT_FOUND|INVALID_PASSWORD/.test(e.message) ? 'E-mail ou mot de passe incorrect.'
  : /INVALID_EMAIL|MISSING_EMAIL/.test(e.message) ? "Cette adresse e-mail n'est pas valide."
  : /TOO_MANY|QUOTA/.test(e.message) ? "Trop d'essais. Attends un peu et réessaie."
  : /WEAK_PASSWORD|PASSWORD_DOES_NOT/.test(e.message) ? 'Ce mot de passe est trop simple.'
  : /TOO_OLD|RELOG/.test(e.message) ? 'Par sécurité, déconnecte-toi, reconnecte-toi, puis réessaie.'
  : 'Le compte ne répond pas. Vérifie ta connexion et réessaie.';
const accState = () => ({ ok: 'Synchronisé', off: 'Pas synchronisé : nouvel essai dès que possible', full: 'Ta liste est trop grosse pour être synchronisée.' }[Cloud.state] || 'Synchronisation…');
const account = () => `<section class="acc"><h2>Compte (facultatif)</h2>${Cloud.in() ? `<p>Connecté : <b data-raw>${esc(D.acc.email)}</b> · <span id="ast">${accState()}</span></p><div class="acts" style="margin:0"><button class="btn" id="aout">Se déconnecter</button><button class="btn" id="apw">Changer de mot de passe</button><button class="btn" id="adel">Supprimer le compte</button></div>`
  : `<p class="lead">${D.acc?.relog ? 'Ton mot de passe a changé ou ta connexion a expiré. Reconnecte-toi pour reprendre la synchronisation.' : D.old ? "Les comptes passent par e-mail maintenant, pour pouvoir récupérer un mot de passe oublié. Crée le tien : ta liste est toujours là." : 'Pour retrouver ta liste, tes notes et tes applis sur tous tes appareils. Sans compte, tout reste sur cet appareil.'}</p>
  <form id="af" novalidate><input id="an" type="email" inputmode="email" autocomplete="username" autocapitalize="none" maxlength="200" placeholder="E-mail" aria-label="E-mail" value="${esc(D.acc?.email || '')}"><input id="ap" type="password" autocomplete="current-password" maxlength="200" placeholder="Mot de passe (8 caractères minimum)" aria-label="Mot de passe"><label class="check"><input type="checkbox" id="as"> Afficher le mot de passe</label>
  <div class="acts" style="margin:0"><button class="btn main" type="submit">Se connecter</button><button class="btn" type="button" id="anew">Créer un compte</button><button class="btn" type="button" id="aforgot">Mot de passe oublié ?</button></div><p class="err" id="ae" role="alert"></p><p id="aok" role="status"></p></form>
  <p class="foot">Ton e-mail sert seulement à te connecter et à récupérer ton mot de passe. La personne qui gère MyStream peut techniquement voir ton adresse et ta liste. N'utilise pas le mot de passe d'un autre site.</p>`}</section>`;
const MAILED = "Si un compte existe avec cette adresse, un e-mail vient de partir. Regarde aussi dans les indésirables.";
function accountWire() {
  if (Cloud.in()) {
    $('#aout').onclick = async () => { await Cloud.logout(); toast('Déconnecté. Ta liste reste sur cet appareil.'); redo(); };
    $('#apw').onclick = async e => { e.target.disabled = true; try { await Cloud.reset(D.acc.email); toast('Un e-mail pour changer ton mot de passe vient de partir. Regarde aussi dans les indésirables.'); } catch (x) { toast(accErr(x)); e.target.disabled = false; } };
    let sure = false;
    $('#adel').onclick = async e => {
      if (!sure) { sure = true; e.target.textContent = 'Confirmer la suppression'; return; }
      try { await Cloud.remove(); toast('Compte supprimé. Ta liste reste sur cet appareil.'); redo(); } catch (x) { toast(accErr(x)); }
    };
    return;
  }
  $('#as').onchange = e => { $('#ap').type = e.target.checked ? 'text' : 'password'; };
  const run = async f => {
    const n = $('#an').value.trim(), p = $('#ap').value, bs = $('#af').querySelectorAll('button'), say = m => { $('#ae').textContent = m; };
    $('#aok').textContent = '';
    if (!/^\S+@\S+\.\S+$/.test(n)) return say("Cette adresse e-mail n'est pas valide.");
    if (f !== 'reset' && !p) return say('Écris ton mot de passe.');
    if (f === 'create' && p.length < 8) return say('Il faut au moins 8 caractères dans le mot de passe.');
    say(''); bs.forEach(b => b.disabled = true);
    try {
      await Cloud[f](n, p);
      if (f === 'reset') { if ($('#aok')) { $('#aok').textContent = MAILED; bs.forEach(b => b.disabled = false); } return; }
      side(); document.documentElement.style.setProperty('--a', D.accent);
      toast(f === 'create' ? "Compte créé. Un e-mail de confirmation t'attend." : "C'est bon, tu es connecté"); if (cur.name === 'settings') redo();
    } catch (x) { if ($('#ae')) { say(accErr(x)); bs.forEach(b => b.disabled = false); } }
  };
  $('#af').onsubmit = e => { e.preventDefault(); run('login'); };
  $('#anew').onclick = () => run('create'); $('#aforgot').onclick = () => run('reset');
}
// Des changements sont arrivés d'un autre appareil : on rafraîchit les pages où ça se voit.
Cloud.done = changed => {
  if (changed) { side(); document.documentElement.style.setProperty('--a', D.accent); if (['list', 'best', 'foryou'].includes(cur?.name)) redo(); }
  if (Cloud.state === 'relog' && cur?.name === 'settings' && $('#ast')) return redo();
  if (Cloud.state === 'relog') { Cloud.state = ''; toast('Reconnecte-toi dans les réglages pour reprendre la synchronisation.'); }
  if ($('#ast')) $('#ast').textContent = accState();
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && Cloud.in() && Date.now() - Cloud.last() > 30000) Cloud.sync().then(Cloud.done); });
setInterval(() => { if (!document.hidden && Cloud.in() && Date.now() - Cloud.last() > 120000) Cloud.sync().then(Cloud.done); }, 30000);

/* ---------- Navigation ---------- */
let version = '';
async function go(name, arg, back) {
  if (!back && cur) { cur.y = view.scrollTop; hist.push(cur); if (hist.length > 60) hist.shift(); }
  cur = { name, arg };
  const my = ++token, live = () => my === token;
  document.querySelectorAll('#side>button').forEach(b => b.classList.toggle('on', b.dataset.go === name));
  document.querySelectorAll('#kind button').forEach(b => { b.classList.toggle('on', b.dataset.k === (name === 'home' ? D.hk : D.kind)); if (b.dataset.k === 'all') b.hidden = name !== 'home'; });
  const setup = name === 'key' || !D.ready;
  document.querySelectorAll('#side>button,#top').forEach(b => b.hidden = setup && !(D.ready && name === 'key'));
  view.classList.toggle('setup', $('#top').hidden);
  $('#kind').hidden = !['home', 'flow'].includes(name);
  $('#back').disabled = !hist.length;
  if (name !== 'search') $('#q').value = ''; else if (document.activeElement !== $('#q')) $('#q').value = arg.q;
  view.onscroll = null; view.scrollTop = 0;
  try { await pages[name](arg, live); if (live() && back) view.scrollTop = back.y || 0; }
  catch (e) { if (live()) view.innerHTML = empty('Oups, ça a coincé', errText(e), `<button class="btn main" data-retry>Réessayer</button><button class="btn" data-go="key">Changer de clé</button>`); }
}
const goBack = () => { const p = hist.pop(); if (p) go(p.name, p.arg, p); };
const redo = () => go(cur.name, cur.arg, { y: view.scrollTop });

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.go) return go(d.go);
  if (b.id === 'back') return goBack();
  if (b.id === 'sun') { D.theme = document.documentElement.classList.contains('light') ? 'dark' : 'light'; theme(); save(); if (cur.name === 'settings') redo(); return; }
  if (d.rnd) { b.disabled = true; try { await lucky(d.rnd, cur.arg?.k); } catch (x) { toast(errText(x)); } b.disabled = false; return; }
  if (d.k && b.parentElement.id === 'kind' && cur.name === 'home') { D.hk = d.k; if (d.k !== 'all') D.kind = d.k; save(); return go('home', undefined, {}); }
  if (d.k && b.parentElement.id === 'kind') { D.kind = d.k; save(); return go(cur.name, cur.arg, {}); }
  if (d.open) return go('title', { k: d.open });
  if (d.mood) return go('flow', { i: +d.mood }, {});
  if (d.again) return go('flow', { i: +d.again, last: cur.arg?.last }, {});
  if (d.nope) { D.nope[d.nope] = 1; save(); return go('flow', { i: +d.i }, {}); }
  if (d.f) { setFilt(d.f, d.v); const y = view.scrollTop; await go('home', undefined, { y: d.f === 'clear' ? 0 : y }); view.querySelector(`[data-f="${d.f}"]${d.v ? `[data-v="${CSS.escape(d.v)}"]` : ''}`)?.focus({ preventScroll: true }); return; }
  if (d.note) {
    // Noter un titre le met dans les vus. Recliquer sur la même étoile enlève la note.
    const k = b.parentElement.dataset.st, n = +d.note;
    if (D.notes[k] === n) delete D.notes[k]; else D.notes[k] = n;
    if (!D.seen[k]) { D.seen[k] = slim(store.get(k)); delete D.list[k]; }
    save();
    if (cur.name === 'title') return redo();
    view.querySelectorAll(`[data-st="${k}"]`).forEach(x => x.outerHTML = stars(k)); return;
  }
  if (d.ls) { D.lsort = d.ls; save(); return redo(); }
  if (d.sort) return go('home', { n: 1, s: +d.sort }, { y: view.scrollTop });
  if (d.vu) {
    const on = !D.seen[d.vu];
    if (on) { D.seen[d.vu] = slim(store.get(d.vu)); delete D.list[d.vu]; } else { delete D.seen[d.vu]; delete D.notes[d.vu]; }
    save();
    if (cur.name === 'flow') { toast('Noté, on passe au suivant'); return go('flow', { i: +d.i }, {}); }
    view.querySelectorAll(`[data-card="${d.vu}"]`).forEach(c => { c.classList.toggle('seen', on); const x = c.querySelector('.sb'); x.textContent = seenTxt(on); x.setAttribute('aria-pressed', on); c.querySelector('.st')?.remove(); if (on) c.insertAdjacentHTML('beforeend', stars(d.vu)); });
    return;
  }
  if ('retry' in d) { if (!P.length) return start(); return redo(); }
  if (d.trailer) return ms.trailer(d.trailer);
  if (d.col) { D.accent = d.col; document.documentElement.style.setProperty('--a', d.col); save(); return redo(); }
  if (d.tog) {
    const o = D[d.tog];
    if (o[d.k]) { delete o[d.k]; if (d.tog === 'seen') delete D.notes[d.k]; } else { o[d.k] = slim(store.get(d.k)); delete D.nope[d.k]; if (d.tog === 'seen') delete D.list[d.k]; }
    save();
    if (cur.name === 'title') return redo();
    b.outerHTML = togBtn(d.tog, d.k); return;
  }
});
document.addEventListener('change', e => {
  const k = e.target.dataset?.plat; if (!k) return;
  D.plats = e.target.checked ? [...new Set([...D.plats, k])] : D.plats.filter(x => x !== k);
  e.target.closest('.plat').classList.toggle('on', e.target.checked);
  side(); save();
});
let st; $('#q').addEventListener('input', e => {
  clearTimeout(st); const q = e.target.value.trim();
  if (q.length > 1) st = setTimeout(() => go('search', { q }, cur.name === 'search' ? {} : undefined), 400);
});
addEventListener('keydown', e => { if (e.altKey && e.key === 'ArrowLeft') return goBack();
});
addEventListener('mouseup', e => { if (e.button === 3) goBack(); });
ms.onUpdate(v => { const u = $('#update'); u.hidden = false; u.innerHTML = `<span>La version ${esc(v)} s'installera toute seule quand tu ne te serviras plus de l'appli.</span><button class="btn main" id="rs">Maintenant</button>`; $('#rs').onclick = () => ms.restart(); });

async function start() {
  const r = await ms.init(); version = r.version; Object.assign(D, r.store);
  for (const k of ['linked', 'clips', 'sh', 'dry', 'auto', 'mute']) delete D[k];
  if (D.ver && D.ver !== version) setTimeout(() => toast(`MyStream s'est mise à jour (version ${version})`), 1500);
  if (D.ver !== version) { D.ver = version; save(); }
  I18N.set(D.lang); theme(); Cloud.stamp();
  document.documentElement.style.setProperty('--a', D.accent);
  if (!r.hasKey) return go('key');
  try { await loadPlats(); } catch (e) { if (e.message === 'CLE') return go('key'); view.innerHTML = empty('Oups, ça a coincé', errText(e), '<button class="btn main" data-retry>Réessayer</button>'); return; }
  if (D.acc?.key && await Promise.race([Cloud.legacy(), new Promise(r => setTimeout(r, 4000))])) setTimeout(() => toast('Les comptes passent par e-mail maintenant : recrée le tien dans les réglages. Ta liste est toujours là.'), 1500);
  if (Cloud.in()) { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 2500))]); side(); }
  go(D.ready ? 'home' : 'settings');
}
start();
