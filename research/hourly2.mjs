// MC 2026-12-13 hourly crypto strikes with the tracker's chart readings. hourly.mjs (Nov 12) showed the plain leader rule on the
// hourly markets about breaks even on strikes that trade and loses badly on quiet ones (stale quotes). The 15-minute edge comes
// from the cushion and likely line checks, so this adds them: for each strike in play LEFT minutes before the close, Coinbase
// minute closes up to the minute before are run through volCalc, copied from the worker so the numbers match the live check.
// Public market data only, no keys.
// Usage: node hourly2.mjs SERIES DAYS [LEFT]   prints one ROW per strike priced 85 to 99c on either side
const B = 'https://api.elections.kalshi.com/trade-api/v2', [S, DAYS = '60', LEFT = '10'] = process.argv.slice(2);
const END = Math.floor(Date.now() / 1000), START = END - +DAYS * 86400, sleep = ms => new Promise(r => setTimeout(r, ms));
async function j(u) { for (let i = 0; i < 6; i++) { try { const r = await fetch(B + u); if (r.status === 429 || r.status >= 500) { await sleep(800 * (i + 1)); continue; } if (!r.ok) return { _err: r.status }; return await r.json(); } catch { await sleep(800 * (i + 1)); } } return { _err: 'gave up' }; }
const px = (o, k) => { if (!o) return null; const d = o[k + '_dollars']; if (d != null) return +d; return o[k] != null ? o[k] / 100 : null; };
const ts = m => Math.floor(new Date(m.close_time).getTime() / 1000);
const COIN = S.replace(/^KX/, '').replace(/D$/, ''), PID = COIN + '-USD', CB = new Map();
// Coinbase minute closes for the whole stretch, 300 at a time (Advanced Trade first, the exchange list if that refuses)
async function cb(s, e) { for (let i = 0; i < 5; i++) { try {
    let r = await fetch(`https://api.coinbase.com/api/v3/brokerage/market/products/${PID}/candles?start=${s}&end=${e}&granularity=ONE_MINUTE`, { headers: { accept: 'application/json', 'user-agent': 'kalshi-radar' } });
    if (r.ok) { for (const k of (await r.json()).candles || []) if (+k.close > 0) CB.set(+k.start, +k.close); return true; }
    r = await fetch(`https://api.exchange.coinbase.com/products/${PID}/candles?granularity=60&start=${new Date(s * 1000).toISOString()}&end=${new Date(e * 1000).toISOString()}`, { headers: { 'user-agent': 'kalshi-radar' } });
    if (r.ok) { for (const k of await r.json()) if (k[4] > 0) CB.set(+k[0], +k[4]); return true; }
    await sleep(1000 * (i + 1)); } catch { await sleep(1000 * (i + 1)); } } return false; }
{ let ok = 0, bad = 0; for (let t = START - 8 * 3600; t < END; t += 300 * 60) { (await cb(t, Math.min(END, t + 299 * 60))) ? ok++ : bad++; await sleep(120); } console.log(S, 'coinbase', PID, 'minutes', CB.size, 'pulls ok', ok, 'failed', bad); }
function volCalc(all, rows, px, strike, side, age, src) {
    const rets = []; for (let i = 1; i < rows.length; i++) rets.push(Math.log(rows[i][4] / rows[i - 1][4]));
    const m = rets.reduce((a, b) => a + b, 0) / rets.length, sigma = Math.sqrt(rets.reduce((a, b) => a + (b - m) ** 2, 0) / rets.length);
    const margin = (side === 'yes' ? px - strike : strike - px) / strike, z = sigma > 0 ? margin / (sigma * Math.sqrt(10)) : null;
    // MC 2026-11-10 v2 reading for Beats the market v2. Volatility is the larger of the last hour and the last 15 minutes, so a
    // swing that just started counts at once (the hour lagged this morning's drop). Drift is the last 5 minutes' move on our side;
    // when it runs against us, half of it comes off the margin. Drift toward us earns nothing: minute-scale momentum is weak, and
    // crediting it would only loosen the bar.
    const r15 = rets.slice(-15), m15 = r15.reduce((a, b) => a + b, 0) / r15.length, sigma15 = Math.sqrt(r15.reduce((a, b) => a + (b - m15) ** 2, 0) / r15.length);
    const p5 = rows[Math.max(0, rows.length - 6)][4], drift = src !== 'candle' && src !== 'history' ? 0 : (side === 'yes' ? 1 : -1) * Math.log(px / p5), sig2 = Math.max(sigma, sigma15);
    const z2 = sig2 > 0 ? (margin + 0.5 * Math.min(0, drift)) / (sig2 * Math.sqrt(10)) : null;
    // MC 2026-11-10 v2 of the volatility check measures the 10-minute move directly: every 10-minute change in the last ~5 hours
    // of 1-minute closes (overlapping windows). Scaling the 1-minute spread by sqrt(10) overstated it, because 1-minute prices
    // jitter back and forth and most of that cancels over 10 minutes; the model read 15 to 20 points under Kalshi on trades that
    // kept winning. Needs at least 2 hours of candles, else no reading.
    let z10 = null, sigma10 = null; const k10 = []; for (let i = 10; i < all.length; i++) if (all[i][0] - all[i - 10][0] === 600) k10.push(Math.log(all[i][4] / all[i - 10][4]));
    if (k10.length >= 110) { sigma10 = Math.sqrt(k10.reduce((a, b) => a + b * b, 0) / k10.length); z10 = sigma10 > 0 ? +(margin / sigma10).toFixed(2) : null; }
    // MC 2026-11-15 the two chart lines at this moment, for the AI checked playbook. Trend: least squares through the last 20
    // one-minute closes and the current price, read 10 minutes on. Likely: the slope of the last 3 minutes times 130 seconds (a
    // pace that halves every 90 seconds adds that much in all). Each is kept as its margin past the target on our side.
    // MC 2026-11-16 sw: how much of the lead is new. 0 means the coin led by as much 20 minutes ago; 1.5 or more means 20 minutes ago
    // it was on the other side of the target by at least half of what it leads by now (a late swing across).
    let tl = null, lk = null, sw = null; { const T = rows.slice(-20).map(k => [k[0] + 60, k[4]]), tN = T[T.length - 1][0] + (age > 0 ? Math.min(age, 90) : 0); if (src !== 'candle' && src !== 'history') T.push([tN, px]); else T[T.length - 1][1] = px;
      const fit = A => { const n = A.length, mx = A.reduce((a, q) => a + q[0], 0) / n, my = A.reduce((a, q) => a + q[1], 0) / n; let sxy = 0, sxx = 0; for (const q of A) { sxy += (q[0] - mx) * (q[1] - my); sxx += (q[0] - mx) ** 2; } return sxx > 0 ? { b: sxy / sxx, at: t => my + sxy / sxx * (t - mx) } : null; };
      const sg = v => +((side === 'yes' ? v - strike : strike - v) / strike).toFixed(6), end = T[T.length - 1][0] + 600;
      if (T.length >= 12 && src !== 'stale') { const L = fit(T), S3 = fit(T.slice(-4)); if (L) tl = sg(L.at(end)); if (S3) lk = sg(px + S3.b * 130 * (1 - Math.exp(-600 / 130))); const ld = sg(px); if (ld > 0) sw = +((ld - sg(T[0][1])) / ld).toFixed(3); } }
    // MC 2026-11-16 two chart-shape readings that held up in testing (Sep 8 to Nov 16, every market). dp: the furthest the coin was
    // on the wrong side of the target in the last 30 minutes, in usual 10-minute moves (0 if it never was); the worse it was, the
    // worse those trades did, step by step, in both halves and the last four weeks. r2: how close to a straight line the last 15
    // minutes were (1 = a ruler-straight run); the straightest fifth did worst in all three periods. Ten other shapes were tried
    // (crossings, hugging the target, spikes, jumps, noise, place in the range) and showed nothing steady.
    let dp = null, r2 = null; { const u = sigma * Math.sqrt(10), sgn = v => (side === 'yes' ? v - strike : strike - v) / strike;
      const Q = src === 'candle' || src === 'history' ? rows.slice(-31).map(k => k[4]) : rows.slice(-30).map(k => k[4]).concat([px]); if (src === 'candle' || src === 'history') Q[Q.length - 1] = px;
      if (u > 0 && Q.length >= 25 && src !== 'stale') { const P = Q.map(v => sgn(v) / u); dp = +Math.min(0, ...P).toFixed(3);
        const Y = P.slice(-15), n = Y.length, mx = (n - 1) / 2, my = Y.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0, syy = 0; Y.forEach((y, i) => { sxy += (i - mx) * (y - my); sxx += (i - mx) ** 2; syy += (y - my) ** 2; }); r2 = syy > 0 ? +(sxy * sxy / (sxx * syy)).toFixed(3) : 0; } }
    // MC 2026-11-22 for the flags kept with a buy: did the window before this one go our way too (the scanner's "Last window:
    // same way"). Same reading as the page: the close a minute before this window opened against the one 15 minutes earlier.
    let pv = null; { const o = Math.floor((rows[rows.length - 1][0] + 60) / 900) * 900, at = t => { for (let i = all.length - 1; i >= 0 && all[i][0] >= t; i--) if (all[i][0] === t) return all[i][4]; return null; }, a = at(o - 960), b = at(o - 60); if (a != null && b != null && a !== b) pv = (b > a) === (side === 'yes') ? 1 : 0; }
    return { pv, tl, lk, sw, dp, r2, px, sigma: +sigma.toExponential(3), margin: +margin.toFixed(6), z: z == null ? null : +z.toFixed(2), sigma15: +sigma15.toExponential(3), drift: +drift.toFixed(6), z2: z2 == null ? null : +z2.toFixed(2), sigma10: sigma10 == null ? null : +sigma10.toExponential(3), z10, age, src };
}

