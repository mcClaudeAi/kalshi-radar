// MC 2026-12-18 Learned v2. Mitchell: "we need to perfect learned to actually learn and build itself into a winning model ...
// constantly learning and constantly tracking the winning results". Learned v1 (learn.js) had stopped helping: from Nov 10 the
// trades it took won 91.6% and lost $0.46 a trade, the ones it passed won 93.1% (six inputs, a seed that outweighed the live
// weeks two to one, and a lean of 1 to 1.5 points over Kalshi's price that made "beats the price" pick its own mistakes).
//
// v2 is a gradient-boosted tree model (scikit-learn HistGradientBoosting, 300 trees of up to 15 leaves) trained every morning by
// the Learned v2 workflow (research/learn2) on the last 120 days of markets, every minute from 13 to 3 minutes left where the
// leader costs 80c or more, recent days counting more (half weight every 30 days). The trees come in learn2-model.js; this file
// is the one place the inputs are worked out, so the training data (research/learn2/build.mjs imports it) and the tracker read
// the same numbers. Walk-forward test Sep 18 to Dec 17 (refit weekly, each week scored by a model that had never seen it), $60 a
// trade at Kalshi's quoted ask plus 1c: the rule below took 2,512 markets, won 97.45%, +$1,237 (+$509 at 1.5c); Claude's pick
// at the trade check on the same weeks 912, 95.83%, +$757; the two together 3,223, 96.93%, +$1,745, every month positive. Tried
// and set aside: an isotonic calibration on the last two weeks (calibrated better, picked worse), fewer inputs (core, mini:
// weaker and less steady), coin as an input and the other coins' cushions (no better, and the second needs nine Coinbase reads
// a minute). The model alone at a 99% bar won 98.9% but at 97c to 99c, where half a cent of slippage turned it to a loss.
// MC 2026-12-18 tried RSI 14 and the 30-minute run as two more inputs (on the hourly test a run-up toward the side held its cushion
// 4 points less often at RSI 80+). On the same walk-forward weeks they made it worse: alone +$863 against +$1,385 at 1c, with
// Claude's pick +$1,278 against +$1,780, October nearly flat. The price moves and the dip already carry most of it. Left out.
export const L2F = ['mlog', 'ask', 'left', 'z', 'z2', 'z10', 'lk_u', 'tl_u', 'swc', 'dp', 'r2', 'drift', 'hv', 'h10', 'pv', 'same', 'nOth', 'strong', 'dpa', 'dp3', 'spr', 'hr'];
// the buy rule: leader 85c to under 96.5c, the model's chance at least 98% and at least 2 points over the price
export const L2R = { lo: 0.85, hi: 0.965, p: 0.98, e: 0.02, l0: 3, l1: 13, usd: 60 };
const num = v => v == null || !isFinite(v) ? NaN : +v;
// r: { ask, left, v (volCalc reading for the leader's side), same, nOth, strong, prev, prev3 (leader's ask 1 and 3 minutes
// earlier, same side, else null), spr (YES ask minus YES bid, dollars), hr (ET hour of the close) }
export function l2feats(r) {
  const v = r.v || {}, a = r.ask, u = v.sigma > 0 ? v.sigma * Math.sqrt(10) : NaN, cl = (x, lo, hi) => isNaN(x) ? NaN : Math.min(hi, Math.max(lo, x));
  const p = Math.min(0.995, Math.max(0.5, a));
  return [Math.log(p / (1 - p)), a, r.left, num(v.z), num(v.z2), num(v.z10), num(v.lk) / u, num(v.tl) / u, cl(num(v.sw), -3, 3), num(v.dp), num(v.r2), num(v.drift),
    v.sigma > 0 && v.sigma15 > 0 ? Math.log(v.sigma15 / v.sigma) : NaN, v.sigma10 > 0 && v.sigma > 0 ? Math.log(v.sigma10 / (v.sigma * Math.sqrt(10))) : NaN, num(v.pv),
    r.same, r.nOth, r.strong, r.prev == null ? NaN : a - r.prev, r.prev3 == null ? NaN : a - r.prev3, num(r.spr), r.hr].map(x => typeof x === 'number' ? x : NaN);
}
// the trees: M = { base, trees: [[[feature, threshold, missingLeft, left, right, leaf, value], ...], ...] }, node 0 the root.
// Same walk as scikit-learn's: x <= threshold goes left, a missing input goes where training sent missing values.
export function l2pred(M, x) {
  if (!M?.trees?.length) return null; let s = M.base;
  for (const T of M.trees) { let i = 0; for (let g = 0; g < 64; g++) { const n = T[i]; if (n[5]) { s += n[6]; break; } const v = x[n[0]]; i = isNaN(v) ? (n[2] ? n[3] : n[4]) : v <= n[1] ? n[3] : n[4]; } }
  return 1 / (1 + Math.exp(-s));
}
export const l2take = (p, ask, left) => p != null && left >= L2R.l0 && left <= L2R.l1 && ask >= L2R.lo && ask < L2R.hi - 1e-9 && p >= L2R.p && p - ask >= L2R.e;
