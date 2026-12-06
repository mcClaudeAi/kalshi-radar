// Kalshi 15-minute crypto: every settled market of one coin over a date range, minute by minute, for testing rules that sell an
// open trade early (a stop). Public market data only, no keys, nothing about any account.
// Usage: node winpath.mjs COIN FROM TO   (FROM and TO as YYYY-MM-DD, UTC)
// WP: [close ts, strike, 1 if YES won, yes bids, yes asks, coinbase]
//   yes bids / asks = the best YES bid and ask at the end of each minute 1..15 of the window, in tenths of a cent (null: no candle)
//   coinbase        = the coin's Coinbase close for each of those minutes (null: no trade that minute)
const B = 'https://api.elections.kalshi.com/trade-api/v2', CB = 'https://api.exchange.coinbase.com', [COIN, FROM, TO] = process.argv.slice(2), S = `KX${COIN}15M`, PID = `${COIN}-USD`, sleep = ms => new Promise(r => setTimeout(r, ms));
const START = Math.floor(Date.parse(FROM + 'T00:00:00Z') / 1000), END = Math.floor(Date.parse(TO + 'T23:59:59Z') / 1000);
async function j(u, base = B) { for (let i = 0; i < 6; i++) { try { const r = await fetch(base + u, { headers: { accept: 'application/json', 'user-agent': 'kalshi-radar-research' } }); if (r.status === 429 || r.status >= 500) { await sleep(800 * (i + 1)); continue; } if (!r.ok) return { _err: r.status }; return await r.json(); } catch { await sleep(800 * (i + 1)); } } return { _err: 'net' }; }
const px = (o, k) => { if (!o) return null; const d = o[k + '_dollars']; if (d != null) return +d; const v = o[k]; return v == null ? null : (String(v).includes('.') || +v <= 1) ? +v : +v / 100; };
const ts = m => Math.floor(new Date(m.close_time).getTime() / 1000);
const C = new Map(); { let bad = 0; for (let e = END; e > START - 1200; e -= 300 * 60) { const s = e - 299 * 60, r = await j(`/products/${PID}/candles?granularity=60&start=${new Date(s * 1000).toISOString()}&end=${new Date(e * 1000).toISOString()}`, CB);
    if (Array.isArray(r)) for (const k of r) { if (+k[4] > 0) C.set(+k[0], +k[4]); } else bad++; await sleep(130); } console.log(S, 'coinbase minutes', C.size, 'failed', bad); }
const M = new Map(); for (const path of ['/markets?status=settled&', '/historical/markets?']) { let cur = ''; for (let k = 0; k < 400; k++) { const r = await j(`${path}series_ticker=${S}&min_close_ts=${START}&max_close_ts=${END}&limit=1000${cur ? '&cursor=' + cur : ''}`);
    for (const m of r.markets || []) if ((m.result === 'yes' || m.result === 'no') && !M.has(ts(m))) M.set(ts(m), m); cur = r.cursor; if (!cur || !(r.markets || []).length) break; await sleep(150); } }
// the market lists do not all honour min/max_close_ts, so the range is applied here as well (the first run walked back to August)
const L = [...M.values()].filter(m => ts(m) >= START && ts(m) <= END); console.log(S, L.length, 'markets');
let i = 0, n = 0, noK = 0;
await Promise.all(Array.from({ length: 6 }, async () => { while (i < L.length) { const m = L[i++], close = ts(m), open = close - 900, k = m.floor_strike ?? m.cap_strike ?? null; if (!(k > 0)) continue;
  let c = await j(`/series/${S}/markets/${m.ticker}/candlesticks?start_ts=${open}&end_ts=${close}&period_interval=1`); if (c._err || !(c.candlesticks || []).length) c = await j(`/historical/markets/${m.ticker}/candlesticks?start_ts=${open}&end_ts=${close}&period_interval=1`);
  const K = new Map(); for (const x of c.candlesticks || []) K.set(x.end_period_ts, x); if (!K.size) { noK++; continue; }
  const yb = [], ya = [], cb = []; for (let q = 1; q <= 15; q++) { const t = open + q * 60, x = K.get(t), b = x ? px(x.yes_bid, 'close') : null, a = x ? px(x.yes_ask, 'close') : null, v = C.get(t - 60);
    yb.push(b == null ? null : Math.round(b * 1000)); ya.push(a == null ? null : Math.round(a * 1000)); cb.push(v == null ? null : +v.toPrecision(7)); }
  n++; console.log('WP ' + JSON.stringify([close, k, m.result === 'yes' ? 1 : 0, yb, ya, cb])); } }));
console.log(`RESULT ${S} markets=${L.length} filled=${n} noCandles=${noK}`);
