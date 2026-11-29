// Kalshi 15-minute crypto: Claude's pick's readings at the trade check of every settled market, with how jumpy the coin had
// been just before it, to test "sit out after a sudden big move". Public market data only, no keys. Usage: node spike.mjs COIN DAYS
// SP: [close minute, 1 if YES won, 0 if no usable quote else [1 if the leader is YES, ask in tenths of a cent, cushion x100,
//      worst dip x100, straightness x100], 0 if too little price history else [biggest 1-minute move in the last 3, 5, 10 and
//      15 minutes (each in usual moves x100), net move over the last 5 minutes in usual moves x100, biggest 1-minute move in
//      the last 5 and 15 minutes in millionths, the last hour's usual move against the six hours before it x100], ticker]
const B = 'https://api.elections.kalshi.com/trade-api/v2', CB = 'https://api.exchange.coinbase.com', [COIN, DAYS = '100'] = process.argv.slice(2), S = `KX${COIN}15M`, PID = `${COIN}-USD`;
const END = Math.floor(Date.now() / 1000), START = END - +DAYS * 86400, sleep = ms => new Promise(r => setTimeout(r, ms));
async function j(u, base = B) { for (let i = 0; i < 6; i++) { try { const r = await fetch(base + u, { headers: { accept: 'application/json', 'user-agent': 'kalshi-radar-research' } }); if (r.status === 429 || r.status >= 500) { await sleep(800 * (i + 1)); continue; } if (!r.ok) return { _err: r.status }; return await r.json(); } catch { await sleep(800 * (i + 1)); } } return { _err: 'gave up' }; }
// older markets come back from the historical endpoint priced in dollars under the plain key (0.93), newer ones in cents (93)
const px = (o, k) => { if (!o) return null; const d = o[k + '_dollars']; if (d != null) return +d; const v = o[k]; return v == null ? null : (String(v).includes('.') || +v <= 1) ? +v : +v / 100; };
const ts = m => Math.floor(new Date(m.close_time).getTime() / 1000);
// Coinbase 1-minute closes for the whole stretch, 300 a request
const C = new Map(); { let bad = 0; for (let e = END; e > START - 8 * 3600; e -= 300 * 60) { const s = e - 299 * 60, r = await j(`/products/${PID}/candles?granularity=60&start=${new Date(s * 1000).toISOString()}&end=${new Date(e * 1000).toISOString()}`, CB);
    if (Array.isArray(r)) for (const k of r) { if (+k[4] > 0) C.set(+k[0], +k[4]); } else bad++; await sleep(130); } console.log(S, 'coinbase minutes', C.size, 'failed requests', bad); }
const all = []; for (const path of ['/markets?status=settled&', '/historical/markets?']) { let cur = ''; for (let k = 0; k < 400; k++) { const r = await j(`${path}series_ticker=${S}&min_close_ts=${START}&max_close_ts=${END}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (r._err) break; all.push(...(r.markets || [])); cur = r.cursor; if (!cur || !(r.markets || []).length) break; } }
const byT = {}; for (const m of all) byT[m.ticker] = byT[m.ticker] || m;
const ms = Object.values(byT).filter(m => (m.result === 'yes' || m.result === 'no') && ts(m) >= START && ts(m) <= END).sort((a, b) => ts(b) - ts(a));
console.log(S, ms.length, 'markets');
const [QA, QB] = (process.argv[5] || '1-5').split('-').map(Number);
let i = 0, n = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < ms.length) { const m = ms[i++], c = ts(m), open = c - 900, t = open + 300, k = m.floor_strike ?? m.cap_strike ?? null; if (!(k > 0)) continue;
  let r = await j(`/series/${S}/markets/${m.ticker}/candlesticks?start_ts=${open - 60}&end_ts=${t}&period_interval=1`); if (r._err) r = await j(`/historical/markets/${m.ticker}/candlesticks?start_ts=${open - 60}&end_ts=${t}&period_interval=1`);
  const K = r.candlesticks || [], kc = K.filter(x => x.end_period_ts <= t && x.end_period_ts > t - 120).pop(), ya = kc && px(kc.yes_ask, 'close'), yb = kc && px(kc.yes_bid, 'close');
  const rows = []; for (let u = t - 61 * 60; u <= t - 60; u += 60) { const v = C.get(u); if (v != null) rows.push(v); }
  let q = 0, sp = 0;
  if (rows.length >= 40) { const rets = []; for (let a = 1; a < rows.length; a++) rets.push(Math.log(rows[a] / rows[a - 1])); const mu = rets.reduce((a, b) => a + b, 0) / rets.length, sg = Math.sqrt(rets.reduce((a, b) => a + (b - mu) ** 2, 0) / rets.length), u10 = sg * Math.sqrt(10);
    if (sg > 0) { const mx = w => Math.max(...rets.slice(-w).map(Math.abs)), old = []; for (let u = t - 421 * 60; u <= t - 61 * 60; u += 60) { const v = C.get(u); if (v != null) old.push(v); }
      let s6 = 0; if (old.length >= 200) { const o = []; for (let a = 1; a < old.length; a++) o.push(Math.log(old[a] / old[a - 1])); const om = o.reduce((a, b) => a + b, 0) / o.length; s6 = Math.sqrt(o.reduce((a, b) => a + (b - om) ** 2, 0) / o.length); }
      sp = [3, 5, 10, 15].map(w => Math.round(mx(w) / sg * 100)).concat([Math.round(rets.slice(-5).reduce((a, b) => a + b, 0) / sg * 100), Math.round(mx(5) * 1e6), Math.round(mx(15) * 1e6), s6 > 0 ? Math.round(sg / s6 * 100) : 0]);
      if (ya != null && yb != null) { const na = +(1 - yb).toFixed(4), yes = ya >= na, ask = yes ? ya : na; if (ask >= 0.8 && ask < 1) {
        const P = rows.slice(-31).map(v => (yes ? v - k : k - v) / k / u10), z = P.at(-1), dp = Math.min(0, ...P), Y = P.slice(-15), nn = Y.length, mxx = (nn - 1) / 2, my = Y.reduce((a, b) => a + b, 0) / nn; let sxy = 0, sxx = 0, syy = 0; Y.forEach((y, a) => { sxy += (a - mxx) * (y - my); sxx += (a - mxx) ** 2; syy += (y - my) ** 2; });
        q = [yes ? 1 : 0, Math.round(ask * 1000), Math.round(z * 100), Math.round(dp * 100), Math.round((syy > 0 ? sxy * sxy / (sxx * syy) : 0) * 100)]; } } } }
  if (!q && !(sp && COIN === 'BTC')) continue; n++; console.log('SP ' + JSON.stringify([Math.round(c / 60), m.result === 'yes' ? 1 : 0, q, sp, m.ticker])); } }));
console.log(`RESULT spike ${S} markets=${ms.length} rows=${n}`);