const all = []; const pull = async (path, max) => { let cur = ''; for (let k = 0; k < max; k++) { const r = await j(`${path}series_ticker=${S}&min_close_ts=${START}&max_close_ts=${END}&limit=1000${cur ? '&cursor=' + cur : ''}`); if (r._err) break; const page = r.markets || []; all.push(...page); cur = r.cursor; if (!cur || !page.length) break; if (max < 3000 && page.every(m => ts(m) < START - 7 * 86400)) break; } };
await pull('/markets?status=settled&', 3000);
// the archive list ignores the date filter and is very long, so it is only walked when the live list stops short of the window
const oldest = all.reduce((a, m) => Math.min(a, ts(m)), END); console.log(S, 'live list', all.length, 'oldest', new Date(oldest * 1000).toISOString());
if (oldest > START + 2 * 86400) await pull('/historical/markets?', 600);
const byT = {}; for (const m of all) byT[m.ticker] = byT[m.ticker] || m;
const ms = Object.values(byT).filter(m => (m.result === 'yes' || m.result === 'no') && ts(m) >= START && ts(m) <= END);
// one event = one closing hour. Only strikes near where the hour settled can have been priced 85 to 99c ten minutes out,
// so candles are read for the strikes within 1.5% of the settled value and the rest are skipped.
const ev = {}; for (const m of ms) (ev[m.event_ticker] ||= []).push(m);
const jobs = []; for (const [e, a] of Object.entries(ev)) { const fin = +a.find(m => m.expiration_value != null && isFinite(+m.expiration_value))?.expiration_value; if (!(fin > 0)) continue;
  for (const m of a) { if (m.strike_type === 'between' || m.strike_type === 'less') continue; const k = m.floor_strike ?? +(m.ticker.match(/-T([\d.]+)$/)?.[1]); if (!(k > 0) || Math.abs(k - fin) / fin > 0.015) continue; jobs.push({ m, fin, k }); } }
