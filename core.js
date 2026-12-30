/* UNTAXED terminal core.
   Live Solana trenches from Jupiter (lite-api.jup.ag), swaps through Jupiter's router with
   no platform fee, signed in the user's own wallet. No build step, no framework. */
(() => {
'use strict';
const API = 'https://lite-api.jup.ag';
const SOL = 'So11111111111111111111111111111111111111112';
const OTHER = 0.01; // what a typical terminal takes per trade (~1%)
const CFG = Object.assign({ ca: '', x: '', rpc: 'https://api.mainnet-beta.solana.com' }, window.UT_CONFIG || {});

/* Snapshot of the real Jupiter feed (30 Dec 2026, 11:45 UTC).
   Only shown if the live feed can't be reached, and labelled as a snapshot. */
const SNAP_AT = Date.parse('2026-12-30T11:45:10Z');
const SNAP_SOL = 60.52;
// [id, symbol, name, usdPrice, mcap, liquidity, holders, pc5m, pc1h, vol1h, createdAt, graduatedAt, launchpad]
const T = [
 ['kYviW4zcJdkZ4ChbCurxr1aZPKCtSgWwLgqceqjpump','AINN','AI News Network',0.0012338,1192031,194897,4175,-1.81,78.91,590343,'2026-12-30T04:44:33Z','2026-12-30T04:45:50Z','pump.fun'],
 ['6n4ev4EuFt4E782kJm4kg4D1ENVJmPCzwSA9WiqaGrHh','Max','Pope Leo XIV Dog',0.0026835,2628670,261232,5655,1.73,-1.29,211228,'2026-12-27T20:14:25Z','2026-12-27T20:17:35Z','pump.fun'],
 ['8LfGm2V7n27JRxdNuJsWoWJxHCwtDGZUxU3SU1wpump','2027','Live Until 2027',0.0012149,1167696,15123440,13376,-1.33,-9.25,130175,'2026-12-28T03:25:32Z','2026-12-28T03:43:48Z','pump.fun'],
 ['6ztN42qMWvG2mPs3mgYY8RTBKGUgLkMbSzWnuPeApump','VERITY','Verity',0.0000769,73746,8863,781,-4.47,-32.32,81987,'2026-12-30T08:39:05Z','2026-12-30T09:08:41Z','pump.fun'],
 ['5yC9BM8KUsJTPbWPLfA2N8qH1s9V8DQ3Vcw1G6Jdpump','AgenC','AgenC',0.0024968,2494483,381135,10763,-0.89,-5.92,41952,'2026-02-24T23:49:48Z','2026-02-24T23:49:49Z','pump.fun'],
 ['SNKYX2Lf3g146FMDXri48Cqi9cWi3SStbno74Ndpump','BLOOD','Blood Client',0.00032585,311555,28872,994,-1.36,0.75,32198,'2026-12-28T02:06:58Z','2026-12-28T02:16:50Z','pump.fun'],
 ['6d9fD5SxvN4DAG4SHQD8pebm8TM6XeSbYezPDjdapump','PINO','Pino',0.0016554,1520953,112593,3252,-1.47,12.39,29629,'2026-09-29T19:45:53Z','2026-09-29T20:03:28Z','pump.fun'],
 ['BTRjU8Z8cAxaWgeC9j2wbFtZMJ1eBcmFDXAjwmXqpump','QUINNIE','Quinnie AI',0.00016887,167099,13264,1604,0.34,-20.51,27866,'2026-12-30T00:34:01Z','2026-12-30T00:34:01Z','pump.fun'],
 ['Dfh5DzRgSvvCFDoYc2ciTkMrbDfRKybA4SoFbPmApump','pippin','Pippin',0.0103085,10307703,1200711,49009,-0.04,-0.43,26445,'2024-11-09T20:15:49Z','2024-11-09T20:27:41Z','pump.fun'],
 ['DomJ37bn16GivmeJDdapg9CHFt3tfmfesCf61MhMpump','2028','Live Until 2028',0.00014093,138075,15763,2859,2.27,15.22,25849,'2026-12-29T16:27:07Z','2026-12-29T16:32:47Z','pump.fun'],
 ['2j5SaS7xy776qCBpyPQbZjyQSAtKiFgrwjfErthnW2ZM','CLAUDIA','Claudia',0.0069277,6548122,506592,19692,-0.39,-2.84,24177,'2026-10-07T01:37:03Z','2026-10-07T01:44:30Z','pump.fun'],
 ['BVLW7v4iiorazpemtb16q2HyH5QcV7pLFpGACMy5pump','QUANT','QUANTPERP',0.00027535,271911,32431,2905,-9.73,5.86,22852,'2026-12-29T06:14:18Z','2026-12-29T06:25:00Z','pump.fun'],
 ['ZEZr9GMaP65S7a4mYMmVgxJaQGtkdpxEW4hp3UQpump','PEARL','pearl',0.00021183,201218,19708,1074,0.18,34.16,19082,'2026-11-13T15:06:31Z','2026-11-13T16:07:33Z','pump.fun'],
 ['DVQMnYGWBA4VXFcf8Eswv5dmNvNPo39o4LF1akLLpump','WHOSRIGHT','SOWHOSRIGHT',0.00015673,150455,17299,1090,8.38,46.45,17329,'2026-12-18T20:40:56Z','2026-12-19T10:35:50Z','pump.fun']
];
const N = [
 ['3BtDRscRJn6YYD8qBQdQdwT7pgdiwfLsD4cGCLw7pump','STENKS','STENKS',0.0000017161,1716,1841,2,null,null,25,'2026-12-30T11:45:04Z','','pump.fun'],
 ['FTAyeSgvxwWV9BH2Txe4E3huXa4jD2n4rPSYSAekfAqi','IOI','Instagram Of Intelligence',0.0000026051,2605,2471,3,-3.67,-3.67,8,'2026-12-30T11:45:01Z','','pump.fun'],
 ['6tmJxqEr63NMtSHJbFhkBPZP41PdB9xe4KS6aAPkPFGx','SPOTTEDHYE','Cosmic SpottedHyena',0.0000024485,2448,1951,4,27.2,27.2,7,'2026-12-30T11:45:01Z','','pump.fun'],
 ['5iFS84Vdo4wkESrMZgc99A9QQk9NyLjYnbfVi1JjWmY3','Lorddovath','Lord Dovath',6.7187e-7,672,982,6,-34.56,-34.56,13,'2026-12-30T11:45:00Z','','pump.fun'],
 ['2EqNHtag8H7kCeYPSqGDHgMEQvGKs6CwkNxmHqP1pump','MFRG','Moon Frog',5.7387e-7,574,706,4,-66.22,-66.22,25,'2026-12-30T11:44:59Z','','pump.fun'],
 ['FgxFaHmfRMEmapm9X86fYeex9d3y1YjFspdfBwqjpump','2027','2027',0.0000017566,1757,1850,4,null,null,34,'2026-12-30T11:44:55Z','','pump.fun'],
 ['E9Zkquz1Npu8Ce1vwKwEcrJybjhR9D2m57xb4w3Ypump','captain','captain',0.0000018442,1844,2015,3,8.33,8.33,18,'2026-12-30T11:44:54Z','','pump.fun'],
 ['c5TAr6TNcNqUG17evAWiDdRgW6fyfhkWpHdBReFpump','CH1','CatHour',0.0000010057,1006,1078,4,-37.32,-37.32,16,'2026-12-30T11:44:50Z','','pump.fun'],
 ['3vVunwwNkPN6gQd2WCoNAzSMhWtL6R2bXUFKvTqEFZxe','GRUNDLE','GRUNDLE',8.1276e-7,813,1159,6,-39.81,-39.81,51,'2026-12-30T11:44:50Z','','pump.fun'],
 ['4Mgsu4Q5pr16jaSYN1YrivDw37EAgsJgXS2ypUXFpump','LaMisery','La Misery',0.0000017322,1732,1852,2,1.66,1.66,13,'2026-12-30T11:44:48Z','','pump.fun'],
 ['zHFAcTU47NzcBz7JdwDViXJhYBkKUgeHhoaendGMt8j','PUMA','Lucky Puma',0.0000011742,1174,1454,4,-30.8,-30.8,10,'2026-12-30T11:44:44Z','','pump.fun'],
 ['FMUsqjrDL5kvGXQKCLGv1Jgf8EfitnpVEpYRDY4Bpump','2027','2027',0.0000036206,3621,3653,2,98.17,98.17,286,'2026-12-30T11:44:44Z','','pump.fun'],
 ['Cm6PcHBRrMC6uy2CUciyK3vJfoQKVXfN7GRw3fTfpump','BPCATE','Looksmax CATE',0.000001342,1342,1396,2,-21.14,-21.14,123,'2026-12-30T11:44:42Z','','pump.fun'],
 ['9VaLf3S66S9aAEqBngXx4H2JSj9LeYxzSUecrUympump','INUX','Alien Shiba Inux',0.000002394,2394,2557,2,40.92,40.92,17,'2026-12-30T11:44:41Z','','pump.fun']
];
const M = [
 '6ztN42qMWvG2mPs3mgYY8RTBKGUgLkMbSzWnuPeApump',
 ['9jW23gDKP1SD77bcymbp9eYiea16fvSCDS1AWQyipump','WORTHLESS','Worthless Coin',0.000044933,42230,6236,746,-7.05,-9.24,16967,'2026-12-30T08:49:24Z','2026-12-30T08:52:25Z','pump.fun'],
 ['HDsAmRjk3op3Q7dduEwDmjrZrVsM49KeSdzJdSVVpump','ALTANNAR','Jebtsundamba Khutuktu',0.000040344,38723,5566,168,39.2,133.05,9232,'2026-12-29T13:43:20Z','2026-12-30T08:16:59Z','pump.fun'],
 'kYviW4zcJdkZ4ChbCurxr1aZPKCtSgWwLgqceqjpump',
 'BTRjU8Z8cAxaWgeC9j2wbFtZMJ1eBcmFDXAjwmXqpump',
 ['BDuoxkANtohtpLpsra97eZ96eMr9rmWY46u5Actkpump','AI','Alien Inu',0.00008906,86863,13280,802,4.13,34.78,6942,'2026-12-29T23:36:01Z','2026-12-30T00:07:51Z','pump.fun'],
 ['4rHDzksmiLC7Lr9T1uxim9bmFHz7d5Y4wNMWe67zpump','mimbo','mimbo',0.000086209,83582,9534,805,-3.8,26.15,9350,'2026-12-29T20:31:53Z','2026-12-29T20:32:25Z','pump.fun'],
 ['C1uHiNRPffQrMd9ejdYtg1fgWRSb9SoAS9PXV5gSpump','GEN','Generative Intelligence',0.000025924,25647,5187,880,3.92,20.9,2124,'2026-12-29T19:22:08Z','2026-12-29T19:36:58Z','pump.fun'],
 'DomJ37bn16GivmeJDdapg9CHFt3tfmfesCf61MhMpump',
 ['EhxwYnkgFB5aJcU7xeR9toJk9tk8PGKSSzpA96UgiFhX','WOFL','WOFL',0.00021307,213075,22159,928,-0.29,-9.49,9516,'2026-12-29T14:31:43Z','2026-12-29T14:31:43Z','stonkfun'],
 ['4PaMZVQvikQqwiUggdsCiWn6hWeHGAK61dRKkSA7pump','Anthropig','Anthropig',0.00004328,41885,8964,765,0.77,-13.49,5173,'2026-12-29T09:21:10Z','2026-12-29T09:38:48Z','pump.fun'],
 ['2z1dKhQeNfi5u11WF87isQ2uEWvzKaZdW2Qr3doGBAGS','DITTMANN','Dittmann fund',0.000042352,41567,7608,315,-2.53,-6.62,14077,'2026-12-29T06:50:28Z','2026-12-29T07:20:06Z','bags.fun'],
 'BVLW7v4iiorazpemtb16q2HyH5QcV7pLFpGACMy5pump',
 ['6cRne8Uz2BaSkks1af4U7FMZCB9VjHNRmbbeENxxpump','MOLLOP','Mollop',0.00026792,253158,25338,1133,-0.94,7.06,17440,'2026-12-29T02:48:00Z','2026-12-29T04:18:03Z','pump.fun']
];
const fromRow = r => ({ id:r[0], s:r[1], n:r[2], icon:'', dec:6, p:r[3], mc:r[4], liq:r[5], h:r[6],
  pc5:r[7], pc1:r[8], v1:r[9], ca:Date.parse(r[10]), g:r[11] ? Date.parse(r[11]) : 0, lp:r[12] });
const snapshot = () => ({
  trending: T.map(fromRow),
  new: N.map(fromRow),
  migrated: M.map(r => fromRow(typeof r === 'string' ? T.find(x => x[0] === r) : r))
});


/* ---------- data ---------- */
const vol = s => s ? (s.buyVolume || 0) + (s.sellVolume || 0) : 0;
const url = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : '';
const norm = t => ({ id:t.id, s:t.symbol || '?', n:(t.name || '').trim(), icon:t.icon || '', dec:t.decimals ?? 6,
  p:t.usdPrice || 0, mc:t.mcap || 0, liq:t.liquidity || 0, h:t.holderCount || 0,
  pc5:t.stats5m?.priceChange ?? null, pc1:t.stats1h?.priceChange ?? null, v1:vol(t.stats1h),
  ca:Date.parse(t.firstPool?.createdAt || t.createdAt) || 0, g:t.graduatedAt ? Date.parse(t.graduatedAt) : 0,
  lp:t.launchpad || '', tw:url(t.twitter), web:url(t.website) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const req = (p, ms = 7000, body, tries = 1) => {
  const c = new AbortController(); const k = setTimeout(() => c.abort(), ms);
  const o = body ? { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body), signal:c.signal } : { signal:c.signal };
  return fetch(p.startsWith('http') ? p : API + p, o).then(async r => {
    if (r.status === 429 && tries > 0) { clearTimeout(k); await wait(1600); return req(p, ms, body, tries - 1); }
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error(r.status === 429 ? 'busy' : (j?.error || j?.message || 'Request failed (' + r.status + ')'));
    return j; }).finally(() => clearTimeout(k));
};
const known = new Map();
async function load() {
  const paths = ['/tokens/v2/toptrending/1h?limit=100', '/tokens/v2/toptraded/1h?limit=100', '/tokens/v2/recent?limit=100'];
  const [b, c, d] = await Promise.all(paths.map(p => req(p, 7000, null, 0).catch(() => null)));
  if (!b && !d) throw new Error('offline');
  const pool = new Map();
  [b, c, d].forEach(l => Array.isArray(l) && l.forEach(t => { if (t && t.id && !pool.has(t.id)) pool.set(t.id, norm(t)); }));
  pool.forEach((t, id) => known.set(id, t));
  const all = [...pool.values()], now = Date.now();
  return {
    trending: all.filter(t => t.lp && t.p && t.mc && t.mc < 5e7).sort((x, y) => y.v1 - x.v1).slice(0, 40),
    new: (Array.isArray(d) ? d : []).map(t => pool.get(t.id)).filter(t => t && t.mc > 0 && t.p).slice(0, 40),
    migrated: all.filter(t => t.g && now - t.g < 72 * 36e5).sort((x, y) => y.g - x.g).slice(0, 40)
  };
}
let solUsd = SNAP_SOL;
async function getSol() { try { const r = await req('/price/v3?ids=' + SOL); const p = r?.[SOL]?.usdPrice; if (p) solUsd = p; } catch (e) {} }
async function search(q) {
  q = q.trim(); if (!q) return [];
  try { const r = await req('/tokens/v2/search?query=' + encodeURIComponent(q)); return (Array.isArray(r) ? r : []).map(t => { const n = norm(t); known.set(n.id, n); return n; }); }
  catch (e) { return []; }
}
async function info(ids) {
  const miss = ids.filter(id => !known.has(id));
  for (let i = 0; i < miss.length; i += 20) await search(miss.slice(i, i + 20).join(','));
  return ids.map(id => known.get(id)).filter(Boolean);
}
const quoteRaw = (inM, outM, raw, slipBps) => req(`/swap/v1/quote?inputMint=${inM}&outputMint=${outM}&amount=${raw}&slippageBps=${slipBps}&restrictIntermediateTokens=true`, 8000);

/* ---------- formatting ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const big = (n, d) => { const a = Math.abs(n);
  return a >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : a >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : a >= 1e4 ? (n / 1e3).toFixed(1) + 'K'
       : a >= 1e3 ? (n / 1e3).toFixed(2) + 'K' : n.toFixed(d); };
const fmt = {
  usd: n => n ? '$' + big(n, 0) : '$0',
  num: n => n ? big(n, 0) : '0',
  tok: n => !n ? '0' : n >= 1e3 ? big(n, 0) : n >= 1 ? n.toFixed(2) : n.toPrecision(3),
  sol: (n, d = 4) => (n || 0).toFixed(d),
  pct: n => n == null || isNaN(n) ? '—' : (n > 0 ? '+' : '') + (Math.abs(n) >= 100 ? n.toFixed(0) : n.toFixed(1)) + '%',
  price: p => { if (!p) return '—'; if (p >= 1) return '$' + p.toFixed(2); if (p >= 0.001) return '$' + p.toFixed(4);
    const [m, e] = p.toExponential(3).split('e'); return '$0.0<sub>' + (-Number(e) - 1) + '</sub>' + m.replace('.', '').replace(/0+$/, ''); },
  age: ms => { const s = Math.max(0, Math.round(ms / 1000));
    return s < 60 ? s + 's' : s < 3600 ? Math.floor(s / 60) + 'm' : s < 86400 ? Math.floor(s / 3600) + 'h' : Math.floor(s / 86400) + 'd'; },
  short: pk => pk.slice(0, 4) + '…' + pk.slice(-4)
};
const dir = n => n > 0 ? 'up' : n < 0 ? 'dn' : '';
function ava(id, fgs, bg) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const fg = fgs[h % fgs.length]; let r = '';
  for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if ((h >>> (y * 3 + x + 3)) & 1) {
    r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; if (x < 2) r += `<rect x="${4 - x}" y="${y}" width="1" height="1"/>`;
  }
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 7 7" shape-rendering="crispEdges"><rect x="-1" y="-1" width="7" height="7" fill="${bg}"/><g fill="${fg}">${r}</g></svg>`);
}
const ico = (t, fgs, bg, cls = 'ic') => `<span class="${cls}" style="background-image:url('${ava(t.id, fgs, bg)}')">${
  t.icon ? `<img src="${esc(t.icon)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>`;

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('untaxed-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('untaxed-' + k, JSON.stringify(v)); } catch (e) {} }
};
const PRIO = { fast:{ level:'medium', max:500000, label:'Fast' }, turbo:{ level:'high', max:2000000, label:'Turbo' }, ultra:{ level:'veryHigh', max:5000000, label:'Ultra' } };
const set = Object.assign({ slip:1.5, prio:'turbo', qb:0.5 }, store.get('set', {}));
if (!PRIO[set.prio]) set.prio = 'turbo';

/* ---------- wallet + signing ---------- */
let w3p = null;
const web3 = () => window.solanaWeb3 ? Promise.resolve(window.solanaWeb3) : (w3p = w3p || new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = 'vendor/web3.min.js';
  s.onload = () => res(window.solanaWeb3); s.onerror = () => { w3p = null; rej(new Error('Could not load the signing library. Check your connection and try again.')); };
  document.head.appendChild(s);
}));
const prov = () => window.phantom?.solana || window.solflare || window.backpack || window.solana || null;
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64e = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const rpc = (method, params) => req(CFG.rpc, 8000, { jsonrpc:'2.0', id:1, method, params }).then(r => { if (r?.error) throw new Error(r.error.message); return r?.result; });
async function confirmSig(sig) {
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 1500));
    try {
      const r = await rpc('getSignatureStatuses', [[sig], { searchTransactionHistory: false }]);
      const st = r?.value?.[0];
      if (st?.err) return false;
      if (st && (st.confirmationStatus === 'confirmed' || st.confirmationStatus === 'finalized')) return true;
    } catch (e) { if (i > 3) return null; }
  }
  return null;
}

