// Kalshi 15-minute crypto: the likely line reading for every trade in backtest.json, so the Backtest page can run Claude's pick,
// likely line clear on the history. Public market data only, no keys.
// Usage: node lkfill.mjs COIN   (reads backtest.json at the repo root; prints one LK line per trade)
// LK: [trade check minute, coin index, likely line x10000]
//   likely line = where the coin is headed by the close, as a margin past the target on the trade's side (0.006 is 0.6% clear).
//   Worked out exactly as the tracker does for a past trade (kalshi-cloud.js volPast, src 'history'): the last 20 one-minute
//   Coinbase closes up to the trade check, the price is the last of them, the slope of the last 4 points (per second) times
//   130 x (1 - e^(-600/130)) is added to the price, and the result is read against the target on the trade's side.
import { readFileSync } from 'node:fs';
const B = 'https://api.elections.kalshi.com/trade-api/v2', CB = 'https://api.exchange.coinbase.com', COIN = process.argv[2], S = `KX${COIN}15M`, PID = `${COIN}-USD`, sleep = ms => new Promise(r => setTimeout(r, ms));
const BT = JSON.parse(readFileSync(new URL('../backtest.json', import.meta.url), 'utf8')), ci = BT.coins.indexOf(COIN), rows = BT.rows.filter(r => r[1] === ci);
if (ci < 0 || !rows.length) { console.log('no rows for', COIN); process.exit(0); }
const START = rows[0][0] * 60 - 7200, END = rows.at(-1)[0] * 60 + 1200;
async function j(u, base = B) { for (let i = 0; i < 6; i++) { try { const r = await fetch(base + u, { headers: { accept: 'application/json', 'user-agent': 'kalshi-radar-research' } }); if (r.status === 429 || r.status >= 500) { await sleep(800 * (i + 1)); continue; } if (!r.ok) return { _err: r.status }; return await r.json(); } catch { await sleep(800 * (i + 1)); } } return { _err: 'gave up' }; }
const ts = m => Math.floor(new Date(m.close_time).getTime() / 1000);
// Coinbase 1-minute closes for the whole stretch, 300 a request
const C = new Map(); { let bad = 0; for (let e = END; e > START; e -= 300 * 60) { const s = e - 299 * 60, r = await j(`/products/${PID}/candles?granularity=60&start=${new Date(s * 1000).toISOString()}&end=${new Date(e * 1000).toISOString()}`, CB);
    if (Array.isArray(r)) for (const k of r) { if (+k[4] > 0) C.set(+k[0], +k[4]); } else bad++; await sleep(130); } console.log(S, 'coinbase minutes', C.size, 'failed requests', bad); }
// every settled market in the stretch: the target and how it ended, by close time
const M = new Map(); for (const path of ['/markets?status=settled&', '/historical/markets?']) { let cur = ''; for (let k = 0; k < 400; k++) { const r = await j(`${path}series_ticker=${S}&min_close_ts=${START}&max_close_ts=${END}&limit=1000${cur ? '&cursor=' + cur : ''}`);
    for (const m of r.markets || []) if ((m.result === 'yes' || m.result === 'no') && !M.has(ts(m))) M.set(ts(m), m); cur = r.cursor; if (!cur || !(r.markets || []).length) break; await sleep(150); } }
console.log(S, M.size, 'markets', rows.length, 'trades');
let n = 0, noM = 0, noCb = 0;
for (const r of rows) { const mark = r[0] * 60, m = M.get(mark + 600), k = m && (m.floor_strike ?? m.cap_strike ?? null); if (!(k > 0)) { noM++; continue; }
  const yes = (m.result === 'yes') === !!r[3];   // the trade was on the leader: it won when the leader's side is how the market ended
  const cl = []; for (let t = mark - 61 * 60; t <= mark - 60; t += 60) { const v = C.get(t); if (v != null) cl.push([t + 60, v]); } if (cl.length < 40 || mark - cl.at(-1)[0] > 180) { noCb++; continue; }
  const T = cl.slice(-20).map(q => [q[0], q[1]]); if (T.length < 12) { noCb++; continue; } const px = T.at(-1)[1], S4 = T.slice(-4);
  const fx = S4.reduce((a, q) => a + q[0], 0) / S4.length, fy = S4.reduce((a, q) => a + q[1], 0) / S4.length; let sxy = 0, sxx = 0; for (const q of S4) { sxy += (q[0] - fx) * (q[1] - fy); sxx += (q[0] - fx) ** 2; }
  if (!(sxx > 0)) { noCb++; continue; } const L = px + sxy / sxx * 130 * (1 - Math.exp(-600 / 130)), lk = (yes ? L - k : k - L) / k;
  n++; console.log('LK ' + JSON.stringify([r[0], ci, Math.round(lk * 10000)])); }
console.log(`RESULT ${S} trades=${rows.length} filled=${n} noMarket=${noM} noCoinbase=${noCb}`);