console.log(S, ms.length, 'markets', Object.keys(ev).length, 'events', jobs.length, 'strikes in play');
let i = 0, n = 0, nv = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < jobs.length) { const { m, fin, k: K } = jobs[i++], c = ts(m) - +LEFT * 60;
  let r = await j(`/series/${S}/markets/${m.ticker}/candlesticks?start_ts=${c - 180}&end_ts=${c + 60}&period_interval=1`); if (r._err) r = await j(`/historical/markets/${m.ticker}/candlesticks?start_ts=${c - 180}&end_ts=${c + 60}&period_interval=1`);
  const kc = (r.candlesticks || []).filter(x => x.end_period_ts <= c).pop(); if (!kc) continue;
  const ya = px(kc.yes_ask, 'close'), yb = px(kc.yes_bid, 'close'); if (ya == null || yb == null) continue;
  const side = ya >= 0.85 && ya <= 0.99 ? 'yes' : 1 - yb >= 0.85 && 1 - yb <= 0.99 ? 'no' : null; if (!side) continue;
  // the same minutes the live check would have had: closes up to the minute before, the last 300
  const end = Math.floor(c / 60) * 60 - 60, all = []; for (let t = end - 299 * 60; t <= end; t += 60) { const v = CB.get(t); if (v != null) all.push([t, v, v, v, v, 0]); }
  const rows = all.slice(-61); let v = null; if (rows.length >= 20 && end - rows[rows.length - 1][0] <= 180) { v = volCalc(all, rows, rows[rows.length - 1][4], K, side, 0, 'history'); nv++; }
  n++; console.log('ROW ' + JSON.stringify({ tk: m.ticker, ev: m.event_ticker, close: ts(m), side, ya, yb, res: m.result, k: K, fin, vol: kc.volume ?? kc.volume_fp ?? null, z: v?.z ?? null, lk: v?.lk ?? null, sw: v?.sw ?? null, dp: v?.dp ?? null, r2: v?.r2 ?? null, z10: v?.z10 ?? null, cpx: v?.px ?? null })); } }));
console.log(`RESULT ${S} markets=${ms.length} rows=${n} withReadings=${nv}`);