/* ---------- terminal UI ---------- */
function mount(o) {
  const $ = id => document.getElementById(id);
  const mq = matchMedia(o.mq || '(max-width:1023px)');
  const keys = ['trending', 'new', 'migrated'];
  let lists = { trending: [], new: [], migrated: [] }, meta = { live: false, now: Date.now() }, sel = null, first = true;
  let side = 'buy', busy = false, wallet = { pk: '', p: null }, bal = { sol: 0, tok: {} }, saved = Number(store.get('saved', 0)) || 0;
  const seen = new Set();
  const find = id => keys.map(k => lists[k].find(t => t.id === id)).find(Boolean) || known.get(id);

  /* lists */
  function render() {
    keys.forEach(k => {
      const el = $('l-' + k); if (!el) return;
      el.innerHTML = lists[k].map((t, i) => o.row(t, k, { i, sel: sel && sel.id === t.id, fresh: !first && !seen.has(t.id), now: meta.now, qb: set.qb })).join('')
        || `<p class="empty">Waiting for coins…</p>`;
      const n = $('n-' + k); if (n) n.textContent = lists[k].length;
    });
    keys.forEach(k => lists[k].forEach(t => seen.add(t.id)));
    first = false;
    const lv = $('live');
    if (lv) { lv.classList.toggle('off', !meta.live);
      lv.innerHTML = meta.live ? '<i></i>Live<span> · Jupiter</span>' : '<i></i>Snapshot<span> 11:45 UTC</span>'; }
    const sp = $('solp'); if (sp) sp.textContent = '$' + solUsd.toFixed(2);
  }

  /* selection + order box */
  function pick(t, open) {
    if (!t) return; sel = t;
    $('oCoin').innerHTML = o.coin(t, meta);
    document.querySelectorAll('[data-id].sel').forEach(e => e.classList.remove('sel'));
    document.querySelectorAll(`[data-id="${CSS.escape(t.id)}"]`).forEach(e => e.classList.add('sel'));
    o.onPick && o.onPick(t, meta);
    if (side === 'sell' && !bal.tok[t.id]) setSide('buy', true); else renderSide();
    if ($('view')?.classList.contains('on')) openView(t);
    if (open && mq.matches) sheet(true);
  }
  function sheet(on) { $('order')?.classList.toggle('open', on); $('scrim')?.classList.toggle('on', on); document.body.classList.toggle('lock', on || $('view')?.classList.contains('on') && mq.matches); }

  function setSide(s, quiet) {
    if (s === 'sell') {
      if (!wallet.pk) { if (!quiet) { note('Connect your wallet to sell coins you hold.'); connect(false); } return; }
      if (!sel || !bal.tok[sel.id]) { if (!quiet) note(`You don't hold any ${sel ? sel.s : 'of this coin'} in this wallet.`); return; }
    }
    side = s; renderSide();
  }
  function renderSide() {
    const sell = side === 'sell', h = sel && bal.tok[sel.id];
    $('sideBuy').classList.toggle('on', !sell); $('sideSell').classList.toggle('on', sell);
    $('amtLbl').textContent = sell ? 'You sell' : 'You pay';
    $('amtUnit').textContent = sell ? (sel ? sel.s : '') : 'SOL';
    $('pre').innerHTML = sell ? [25, 50, 75, 100].map(v => `<button data-pct="${v}">${v}%</button>`).join('')
                              : [0.5, 1, 2, 5].map(v => `<button data-v="${v}">${v}</button>`).join('');
    if (sell && h) $('amt').value = String(+(h.ui / 2).toPrecision(6));
    else if (!sell && (!$('amt').value || $('amt').dataset.side === 'sell')) $('amt').value = '1';
    $('amt').dataset.side = side;
    const hb = $('hold'); if (hb) hb.textContent = h ? `You hold ${fmt.tok(h.ui)} ${sel.s}` : wallet.pk ? `${fmt.sol(bal.sol, 3)} SOL in wallet` : '';
    btn(); calc();
  }
  let qt = 0, qn = 0;
  const amount = () => Math.max(0, parseFloat(String($('amt').value).replace(',', '.')) || 0);
  function fees(them) {
    $('feeThem').textContent = fmt.sol(them) + ' SOL';
    $('keep').textContent = fmt.sol(them) + ' SOL';
    const ku = $('keepUsd'); if (ku) ku.textContent = '$' + (them * solUsd).toFixed(2);
  }
  function calc() {
    const a = amount(), sell = side === 'sell', t = sel;
    document.querySelectorAll('#pre [data-v]').forEach(b => b.classList.toggle('on', Number(b.dataset.v) === a));
    const fh = $('feeHere'); if (fh) { fh.classList.remove('tick'); void fh.offsetWidth; fh.classList.add('tick'); }
    $('rcPay').textContent = sell ? `${fmt.tok(a)} ${t ? t.s : ''} →` : fmt.sol(a, 2) + ' SOL →';
    const est = sell && t ? a * t.p / solUsd : a;
    fees(est * OTHER);
    clearTimeout(qt);
    const rv = $('recv'), im = $('imp');
    if (!t || !a) { rv.textContent = '—'; im.textContent = '—'; return; }
    rv.textContent = '…';
    const n = ++qn;
    qt = setTimeout(async () => {
      let out = null, impact = null;
      try {
        const h = bal.tok[t.id];
        const raw = sell ? (h && a >= h.ui ? h.raw : String(Math.floor(a * 10 ** (h ? h.dec : t.dec)))) : String(Math.round(a * 1e9));
        const q = await quoteRaw(sell ? t.id : SOL, sell ? SOL : t.id, raw, Math.round(set.slip * 100));
        out = Number(q.outAmount) / (sell ? 1e9 : 10 ** t.dec); impact = Number(q.priceImpactPct) * 100;
      } catch (e) { out = sell ? est : (t.p ? a * solUsd / t.p : null); }
      if (n !== qn) return;
      rv.textContent = out == null ? '—' : sell ? '≈ ' + fmt.sol(out) + ' SOL' : '≈ ' + fmt.tok(out) + ' ' + t.s;
      im.textContent = impact != null && !isNaN(impact) ? impact.toFixed(2) + '%' : 'estimate';
      if (sell && out != null) fees(out * OTHER);
    }, 450);
  }
  function btn(state) {
    const b = $('buy'); if (!b) return;
    b.disabled = !!state;
    b.textContent = state || (!wallet.pk ? 'Connect wallet' : (side === 'sell' ? 'Sell ' : 'Buy ') + (sel ? sel.s : ''));
    b.classList.toggle('sell', side === 'sell');
  }
  function note(msg, html) { const n = $('note'); if (!n) return; html ? n.innerHTML = msg : n.textContent = msg; n.classList.add('flash'); setTimeout(() => n.classList.remove('flash'), 1400); }
  const txLink = (sig, label) => `${esc(label)} · <a href="https://solscan.io/tx/${esc(sig)}" target="_blank" rel="noopener">View on Solscan</a>`;

  /* trading */
  async function trade(t, s, a) {
    if (busy || !t) return;
    if (!wallet.pk && !(await connect(false))) return;
    if (!a) return note('Enter an amount first.');
    busy = true; btn('Finding route…');
    try {
      let inM = SOL, outM = t.id, raw;
      if (s === 'sell') {
        const h = bal.tok[t.id]; if (!h) throw new Error(`You don't hold any ${t.s} in this wallet.`);
        inM = t.id; outM = SOL; raw = a >= h.ui ? h.raw : String(Math.floor(a * 10 ** h.dec));
      } else {
        if (bal.sol && a > bal.sol) throw new Error(`Not enough SOL. This wallet holds ${fmt.sol(bal.sol, 3)} SOL.`);
        raw = String(Math.round(a * 1e9));
      }
      if (!Number(raw)) throw new Error('Enter an amount first.');
      const q = await quoteRaw(inM, outM, raw, Math.round(set.slip * 100));
      if (!q?.outAmount) throw new Error('No route found for this coin right now.');
      const pr = PRIO[set.prio];
      const sw = await req('/swap/v1/swap', 12000, { quoteResponse: q, userPublicKey: wallet.pk, wrapAndUnwrapSol: true, dynamicComputeUnitLimit: true,
        prioritizationFeeLamports: { priorityLevelWithMaxLamports: { priorityLevel: pr.level, maxLamports: pr.max } } });
      if (!sw?.swapTransaction) throw new Error('Jupiter could not build this swap. Try again.');
      const W = await web3();
      const tx = W.VersionedTransaction.deserialize(b64d(sw.swapTransaction));
      btn('Confirm in your wallet…');
      let sig;
      if (wallet.p.signAndSendTransaction) { const r = await wallet.p.signAndSendTransaction(tx); sig = typeof r === 'string' ? r : r?.signature; }
      else { const signed = await wallet.p.signTransaction(tx); sig = await rpc('sendTransaction', [b64e(signed.serialize()), { encoding: 'base64', skipPreflight: true, maxRetries: 3 }]); }
      if (!sig) throw new Error('The wallet did not return a signature.');
      if (typeof sig !== 'string') sig = (W.bs58 || window.bs58)?.encode?.(sig) || String(sig);
      btn('Confirming…'); note(txLink(sig, 'Sent'), true);
      const solVal = s === 'sell' ? Number(q.outAmount) / 1e9 : a;
      const ok = await confirmSig(sig);
      if (ok !== false) { saved += solVal * OTHER; store.set('saved', saved); renderSaved(); }
      note(txLink(sig, ok === false ? 'Failed on chain. Nothing was swapped' : ok ? `Confirmed. Fee 0.00 SOL, you kept ${fmt.sol(solVal * OTHER)} SOL` : 'Sent. Waiting for the network'), true);
      setTimeout(loadBal, 2500); setTimeout(loadBal, 9000);
    } catch (e) {
      const m = String(e?.message || e);
      note(/reject|cancel|denied|declin|User/i.test(m) ? 'Cancelled in your wallet. Nothing was sent.'
         : /busy|Too many/i.test(m) ? 'Jupiter is busy for a moment. Wait a few seconds and try again.'
         : /Failed to fetch|NetworkError|abort|Load failed/i.test(m) ? 'Could not reach Jupiter. Check your connection and try again.' : m);
    } finally { busy = false; btn(); }
  }

  /* wallet */
  async function connect(silent) {
    const p = prov();
    if (!p) { if (!silent) note('No Solana wallet found in this browser. Install Phantom, Solflare or Backpack.'); return false; }
    if (silent && !window.phantom?.solana) return false;
    try {
      const r = await (silent ? p.connect({ onlyIfTrusted: true }) : p.connect());
      const pk = String(r?.publicKey || p.publicKey || ''); if (!pk || pk === 'undefined') return false;
      wallet = { pk, p };
      p.on?.('accountChanged', k => { if (k) { wallet.pk = String(k); loadBal(); } else disconnect(); });
      p.on?.('disconnect', disconnect);
      renderWallet(); loadBal(); web3().catch(() => {});
      return true;
    } catch (e) { if (!silent) note('Wallet connection was cancelled.'); return false; }
  }
  function disconnect() {
    try { wallet.p?.disconnect?.(); } catch (e) {}
    wallet = { pk: '', p: null }; bal = { sol: 0, tok: {} }; side = 'buy';
    renderWallet(); renderSide(); drawer(false);
  }
  async function loadBal() {
    if (!wallet.pk) return;
    try {
      const r = await req('/ultra/v1/balances/' + wallet.pk, 9000);
      bal = { sol: r?.SOL?.uiAmount || 0, tok: {} };
      Object.entries(r || {}).forEach(([m, v]) => {
        if (m === 'SOL' || !v || !(Number(v.amount) > 0) || !v.uiAmount) return;
        bal.tok[m] = { raw: String(v.amount), ui: v.uiAmount, dec: Math.round(Math.log10(Number(v.amount) / v.uiAmount)) };
      });
      renderWallet(); renderSide();
      if ($('bags')?.classList.contains('on')) renderBags();
    } catch (e) {}
  }
  function renderWallet() {
    const w = $('wallet'); if (!w) return;
    w.textContent = wallet.pk ? `${fmt.short(wallet.pk)} · ${fmt.sol(bal.sol, 2)} SOL` : 'Connect wallet';
    w.classList.toggle('on', !!wallet.pk);
    btn();
  }
  function renderSaved() { const s = $('saved'); if (s) { s.hidden = !(saved > 0); s.querySelector('b').textContent = fmt.sol(saved, 3) + ' SOL'; } }

  /* bags drawer */
  function drawer(on) { $('bags')?.classList.toggle('on', on); $('bagScrim')?.classList.toggle('on', on); if (on) renderBags(); }
  async function renderBags() {
    const el = $('bagsList'); if (!el) return;
    $('bagsSol').textContent = fmt.sol(bal.sol, 3) + ' SOL';
    $('bagsPk').textContent = wallet.pk ? fmt.short(wallet.pk) : '';
    const ids = Object.keys(bal.tok);
    if (!ids.length) { el.innerHTML = '<p class="empty">No coins in this wallet yet. Buy one and it shows up here.</p>'; return; }
    el.innerHTML = '<p class="empty">Loading your bags…</p>';
    const ts = await info(ids);
    const rows = ts.map(t => ({ t, h: bal.tok[t.id], v: bal.tok[t.id].ui * t.p })).sort((x, y) => y.v - x.v).slice(0, 40);
    el.innerHTML = rows.map(({ t, h, v }) => o.bag(t, h, v)).join('') || '<p class="empty">No priced coins found.</p>';
  }

  /* coin view with chart */
  let shown = '';
  function openView(t) {
    const v = $('view'); if (!v || !t) return;
    v.classList.add('on'); $('desk')?.classList.add('viewing');
    $('vHead').innerHTML = o.view(t, meta);
    const fr = $('vChart'), ph = $('vPh');
    if (!meta.live) { ph.textContent = `The live chart for ${t.s} loads here from DexScreener once the feed is live.`; fr.removeAttribute('src'); shown = ''; }
    else if (shown !== t.id) { shown = t.id; ph.textContent = 'Loading chart…';
      fr.src = `https://dexscreener.com/solana/${encodeURIComponent(t.id)}?embed=1&loadChartSettings=0&trades=0&tabs=0&info=0&chartLeftToolbar=0&chartTheme=dark&theme=dark&chartStyle=1&chartType=usd&interval=5`; }
    if (mq.matches) { sheet(false); document.body.classList.add('lock'); }
  }
  function closeView() { $('view')?.classList.remove('on'); $('desk')?.classList.remove('viewing'); document.body.classList.remove('lock'); }

  /* settings */
  function renderSet() {
    $('setSum').textContent = `Slippage ${set.slip}% · ${PRIO[set.prio].label} priority`;
    document.querySelectorAll('[data-slip]').forEach(b => b.classList.toggle('on', Number(b.dataset.slip) === set.slip));
    document.querySelectorAll('[data-prio]').forEach(b => b.classList.toggle('on', b.dataset.prio === set.prio));
    const pm = $('prioMax'); if (pm) pm.textContent = `Max ${fmt.sol(PRIO[set.prio].max / 1e9, 4)} SOL tip to Solana validators, set by you. Not a fee to us.`;
    const qb = $('qbAmt'); if (qb && document.activeElement !== qb) qb.value = set.qb;
  }
  function saveSet() { store.set('set', set); renderSet(); }

  /* events */
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-qb]');
    if (q) { e.stopPropagation(); const t = find(q.dataset.qb); if (t) { pick(t, false); setSide('buy', true); $('amt').value = set.qb; calc(); trade(t, 'buy', set.qb); } return; }
    const g = e.target.closest('[data-bag]');
    if (g) { const t = find(g.dataset.bag); drawer(false); if (t) { pick(t, true); setSide('sell'); } return; }
    const r = e.target.closest('[data-id]');
    if (r && r.dataset.id) { pick(find(r.dataset.id), true); return; }
    const tb = e.target.closest('[data-tab]');
    if (tb) {
      document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === tb));
      document.querySelectorAll('[data-col]').forEach(x => x.classList.toggle('on', x.dataset.col === tb.dataset.tab));
      return;
    }
    const cp = e.target.closest('[data-copy]');
    if (cp) { navigator.clipboard?.writeText(cp.dataset.copy).then(() => { const o2 = cp.textContent; cp.textContent = 'Copied'; setTimeout(() => cp.textContent = o2, 1200); }).catch(() => {}); return; }
    if (e.target.closest('[data-chart]')) { openView(sel); return; }
    if (e.target.closest('[data-unview]')) { closeView(); return; }
    if (e.target.closest('[data-trade]')) { sheet(true); return; }
    if (e.target.closest('[data-close]')) { sheet(false); return; }
    if (e.target.closest('[data-unbag]')) { drawer(false); return; }
    if (e.target.closest('[data-disconnect]')) { disconnect(); return; }
    const pb = e.target.closest('#pre [data-v]'); if (pb) { $('amt').value = pb.dataset.v; calc(); return; }
    const pp = e.target.closest('#pre [data-pct]');
    if (pp && sel && bal.tok[sel.id]) { const h = bal.tok[sel.id], v = Number(pp.dataset.pct); $('amt').value = v === 100 ? String(h.ui) : String(+(h.ui * v / 100).toPrecision(6)); calc(); return; }
    const sl = e.target.closest('[data-slip]'); if (sl) { set.slip = Number(sl.dataset.slip); saveSet(); calc(); return; }
    const pr = e.target.closest('[data-prio]'); if (pr) { set.prio = pr.dataset.prio; saveSet(); return; }
  });
  document.addEventListener('keydown', e => {
    const r = e.target.closest?.('[data-id][role=button]');
    if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(find(r.dataset.id), true); }
  });
  $('amt').addEventListener('input', calc);
  $('sideBuy').addEventListener('click', () => setSide('buy'));
  $('sideSell').addEventListener('click', () => setSide('sell'));
  $('buy').addEventListener('click', () => { if (!wallet.pk) return connect(false); trade(sel, side, amount()); });
  $('wallet')?.addEventListener('click', () => wallet.pk ? drawer(!$('bags').classList.contains('on')) : connect(false));
  const qba = $('qbAmt');
  qba?.addEventListener('change', () => { const v = parseFloat(String(qba.value).replace(',', '.')); if (v > 0) { set.qb = +v.toFixed(4); saveSet(); render(); } else qba.value = set.qb; });
  const q = $('q');
  if (q) {
    q.form.addEventListener('submit', async e => {
      e.preventDefault(); const v = q.value; if (!v.trim()) return;
      q.disabled = true; const r = await search(v); q.disabled = false;
      if (r[0]) { pick(r[0], true); q.value = ''; q.placeholder = 'Loaded ' + r[0].s; }
      else { q.value = ''; q.placeholder = 'No coin found for that'; }
    });
  }
  addEventListener('keydown', e => {
    if (e.key === '/' && q && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
    if (e.key === 'Escape') { sheet(false); closeView(); drawer(false); how(false); }
  });
  const how = on => { const h = $('how'); if (!h) return; h.classList.toggle('on', on); if (on) h.querySelector('[data-unhow]')?.focus(); };
  document.querySelectorAll('[data-how]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); how(true); }));
  $('how')?.addEventListener('click', e => { if (e.target.closest('[data-unhow]') || e.target.id === 'how') how(false); });
  if (location.hash === '#how') how(true);

  const pd = $('perday');
  if (pd) {
    const run = () => { const v = Math.max(0, parseFloat(String(pd.value).replace(',', '.')) || 0), k = v * OTHER;
      $('keepDay').textContent = fmt.sol(k, 2); const mo = $('keepMo'); if (mo) mo.textContent = (k * 30).toFixed(1) + ' SOL a month · $' + Math.round(k * 30 * solUsd).toLocaleString('en-US'); };
    pd.addEventListener('input', run); run(); setTimeout(run, 2500);
  }
  if ($('clock')) { const c = () => { $('clock').textContent = new Date().toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' }); }; c(); setInterval(c, 15000); }
  if (CFG.ca) document.querySelectorAll('[data-ca]').forEach(el => { el.hidden = false; const c = el.querySelector('[data-copy]'); if (c) { c.dataset.copy = CFG.ca; c.textContent = fmt.short(CFG.ca); } });
  if (CFG.x) document.querySelectorAll('[data-x]').forEach(el => { el.hidden = false; el.href = 'https://x.com/' + CFG.x.replace(/^@/, ''); });

  const go = () => tick(s => {
    lists = s.lists; meta = { live: s.live, now: s.live ? Date.now() : s.at };
    if (sel) sel = find(sel.id) || sel;
    render();
    if (!sel && lists.trending[0]) pick(lists.trending[0], false);
    else if (sel) { $('oCoin').innerHTML = o.coin(sel, meta); document.querySelectorAll(`[data-id="${CSS.escape(sel.id)}"]`).forEach(e => e.classList.add('sel')); }
  });
  renderSet(); renderSaved(); renderSide(); go(); getSol();
  setInterval(() => { if (!document.hidden) go(); }, 12000);
  setInterval(getSol, 60000);
  setInterval(() => { if (!document.hidden && wallet.pk) loadBal(); }, 30000);
  setTimeout(() => connect(true), 400);
  return { pick, trade };
}
let state = null;
async function tick(cb) {
  try { state = { lists: await load(), live: true, at: Date.now() }; }
  catch (e) { if (!state) state = { lists: snapshot(), live: false, at: SNAP_AT }; }
  cb(state);
}

window.UT = { mount, fmt, dir, esc, ava, ico, OTHER, CFG, sol: () => solUsd, prio: PRIO };
})();
