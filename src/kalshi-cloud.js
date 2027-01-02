import { feats, fit, predict, logit, LEARN_F, LEARN_NAME } from './learn.js';
import { adoptOrder, isDup, createBooks, OWN_NEW, lockTiers, lockLevel, lockView, LOCK_KEYS, dayRunOf, buyRoom, roomWhy, handRoom, offSlots, offAt, offPass, offWhy, strongUp, strongLate, ebUp, hiTop, hiOver, dayOff, holOff, holName, HOLS, HOLN, slotOf, slotName, addOf, apartKey, ordersOf } from './books.js';
import { createVault } from './vault.js';
import { SEED } from './learn-seed.js';
import { XSEED } from './labs-seed.js';
import { BSEED } from './btc-seed.js';
import { RCSEED } from './rc-seed.js';
import { L2R, l2feats, l2pred, l2take } from './learn2.js';
import { L2M } from './learn2-model.js';
// MC 2026-11-07 Kalshi tracker moved off the PC (asked to run it somewhere other than his computer; Cloudflare picked over a $5 VPS).
// This is kalshi-paper.mjs + kalshi-live-lib.mjs + notify.js's kalshiView, rebuilt to run inside the dashboard's Durable Object:
//   - the worker's cron calls tick() every minute: read the 9 coins' open markets (scanner + live board), add a price point to every
//     open rule trade, settle anything closed over a minute ago, and recompute the Kalshi tab when a trade settled;
//   - a Durable Object alarm fires on the exact 10-minutes-left mark (:05, :20, :35, :50) and runs the entry: read each coin's
//     order book, record the leader, and (if live is on) place the live order. A cron alone can run late by some seconds, the alarm
//     doesn't, and the tick re-runs a missed mark up to a minute late as a backup (the PC version accepted 9.4-10.4 minutes left).
//   - trades and live orders are rows in this object's SQLite storage (kt, ko); settings are keys (kcfg paper settings, kctl the
//     live switch). Price paths are one point a minute (the PC took one every 5s) and are written with the trade when it settles.
//   - the dashboard's kalshiSet / kalshiLive commands are applied here straight away instead of waiting for the bot on the PC.
//   - live orders are signed here with the key stored as Cloudflare secrets (KALSHI_KEY_ID, KALSHI_PRIVATE_KEY); the key file never
//     leaves the PC otherwise. Same order rules as the PC version (IOC at the ask + 1c, cr-<ticker> ids, $25 / $300 / 9 / 150 limits).
// Only markets at 85c+ at the mark are kept (the lowest the minimum price setting allows), not every market like the PC log did.
// The 30-day bench counts only trades recorded here and imported from the PC log (the PC also read the July-November replay file,
// which is too big to bring along); the Nov 7 check found the bench cost money over Aug-Nov anyway, so cold days 0 is the advice.
// MC 2026-11-07 Labs (asked to run every new idea as its own section on the dashboard, live, without touching the paper book or
// live trading). Each lab is a separate paper account replayed from the same recorded trades: skip 95c+, only windows with 6+
// coins, margin-vs-volatility, size that follows the bank, and all filters together. The volatility lab needs the coin's price and
// how much it has been moving at the moment of entry, so entry() reads the last hour of 1-minute candles from Coinbase for each
// rule trade and keeps z = margin past the target / one expected 10-minute move. Imported PC trades have no z, so that lab starts
// with the first cloud trade; every lab reports its own start and is scored against the rule over the same trades.
const BASE = 'https://api.elections.kalshi.com/trade-api/v2', API = '/trade-api/v2';
const CBPID = { BTC: 'BTC-USD', ETH: 'ETH-USD', SOL: 'SOL-USD', XRP: 'XRP-USD', DOGE: 'DOGE-USD', HYPE: 'HYPE-USD', BNB: 'BNB-USD', ZEC: 'ZEC-USD', NEAR: 'NEAR-USD' };
const HOSTS = ['https://api.elections.kalshi.com', 'https://external-api.kalshi.com'];
const SERIES = ['KXBTC15M', 'KXETH15M', 'KXSOL15M', 'KXXRP15M', 'KXDOGE15M', 'KXHYPE15M', 'KXBNB15M', 'KXZEC15M', 'KXNEAR15M'];
const MIN_LEFT = 10, BOOK_N = 100, KEEP_ASK = 0.85, Q = 15 * 60000;
// MC 2026-12-21 Mitchell: when a trade we hold shows 100% on Kalshi with minutes still to go, sell for a couple of cents of
// profit to guard against a reversal. Four months of markets (Aug 21 to Dec 19) say selling every one of them costs more than
// it saves: at 6 minutes left a side at 99c or more still lost 33 times in 5,597 (1 in 170), but the bid there averages 98.9c,
// so selling gives up about $0.76 on a $60 trade to save about $0.35. One case went the other way: the price at 99c or more
// while the coin itself sat under one usual move from its target. That lost 3 of 64 at 6 minutes left and 10 of 268 at 5, and
// selling beat holding by $2.09 and $1.52 a trade. By 4 minutes left it was gone. Also tried: NO side only (-$0.23), 8 AM to
// noon (-$0.12), a cushion under 1.5 (-$0.05), NO with a cushion under 1.5 (+$0.48 on 232 markets, too thin).
// exitZ (0 off, to 2) is that cushion: at the minute-10 look (about 5 minutes left) a market we hold whose price is 98.5c or
// more in the middle of the book, with a cushion now under exitZ, is sold. Off on every account until it is set. The sale
// keeps within 1c of the best bid, not the 3c the trend cash-out allows, since the whole gain is a cent or two. It does not
// catch a whole-market reversal: on Nov 17 two coins at 100% with cushions of 3 lost. 13 flips is a small record.
const EXIT_MID = 0.985;
// MC 2026-11-16 Early pack buys leaders from 60c, so the trade check now keeps every coin led at 60c or more (KEEP_LO). The work
// that runs on the kept coins afterwards (price paths, minute-10 checks, chart fill-ins, the learning model) stays at 85c (KEEP_ASK)
// so it costs no more than before; the 60c to 85c rows only need their result.
const KEEP_LO = 0.6, EP_LO = 0.6, EP_HI = 0.9;
// MC 2026-11-16 Early pack counts only from 1.2.59's release. Before it the trade check kept only coins at 85c or more, so the older
// rows held just the 85c to 90c slice and undercounted the pack; its Labs line showed -$395 for 7 days on a rule it wasn't running.
const EP_FROM = Date.parse('2026-11-16T17:50:00Z');
const LS_LO = 0.905, LS_HI = 0.945, LS_KEEP_LO = 0.88, LS_KEEP_HI = 0.97;   // Last 30 seconds: the band it buys in, and the wider band of readings kept for study
const XC_Z = 1.5;
// MC 2026-11-19 a later buy may be asked to clear each of Claude's pick's lines with room to spare (lateM, in usual moves and
// straightness points): cushion 1 + m, worst dip above -2 + m, straightness under 0.7 - m. Asked for after the live later buys
// that the minute history would not have taken turned out to sit right on a line (95.0c, cushion 0.91 to 0.99). 90 days, crowd
// rule on: as before 7,420 later buys +$0.81 each; m = 0.1 kept 3,991 at +$0.86; m = 0.2 kept 1,992 at +$1.02, and held up best in
// the latest 30 days (+$0.89 against +$0.37). Also tried and dropped: passing two minutes running, same side leading at the
// check, 7 minutes left or later, under 90c at the check; none beat it.
// MC 2026-11-19 Claude's pick, high confidence (cph): the same tests with a cushion of 1.75 or more, at the trade check and for its
// later buys, which also always use the 0.2 margin and the crowd rule. Asked for to trade fewer, surer coins and scale with sub
// accounts instead of thinner trades. 90 days, $50: 7 a day, 97.2% won, +$2.00 each, worst day -$112 (Claude's pick with the
// safe later buys: 61 a day, 94.6%, +$0.97, worst day -$487). Tried 1.5 (95.6%, +$1.28) and 2 (97.4%, +$2.15 but 3 a day).
const HC_Z = 1.75;
const lateMOk = (v, m) => !(m > 0) || ((v?.z ?? 0) >= 1 + m - 1e-9 && (v?.dp ?? -9) > -2 + m && (v?.r2 ?? 1) < 0.7 - m);   // later buys: the same-side pack counts as far clear past this average cushion
const XB_Z = 1.5, XB_LO = 0.8999, XB_HI = 0.9499, XL_FROM = 8.5;   // early buy: cushion bar; both: ask band; later watched: first minutes left it may buy
const L2_LO = 0.9099, L2_HI = 0.9501, L2_MIN_LEFT = 4;   // second look: price band and the last minute it may buy
// MC 2026-11-11 live cap raised from $25 to $50 a trade (asked, for the subaccount books at $50); the floor and limits are unchanged
// MC 2026-11-14 the rules live trading keeps apart from paper (asked to separate paper and live settings). Everything else in
// PAPER_DEF (bank, paper size and stop, paper run, cash out) is paper only; live size, loss cap and floor stay in kctl.
// MC 2026-11-24 Mitchell: 1.3 from 1.2, for everyone. With the Check bar at +2c it moves little in the 90 days of Edge data
// (1,119 buys to 1,101, 94.7% won to 94.9%, $17 a day both ways), so it is a slightly tighter guard and not a new edge.
const MPZ = 1.3, MPX = 0.96, MPD = 2.5, MPLK = 0.6;
// MC 2026-12-13 paper keeps its own Full Signal settings now (asked for after a live cushion change from 1.4 to 1.5: "add full
// signal settings to paper so i can copy those over and redraw the analytics"). Until a paper copy is saved, paper reads live's,
// which is how it worked before. The buy switch stays apart: paper's is fsPaper, live's is mpBuy.
const FS_KEYS = ['mpEdge', 'mpZ', 'mpDp', 'mpLk', 'mpMin', 'mpMax', 'mpCap', 'mpEnd', 'mpAfter', 'mpNoPre', 'mpPreZ', 'mpNews'];
// MC 2026-11-25 Mitchell and Steven: no Full Signal pick from 15 minutes before to 15 minutes after the big US releases (CPI,
// the jobs report and PPI at 8:30 AM ET), and from 1:45 to 2:45 PM on Fed days so the press conference is covered too. On for
// every account unless switched off (mpNews 0, Settings, Live). In 96 days of Edge data the rule bought 16 times in those
// windows and won 87.5% (two $50 losses: ETH on the Oct 2 jobs report, BTC before the Oct 14 CPI), about $50 an account better
// skipped; the winners there paid $2 to $8. A wider version (one more window after) only added winners back, and blocking
// every weekday 8:30 and 10:00 window cost money (those won 97 to 100%), so it is the release days only. A brake on a sharp
// move in the minute before a buy was tested too and did nothing: those buys won as often as the rest. Forex Factory was the
// first choice for the dates, but its page blocks data-centre reads like this worker and its weekly feed is not a documented
// service, so the dates are the BLS and Fed published schedules, as exact times (ET, daylight saving already applied), from
// Dec 2026 to Dec 2027. The page warns when the list has under 45 days left. A window is skipped when it overlaps the span.
const NEWS = [[1796391000000, 'Jobs'], [1796842800000, 'Fed'], [1796909400000, 'CPI'], [1797341400000, 'PPI'], [1799415000000, 'Jobs'], [1799847000000, 'CPI'], [1799933400000, 'PPI'], [1801076400000, 'Fed'], [1801834200000, 'Jobs'], [1802352600000, 'CPI'], [1802439000000, 'PPI'], [1804253400000, 'Jobs'], [1804685400000, 'CPI'], [1804858200000, 'PPI'], [1805306400000, 'Fed'], [1806669000000, 'Jobs'], [1807619400000, 'CPI'], [1807705800000, 'PPI'], [1808935200000, 'Fed'], [1809693000000, 'Jobs'], [1810125000000, 'CPI'], [1810211400000, 'PPI'], [1812112200000, 'Jobs'], [1812564000000, 'Fed'], [1812630600000, 'CPI'], [1812717000000, 'PPI'], [1814531400000, 'Jobs'], [1815568200000, 'CPI'], [1815654600000, 'PPI'], [1816797600000, 'Fed'], [1817555400000, 'Jobs'], [1817901000000, 'PPI'], [1817987400000, 'CPI'], [1819974600000, 'Jobs'], [1820579400000, 'PPI'], [1820925000000, 'CPI'], [1821031200000, 'Fed'], [1822998600000, 'Jobs'], [1823517000000, 'CPI'], [1823603400000, 'PPI'], [1824660000000, 'Fed'], [1825417800000, 'Jobs'], [1825853400000, 'CPI'], [1826026200000, 'PPI'], [1826478000000, 'Fed'], [1827840600000, 'Jobs'], [1828445400000, 'CPI'], [1828877400000, 'PPI']];
const NEWS_NAME = { CPI: 'CPI', Jobs: 'the jobs report', PPI: 'PPI', Fed: 'the Fed decision' };
const newsSpan = ([t, k]) => [t - 900000, t + (k === 'Fed' ? 45 : 15) * 60000];
export const newsAt = close => { if (close == null) return null; for (const e of NEWS) { const [a, b] = newsSpan(e); if (close > a && close - 900000 < b) return e; } return null; };
// every date still to come (48 at most), for the Market news page; Settings shows the first few
const newsNext = now => NEWS.filter(e => newsSpan(e)[1] > now).map(e => [e[0], e[1], ...newsSpan(e)]);
export const NEWS_LIST = NEWS;
const etHm = t => new Date(t).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
// MC 2026-12-04 jobs report morning: "push an update if you have sits out job reports, that no trades occur account wide, like a
// blackout, and move the setting out of full signal picks". The release blackout only stopped Full Signal picks; Claude's pick
// at the trade check and its later buys still traded the 8:20 and 8:35 checks. Now the same switch (mpNews, still on unless
// turned off) stops every automatic buy on the account in those windows, Main and each sub account by its own switch. Buys
// by hand are not blocked. Not backtested for Claude's pick before going out: the Nov 25 test (note at NEWS) was Full Signal
// only, so this is a caution on release days rather than a proven edge.
// MC 2026-12-08 the price fell since the read. An order is sent a moment after the price was read, and the limit only stops it
// paying more than the read plus the price room; nothing stopped it paying less. A lower price sounds like a gift, but at 90c and
// up a price that drops in that moment is the market changing its mind: over five weeks of automatic fills outside Full Signal,
// those that came in 2c or more under a 90c+ read won about 74% where about 86% is needed to break even, and the two worst were a
// 91c read filled at 65c and a 91.1c read filled at 89.0c, both lost. dropC (cents, 0 = off, live only, each account its own)
// reads the ask again right before the order goes and passes when it has fallen that far. Tried first: a floor on the order
// itself, which Kalshi's buy orders do not have (a limit is a ceiling only). A read that fails or is slow lets the order go as before.
// Same day: it shipped off, then Mitchell asked for 2c as the default for everyone. An account that never saved the setting
// now runs at 2; a saved 0 still means off.
export const dropWhy = (cfg, ask, now) => { const d = Math.max(0, Math.min(10, +(cfg?.dropC ?? 2) || 0)); if (!d || !(now > 0) || !(ask > 0)) return null; const f = (ask - now) * 100;
  return f >= d - 1e-6 ? `the price fell ${f.toFixed(1)}c since the read (${(ask * 100).toFixed(1)}c to ${(now * 100).toFixed(1)}c), your limit is ${d}c` : null; };
export const newsWhy = (close, cfg) => { const e = cfg && cfg.mpNews !== 0 ? newsAt(close) : null; if (!e) return null; const [x, y] = newsSpan(e); return `release blackout: ${NEWS_NAME[e[1]]} at ${etHm(e[0])} ET, no automatic buys ${etHm(x)} to ${etHm(y)}`; };
// MC 2026-11-24 the Check a Full Signal pick needs. It was +1c in the rule, then +1.3c for everyone this morning, and an hour later
// Mitchell asked for it as a setting, each account its own, starting at +2c (mpEdge, 1 to 5, MPE is the start; the page's
// KXMPE is the same number). Three days live: 236 buys, 84% won where the backtest said 94%, and the buys with the Check at
// +1.0c to +1.5c were the trouble (19 of 27 markets won). Live on Nov 23 and 24: +1.3c 104 buys with 11 lost, +1.5c 84 with 8,
// +2c 33 with none. In the 90 days of Edge data at $35 a buy +1c made $30 a day, +1.3c $25, +1.5c $21, +2c $17, and the worst
// day went -$302, -$220, -$207, -$143. The 10-second look was checked as the cause and is not it: up to 7 PM on Nov 23 live
// won 90.9% of 44 markets against 92.3% of 52 for a once-a-minute rule, and the 23 buys only the 10-second look saw won 22.
const MPE = 2;
// MC 2026-12-22 Mitchell, on a BTC trade check passed at cushion 2.3 with its likely line 0.47% clear: "should we buy cushion
// of 2+ ignoring the likely line?". Replay of every trade-check reading since Nov 4, all other rules kept: cushion 2 or more with
// the likely line under 0.6% was 21 trades, 21 won (+$73 at $60 on one account); cushion 1.8 to 2 with it under was 35 trades, 3
// lost (-$63), so the bar is 2 and not the strong-pick 1.8. lkSkipZ (0 off, to 5) is that cushion: at or over it the trade check
// does not ask for the likely line. Off on every account until it is set. Small record, and they come several a window.
const lkPass = (c, lk, z) => { const b = Math.max(0, Number(c?.chkLk) || 0); if (b <= 0 || (lk != null && lk >= b / 100 - 1e-12)) return true; const sk = Number(c?.lkSkipZ) || 0; return sk > 0 && z != null && z >= sk - 1e-9; };
// MC 2026-12-22 Mitchell: "tracking the lead all new buys, is there a pattern of winners vs losers? we missed on winners all today",
// then "i'd like to take the extra new lead trades at the 100% win rate, add the settings". Replay of every trade check since Nov 4
// stopped only by the all-new lead rule (chkSw), the other rules passing: 274 trades, 11 lost, +$406 at $60 on one account, about
// the rate of the buys taken. Split by price: under 92c 79 trades, 9 lost (-$131); 92c and up 195 trades, 2 lost (+$537), one loss
// in each of November and December. With a likely line of 0.9% or more on top: 103 trades, none lost (+$351). Tried and dropped: a
// path under 0.5 (77 of 77 but straighter paths are no worse among the buys taken) and a 94c cap (fits the two losses only).
// swPx (0 off, a price) buys an all-new lead at that price or more; swLk (0 none, percent) is the likely line those buys need.
// Both each account's own and off until set. Trade check only, as chkSw is. Fitted to two losses: paper first.
const swPass = (c, sw, px, lk) => { if (!(+c?.chkSw) || sw == null || sw <= 1) return true; const fl = Number(c.swPx) || 0; if (!(fl > 0) || !(px >= fl - 1e-9)) return false; const lb = Number(c.swLk) || 0; return lb <= 0 || (lk != null && lk >= lb / 100 - 1e-12); };
const LIVE_KEYS = ['strongTop', 'holSide', 'chkZy', 'chkZn', 'bcWait', 'bcFast', 'bcZ2', 'bcLow', 'msSw', 'llBuy', 'llZ', 'llOth', 'llMin', 'llMax', 'llFrom', 'llTo', 'hlBuy', 'hlZ', 'hlMax', 'hlZ2', 'hlNear', 'hlPath', 'ebBuy', 'ebZ', 'ebMin', 'ebMax', 'ebSame', 'ebUp', 'chkSpr', 'holOn', 'coinZ', 'holZ', 'hiPx', 'hiZ', 'lagPx', 'lagZ', 'strongLate', 'swPx', 'swLk', 'lkSkipZ', 'strongUp', 'exitZ', 'pbMax', 'hol', 'slipC', 'dropC', 'capPb', 'retryFill', 'lateBuy', 'scBuy', 'bcBuy', 'msBuy', 'msMin', 'msUsd', 'msNoLate', 'msLateMin', 'bcZ', 'mpBuy', 'mpPreZ', 'mpNoPre', 'mpNews', 'mpCap', 'mpEdge', 'mpZ', 'mpDp', 'mpLk', 'mpMin', 'mpMax', 'mpEnd', 'mpAfter', 'lateZ', 'chkZ', 'chkLk', 'chkSw', 'chkGap', 'chkLone', 'offZ', 'cbOnly', 'lateCrowd', 'lateM', 'trendExit', 'trendKeep', 'minAsk', 'maxAsk', 'winCap', 'coldDays', 'coins', 'skipHours', 'skipDays', 'dailyWinUsd', 'giveBackPct', 'giveBackMin', 'bankDdPct', 'lockAt', 'lockKeep', 'lockAt2', 'lockKeep2', 'lockAt3', 'lockKeep3', 'lockOff', 'lossTaper', 'skipSlots', 'mixSame', 'mixSameMax', 'mixMaxPx', 'mixVol', 'mixSize', 'mixPct', 'ratchetAdd', 'ratchetEvery'];
// MC 2026-12-02 the live size stopped at $50 a trade since the first live day. Asked to lift it, for this tracker and the edition
// (request 15 asked the same): the most a trade can be set to is now $500, the same as paper. Nobody's saved size moves, and a
// sizing playbook still never goes above the saved size. Not checked yet: how much of a coin's book sits at the best price,
// so a large order may fill worse than the paper numbers assume.
const HARD = { maxSize: 500, minBank: 300, maxPerWindow: 9, maxPerDay: 150 };
const XI = 2;   // the 15-minute crypto markets trade on exchange shard 2
const PAPER_DEF = { strongTop: 50, holSide: 1, chkZy: 0, chkZn: 1.4, hlPath: 1, bcFast: 1, bcZ2: 0.7, bcLow: 0.8, slipC: 1, capPb: 1, startUsd: 1000, sizeUsd: 50, maxPerWindow: 9, minAsk: 0.9, maxAsk: 0.99, dailyLossUsd: 250, coldDays: 30, coins: null, mixSame: 3, mixSameMax: 9, mixMaxPx: 0.95, mixVol: 0, mixSize: 'fixed', mixPct: 5, skipHours: [], giveBackPct: 0, giveBackMin: 25, dailyWinUsd: 0, bankDdPct: 0, ratchetAdd: 10, ratchetEvery: 200, paperFrom: 0, lockOff: 0, lockAt: 0, lockKeep: 0, lockAt2: 0, lockKeep2: 0, lockAt3: 0, lockKeep3: 0, lossTaper: 0, trendExit: 0, trendKeep: 50, winCap: 9, lateZ: 1, chkZ: 1, labAccts: 1, lateCrowd: 1, lateM: 0.2, fsPaper: 0, bcPaper: 0, scPaper: 0, scBuy: 0, paperAccts: 1, hol: 0, leadMin: null };
// MC 2026-11-08 coin list and starting bank are settable from the dashboard (plug-and-play edition); null coins = all nine
// MC 2026-11-14 Steven asked how much slippage a live order allows: it was the ask read at the trade check plus 1 cent, with no
// ceiling, so a coin picked at 94.8c under an under-95 playbook filled at 95.6c. The room is now a live setting (slipC, cents,
// default 1) and the order's top price never goes past live's Maximum price or the playbook's own price limit. pbCap is that
// limit: the price the playbook would no longer take (exclusive), or tr10's 98c (inclusive).
// MC 2026-11-17 asked for every skip to say why in plain words (Steven has questioned several). A skip read "filtered out", or
// only the moves figure whichever check had said no. labWhy names the check that turned the trade down, in the playbook's own
// numbers, with a few words on what the check is for. Order matters: price first (the reading that passed should not be the one
// shown), then how clear of the target, then each playbook's extra checks. t is the same reading the playbook's filter was given.
// MC 2026-11-17 asked to put these away: off the Labs page, the Backtest page and the playbook pickers, but not deleted. They keep
// running underneath (an account still set to one carries on and still shows it), so taking one out of this list brings it back
// with its history.
// MC 2026-11-18 asked to drop five more from Labs: Size follows the bank and four Margin vs volatility variants
const ARCH = new Set(['kelly', 'no95', 'six', 'tr10', 'edge', 'edge2', 'two', 'pct', 'mv96', 'mvl', 'mvai', 'mvsw']);
function labWhy(id, t, K = {}) {
  const c = v => `${(v * 100).toFixed(1).replace(/\.0$/, '')}¢`, m = (v, need) => (v < need && +v.toFixed(2) >= need ? v.toFixed(3) : v.toFixed(2)), pc = v => `${(v * 100).toFixed(0)}%`;
  const need = px => px + 0.07 * px * (1 - px) + 0.01, far = (z, bar, what = '') => `it was only ${m(z, bar)} usual moves from its target${what} and this playbook wants at least ${bar}, so a normal swing could still flip it`;
  const cap = id === 'mv96' ? 0.96 : /^cp/.test(id) ? Math.min(0.99, Math.max(0.9, Number(K.pbMax) || 0.95)) : ['no95', 'mv95', 'mvl', 'mv15', 'mvai', 'mvsw', 'mvcc', 'all'].includes(id) ? 0.95 : id === 'mix' ? (K.mixMaxPx ?? 0.95) : null;
  if (cap != null && t.px >= cap) return `it cost ${c(t.px)} and this playbook only buys under ${c(cap)}, because the priciest contracts pay too little for the risk`;
  if (id === 'six' || id === 'all') { if (t.win != null && t.win < 6) return `only ${t.win} coin${t.win === 1 ? '' : 's'} qualified in this window and this playbook wants at least 6`; if (id === 'six') return null; }
  if (id === 'kelly') return t.kf == null ? 'there is not enough history at this price to size the bet yet' : 'trades at this price have not shown an edge yet, so it bets nothing';
  if (id === 'learn') return t.pl == null ? 'the learning model had no reading for this coin yet' : `the learning model gave it a ${pc(t.pl)} chance and the price needs ${pc(need(t.px))} to be worth it`;
  if (id === 'vol2') return t.z10 == null ? 'there was no price history reading for this coin yet, so it could not be checked' : far(t.z10, 1, ' (10-minute measure)');
  if (id === 'edge2') return t.z2 == null ? 'there was no price history reading for this coin yet, so it could not be checked' : `our win chance was ${pc(winP(t.z2))} and the price needs ${pc(need(t.px))} to be worth it`;
  if (id === 'two') { if (t.z == null || t.z10 == null) return 'there was no price history reading for this coin yet, so it could not be checked'; return far(Math.min(t.z, t.z10), 2); }
  if (t.z == null) return 'there was no price history reading for this coin yet, so it could not be checked';
  if (id === 'edge') return `our win chance was ${pc(winP(t.z))} and the price needs ${pc(need(t.px))} to be worth it`;
  const cz0 = Math.max(1, Number(K?.chkZ) || 1), bar = id === 'mv15' || id === 'mvai' ? 1.5 : id === 'cph' ? Math.max(HC_Z, cz0) : ['cpk', 'cpl', 'cpn', 'cpe'].includes(id) ? cz0 : id === 'mix' ? null : 1;
  if (bar != null && t.z < bar) return far(t.z, bar);
  if (['cpk', 'cpl', 'cpn', 'cpe', 'cph'].includes(id) && !coinZOk(K, t.c, t.z, t.sd)) return coinZOk(K, t.c, t.z) ? `its cushion was ${(+t.z).toFixed(2)} and you want at least ${sideBar(K, t.sd)} for a ${t.sd === 'yes' ? 'YES' : 'NO'} buy (Yes and no buys: least cushion)` : `its cushion was ${(+t.z).toFixed(2)} and you want at least ${coinBar(K, t.c)} for ${t.c} (Trade check: least cushion by coin)`;
  // MC 2026-12-14 an ETH pass read "lands 0.55% clear ... wants at least 0.55%": the reading was a hair under the bar and rounded up to it. It says "just under" when two decimals would print the same number as the bar.
  { const lkB = Math.max(0, Number(K?.chkLk) || 0); if (lkB > 0 && ['cpk', 'cpl', 'cpn', 'cpe', 'cph'].includes(id) && !t.x && !lkPass(K, t.lk, t.z)) { if (t.lk == null) return 'there was no likely-line reading for this coin yet, and your trade check wants one'; if (t.lk < lkB / 100 - 1e-12) return `its likely line lands ${(t.lk * 100).toFixed(2) === lkB.toFixed(2) ? 'just under ' + (t.lk * 100).toFixed(2) : (t.lk * 100).toFixed(2)}% ${t.lk < 0 ? 'on the wrong side of' : 'clear of'} the target and your trade check wants at least ${lkB}% clear`; } }
  if (+K?.chkSw && ['cpk', 'cpl', 'cpn', 'cpe', 'cph'].includes(id) && !t.x && !swPass(K, t.sw, t.px, t.lk) && lkPass(K, t.lk, t.z)) return 'its whole lead is new: 20 minutes earlier it was on the other side of its target, and your trade check passes those' + (Number(K.swPx) > 0 ? (t.px >= Number(K.swPx) - 1e-9 ? ` unless the likely line is ${K.swLk}% clear` : ` under ${Math.round(Number(K.swPx) * 1000) / 10}c`) : '');   // chkSw, see labDefs
  if (['cpk', 'cpl', 'cpn', 'cpe', 'cph'].includes(id) && t.c != null && !sprOk(K, t)) return `Kalshi's buy and sell prices were ${t.spr}¢ apart, a thin market, and your trade check skips a gap of ${Number(K.chkSpr)}¢ or more`;
  if (+K?.chkLone && ['cpk', 'cpl', 'cpn', 'cpe', 'cph'].includes(id) && !t.x && t.lone && gapOk(K, t)) return 'it was the only coin in its window passing the trade check, the other coins were leading weakly (under 80¢ on average) and its 20-minute trend line ended on the wrong side of the target: a lone turn (Skip a lone turn is on)';
  if (['cpk', 'cpl', 'cpn', 'cpe', 'cph'].includes(id) && !t.x && !gapOk(K, t)) return `its likely line (${(t.lk * 100).toFixed(2)}%) ran ${((t.lk - t.tl) * 100).toFixed(2)}% ahead of its 20-minute trend line (${(t.tl * 100).toFixed(2)}%), a spike past the trend, and your trade check skips gaps of ${Number(K.chkGap)}% or more`;   // chkGap, see gapOk
  if (id === 'mvl') return t.pl == null ? 'the learning model had no reading for this coin yet' : `the learning model gave it a ${pc(t.pl)} chance and the price needs ${pc(need(t.px))} to be worth it`;
  if (id === 'mvai' && t.same != null && t.same < 3) return `only ${t.same} coin${t.same === 1 ? ' was' : 's were'} leading this way at 90¢ or more and this playbook wants at least 3 moving together`;
  if (id === 'mvsw') return t.sw == null ? 'there was no chart reading for this coin yet, so it could not be checked' : 'its lead was mostly new: 20 minutes earlier it was on the other side of its target, and leads like that swung back more often in testing';
  const ch = id === 'cpk' || id === 'cpl' || id === 'cpe' || id === 'cpn' || id === 'cph' ? { r2: 0.7, dp: -2 } : id === 'mvcc' ? { r2: 0.81, dp: -1.7 } : null;
  if (ch) { if (t.r2 == null || t.dp == null) return 'there was no chart reading for this coin yet, so it could not be checked';
    if (t.dp <= ch.dp) return `it was ${Math.abs(t.dp).toFixed(1)} usual moves on the wrong side of its target in the last 30 minutes (the limit is ${Math.abs(ch.dp)}), and a coin that swung that far can swing back`;
    if (t.r2 >= ch.r2) return `its last 15 minutes ran in a near-straight line (${t.r2.toFixed(2)}, needs under ${ch.r2.toFixed(2)}), and runs like that reversed more often in testing`; }
  if (id === 'mix') return 'it did not pass the checks you set in Your mix';
  return null;
}
const PB_CAP = { no95: 0.95, mv95: 0.95, mvl: 0.95, mv15: 0.95, mvai: 0.95, mvsw: 0.95, mvcc: 0.95, cpk: 0.95, cpl: 0.95, cpe: 0.95, cph: 0.95, all: 0.95, mv96: 0.96, mp: 0.965 };
// MC 2026-11-22 the hand-buy check's edge (page.html KXM, kxHcEst), here for the Full Signal pick buy: its win chance for a leader
// less the price and Kalshi's fee, in cents a contract. r: ask, z cushion, dp deepest dip, pv last window same way, spr spread
// in cents, left minutes. A reading that is missing takes its usual value at that price.
const HCM0 = { c0: .2929, lp: .7726, z: .6225, spr: -.0336, pv: -.0535, dp: .0956, lf: -.0397 }, HCR0 = { z: [.1914, .3266], spr: [2.7108, -.69], pv: [.4947, 0], dp: [-1.0711, .0482] };
// MC 2026-11-22 Mitchell asked whether the check learns from each day's charts. It did not, the weights above were typed in
// once. They are now refitted every night on the public repo (research/edge/checkfit.py: readings from the last 60 days, the
// price curve from the last 30, a rolling window) and read from there once an hour (checkFetch). In a walk-forward test over
// the last 47 days the typed-in kind made +1.37c a contract on the buys rated +1c or better and faded as it aged (+1.71c the
// first half, +1.05c the second); refitted nightly it made +1.90c, the same in both halves. Mitchell chose to have it live at
// once with no setting. Safeguards: the nightly job moves no weight more than 10% a night and writes nothing if the fit is
// outside its sanity bounds; here a file that is malformed, out of bounds or more than 6 days behind is ignored and the
// typed-in weights above are used, which is also what happens before the first read. HCL is the fit in use, null for typed-in.
let HCL = null;
const hcOk = (j, now) => { const m = j?.m, r = j?.r, fin = v => typeof v === 'number' && isFinite(v); if (j?.v !== 1 || !m || !r || !j.to) return false;
  if (!['c0', 'lp', 'z', 'spr', 'pv', 'dp', 'lf'].every(k => fin(m[k])) || !['z', 'spr', 'pv', 'dp'].every(k => Array.isArray(r[k]) && fin(r[k][0]) && fin(r[k][1]))) return false;
  if (!(m.lp >= 0.4 && m.lp <= 1.3 && m.z >= 0.2 && m.z <= 1.2 && m.c0 >= -0.5 && m.c0 <= 1.2 && Math.abs(m.spr) <= 0.3 && Math.abs(m.pv) <= 0.5 && Math.abs(m.dp) <= 0.5 && Math.abs(m.lf) <= 0.2)) return false;
  return now - Date.parse(j.to + 'T23:59:59Z') < 6 * 86400000; };
export function hcSet(j, now = Date.now()) { HCL = hcOk(j, now) ? { m: j.m, r: j.r } : null; return !!HCL; }
export function hcEdge(r) { const HCM = HCL?.m || HCM0, HCR = HCL?.r || HCR0;
  const p = r.ask; if (!(p > 0 && p < 1) || r.z == null) return null; const lp = Math.log(p / (1 - p)), cl = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), rf = k => HCR[k][0] + HCR[k][1] * lp;
  const X = { z: cl(r.z, -1, 3), dp: r.dp == null ? rf('dp') : cl(r.dp, -4, 0), pv: r.pv == null ? rf('pv') : r.pv ? 1 : 0, spr: r.spr == null ? rf('spr') : cl(r.spr, 0, 5) };
  const w = 1 / (1 + Math.exp(-(HCM.c0 + HCM.lp * lp + HCM.lf * cl(r.left, 3, 13) + ['z', 'dp', 'pv', 'spr'].reduce((a, k) => a + HCM[k] * X[k], 0))));
  return (w - p - .07 * p * (1 - p)) * 100;
}
function orderLimit(r, labId, cfg) {
  const room = Math.max(0, Math.min(3, cfg.slipC ?? 1)) / 100, tick = p => (p < 0.1 || p >= 0.9) ? 0.001 : 0.01;
  // MC 2026-12-27 a Price held buy has its own maximum (hlMax, to 99c): it buys what held or rose after the check, which is mostly over Maximum price
  const mxP = labId === 'll' ? Math.min(0.99, Math.max(0.95, Number(cfg.llMax) || 0.99)) : labId === 'hl' ? Math.min(0.99, Math.max(0.9, Number(cfg.hlMax) || 0.99)) : !r.late && !r.hand && (labId === 'rule' || /^cp/.test(labId || '')) ? hiTop(cfg, r.vol?.z) : cfg.maxAsk ?? 0.99;   // MC 2026-12-23 hiPx (books.js)
  let top = Math.min(0.99, mxP, +(r.ask + room).toFixed(4)), why = room ? `${(room * 100).toFixed(1).replace(/\.0$/, '')}c of room` : 'no room';
  // MC 2026-11-14 Steven is fine with a fill spilling a little past the playbook's limit when the price it picked was under it, so
  // holding to the playbook's limit is a live setting (capPb, on unless turned off). Your Maximum price always holds.
  const ex = cfg.capPb === 0 ? null : labId === 'mix' ? (cfg.mixMaxPx ?? 0.95) : /^cp/.test(labId || '') ? Math.min(0.99, Math.max(0.9, Number(cfg.pbMax) || 0.95)) : PB_CAP[labId];
  if (ex != null && top >= ex - 1e-9) { top = +(ex - tick(ex - 0.0005)).toFixed(4); why = `held under the playbook's ${Math.round(ex * 100)}c limit`; }
  else if (cfg.capPb !== 0 && labId === 'tr10' && top > 0.98) { top = 0.98; why = "held at the playbook's 98c limit"; }
  else if (top >= mxP - 1e-9 && mxP < 0.99) why = mxP > (cfg.maxAsk ?? 0.99) ? 'held at your maximum price for a big cushion' : 'held at your maximum price';
  return { top, why };
}
const pickL = c => Object.fromEntries(LIVE_KEYS.map(k => [k, c[k] ?? PAPER_DEF[k] ?? null]));
const COINS = SERIES.map(s => s.replace(/^KX|15M$/g, ''));
const MS_LATE_SKIP = ['HYPE', 'NEAR', 'ZEC'];   // MC 2026-12-20 the coins a later Market sweep buy leaves alone unless the account saved its own list (msLateSkip, note at msLateOf)
// MC 2026-11-13 a price as cents for copy: whole cents as before, and a tenth when the setting has one (94.5). Request 10 let
// the minimum and maximum price take a tenth of a cent, because about half the leaders in the history sit between two cents.
const cts = p => { const c = Math.round(p * 1000) / 10; return Number.isInteger(c) ? String(c) : c.toFixed(1); };
// MC 2026-12-07 request 18: a least lead at the trade check, set coin by coin (leadMin, {BTC: 0.6, ...}, percent of the target,
// 0 to 5). The lead is how far the coin's price sits past its target on the leading side, the board's "% vs target" figure and
// the reading's margin. A coin with no number is not checked; one with a number is taken only when its lead is at least that,
// on top of every other check, whichever playbook runs. No reading counts as short while the floor is on, like chkLk. It is a
// rule setting beside the price band, so it applies in the paper book's replay (the history is rescored, like the price band)
// and on the scanner's would-buy. On 82 days of history (Aug 21 to Nov 10) a floor made each trade a little surer and cut the
// count a lot, and the trades it dropped were still winners on average, so every floor tested made less in total: the plain
// rule at 0.3% on every coin kept 4,962 of 7,887 trades, 94.8% won from 94.2%, $2,778 from $3,663; Claude's pick at 0.6% kept
// 670 of 3,242, 95.4% from 94.3%, $869 from $3,091. BTC at 0.6%, the example asked for, was 23 trades in 82 days and lost $57.
// MC 2026-12-08 request 21: the floor ran on trade-check rows only, so a later buy of any kind (later watched, high confidence
// later, second look, Full Signal picks, the BTC catch-up) went into the paper book under it. Now every buy but one by hand is
// held to the coin's floor, on the reading taken at that buy. Full Signal picks and BTC catch-up rows keep the reading's lead
// from this version on (mg); older ones have none kept, so they stay as they were rather than being dropped for a reading
// nobody took.
const LEAD_MAX = 5;
const leadFloor = (cfg, c) => { const v = Number(cfg?.leadMin?.[c]); return v > 0 ? v : 0; };
const leadWhy = (cfg, c, margin) => { const f = leadFloor(cfg, c); if (!(f > 0)) return null; if (margin == null) return `there was no price reading for ${c} at the check, and your least lead for it (${f}%) needs one`; const l = margin * 100; return l < f - 1e-9 ? `${c} was ${l < 0 ? 'on the wrong side of' : 'only ' + l.toFixed(2) + '% past'} its target and your least lead for it is ${f}%` : null; };
// the setting as sent by the page: {COIN: percent}; blanks and zeros drop out, and nothing set at all is saved as null
const leadParse = a => { if (!a || typeof a !== 'object' || Array.isArray(a)) return null; const o = {}; for (const c of COINS) { const v = Number(a[c]); if (a[c] == null || a[c] === '' || !isFinite(v) || !(v > 0)) continue; o[c] = Math.min(LEAD_MAX, Math.round(v * 100) / 100); } return Object.keys(o).length ? o : null; };
// MC 2026-12-24 Mitchell, on what the losses share: a least cushion for one coin ("yes" to a 1.6 floor for HYPE alone). coinZ is a cushion
// by coin ({HYPE: 1.6}), over chkZ, for the Claude's pick trade check only. Trade checks fitting his settings, Nov 4 to Dec 24, one
// account at $60: HYPE under 1.6 was 53 trades, 4 lost, -$21; ZEC under 1.6 was 73, 3 lost, +$140; the other seven coins 150, 1
// lost, +$584; every coin at 1.8 and up 191, none lost. A floor for ZEC would have cost money, so it is one box per coin. Each
// account its own, off until set. Later buys keep their own bar (lateZ). t.c is the coin, set only on trade-check readings.
// MC 2026-12-31 Mitchell turned holidays on for paper, got three more losses and asked for "a pattern on preventing future losses like them".
// All four on the list were NO buys (the coin under its target, bought to stay there) that bounced over in the last minutes.
// At today's bars, Nov 17 to Dec 31: YES buys 216 with 1 lost, NO buys 291 with 8 lost, and five of the eight had a cushion
// under 1.4. The four-month minute record (no likely line) has NO behind YES in all five months: 94.1% against 95.6%, and NO
// buys under a 1.5 cushion made $82 on 1,056 trades where YES made $1,488 on 1,092. A NO bar of 1.4 there: 3,636 buys for
// $5,281 against 4,350 for $4,850, better in the second half and the last four weeks, level in the first. At his own bars it
// takes out 55 buys and 4 of 7 losses for $11 less profit. 1.5 and up kept giving trades away for nothing more. A YES bar
// found nothing at any level. His words for the settings: "in its own section called yes and no buys", "add cushions for yes
// and no", "off by default on live so we can test on paper replay first". chkZy and chkZn, each book's own, 0 is off: the
// trade check's least cushion for that side, on top of chkZ and the by-coin bar (the highest of the three is the bar). Paper
// starts with NO at 1.4; live and an account with its own rules start with both off. Later buys, Full Signal and the side
// rules keep their own cushions. A reading with no side on it (old rows) is not held to either.
const sideBar = (cfg, side) => { const v = Number(side === 'yes' ? cfg?.chkZy : side === 'no' ? cfg?.chkZn : 0); return v > 0 ? v : 0; };
const coinBar = (cfg, c, side) => { const v = Number(cfg?.coinZ?.[c]); return Math.max(c && v > 0 ? v : 0, sideBar(cfg, side)); };
const coinZOk = (cfg, c, z, side) => { const b = coinBar(cfg, c, side); return !(b > 0) || (z != null && z >= b - 1e-9); };
const coinZParse = a => { const o = leadParse(a); if (!o) return null; for (const c of Object.keys(o)) o[c] = Math.min(3, o[c]); return o; };
const coinZTxt = v => v ? Object.entries(v).map(([c, x]) => `${c} ${x}`).join(', ') : 'off';
const leadTxt = v => v ? Object.entries(v).map(([c, x]) => `${c} ${x}%`).join(', ') : 'off';
// MC 2026-12-18 "Spike past the trend". A NEAR NO at 90c (cushion 1.4) lost on all six accounts: at the trade check its likely
// line said 1.07% clear while its 20-minute trend line ended 1.08% the other way, the look of a sharp dip under a rising trend
// that snapped back. Over 46 days of markets passing the Claude's pick trade check, those where the likely line ran 1.5% or more
// ahead of the trend line (lk - tl) won 92.3% against 96.0% for all of them and lost money in both halves (52 trades, -$80 at
// $60). "Trend line 1%+ against" alone was only 5 trades, so the gap is the rule. chkGap, in percent, each book's own: 0 is
// off (the default), 1.5 skips those. A missing reading lets the trade through. Only the trade-check buy is affected.
// MC 2026-12-19 chkLone "Skip a lone turn" (Mitchell: "give me a setting for paper for it and live", after the 10:20 AM ZEC loss).
// A trade-check coin is a lone turn when it is the only coin in its window passing the trade check's own bars, the other coins
// leading the same side average under 80c, and its 20-minute trend line ends on the wrong side of the target (tl under 0). On the
// live rule, Nov 18 to Dec 19, that was 15 trades with 2 lost (ZEC Dec 19, SOL Dec 11), about +$60 at $60 if skipped; it was found
// from those two losses, so it ships off. rows: every coin read in that window (record rows with vol).
const cpBase = (c, x) => { const v = x?.vol || {}, px = x?.avgN || x?.ask; return v.z != null && px > 0 && px >= (c.minAsk ?? 0.9) - 1e-9 && px <= hiTop(c, v.z) + 1e-9 && px < Math.min(0.99, Math.max(0.9, Number(c.pbMax) || 0.95)) - 1e-9 && v.z >= (Number(c.chkZ) || 1) - 1e-9 && coinZOk(c, coin(x.series), v.z, x.side) && sprOk(c, { spr: sprOf(x) }) && lkPass(c, v.lk, v.z) && swPass(c, v.sw, px, v.lk) && gapOk(c, v) && !(v.dp != null && v.dp <= -2) && !(v.r2 != null && v.r2 >= 0.7); };
const loneOf = (c, r, rows) => { const v = r?.vol; if (!c || !v || !(v.tl < 0) || !rows?.length) return false; const pr = rows.filter(x => x.ticker !== r.ticker && x.close === r.close && x.side === r.side), pm = pr.length ? pr.reduce((a, x) => a + (x.avgN || x.ask || 0), 0) / pr.length : 1;
  return pm < 0.8 && rows.filter(x => x.close === r.close && x.side && cpBase(c, x)).length <= 1; };
// MC 2026-12-25 Mitchell: "any future readings we can get a jump on preventing losses based on the data we have", then "yes build it".
// About 40 readings were tried on the 4,122 trade checks from Aug 21 to Dec 19 that pass the cushion, swing and path rules (204
// lost). Two held up on both halves: ETH under a 1.4 cushion (a coinZ entry, nothing to build), and the gap between Kalshi's buy
// and sell price on our side. A gap of 2c or more: 291 trades, 9.6% lost against 4.6% for the rest, -$341 at $60 against +$5,411.
// Thin lately (12 in the last month, 4 lost), so it ships off. Tried and no use: how many coins agree, the last window, favorites
// losing lately, the order book's size, the coin turning jumpier, the hour. chkSpr (cents, 0 off, each book's own) skips a
// trade-check buy at that gap or more. The gap is yes ask + no ask - 1 as read at the check (sprOf); a row without both asks is
// bought as before. Later buys are not touched: only the trade check was tested.
const sprOf = r => r?.ya != null && r?.na != null ? +((r.ya + r.na - 1) * 100).toFixed(1) : null;
const sprOk = (c, t) => { const g = Number(c?.chkSpr) || 0; return !(g > 0) || t?.spr == null || t.spr < g - 1e-9; };
const gapOk = (c, v) => { const g = Number(c?.chkGap) || 0; return !(g > 0) || v?.lk == null || v?.tl == null || v.lk - v.tl < g / 100 - 1e-12; };
// Only buy on Coinbase readings (cbOnly): the reason to skip a coin whose reading came from a backup exchange, or null
const SRCNM = { kraken: 'Kraken', bitstamp: 'Bitstamp' };
function srcWhy(r, cfg, cn) { const f = r?.vol?.from; return +cfg?.cbOnly === 1 && f && f !== 'adv' && f !== 'exchange' ? `${cn} was read from ${SRCNM[f] || f}, not Coinbase (Only buy on Coinbase readings)` : null; }
const BOUNDS = { strongTop: [0, 100], holSide: [0, 1], chkZy: [0, 3], chkZn: [0, 3], hlPath: [0, 1], bcFast: [0, 1], bcZ2: [0, 2], bcLow: [0, 0.95], llBuy: [0, 1], llPaper: [0, 1], llZ: [2.25, 6], llOth: [1, 4], llMin: [0.93, 0.98], llMax: [0.95, 0.99], llFrom: [4, 8], llTo: [4, 8], hlBuy: [0, 1], hlPaper: [0, 1], hlZ2: [0, 5], hlNear: [0, 1.8], hlZ: [1.8, 5], hlMax: [0.9, 0.99], ebBuy: [0, 1], ebPaper: [0, 1], ebZ: [2.5, 5], ebMin: [0.85, 0.95], ebMax: [0.86, 0.96], ebSame: [0, 8], ebUp: [0, 100], chkSpr: [0, 10], holZ: [0, 3], hiPx: [0, 0.985], hiZ: [1, 5], lagPx: [0, 0.99], lagZ: [0, 2], strongLate: [0, 100], swPx: [0, 0.98], swLk: [0, 5], lkSkipZ: [0, 5], strongUp: [0, 100], exitZ: [0, 2], chkGap: [0, 5], chkLone: [0, 1], offZ: [0, 3], cbOnly: [0, 1], sizeUsd: [5, 500], dailyLossUsd: [25, 2000], minAsk: [0.85, 0.98], maxAsk: [0.86, 0.99], pbMax: [0.9, 0.99], coldDays: [0, 90], startUsd: [100, 1000000], mixSame: [1, 9], mixSameMax: [1, 9], mixMaxPx: [0.91, 1], mixVol: [0, 1], mixPct: [1, 10], giveBackPct: [0, 90], giveBackMin: [5, 1000], dailyWinUsd: [0, 5000], bankDdPct: [0, 50], ratchetAdd: [1, 100], ratchetEvery: [25, 5000], lockOff: [0, 1], lockAt: [0, 5000], lockKeep: [0, 90], lockAt2: [0, 5000], lockKeep2: [0, 90], lockAt3: [0, 5000], lockKeep3: [0, 90], lossTaper: [0, 1], trendExit: [0, 1], trendKeep: [5, 95], winCap: [1, 9], slipC: [0, 3], dropC: [0, 10], capPb: [0, 1], retryFill: [0, 1], lateBuy: [0, 1], mpBuy: [0, 1], scBuy: [0, 1], msBuy: [0, 1], msPaper: [0, 1], msMin: [0.85, 0.97], msSw: [0, 5], msUsd: [0, 500], msNoLate: [0, 1], msLateMin: [0, 0.97], bcBuy: [0, 1], bcZ: [0.6, 2], bcWait: [0, 1], scPaper: [0, 1], mpPreZ: [1, 3], mpNoPre: [0, 1], mpNews: [0, 1], mpCap: [1, 9], mpEdge: [1, 5], mpEnd: [2, 8], mpAfter: [5, 10], lateZ: [1, 3], chkZ: [1, 3], chkLk: [0, 2], labAccts: [1, 6], labSize: [0, 500], lateCrowd: [0, 1], chkSw: [0, 1], lateM: [0, 0.3], fsPaper: [0, 1], bcPaper: [0, 1], paperAccts: [1, 10], replay: [0, 1], hol: [0, 1], mpZ: [1.3, 3], mpDp: [0, 6], mpLk: [0, 2], mpMin: [0.85, 0.94], mpMax: [0.9, 0.965] };
// MC 2026-11-08 the lab definitions live here so the paper book and the live gate can run any of them as the active playbook.
// filter(t) gets {px, win, z}: true take, false skip, null can't tell (no volatility reading). size(bank) only for sizing labs.
function mixDesc(K) { const p = [], sz = K.mixSize || 'fixed';
  const lo = K.mixSame ?? 3, hi = K.mixSameMax ?? 9; if (lo > 1 || hi < 9) p.push(hi < 9 ? (lo === hi ? `exactly ${lo} coins lead the same direction` : `${lo} to ${hi} coins lead the same direction`) : `at least ${lo} coins lead the same direction`);
  if ((K.mixMaxPx ?? 0.95) < 1) p.push(`under ${Math.round((K.mixMaxPx ?? 0.95) * 100)}¢`);
  if (K.mixVol) p.push('at least one expected move past the target');
  const size = sz === 'pct' ? `${K.mixPct ?? 5}% of the bank a trade` : sz === 'kelly' ? 'quarter Kelly sizing' : sz === 'ratchet' ? `$${K.sizeUsd} a trade plus $${K.ratchetAdd ?? 10} for every $${K.ratchetEvery ?? 200} of banked profit, back to $${K.sizeUsd} whenever the bank is under its high` : `$${K.sizeUsd} a trade`;
  return `${p.length ? 'Only trades ' + p.join(', ') : 'Every rule trade'}; ${size}. Built in Paper settings.`; }
// MC 2026-11-10 colors re-picked as one set once there were fifteen playbooks: three pinks sat next to each other on the Labs
// chart. Each hue is now used once (sky, orange, sea green, hot pink, royal blue, tan, grey, purple, mint, olive, yellow, red,
// pale pink, lavender, dim grey). The Backtest page uses the same ones.
// MC 2026-12-19 the other coins of each trade-check window, for the "skip a lone turn" Labs line (close -> rows). Filled from the
// tracker's records just before Labs runs; empty anywhere else, so that line acts like later watched there.
let LAB_WIN = new Map();
function labDefs(K) {
  // MC 2026-11-19 chkZ: the least cushion Claude's pick needs at the trade check (1 = the playbook's own bar). Asked for after
  // the losers were looked at: on 3,551 of his rule's trades only the cushion told them apart (1 to 1.5 moves lost 6.6%, 2+ about
  // 2%). Trend projection, momentum, pullback, choppiness, the other coins and the minute all came out as noise. A higher bar
  // trades less and makes less a day but has more green days (90 days, $20: 1 = 70% green, 1.5 = 76%, 2 = 93%).
  // MC 2026-12-17 Mitchell's 7:35 AM HYPE was skipped at 95.4c while Steven's tracker bought it at 90.3c; asked whether 95 was
  // fixed and to allow 96, 97 or 98. It was: the Claude's pick playbooks took nothing at 95c or more. On the tracker's record of
  // every trade-check market, Nov 17 to Dec 17, at today's live test (cushion 1.22, likely line 0.6%, no big dip, path not too
  // straight), $60 at the 250-dollar order-book price plus half a cent: 95-96c won 94 of 96 (+$0.86 a trade), 96-97c 107 of 107
  // (+$1.51), 97-98c 87 of 87 (+$0.95), against 93-95c 157 of 160 (+$1.84). pbMax is now the setting (paper and live, each its
  // own; 95c until changed) for these playbooks' ceiling, the order limit they hold to, and the passes record. Maximum price
  // still applies on top.
  const PBX = Math.min(0.99, Math.max(0.9, Number(K?.pbMax) || 0.95));
  const CZ = Math.max(1, Number(K?.chkZ) || 1);
  // MC 2026-11-30 Mitchell: "can you make claudes pick, likely line clear a rule please". Not a new playbook: later watched is
  // wired by name in a dozen places (its later buys, their margin, the sub accounts' copies), and a second one would mean a second
  // copy of each to keep in step. It is a setting beside chkZ, each account's own: chkLk, in percent. With it above 0 a
  // trade-check buy by any Claude's pick playbook also needs the likely line to land that far clear of the target; 0.6 is what
  // the Labs line of that name uses. Later buys keep their own rules. No reading counts as a pass refused while it is on.
  // Off (0) by default: nine days of real trades leaned its way (7 of 9 losing markets were under 0.6%) and that is all.
  // MC 2026-12-11 Mitchell lost a SOL trade-check buy on all six accounts (NO at 92.4c, cushion 1.4, likely line 0.86% clear) whose
  // whole lead came from a drop in the minutes before the check and bounced straight back, and said yes to a rule for it.
  // chkSw, each account's own, off unless switched on: a Claude's pick trade-check buy is passed when all of the lead is new
  // (sw over 1: twenty minutes earlier the coin was on the other side of its target). His live trades Nov 3 to Dec 8 under
  // today's rules: sw 1 or less, 201 trades won 97.5%; over 1, 97 trades won 92.8% and about broke even, 8 of the 12 losses,
  // though the gap only showed in the second half of those weeks. It rides in LK so every Claude's pick filter that has the
  // likely line check has this one too. No sw reading lets the trade through: a missing number is not a new lead. Later buys
  // are untouched (the same split on later buys found nothing: 23 of 24 won). The Labs line cpsw is this rule on paper.
  const CSW = !!(+K?.chkSw), SWOK = t => swPass(K, t.sw, t.px, t.lk);
  const LONE = !!(+K?.chkLone), CLK = Math.max(0, Number(K?.chkLk) || 0) / 100, LK = t => coinZOk(K, t.c, t.z, t.sd ?? t.side) && lkPass(K, t.lk, t.z) && SWOK(t) && gapOk(K, t) && (t.c == null || sprOk(K, t)) && !(LONE && t.lone);   // MC 2026-12-19 t.lone: set only on trade-check readings (loneOf)
  return [
    { id: 'rule', name: 'The rule', desc: `Every 90¢+ leader at 10 minutes left, $${K.sizeUsd} a trade.`, color: '#4CC9F0', filter: () => true },
    { id: 'no95', name: 'Skip 95¢ and up', desc: 'Only buys between 90¢ and 94¢. Over 4 months the 95¢+ trades made nothing but still lost the full stake in bad windows.', color: '#F8961E', filter: t => t.px < 0.95 },
    { id: 'six', name: '6 or more coins', desc: 'Only trades windows where at least 6 of the 9 coins qualify. Those windows won 96% in the replay with half the drawdown.', color: '#43AA8B', filter: t => t.win >= 6 },
    { id: 'vol', name: 'Margin vs volatility', desc: 'Skips when the coin is less than one expected 10-minute move past its target, judged by its last hour on Coinbase.', color: '#F72585', filter: t => t.z == null ? null : t.z >= 1 },
    { id: 'pct', name: 'Size follows the bank', desc: `Stakes 5% of the bank instead of a fixed $${K.sizeUsd}, so bets shrink after losses and grow after wins.`, color: '#4361EE', filter: () => true, size: b => Math.max(5, Math.round(b * 0.05)) },
    // MC 2026-11-08 Kelly lab. Win chance per price band (90-91, 92-93, 94-95, 96-99c) comes only from trades already settled
    // before the entry, shrunk toward break-even by 40 make-believe break-even trades, so a thin or lucky band can't size up.
    // Kelly fraction f = (q - c) / (1 - c) with c = price plus fee per contract. Stake is a quarter of f times the bank, split
    // across the coins bought in the same window (they win and lose together), at most 5% of the bank, at least $5.
    // f at or below zero means no edge at that price, so it skips. Tried full Kelly first: 10%+ stakes at 92c, one bad window
    // would take a third of the bank.
    // MC 2026-11-09 Your mix: two filters at once, both set in Paper settings. Coins on the same side counts the coins in the
    // window whose leader is on this trade's side (YES or NO), not every coin that qualified, since a window split 3 YES and
    // 3 NO is not the same bet as 6 all one way. 100c as the price cap means no cap.
    // MC 2026-11-09 Your mix grew into a builder: any of the filters (same-side coins, price cap, volatility check) plus a
    // sizing choice (fixed, % of bank, quarter Kelly), so two playbooks can run as one. Was only same-side plus price cap,
    // which couldn't pair skip-95 with size-follows-the-bank. 1 coin and 100c turn those two filters off.
    { id: 'mix', name: 'Your mix', desc: mixDesc(K), color: '#D4A373',
      filter: t => { const sz = K.mixSize || 'fixed'; // MC 2026-11-09 upper bound too: 6+ coins agreeing is usually one market-wide move, so a range like 3 to 5 can be tested
        if (!(t.px < (K.mixMaxPx ?? 0.95)) || (t.same ?? 0) < (K.mixSame ?? 3) || (t.same ?? 0) > (K.mixSameMax ?? 9)) return false;
        if (K.mixVol && t.z == null) return null; if (K.mixVol && t.z < 1) return false;
        if (sz === 'kelly') return t.kf == null ? null : t.kf > 0; return true; },
      size: (K.mixSize || 'fixed') === 'fixed' ? undefined : (K.mixSize === 'kelly' ? (b, t) => Math.max(5, Math.min(b * 0.05, b * 0.25 * (t?.kf || 0) / Math.max(1, t?.win || 1)))
        // MC 2026-11-09 ratchet: the stake only steps up on banked profit at a new bank high, and drops back to the base size the
        // moment the bank is under its high. Wins compound slowly, a loss shrinks the bet at once. S carries the bank's high and start.
        : K.mixSize === 'ratchet' ? (b, t, S) => { const base = K.sizeUsd, hi = S?.peak ?? b, st = S?.start ?? K.startUsd; return b + 0.005 < hi ? base : base + (K.ratchetAdd ?? 10) * Math.max(0, Math.floor((hi - st) / (K.ratchetEvery ?? 200))); }
        : b => Math.max(5, Math.round(b * (K.mixPct ?? 5) / 100))) },
    { id: 'kelly', name: 'Kelly sizing', desc: 'Sizes each bet by the Kelly criterion from the win rate already seen at that price, at a quarter of Kelly, split across the coins in the window. Skips prices with no proven edge.', color: '#ADB5BD', filter: t => t.kf == null ? null : t.kf > 0, size: (b, t) => Math.max(5, Math.min(b * 0.05, b * 0.25 * (t?.kf || 0) / Math.max(1, t?.win || 1))) },
    // MC 2026-11-10 Beats the market: turns the volatility reading into a win probability (normal model, ten minutes to go with
    // the 60-second settlement average) and only buys when that probability beats Kalshi's price plus the fee plus 1 cent. The
    // volatility lab asks "far enough past the target?"; this asks "is the market underpricing it?", so the bar rises with the price.
    { id: 'vol2', name: 'Margin vs volatility v2', desc: 'Skips a coin that is less than one typical 10-minute move past its target at the trade check. The typical move is measured directly, from every 10-minute price change on Coinbase over the last 5 hours, instead of being scaled up from 1-minute moves (which overstated it and skipped trades that kept winning).', color: '#9D4EDD', filter: t => t.z10 == null ? null : t.z10 >= 1 },
    { id: 'edge', name: 'Beats the market', desc: 'Only buys when our win chance, from the coin\'s volatility and how far it is past the target, beats Kalshi\'s price plus the fee and a cent.', color: '#06D6A0', filter: t => t.z == null ? null : winP(t.z) >= t.px + 0.07 * t.px * (1 - t.px) + 0.01 },
    { id: 'edge2', name: 'Beats the market v2', desc: 'Beats the market with two more checks: volatility is the larger of the last hour and the last 15 minutes, and a coin sliding back toward its target in the last 5 minutes has half that slide taken off its margin.', color: '#90BE6D', filter: t => t.z2 == null ? null : winP(t.z2) >= t.px + 0.07 * t.px * (1 - t.px) + 0.01 },
    // MC 2026-11-10 Margin vs volatility with the 95c cap, as one named playbook. It existed only as a Backtest row and as a
    // Your mix recipe (volatility on, cap 95, then switch the playbook to Your mix), which was three steps and easy to half do.
    // In the four-month backtest it gave the most profit per dollar of worst drop of anything tested.
    { id: 'mv95', name: 'Margin vs volatility, under 95¢', desc: 'Margin vs volatility, and it also skips anything priced 95¢ or more. Those contracts pay the least for the same risk. In the four-month backtest this kept nearly all of the profit with a smaller worst drop and no losing month.', color: '#FFD60A', filter: t => t.z == null ? null : t.z >= 1 && t.px < 0.95 },
    // MC 2026-11-12 the four-month research put the price cap at 96c, not 95c: 95.0 to 95.9c still paid after fees once the
    // volatility check passed, and only 96c and up lost. Added beside the 95c playbook instead of changing it, so nobody's
    // live playbook changes under them. $41.60 a day at $50 a trade in the history against $33 for the plain rule.
    { id: 'mv96', name: 'Margin vs volatility, under 96¢', desc: 'Margin vs volatility, and it also skips anything priced 96¢ or more. In the four-month history the 95¢ trades still paid after fees once the coin was clear of its target, and only 96¢ and up lost. The most profit per trade of the playbooks tested: about 40% fewer trades than the plain rule and more profit.', color: '#F4A261', filter: t => t.z == null ? null : t.z >= 1 && t.px < 0.96 },
    // MC 2026-11-14 asked whether Margin vs volatility under 95c could be made safer on wins. Tested on Aug 7 to Nov 9 (4,577 of its
    // trades, $50 each, split in two halves): losses look almost the same as wins on every reading we keep (1.41 moves clear
    // against 1.48, learned chance 93.7% against 94.0%), so every filter trades profit for safety. Tried and dropped: the 10-minute
    // check on top (less profit, more red days), price sliding back (no effect), volatility picking up (worse), coins on the same
    // side (helped one half, hurt the other). These two held up on both halves. Learned agreeing kept 82% of the profit with
    // $1.20 a trade against $0.93 and a smaller worst day; 1.5 moves kept about half the profit and cut the worst day almost in half.
    { id: 'mvl', name: 'Margin vs volatility + Learned', desc: 'Margin vs volatility under 95¢, and only when the self-learning model also gives the trade a better chance than Kalshi\'s price plus the fee and a cent. Two separate checks have to agree. In the history it kept about 80% of the profit on about 60% of the trades, with more profit per trade and a smaller worst day.', color: '#B5179E', filter: t => t.z == null || t.pl == null ? null : t.z >= 1 && t.px < 0.95 && t.pl >= t.px + 0.07 * t.px * (1 - t.px) + 0.01 },
    // MC 2026-11-15 Mitchell's rule, named by him. First version: Margin vs volatility under 95c, and the trend line and the
    // likely line both had to finish on our side at the trade check. Tested the same day on every market from Sep 6 to Nov 15
    // (4,673 Margin vs volatility trades): the likely line never vetoed a trade, the trend line vetoed 400 that won 94.5% and
    // made more per trade than the ones it kept, and a shrinking lead was no warning either. What did hold in both halves of
    // that stretch: a lead of 1.5 moves, and skipping lone leaders (with fewer than 3 coins leading the same way those trades
    // lost money in both halves). Together: 95.4% won, $1.18 a trade against $0.81, 58 losses against 278, the worst day and
    // the deepest drop about half as deep, on about a quarter of the trades and 40% of the profit. Rebuilt on those two checks
    // at his say-so. The two lines stay on the charts and are still recorded on every trade (tl, lk) for later tests.
    { id: 'mvai', name: 'Margin vs volatility (AI checked)', desc: 'Margin vs volatility under 95¢ with two extra checks that held up in testing: the coin must be at least 1.5 normal 10-minute moves past its target, and at least 3 coins must be leading the same way in that window. Far fewer trades (about 18 a day in the test), fewer losses and shallower bad days, and less profit in total.', color: '#4CC9F0', filter: t => t.z == null ? null : t.z >= 1.5 && t.px < 0.95 && t.same >= 3 },
    // MC 2026-11-16 from Mitchell's ask to find a pattern in the last 4 days of automatic trades. Rebuilt from Kalshi's public data:
    // Nov 12 to 16 the live playbook won 89.7% and lost $396 at $50 a trade. Coins whose lead was mostly new (20 minutes before the
    // trade check they were on the other side of the target by at least half of what they now lead by, sw >= 1.5) won 83% and lost
    // $4.95 a trade; over Sep 6 to Nov 15 the same group made $0.41 a trade against $0.94 for the rest, and leaving it out helped
    // in both halves of that stretch ($0.95 and $0.94 a trade). It cut the 4-day loss to $129; it does not make that stretch pay.
    { id: 'mvsw', name: 'Margin vs volatility, no late swing', desc: 'Margin vs volatility under 95¢, skipping coins whose lead is mostly new: 20 minutes before the trade check they were on the other side of the target by at least half of what they now lead by. In testing those swung back more often than the rest.', color: '#8AC926', filter: t => t.z == null || t.sw == null ? null : t.z >= 1 && t.px < 0.95 && t.sw < 1.5 },
    // MC 2026-11-16 Mitchell asked for the chart-shape version as its own playbook, next to "no late swing". In the same test it made
    // $0.95 a trade against $0.59 for the live playbook ($0.90 and $1.01 in the two halves, $0.99 over the last four weeks), more
    // in total on 30% fewer trades, with the worst day about half as deep. Cut-offs picked by looking at five groups, so expect less.
    // MC 2026-11-16 asked for the best setup as one playbook, after Steven's idea of trading only when several playbooks agree
    // (they all judge the same trade, so agreeing came out as roughly chart checked). Walk-forward on Sep 9 to Nov 16: 160
    // threshold mixes were scored on the first half and the pick tested on the unseen second half. Most mixes didn't carry over
    // (per-trade result on the two halves was uncorrelated), but one thing did, and smoothly: how straight the last 15 minutes
    // were. Under 0.70 held $1.18 then $1.20 a trade; the trades it skips lost money. Depth is kept as a loose guard (2 moves, was
    // 1.7). Both halves over $1 a trade, every week green, $1.17 a trade against $1.03 for chart checked and $0.66 for under 95c.
    // Tried and dropped: a higher moves bar, a pack count, a 91c floor, coin and hour picks; each looked good on one half only.
    { id: 'cpk', name: "Prime pick", desc: 'The best setup found in testing, as one playbook. Buys leaders under 95¢ that are at least one usual move clear of their target, and skips two chart shapes: a last 15 minutes that ran in a near-straight line (a stricter bar than chart checked), and a coin that was 2 or more usual moves on the wrong side of its target in the last 30 minutes.', color: '#C792EA', filter: t => t.z == null || t.dp == null || t.r2 == null ? null : t.z >= CZ - 1e-9 && LK(t) && t.px < PBX && t.dp > -2 && t.r2 < 0.7 },
    { id: 'mvcc', name: 'Margin vs volatility, chart checked', desc: 'Margin vs volatility under 95¢, skipping two chart shapes that tended to snap back in testing: a coin that was 1.7 or more usual moves on the wrong side of its target in the last 30 minutes, and a coin whose last 15 minutes were a near-straight run.', color: '#FF7F50', filter: t => t.z == null || t.dp == null || t.r2 == null ? null : t.z >= 1 && t.px < 0.95 && t.dp > -1.7 && t.r2 < 0.81 },
    // MC 2026-11-16 Mitchell's own hand-buy pattern, named by him. His live hand buys Nov 15 to 16 (63 on Main, 84% won, +$163)
    // won 95% (+$379) in windows where every coin he bought went the same way and 55% (-$216) where he bought both sides. His best
    // money was 60c to 90c with 8 to 12 minutes left; after 9 PM and HYPE were where it went wrong. Fitted on those 63 trades, so
    // Labs only (ep) until it shows something on trades it has not seen. Runs on its own rows: leaders at 60c to 90c at the trade
    // check, which the paper and live price bands never see. same = coins led on this side at 60c or more, this one included.
    // MC 2026-11-18 his idea: buy a leader in the last 30 seconds when it still pays $3 to $5 on $50 (about 91c to 94c). Tested on
    // Kalshi's own trade records first (research/lastsec.mjs, 8 coins, Aug 20 to Nov 18): where a leader last traded at
    // 90.5c to 94.5c before 30 seconds left it won 95.3% (it needs 93.2%), and where someone bought one at that price inside
    // the last 30 seconds it won 97.9%. One coin's older records (BTC, Dec to Feb) lost at 84.5%, and August was weak, so it
    // is not settled. Trade records cannot say what was on offer at the moment the tracker would look, so this playbook
    // answers that with its own read of every order book at 30 seconds left (lastLook) and a paper buy when $50 fits.
    // Labs only; ep keeps it out of the paper and live pickers the same way Early pack is kept out.
    { id: 'ls30', name: 'Last 30 seconds', ep: true, ls: true, desc: 'Reads every coin\'s order book 30 seconds before the close and buys the leader when $50 of it can be had at 90.5¢ to 94.5¢, a price that pays about $3 to $5. Kalshi\'s trade records say those leaders won more often than the price implies in the last three months, but not in older records, so this runs in Labs only to see what was really on offer.', color: '#00B4D8', filter: t => t.px >= LS_LO && t.px <= LS_HI },
    // MC 2026-12-15 Mitchell: "buying the dip", from a HYPE he bought by hand at 90c that went to 96c. Tested on 30 days of the
    // tracker's own minute paths, leaders at 89c to 96c at the trade check, a $60 buy at the dipped ask plus 1c, held to the close.
    // Any dip bought blind loses (5c or more: 886 buys won 80.9% at 82.1c; the win rate falls as far as the price). What held up
    // is a dip of 8c or more where the coin had not given ground (still 80%+ of the margin over its target it had at the check):
    // 164 buys won 85.4% at 79.8c, +$3.42 each, positive in each third of the month and with 2c more charged for the fill. Where
    // the margin had shrunk: 511 buys won 73.8%, -$4.05 each. One reading a minute and a thin sample, so Labs only. The rows are
    // built from the saved paths once a market settles (dipFill) and go back as far as the paths do.
    { id: 'dip8', name: 'Dip buy, coin holding', ep: true, dip: true, desc: `After the trade check, a leader that was ${cts(K.minAsk ?? 0.9)}¢ to ${cts(K.maxAsk ?? 0.96)}¢ at the check is bought when its price has dropped 8¢ or more with 3 minutes or more left, but only if the coin still has at least 80% of the margin over its target that it had at the check: the price dipped and the coin did not. Bought at the dipped ask plus 1¢ and held to the close. Read once a minute from the saved price paths, so the real fill could differ. Priced at the dip whatever the accounts setting: there is no order book saved for the moment of a dip, and several accounts buying a fast dip would likely pay a little more. Labs only.`, color: '#00F5D4', filter: t => t.a0 >= (K.minAsk ?? 0.9) - 1e-9 && t.a0 <= (K.maxAsk ?? 0.99) + 1e-9 },
    // MC 2026-12-16 the Strong cushion later buy as a Labs line (rule and test at SC). Before the tracker's own log begins (Dec 16,
    // real order book) the line is filled from the saved minute paths at the minute's ask plus 1c (scFill), as far back as they go.
    // MC 2026-12-17 Reading charts, three lines (rule and test at RCR). Before the tracker's own log begins the lines are filled from
    // rc-seed.js, Aug 21 to Dec 17, at Kalshi's quoted minute ask plus 0.5c.
    // MC 2026-12-18 Learned v2, two lines (dash/learn2.js): every pick, and the picks Claude's pick did not take at the trade check
    { id: 'l2', name: 'Learned v2', ep: true, l2: true, desc: 'The self-learning model, retrained every morning on the last 120 days of markets. Each minute from 13 to 3 minutes left it reads every coin whose leader is 85¢ to 96.5¢ and buys when its chance is at least 98% and 2 points over the price. Its history is walk-forward: every week scored by a model that had never seen it (Sep 18 to Dec 17: 2,502 picks, 97.4% won, about +$1,200 at $60 and 1¢ slippage). From Dec 18 the tracker logs it at the real order book. Labs only.', color: '#C77DFF', filter: () => true },
    { id: 'l2x', name: 'Learned v2, besides Prime pick', ep: true, l2: true, desc: 'The Learned v2 picks on markets Prime pick did not buy at the trade check (by your paper settings): what the model adds on top of what you already run. In the walk-forward test, adding these to Prime pick made money every month from September to December.', color: '#9D4EDD', filter: t => t.cp ? null : true },
    // MC 2026-12-18 Mitchell: in a window where all 9 coins lean the same way and Claude's pick takes some, does buying the rest pay?
    // All 9 won together in 70% of such windows, and buying every coin lost money where the cheapest was under 70c. What held in
    // both halves of 46 days: when 2 or more coins pass Claude's pick (paper's settings) and all 9 lean one way, also buy the other
    // leaders at 85c or more at the trade check (288 buys, 98.3% won). He then asked about adding the coins that only reach 85c
    // after the check: 48 buys at the first minute a leader sat at 85c to 97c with 3+ minutes left won 95.8%, positive in both
    // halves but a small set, so it is its own line on top. Built from the tracker's own records (every coin led at 60c or more,
    // kept since Nov 16, with minute prices after the check), priced at the order book at the check or the minute's ask plus half
    // a cent later. Labs only.
    { id: 'swa', name: 'Market sweep: 2+ pass, all 9 agree, buy the 85¢+ rest', ep: true, swp: true, desc: 'At the trade check, when 2 or more coins pass Prime pick (paper\'s settings) and all 9 coins lean the same way, this also buys every other leader priced 85¢ or more. Only the extra coins are counted here, not the Prime pick buys. In 46 days of the tracker\'s records: 288 extra buys, 98.3% won, positive in both halves. These buys move together: a window that turns can lose several at once. Labs only.', color: '#06D6A0', filter: t => t.sk === 'a' },
    { id: 'swc', name: 'Market sweep, 89¢ and up (with later coins)', ep: true, swp: true, desc: 'Market sweep with the later coins, buying only extras at 89¢ or more (the Market sweep least price setting at 89). The two losses in the 85¢ lines were bought under 89¢, but at 89¢ and up two others came through (ZEC 91.6¢ Dec 6, HYPE 90.5¢ Dec 18) that the 85¢ lines had skipped on their daily limits. Labs only.', color: '#2EC4B6', filter: t => (t.sk === 'a' || t.sk === 'b') && t.px >= 0.89 - 1e-9 },
    { id: 'swb', name: 'Market sweep + later 85¢ coins', ep: true, swp: true, desc: 'Market sweep, plus the coins in those same windows that were under 85¢ at the trade check and reached 85¢ to 97¢ later, bought the first minute they did with 3 or more minutes left. The later part alone: 48 buys, 95.8% won in testing, a small set. Labs only.', color: '#118AB2', filter: t => t.sk === 'a' || t.sk === 'b' },
    { id: 'rca', name: 'Reading charts: MACD cross breakout', ep: true, rc: true, desc: 'Leader at 75¢ to 88¢ with 8 to 3 minutes left, a cushion of 1 or more, the price broken 3 or more wobbles past its 15-minute trend line, and MACD crossing its way that minute. In the test (Aug 21 to Dec 17) 160 buys won 93.8% at about 84¢, about +$5.90 a trade at $60, steady in both halves. About one a day. From Dec 17 it is priced at the real order book; before that it is filled from the quoted minute prices, so the early part is an estimate. Labs only.', color: '#FFB703', filter: t => t.rk === 'a' ? true : null },
    { id: 'rcb', name: 'Reading charts: early breakout, 60¢ to 75¢', ep: true, rc: true, desc: 'Leader at 60¢ to 75¢ with 13 to 8 minutes left, a cushion of 1 or more, the price broken 2 or more wobbles past a trend line heading its way, MACD on its side and rising, and the likely line on its side. In the test 226 buys won 80.5% at about 71¢, about +$6.35 a trade at $60. A loss costs the whole $60 and comes about one buy in five, so losing days are normal. Labs only.', color: '#FB8500', filter: t => t.rk === 'b' ? true : null },
    { id: 'rcc', name: 'Reading charts: reversal breakout', ep: true, rc: true, desc: 'Leader at 88¢ to 97¢ with 13 to 3 minutes left, a cushion of 2 or more, and the price broken 2 or more wobbles back through a trend line that had been heading against it (the coin turned and broke out). In the test 804 buys won 97.3% at about 94¢, about +$1.44 a trade at $60. Many of these are markets Prime pick or Full Signal also take. Labs only.', color: '#8ECAE6', filter: t => t.rk === 'c' ? true : null },
    { id: 'scl', name: 'Strong cushion, later buy', ep: true, scl: true, desc: 'A coin whose cushion at the trade check was 2.0 or more is bought the first time its price sits at 90¢ to 96¢ with 2.5 to 7.5 minutes left. One buy a market, whether or not the trade check took it too. From Dec 16 it is priced at the real order book; before that the line is filled in from the saved minute prices plus 1¢, so the early part is an estimate. At 95¢ it needs about 96% to break even. Its paper test and live switch are on the Paper header card and in Live settings.', color: '#7DF9FF', filter: () => true },
    // MC 2026-11-18 asked for both after two 90-day pulls on the public repo (research/early.mjs, every market's leader and
    // Claude's pick's readings minute by minute, quoted prices, $50, fees in). Early buy: buying the first minute Claude's pick
    // passed did worse than waiting (5,981 trades, +$0.52 each, against 3,579 at +$0.95 at the check), because coins that
    // passed early with a thin cushion fell out by the check. Holding early buys to a cushion of 1.5 at minute 3 or 4 made
    // the most (4,536 trades, +$4,453, ahead in both halves of the stretch); 2 and 2.5 won more often on far fewer trades.
    // Later watched: coins the check passed on that pass afterwards made +$0.47 each over 9,826 buys, and the first minute
    // after the check lost money, so it starts at 8 minutes left. Both are Labs only: these rows are what the order book
    // really offered for $50 at that moment (scanPbRead), kept in kxr.
    { id: 'cpe', name: "Prime pick, early buy", x: 'e', desc: "Prime pick with one change: at minute 3 or 4 of the window it buys a coin that already passes and is at least 1.5 usual moves clear of its target, at the price the order book gives for $50. Any coin not bought early gets the normal test at the trade check. In 90 days of quoted prices this made about 30% more than waiting. Labs only for now, to see what the real order book offers. Before the evening of Nov 18 (back to Nov 2) its early and later buys are rebuilt from Kalshi's one-minute history at quoted prices; from then on they are what the order book really offered.", color: '#64DFDF', filter: t => t.x ? true : (t.z == null || t.dp == null || t.r2 == null ? null : t.z >= CZ - 1e-9 && LK(t) && t.px < PBX && t.dp > -2 && t.r2 < 0.7) },
    { id: 'cpl', name: "Prime pick, later watched", x: 'y', run: true, desc: "Prime pick at the trade check, plus coins it passed on: from 8 minutes left down to 4 it buys one the first minute it passes the same test. In 90 days of quoted prices the extra buys won 94% and made about half as much per trade as a trade-check buy. Paper takes the later buys whenever this is its playbook. Live takes them only with \"Buy later-watched coins\" turned on in Live settings; without it, live trades this exactly like Prime pick. Labs scores its later buys with your paper settings (least cushion, margin inside every line, crowd rule), so changing them rescores the whole line. Before the evening of Nov 18 (back to Nov 2) its early and later buys are rebuilt from Kalshi's one-minute history at quoted prices; from then on they are what the order book really offered.", color: '#B8F2A0', filter: t => t.x ? true : (t.z == null || t.dp == null || t.r2 == null ? null : t.z >= CZ - 1e-9 && LK(t) && t.px < PBX && t.dp > -2 && t.r2 < 0.7) },
    // MC 2026-11-18 asked to find what the losing later buys had in common, keeping the number of trades. Out of 32 readings on
    // 8,341 later buys (90 days), one held in all three 30-day stretches: a later buy made while the other coins leaning the same
    // way already averaged more than 1.5 moves clear lost money (1,042 buys, 91.7% won, -$0.81 each; the rest 94.6%, +$0.84).
    // The coin is the straggler of a move that has already run. Tried and dropped: cushion or price rising into the buy, path
    // shape, hour, weekday, Bitcoin's direction, an earlier lead in the window; none held across the stretches. A model on all
    // 32 readings, scored on trades it had not seen, got the same answer and no further. It did not show at the trade check.
    // Shipped as a setting (lateCrowd, on unless turned off) and as this lab beside the plain one.
    { id: 'cph', name: "Prime pick, high confidence", x: 'h', run: true, desc: "Prime pick, only on coins at least 1.75 usual moves clear of their target, at the trade check and after it. Later buys (8 to 4 minutes left) also need room inside every line (cushion 1.75+, dip above -1.8, straightness under 0.5) and are never the straggler of a crowded move. Far fewer trades, each surer: in 90 days of quoted prices about 7 a day, 97.2% won, about $2.00 each at $50. Live takes the later buys only with \"Buy later-watched coins\" on. Before the evening of Nov 19 its later buys are rebuilt from Kalshi's one-minute history at quoted prices.", color: '#FFB86B', filter: t => t.x ? true : (t.z == null || t.dp == null || t.r2 == null ? null : t.z >= Math.max(HC_Z, CZ) - 1e-9 && LK(t) && t.px < PBX && t.dp > -2 && t.r2 < 0.7) },
    { id: 'cpn', name: "Prime pick, later watched, no stragglers", x: 'l', desc: "Later watched, minus one kind of later buy: a coin that only just qualifies while the other coins leaning the same way are already far past their targets (more than 1.5 moves clear on average). Those stragglers lost money in 90 days of quoted prices; skipping them kept 88% of the later buys and made more in total. Labs only: it is the same playbook as later watched with the \"Skip later buys that trail a crowded move\" setting on. Before the evening of Nov 18 (back to Nov 2) its early and later buys are rebuilt from Kalshi's one-minute history at quoted prices; from then on they are what the order book really offered.", color: '#F4B8E4', filter: t => t.x ? (t.cz != null && t.cz > XC_Z ? false : true) : (t.z == null || t.dp == null || t.r2 == null ? null : t.z >= CZ - 1e-9 && LK(t) && t.px < PBX && t.dp > -2 && t.r2 < 0.7) },
    { id: 'epk', name: 'Early pack', ep: true, desc: 'Buys the leader early and cheaper: 60¢ to 90¢ at the trade check (10 minutes left), only when at least 3 coins are leading the same way, before 9 PM ET, and never HYPE. Built from your own winning hand buys. Labs only for now; the paper and live price bands start higher.', color: '#F15BB5', filter: t => t.hr == null ? null : t.px >= EP_LO && t.px < EP_HI && t.same >= 3 && t.hr < 21 && t.coin !== 'HYPE' },
    // MC 2026-11-25 the BTC catch-up test as a lab line (note at bcLook). Its own picks only, never the trade check's, so it
    // cannot be picked for paper or live (bc keeps it out of the pickers the way ep does for Early pack).
    // MC 2026-11-27 Mitchell, after a 9-of-9, cushion 1.8 NEAR buy that only missed losing because the order did not fill: "any way
    // to prevent that one or just losses come with the game". On his live export (Nov 19 to 27, 162 trade-check markets, 9 lost)
    // cushion, lead share, wrong-side dip, straightness and the trend line all came out as noise. The one reading with a lean was
    // where the likely line lands: 0.6% or more clear of the target lost 2 of 79 markets, under that 7 of 83. Nine losses is far
    // too few to trust and the 0.6% was picked off the same data, so this is a Labs line only, to be watched going forward.
    // Not the Nov 15 test (see mvai above): that asked only whether the likely line finished on our side, which never vetoed
    // anything. This asks for room. Later buys are Claude's pick, later watched's own, untouched; a coin that fails only this
    // floor at the trade check is skipped for the window.
    // MC 2026-12-04 with the likely line floor set in paper settings, Claude's pick, later watched already carries it, so this line
    // came out identical to it (+$800.78 both) and compared nothing. While the floor is on, this line runs the same playbook
    // without it instead, so the gap between the two is what the floor is worth. Off, it is the fixed 0.6% test as before.
    // MC 2026-12-09 Mitchell, with the paper floor on and only the "no likely line check" line to look at: "i want a lab FOR likely
    // line check". The line with the check was his playbook's own, which does not say so in its name. cplk is the check as a line
    // of its own, fixed at 0.6% whatever the paper floor is, so it stays put if the floor is moved or switched off. While the
    // paper floor is 0.6 it runs level with Claude's pick, later watched, which is the point: one says with, one says without.
    ...(CLK > 0 ? [{ id: 'cplk', name: "Prime pick, later watched, likely line 0.6% clear", x: 'y', desc: `Prime pick, later watched, with the likely line check at the trade check: a buy needs the likely line to land at least 0.6% on the winning side of the target. Fixed at 0.6% whatever your paper floor is (${(CLK * 100).toFixed(2)}% now), so it runs level with your playbook's line while the two match. Later buys are unchanged. Labs only.`, color: '#FFD166', filter: t => t.x ? true : (t.z == null || t.dp == null || t.r2 == null ? null : t.z >= CZ - 1e-9 && t.lk != null && t.lk >= 0.006 - 1e-12 && t.px < PBX && t.dp > -2 && t.r2 < 0.7) }] : []),
    ...(CLK > 0 ? [{ id: 'cpll', name: "Prime pick, later watched, no likely line check", x: 'y', desc: `The same as Prime pick, later watched, but without your likely line floor (${(CLK * 100).toFixed(2)}% in paper settings) at the trade check, so you can see what the floor is doing. Labs only.`, color: '#06D6A0', filter: t => t.x ? true : (t.z == null || t.dp == null || t.r2 == null ? null : t.z >= CZ - 1e-9 && t.px < PBX && t.dp > -2 && t.r2 < 0.7) }] : [{ id: 'cpll', name: "Prime pick, likely line clear", x: 'y', desc: "A test, Labs only. Prime pick, later watched, but a trade-check buy also needs the likely line (the path from the last few minutes, eased off toward the close) to land at least 0.6% clear of the target. Later buys are unchanged. On nine days of real trades the buys under that mark held 7 of the 9 losing markets, but nine losses is too few to prove anything and the 0.6% was chosen from those same trades, so the line before Nov 27 flatters it. Watch how it does from here against Prime pick, later watched.", color: '#7FD1AE', filter: t => t.x ? true : (t.z == null || t.dp == null || t.r2 == null || t.lk == null ? null : t.z >= CZ - 1e-9 && t.px < PBX && t.dp > -2 && t.r2 < 0.7 && t.lk >= 0.006)}]),
    // MC 2026-12-08 Mitchell asked what else was worth looking at in the trades. Run through today's rules (likely line 0.6 on
    // Claude's pick and on Full Signal picks), 298 live trades Nov 3 to Dec 8 won 96%. Split by how much of the lead was new
    // (sw: over 1 means the coin sat on the other side of its target 20 minutes before): 1 or less, 201 trades won 97.5%, about
    // +$520 at $50; over 1, 97 trades won 92.8%, about +$16, with 8 of the 12 losses. But in the first half of those weeks the
    // over-1 trades won 98%, so it is a Labs line to watch and not a rule. Same as Claude's pick, later watched, except a
    // trade-check buy also needs sw at 1 or less. Later buys untouched. Not mvsw above: that cuts at 1.5 on a different playbook.
    // MC 2026-12-19 Mitchell's 10:20 AM ZEC NO at 92.5c lost by 0.009% when all nine coins turned up in the last 90 seconds. Of the 8
    // losses on his live rule in 30 days (316 trades), it and SOL on Dec 11 were alike: the only coin passing, the other coins'
    // leaders averaging under 80c, the trend line just on the wrong side, a choppy path. That shape was 15 trades with 2 lost
    // (net -$60 at $60) but was found from those two losses, so it goes in Labs to see whether it keeps catching them. Labs only.
    { id: 'cplw', name: "Prime pick, later watched, skip a lone turn", x: 'y', desc: "A test, Labs only. Prime pick, later watched, but a trade-check buy is passed when it is the only coin in its window passing, the other coins' leaders average under 80¢ on the same side, and the 20-minute trend line ends on the wrong side of the target. Two of the last 8 losses looked like that (ZEC Dec 19, SOL Dec 11), in 15 trades over 30 days; it was found from those two losses, so this line is here to see if it keeps catching losses on new days.", color: '#FF9F1C', filter: t => { if (t.x) return true; if (t.z == null || t.dp == null || t.r2 == null) return null; if (!(t.z >= CZ - 1e-9 && LK(t) && t.px < PBX && t.dp > -2 && t.r2 < 0.7)) return false;
      const g = LAB_WIN.get(t.close); if (!g || !(t.tl < 0)) return true; const pr = g.filter(r => r.coin !== t.coin && r.side === t.side), pm = pr.length ? pr.reduce((a2, r) => a2 + r.px, 0) / pr.length : 1;
      const np = g.filter(r => r.z != null && r.dp != null && r.r2 != null && r.z >= CZ - 1e-9 && LK(r) && r.px < PBX && r.dp > -2 && r.r2 < 0.7).length; return !(np <= 1 && pm < 0.8); } },
    { id: 'cpsw', name: "Prime pick, later watched, lead not new", x: 'y', desc: "A test, Labs only. Prime pick, later watched, but a trade-check buy is passed when the whole lead is new: 20 minutes earlier the coin was on the other side of its target. Later buys are unchanged. On live trades Nov 3 to Dec 8 under today's rules, buys like that won 92.8% and about broke even, while the rest won 97.5%. The gap only showed in the second half of those weeks, so this line is here to see whether it lasts.", color: '#E0AAFF', filter: t => t.x ? true : (t.z == null || t.dp == null || t.r2 == null || t.sw == null ? null : t.z >= CZ - 1e-9 && LK(t) && t.px < PBX && t.dp > -2 && t.r2 < 0.7 && t.sw <= 1) },
    { id: 'btcu', name: 'BTC catch-up', bc: true, desc: 'A test, Labs only. When five or more other coins are at 85¢ or better on one side and BTC leans the same way but is still 80¢ to under 85¢ (cushion 0.6 or more, 7.5 to 8.5 minutes left: from Dec 16, after the later picks lost too often; the whole line is on that rule), it buys BTC. One buy a market. From Nov 25 it is priced at the real order book; before that the line is filled in from quoted prices, and before Nov 19 those quotes were estimated, so the early part flatters it. It needs about 84% to break even.', color: '#F7931A', filter: () => true },
    { id: 'mv15', name: 'Margin vs volatility, 1.5 moves', desc: 'Margin vs volatility under 95¢ with a higher bar: the coin must be at least 1.5 normal 10-minute moves past its target, not 1. About 40% of the trades and half the profit in the history, but the worst day and the worst drop were both about half as deep, and the win rate went from 94.2% to 95.2%.', color: '#80FFDB', filter: t => t.z == null ? null : t.z >= 1.5 && t.px < 0.95 },
    // MC 2026-11-10 asked for a rule that is green every day. None exists in the history: of 251 candidate rules with enough trades,
    // none had a second half without a red day, because one loss costs about 15 wins. This is the steadiest that held up when
    // it was picked on the first two months and checked on the last two: at least two typical moves past the target on both
    // measures. 91% green days on the half it was picked on, 89% on the half it had not seen, about 7 trades a day, and roughly
    // a fifth of Margin vs volatility's profit. Steadier, smaller; not safe.
    { id: 'two', name: 'Two moves clear', desc: 'Only buys when the coin is at least two normal 10-minute moves past its target on both volatility measures, twice the bar Margin vs volatility uses. Far fewer trades (about 7 a day) and far fewer losing days: about 9 days in 10 finished green in the four-month history. It earns much less in total. It still has losing days.', color: '#E63946', filter: t => t.z == null || t.z10 == null ? null : t.z >= 2 && t.z10 >= 2 },
    // MC 2026-11-10 second look. Every coin used to get one look, at 10 minutes left; one that qualified a minute or three later
    // (DOGE at 7:37 PM: under 90c at the mark, 92c with a clear lead soon after) was never considered. This playbook is Margin
    // vs volatility at the mark, plus: each minute after it, down to 4 minutes left, a coin it does not already hold is bought
    // the first time its leader is priced 91c to 95c and is at least one typical 10-minute move past the target on a current
    // price. One entry per market. Paper and Labs only for now: live still places orders at the mark only. There is no history
    // to backtest this on (the four-month data has one snapshot per trade), so Labs is the test.
    { id: 'look2', name: 'Margin vs volatility + second look', late: true, desc: 'Margin vs volatility at the 10-minute mark, plus a second look: every minute after that, until 4 minutes are left, it buys a coin it does not already hold the first time the leader is priced 91¢ to 95¢ and is at least one normal 10-minute move past its target. Paper and Labs only; live still trades at the mark only.', color: '#FFB3C6', filter: t => t.late ? (t.bTaken ? null : true) : t.z == null ? null : t.z >= 1 },
    // MC 2026-11-10 the self-learning playbook. pl is the model's win chance for this trade, frozen at the trade check from that
    // morning's fit (so it has never seen the trade it is judging). Same bar as Beats the market: price + fee + 1 cent.
    { id: 'learn', name: 'Learned (old)', desc: 'Only buys when the self-learning model\'s win chance beats Kalshi\'s price plus the fee plus 1¢. The model refits every morning on every settled trade, starting from four months of history, and is only ever scored on trades it had not seen. See the Learning tab.', color: '#E0AAFF', filter: t => t.pl == null ? null : t.pl >= t.px + 0.07 * t.px * (1 - t.px) + 0.01 },
    // MC 2026-11-11 buys at minute 10 instead of at the mark, and only when the 5-to-10 trend line is with the bet or flat. Labs
    // only (m10Only): it runs on its own minute-10 prices, never on the mark's trades, and can't be picked for paper or live.
    { id: 'tr10', name: 'Wait for the trend', m10Only: true, desc: `Skips the 10-minutes-left buy. At 5 minutes left it buys the leader if it costs ${cts(K.minAsk ?? 0.9)}¢ to 98¢ and the trend line from minute 5 to minute 10 runs with the bet or is flat. Higher prices than the mark, so smaller wins; the question is whether fewer losses make up for it.`, color: '#E9C46A', filter: t => !!t.m10 && t.px >= K.minAsk && t.px <= 0.98 && t.dir >= 0 },
    // MC 2026-11-19 edges the daily search found (research-data/edges/latest.json on the public repo), as paper lines in
    // Labs only. They can't be picked as a playbook here (not in LAB_IDS); a found one that should trade gets built properly.
    ...EDGE_FOUND.filter(e => e.family === 'A' && e.spec?.q === 5).slice(0, 3).map((e, i) => { const sp = e.spec, lt = sp.late;
      return { id: 'fd' + i, found: true, name: `Found edge ${i + 1}${e.kind === 'new' ? ', alongside' : ''}`, color: ['#FFD166', '#06D6A0', '#EF476F'][i], x: lt ? 'f' + i : undefined, run: false,
        desc: `${e.kind === 'new' ? 'Found by the edge search as new trades to run alongside your rule' : 'Found by the edge search as better than your rule'} (${e.at || 'latest search'}): ${e.label}. Paper only, from the tracker's own records, so its line here is the real test.`,
        filter: t => t.x ? true : (t.z == null || t.dp == null || t.r2 == null ? null : t.px >= sp.lo - 1e-9 && t.px < sp.hi - 1e-9 && t.z >= sp.z - 1e-9 && t.dp > sp.dp && t.r2 < sp.r2 && (sp.side === 'both' || t.side === sp.side)) }; }),
    { id: 'all', name: 'All filters together', desc: 'Skip 95¢+, 6 or more coins, and the volatility check, all at once.', color: '#6C757D', filter: t => t.z == null ? null : (t.px < 0.95 && t.win >= 6 && t.z >= 1) },
  ];
}
let EDGE_FOUND = [];   // set from the edge search's latest results (see edgeFetch)
const LAB_IDS = labDefs(PAPER_DEF).map(l => l.id);
// normal CDF (Abramowitz and Stegun 7.1.26 on erf) and the win chance from a z of margin over one 10-minute move; the 60-second
// settlement average trims the effective time to 10 - 2/3 minutes, hence the small scale-up
function Phi(z) { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return z >= 0 ? 0.5 + e / 2 : 0.5 - e / 2; }
function winP(z) { return Phi(z * Math.sqrt(10 / (10 - 2 / 3))); }
const KB = p => p < 0.92 ? 0 : p < 0.94 ? 1 : p < 0.96 ? 2 : 3, K_PRIOR = 40;
const kNew = () => [[0, 0], [0, 0], [0, 0], [0, 0]];
const kAdd = (S, px, won) => { const b = S[KB(px)]; b[0]++; if (won) b[1]++; };
const kOf = (S, px) => { const b = S[KB(px)], c = px + 0.07 * px * (1 - px), q = (b[1] + K_PRIOR * c) / (b[0] + K_PRIOR); return { kq: +q.toFixed(4), kf: +((q - c) / (1 - c)).toFixed(4), kn: b[0] }; };
// A playbook log is [{at, id, by}] in time order; the entry in force at a moment is the last one at or before it, else the rule.
const stratAt = (log, ms) => { let id = 'rule'; for (const e of log || []) { if (e.at <= ms) id = e.id; else break; } return id; };
const stratSince = (log, ms) => { let at = null; for (const e of log || []) { if (e.at <= ms) at = e.at; else break; } return at; };
const coin = s => String(s || '').replace(/^KX|15M$/g, '');
const fee = (p, n) => Math.ceil(0.07 * n * p * (1 - p) * 100 - 1e-9) / 100;
// MC 2026-11-28 Mitchell, looking at "136 passed (118-16)" on Home: "what would this equate to if we didn't pass on all these",
// then "yes add that". What the passed coins would have made if bought: each at its own price at the trade check (the price
// the row was scored at), at the account's trade size, whole contracts, with the fee. Only the ones whose market has settled
// count, the same ones the won-lost pair counts. rows is [price, won]. null when none can be priced, so the page says nothing.
// MC 2026-11-30 Mitchell: "i sold a coin early today, and it marks it as an L but i profited from selling early" (Porsche Fund,
// 1 of 2 won on a +$5.61 day). A trade sold out before the close has result 'sold' and no won flag, because won means the market
// finished on our side and this one was never held to the finish. Every count of wins took a missing flag as a loss. For the
// counts and the history rows a sold trade now goes by its money: sold for more than it cost is a win. x.won itself is left
// alone, the learning code reads it as how the market finished.
export const _labs = { labDefs, labWhy };   // for the rule tests
export const wonL = x => x.result === 'sold' ? x.pnl > 0 : !!x.won;
// MC 2026-12-10 Mitchell, on a morning the passed trades read 99 won, 1 lost, +$418 if taken: "seems like passed has been doing
// better". One day cannot say: the day before the same line read -$164. Today's card only ever showed today, so a calm morning
// made every rule look wrong and a rough one made them all look right. passHist adds the same sum over the last 7 and 30 days
// for an account, split by which rule did the passing, so each rule can be judged on weeks. The rule is read off the pass's own
// wording (passCat). Passes worded "no likely-line reading" before 1.3.200 were mislabelled, so those go by the trade's saved
// readings: a dip past 2, a path at 0.7 or straighter, otherwise the likely line. Worked out at most every 10 minutes an account.
export const passCat = (x, v) => { const s = String(x.skipped || ''); v = x.fl || v || {};
  // MC 2026-12-15 the Other row was nearly all schedule passes ("whats other? the fills?"), and a later buy passed for the schedule was
  // being counted under Later buy room inside the lines. Both now have their own row.
  if (/off schedule|^sitting out|later buy passed: sitting out/.test(s)) return 'off';
  if (/^the price fell/.test(s)) return 'drop'; if (/^later buy passed: cushion/.test(s)) return 'lateZ'; if (/^later buy passed/.test(s)) return 'lateM';
  if (/release blackout/.test(s)) return 'news'; if (/Full Signal/.test(s)) return 'fs';
  if (/no likely-line reading/.test(s)) return v.dp != null && v.dp <= -2 ? 'dip' : v.r2 != null && v.r2 >= 0.7 ? 'path' : 'lk';
  if (/whole lead is new/.test(s)) return 'sw'; if (/likely line/.test(s)) return 'lk'; if (/usual moves from its target/.test(s)) return 'z'; if (/wrong side of its target in the last 30/.test(s)) return 'dip';
  if (/only buys under/.test(s) || /^the price, .* is over /.test(s)) return 'px';   // MC 2026-12-28 the second is Main's note for a coin over the price ceiling at the check
  if (/straight/.test(s)) return 'path'; return 'other'; };
// MC 2026-12-18 Mitchell: "is there a way to clean up that passed if taken table to be accurate?" Each pass sat under the first rule
// its wording named, though most failed two or more (a likely-line pass often had a thin cushion too), so the rows added up to far
// more than loosening any one rule gives back: switching settings off one at a time on 30 days, the likely line row read +$2,741
// while turning the likely line off actually cost $67. With cfg (the account's settings) every trade-check pass is now checked
// against all six trade-check rules from its own readings: cushion (chkZ), likely line (chkLk), lead all new (chkSw), the dip, the
// path and the price ceiling. It sits under a rule only when that rule alone stopped it, so the row is what turning just that rule
// off would have added; passes stopped by two or more go under 'multi'. A schedule pass counts under off only if every trade-check
// rule would have let it through. Later-buy and other passes are one-rule already and keep their row.
const passWhy = (c, x, v) => { if (!c || !v || v.z == null) return null; const px = x.paperPx, f = [];
  if (v.z < (Number(c.chkZ) || 1) - 1e-9 || !coinZOk(c, x.coin, v.z, x.side)) f.push('z'); if (!lkPass(c, v.lk, v.z)) f.push('lk');
  if (!swPass(c, v.sw, px, v.lk)) f.push('sw'); if (!gapOk(c, v)) f.push('gap'); if (!sprOk(c, { spr: x.fl?.spr ?? null })) f.push('spr'); if (+c.chkLone && (v.loneL || v.lone)) f.push('lone'); if (v.dp != null && v.dp <= -2) f.push('dip'); if (v.r2 != null && v.r2 >= 0.7) f.push('path');
  // MC 2026-12-31 Mitchell, of this table: "these numbers need to be incredible accurate". The price test here was only the playbook's 99c cap,
  // so a pass over his own maximum price (96.5c, or 98.5c with a cushion of 2) that had also failed one other rule sat in that
  // rule's row as if loosening it alone would have bought it: 3 of Main's 73 "Lead all new" passes in 30 days were over the
  // cap. The account's real ceiling (hiTop) and its minimum price are checked now, so those go under two or more rules.
  if (px > 0 && (px >= Math.min(0.99, Math.max(0.9, Number(c.pbMax) || 0.95)) - 1e-9 || px > hiTop(c, v.z) + 1e-9 || px < (c.minAsk ?? 0.9) - 1e-9)) f.push('px'); return f; };
const TCK = new Set(['z', 'lk', 'sw', 'gap', 'spr', 'lone', 'dip', 'path', 'px', 'off']);
// MC 2026-12-28 Mitchell: "two or more rules is a crappy way to see what is being skipped and why", then "maybe inside (two or more) i can
// drop that down to see a break down". multi was one row holding most of the passes (7,511-629 over 30 days). mx splits it by the exact
// rules each pass broke ('lk+sw'), so the parts add up to the row; the MXN commonest over 30 days keep their own line in every
// period and the rest go under 'more'. mi is how many of the 30-day passes each rule had a hand in (these overlap).
const MXN = 10;
export const passHist = (rows, size, resOf, volOf, now = Date.now(), cfg = null) => { const out = {}, P = rows.filter(x => x.skipped && x.strat && !(x.fill > 0) && x.at > now - 30 * 864e5);
  const catOf = x => { const c0 = passCat(x, volOf?.(x.tk)); if (!cfg || !TCK.has(c0)) return [c0]; const f = passWhy(cfg, x, volOf?.(x.tk) || x.fl); if (!f) return [c0]; if (c0 === 'off') return f.length ? ['multi', ['off', ...f]] : ['off']; return f.length === 1 ? [f[0]] : f.length ? ['multi', f] : [c0]; };
  const dNow = etDay(now), mc = {}, mi = {};   // MC 2026-12-14 d1: today's passes alone (ET day), asked for to see which settings are saving the day
  const X = []; for (const x of P) { const r = resOf(x.tk) || x.mr; if (r !== 'yes' && r !== 'no') continue; const [c, f] = catOf(x), m = f ? f.join('+') : null; if (m) { mc[m] = (mc[m] || 0) + 1; for (const k of f) mi[k] = (mi[k] || 0) + 1; } X.push({ at: x.at, z: [x.paperPx, r === x.side], c, m }); }
  const top = new Set(Object.keys(mc).sort((a, b) => mc[b] - mc[a]).slice(0, MXN));
  for (const [k, days] of [['d1', 0], ['d7', 7], ['d30', 30]]) { const g = {}, h = {}, all = []; for (const x of X) { if (days ? x.at <= now - days * 864e5 : etDay(x.at) !== dNow) continue; all.push(x.z); (g[x.c] ||= []).push(x.z); if (x.m) (h[top.has(x.m) ? x.m : 'more'] ||= []).push(x.z); }
    const S = A => [A.filter(z => z[1]).length, A.filter(z => !z[1]).length, passNet(A, size) ?? 0], M = o => Object.fromEntries(Object.entries(o).map(([c, A]) => [c, S(A)])); out[k] = { t: S(all), by: M(g), mx: M(h) }; }
  out.d30.mi = mi; return out; };
// MC 2026-12-31 Mitchell, of "Passed, if taken, today +$2244.85 562-10" with every account picked: "passed if taken today should be account
// progressive meaning if we had 600 in our account and took a loss at 600 it would stop trading", and "i also doubt our account
// would be this on the day if taken". He was right to doubt it. The sum above adds every pass as if each account had endless
// cash and no stops (and the 10 losses were two markets, SOL 7:30 AM and BNB 4:00 PM, once for each of five accounts). passRun
// walks today's passes in the order they came and takes one only if the account could have: its day (real trades settled by
// then plus the passes already taken) is not at its daily loss stop, its own profit target, the all-accounts target or the
// give-back stop, the window still has room under Most trades a window, and the cash is there over the floor with the stakes
// still open taken off. A pass it could not take is counted by why, and the time the day stopped is kept. Cash at the start
// of the day is today's balance less today's settled result plus what is still out, so a deposit made today counts from
// midnight. Protect profit's steps and the bank drawdown stop are not walked (the first is dormant at these sizes). Today
// only: the 7 and 30 day columns are still every pass added up, since each past day's opening cash is not kept.
export const passRun = (A, o = {}) => { const allWin = Math.max(0, +o.allWinUsd || 0), S = {}, ev = [];
  for (const a of A) { const real = a.rows.filter(x => x.fill > 0), cost = x => x.cost > 0 ? +x.cost : (+x.fill || 0) * (+x.px || 0);
    S[a.id] = { a, real, cost, took: [], skip: { stop: 0, cap: 0, cash: 0 }, stopAt: null, stopWhy: null, n: 0,
      start: (+a.bal || 0) - real.reduce((q, x) => q + (x.pnl ?? 0), 0) + real.filter(x => x.pnl == null).reduce((q, x) => q + cost(x), 0) };
    for (const x of a.rows) if (x.skipped && x.strat && !(x.fill > 0) && x.paperPx > 0 && x.paperPx < 1) ev.push([x.at, a.id, x]); }
  const done = (s, t) => [...s.real.filter(x => x.pnl != null && x.close <= t).map(x => [x.close, x.pnl]), ...s.took.filter(x => x.pnl != null && x.close <= t).map(x => [x.close, x.pnl])];
  const net = (s, t) => done(s, t).reduce((q, x) => q + x[1], 0);
  for (const [t, id, x] of ev.sort((p, q) => p[0] - q[0])) { const s = S[id], a = s.a; s.n++;
    const n = net(s, t), why = a.loss > 0 && n <= -a.loss ? 'loss' : a.win > 0 && n >= a.win ? 'target' : allWin > 0 && Object.values(S).reduce((q, z) => q + net(z, t), 0) >= allWin ? 'all'
      : a.gbPct > 0 && (() => { let run = 0, pk = 0; for (const e of done(s, t).sort((p, q) => p[0] - q[0])) { run += e[1]; pk = Math.max(pk, run); } return pk >= (a.gbMin ?? 25) && run <= pk * a.gbPct / 100; })() ? 'giveback' : null;
    if (why) { s.skip.stop++; if (!s.stopAt) { s.stopAt = t; s.stopWhy = why; } continue; }
    if (s.real.filter(r => r.close === x.close).length + s.took.filter(r => r.close === x.close).length >= a.cap) { s.skip.cap++; continue; }
    const px = x.paperPx, c = Math.floor(a.size / px), stake = c * px; if (c < 1) { s.skip.cash++; continue; }
    const cash = s.start + n - s.real.filter(r => r.at <= t && r.close > t).reduce((q, r) => q + s.cost(r), 0) - s.took.filter(r => r.close > t).reduce((q, r) => q + r.stake, 0);
    if (cash - stake < (a.floor || 0) - 1e-9) { s.skip.cash++; continue; }
    const r = o.resOf?.(x.tk) || x.mr, won = r === 'yes' || r === 'no' ? r === x.side : null;
    s.took.push({ close: x.close, stake, won, pnl: won == null ? null : +((won ? c * (1 - px) : -c * px) - fee(px, c)).toFixed(2) }); }
  const by = {}, all = { t: [0, 0, 0], n: 0, took: 0, open: 0, skip: { stop: 0, cap: 0, cash: 0 }, stopAt: null, stopWhy: null };
  for (const [id, s] of Object.entries(S)) { const w = s.took.filter(x => x.won === true).length, l = s.took.filter(x => x.won === false).length, v = { t: [w, l, +s.took.reduce((q, x) => q + (x.pnl || 0), 0).toFixed(2)], n: s.n, took: s.took.length, open: s.took.length - w - l, skip: s.skip, stopAt: s.stopAt, stopWhy: s.stopWhy };
    by[id] = v; for (let i = 0; i < 3; i++) all.t[i] += v.t[i]; all.n += v.n; all.took += v.took; all.open += v.open; for (const k in all.skip) all.skip[k] += v.skip[k]; if (v.stopAt && (!all.stopAt || v.stopAt < all.stopAt)) { all.stopAt = v.stopAt; all.stopWhy = v.stopWhy; } }
  all.t[2] = +all.t[2].toFixed(2); return { by, all }; };
const passNet = (rows, size) => { let net = 0, n = 0; for (const [px, won] of rows) { if (!(px > 0 && px < 1) || !(size > 0)) continue; const c = Math.floor(size / px); if (c < 1) continue; net += (won ? c * (1 - px) : -c * px) - fee(px, c); n++; } return n ? +net.toFixed(2) : null; };
// MC 2026-11-25 Mitchell asked for paper to buy as four accounts at once, $50 each, the way live does (Main and three
// subaccounts send the same order in the same second, and the later ones pay more). paperAccts (1 to 10, 1 unless changed)
// prices each paper trade as that many accounts buying together: the average price for all of their contracts off the order
// book kept with the trade (the ten best offers, or the 100, 250 and 500 contract prices on older records; a trade with
// neither keeps its own price), and books that many times the size. The dollar stops (daily loss, profit target, give-back
// floor, protect profit levels, the size ratchet) are each account's, so they count that many times over as well. acLog
// keeps when the number changed, so trades before a change stay as they were booked.
const multiPx = (r, need, px) => { let p = null; const lad = r.lad;   // read once: a settled row unpacks its book on each read
 
  if (lad?.length) { let left = need, cost = 0, last = null; for (const [q0, n0] of lad) { const g = Math.min(left, n0); cost += g * q0 / 1000; left -= g; last = q0 / 1000; if (!left) break; } if (left) cost += left * Math.min(0.99, (last ?? 0.98) + 0.01); p = need > 0 ? cost / need : null; }
  else { const P = [[100, r.avgN], [250, r.a250], [500, r.a500], [1000, r.a1000]].filter(x => x[1] != null); if (P.length > 1 && need > P[0][0]) { let i = 0; while (i < P.length - 2 && need > P[i + 1][0]) i++; const [n0, a0] = P[i], [n1, a1] = P[i + 1]; p = a0 + (a1 - a0) * Math.min(1, (need - n0) / (n1 - n0)); } }
  return p == null ? px : Math.min(0.99, Math.max(px, +p.toFixed(4))); };
// MC 2026-12-02 asked for up to 10 paper accounts (was 4), with live now on six. Nothing else moves: the count only sets how
// many contracts multiPx prices off the book and how many times the size and the dollar stops are booked. Ten $50 accounts is
// about 540 contracts at 92c, more than the ten kept offers often hold, and past them multiPx charges 1c over the last offer
// for the rest, so a big count on a thin coin books a worse price than a small one. That is the point of the number.
// MC 2026-12-11 Mitchell, moving paper from 10 accounts to 6: "change accnt total doesn't re updated my paper bank". The count
// applied from the moment it was saved and left every earlier trade at the old count, while a change of trade size redraws the
// whole bank. The count now works like the size: a save replaces acLog with one entry from the start, so the paper bank, its
// stops and its prices are worked out again at the new count for every trade. The log is still read the same way, so a record
// saved before this keeps its steps until the count is next changed.
const acctsAt = (log, ms) => { let n = 1; for (const e of log || []) { if (e.at <= ms) n = e.n; else break; } return Math.min(10, Math.max(1, Math.round(n) || 1)); };
// a market's target and settled value are coin prices, not cents: read them as plain numbers
const kNum = x => { if (x == null || x === '') return null; const v = Number(x); return isFinite(v) ? v : null; }, kStrike = m => m ? kNum(m.custom_strike?.floor_strike ?? m.floor_strike ?? m.cap_strike ?? m.functional_strike) : null;
const num = x => { if (x == null) return null; const v = Number(x); if (!isFinite(v)) return null; return typeof x === 'string' && x.includes('.') ? v : Number.isInteger(v) && v > 1 ? v / 100 : v; };
const d4 = x => x == null ? null : +Number(x).toFixed(4);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
const fHr = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', hour12: false });
// MC 2026-12-14 the day for a time is asked millions of times when the Labs lines are run (once a trade, for every line), nearly
// always for the same few thousand window closes. The answers are kept by the minute; the store is emptied when it passes 50,000.
const dayMemo = new Map();
// MC 2026-12-20 Mitchell at 12:12 AM: paper showed +$61.62 today on 12 trades while live showed $0.00, for the same trades. The
// window that closes at 12:00 AM was bought at 11:50 PM: live counts a trade on the day it was bought, paper counted it on the
// day of its close, and a close at exactly midnight is the next day. The paper bank now counts a window on the day it ran
// (its last millisecond), which matches live for every window. The log tables keep their own day keys.
const pDay = close => etDay(close - 1);
const etDay = t => { if (!(t > 0)) return fDay.format(t); const k = Math.floor(t / 60000); let d = dayMemo.get(k); if (d === undefined) { d = fDay.format(t); if (dayMemo.size > 50000) dayMemo.clear(); dayMemo.set(k, d); } return d; }, etHour = t => +fHr.format(t) % 24;
// MC 2026-11-22 request 13: one account can be paused by hand on its own (the main account here, each book in books.js), for
// the rest of today, until a chosen time, or until resumed, beside the pause for every account (autoPause). pauseTo is that
// time in ms, -1 for until resumed, 0 or missing for not paused. Nothing has to run when the time passes: pauseOn simply stops
// being true, and the next upkeep tidies the field away. pauseText is the wording the skip notes and the page share.
const fClk = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }), fWd = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' });
const pauseOn = (to, now = Date.now()) => to === -1 || to > now;
const pauseText = (to, now = Date.now()) => to === -1 ? 'until resumed' : etDay(to - 1) === etDay(now) && etHour(to) === 0 && new Date(to).getUTCMinutes() === 0 ? 'for the rest of today' : `until ${fClk.format(to)} ET${etDay(to) === etDay(now) ? '' : ' on ' + fWd.format(to)}`;
// the first moment of tomorrow, Eastern time (stepped by the hour and then the minute, so a clock change on the way is no matter)
const etDayEnd = now => { const d = etDay(now); let t = now - now % 60000; while (etDay(t + 3600000) === d) t += 3600000; while (etDay(t) === d) t += 60000; return t; };
// MC 2026-11-10 self-learning: the seed is parsed on first use (not at load, to keep worker start-up cheap). Each row carries its
// ET day so "everything before this morning" is a string compare.
let seedRows = null;
function seedLoad() {
  if (seedRows) return seedRows;
  seedRows = SEED.rows.split(';').map(q => { const a = q.split(','), at = a[0] * 900000, px = a[1] / 1000; return { at, close: at + 600000, px, y: +a[2], x: [1, a[3] / 100, a[4] / 100, a[5] / 100, a[6] / 100, a[7] / 100], o: logit(Math.min(0.99, Math.max(0.5, px))), p: a[8] === '' ? null : a[8] / 1000, d: etDay(at + 600000) }; });
  return seedRows;
}
const needPx = px => px + 0.07 * px * (1 - px) + 0.01;
const nextMark = t => Math.floor((t - 5 * 60000) / Q) * Q + Q + 5 * 60000;   // :05, :20, :35, :50 (10 minutes before each close)
// MC 2026-12-25 the tracker restarted about once a minute from 2:06 PM ("Internal error in Durable Object storage caused object to
// be reset"). Cloudflare stops an object at 128 MB. With seven weeks of trade checks in memory every rebuild of the page data
// peaked near that: the old paper trades and Labs rows were still held while the new ones were built. Tried and failed: 1.3.381
// (what-if section off) and 1.3.382 (settled paths and books kept as text): each paper trade then unpacked its own copy of the
// path, which used up what the text saved. Now: settled paths and books are text here, a paper trade reads its path and check
// readings only when it is sent (TP in kalshiView), Labs rows are text, and the old set is let go before the new one is built.
// Tried first: a getter put on each row. That turns every row into V8's slow, bulky layout (47 MB of overhead for 30,000 rows, the
// other reason 1.3.382 did nothing). The getters sit on one shared prototype instead, and toJSON writes the row out as it was.
const P_ = Symbol('path'), L_ = Symbol('lad'), un = v => typeof v === 'string' ? JSON.parse(v) : v;
const RP = { get path() { return un(this[P_]); }, set path(x) { this[P_] = x; }, get lad() { return un(this[L_]); }, set lad(x) { this[L_] = x; },
  toJSON() { const o = { ...this }; if (this[P_] !== undefined) o.path = this.path; if (this[L_] !== undefined) o.lad = this.lad; return o; } };
const INTERN = new Map(), intern = s => { if (typeof s !== 'string') return s; const v = INTERN.get(s); if (v !== undefined) return v; if (INTERN.size > 500) INTERN.clear(); INTERN.set(s, s); return s; };
const packA = a => Array.isArray(a) && a.length > 1 ? JSON.stringify(a) : a;
export const slim = j => { if (!j || !j.result) return j; const { path, lad, ...rest } = j; if (rest.title) rest.title = intern(rest.title); if (rest.series) rest.series = intern(rest.series); return { __proto__: RP, ...rest, [P_]: packA(path), [L_]: packA(lad) }; };
const thin = p => !p || p.length <= 72 ? (p || null) : p.filter((x, i) => i % Math.ceil(p.length / 72) === 0 || i === p.length - 1);

// MC 2026-12-14 a hand buy's quote sat for seconds two minutes after a trade check ("wouldnt let me hit buy no, it was extremly
// slow to open"). get() waits 0.8 s, then 1.6 s, then 2.4 s when Kalshi answers 429 or 5xx, and has no time limit of its own, so
// a quote could take five seconds or hang. getQ is for a person waiting on a button: 2.5 s limit a try, and it tries again
// after a quarter and then half a second.
// MC 2026-12-20 Mitchell asked why Kalshi keeps answering "slow down" on the balance reads. The note said that it happened and
// nothing else: not what Kalshi answered, not what else was being asked in that moment. kSeen keeps the last 400 calls to Kalshi
// (when, which account or public, which endpoint) and kTurned keeps the last 60 it turned away: Kalshi's own words and any
// rate-limit headers, how many calls went out in the second and three seconds before, and which ones. In memory only, read at
// /api/klive?all=slow. Nothing about how or when anything is asked changes.
// MC 2026-12-25 recorder for the restarts ("Internal error in Durable Object storage caused object to be reset"): counts what is
// saved and how big, by table and by the function that saved it. Read with all=slow. It only counts: nothing saved is changed.
// MC 2026-12-28 wBorn: when the tracker was last put into memory. w.from and the lists here live as long as Cloudflare's process does, so they
// miss the times it was dropped and brought back inside the same one.
const wBorn = [];
export const wLog = { from: 0, n: 0, kb: 0, by: {}, min: {}, big: [], slow: [] };
export const wNote = (what, bytes) => { try { const t = Date.now(), kb = bytes / 1024, m = Math.floor(t / 60000); if (!wLog.from) wLog.from = t; wLog.n++; wLog.kb += kb;
  const o = wLog.by[what] = wLog.by[what] || [0, 0, 0]; o[0]++; o[1] += kb; if (kb > o[2]) o[2] = kb;
  const q = wLog.min[m] = wLog.min[m] || [0, 0]; q[0]++; q[1] += kb; for (const x of Object.keys(wLog.min)) if (+x < m - 10) delete wLog.min[x];
  if (kb > 100) { const s = (new Error().stack || '').split('\n').slice(3, 8).map(x => (/at (?:async )?([\w.$]+)/.exec(x) || [])[1]).filter(Boolean).join('<'); wLog.big.push([t, what, Math.round(kb), s]); if (wLog.big.length > 40) wLog.big.shift(); } } catch { } };
const wLen = a => { let n = 0; for (const x of a) n += typeof x === 'string' ? x.length : x?.byteLength || 8; return n; };
export const sqlWatch = raw => ({ exec: (q, ...a) => { if (/^\s*(INSERT|DELETE|UPDATE)/i.test(q)) { const t = (/(?:INTO|FROM|UPDATE)\s+(\w+)/i.exec(q) || [])[1]; wNote(q.trim().slice(0, 3) + ' ' + t + (t === 'kp' ? ' ' + a[0] + (String(a[1])[0] === 'd' ? ' day' : ' 6h') : ''), wLen(a)); } return raw.exec(q, ...a); }, get databaseSize() { return raw.databaseSize; } });
const kLog = [], kSlow = [];
const kSeen = (acct, method, p) => { kLog.push([Date.now(), acct, method + ' ' + String(p).split('?')[0].replace(/KX[A-Z0-9]+-[A-Z0-9]+(-[A-Z0-9.]+)?/g, ':tk')]); if (kLog.length > 400) kLog.splice(0, kLog.length - 400); };
const kHd = r => { const h = {}; try { for (const [k, v] of r.headers) if (/retry|rate-?limit/i.test(k)) h[k] = v; } catch { } return h; };
const kTurned = (acct, method, p, body, hd) => { const now = Date.now(), near = kLog.filter(x => now - x[0] < 3000), by = {}; for (const x of near) { const k = x[1] + ' ' + x[2]; by[k] = (by[k] || 0) + 1; }
  kSlow.push({ at: now, acct, call: method + ' ' + p, body: String(body || '').slice(0, 200), hd, last1s: kLog.filter(x => now - x[0] < 1000).length, last3s: near.length, by }); if (kSlow.length > 60) kSlow.shift(); };
// MC 2026-12-20 the cause of "Kalshi asked to slow down, balance kept". The record above (kSlow) showed all 47 refusals in 45
// seconds were GET /portfolio/balance, each answered with x-ratelimit-limit 10 and x-ratelimit-cost 10: that endpoint allows one
// read a second, and the allowance is shared by every key on the account (a book's first read in three seconds was refused six
// times because another book had read in the same second). The tracker asked three at once for each account (the total, then
// both cash pools together) for seven accounts, and each refused read tried again 0.7, 1.4 and 2.1 s later on top of the others.
// balTurn is one line for every balance read, Main's and the books': a read takes the next free slot, 1.1 s after the one
// before. A read on the way to an order (quick) never waits: if the slot is taken it is not sent and the balance in hand is
// used, which is what a refusal led to anyway. Any other read waits for its slot, up to 25 s, then gives up the same way.
// Tried and left: reading one pool and taking the other as the difference, which would save a read but drops the check that
// tells when Kalshi counted the books' money in Main's pools (see balance()).
// MC 2026-12-20 (1.3.343) 1.1 s apart still drew a few refusals in the first minutes: Kalshi answered with 7 or 9 of the 10 back
// and 0.3 or 0.1 s to go. The gap is between sends and Kalshi counts arrivals, so one read arriving late and the next early
// lands them under a second apart. 1.4 s covers the 0.3 s seen; Main and five books is 8.4 s, inside the 9 s the early read has.
let balNext = 0;
const BAL_GAP = 1400;
const balTurn = async quick => { const now = Date.now(); if (quick) { if (now < balNext) return false; balNext = now + BAL_GAP; return true; }
  const at = Math.max(now, balNext); if (at - now > 25000) return false; balNext = at + BAL_GAP; if (at > now) await sleep(at - now); return true; };
async function getQ(p) {
  for (let i = 0; i < 3; i++) {
    try { kSeen('public', 'GET', p); const r = await fetch(BASE + p, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(2500) }); if (r.status === 429) kTurned('public', 'GET', p, '', kHd(r)); if (r.status === 429 || r.status >= 500) { await sleep(250 * (i + 1)); continue; } return r.ok ? await r.json() : null; }
    catch { await sleep(250 * (i + 1)); }
  }
  return null;
}
async function get(p) {
  for (let i = 0; i < 3; i++) {
    try { kSeen('public', 'GET', p); const r = await fetch(BASE + p, { headers: { accept: 'application/json' } }); if (r.status === 429) kTurned('public', 'GET', p, '', kHd(r)); if (r.status === 429 || r.status >= 500) { await sleep(800 * (i + 1)); continue; } return r.ok ? await r.json() : null; }
    catch { await sleep(800 * (i + 1)); }
  }
  return null;
}
const detail = m => { if (!m) return {}; const o = {}; if (m.title) o.title = String(m.title).slice(0, 120); const sub = m.yes_sub_title || m.subtitle; if (sub) o.sub = String(sub).slice(0, 120);
  const k = m.custom_strike?.floor_strike ?? m.floor_strike ?? m.cap_strike ?? m.functional_strike; if (k != null && k !== '') o.strike = Number(k); if (m.strike_type || m.custom_strike?.strike_type) o.strikeType = m.strike_type || m.custom_strike.strike_type; return o; };
const fin = m => { const v = m?.expiration_value ?? m?.settlement_value_dollars ?? null; return v == null || v === '' ? null : (isFinite(Number(v)) ? Number(v) : String(v)); };
function book(ob) {
  const o = ob?.orderbook_fp || ob?.orderbook || {};
  const side = k => (o[k + '_dollars'] || o[k] || []).map(([p, q]) => [num(p), Number(q)]).filter(([p, q]) => p > 0 && q > 0);
  const yesBids = side('yes'), noBids = side('no'), asks = bids => bids.map(([p, q]) => [+(1 - p).toFixed(4), q]).sort((a, b) => a[0] - b[0]);
  return { yesAsks: asks(noBids), noAsks: asks(yesBids) };
}
// the bids for each side, best first: what our contracts would sell for right now
function bids(ob) { const o = ob?.orderbook_fp || ob?.orderbook || {}, side = k => (o[k + '_dollars'] || o[k] || []).map(([p, q]) => [num(p), Number(q)]).filter(([p, q]) => p > 0 && q > 0).sort((a, b) => b[0] - a[0]); return { yes: side('yes'), no: side('no') }; }
function walk(asks, n) { let left = n, cost = 0; for (const [p, q] of asks) { const t = Math.min(left, q); cost += t * p; left -= t; if (!left) break; } return left ? null : cost / n; }
// the coin's price now and its 1-minute volatility over the last hour (Coinbase), for the margin-vs-volatility lab
// MC 2026-11-10 where prices come from, after a night of chasing it. The exchange API (api.exchange.coinbase.com) limits requests
// by address, and a Cloudflare worker shares its address with everyone else's: the worker's log showed "429 Public rate limit
// exceeded" on the uncached candle list and on the ticker at trade check after trade check. Its cached candle list did answer,
// but 2 to 6 minutes behind, which is how an XRP trade read 0.000% from its target. Coinbase's Advanced Trade market endpoints
// (api.coinbase.com) carry the same candles, answered every time in the same log, and are current. So: candles from Advanced
// Trade; if that fails, the old cached list. If the newest candle is still over 2 minutes old, the price is asked of the
// Advanced Trade product, the consumer spot price and the exchange ticker in turn. If nothing current answers, the reading is
// kept, marked stale, and rebuilt from history by the repair pass. Every step that fails is logged with its status.
const CBH = { accept: 'application/json', 'user-agent': 'curve-radar' };
async function advCandles(pid, s, e) {
  const r = await fetch(`https://api.coinbase.com/api/v3/brokerage/market/products/${pid}/candles?start=${s}&end=${e}&granularity=ONE_MINUTE`, { headers: CBH });
  if (!r.ok) { const err = new Error('coinbase adv ' + r.status); err.status = r.status; throw err; }
  return ((await r.json()).candles || []).map(k => [+k.start, +k.low, +k.high, +k.open, +k.close, +k.volume]).filter(k => k[4] > 0);
}
const KRP = { BTC: 'XBTUSD', ETH: 'ETHUSD', SOL: 'SOLUSD', XRP: 'XRPUSD', DOGE: 'DOGEUSD', HYPE: 'HYPEUSD', BNB: 'BNBUSD', ZEC: 'ZECUSD', NEAR: 'NEARUSD' };
// Kraken's last 12 hours of minute candles as Coinbase's rows: [time, low, high, open, close, volume], the last 300
// MC 2026-12-19 every Kraken address carries the time: Kraken's Cloudflare cache handed the page's server an old copy of the same
// address for 15 minutes on Dec 19, and the age check below only catches it when the copy is over 2 minutes old.
const CBSTALE = 360;   // seconds without a new minute before a coin's readings come from a backup exchange
async function krCandles(c) {
  const pair = KRP[c]; if (!pair) return null; const r = await fetch(`https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=1&_=${Date.now()}`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(4000) }); if (!r.ok) return null;
  const j = await r.json(), rows = j?.result && Object.entries(j.result).find(([k]) => k !== 'last')?.[1]; if (!Array.isArray(rows)) return null;
  // MC 2026-12-22 Mitchell, on a BNB later buy at "cushion 2.0" that sat 0.1% from its target: "is the chart reading broken?". The
  // reading was. Kraken lists every minute, and a minute with no trade repeats the last price: its BNB had read 443.141 since 11:07
  // while Coinbase traded 442.05 at the 11:22 buy. The newest minute looked fresh, so that dead price was the reading's price, the
  // margin came out 0.39% where it was 0.15%, and 15 flat minutes shrank the usual move as well. Real cushion about 0.7. Minutes
  // with no volume are dropped here, as Coinbase's filler already was, so a quiet Kraken coin reads as old and not as current.
  return rows.slice(-300).map(k => [+k[0], +k[3], +k[2], +k[1], +k[4], +k[6]]).filter(k => k[4] > 0 && k[5] > 0);
}
// MC 2026-12-19 Mitchell, with Coinbase down for its upgrade and Kraken standing in: "i should have one more in place if kraken is
// down too". Bitstamp is the third: it lists all 9 coins against USD and is one of the exchanges in the index Kalshi settles on.
// Its last 300 minute candles in the same rows. Bitstamp lists every minute, a quiet one at the last price with no volume.
async function bsCandles(c) {
  const r = await fetch(`https://www.bitstamp.net/api/v2/ohlc/${c.toLowerCase()}usd/?step=60&limit=300`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(4000) }); if (!r.ok) return null;
  const rows = (await r.json())?.data?.ohlc; if (!Array.isArray(rows)) return null;
  return rows.map(k => [+k.timestamp, +k.low, +k.high, +k.open, +k.close, +k.volume]).filter(k => k[4] > 0 && k[5] > 0);   // MC 2026-12-22 no-volume filler dropped, as Kraken's (krCandles)
}
// MC 2026-12-17 the last minute candles each coin's reading pulled (volAt), kept so the Reading charts look can reuse them
// instead of asking Coinbase again: { at, all } a coin, all oldest first.
const CCACHE = {};
// MC 2026-12-17 Mitchell, on a ZEC chart that broke back up through a falling trend line: "can we put a lab of analytics together
// with breaking out of trend lines or staying under them", MACD and the like. The chart as the Reading charts lab reads it, on
// the last 60 finished 1-minute closes (the same arithmetic as research/learn/rcseed.mjs, which built the lab's history):
// brk, how far the newest close sits past the trend line of the 15 closes before the last three, in that line's own wobble
// (its spread around the fit), positive toward the side; slope, that line's run over 15 minutes in the same units, positive
// when it heads the side's way; MACD 12/26 with its 9 signal on the same closes, with (hist on the side's side), rise (hist
// moving the side's way this minute) and cross (hist crossed to the side's side this minute). Null with a gap in the minutes
// or no finished minute in the last 150 seconds.
function chartRead(all, side, nowS) {
  const done = all.filter(k => k[0] + 60 <= nowS); if (done.length < 60) return null;
  const D = done.slice(-60); if (D[59][0] - D[0][0] !== 59 * 60 || nowS - D[59][0] > 150) return null;
  const h = D.map(k => k[4]), up = side === 'yes', base = h.slice(42, 57), n = base.length, mx = (n - 1) / 2, my = base.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; base.forEach((y, x) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }); const b = sxy / sxx, a = my - b * mx, sd = Math.sqrt(base.reduce((q, y, x) => q + (y - a - b * x) ** 2, 0) / n) || 1e-9;
  const rel = (h[59] - (a + b * 17)) / sd, ema = (A, k0) => { const k = 2 / (k0 + 1); let e = A[0]; return A.map((v, i) => (e = i ? v * k + e * (1 - k) : e)); };
  const e12 = ema(h, 12), e26 = ema(h, 26), macd = e12.map((v, i) => v - e26[i]), sig = ema(macd.slice(25), 9), hist = macd[59] - sig[sig.length - 1], histP = macd[58] - sig[sig.length - 2];
  return { brk: +(up ? rel : -rel).toFixed(2), slope: +((up ? b : -b) * 15 / sd).toFixed(2), mW: up ? hist > 0 : hist < 0, mRise: up ? hist > histP : hist < histP, mCross: up ? hist > 0 && histP <= 0 : hist < 0 && histP >= 0 };
}
// MC 2026-12-23 Mitchell: "steve took more trades early this morning than me, why?". Same settings near enough, but the two trackers
// read different cushions for the same coin at the same second: ZEC 1:45 AM was 1.23 on Steve's and 0.95 here. Rebuilt from both
// exchanges, Coinbase's minutes give 1.23 and Kraken's 0.97, so this tracker had read ZEC from the backup. Nothing kept which
// exchange a reading came from, or why Coinbase was passed over, so it could not be counted. vSrc keeps the last 800 readings:
// [time, coin, exchange, why Coinbase's two lists were not used]. Read at /api/klive?all=slow (src). The exchange also rides on
// the reading itself (from) through to the trade card. Nothing about how or when a price is asked changes.
const vSrc = [];
const vSrcAdd = (c, from, why) => { vSrc.push([Date.now(), c, from, why.join('; ') || null]); if (vSrc.length > 800) vSrc.splice(0, vSrc.length - 800); };
// MC 2026-12-23 Mitchell, on a HYPE buy at 5:05 PM that his tracker read as "lead held" and Steve's as "lead all new": "lets get a
// proper proper fix". His reading came from Bitstamp (lead age 0.97, cushion 1.27) and Steve's from Coinbase (1.07 and 1.87); on
// Coinbase's prices his own rule would have passed on it. The retry above took backup readings from a third to a tenth, not to none:
// the log shows Coinbase refusing single requests with nothing else in flight (95 readings in 3 minutes, a third refused), so the
// limit is not this tracker's own pace, it is shared with whoever else calls Coinbase from the same Cloudflare addresses. Asking
// less often cannot fix that, so three things change. (1) The same coin asked again within 2 seconds shares one answer (one burst
// held HYPE three times). (2) Every answer from Coinbase is kept; when both lists refuse and the kept minutes are under 75 seconds
// old, the reading is built on them with Coinbase's live price as the newest minute, and only without that does Kraken stand in.
// (3) In the 40 seconds before each trade check all nine coins are asked once, a third of a second apart (cbWarm), so the check
// has kept minutes for a coin it has not read yet this window. Tried and dropped: spacing the nine requests out (the refusals do
// not follow the bursts) and a longer third retry (a refused coin was still refused a second later half the time).
const CBKEEP = {}, cbFly = {};
function cbTwo(c, pid) {
  const f = cbFly[c]; if (f && Date.now() - f.at < 2000) return f.p;
  const p = (async () => {
    const now = Math.floor(Date.now() / 1000), why = []; let all = null, from = 'adv';
    // MC 2026-12-23 the first trade check on the source log (7:35 AM): SOL, BTC, ETH, XRP and DOGE read from Coinbase; BNB, ZEC, HYPE
    // and NEAR, asked in the same instant, were refused with 429 (too many at once) on one or both Coinbase lists, and ZEC, HYPE and
    // NEAR ended on Bitstamp, the thinnest of the three. 17 of the first 32 readings went that way. That is why ZEC read a cushion
    // of 0.95 here and 1.23 on Steve's tracker, and why those coins were passed on. A 429 is now asked again, twice, a quarter
    // and a half second on (with a little scatter so the four do not land together again), before any other exchange is tried.
    const ask2 = async (fn, nm) => { try { return await fn(); } catch (e) { if (e?.status !== 429) throw e; let last = e; for (const ms of [250, 500]) { await sleep(ms + Math.floor(Math.random() * 150)); try { const v = await fn(); why.push(`${nm} 429, answered on a retry`); return v; } catch (e2) { last = e2; if (e2?.status !== 429) break; } } throw last; } };
    try { all = await ask2(() => advCandles(pid, now - 299 * 60, now), 'adv'); if (!all || all.length < 20) why.push(`adv ${all ? all.length + ' minutes' : 'nothing'}`); } catch (e) { why.push(`adv ${String(e.message).slice(0, 60)}`); console.log(`vol ${c}: ${e.message}`); }
    // MC 2026-12-19 the exchange list is asked with a time range: asked without one, Coinbase answers from a copy 3 to 4 minutes old
    if (!all || all.length < 20) { from = 'exchange'; try { const exq = () => fetch(`https://api.exchange.coinbase.com/products/${pid}/candles?granularity=60&start=${new Date(Date.now() - 299 * 60000).toISOString()}&end=${new Date().toISOString()}`, { headers: CBH }); let r = await exq(); if (r.status === 429) { await sleep(300 + Math.floor(Math.random() * 150)); r = await exq(); if (r.ok) why.push('exchange 429, answered on a retry'); } if (r.ok) all = (await r.json()).slice(0, 300); else { why.push(`exchange ${r.status}`); console.log(`vol ${c}: exchange list ${r.status}`); all = null; } } catch (e) { why.push('exchange threw'); console.log(`vol ${c}: exchange list threw`); all = null; } }
    if (all) all = all.filter(k => +k[5] > 0);
    if (all && all.length >= 20) CBKEEP[c] = { at: Date.now(), all, from };
    return { all, from, why };
  })();
  cbFly[c] = { at: Date.now(), p }; return p;
}
// Coinbase's price right now, for a reading built on kept minutes. The exchange ticker carries its own time and is only taken when
// that is under a minute old (on Dec 19 it answered at once with an hour-old price).
async function cbSpot(pid) {
  for (const [u, f] of [[`https://api.coinbase.com/v2/prices/${pid}/spot`, j => j?.data?.amount], [`https://api.coinbase.com/api/v3/brokerage/market/products/${pid}`, j => j?.price], [`https://api.exchange.coinbase.com/products/${pid}/ticker`, j => Date.now() - Date.parse(j?.time) < 60000 ? j?.price : null]]) {
    try { const r = await fetch(u, { headers: CBH, signal: AbortSignal.timeout(2000) }); if (!r.ok) continue; const v = Number(f(await r.json())); if (v > 0) return v; } catch { } }
  return null;
}
let cbWarmW = 0;
function cbWarm(now) {
  const el = now % 900000, w = now - el; if (el < 260000 || el > 286000 || cbWarmW === w) return; cbWarmW = w;
  (async () => { for (const c of Object.keys(CBPID)) { if (Date.now() - (CBKEEP[c]?.at || 0) > 20000) { await cbTwo(c, CBPID[c]).catch(() => { }); await sleep(330); } } })().catch(() => { });
}
async function volAt(c, strike, side) {
  const pid = CBPID[c]; if (!pid || !(strike > 0)) return null;
  try {
    const now = Math.floor(Date.now() / 1000), cb = await cbTwo(c, pid), why = cb.why.slice(); let all = cb.all ? cb.all.slice() : null, from = cb.from, kept = 0;
    if (!all || all.length < 20) { const k = CBKEEP[c], ks = k ? Math.round((Date.now() - k.at) / 1000) : null; if (k && ks < 75) { const p0 = await cbSpot(pid); if (p0 > 0) { all = k.all.slice(); from = k.from; kept = p0; why.push(`Coinbase's minutes from ${ks}s ago with its price now`); } else why.push(`Coinbase's minutes from ${ks}s ago, but no price now`); } }
    // MC 2026-11-22 Mitchell: if Coinbase errors out, read the price somewhere else. With both Coinbase lists refused (it has
    // turned the tracker away with 429s near the trade check before) there was no reading at all and the playbook skipped the
    // coin. Kraken's minute candles now stand in, in the same shape; the reading's source says kraken so it can be told apart.
    // Kraken's price sits a few hundredths of a percent off Coinbase's, which matters only for a coin that close to its target.
    // MC 2026-12-19 during its upgrade Coinbase's exchange list kept adding a minute every minute at the frozen price with no volume,
    // so the list looked current. Coinbase leaves out minutes with no trades, so a minute with no volume is filler and is dropped.
    if (all) all = all.filter(k => +k[5] > 0);
    if (!all || all.length < 20) { if (all) why.push(`${from} ${all.length} traded minutes`); from = 'kraken'; all = await krCandles(c).catch(e => { why.push(`kraken ${String(e?.message || e).slice(0, 50)}`); return null; }); if (!all || all.length < 20) { why.push(`kraken ${all ? all.length + ' traded minutes' : 'nothing'}`); from = 'bitstamp'; all = await bsCandles(c).catch(() => null); } if (!all || all.length < 20) { vSrcAdd(c, 'none', why); console.log(`vol ${c}: no candles from Coinbase, Kraken or Bitstamp`); return null; } }
    all.sort((a, b) => a[0] - b[0]);   // oldest first: [time, low, high, open, close, volume]
    if (kept) { const m0 = now - now % 60, L = all[all.length - 1]; if (L[0] === m0) all[all.length - 1] = [L[0], Math.min(L[1], kept), Math.max(L[2], kept), L[3], kept, L[5]]; else if (L[0] < m0) all.push([m0, kept, kept, kept, kept, 1]); }   // MC 2026-12-23 kept minutes: Coinbase's price now is the newest minute's close, as a fresh list would have had it
    // MC 2026-12-19 Coinbase's exchange feed froze at 11:03 AM (BTC stuck at 47,159.99, BNB at 455.50, while Kraken and Coinbase's own
    // spot price moved on) and Mitchell's charts went blank; readings after it put NEAR's 94c NO on the wrong side of its target.
    // Fresh candles were only asked of Kraken when Coinbase sent fewer than 20, never when it sent plenty of old ones. Now when
    // Coinbase's newest minute is over 2 minutes old, Kraken's minutes are asked for and used whole if theirs are fresher, so the
    // cushion, likely line, trend and swing all come from live prices.
    // MC 2026-12-19 the switch waits until Coinbase's newest minute is over 6 minutes old (it was 2). A coin can go a few minutes
    // without a trade on Coinbase: over 10 quiet hours BNB had 23 gaps over 2 minutes, the longest 4, while the other 8 traded
    // every minute or two. At 2 minutes a quiet BNB would have been read from Bitstamp, which is thinner still.
    if (from !== 'kraken' && now - all[all.length - 1][0] > CBSTALE) { const kr = await krCandles(c).catch(() => null); if (kr && kr.length >= 20) { kr.sort((a, b) => a[0] - b[0]); const ka = now - kr[kr.length - 1][0], ca = now - all[all.length - 1][0]; if (ka < ca - 30) { why.push(`Coinbase newest minute ${ca}s old`); console.log(`vol ${c}: Coinbase newest minute ${ca}s old, Kraken ${ka}s, using Kraken`); all = kr; from = 'kraken'; } } }
    // MC 2026-12-19 and Bitstamp's when Kraken's were no fresher either (Kraken down too)
    if (from !== 'bitstamp' && now - all[all.length - 1][0] > CBSTALE) { const bs = await bsCandles(c).catch(() => null); if (bs && bs.length >= 20) { bs.sort((a, b) => a[0] - b[0]); const ba = now - bs[bs.length - 1][0], ca = now - all[all.length - 1][0]; if (ba < ca - 30) { why.push(`${from} newest minute ${ca}s old`); console.log(`vol ${c}: newest minute ${ca}s old (${from}), Bitstamp ${ba}s, using Bitstamp`); all = bs; from = 'bitstamp'; } } }
    // MC 2026-12-22 a backup exchange whose newest traded minute is over 6 minutes old gives no reading at all: its minutes are too
    // thin to measure the usual move, and a buy on them is a guess. Coinbase's own quiet gaps keep the handling they had.
    if ((from === 'kraken' || from === 'bitstamp') && now - all[all.length - 1][0] > CBSTALE) { vSrcAdd(c, from + ' too old', why); console.log(`vol ${c}: ${from} newest traded minute ${now - all[all.length - 1][0]}s old, no reading`); return null; }
    CCACHE[c] = { at: Date.now(), all };
    const rows = all.slice(-61); if (rows.length < 20) { console.log(`vol ${c}: only ${rows.length} candles`); return null; }
    const age = Math.round(Date.now() / 1000 - rows[rows.length - 1][0]); let px = rows[rows.length - 1][4], src = 'candle';
    if (age > 120) { src = 'stale';
      // MC 2026-12-19 asked in this order: Kraken and Coinbase's consumer spot price first, Coinbase's trading API and exchange
      // ticker last. On Dec 19 the exchange ticker answered at once with an hour-old price (it has no "stale" flag), so asking it
      // first could hand the reading a frozen price; it now only stands in when the live ones all fail.
      for (const [name, url, pick] of [...(KRP[c] ? [['kraken', `https://api.kraken.com/0/public/Ticker?pair=${KRP[c]}&_=${Date.now()}`, j => { const k0 = j?.result && Object.values(j.result)[0]; return k0 ? (+k0.a?.[0] + +k0.b?.[0]) / 2 : null; }]] : []), ['spot', `https://api.coinbase.com/v2/prices/${pid}/spot`, j => j?.data?.amount],
        ['bitstamp', `https://www.bitstamp.net/api/v2/ticker/${c.toLowerCase()}usd/`, j => j ? (+j.ask + +j.bid) / 2 : null], ['adv', `https://api.coinbase.com/api/v3/brokerage/market/products/${pid}`, j => j?.price], ['ticker', `https://api.exchange.coinbase.com/products/${pid}/ticker`, j => j?.price]]) {
        try { const t = await fetch(url, { headers: CBH }); if (!t.ok) { console.log(`vol ${c}: ${name} ${t.status}`); continue; } const v = Number(pick(await t.json())); if (v > 0) { px = v; src = name; break; } } catch (e) { console.log(`vol ${c}: ${name} threw`); } } }
    if (src === 'stale') console.log(`vol ${c}: STALE newest minute ${age}s old and no price source answered, so no likely line, trend, swing or dip for this check`);   // MC 2026-12-10 counted before deciding whether old minutes should stand in
    side = await side; if (side !== 'yes' && side !== 'no') return null;   // MC 2026-11-17 the trade check asks before it knows the side
    const out = volCalc(all, rows, px, strike, side, age, src); console.log(`vol ${c}: ok ${from} age ${age}s ${src} z ${out.z} z10 ${out.z10}`); out.from = from; vSrcAdd(c, from, why); return out;   // MC 2026-12-19 from: which exchange's minutes the reading used (adv/exchange are Coinbase), for Only buy on Coinbase readings
  } catch (e) { console.log(`vol ${c}: error ${e.message}`); return null; }
}
// the arithmetic, shared by the live reading and the repair pass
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


// MC 2026-11-10 the same reading rebuilt from Coinbase's history for a past trade check: candles up to the minute before `at`.
// Used to repair readings taken from a stale candle list, and to give older trades the 10-minute measure they never had.
let CCB = 4;      // Coinbase requests the repair may still make this minute
let CCB_MAX = 4;  // MC 2026-11-17 what that allowance starts at each pass: 4 on Cloudflare's free plan, more with PAID_PLAN set (see createKalshi)
const CC = {};   // coin -> { m: Map(second -> close), got: [[from, to]] } candles already pulled for the repair, kept in memory
async function volPast(c, strike, side, at) {
  const pid = CBPID[c]; if (!pid || !(strike > 0)) return null;
  const end = Math.floor(at / 60000) * 60 - 60, from = end - 299 * 60, K = CC[c] || (CC[c] = { m: new Map(), got: [] });
  // MC 2026-11-10 one request per reading got the repair rate-limited (429) within minutes. Trades of one coin sit 15 minutes
  // apart and each needs the 5 hours before it, so the windows overlap almost entirely: fetch only the stretch not already held,
  // 300 minutes at a time working backwards. About one request per 19 readings instead of one each.
  for (let guard = 0; guard < 3; guard++) {
    let need = null; for (let t = end; t >= from; t -= 60) if (!K.got.some(g => t >= g[0] && t <= g[1])) { need = t; break; }
    if (need == null) break;
    if (CCB <= 0) { const e = new Error('budget'); e.status = 'budget'; throw e; } CCB--;
    const s0 = need - 299 * 60;
    for (const k of await advCandles(pid, s0, need)) K.m.set(k[0], k[4]); K.got.push([s0, need]);
  }
  const all = []; for (let t = from; t <= end; t += 60) { const v = K.m.get(t); if (v != null) all.push([t, v, v, v, v, 0]); }
  const rows = all.slice(-61);
  if (rows.length < 20 || end - rows[rows.length - 1][0] > 180) return null;
  return volCalc(all, rows, rows[rows.length - 1][4], strike, side, 0, 'history');
}

// ---------- request signing (WebCrypto) ----------
function pemDer(pem) { const b = String(pem).replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, ''); const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };

export function createKalshi(state, env, keep) {
  const sql = sqlWatch(state.storage.sql), kv = state.storage;
  // MC 2026-11-17 Cloudflare's paid Workers plan allows 10,000 outside calls a run (the free plan 50) and far more computing
  // time. With PAID_PLAN set to 1 (a variable or secret on the worker) the fill-ins stop rationing: chart readings for past
  // trades, hand-buy readings, the second-by-second coin paths and late settles work through a backlog in minutes, and every
  // trade's minute-by-minute Kalshi prices are saved as they come in. Without it nothing changes, so a copy on the free plan
  // keeps the old limits. Kalshi's and Coinbase's own rate limits still apply either way (a 429 pauses the pass as before).
  // MC 2026-11-22 Steven set PAID_PLAN to 1 as a secret on a paid account and his chip still said free. Only an exact name and
  // an exact 1 counted, so a value saved as "1" with the quotes, or true, or a name in another case, read as not set and
  // nothing said why. The name is now matched in any case, the value may be 1, true, yes or on with or without quotes, and
  // the view says what the worker sees (paidSee: on, unset, or other for a value it does not recognise) so the chip can
  // say which it is. The value itself is never sent to the page.
  const paidRaw = (() => { try { const k = Object.keys(env || {}).find(k => /^paid[_-]?plan$/i.test(k.trim())); return k ? env[k] : env?.PAID_PLAN; } catch { return env?.PAID_PLAN; } })();
  const paidVal = typeof paidRaw === 'string' || typeof paidRaw === 'number' || typeof paidRaw === 'boolean' ? String(paidRaw).trim().replace(/^["']+|["']+$/g, '').trim().toLowerCase() : '';
  const PAID = ['1', 'true', 'yes', 'on'].includes(paidVal), paidSee = PAID ? 'on' : paidRaw == null || ['', '0', 'false', 'no', 'off'].includes(paidVal) ? 'unset' : 'other'; CCB_MAX = PAID ? 24 : 4;
  const mkMem = new Map();   // series -> the market the last minute scan saw open, so the trade check can skip the market list
  sql.exec('CREATE TABLE IF NOT EXISTS kt (tk TEXT PRIMARY KEY, close INTEGER, j TEXT)');
  sql.exec('CREATE TABLE IF NOT EXISTS ko (tk TEXT PRIMARY KEY, at INTEGER, j TEXT)');
  sql.exec('CREATE TABLE IF NOT EXISTS k2 (tk TEXT PRIMARY KEY, close INTEGER, j TEXT)');   // second-look entries, kept apart from the mark records so nothing else counts them
  sql.exec('CREATE TABLE IF NOT EXISTS k5 (tk TEXT PRIMARY KEY, close INTEGER, j TEXT)');   // Claude's pick, high confidence: its buys after the trade check
  sql.exec('CREATE TABLE IF NOT EXISTS k4 (tk TEXT PRIMARY KEY, close INTEGER, j TEXT)');   // Claude's pick, later watched: its buys after the trade check, same shape as k2
  sql.exec('CREATE TABLE IF NOT EXISTS k3 (tk TEXT PRIMARY KEY, close INTEGER, j TEXT)');   // every coin's price and trend at minute 10, for the Wait for the trend lab
  let rec2 = new Map(), rec3 = new Map(), rec4 = new Map(), rec5 = new Map(), lsRows = [], lsDone = 0, xRows = [], bRows = [], eRows = [], hRows = [], llRows = [], fRows = [], sRows = [], rRows = [], l2Rows = [], mRows = [];
  let cfgL = null;   // live rules (LIVE_KEYS), seeded from paper the first time
  let rec = null, L = null, cfgP = null, ctlL = null, scan = [], scanAt = 0, view = null, viewDirty = true, viewAt = 0;
  const st = { bal: null, balAt: 0, lastErr: null, errAt: 0, host: 0, sellAllDone: 0, stopped: null, keyOk: null, shard: {}, xferAt: 0, lastXfer: null, lastMark: 0 };
  const logs = [];
  // MC 2026-11-09 log lines also go to console so `wrangler tail` can confirm entries without the dashboard
  // MC 2026-12-16 audit item 9: about a hundred quiet catches meant a failure showed nowhere unless someone went looking (three
  // sub accounts sat on old cash for two hours on Dec 15). Anything said that reads like a problem is also kept, the last 50 with
  // the time, saved across restarts (kerrs) and sent with klive for the Problems card on the Live account page.
  const errs = []; let errDirty = false;
  const say = s => { logs.push(`${new Date().toISOString().slice(11, 19)} ${s}`); if (logs.length > 60) logs.shift(); console.log('kx ' + s);
    if (/error|fail|refus|reject|could not|couldn't|slow down|429|timed? ?out|not paid|stuck|missing/i.test(s)) { errs.push([Date.now(), String(s).slice(0, 300)]); if (errs.length > 50) errs.shift(); errDirty = true; } };
  async function load() {
    if (rec) return;
    rec = loadT('kt'); rec2 = loadT('k2'); rec3 = loadT('k3'); rec4 = loadT('k4'); rec5 = loadT('k5');
    lsRows = []; for (const row of sql.exec('SELECT j FROM kls WHERE d >= ?', etDay(Date.now() - 60 * 86400000))) { try { lsRows.push(...JSON.parse(row.j)); } catch { } }
    xRows = []; for (const row of sql.exec('SELECT j FROM kxr WHERE d >= ?', etDay(Date.now() - 60 * 86400000))) { try { xRows.push(...JSON.parse(row.j)); } catch { } }
    bRows = []; for (const row of sql.exec('SELECT j FROM kbc WHERE d >= ?', etDay(Date.now() - 90 * 86400000))) { try { bRows.push(...JSON.parse(row.j)); } catch { } }
    eRows = []; for (const row of sql.exec('SELECT j FROM keb WHERE d >= ?', etDay(Date.now() - 90 * 86400000))) { try { eRows.push(...JSON.parse(row.j)); } catch { } }
    hRows = []; for (const row of sql.exec('SELECT j FROM khl WHERE d >= ?', etDay(Date.now() - 90 * 86400000))) { try { hRows.push(...JSON.parse(row.j)); } catch { } }
    llRows = []; for (const row of sql.exec('SELECT j FROM kll WHERE d >= ?', etDay(Date.now() - 45 * 86400000))) { try { llRows.push(...JSON.parse(row.j)); } catch { } }
    sRows = []; try { for (const row of sql.exec('SELECT j FROM ksc WHERE d >= ?', etDay(Date.now() - 90 * 86400000))) { try { sRows.push(...JSON.parse(row.j)); } catch { } } } catch { }
    mRows = []; try { for (const row of sql.exec('SELECT j FROM kms WHERE d >= ?', etDay(Date.now() - 90 * 86400000))) { try { mRows.push(...JSON.parse(row.j)); } catch { } } } catch { }
    rRows = []; try { for (const row of sql.exec('SELECT j FROM krc WHERE d >= ?', etDay(Date.now() - 120 * 86400000))) { try { rRows.push(...JSON.parse(row.j)); } catch { } } } catch { }
    l2Rows = []; try { for (const row of sql.exec('SELECT j FROM kl2 WHERE d >= ?', etDay(Date.now() - 120 * 86400000))) { try { l2Rows.push(...JSON.parse(row.j)); } catch { } } } catch { }
    fRows = []; for (const row of sql.exec('SELECT j FROM kfs WHERE d >= ?', etDay(Date.now() - 90 * 86400000))) { try { fRows.push(...JSON.parse(row.j)); } catch { } }
    L = new Map(); for (const r of sql.exec('SELECT j FROM ko')) { try { const j = JSON.parse(r.j); L.set(j.key || j.tk, j); } catch {} }
    cfgP = { ...PAPER_DEF, ...((await kv.get('kcfg')) || {}) };
    edgeS = (await kv.get('kedge')) || { seen: {}, mon: {} }; EDGE_FOUND = edgeS.latest?.found || [];
    checkS = (await kv.get('kcheck')) || {}; hcSet(checkS.j);
    { const l = await kv.get('kcfgL'); if (l) cfgL = { ...pickL(PAPER_DEF), ...l }; else { cfgL = pickL(cfgP); cfgL.bcFast = 0; cfgL.hlPath = 0; cfgL.chkZy = 0; cfgL.chkZn = 0; cfgL.holSide = 0; cfgL.strongTop = 0; await kv.put('kcfgL', cfgL); }
      if (l && l.bcFast == null) cfgL.bcFast = 0; if (l && l.hlPath == null) cfgL.hlPath = 0; if (l && l.chkZy == null) cfgL.chkZy = 0; if (l && l.chkZn == null) cfgL.chkZn = 0; if (l && l.holSide == null) cfgL.holSide = 0; if (l && l.strongTop == null) cfgL.strongTop = 0; }   // MC 2026-12-31 nor the NO cushion paper starts with (note at sideBar)
        // MC 2026-12-29 live keeps BTC catch-up's one look a minute until its own switch is turned on (note at bcBase)
    ctlL = { enabled: false, sizeUsd: 10, dailyLossUsd: 100, sellAllAt: 0, ...((await kv.get('kctl')) || {}) };
    apiV = (await kv.get('kapi')) || null;
    { const e = await kv.get('kerrs'); if (Array.isArray(e)) errs.unshift(...e.slice(-50)); }
    kmoney = (await kv.get('kmoney')) || null; undoL = (await kv.get('kundoL')) || null;
    klogos = (await kv.get('klogos')) || {};
    const s = (await kv.get('kst')) || {}; st.sellAllDone = s.sellAllDone || 0;
    await books.load(); await vault.load();
    try { await ebSeeLoad(); } catch { }
    try { await sideLoad(); } catch { }
    try { bcFill(); } catch (e) { say('BTC catch-up second look fill error: ' + e.message); }
    // MC 2026-11-24 the early cushion's start was 2.5 for under an hour (1.3.117) and saved 2s were moved up with it. Then the
    // export showed early buys at a cushion of 2 or more were 28 for 28 and six of those seven markets sat between 2 and 2.5,
    // so the start is 2 again. Only a copy that ran that move (kmpz25) is moved back, once; nobody else is touched.
    // MC 2026-12-11 once: a paper record with steps in its account count (saved before counts redrew the whole bank) goes to the count it has now, from the start
    if (!(await kv.get('kac1'))) { if ((cfgP.acLog || []).length > 1 || (cfgP.acLog?.[0]?.at || 0) > 0) { cfgP = { ...cfgP, acLog: [{ at: 0, n: Math.min(10, Math.max(1, Math.round(cfgP.paperAccts || 1))) }] }; await kv.put('kcfg', cfgP); } await kv.put('kac1', 1); }
    if ((await kv.get('kmpz25')) && !(await kv.get('kmpz20'))) { if (cfgL && cfgL.mpPreZ === 2.5) { cfgL = { ...cfgL, mpPreZ: 2 }; await kv.put('kcfgL', cfgL); } await books.preZ20(); await kv.put('kmpz20', 1); }
    // MC 2026-12-02 once: accounts stopped today by a protect profit step that was lowered after the loss start trading again
    // without the step being saved twice by hand (books.js lockFix has the reasoning).
    if (!(await kv.get('klockfix1'))) { const r = dayRunOf(todayL(), cfgL?.lockFrom && etDay(cfgL.lockFrom) === etDay(Date.now()) ? cfgL.lockFrom : 0); if (books.lockUnder(cfgL, r)) { cfgL = { ...cfgL, lockFrom: Date.now() }; await kv.put('kcfgL', cfgL); say('LIVE protect profit high restarted'); } await books.lockFix(cfgL); await kv.put('klockfix1', 1); }
  }
  // MC 2026-11-12 the dashboard went down: "Exceeded allowed rows read in Durable Objects free tier" (5 million a day). Cloudflare
  // drops this object from memory seconds after each minute's tick when nobody has the page open, so nearly every tick started
  // cold and read every row of kt, k2 and k3 again. A few thousand rows times 1,440 ticks crossed the limit once the log was
  // about five days long. Records now live one row each only while their window is recent. Once a 6-hour block is two hours
  // past, its records are packed into one row of kp, and blocks older than two days are merged into one row a day. A cold
  // start reads a few hundred rows instead of everything. A packed record that changes later (a late settle, a share kept
  // worked out afterwards) rewrites its one pack row.
  sql.exec('CREATE TABLE IF NOT EXISTS kp (t TEXT, b TEXT, j TEXT, PRIMARY KEY (t, b))');
  // the last-30-seconds readings, one row a day so a cold start reads a few dozen rows however long the log gets
  sql.exec('CREATE TABLE IF NOT EXISTS kls (d TEXT PRIMARY KEY, j TEXT)');
  const lsSave = d => sql.exec('INSERT OR REPLACE INTO kls (d, j) VALUES (?, ?)', d, JSON.stringify(lsRows.filter(r => etDay(r.close) === d)));
  // the early and later-watched paper buys of the two Claude's pick labs, kept the same way
  sql.exec('CREATE TABLE IF NOT EXISTS kxr (d TEXT PRIMARY KEY, j TEXT)');
  sql.exec('CREATE TABLE IF NOT EXISTS kbc (d TEXT PRIMARY KEY, j TEXT)');
  sql.exec('CREATE TABLE IF NOT EXISTS keb (d TEXT PRIMARY KEY, j TEXT)');   // MC 2026-12-26 Early pick log (note at ebLook)
  sql.exec('CREATE TABLE IF NOT EXISTS khl (d TEXT PRIMARY KEY, j TEXT)');   // MC 2026-12-26 Price held log (note at hlLook)
  sql.exec('CREATE TABLE IF NOT EXISTS kll (d TEXT PRIMARY KEY, j TEXT)');   // MC 2026-12-27 Late lock log (note at llLook)
  sql.exec('CREATE TABLE IF NOT EXISTS ksc (d TEXT PRIMARY KEY, j TEXT)');
  sql.exec('CREATE TABLE IF NOT EXISTS kms (d TEXT PRIMARY KEY, j TEXT)');
  const sSave = d => sql.exec('INSERT OR REPLACE INTO ksc (d, j) VALUES (?, ?)', d, JSON.stringify(sRows.filter(r => etDay(r.close) === d)));
  const mSave = d => sql.exec('INSERT OR REPLACE INTO kms (d, j) VALUES (?, ?)', d, JSON.stringify(mRows.filter(r => etDay(r.close) === d)));
  sql.exec('CREATE TABLE IF NOT EXISTS krc (d TEXT PRIMARY KEY, j TEXT)');
  const rSave = d => sql.exec('INSERT OR REPLACE INTO krc (d, j) VALUES (?, ?)', d, JSON.stringify(rRows.filter(r => etDay(r.close) === d)));
  sql.exec('CREATE TABLE IF NOT EXISTS kl2 (d TEXT PRIMARY KEY, j TEXT)');
  const l2Save = d => sql.exec('INSERT OR REPLACE INTO kl2 (d, j) VALUES (?, ?)', d, JSON.stringify(l2Rows.filter(r => etDay(r.close) === d)));
  const eSave = d => sql.exec('INSERT OR REPLACE INTO keb (d, j) VALUES (?, ?)', d, JSON.stringify(eRows.filter(r => etDay(r.close) === d)));
  const hSave = d => sql.exec('INSERT OR REPLACE INTO khl (d, j) VALUES (?, ?)', d, JSON.stringify(hRows.filter(r => etDay(r.close) === d)));
  const llSave = d => sql.exec('INSERT OR REPLACE INTO kll (d, j) VALUES (?, ?)', d, JSON.stringify(llRows.filter(r => etDay(r.close) === d)));
  const bSave = d => sql.exec('INSERT OR REPLACE INTO kbc (d, j) VALUES (?, ?)', d, JSON.stringify(bRows.filter(r => etDay(r.close) === d)));
  sql.exec('CREATE TABLE IF NOT EXISTS kfs (d TEXT PRIMARY KEY, j TEXT)');
  const fSave = d => sql.exec('INSERT OR REPLACE INTO kfs (d, j) VALUES (?, ?)', d, JSON.stringify(fRows.filter(r => etDay(r.close) === d)));
  const xSave = d => sql.exec('INSERT OR REPLACE INTO kxr (d, j) VALUES (?, ?)', d, JSON.stringify(xRows.filter(r => etDay(r.close) === d)));
  const H6 = 6 * 3600000, DAY = 86400000, TBL = ['kt', 'k2', 'k3', 'k4', 'k5'];
  const where = { kt: new Map(), k2: new Map(), k3: new Map(), k4: new Map(), k5: new Map() }, packs = { kt: new Map(), k2: new Map(), k3: new Map(), k4: new Map(), k5: new Map() };   // ticker -> pack id, pack id -> tickers
  const mapOf = t => t === 'kt' ? rec : t === 'k2' ? rec2 : t === 'k4' ? rec4 : t === 'k5' ? rec5 : rec3;
  function loadT(t) {
    const m = new Map(); where[t].clear(); packs[t].clear();
    for (const r of sql.exec('SELECT b, j FROM kp WHERE t = ?', t)) { let a = []; try { a = JSON.parse(r.j); } catch {} const set = new Set(); packs[t].set(r.b, set);
      for (const j of a) { const was = where[t].get(j.ticker); if (was != null) packs[t].get(was)?.delete(j.ticker); m.set(j.ticker, slim(j)); where[t].set(j.ticker, r.b); set.add(j.ticker); } }
    // a single row is always newer than the packed copy
    for (const r of sql.exec(`SELECT j FROM ${t}`)) { try { const j = JSON.parse(r.j), was = where[t].get(j.ticker); if (was != null) { packs[t].get(was)?.delete(j.ticker); where[t].delete(j.ticker); } m.set(j.ticker, j); } catch {} }
    return m;
  }
  function writePack(t, id) {
    const set = packs[t].get(id), m = mapOf(t), a = set ? [...set].map(k => m.get(k)).filter(Boolean) : [];
    if (!a.length) { sql.exec('DELETE FROM kp WHERE t = ? AND b = ?', t, id); packs[t].delete(id); return; }
    sql.exec('INSERT OR REPLACE INTO kp (t, b, j) VALUES (?, ?, ?)', t, id, JSON.stringify(a));
  }
  const saveT = (t, r) => { const id = where[t].get(r.ticker); if (id != null) writePack(t, id); else sql.exec(`INSERT OR REPLACE INTO ${t} (tk, close, j) VALUES (?, ?, ?)`, r.ticker, r.close, JSON.stringify(r)); };
  // remove records for good (the caller has already taken them out of the map)
  function dropT(t, keys) { const dirty = new Set(); for (const k of keys) { const id = where[t].get(k); if (id == null) sql.exec(`DELETE FROM ${t} WHERE tk = ?`, k); else { packs[t].get(id)?.delete(k); where[t].delete(k); dirty.add(id); } } for (const id of dirty) writePack(t, id); }
  function compact(now) {
    for (const t of TBL) { const m = mapOf(t), seal = Math.floor((now - 2 * 3600000) / H6), byB = {};
      for (const [k, r] of m) { if (where[t].has(k)) continue; const b = Math.floor(r.close / H6); if (b < seal) (byB[b] = byB[b] || []).push(k); }
      for (const [b, ks] of Object.entries(byB)) { const id = 'h' + b, set = packs[t].get(id) || new Set(); packs[t].set(id, set); for (const k of ks) { set.add(k); where[t].set(k, id); } writePack(t, id); for (const k of ks) sql.exec(`DELETE FROM ${t} WHERE tk = ?`, k); }   // left as they are until the next start: something may still be holding the row
      const dSeal = Math.floor((now - 2 * DAY) / DAY), byD = {};
      for (const id of packs[t].keys()) if (id[0] === 'h') { const d = Math.floor(+id.slice(1) * H6 / DAY); if (d < dSeal) (byD[d] = byD[d] || []).push(id); }
      for (const [d, ids] of Object.entries(byD)) { const did = 'd' + d, set = new Set(packs[t].get(did) || []); for (const id of ids) for (const k of packs[t].get(id)) set.add(k);
        if (set.size > 1200) continue;   // a row holds 2 MB at most; a day is under 900 records, so this only guards against the odd case
        packs[t].set(did, set); for (const k of set) where[t].set(k, did); writePack(t, did); for (const id of ids) { sql.exec('DELETE FROM kp WHERE t = ? AND b = ?', t, id); packs[t].delete(id); } }
    }
  }
  const saveRec = r => saveT('kt', r), saveRec2 = r => saveT('k2', r), saveRec3 = r => saveT('k3', r), saveRec4 = r => saveT('k4', r), saveRec5 = r => saveT('k5', r);
  const saveL = x => sql.exec('INSERT OR REPLACE INTO ko (tk, at, j) VALUES (?, ?, ?)', x.key || x.tk, x.at, JSON.stringify(x));
  // MC 2026-11-21 a sold trade set apart so its market can be bought again (books.js addOf): its own key, the market's key freed
  const setApart = x => { if (L.get(x.tk) === x) L.delete(x.tk); x.key = apartKey(x); L.set(x.key, x); saveL(x); };
  const ctl = () => ({ enabled: ctlL.enabled === true, autoPause: ctlL.autoPause === true || ctlL.pauseDay === etDay(Date.now()), pauseToday: ctlL.autoPause !== true && ctlL.pauseDay === etDay(Date.now()), pauseTo: +ctlL.pauseTo || 0, paused: pauseOn(+ctlL.pauseTo || 0), sizeUsd: Math.min(HARD.maxSize, Math.max(5, +ctlL.sizeUsd || 10)), dailyLossUsd: Math.max(10, +ctlL.dailyLossUsd || 100), sellAllAt: +ctlL.sellAllAt || 0, at: ctlL.at || 0, allWinUsd: Math.max(0, +ctlL.allWinUsd || 0), minBank: ctlL.minBank ?? HARD.minBank, strat: Array.isArray(ctlL.strat) ? ctlL.strat : [] });

  // ---------- signed requests ----------
  let KEY = null;
  const activeSeries = () => cfgP?.coins?.length ? SERIES.filter(s => cfgP.coins.includes(coin(s))) : SERIES;
  // MC 2026-11-14 the trade check reads every coin paper or live trades; a coin only live trades is recorded with lo set, and the
  // paper book and labs leave those rows out
  const liveSeries = () => cfgL?.coins?.length ? SERIES.filter(s => cfgL.coins.includes(coin(s))) : SERIES;
  const scanSeries = () => { const a = new Set(activeSeries()); if (ctlL?.enabled || books.anyOn()) for (const x of liveSeries()) a.add(x); { const oc = books.ownCoins(); for (const x of SERIES) if (oc === null || oc.includes(coin(x))) a.add(x); } return SERIES.filter(x => a.has(x)); };
  wBorn.push(Date.now()); if (wBorn.length > 60) wBorn.shift();
  const hasKeys = () => !!(env.KALSHI_KEY_ID && env.KALSHI_PRIVATE_KEY);
  async function key() {
    if (KEY) return KEY;
    if (!hasKeys()) throw new Error(env.KEY_HELP ? 'no Kalshi key connected' : 'no Kalshi key set in Cloudflare (KALSHI_KEY_ID, KALSHI_PRIVATE_KEY)');
    const der = pemDer(env.KALSHI_PRIVATE_KEY);
    try { KEY = { k: await crypto.subtle.importKey('pkcs8', der, { name: 'Ed25519' }, false, ['sign']), alg: { name: 'Ed25519' } }; }
    catch { KEY = { k: await crypto.subtle.importKey('pkcs8', der, { name: 'RSA-PSS', hash: 'SHA-256' }, false, ['sign']), alg: { name: 'RSA-PSS', saltLength: 32 } }; }
    return KEY;
  }
  async function sign(method, p) {
    const k = await key(), ts = String(Date.now());
    const sig = await crypto.subtle.sign(k.alg, k.k, new TextEncoder().encode(ts + method + p.split('?')[0]));
    return { 'KALSHI-ACCESS-KEY': String(env.KALSHI_KEY_ID).trim().replace(/^["']|["']$/g, ''), 'KALSHI-ACCESS-TIMESTAMP': ts, 'KALSHI-ACCESS-SIGNATURE': b64(sig) };
  }
  async function kreq1(method, p, body) {
    let last = null;
    for (let i = 0; i < HOSTS.length; i++) {
      const h = HOSTS[(st.host + i) % HOSTS.length], full = API + p;
      try {
        kSeen('Main', method, p);
        const r = await fetch(h + full, { method, headers: { accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}), ...(await sign(method, full)) }, body: body ? JSON.stringify(body) : undefined });
        const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {}
        if (r.status === 429) kTurned('Main', method, p, t, kHd(r));
        last = { ok: r.ok, status: r.status, j, t: t.slice(0, 300) };
        if (r.status === 404 && i < HOSTS.length - 1) continue;
        if (r.ok) st.host = (st.host + i) % HOSTS.length;
        return last;
      } catch (e) { last = { ok: false, status: 0, t: e.message }; }
    }
    return last;
  }
  async function kreq(method, p, body) { for (let a = 0; a < 4; a++) { const r = await kreq1(method, p, body); if (r?.status !== 429 || a === 3) return r; await sleep(700 * (a + 1)); } }
  const errOf = r => r?.j?.error?.message || r?.j?.message || r?.j?.error || r?.t || 'no answer';
  // MC 2026-11-11 live books on subaccounts (books.js): each with its own locked key, made and funded with the main key
  // MC 2026-12-22 The cushion a live buy was made at, for the hist rows (column 10). First try read x.v.z, which live rows do not
  // carry: every row came back empty. The reading is on the row as vol, or in the market's record (the later-buy record for a later buy).
  const zAtBuy = x => x.vol?.z ?? (x.hand ? null : (x.late ? rec4.get(x.tk)?.vol?.z : null) ?? rec.get(x.tk)?.vol?.z ?? null);
  const books = createBooks({ zAtBuy, balTurn, kSeen, kTurned, kHd, touch: () => { viewDirty = true; }, newsWhy, srcWhy, dropWhy, askNow: (tk, side) => askNow(tk, side), mainCfg: () => cfgL, allWhy: () => allWhy(), pendOf: (rows, pay, h, b) => pendOf(rows, pay, h, b), paidAlready: (h, b, c, k) => paidAlready(h, b, c, k), state, env, say, HOSTS, API, XI, coin, etDay, etHour, pauseOn, pauseText, fee, passNet, passHist, volOf: tk => rec.get(tk)?.vol, stratAt, stratSince, mainReq: (m, p, b) => kreq(m, p, b), mainKeys: () => hasKeys(), mainShards: async () => { st.balAt = 0; const b = await balance(true); return b == null ? null : st.shard; }, orderLimit, fillMerge, resOf: tk => { const r = rec.get(tk)?.result; return r === 'yes' || r === 'no' ? r : null; }, strikeOf: tk => rec.get(tk)?.strike ?? rec4?.get(tk)?.strike ?? null, flOf: tk => { try { return flTk(tk); } catch { return null; } }, labName: id => labDefs(cfgP).find(l => l.id === id)?.name || id });
  // MC 2026-12-19 audit, notifications: alerts beyond buys, wins and losses. aq holds ones raised where they happen (an order Kalshi
  // refused, a hand buy that missed on some accounts); events() adds the ones it can see from state (daily stop or target hit, live
  // switched off, a coin read from a backup exchange, two losing windows in a row, the day's summary at 9 PM). Each has its own
  // switch per device (push.js alert prefs).
  const aq = []; let aqK = 0;
  const fail = m => { st.lastErr = m; st.errAt = Date.now(); say('LIVE ' + m); if (/refus|reject/i.test(String(m)) && Date.now() - aqK > 600000) { aqK = Date.now(); aq.push({ cat: 'kalshi', title: 'Kalshi refused an order', body: String(m).slice(0, 180) }); } };
  const vq = [];   // vault notices waiting for the next push
  const vault = createVault({ kv, say, XI, etDay, etHour, fail, mainReq: (m, p, b) => kreq(m, p, b), mainKeys: () => hasKeys(),
    mainBal: async force => { if (force) st.balAt = 0; await balance(true); return st.bal == null ? null : { bal: st.bal, shard: st.shard }; }, mainCash: () => st.bal,
    liveTrades: () => [...L.values()], openLive: () => [...L.values()].some(x => x.fill > 0 && !x.result), bookSubs: () => books.view().map(b => b.sub),
    viewDirty: () => { viewDirty = true; }, notify: e => vq.push(e) });

  // ---------- bench: a coin sits out while its rule trades over the last cold days netted below zero ($50 a trade) ----------
  function coldSet(at, cfg = cfgP) {
    const days = cfg.coldDays; if (!(days > 0)) return new Set();
    const cut = at - days * 86400000, net = {};
    for (const r of rec.values()) { if (!r.result || r.result === 'void' || !(r.ask >= 0.9) || r.close <= cut || r.close > at) continue; const px = r.avgN || r.ask, n = Math.floor(50 / px); const c = coin(r.series); net[c] = (net[c] || 0) + (r.won ? n : 0) - n * px - fee(px, n); }
    return new Set(Object.entries(net).filter(([, v]) => v < 0).map(([k]) => k));
  }

  // ---------- live account ----------
  // today's passes walked as the accounts could have taken them (passRun), Main and every book together, kept a minute
  let prC = null; const passR = () => { const now = Date.now(); if (prC && now - prC.at < 60000) return prC.v; let v = null;
    try { const c = ctl(), cap = Math.min(HARD.maxPerWindow, cfgL.winCap ?? 9), acc = [{ id: 'main', bal: st.bal, size: c.sizeUsd, loss: c.dailyLossUsd, win: +cfgL.dailyWinUsd || 0, gbPct: +cfgL.giveBackPct || 0, gbMin: cfgL.giveBackMin, cap, floor: c.minBank ?? HARD.minBank, rows: todayL() }, ...(books.passIn?.(cfgL) || [])];
      v = passRun(acc, { allWinUsd: c.allWinUsd, resOf: tk => rec.get(tk)?.result }); } catch (e) { say('passRun: ' + (e?.message || e)); }
    prC = { at: now, v }; return v; };
  let phC = null; const passH = () => { const now = Date.now(); if (!phC || now - phC.at > 120000) phC = { at: now, v: passHist([...L.values()], ctl().sizeUsd, tk => rec.get(tk)?.result, tk => rec.get(tk)?.vol, now, cfgL) }; return phC.v; };   // passHist above
  const todayL = () => { const d = etDay(Date.now()); return [...L.values()].filter(x => etDay(x.at) === d); };
  const realized = l => l.reduce((a, x) => a + (x.pnl ?? 0), 0);
  // MC 2026-12-02 request 17 (Steven): "give me the ability to stop trading if I hit an overall target across all accounts,
  // individual levels would still be followed". Each account's own profit target only sees its own day, so on a day the
  // accounts trade unevenly the total can be past what he wanted while most accounts are still short of theirs and keep
  // buying. allWinUsd (Live account, 0 is off, which it is unless set) is one target for today's result on Main and every
  // sub account added up: at or past it, no account makes a new automatic buy. It reads the total at each buy, like the
  // per-account target, so if open trades settle and pull the total back under, buying starts again. Buys by hand are not
  // blocked, the quote only says the target is hit.
  const allNet = () => realized(todayL()) + books.dayNet();
  const allWhy = () => { const tg = ctl().allWinUsd; if (!(tg > 0)) return null; const n = allNet(); return n >= tg ? `daily profit target hit across all accounts (+$${n.toFixed(2)} of $${tg.toFixed(0)})` : null; };
  // MC 2026-11-22 Mitchell: the cash on a win notification was short, it went out before every account's balance had loaded. Kalshi
  // posts a result a little before it pays, so the balance read right after a settle can still be the old one. The books already
  // wait for their payout (books.js payExp); Main now does the same: a win notes what is due (mainPay), the balance is read
  // again every 10 seconds until it shows, two minutes at most, and the settle notification is held until Main and every
  // book have caught up (events, below) so its cash line is the real total.
  // MC 2026-11-26 Mitchell: "my accounts still seem to take a while to load after a win". The wait is Kalshi's: it posts the result
  // a minute or two after the close and pays a little after that, and until then the cash on Home is the old figure with nothing
  // to say more is coming. Two changes. The look for a result is every 10 seconds for the first three minutes after a close (it
  // was every 20). And the view carries what is in flight for each account (pendOf): positions past their close with no result
  // yet and what they pay if they win, and winnings Kalshi has called but not paid, so Home can show it under the cash.
  // cash from the last read before a market closed against the cash now: up by half the payout or more means Kalshi has paid
  const paidAlready = (hist, bal, close, keep) => { let base = null; for (const h of hist || []) { if (h[0] < close + 5000) base = h[1]; else break; } return base != null && bal != null && bal >= base + keep / 2; };
  const pendOf = (rows, pay, hist, bal) => { const now = Date.now(); let n = 0, usd = 0; for (const x of rows) { if (x.result || !(x.fill > 0) || now < x.close || now > x.close + 900000) continue; const keep = x.fill - (x.sold?.fill || 0); if (keep > 0 && !paidAlready(hist, bal, x.close, keep)) { n++; usd += keep; } } return { n, usd: +usd.toFixed(2), pay: +(pay || 0).toFixed(2) }; };
  let mainPay = null;
  const mainWait = () => !!mainPay && Date.now() - mainPay.at <= 120000;
  async function mainPayRead() { if (!mainPay) return; if (!mainWait()) { mainPay = null; return; } st.balAt = 0; try { await balance(); } catch { } if (st.bal != null && mainPay.was != null && st.bal >= mainPay.was + mainPay.exp / 2) mainPay = null; }
  async function balance(force, quick) {
    if (Date.now() - st.balAt < (force ? 30000 : 60000)) return st.bal;
    if (st.bal != null && Date.now() - (st.slowAt || 0) < 45000) return st.bal;   // MC 2026-12-15 just turned away by Kalshi (429): use the balance in hand, as the books do (books.js balance)
    // MC 2026-11-15 the per-shard reads below made every balance check three calls and Steven's copy ran into Cloudflare's cap
    // on calls per run. The split is read again only when the total changed, when balAt was set to 0 (fill, settle, transfer),
    // or after 10 minutes; otherwise the last split is kept. See books.js balance() for the same change.
    const stale = !st.balAt, was = st.bal, keep = st.shard;
    // MC 2026-12-20 every balance read takes its turn (balTurn). gate marks a read that was not sent because the slot was taken;
    // it is not a refusal from Kalshi, so it sets no 45 s hold and leaves no note. A real refusal is asked once more on its next turn.
    const ask = async p => { if (!(await balTurn(quick))) return { ok: false, status: 429, gate: 1 }; let x = await kreq1('GET', p); if (x?.status === 429 && !quick && await balTurn(false)) x = await kreq1('GET', p); return x; };
    const r = await ask('/portfolio/balance'); if (r?.status === 429 && !r.gate) st.slowAt = Date.now();   // MC 2026-12-15 one ask on the way to an order (quick): kreq waited up to 4.2 s on a 429 (see books.js balance)
    if (r?.ok) { const j = r.j || {}; st.bal = j.balance_dollars != null ? +j.balance_dollars : j.balance != null ? j.balance / 100 : null; st.balAt = Date.now(); if (st.bal != null) { (st.hist = st.hist || []).push([st.balAt, st.bal]); if (st.hist.length > 14) st.hist.shift(); } st.keyOk = true; st.shard = {}; for (const b of j.balance_breakdown || []) st.shard[b.exchange_index] = +b.balance;
      // MC 2026-11-15 Steven's live orders were all refused and the top-up kept failing with "could not move $600.00 ... insufficient
      // balance" while his main account held $420.76, after he put money into subaccounts. The top-up trusted balance_breakdown
      // for what sits on shard 0, and Kalshi's docs do not say that breakdown is limited to the account asked about; his numbers
      // fit a breakdown that counts the subaccounts' money too. So when the breakdown does not add up to this account's own
      // balance (or is missing), each shard is asked for by itself with exchange_index, which is scoped to the account.
      const sum = Object.values(st.shard).reduce((x, v) => x + v, 0);
      if (st.bal != null && (!(j.balance_breakdown || []).length || Math.abs(sum - st.bal) > 0.01)) {
        if (!stale && was === st.bal && keep && Object.keys(keep).length && Date.now() - (st.shAt || 0) < 600000) st.shard = keep; else {
        const val = q => q?.ok ? (q.j?.balance_dollars != null ? +q.j.balance_dollars : q.j?.balance != null ? q.j.balance / 100 : null) : null;
        // MC 2026-11-15 second pass. With a book holding $200 the main account still read "$643.15 on crypto" against $443.15 of
        // cash, so asking by exchange_index alone also came back counting the subaccount. The primary account is now named in the
        // request (subaccount=0). If the two shards still add up to more than this account's own cash, what the books hold on
        // each shard (read with their own keys) is taken off, and whatever is left is held to the account's cash, so the main
        // account is never shown, or sized, with money that belongs to a book.
        const a0 = await ask('/portfolio/balance?subaccount=0&exchange_index=0'), ax = await ask(`/portfolio/balance?subaccount=0&exchange_index=${XI}`);
        // a pool read that was not sent: keep the last split and ask again next time (shAt 0), not a split made from half an answer
        if (a0?.gate || ax?.gate) { if (keep && Object.keys(keep).length) st.shard = keep; st.shAt = 0; } else {
        let v0 = val(a0) ?? st.shard[0] ?? 0, vx = val(ax) ?? st.shard[XI] ?? 0;
        // MC 2026-11-23 Mitchell's Main showed "$0.00 on crypto" against $335.56 of cash while it was trading. The step below took
        // what the books hold off Main's two shards whenever they added up to more than Main's cash by over a cent. That is
        // right when Kalshi's answer counted the books' money, but the same test also trips when a payout or a fill lands
        // between the total read and the two shard reads, and then the books' $1,137 came off shards that were Main's alone,
        // leaving 0 and 0. With nothing shown on either shard the top-up had nothing to move and said nothing. The books' money
        // is now only taken off when the excess is about what the books hold; any other excess is a timing gap and the trim
        // below holds the split to the account's cash. A split that comes back empty for an account with cash is not kept.
        if (v0 + vx > st.bal + 0.01) { let b0 = 0, bx = 0; try { for (const k of books.view()) { const c = k.crypto ?? 0; bx += c; b0 += Math.max(0, (k.bal ?? 0) - c); } } catch { }
          const over = v0 + vx - st.bal, bk = b0 + bx; if (bk > 0 && Math.abs(over - bk) <= Math.max(1, bk * 0.02)) { v0 = Math.max(0, v0 - b0); vx = Math.max(0, vx - bx); } }
        if (v0 + vx > st.bal + 0.01) { vx = Math.min(vx, st.bal); v0 = Math.max(0, +(st.bal - vx).toFixed(2)); }
        if (v0 + vx < 0.01 && st.bal > 1) { st.shard = keep && Object.keys(keep).length ? keep : {}; st.shAt = 0; say('LIVE balance split came back empty, asking again next time'); }
        else { st.shard = { 0: +v0.toFixed(2), [XI]: +vx.toFixed(2) }; st.shAt = Date.now(); } } }
      } }
    else if (r?.gate) { }
    else if (/subrequest/i.test(errOf(r) || '') || r?.status === 429) say(`LIVE ${r?.status === 429 ? 'Kalshi asked to slow down' : 'out of calls this run'}, balance kept`);
    else { st.keyOk = r?.status === 401 ? false : st.keyOk; fail(`balance check failed: ${r?.status} ${errOf(r)}`); }
    return st.bal;
  }
  async function fund(c) {
    if (Date.now() - st.xferAt < 60000) return;
    // MC 2026-11-15 Steven's dashboard showed "could not move $600.00 to the crypto shard: 400 insufficient balance". The amount was
    // worked out from balances up to a minute old: fills are taken off the crypto shard here as they happen, but wins and earlier
    // top-ups only show after the next balance read, so the shard looked empty and the main balance looked full when neither was
    // true. The balances are read fresh before deciding now, and a refusal while the shard still covers the next order is logged,
    // not shown as an error.
    // MC 2026-11-15 balAt = 1 (not 0) skips the cache without marking the shard split as stale, so this every-minute check costs
    // one call, not three, while the total is unchanged.
    if (Date.now() - st.balAt > 5000) { if (st.balAt) st.balAt = 1; await balance(true); }
    const have = st.shard[XI] ?? 0, src = Math.max(0, Math.min(st.shard[0] ?? 0, (st.bal ?? Infinity) - have) - vault.held()), want = Math.round(c.sizeUsd * 12), low = c.sizeUsd * 9;
    if (have >= low || src < 1) return;
    // MC 2026-11-17 leaves 2 cents behind: a balance can hold a fraction of a cent and the reported figure is rounded, so asking
    // for all of it can be refused as "insufficient balance" (it happened on a sub account; see fund in books.js)
    const amt = Math.floor(Math.min(src - 0.02, want - have) * 100) / 100; if (amt < 1) return;
    st.xferAt = Date.now();
    const res = await kreq('POST', '/portfolio/intra_exchange_instance_transfer', { source: 'event_contract', destination: 'event_contract', amount: Math.floor(amt * 100) * 100, source_exchange_shard: 0, destination_exchange_shard: XI, client_transfer_id: crypto.randomUUID() });
    if (!res?.ok) { const m = `could not move $${amt.toFixed(2)} to the crypto shard: ${res?.status} ${errOf(res)}`; st.balAt = 0; if (have >= c.sizeUsd + 1) console.log('fund: ' + m + ' (shard still covers the next order)'); else fail(m); return; }
    st.lastXfer = { at: Date.now(), amt: +amt.toFixed(2) }; st.balAt = 0; say(`LIVE moved $${amt.toFixed(2)} to the crypto shard`);
  }
  const ebPass = x => !!(x && x.skipped && x.eb);   // MC 2026-12-26 a pass an early pick wrote before the trade check: the check still gets its turn
  function skipLive(r, why) {
    if (L.has(r.ticker) && !ebPass(L.get(r.ticker))) return;
    const x = { tk: r.ticker, coin: coin(r.series), side: r.side, at: Date.now(), close: r.close, paperPx: r.avgN || r.ask, skipped: why, strat: stratAt(ctl().strat, Date.now()) }; L.set(r.ticker, x); saveL(x); say(`LIVE skip ${r.ticker}: ${why}`);
  }
  // MC 2026-11-14 Steven, testing live: no-fills and slippage will matter more once several books copy the same trades. Orders
  // went out one at a time, each after the one before it answered, and the subaccount books only after the main book was done,
  // so the fourth order of a busy window left a second or more after its price was read. Now every order is checked in turn
  // (same gates, same order, a planned order counts toward the window cap, the day's count and the cash floor as if it filled),
  // then all of them are sent at once, and the books run beside the main book. A no-fill leaves its slot empty rather than
  // passing it to the next coin. Pass later=[] to collect the sends; without it the order goes out at once as before.
  let resv = 0;   // $ planned at this mark but not sent yet
  const busy = x => x.fill > 0 || !!x.pend;
  // today's running live result and its high in the order the trades were made, and what is at stake on open trades
  // the high counts from lockFrom when the steps were changed today with none reached (books.js dayRunOf)
  const dayRunL = () => dayRunOf(todayL(), cfgL?.lockFrom && etDay(cfgL.lockFrom) === etDay(Date.now()) ? cfgL.lockFrom : 0);
  const ridingL = () => [...L.values()].filter(x => busy(x) && !x.result && x.close > Date.now() - 3600000).reduce((a, x) => a + (x.cost || (x.pend ? x.size : 0) || 0), 0);
  // the ask for one side right now, for dropWhy. One read serves every account buying the same market in the same moment (kept
  // 1.5 s, the request itself is shared), and it gives up after 1.2 s so a slow Kalshi never holds an order back.
  const anC = new Map();
  async function askNow(tk, side) { const now = Date.now(); let c = anC.get(tk); if (!c || now - c.at > 1500) { c = { at: now, p: Promise.race([fetch(BASE + `/markets/${tk}/orderbook`, { headers: { accept: 'application/json' } }).then(x => x.ok ? x.json() : null).then(j => j ? book(j) : null).catch(() => null), sleep(1200).then(() => null)]) }; anC.set(tk, c); if (anC.size > 60) for (const [k, v] of anC) if (now - v.at > 60000) anC.delete(k); }
    const b = await c.p, x = b?.[side === 'yes' ? 'yesAsks' : 'noAsks']?.[0]?.[0]; return x > 0 ? x : null; }
  async function onRule(r, lab = null, later = null, missed = null) {
    const turnAt = Date.now(); const c = ctl(); if (!c.enabled || (L.has(r.ticker) && !ebPass(L.get(r.ticker)))) return;
    // MC 2026-11-22 request 13: the main account paused on its own. The pass is written down like the every-account pause, so
    // Trades says why nothing was bought, and the account's own "not trading" reason is left alone (the page shows the pause).
    if (c.paused) return skipLive(r, `Main is paused by hand ${pauseText(c.pauseTo)}`);
    const cn = coin(r.series), why = (() => {
      { const g = newsWhy(r.close, cfgL); if (g) return g; }
      // MC 2026-12-19 Mitchell, with 7 coins read from Bitstamp during Coinbase's upgrade: "i fear a bad read and bad trade". Bitstamp
      // is thin on NEAR, ZEC, HYPE and BNB, so its minutes come in steps and the cushion can look bigger than it is. With Only buy on
      // Coinbase readings on, a coin whose reading came from Kraken or Bitstamp is not bought. Off by default.
      { const g = srcWhy(r, cfgL, cn); if (g) return g; }
      if (coldSet(Date.now(), cfgL).has(cn)) return `${cn} is benched (down over its last ${cfgL.coldDays} days)`;
      const t = todayL(); if (realized(t) <= -c.dailyLossUsd) return `daily loss cap hit (${realized(t).toFixed(2)})`;
      if (cfgL.dailyWinUsd > 0 && realized(t) >= cfgL.dailyWinUsd) return `daily profit target hit (+$${realized(t).toFixed(2)})`;
      { const g = allWhy(); if (g) return g; }
      // MC 2026-11-09 give-back and bank-drawdown stops on the live book too, from the paper settings
      if (cfgL.giveBackPct > 0) { let run = 0, pk = 0; for (const x of t.filter(x => x.pnl != null).sort((a, b) => a.at - b.at)) { run += x.pnl; pk = Math.max(pk, run); } if (pk >= (cfgL.giveBackMin ?? 25) && run <= pk * cfgL.giveBackPct / 100) return `give-back stop: today peaked at +$${pk.toFixed(2)}, now ${run >= 0 ? '+' : ''}$${run.toFixed(2)}`; }
      if (cfgL.bankDdPct > 0) { const xs = [...L.values()].filter(x => x.pnl != null).sort((a, b) => a.at - b.at), start = (st.bal ?? 0) - xs.reduce((a, x) => a + x.pnl, 0); let run = 0, ref = start, lastD = null; const tripped = {};
        for (const x of xs) { const d = etDay(x.at); if (lastD && lastD !== d && tripped[lastD]) ref = start + run; lastD = d; run += x.pnl; const cash = start + run; ref = Math.max(ref, cash); if (cash <= ref * (1 - cfgL.bankDdPct / 100)) tripped[d] = true; }
        if (lastD === etDay(Date.now()) && tripped[lastD]) return `bank drawdown stop: ${cfgL.bankDdPct}% under its high today`; }
      if (ordersOf(t, busy) >= HARD.maxPerDay) return 'daily order limit';
      // MC 2026-11-12 winCap: the most trades one window may take, clearest first (hits arrive sorted). Coins that line up on one
      // side lose together; at three a window the worst day in the history fell by a third for about a tenth of the profit.
      { const cap = Math.min(HARD.maxPerWindow, cfgL.winCap ?? 9); if ([...L.values()].filter(x => x.close === r.close && busy(x)).length >= cap) return cap < HARD.maxPerWindow ? `window is full (${cap} a window, clearest first)` : 'window limit'; }
      return null; })();
    // MC 2026-11-16 Steven read "Not trading right now: window is full" as a frozen dash, 7 minutes into the next window. The last
    // skip reason stayed up until the next order went in. A reason about one coin or one window (full window, benched coin, a
    // playbook pass) now ends with that window; only the day-long stops (loss cap, target, give-back, drawdown, order limit) stay.
    // MC 2026-11-20 a protect skip because an open trade was using the room lasts only until that window closes (it was held all day and read as stuck)
    const skip = s => { st.stopped = s; st.stoppedDay = /^(daily |give-back|bank drawdown|cash)/.test(s) || (/^(protecting|near the daily stop)/.test(s) && !/ riding /.test(s)); st.stoppedTo = st.stoppedDay ? null : r.close; const x = { tk: r.ticker, coin: cn, side: r.side, at: Date.now(), close: r.close, paperPx: r.avgN || r.ask, skipped: s }; L.set(r.ticker, x); saveL(x); say(`LIVE skip ${r.ticker}: ${s}`); };
    if (why) return skip(why);
    const bal = await balance(true, true);
    if (bal == null) { fail(`no order for ${r.ticker}: could not read the balance`); return; }
    // MC 2026-11-13 money brought back from the vault for a bank withdrawal is held: it does not count toward the cash floor
    const held = vault.held() + resv, floor = c.minBank ?? HARD.minBank; // MC 2026-12-15 a skip read "cash was $169.62, under the $125 you chose to always keep". The cash counted was less than that:
    // money already going to other trades in the same window (resv) is taken off first, and the text called all of it "held for a
    // withdrawal" and the page then dropped the bracket. The two amounts are named apart now and the page shows what was left.
    if (bal - held < floor) { const vh = vault.held(); return skip(`cash $${bal.toFixed(2)}${vh ? ` ($${vh.toFixed(2)} of it held for a withdrawal)` : ''}${resv ? ` ($${resv.toFixed(2)} of it already going to other trades this window)` : ''} leaves $${(bal - held).toFixed(2)}, which is under the $${floor} floor`); }
    st.stopped = null;
    // MC 2026-11-08 a sizing playbook (5% of the Kalshi cash) stays inside the $5 to HARD.maxSize live band and the saved size is its ceiling
    let rS = null; if (lab?.size) { let run = 0, pk = 0; for (const x of [...L.values()].filter(x => x.pnl != null).sort((a, b) => a.at - b.at)) { run += x.pnl; pk = Math.max(pk, run); } rS = { peak: bal + (pk - run), start: bal - run }; }
    let sizeUsd = lab?.size ? Math.min(c.sizeUsd, HARD.maxSize, Math.max(5, lab.size(bal, { kf: r.kf, win: r.win }, rS))) : c.sizeUsd;
    // MC 2026-12-18 msUsd: Mitchell wanted Market sweep buys smaller than his normal trades (e.g. $30 against $60), since a sweep
    // buys several coins at once. 0 means the normal size.
    if (lab?.id === 'ms' && Number(cfgL?.msUsd) > 0) sizeUsd = Math.min(sizeUsd, Math.max(5, Number(cfgL.msUsd)));   // Main's own setting (ctl() carries only the size)
    // MC 2026-12-21 a strong pick at the trade check is bought bigger by strongUp percent (books.js strongUp). Protect profit below still limits it.
    { const up = strongUp(cfgL, r.vol ? r : { ask: r.ask, vol: rec.get(r.ticker)?.vol }, lab?.id === 'cpl' && !r.late && !r.hand) || strongLate(cfgL, r.vol ? r : { vol: rec4.get(r.ticker)?.vol }, !r.hand && (lab?.id === 'mp' || lab?.id === 'sc' || (lab?.id === 'cpl' && !!r.late))) || ebUp(cfgL, lab?.id === 'eb'); if (up) sizeUsd = Math.min(HARD.maxSize, +(sizeUsd * (1 + up / 100)).toFixed(2)); }   // MC 2026-12-23 or a strong later buy by strongLate (books.js)
    // MC 2026-11-10 protect today's profit on the live book too: today's settled live result and its high, less what this window
    // already has riding. Under the $5 minimum order it skips.
    // MC 2026-11-21 now in tiers, beside the progressive stop, with the same sums as the books and the paper book (books.js
    // buyRoom). Riding counts every open trade, not only this window's, in case the last window has not settled yet.
    { const { run, pk } = dayRunL(), riding = ridingL(), g = buyRoom(cfgL, c.dailyLossUsd, run, pk, riding);
      if (g.room < 5) return skip(roomWhy(g, c.dailyLossUsd, riding)); if (isFinite(g.room)) sizeUsd = Math.min(sizeUsd, g.room); }
    if ((st.shard[XI] ?? 0) - resv < sizeUsd + 1) { st.xferAt = 0; await fund(c); }
    const lim = orderLimit(r, lab?.id || 'rule', cfgL), maxPx = lim.top;
    if (maxPx < r.ask - 1e-9) return skip(`the ${(r.ask * 100).toFixed(1)}c ask is over your limit (${lim.why})`);
    if ((cfgL.dropC ?? 2) > 0) { const g = dropWhy(cfgL, r.ask, await askNow(r.ticker, r.side)); if (g) return skip(g); }   // dropWhy above
    const n = Math.floor(sizeUsd / maxPx);
    if (n < 1) return;
    const grid = p => (p < 0.1 || p >= 0.9) ? 0.001 : 0.01, down = p => +(Math.floor(p / grid(p) + 1e-9) * grid(p)).toFixed(4), up = p => +(Math.ceil(p / grid(p) - 1e-9) * grid(p)).toFixed(4);
    const body = r.side === 'yes'
      ? { ticker: r.ticker, side: 'bid', count: String(n), price: down(maxPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', client_order_id: `cr-${r.ticker}${r.cidx || ''}` }
      : { ticker: r.ticker, side: 'ask', count: String(n), price: up(1 - maxPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', client_order_id: `cr-${r.ticker}${r.cidx || ''}` };
    const row = { tk: r.ticker, coin: cn, side: r.side, at: Date.now(), close: r.close, paperPx: r.avgN || r.ask, ask: r.ask, read: r.at, bookAt: r.bookAt ?? null, volMs: r.volMs ?? null, allMs: r.allMs ?? null, slow: r.slow ?? null, tm: r.tm ?? null, turnMs: r.t0 ? turnAt - r.t0 : null, readyMs: r.t0 ? Date.now() - r.t0 : null, want: n, limit: maxPx, limWhy: lim.why, size: sizeUsd, fill: 0, strat: lab?.id || 'rule', pend: 1, fl: flOf(r) };
    L.set(r.ticker, row); saveL(row); resv += sizeUsd;
    const send = async () => {
      // sent: ms from reading the price to sending the order; rtt: how long Kalshi took to answer
      const t0 = Date.now(); row.sent = t0 - (r.at || t0); if (r.bookAt) row.sentB = t0 - r.bookAt;
      let res; try { res = await kreq('POST', '/portfolio/events/orders', body); } finally { delete row.pend; resv = Math.max(0, resv - sizeUsd); }
      row.rtt = Date.now() - t0;
      // MC 2026-12-04 a 409 "already exists" after a resend to the second host: use the order Kalshi already took (books.js adoptOrder)
      if (isDup(res)) { const o = await adoptOrder(p => kreq('GET', p), r.ticker, body.client_order_id, r.side, '&subaccount=0').catch(() => null); if (o) { res = { ok: true, j: { order: o } }; row.adopted = 1; say(`LIVE ${r.ticker}: Kalshi already had this order (409), took its fill from the order list`); } }
      if (!res?.ok) { row.err = `${res?.status} ${errOf(res)}`.slice(0, 200); saveL(row); fail(`order ${r.ticker} refused: ${row.err}`); return; }
      const j = res.j?.order || res.j || {}, fill = +(j.fill_count ?? 0), avgYes = j.average_fill_price != null ? +j.average_fill_price : null, avgFee = j.average_fee_paid != null ? +j.average_fee_paid : 0;
      Object.assign(row, { id: j.order_id || null, fill, avgYes, px: avgYes == null ? null : +(r.side === 'yes' ? avgYes : 1 - avgYes).toFixed(4), fees: +(fill * avgFee).toFixed(4) });
      row.cost = row.px == null ? null : +(fill * row.px + row.fees).toFixed(2);
      saveL(row); say(`LIVE ${r.ticker} ${r.side.toUpperCase()} ${fill}/${n} filled${row.px != null ? ` at ${(row.px * 100).toFixed(1)}c` : ''} (sent ${row.sent}ms after the price was read, answered in ${row.rtt}ms)`);
      if (row.cost) { if (st.bal != null) st.bal = +(st.bal - row.cost).toFixed(2); if (st.shard[XI] != null) st.shard[XI] = +(st.shard[XI] - row.cost).toFixed(2); }
      if (fill < n && missed) missed.push({ row, save: () => saveL(row), retry: !!cfgL.retryFill, floor: Math.max(cfgL.minAsk ?? 0.9, r.ask - 0.01), again: async k => {
        const res2 = await kreq('POST', '/portfolio/events/orders', { ...body, count: String(Math.floor(row.want - row.fill + 1e-9)), client_order_id: `cr-${r.ticker}-r${k}` });
        if (!res2?.ok) { say(`LIVE ${r.ticker} second try refused: ${res2?.status} ${errOf(res2)}`.slice(0, 200)); return 0; }
        const got = fillMerge(row, r.side, res2.j?.order || res2.j || {}); saveL(row);
        if (got.cost) { if (st.bal != null) st.bal = +(st.bal - got.cost).toFixed(2); if (st.shard[XI] != null) st.shard[XI] = +(st.shard[XI] - got.cost).toFixed(2); }
        return got.fill; } });
    };
    if (later) later.push(send); else await send();
  }
  // MC 2026-11-14 Steven: when an order does not fill, show the price it missed. Right after the orders, each market that came up
  // short is read once more and the best ask on our side is kept with the order (missAsk, and how many contracts sat there).
  // MC 2026-11-17 Steven kept missing trades Mitchell's copy took: both copies send the same order in the same second, the first
  // to land takes the contracts at that price, and the other's one-shot order finds the ask a tick over its limit and gets nothing.
  // His misses showed it (limit 91.0c, ask right after 90.8c). With "Try again for a missed fill" on (retryFill, off unless turned
  // on), a short order is sent again for the contracts still wanted: same top price, so it never pays more than the first order
  // was allowed to, once straight after the miss and once about 4 seconds later. It only goes again when the ask is back at or
  // under that top price and has not dropped more than 1c under the price first read (a leader falling away is not chased).
  // fillMerge folds a second fill into the order's row: contracts, average price, fees, cost.
  function fillMerge(row, side, j) {
    const f = +(j.fill_count ?? 0); if (!(f > 0)) return { fill: 0, cost: 0 };
    const ay = j.average_fill_price != null ? +j.average_fill_price : null, px = ay == null ? null : +(side === 'yes' ? ay : 1 - ay).toFixed(4), fe = +(f * (j.average_fee_paid != null ? +j.average_fee_paid : 0)).toFixed(4);
    const f0 = row.fill || 0, tot = +(f0 + f).toFixed(2); if (px != null) { row.px = +(((row.px || 0) * f0 + px * f) / tot).toFixed(4); row.avgYes = +(((row.avgYes || 0) * f0 + ay * f) / tot).toFixed(4); }
    row.fill = tot; row.fees = +((row.fees || 0) + fe).toFixed(4); const before = row.cost || 0; row.cost = row.px == null ? null : +(tot * row.px + row.fees).toFixed(2); row.again = (row.again || 0) + 1;
    return { fill: f, cost: row.cost == null ? 0 : +(row.cost - before).toFixed(2) };
  }
  // MC 2026-11-18 "Try again for a missed fill" did nothing for a buy made by hand: the second try lived only in the trade
  // check's own path, and a hand buy that came up short just reported it. With the setting on, a hand buy that fills short (or
  // not at all) now looks at the book again and sends for the rest, twice at most, about a second apart. Same rules as the
  // automatic second try: never above the price that was confirmed, whole contracts only, and not if the offer has fallen
  // more than 3 cents under the quote (that is a different trade from the one confirmed). left() says how many are still
  // wanted, more(k) sends for them.
  async function handRetry(tk, side, maxPx, ask0, close, left, more) {
    let tries = 0;
    for (let k = 1; k <= 2 && left() >= 1 && close - Date.now() > 20000; k++) {
      await new Promise(r => setTimeout(r, k === 1 ? 600 : 1400));
      let a = null; try { const b = book(await get(`/markets/${tk}/orderbook`)); a = (side === 'yes' ? b.yesAsks : b.noAsks)[0]?.[0] ?? null; } catch { }
      if (a == null || a > maxPx + 1e-9 || (ask0 > 0 && a < ask0 - 0.03 - 1e-9)) continue;
      tries++; try { await more(k); } catch (e) { say('hand buy second try error: ' + e.message); }
    }
    return tries;
  }
  async function missCheck(missed) {
    if (!missed.length) return;
    const read = async list => { const tks = [...new Set(list.map(m => m.row.tk))], bk = {}; await Promise.all(tks.map(async tk => { try { bk[tk] = book(await get(`/markets/${tk}/orderbook`)); } catch { } }));
      for (const m of list) { const b = bk[m.row.tk]; if (!b) continue; const a = (m.row.side === 'yes' ? b.yesAsks : b.noAsks)[0]; m.row.missAsk = a ? a[0] : null; m.row.missQty = a ? a[1] : null; m.row.missAt = Date.now(); } };
    await read(missed);
    // a part fill can be a sliver of one contract (Steven got 0.02 of 54); the second try asks for whole contracts, so under 1 left is done
    const short = () => missed.filter(m => m.retry && m.again && m.row.want - m.row.fill >= 1 && m.row.close - Date.now() > 240000);
    for (let k = 1; k <= 2 && short().length; k++) {
      if (k > 1) { await new Promise(r => setTimeout(r, 4000)); try { await read(short()); } catch { } }
      // MC 2026-12-16 audit item 4: the second tries go one account after another, so when the contracts at the limit run short the
      // last ones in line miss, and the line was always the same (Porsche Fund and The Chosen One had the most misses that week).
      // The starting account now moves round by one each window.
      const sh = short(), o = sh.length > 1 ? Math.floor((sh[0].row.close || 0) / 900000) % sh.length : 0;
      for (const m of [...sh.slice(o), ...sh.slice(0, o)]) { const a = m.row.missAsk; if (a == null || a > m.row.limit + 1e-9 || a < m.floor - 1e-9) continue;
        try { const got = await m.again(k); m.row.tries = k; if (got) say(`LIVE second try ${m.row.coin}: ${got} more, now ${m.row.fill}/${m.row.want} at ${(m.row.px * 100).toFixed(1)}c`); } catch (e) { say('second try error: ' + e.message); } }
    }
    for (const m of missed) { try { m.save(); } catch { } }
    say(`LIVE short fills: ${missed.map(m => `${m.row.coin} ${m.row.fill}/${m.row.want}, limit ${(m.row.limit * 100).toFixed(1)}c, ask after ${m.row.missAsk != null ? (m.row.missAsk * 100).toFixed(1) + 'c' : 'none'}`).join('; ')}`);
  }
  // MC 2026-11-14 live cash out at minute 10: sell the position at the bid seen at the check, giving up to 3 cents more for the
  // book moving, never lower. Whatever does not sell is held to the close. A partial sale settles the rest normally (onSettle).
  // MC 2026-11-14 one sell for every early exit on the main live account: the minute-10 cash out and the manual Sell on a
  // position. It sells what is still held, IOC and reduce-only, never below minPx; whatever does not sell stays open and settles
  // normally (onSettle counts the sale in). A second sale on the same position adds to the first.
  async function sellPos(x, minPx, kind) {
    const left = x.fill - (x.sold?.fill || 0); if (!(left > 0)) return { f: 0 };
    const grid = p => (p < 0.1 || p >= 0.9) ? 0.001 : 0.01, up = p => +(Math.ceil(p / grid(p) - 1e-9) * grid(p)).toFixed(4), down = p => +(Math.floor(p / grid(p) + 1e-9) * grid(p)).toFixed(4), cid = `cr${kind[0]}${Date.now() % 100000}-${x.tk}`.slice(0, 60);
    const body = x.side === 'yes'
      ? { ticker: x.tk, side: 'ask', count: String(left), price: up(minPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: cid }
      : { ticker: x.tk, side: 'bid', count: String(left), price: down(1 - minPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: cid };
    const res = await kreq('POST', '/portfolio/events/orders', body);
    if (!res?.ok) { const e = `${res?.status} ${errOf(res)}`; fail(`${kind === 'cash' ? 'cash out' : 'sell'} ${x.tk} refused: ${e}`); return { f: 0, err: e }; }
    const j = res.j?.order || res.j || {}, f = +(j.fill_count ?? 0), avg = j.average_fill_price != null ? +j.average_fill_price : null, fe = j.average_fee_paid != null ? +j.average_fee_paid * f : 0;
    if (!(f > 0) || avg == null) return { f: 0 };
    const px = +(x.side === 'yes' ? avg : 1 - avg).toFixed(4), p0 = x.sold;
    x.sold = p0 ? { ...p0, at: Date.now(), fill: p0.fill + f, px: +((p0.fill * p0.px + f * px) / (p0.fill + f)).toFixed(4), fee: +((p0.fee || 0) + fe).toFixed(4), [kind]: 1 } : { at: Date.now(), fill: f, px, fee: +fe.toFixed(4), [kind]: 1 };
    if (x.sold.fill >= x.fill) { x.pnl = +(x.sold.fill * x.sold.px - x.sold.fee - (x.cost ?? 0)).toFixed(2); x.result = 'sold'; }
    saveL(x); st.balAt = 0; viewDirty = true; return { f, px };
  }
  async function cashLive(r, best, room = 0.03, why = 'trend') {   // MC 2026-12-28 why: which rule sold (lag, hi, trend), kept on the sale so Trades can say it
      // MC 2026-12-21 room: how far under the best bid the sale may fill (the early sell passes 1c)
    const x = L.get(r.ticker); if (!x || !(x.fill > 0) || x.result || x.sold || x.close <= Date.now()) return;
    const minPx = Math.max(0.01, best - room), o = await sellPos(x, minPx, 'cash');
    if (o.err) return 0;   // MC 2026-12-28 0: asked and nothing sold, so the lag sell can try once more
    if (!o.f) { say(`LIVE cash out ${x.tk}: nothing sold at ${(minPx * 100).toFixed(1)}c or better, holding`); x.cashTry = { at: Date.now(), min: minPx }; saveL(x); return 0; }
    if (x.sold) { x.sold.why = why; saveL(x); }
    say(`LIVE cashed out ${x.tk}: ${o.f}/${x.fill} at ${(o.px * 100).toFixed(1)}c`);
  }
  // MC 2026-11-14 manual sell. sellQuote reads the book for what is still held: best bid, the average a sale of all of it would get
  // walking down the book, a floor 3c under the best bid, and what selling would book against holding to a win
  // MC 2026-11-15 the position cards now ask for a sell quote every few seconds from every open device. The order book behind
  // it is kept for 4 seconds, so two phones and a laptop watching the same position cost one read, not three. The sell itself
  // does not use this; it places its order against a price floor and Kalshi fills it at the live book.
  const obC = new Map();
  async function obGet(tk) { const c = obC.get(tk), now = Date.now(); if (c && now - c.at < 4000) return c.j; const j = await get(`/markets/${tk}/orderbook`); if (j) { obC.set(tk, { at: now, j }); if (obC.size > 40) for (const [k, v] of obC) if (now - v.at > 60000) obC.delete(k); } return j; }
  // MC 2026-12-24 Mitchell: "is it possible to add a current cushion and likely line % on the chart while its actively bought", and to keep
  // the cost down, "show on hover of the current dot ... on mobile a tap on the latest point". readNow is that reading for one
  // market of the window in play, asked for only when the dot is hovered or tapped: the same volAt the trade check uses, so the
  // numbers match the card's. Kept 5 seconds, so a second look or a second viewer costs nothing. It reads; nothing buys on it.
  const rdNow = new Map();
  async function readNow(tk, side) {
    const s = scan.find(x => x.tk === tk), sd = side === 'yes' || side === 'no' ? side : s?.leader; if (!s || !(s.strike > 0) || !sd || s.close <= Date.now()) return { ok: false };
    const key = tk + sd, c = rdNow.get(key); if (c && Date.now() - c.at < 5000) return c.v;
    let v = null; try { v = await volAt(s.coin, s.strike, sd); } catch { }
    const out = v && v.z != null ? { ok: true, at: Date.now(), z: v.z, lk: v.lk ?? null, margin: v.margin ?? null, sigma: v.sigma ?? null, from: v.from || null } : { ok: false };
    if (rdNow.size > 40) rdNow.clear(); rdNow.set(key, { at: Date.now(), v: out }); return out;
  }
  async function sellQuote(tk) {
    // MC 2026-11-18 a market only the sub accounts held could not be sold by hand: the quote (and the Sell button behind it) was
    // built on Main's position alone. Seen when a hand buy filled in two sub accounts and not in Main. When Main does not
    // hold the market the quote is now worked out from the first sub account that does, and names it (ref).
    await books.load(); const mx = L.get(tk), hasMain = !!(mx && mx.fill > 0 && !mx.result && mx.fill - (mx.sold?.fill || 0) > 0), held = books.heldList(tk);
    const x = hasMain ? mx : books.rowsOf(tk).find(r => r.fill > 0 && !r.result && r.fill - (r.sold?.fill || 0) > 0); if (!x) return { ok: false, msg: 'No open live position in that market.' };
    if (x.close <= Date.now()) return { ok: false, msg: 'That market has closed; it settles on its own.' };
    const left = x.fill - (x.sold?.fill || 0); let b; try { b = bids(await obGet(tk)); } catch { return { ok: false, msg: 'Could not read the market. Try again.' }; }
    const mine = x.side === 'yes' ? b.yes : b.no, best = mine[0]?.[0] ?? null; if (best == null) return { ok: false, msg: `Nobody is buying ${x.side.toUpperCase()} right now, so it cannot be sold.` };
    const avg = walk(mine, left) ?? null, depth = mine.reduce((a, l) => a + l[1], 0), est = Math.min(left, depth), px = avg ?? (mine.reduce((a, l) => a + l[0] * l[1], 0) / depth), fe = fee(px, est);
    const prior = x.sold ? x.sold.fill * x.sold.px - (x.sold.fee || 0) : 0, proceeds = +(est * px - fe).toFixed(2);
    // MC 2026-12-24 Mitchell, on the Sell line under a six-account trade: "sell now should show the total of all accounts vs holding".
    // The line gave Main's figures only (+$4.82) under a table whose total row said +$31.02 held. all is the same sum for every
    // account that holds the market, sold into the same buyers together (so a thin book shows up in it).
    const rowsA = [...(hasMain ? [mx] : []), ...books.rowsOf(tk).filter(r => r.fill > 0 && !r.result && r.fill - (r.sold?.fill || 0) > 0)]; let all = null;
    if (rowsA.length > 1) { const lf = rowsA.reduce((a, r) => a + r.fill - (r.sold?.fill || 0), 0), estA = Math.min(lf, depth), pxA = walk(mine, lf) ?? (mine.reduce((a, l) => a + l[0] * l[1], 0) / depth), cost = rowsA.reduce((a, r) => a + (r.cost ?? r.fill * r.px), 0), pri = rowsA.reduce((a, r) => a + (r.sold ? r.sold.fill * r.sold.px - (r.sold.fee || 0) : 0), 0), pro = estA * pxA - rowsA.reduce((a, r) => a + fee(pxA, Math.round((r.fill - (r.sold?.fill || 0)) * estA / lf)), 0);
      all = { n: rowsA.length, left: lf, est: estA, proceeds: +pro.toFixed(2), pnl: +(pro + pri - cost).toFixed(2), ifWin: +(lf + pri - cost).toFixed(2), ifLose: +(pri - cost).toFixed(2) }; }
    return { ok: true, all, tk, coin: x.coin, side: x.side, left, est, best, avg: +px.toFixed(4), minPx: +Math.max(0.01, best - 0.03).toFixed(4), proceeds, pnl: +(proceeds + prior - (x.cost ?? 0)).toFixed(2), ifWin: +(left + prior - (x.cost ?? 0)).toFixed(2), ifLose: +(prior - (x.cost ?? 0)).toFixed(2), paid: x.px, ref: hasMain ? 'Main' : held[0]?.name || 'the sub account', accts: [...(hasMain ? [{ id: 'main', name: 'Main', left, ok: true }] : []), ...held.map(b => ({ ...b, ok: true }))] };
  }
  // MC 2026-11-14 manual buy, the other half of the manual sell. Asked for after SOL led NO at 94c with 7 minutes left: the rule
  // only buys at the trade check, so there was no way to pick it up from the dashboard. buyQuote reads the book for the side asked:
  // best ask, the average a buy at the live size would pay walking up the book, and a ceiling of the best ask plus the live price
  // room. The live rules a buy like this would not have passed (the timing, price band, coins, window cap, profit target) are named
  // in the quote, not enforced: buying by hand is the point. The hard stops stay: live on, an unlocked device, the daily loss cap,
  // the daily order limit, the cash floor and the size cap. One position per market, so a market live already holds is refused.
  // MC 2026-11-20 room above today's protected level on Main for a hand buy (the same sums as onRule's protect check)
  // MC 2026-11-21 with the tiers and the progressive stop (books.js handRoom): null when neither is set
  function lockRoomL() { const { run, pk } = dayRunL(); return handRoom(cfgL, ctl().dailyLossUsd, run, pk, ridingL(), 5); }
  // MC 2026-11-21 one position a market still, but a hand buy can add to it (same side, up to the live size) and a market sold
  // in full can be bought again (books.js addOf). Anything else that holds it stops Main's part and starts with HELD.
  const HELD = 'Live already holds this market';
  function handGate(c, tk, side) {
    const t = todayL(), ad = addOf(L.get(tk), side, c.sizeUsd);
    if (!c.enabled) return 'Turn live trading on first. A manual buy uses the live account.';
    if (ad?.why) return `${HELD}: ${ad.why}.`;
    if (ad?.add && ad.room < 1) return `${HELD} at its full $${c.sizeUsd} size.`;
    if (realized(t) <= -c.dailyLossUsd) return `Live's daily loss cap is hit (${realized(t).toFixed(2)}), so no more buys today.`;
    if (ordersOf(t, busy) >= HARD.maxPerDay) return 'Live has reached its daily order limit.';
    return null;
  }
  // MC 2026-12-19 Mitchell bought BNB NO by hand on six accounts at 2:56 PM: two filled, and the card said "Main kept no note for this
  // market" with nothing at all for the other three. An account that got nothing kept no record of trying (Main's empty row is undone,
  // a book's is never kept), so the reason only flashed by in the reply. It is now kept beside the market for an hour (handTry), one
  // reason per account, for the trade card.
  const handTry = new Map();
  function handNote(tk, close, maxPx, mr, br) {
    const now = Date.now(), any = !!mr?.ok || br.some(x => x.ok), e = { close, at: now, acc: {} };
    const why = msg => /nothing (bought|filled|more)/i.test(String(msg)) ? `nothing left on offer at ${(maxPx * 100).toFixed(1)}¢ or less${any ? ' once the accounts that filled had bought' : ''}, nothing spent` : String(msg || 'no answer').replace(/^Main: /, '').replace(/\.$/, '');
    if (mr && !mr.ok) e.acc.main = why(mr.msg);
    for (const x of br) if (!x.ok) e.acc[x.name] = why(x.msg);
    for (const [k, v] of handTry) if (v.close < now - 3600000) handTry.delete(k);
    if (Object.keys(e.acc).length) { handTry.set(tk, e); const N = Object.keys(e.acc).map(k => k === 'main' ? 'Main' : k); aq.push({ cat: 'hand', title: `Hand buy missed on ${N.length} account${N.length === 1 ? '' : 's'}`, body: `${N.join(', ')}: ${Object.values(e.acc)[0]}`, tag: 'hand-' + tk }); } else handTry.delete(tk);
  }
  const handMkt = (tk, side) => { const s = SERIES.find(z => String(tk).startsWith(z + '-')); return s && (side === 'yes' || side === 'no') ? s : null; };
  async function buyQuote(tk, side) {
    tk = String(tk || ''); const s = handMkt(tk, side); if (!s) return { ok: false, msg: 'Unknown market.' };
    // MC 2026-11-15 the quote lists the accounts a hand buy can go to (accts). When the main account already holds the market the
    // quote still comes back if a book could take it, with mainHeld set, so a position can be added to the books afterwards.
    await books.load(); let bkL = books.handList(tk, cfgL, null, side);
    const c = ctl(), g = handGate(c, tk, side); let mainHeld = !!g?.startsWith(HELD) && bkL.some(b => b.ok); if (g && !mainHeld) return { ok: false, msg: g };
    let m, ob; try { [m, ob] = await Promise.all([getQ(`/markets/${tk}`), getQ(`/markets/${tk}/orderbook`)]); m = m?.market || m; } catch { return { ok: false, msg: 'Could not read the market. Try again.' }; }
    if (!m || !ob) return { ok: false, msg: 'Kalshi did not answer in time. Try again.' };
    const now = Date.now(), close = Date.parse(m?.close_time); if (!(close > now + 20000)) return { ok: false, msg: 'That market is about to close, too late to buy.' };
    bkL = books.handList(tk, cfgL, close, side);   // again with the window known, so the protected room counts what rides on it
    const mine = book(ob)[side === 'yes' ? 'yesAsks' : 'noAsks'], best = mine[0]?.[0] ?? null; if (best == null) return { ok: false, msg: `Nobody is selling ${side.toUpperCase()} right now.` };
    const room = Math.min(3, Math.max(0, cfgL.slipC ?? 1)), maxPx = +Math.min(0.99, best + room / 100).toFixed(4), ad = mainHeld ? null : addOf(L.get(tk), side, c.sizeUsd);
    let size = ad?.add ? Math.min(c.sizeUsd, ad.room) : c.sizeUsd, n = Math.floor(size / maxPx);
    if (n < 1 && ad?.add) { if (!bkL.some(b => b.ok)) return { ok: false, msg: `${HELD} at its full $${c.sizeUsd} size.` }; mainHeld = true; size = c.sizeUsd; n = Math.floor(size / maxPx); }
    if (n < 1) return { ok: false, msg: 'Your live size is too small for one contract at this price.' };
    const near = mine.filter(([p]) => p <= maxPx + 1e-9), depth = near.reduce((a, l) => a + l[1], 0), est = Math.min(n, depth), avg = est ? walk(near, est) : best, fe = fee(avg, est), cost = +(est * avg + fe).toFixed(2);
    const bal = await balance(false), floor = c.minBank ?? HARD.minBank; if (!mainHeld && bal != null && bal - vault.held() - resv < floor) return { ok: false, msg: `Your Kalshi cash ($${bal.toFixed(2)}) is under the $${floor} floor.` };
    const cn = coin(s), t = todayL(), mark = close - 10 * 60000, notes = [];
    if (!mainHeld && ad?.add) notes.push(`Main adds to the ${ad.held} it holds, up to your $${c.sizeUsd} size`);
    if (!mainHeld && ad?.sold) notes.push('Main sold this one earlier; this buys it again');
    notes.push(now < mark ? `${Math.round((mark - now) / 60000)} min before the trade check` : `after the trade check (${Math.max(0, Math.round((close - now) / 60000))} min left)`);
    if (best < 0.5) notes.push(`${side.toUpperCase()} is behind, under 50¢`);
    else if (best < (cfgL.minAsk ?? 0.9) || best > (cfgL.maxAsk ?? 0.99)) notes.push(`${(best * 100).toFixed(1)}¢ is outside your live price band (${Math.round((cfgL.minAsk ?? 0.9) * 100)} to ${Math.round((cfgL.maxAsk ?? 0.99) * 100)}¢)`);
    // MC 2026-12-19 the BNB hand buy filled on two of six accounts: there was only about two accounts' worth on offer at the price.
    // When what is on offer at your top price can't fill every account the quote can go to, it says so before you buy.
    { const need = [{ size, ok: !mainHeld }, ...bkL].filter(b => b.ok).map(b => Math.floor((b.size || 0) / maxPx)).filter(k => k > 0); let left = depth, k = 0; for (const q of need) { if (left + 1e-9 < q) break; left -= q; k++; }
      if (need.length > 1 && k < need.length) notes.push(`about ${Math.floor(depth)} contracts are on offer at ${(maxPx * 100).toFixed(1)}¢ or less, enough for ${k} of ${need.length} accounts; the rest get nothing unless more comes up at your price`); }
    if (cfgL.coins?.length && !cfgL.coins.includes(cn)) notes.push(`${cn} is not one of your live coins`);
    if (coldSet(now, cfgL).has(cn)) notes.push(`${cn} is benched`);
    if (holOff(cfgL, now, etHour)) notes.push(`today is ${holName(now, etHour)} and Main sits out holidays`); else if (offAt(cfgL, now, etHour)) notes.push(`${slotName(slotOf(now, etHour))} is one of your off half hours`);
    if (cfgL.dailyWinUsd > 0 && realized(t) >= cfgL.dailyWinUsd) notes.push(`live's daily profit target is already hit (+$${realized(t).toFixed(2)})`);
    { const tg = ctl().allWinUsd; if (tg > 0 && allNet() >= tg) notes.push(`the profit target across all accounts is already hit (+$${allNet().toFixed(2)} of $${tg.toFixed(0)})`); }
    { const cap = Math.min(HARD.maxPerWindow, cfgL.winCap ?? 9), inW = [...L.values()].filter(x => x.close === close && busy(x)).length; if (inW >= cap) notes.push(`this window already has ${inW} live trade${inW === 1 ? '' : 's'}, your cap is ${cap}`); }
    return { ok: true, tk, coin: cn, side, best, avg: +avg.toFixed(4), maxPx, room, n, est, size, cost, fee: fe, ifWin: +(est - cost).toFixed(2), ifLose: -cost, close, notes, mainHeld, accts: [{ id: 'main', name: 'Main', size, ok: !mainHeld, why: mainHeld ? (/other side/.test(g || '') ? 'holds the other side' : /going through/.test(g || '') ? 'a buy is still going through' : /settled/.test(g || '') ? 'already settled' : 'already holds it at full size') : null, prot: lockRoomL(), ...(ad?.add && !mainHeld ? { add: ad.held } : {}) }, ...bkL] };
  }
  function onSettle(r) {
    const x = L.get(r.ticker); if (!x || x.result || !(x.fill > 0)) return;
    if (x.sold && !x.sold.cash && !x.sold.manual) return;
    // the rest of a partly cashed-out position settles here, with the sale counted in
    const keep = x.fill - (x.sold?.fill || 0), sale = x.sold ? x.sold.fill * x.sold.px - (x.sold.fee || 0) : 0;
    x.result = r.result; x.won = r.result === x.side; x.pnl = +((x.won ? keep : 0) + sale - (x.cost ?? 0)).toFixed(2); if (x.final == null && typeof r.final === 'number') x.final = r.final; saveL(x); st.balAt = 0;
    if (x.won && keep > 0 && !paidAlready(st.hist, st.bal, x.close, keep)) mainPay = { exp: (mainPay?.exp || 0) + keep, at: Date.now(), was: mainPay?.was ?? st.bal };
    say(`LIVE settled ${r.ticker}: ${x.won ? 'won' : 'LOST'} ${x.pnl >= 0 ? '+' : ''}$${x.pnl}`);
  }
  async function sellAll() {
    for (const x of [...L.values()].filter(x => x.fill > 0 && !x.result && !x.sold && x.close > Date.now())) {
      const body = x.side === 'yes'
        ? { ticker: x.tk, side: 'ask', count: String(x.fill), price: '0.0010', time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: `crs-${x.tk}-${Date.now()}` }
        : { ticker: x.tk, side: 'bid', count: String(x.fill), price: '0.9990', time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: `crs-${x.tk}-${Date.now()}` };
      const res = await kreq('POST', '/portfolio/events/orders', body);
      if (!res?.ok) { fail(`sell ${x.tk} refused: ${res?.status} ${errOf(res)}`); continue; }
      const j = res.j?.order || res.j || {}, f = +(j.fill_count ?? 0), avg = j.average_fill_price != null ? +j.average_fill_price : null, fe = j.average_fee_paid != null ? +j.average_fee_paid * f : 0;
      if (f > 0 && avg != null) { const px = +(x.side === 'yes' ? avg : 1 - avg).toFixed(4); x.sold = { at: Date.now(), fill: f, px }; x.pnl = +(f * px - fe - (x.cost ?? 0) * f / x.fill).toFixed(2); x.result = 'sold'; saveL(x); say(`LIVE sold ${x.tk}: ${f} at ${(px * 100).toFixed(1)}c`); }
      else fail(`sell ${x.tk}: nothing filled`);
    }
    st.balAt = 0;
  }
  // MC 2026-11-07 150 recent live orders (was 40) so the dashboard day filter can page back through them
  let apiTry = 0, apiV = null, labRowsMem = null, tradesMem = null, labsMemo = null;
  // MC 2026-11-17 a picture for each account's badge in place of the M, 1, 2. The page crops and shrinks it to a small square
  // before sending, and only a plain picture is accepted here (png, jpeg or webp as a data address, 40,000 characters at most),
  // so nothing that could carry a script is ever stored or served. Kept under its own key, apart from the settings and out of
  // the command log; the view carries only when each one was last changed, and the picture itself is asked for once and cached.
  let klogos = {};
  const logoSet = async (id, d) => { await load(); id = String(id || '');
    if (id !== 'main' && !books.view().some(b => b.id === id)) return { ok: false, msg: 'That account was not found.' };
    if (d == null || d === '') { delete klogos[id]; await kv.put('klogos', klogos); viewDirty = true; return { ok: true, msg: 'Back to the default badge.' }; }
    if (typeof d !== 'string' || d.length > 40000 || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(d)) return { ok: false, msg: 'That picture could not be used. Try another one.' };
    klogos[id] = { at: Date.now(), d }; await kv.put('klogos', klogos); viewDirty = true; return { ok: true, msg: 'Picture saved.', at: klogos[id].at }; };
  const logoOf = async id => { await load(); const x = klogos[String(id || '')]; if (!x) return null; const m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(x.d); return m ? { type: m[1], b64: m[2] } : null; };
  // MC 2026-12-16 audit item 8: the paper snapshot (/data, every 10 seconds) carried the whole live view too, 787 KB of its 1.2 MB,
  // which /api/klive already sends every 4 seconds. It now carries only what the page needs before klive answers (on, cfg,
  // playbook); the page grafts klive's full view in (kxGraft). slim marks it so nothing mistakes it for the full one.
  function liveSlim() { const v = liveView(); return { slim: 1, on: v.on, hidden: v.hidden, cfg: v.cfg, playbook: v.playbook, books: [], recent: [], hist: [] }; }
  function liveView() {
    const c = ctl(), t = todayL().filter(x => x.fill > 0), done = t.filter(x => x.result), all = [...L.values()].sort((a, b) => b.at - a.at);
    return { pend: pendOf(L.values(), mainWait() ? mainPay.exp : 0, st.hist, st.bal), news: newsNext(Date.now()), newsEnd: NEWS[NEWS.length - 1][0], on: c.enabled, autoPause: c.autoPause, pauseToday: c.pauseToday, paused: c.paused, pauseTo: c.paused ? c.pauseTo : 0, pauseTxt: c.paused ? pauseText(c.pauseTo) : null, money: (kmoney?.list?.length ? kmoney.list : Array.isArray(ctlL.money) ? ctlL.money : []).filter(x => !(ctlL.moneyHide || []).includes(x.id)), moneyOut: kmoney?.list?.length ? kmoney.list.filter(x => (ctlL.moneyHide || []).includes(x.id)) : [], moneySrc: kmoney?.list?.length ? 'kalshi' : 'manual', moneyHand: Array.isArray(ctlL.money) ? ctlL.money : [], moneyAt: kmoney?.at || null, moneyErr: kmoney?.err || null, moneyPend: kmoney?.pend || 0, size: c.sizeUsd, dailyLossUsd: c.dailyLossUsd, allWinUsd: c.allWinUsd, since: c.at || null, keys: hasKeys(), keyOk: st.keyOk, bal: st.bal, balAt: st.balAt || null, shard: st.shard, crypto: st.shard[XI] ?? null, xfer: st.lastXfer, err: st.lastErr && Date.now() - st.errAt < 3600000 ? st.lastErr : null, stopped: st.stopped && (!st.stoppedTo || Date.now() < st.stoppedTo) ? st.stopped : null, stoppedDay: !!st.stoppedDay,
      hard: { ...HARD, minBank: c.minBank }, undo: undoL ? { at: undoL.at, rev: undoL.rev ? 1 : 0, ch: (undoL.ch || []).slice(-30) } : null, // MC 2026-11-15 paper's Today line says how many trades its playbook passed on and how they went (5-1); live had no such count.
      // Same idea for live: today's markets the live playbook skipped, scored by how the market settled.
      today: { n: done.length, won: done.filter(wonL).length, net: +realized(done).toFixed(2), open: t.filter(x => !x.result).length, hand: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => x.hand)),
        // MC 2026-11-24 Mitchell: Today split four ways now, Claude's pick at the check and late, Full Signal picks early and late. mpe is
        // a Full Signal pick bought before the trade check (over 10 minutes left), mpl one bought after; both are inside late.
        scb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'sc')),
        msb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'ms')),   // MC 2026-12-18 Market sweep live buys
        bcb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'bc')), ebb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'eb')), hlb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'hl')), llb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'll')),   // MC 2026-12-17 BTC catch-up live buys, their own tile on Home   // MC 2026-12-16 Strong cushion later buys, also inside late, for their own tile on Home
        mpe: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'mp' && x.close - x.at > 600000)), mpl: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'mp' && !(x.close - x.at > 600000))),
        late: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.late)),   // MC 2026-11-20 the automatic part split into trade-check buys and later buys, for Today   // MC 2026-11-18 the part of today that was bought by hand, so the page can show the two records apart
        ...(() => { const ps = todayL().filter(x => x.skipped && x.strat && !(x.fill > 0)), rs = ps.map(x => [x, rec.get(x.tk)?.result]).filter(z => z[1] === 'yes' || z[1] === 'no'); return { passed: ps.length, pWon: rs.filter(z => z[1] === z[0].side).length, pLost: rs.filter(z => z[1] !== z[0].side).length, pNet: passNet(rs.map(z => [z[0].paperPx, z[1] === z[0].side]), ctl().sizeUsd), ph: passH() }; })() }, passRun: passR(), shadow: shView(), stream: sxView(), bench: [...coldSet(Date.now(), cfgL)], cfg: cfgL, where: 'cloud',
      total: { n: all.filter(x => x.result && x.fill > 0).length, won: all.filter(x => wonL(x) && x.fill > 0).length, net: +realized(all.filter(x => x.fill > 0)).toFixed(2) },
      open: all.filter(x => x.fill > 0 && !x.result).map(x => ({ tk: x.tk, coin: x.coin, side: x.side, fill: x.fill, px: x.px, cost: x.cost, paperPx: x.paperPx, close: x.close, at: x.at })),
      lock: lockView(cfgL, dayRunL()),
      // MC 2026-11-08 every settled live trade in the paper history's compact shape, for the dashboard's Live analytics tab
      hist: all.filter(x => x.fill > 0 && x.result).slice(0, 2000).map(x => [x.close, x.coin, x.side, x.px, x.fill, x.pnl, wonL(x) ? 1 : 0, 1, x.hand ? 1 : 0, x.strat === 'mp' ? 'mp' : x.strat === 'sc' ? 'sc' : x.strat === 'ms' ? 'ms' : x.strat === 'bc' ? 'bc' : x.strat === 'eb' ? 'eb' : x.strat === 'hl' ? 'hl' : x.strat === 'll' ? 'll' : x.late ? 'late' : x.hand ? 'hand' : 'chk', zAtBuy(x)]),   // MC 2026-12-22 column 10: the cushion at the buy, so the page can replay later buys at today's cushion bar. MC 2026-12-16 column 9: how it was bought (chk trade check, late a later buy, mp Full Signal, bc BTC catch-up, hand), for the trade sheet. MC 2026-11-15 column 8: bought by hand, so Analytics can split hand buys from the tracker's own
      // MC 2026-11-14 limWhy: what set the order's top price (the room, or a cap that held it lower)
      // MC 2026-11-14 with the order's limit, the ask it was based on, how fast it went out, what a miss saw after, the fees, and
      // the minute-10 check from the paper record of the same market (m10: sale price, best bid, trend direction, share of lead kept)
      recent: all.slice(0, 150).map(x => { const rr = rec.get(x.tk), e = rr?.exit || (rr?.m10 ? { ...rr.m10, dir: null } : null); return { fl: (f => f && f.sw === undefined && rr?.vol?.sw != null && rr.at && Math.abs((x.at || 0) - rr.at) <= 120000 ? { ...f, sw: rr.vol.sw } : f)(x.fl || flOf(rr) || null), tk: x.tk, coin: x.coin, side: x.side, at: x.at, close: x.close, want: x.want ?? null, fill: x.fill ?? 0, px: x.px ?? null, paperPx: x.paperPx, cost: x.cost ?? null, result: x.result || null, won: x.won ?? null, pnl: x.pnl ?? null, err: x.err || null, skipped: x.skipped || null, mres: rr?.result === 'yes' || rr?.result === 'no' ? rr.result : x.mr || null, sold: x.sold || null, ct: x.cashTry || null, strat: x.strat || null, hand: x.hand || null, late: x.late || null, was: x.was || null, strike: x.strike ?? rr?.strike ?? rec4?.get(x.tk)?.strike ?? null, title: x.title || null, final: x.final ?? null,
        ask: x.ask ?? null, limit: x.limit ?? null, limWhy: x.limWhy || null, size: x.size ?? null, fees: x.fees ?? null, sent: x.sent ?? null, sentB: x.sentB ?? null, volMs: x.volMs ?? null, allMs: x.allMs ?? null, slow: x.slow ?? null, tm: x.tm ?? null, turnMs: x.turnMs ?? null, readyMs: x.readyMs ?? null, rtt: x.rtt ?? null, again: x.again || 0, missAsk: x.missAsk ?? null, missQty: x.missQty ?? null, m10: e ? [e.px ?? null, e.best ?? null, e.dir, e.keep ?? null, e.pct] : null }; }),
      playbook: { id: stratAt(c.strat, Date.now()), since: stratSince(c.strat, Date.now()), log: (c.strat || []).slice(-12) }, books: books.view(), mjob: books.jobView ? books.jobView() : null, sideWhy: sideW || {}, idx: idxInfo(), api: apiV, vault: vault.view(), logos: Object.fromEntries(Object.entries(klogos).map(([k, x]) => [k, x.at])), handTry: Object.fromEntries(handTry) };
  }

  // ---------- the rule: record the leader at the 10-minute mark ----------
  let entryBusy = false;
  async function entry(now = Date.now()) {
    await load();
    if (entryBusy) return 0; entryBusy = true; st.lastMark = now;   // the alarm and the minute tick can't both run one mark
    let n = 0; const hits = [];
    try {
    // MC 2026-11-13 the scan at the mark ran one coin after another: the market list, the order book and the Coinbase candles
    // for each of nine coins in turn, so the last coin was read several seconds after the first and every live order waited
    // for all of it. The coins are now read side by side and saved in the usual order once all are in; the orders go out
    // the moment the slowest coin answers. The time it took is logged as "entry".
    const t0 = Date.now();
    // MC 2026-11-14 read the live balances while the coins are scanned, so the first order does not wait for one
    const warm = Promise.all([ctl().enabled && hasKeys() ? balance(true, true).catch(() => { }) : null, books.warm().catch(() => { })]);
    // MC 2026-11-17 two waits taken out of every coin's read. (1) The market list was asked first just to learn the ticker; the
    // minute scan saw the same market under a minute ago, so when it is still in memory the read goes straight to the order
    // book (the list is still asked when memory is empty or the market does not fit the mark). (2) The Coinbase candles were
    // asked only after the order book had answered, because the reading needs the leading side; they are now asked at the same
    // moment and the side is handed over when the book is in. Each coin waits for the slower of the two, not one after the other.
    const scanOne = async s => {
      const got = [], mem = mkMem.get(s), fits = m => { const left = (Date.parse(m.close_time) - now) / 60000; return left <= MIN_LEFT + 0.4 && left >= MIN_LEFT - 1; };
      const ms = mem && fits(mem) && detail(mem).strike > 0 ? [mem] : (await get(`/markets?series_ticker=${s}&status=open&limit=6`))?.markets || [];
      for (const m of ms) {
        const close = Date.parse(m.close_time), left = (close - now) / 60000;
        if (rec.has(m.ticker) || left > MIN_LEFT + 0.4 || left < MIN_LEFT - 1) continue;
        let tell = null; const sideP = new Promise(z => { tell = z; }), det = detail(m), vP = volAt(coin(s), det.strike, sideP);
        try {
        const b = book(await get(`/markets/${m.ticker}/orderbook`)), bookAt = Date.now();
        const ya = b.yesAsks[0]?.[0], na = b.noAsks[0]?.[0]; if (ya == null || na == null) continue;
        const side = ya >= na ? 'yes' : 'no', asks = side === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0][0];
        if (ask < KEEP_LO) continue;
        tell(side);
        const avgN = walk(asks, BOOK_N);
        // MC 2026-11-12 what 250 and 500 contracts would cost at the mark, logged beside the 100-contract price. The backtests
        // assume every order fills near the quote; before the live size goes past $50 a trade we need to know which coins have
        // the book for it. null = the book did not hold that many.
        // MC 2026-11-17 1,000 contracts too, and lad: the ten best offers as [price in tenths of a cent, contracts], so any
        // order size can be priced afterwards, in dollars, without guessing from three fixed sizes.
        const dp = n => { const a = walk(asks, n); return a == null ? null : +a.toFixed(4); };
        const r = { a250: dp(250), a500: dp(500), a1000: dp(1000), lad: asks.slice(0, 10).map(([p, q]) => [Math.round(p * 1000), Math.round(q)]), ticker: m.ticker, series: s, at: now, close, left: +left.toFixed(2), side, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), ...det, ya, na, depth: asks.reduce((a, x) => a + x[1], 0), src: 'cloud' };
        // MC 2026-12-13 a DOGE miss said the order went 4.76 s after the price was read, but "read" was the mark itself (r.at = now),
        // not the moment the order book answered. bookAt is that moment and volMs how long this coin then waited for its Coinbase
        // reading, so a card can say where the seconds went.
        const v = await vP; if (v) r.vol = v; r.bookAt = bookAt; r.volMs = Date.now() - bookAt;
        got.push(r);
        } finally { tell(null); }
      }
      return got;
    };
    const paperS = new Set(activeSeries()), liveS = new Set(liveSeries()), hitsL = [], seen = [];
    const all = await Promise.all(scanSeries().map(s => scanOne(s).catch(e => { say(`scan ${s} error: ${e.message}`); return []; })));
    // MC 2026-12-13 a ZEC miss went 4.62 s after its own price read with only 0.08 s spent on its own Coinbase reading, so the
    // seconds were elsewhere. Each live row now carries when every coin was in (allMs), the slowest coin, when its own turn in
    // the order loop came (turnMs) and when its order was ready to go (readyMs), all from the start of the check.
    const allIn = Date.now() - t0, slowR = all.flat().reduce((a, r) => (r.bookAt != null && r.volMs != null && (!a || r.bookAt + r.volMs > a.bookAt + a.volMs)) ? r : a, null);
    // MC 2026-12-19 chkLone: whether each coin is a lone turn, on paper's bars (lone) and Main's (loneL), kept with its readings
    { const A = all.flat().filter(x => x.side && x.vol); for (const x of A) { x.vol.lone = loneOf(cfgP, x, A) ? 1 : 0; x.vol.loneL = loneOf(cfgL, x, A) ? 1 : 0; } }
    for (const r of all.flat()) { r.t0 = t0; r.allMs = allIn; r.slow = slowR ? `${coin(slowR.series)} ${((slowR.bookAt + slowR.volMs - t0) / 1000).toFixed(2)}s` : null; }
    for (const r of all.flat()) {
      if (rec.has(r.ticker)) continue;
      if (!paperS.has(r.series)) r.lo = 1;
      rec.set(r.ticker, r); saveRec(r); n++;
      // MC 2026-11-13 request 9: a maximum price beside the minimum, so a price band can be tried without changing a playbook
      if (!r.lo && r.ask >= cfgP.minAsk && r.ask <= hiTop(cfgP, r.vol?.z) + 1e-9 && !leadWhy(cfgP, coin(r.series), r.vol?.margin ?? null)) { say(`${r.ticker} ${r.side.toUpperCase()} at ${Math.round(r.ask * 100)}c <- rule`); hits.push(r); }
      // MC 2026-11-14 live has its own price band and coins
      if (liveS.has(r.series) && r.ask >= cfgL.minAsk && r.ask <= hiTop(cfgL, r.vol?.z) + 1e-9) hitsL.push(r);
      seen.push(r);
    }
    console.log(`entry ${n} coins read in ${Date.now() - t0}ms, ${hits.length} for the rule, ${Math.round((Date.now() - (nextMark(now) - Q)) / 100) / 10}s after the mark`);
    // MC 2026-11-08 live orders go after the scan so the active playbook can see the whole window (how many coins qualified,
    // each coin's volatility reading). Was: order per coin inside the loop under the plain rule.
    learnFill(now + 1);
    // the playbook check for one hit, shared by the main live book and the subaccount books
    // MC 2026-12-12 the skip reason for subaccounts (and paper's, below) said "no likely-line reading" when there was one: 1.3.200
    // gave tl/lk to Main's labWhy only. The buy decision always had lk; only the wording was wrong.
    // MC 2026-11-15 the check is built from a set of live rules and that set's trades, so a book with its own rules gets its own
    const mkGate = (cfg, H) => { let kS0 = null; const kState = () => { if (!kS0) { kS0 = kNew(); for (const x of rec.values()) if (x.result && x.result !== 'void' && x.ask >= cfg.minAsk && x.close <= now) kAdd(kS0, x.avgN || x.ask, !!x.won); } return kS0; };
      return (sid, r) => { const lab = labDefs(cfg).find(l => l.id === sid); if (!lab || lab.m10Only || lab.ep || lab.bc || (lab.x && !lab.run)) return { ok: false, why: 'playbook not available live' };
        if (sid === 'kelly' || (sid === 'mix' && cfg.mixSize === 'kelly')) { r.kf = kOf(kState(), r.avgN || r.ask).kf; r.win = H.length; }
        const f = sid === 'rule' ? true : lab.filter({ px: r.avgN || r.ask, win: H.length, same: H.filter(h => h.side === r.side).length, z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, tl: r.vol?.tl ?? null, lk: r.vol?.lk ?? null, sw: r.vol?.sw ?? null, dp: r.vol?.dp ?? null, r2: r.vol?.r2 ?? null, spr: sprOf(r), lone: loneOf(cfg, r, all.flat()) ? 1 : 0, c: coin(r.series), sd: r.side, kf: r.kf ?? null, pl: r.lp ?? null });
        if (f === true) return { ok: true, lab }; const tt = { px: r.avgN || r.ask, win: H.length, same: H.filter(h => h.side === r.side).length, z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, tl: r.vol?.tl ?? null, lk: r.vol?.lk ?? null, sw: r.vol?.sw ?? null, dp: r.vol?.dp ?? null, r2: r.vol?.r2 ?? null, spr: sprOf(r), lone: loneOf(cfg, r, all.flat()) ? 1 : 0, c: coin(r.series), sd: r.side, kf: r.kf ?? null, pl: r.lp ?? null };
        return { ok: false, why: `${lab.name}: ${labWhy(sid, tt, cfg) || 'it did not pass this playbook\'s checks'}` }; }; };
    const gate = mkGate(cfgL, hitsL);
    const ownOf = cfg => { const H = seen.filter(r => (!cfg.coins?.length || cfg.coins.includes(coin(r.series))) && r.ask >= cfg.minAsk && r.ask <= hiTop(cfg, r.vol?.z) + 1e-9).sort((a, b) => hiOver(cfg, a) - hiOver(cfg, b) || (b.vol?.z ?? -9) - (a.vol?.z ?? -9)); return { hits: H, gate: mkGate(cfg, H), cfg, bench: coldSet(now, cfg) }; };
    const c = ctl(), sends = [], missed = [];
    // MC 2026-12-15 reading the balances early (1.3.234) did not end the wait: a 9:20 order still had every coin in at 0.23 s and
    // its turn at 6.82 s. The clock here only moves when something outside answers, so work done by the tracker itself shows up
    // as a jump at the next wait. These marks split the gap: own work since the coins came in (a zero wait first, to move the
    // clock), then the wait for the balances, with how old Main's balance was and how long ago the early read ran.
    const tm = { bal: st.balAt ? Date.now() - st.balAt : -1, pre: preRan ? Date.now() - preRan : -1 };
    await sleep(0); tm.cpu = Date.now() - t0;
    // MC 2026-12-15 the 5:35 PM ZEC order still went at 4.6 s, all of it here (coins in at 0.20 s, warm 4.61 s), and the first
    // orders on all six accounts missed: the NO ask was 92.5c at the read and over the 94.5c limit by the time they landed. The
    // balances were read 12 s earlier and are at most a minute old, and Kalshi turns away an order the cash cannot cover, so
    // the orders now wait at most 0.6 s for this read and go with the balances in hand. The read carries on behind them.
    await Promise.race([warm, sleep(600)]); tm.warm = Date.now() - t0;
    for (const r of all.flat()) r.tm = tm;
    if (c.enabled && c.autoPause && hitsL.length) { for (const r of hitsL) skipLive(r, 'automatic buying is paused'); console.log(`entry: automatic buying is paused, ${hitsL.length} left alone`); }
    if (c.enabled && !c.autoPause && hitsL.length) {
      const sid = stratAt(c.strat, now), lab = labDefs(cfgL).find(l => l.id === sid);
      let kS = null; if (sid === 'kelly' || (sid === 'mix' && cfgL.mixSize === 'kelly')) { kS = kNew(); for (const x of rec.values()) if (x.result && x.result !== 'void' && x.ask >= cfgL.minAsk && x.close <= now) kAdd(kS, x.avgN || x.ask, !!x.won); }
      // MC 2026-11-09 schedule: hours (ET, by entry time) picked as off are skipped (MC 2026-11-14 live's own off hours now)
      const sl = slotOf(now, etHour), offNow = offAt(cfgL, now, etHour);   // MC 2026-11-21 in half hours
      hitsL.sort((a, b) => hiOver(cfgL, a) - hiOver(cfgL, b) || (b.vol?.z ?? -9) - (a.vol?.z ?? -9));   // clearest first, so profit protection gives them the room
      // MC 2026-12-13 the price-fell check read each coin's book one after another inside the loop below; asked for all of them at
      // once here, the loop finds them in askNow's shared 1.5 s store. Nothing about which trades go or their prices changes.
      if ((cfgL.dropC ?? 2) > 0 && (!offNow || Number(cfgL.offZ) > 0 || Number(cfgL.holZ) > 0)) for (const r of hitsL) askNow(r.ticker, r.side).catch(() => null);
      for (const r of hitsL) {
        if (offNow && !offPass(cfgL, r, now, etHour)) { skipLive(r, offWhy(cfgL, r, now, etHour)); continue; }
        if (kS) { r.kf = kOf(kS, r.avgN || r.ask).kf; r.win = hitsL.length; }
        const f = sid === 'rule' ? true : lab.filter({ px: r.avgN || r.ask, win: hitsL.length, same: hitsL.filter(h => h.side === r.side).length, z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, tl: r.vol?.tl ?? null, lk: r.vol?.lk ?? null, sw: r.vol?.sw ?? null, dp: r.vol?.dp ?? null, r2: r.vol?.r2 ?? null, spr: sprOf(r), lone: r.vol?.loneL ?? 0, c: coin(r.series), sd: r.side, kf: r.kf ?? null, pl: r.lp ?? null });
        if (f === true) { try { await onRule(r, lab, sends, missed); } catch (e) { fail('order error: ' + e.message); } }
        // MC 2026-12-10 Mitchell woke to no trades overnight and 33 live passes reading "there was no likely-line reading for this
        // coin yet". Every one of them had a reading (0.34% to 0.73% clear on the trade's own flags). The check two lines up is
        // given lk; this list for the wording was not, so labWhy saw none and blamed a missing reading for trades that were passed
        // for a likely line under the floor, or for a deep dip. The passes were right, the words were wrong. tl and lk added.
        // I first took the wording at its word and put it down to quiet coins with late Coinbase minutes; that was not it.
        else skipLive(r, `${lab.name}: ${labWhy(sid, { px: r.avgN || r.ask, win: hitsL.length, same: hitsL.filter(h => h.side === r.side).length, z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, tl: r.vol?.tl ?? null, lk: r.vol?.lk ?? null, sw: r.vol?.sw ?? null, dp: r.vol?.dp ?? null, r2: r.vol?.r2 ?? null, spr: sprOf(r), lone: r.vol?.loneL ?? 0, c: coin(r.series), sd: r.side, kf: r.kf ?? null, pl: r.lp ?? null }, cfgL) || 'it did not pass this playbook\'s checks'}`);
      }
    }
    // MC 2026-12-28 Mitchell, on ZEC at 3:05 PM (cushion 3.3, 99.2c): "this had a cushion of 4+ pop up and didnt buy it". It was over the
    // price ceiling, and a coin over the ceiling was dropped before the order loop with no line anywhere, so the passed list did
    // not have it. Main now keeps a pass for it with the price and the ceiling. Under the least price stays unsaid: that is most coins.
    if (c.enabled && !c.autoPause) for (const r of seen) { const top = hiTop(cfgL, r.vol?.z); if (!liveS.has(r.series) || !(r.ask > top + 1e-9) || !(r.ask >= cfgL.minAsk) || L.has(r.ticker)) continue;
      const mx = cfgL.maxAsk ?? 0.99, hz = Number(cfgL.hiZ) || 2, big = top > mx + 1e-9;
      skipLive(r, `the price, ${(r.ask * 100).toFixed(1)}c, is over ${big ? `${(top * 100).toFixed(1)}c, your ceiling for a cushion of ${hz} or more` : `your maximum price of ${(mx * 100).toFixed(1)}c${Number(cfgL.hiPx) > mx && r.vol?.z != null ? ` (its cushion, ${r.vol.z}, is under the ${hz} that allows ${(Number(cfgL.hiPx) * 100).toFixed(1)}c)` : ''}`}`); }
    if (!c.autoPause && (hitsL.length || (seen.length && books.ownCoins()?.length !== 0))) {
      hitsL.sort((a, b) => hiOver(cfgL, a) - hiOver(cfgL, b) || (b.vol?.z ?? -9) - (a.vol?.z ?? -9));
      const ts = Date.now();
      await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('order error: ' + e.message)))), books.onMark(hitsL, now, gate, cfgL, coldSet(now, cfgL), missed, ownOf).catch(e => say('books error: ' + e.message))]);
      if (sends.length || books.anyOn()) console.log(`orders ${sends.length} main sent together, all answered ${Date.now() - ts}ms after sending began, ${Date.now() - t0}ms after the scan began`);
      try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
    }
    } finally { entryBusy = false; resv = 0; }
    if (n) viewDirty = true;
    return n;
  }

  let scanPbOf = null;
  // MC 2026-11-22 Mitchell asked for the scanner's check flags to be on a trade as they stood at the buy. The readings were
  // already taken for the playbook (cushion, swing, path); this keeps them with the price, spread, minutes left, the window
  // before and how many of the window's coins leaned the same way, small enough to sit on every live row. The page turns
  // them into the same chips the scanner shows. An older row gets what its paper record still has (no coins count).
  // MC 2026-12-14 sw (how much of the lead is new, over 1 = on the other side of the target 20 minutes before) kept at the buy too, asked
  // for so trades with an all-new lead can be told apart once the trade check stops passing them. Older rows get it from the trade check's reading.
  const flOf = (r, v) => { v = v || r?.vol; if (!r || !v || v.z == null) return null; const W = scan.filter(z => z.leader && z.close === r.close), n2 = x => x == null ? null : +(+x).toFixed(2);
    return { z: n2(v.z), dp: n2(v.dp), r2: n2(v.r2), pv: v.pv ?? null, spr: r.ya != null && r.na != null ? Math.round((r.ya + r.na - 1) * 100) : null, ask: r.ask ?? null, left: r.left != null ? n2(r.left) : null, same: W.length >= 3 ? W.filter(z => z.leader === r.side).length : null, n: W.length >= 3 ? W.length : null, lk: v.lk == null ? null : +(+v.lk).toFixed(5), tl: v.tl == null ? null : +(+v.tl).toFixed(5), sw: v.sw ?? null, ex: v.from || null }; };   // MC 2026-12-18 tl kept too, for the trend gap chip at the buy
  // MC 2026-12-07 the likely line joined the readings kept at the buy (asked for on the trade's At the buy row). Trades bought before
  // today kept theirs without it: it comes from the trade's own reading, or from the trade check's reading when the buy was made
  // within two minutes of it, and is left out rather than borrowed from a different moment for a later buy.
  const flTk = tk => { const x = L?.get(tk), f = x?.fl, rr = rec?.get(tk); if (f && f.lk === undefined) { const lk = x.vol?.lk ?? (rr?.vol?.lk != null && rr.at && Math.abs((x.at || 0) - rr.at) <= 120000 ? rr.vol.lk : null); return { ...f, lk: lk == null ? null : +(+lk).toFixed(5) }; } return f || flOf(rr) || null; };
  async function scanPbRead(out, now) {
    const c = ctl(), live = !!c.enabled && hasKeys(), cfg = live ? cfgL : cfgP, sid = stratAt(live ? c.strat : cfg.strat, now), lab = labDefs(cfg).find(l => l.id === sid);
    // MC 2026-11-18 lo and hi: the price band the answer holds for. The page gets fresh prices between the minute readings, and a
    // row kept its green "buy now" after the price ran from 94c to 99c (NEAR, a hand buy box offering 0 contracts and $0.00).
    scanPbOf = { id: sid, name: sid === 'rule' ? 'the plain rule' : lab?.name || sid, live, lo: cfg.minAsk, hi: +Math.min(cfg.maxAsk ?? 0.99, (PB_CAP[sid] ?? 1) - 0.0001).toFixed(4) };
    // MC 2026-11-18 asked: after the trade check, light a row green when the playbook would buy it now (a coin that was under
    // the price floor or failed a reading at the check and has since come good), so it can be bought by hand. Same reading and
    // same test, each minute from about 9 minutes left down to 4 (the second look's own hours), on coins the check did not
    // take, four a minute at most. Marked pbLate so the page can tell it from the reading before the check. Nothing is bought.
    let lateN = 0; const mxA = cfg.maxAsk ?? 0.99, mxS = Math.max(mxA, Number(cfg.hiPx) || 0), band = s => s.lask != null && s.leader && s.lask >= cfg.minAsk && s.lask <= (s.close - now > 600000 ? mxS : mxA) + 1e-9 && (!cfg.coins?.length || cfg.coins.includes(s.coin));
    // MC 2026-11-18 a coin that was 90c or more at the check but failed the playbook there (NEAR at 93c, skipped for a straight
    // run) was never read again: it counted as taken because the plain rule took it. Only a coin the running playbook itself
    // passed at the check is left out now, so one it skipped on a reading is watched like the ones that were under the price.
    const tookIt = s => { if (s.taken !== 'rule') return false; if (sid === 'rule' || !lab) return true; const b = rec.get(s.tk); if (!b) return true;
      const same = [...rec.values()].filter(x => x.close === b.close && x.ask >= cfg.minAsk), t = { px: b.avgN || b.ask, win: same.length, same: same.filter(x => x.side === b.side).length, z: b.vol?.z ?? null, z2: b.vol?.z2 ?? null, z10: b.vol?.z10 ?? null, tl: b.vol?.tl ?? null, lk: b.vol?.lk ?? null, sw: b.vol?.sw ?? null, dp: b.vol?.dp ?? null, r2: b.vol?.r2 ?? null, spr: sprOf(b), c: coin(b.series), sd: b.side, kf: null, pl: b.lp ?? null };
      try { return lab.filter(t) !== false; } catch { return true; } };
    // MC 2026-11-18 the cap of four late reads a minute went to the first four coins in the list every minute, including ones
    // already bought, so in a busy window the other five were never looked at (found counting requests with all nine in
    // range). Coins with no later-watched row yet go first, and the paid plan reads all nine.
    // MC 2026-11-19 a coin the running playbook took at the check can still be a later buy for high confidence (its check needs
    // 1.75 moves), so it is read too, marked hcOnly: it only feeds the high confidence record and never lights up on the scanner.
    const lateCap = PAID ? 9 : 4, isLate = s => { const left = s.close - now; if (!(left <= 530000 && left >= L2_MIN_LEFT * 60000)) return false; const took = tookIt(s); if (took && (sid === 'cph' || hcTaken(s.tk))) return false; if (++lateN > lateCap) return false; if (took) s.hcOnly = 1; return true; };
    const H = [...out].sort((a, b) => xRows.some(r => r.tk === a.tk && r.k !== 'h' && r.k !== 'm') - xRows.some(r => r.tk === b.tk && r.k !== 'h' && r.k !== 'm')).filter(s => { if (!band(s)) return false; if (!s.taken && s.close - now > 600000) return true; if (isLate(s)) { s.pbLate = 1; return true; } return false; });
    if (!H.length) return;
    if (sid === 'rule') for (const s of H) { s.pb = 1; s.pbSide = s.leader; }
    // MC 2026-11-18 the readings are taken whichever playbook runs, so the two Claude's pick labs below can record. Only the
    // would-buy answer on the row depends on the running playbook.
    const mark = !(sid === 'rule' || !lab || lab.m10Only || lab.ep || lab.bc || (lab.x && !lab.run) || sid === 'kelly' || (sid === 'mix' && cfg.mixSize === 'kelly'));
    const carry = H.some(s => !s.pbLate && s.close - now - 600000 < 50000), old = new Map(scan.map(z => [z.tk + z.leader, z]));
    const V = await Promise.all(H.map(s => { const o = old.get(s.tk + s.leader); return carry ? (o?.pbV || null) : s.strike > 0 ? volAt(s.coin, s.strike, s.leader).catch(() => null) : null; }));
    try { await xNote(H, V, now, out); } catch (e) { say('early/late lab error: ' + e.message); }
    if (mark) H.forEach((s, i) => { const v = V[i]; if (!v || s.hcOnly || (s.pbLate && v.src === 'stale')) return; s.pbV = v; s.pbSide = s.leader;
      const t = { px: s.lask, win: H.length, same: H.filter(h => h.leader === s.leader).length, z: v.z ?? null, z2: v.z2 ?? null, z10: v.z10 ?? null, tl: v.tl ?? null, lk: v.lk ?? null, sw: v.sw ?? null, dp: v.dp ?? null, r2: v.r2 ?? null, c: s.pbLate ? null : s.coin, kf: null, pl: null };
      let f = false; try { f = lab.filter(t); } catch { return; } s.pb = f === true ? 1 : 0; if (f !== true) s.pbWhy = labWhy(sid, t, cfg) || null;
      if (s.lask > mxA + 1e-9) { if (s.lask <= hiTop(cfg, v.z) + 1e-9) s.pbHi = hiTop(cfg, v.z); else if (s.pb === 1) { s.pb = 0; s.pbWhy = `${(s.lask * 100).toFixed(1)}¢ is over your maximum price and its cushion (${v.z}) is under the ${Number(cfg.hiZ) || 2} that pays more`; } }   // MC 2026-12-23 hiPx (books.js)
      if (s.pb === 1 && s.pbLate && sid === 'cph' && !hcLateOk(v, s.lask, s.cz)) { s.pb = 0; s.pbWhy = s.cz > XC_Z ? `the other coins leaning this way are already ${s.cz} usual moves clear on average` : `it passes at the trade check's bar but not with the room high confidence wants after it (cushion 1.75+, dip above -1.8, straightness under 0.5)`; }
      if (s.pb === 1 && s.pbLate && sid === 'cpl' && !lateMOk(v, cfg.lateM ?? 0.2)) { s.pb = 0; s.pbWhy = `it passes Prime pick but not with the margin later buys need (cushion ${(1 + (cfg.lateM ?? 0.2)).toFixed(1)}+, dip above ${(-2 + (cfg.lateM ?? 0.2)).toFixed(1)}, straightness under ${(0.7 - (cfg.lateM ?? 0.2)).toFixed(1)})`; }
      if (s.pb === 1 && s.pbLate && sid === 'cpl' && cfg.lateCrowd !== 0 && s.cz != null && s.cz > XC_Z) { s.pb = 0; s.pbWhy = `the other coins leaning this way are already ${s.cz} usual moves clear on average, and a coin that only just qualifies behind a move like that lost more often in testing`; } });
    // MC 2026-12-07 request 18: the coin's least lead, whichever playbook runs (the plain rule too). A row the floor refuses
    // loses its would-buy and says why, so the scanner agrees with what the book will do at the check.
    H.forEach((s, i) => { const v = V[i]; if (s.hcOnly || s.pb !== 1) return; const w = leadWhy(cfg, s.coin, v?.margin ?? null); if (w) { s.pb = 0; s.pbWhy = w; } });
  }
  // MC 2026-11-18 the paper buys behind "Claude's pick, early buy" and "Claude's pick, later watched" (Labs). One row a market at
  // most. Early: minute 3 or 4 of the window, Claude's pick passes on this minute's reading and the cushion is XB_Z or more.
  // Late: from 8 minutes left down to 4, Claude's pick passes and its own trade-check buy did not happen. Either way the order
  // book is read and the row keeps what $50 would really have paid, so the lab is scored on prices that were there. Four order
  // books a minute at most. Nothing is sent to Kalshi but the read.
  const cpkOk = t => t.z != null && t.dp != null && t.r2 != null && t.z >= 1 && t.px < 0.95 && t.dp > -2 && t.r2 < 0.7;
  // the average cushion of the other coins leaning the same way at 80c or more this minute (0 when there are none). Readings
  // already taken this minute are reused; the rest (coins held, over 95c, or under 90c) are read once and kept for the minute.
  let crowdMemo = null;
  async function crowdZ(s, out, H, V, now) {
    if (crowdMemo?.at !== now) crowdMemo = { at: now, m: new Map() }; const zs = [];
    for (const o of out) { if (o.tk === s.tk || o.close !== s.close || o.leader !== s.leader || !(o.lask >= 0.8 && o.lask < 1) || !(o.strike > 0)) continue;
      const i = H.indexOf(o); let v = i >= 0 ? V[i] : null; if (!v) { if (!crowdMemo.m.has(o.tk)) crowdMemo.m.set(o.tk, await volAt(o.coin, o.strike, o.leader).catch(() => null)); v = crowdMemo.m.get(o.tk); }
      if (v && v.src !== 'stale' && v.z != null) zs.push(v.z); }
    return zs.length ? +(zs.reduce((a, b) => a + b, 0) / zs.length).toFixed(2) : 0;
  }
  async function xNote(H, V, now, out = H) {
    let n = 0; const days = new Set(), more = [];
    for (let i = 0; i < H.length; i++) { const s = H[i], v = V[i]; if (!v || v.src === 'stale' || !(s.lask >= XB_LO && s.lask <= XB_HI)) continue;
      const left = (s.close - now) / 60000, el = (now - s.open) / 1000, k = !s.pbLate && el >= 170 && el <= 290 ? 'e' : s.pbLate && left <= XL_FROM && left >= L2_MIN_LEFT ? 'l' : null; if (!k) continue;
      if (!cpkOk({ px: s.lask, z: v.z, dp: v.dp, r2: v.r2 }) || (k === 'e' && !(v.z >= XB_Z))) continue;
      // MC 2026-11-18 with a cushion bar over 1 (lateZ), a coin can pass at 1.2 moves, be recorded for Labs, and only clear the
      // bar a minute or two later. The Labs row stays as first recorded, but the paper record is brought up to date while paper
      // has not taken it, and live gets another go each minute while an account that wants it still does not hold it.
      const cz = k === 'l' ? await crowdZ(s, out, H, V, now) : null; if (k === 'l') s.cz = cz;
      // MC 2026-11-19 asked to see later watched in Labs with the settings he runs (cushion 1.75, margin 0.2, crowd rule). Every
      // minute Claude's pick passes a market its trade check did not take is kept (k 'm', quoted ask, no order book read), and the
      // lab picks the first one that meets paper's settings, so changing them rescores the whole line.
      if (k === 'l' && !cpkTaken(s.tk)) { const mk = Math.round(left); if (!xRows.some(r => r.k === 'm' && r.tk === s.tk && Math.round(r.left) === mk)) { xRows.push({ tk: s.tk, c: s.coin, k: 'm', at: now, close: s.close, side: s.leader, ask: s.lask, px: s.lask, z: v.z, dp: v.dp, r2: v.r2, cz, left: +left.toFixed(1) }); days.add(etDay(s.close)); } }
      if (k === 'l' && hcLateOk(v, s.lask, cz) && !hcTaken(s.tk)) { try { if (await hcNote(s, v, cz, left, now, days)) n++; } catch (e) { say('high confidence later buy error: ' + e.message); } }
      if (s.hcOnly) continue;
      if (xRows.some(r => r.tk === s.tk && r.k !== 'h' && r.k !== 'm')) { const r4 = k === 'l' ? rec4.get(s.tk) : null; if (!r4 || r4.side !== s.leader) continue;
        const paperWaits = r4.lb !== 0 && ((r4.vol?.z ?? 0) < (r4.lz ?? 1) - 1e-9 || !!(r4.crowd && r4.lc) || !lateMOk(r4.vol, r4.lm) || !!leadWhy(cfgP, s.coin, r4.vol?.margin ?? null)), liveWaits = lateWants(r4, now);   // MC 2026-12-08 request 21: under the coin's least lead, paper keeps looking if (!paperWaits && !liveWaits) continue; if (++n > (PAID ? 9 : 4)) break;
        const b2 = book(await get(`/markets/${s.tk}/orderbook`)), asks2 = s.leader === 'yes' ? b2.yesAsks : b2.noAsks, ask2 = asks2[0]?.[0]; if (ask2 == null || !(ask2 >= XB_LO && ask2 <= XB_HI)) continue;
        const a2 = walk(asks2, BOOK_N), nr = { ...r4, at: Date.now(), left: +left.toFixed(2), ask: ask2, depthAtAsk: asks2[0][1], avgN: a2 == null ? null : +a2.toFixed(4), depth: asks2.reduce((q0, x) => q0 + x[1], 0), vol: v, cz, crowd: cz > XC_Z ? 1 : 0, lm: r4.lm ?? cfgP.lateM ?? 0.2 };
        if (paperWaits) { rec4.set(s.tk, nr); saveRec4(nr); viewDirty = true; }
        if (liveWaits) try { await lateLive(nr, now); } catch (e) { fail('later watched order error: ' + e.message); }
        continue; }
      if (k === 'l') { const b = rec.get(s.tk); if (b && b.side && b.ask >= XB_LO && cpkOk({ px: b.avgN || b.ask, z: b.vol?.z, dp: b.vol?.dp, r2: b.vol?.r2 })) continue; }
      if (++n > (PAID ? 9 : 4)) break;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= XB_LO && ask <= XB_HI)) continue;
      const q = Math.floor(50 / ask), a = walk(asks, q), series = activeSeries().find(x => coin(x) === s.coin) || null;
      const row = { tk: s.tk, s: series, c: s.coin, k, at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: a == null ? null : +a.toFixed(4), z: v.z, dp: v.dp, r2: v.r2, cz, left: +left.toFixed(1), lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) };
      xRows.push(row); days.add(etDay(s.close)); more.push([row, s, b, v]);
      // MC 2026-11-18 asked to run later watched on paper and live. The same buy as a full record (the second look's shape), kept
      // in k4: the paper book takes it while this is the paper playbook, and live may buy it (lateLive has the conditions).
      if (k === 'l' && series && !rec4.has(s.tk)) { const avgN = walk(asks, BOOK_N), ya = b.yesAsks[0]?.[0] ?? null, na = b.noAsks[0]?.[0] ?? null;
        const r = { lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]), ticker: s.tk, late: 1, lw: 1, lb: cfgP.lateBuy === 0 ? 0 : 1, lz: cfgP.lateZ ?? 1, cz, crowd: cz > XC_Z ? 1 : 0, lc: cfgP.lateCrowd !== 0 ? 1 : 0, lm: cfgP.lateM ?? 0.2, series, at: Date.now(), close: s.close, left: +left.toFixed(2), side: s.leader, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: rec.get(s.tk)?.title || null, ya, na, depth: asks.reduce((q0, x) => q0 + x[1], 0), vol: v, src: 'cloud' };
        rec4.set(s.tk, r); saveRec4(r); try { await lateLive(r, now); } catch (e) { fail('later watched order error: ' + e.message); } }
      say(`${s.tk} ${s.leader.toUpperCase()} at ${Math.round(ask * 100)}c <- Prime pick ${k === 'e' ? 'early buy' : 'later watched'} (Labs), ${v.z} moves clear, ${left.toFixed(1)} min left`); }
    // the extra readings are taken after every buy of this minute has gone out, so they never hold an order up
    for (const [row, s, b, v] of more) { try { row.d = await xDetail(row, s, b, v); } catch (e) { console.log('later buy detail error: ' + e.message); } }
    for (const d of days) xSave(d); if (days.size) viewDirty = true;
  }
  // MC 2026-11-18 asked what else separates winning later buys from losing ones. A sweep of 38 readings and 39,621 pairs over
  // 90 days found nothing past the crowd rule, because the history only has price, cushion, dip and path each minute. What it
  // cannot see is saved here with every early and later buy from now on, for a later look once there are enough of them:
  //   ob  the bids for our side on Kalshi, six best, [price in tenths of a cent, contracts] (the offers are already in lad)
  //   kt  Kalshi's trades in this market over the last 60 seconds: count, contracts where the taker bought our side, contracts
  //       where the taker sold it, and the average price paid for our side
  //   cb  Coinbase right now: best bid and ask, trades in the last 60 seconds, and their average price in six 10-second steps
  //       (oldest first, null where nothing traded)
  //   xp  the same coin's mid price on Kraken and Bitstamp at the same moment. Kalshi settles on an index across exchanges,
  //       and both later buys lost on Nov 18 (NEAR, SOL) finished on the winning side on Coinbase alone.
  // Each source has 2.5 seconds; one that does not answer is left out. Nothing here changes what is bought.
  const KRPAIR = { BTC: 'XBTUSD', ETH: 'ETHUSD', SOL: 'SOLUSD', XRP: 'XRPUSD', DOGE: 'DOGEUSD', HYPE: 'HYPEUSD', BNB: 'BNBUSD', ZEC: 'ZECUSD', NEAR: 'NEARUSD' };
  const jget = async url => { try { const r = await fetch(url, { headers: CBH, signal: AbortSignal.timeout(2500) }); return r.ok ? await r.json() : null; } catch { return null; } };
  async function xDetail(row, s, b, v) {
    const t0 = Date.now(), yes = s.leader === 'yes', opp = yes ? b.noAsks : b.yesAsks, d = { cbpx: v?.px ?? null };
    d.ob = opp.slice(0, 6).map(([p0, q0]) => [Math.round((1 - p0) * 1000), Math.round(q0)]);
    const [kt, cb, kr, bs] = await Promise.all([get(`/markets/trades?ticker=${s.tk}&limit=100`).catch(() => null), jget(`https://api.coinbase.com/api/v3/brokerage/market/products/${CBPID[s.coin]}/ticker?limit=100`), jget(`https://api.kraken.com/0/public/Ticker?pair=${KRPAIR[s.coin]}&_=${Date.now()}`), jget(`https://www.bitstamp.net/api/v2/ticker/${s.coin.toLowerCase()}usd/`)]);
    { const T = (kt?.trades || []).map(t => { const y = t.yes_price_dollars != null ? +t.yes_price_dollars : t.yes_price != null ? (+t.yes_price > 1 ? +t.yes_price / 100 : +t.yes_price) : null; return { at: Date.parse(t.created_time), y, n: +(t.count_fp ?? t.count ?? 0), ty: t.taker_side === 'yes' }; }).filter(t => t.y != null && t.at > t0 - 60000 && t.n > 0);
      if (kt) { let nb = 0, ns = 0, cost = 0; for (const t of T) { const ours = t.ty === yes; if (ours) { nb += t.n; cost += t.n * (yes ? t.y : 1 - t.y); } else ns += t.n; } d.kt = [T.length, Math.round(nb), Math.round(ns), nb ? +(cost / nb).toFixed(4) : null]; } }
    if (cb?.trades) { const T = cb.trades.map(t => [Date.parse(t.time), +t.price]).filter(t => t[1] > 0 && t[0] > t0 - 60000), bk = Array.from({ length: 6 }, () => [0, 0]); for (const [at, p0] of T) { const i = Math.min(5, Math.max(0, 5 - Math.floor((t0 - at) / 10000))); bk[i][0] += p0; bk[i][1]++; }
      d.cb = { bid: +cb.best_bid || null, ask: +cb.best_ask || null, n: T.length, s: bk.map(x => x[1] ? +(x[0] / x[1]).toPrecision(8) : null) }; }
    { const k0 = kr?.result && Object.values(kr.result)[0], mid = (a0, b0) => a0 > 0 && b0 > 0 ? +((a0 + b0) / 2).toPrecision(8) : null; d.xp = { kr: k0 ? mid(+k0.a?.[0], +k0.b?.[0]) : null, bs: bs ? mid(+bs.ask, +bs.bid) : null }; }
    d.ms = Date.now() - t0; return d;
  }
  // MC 2026-11-19 high confidence: its trade check took this market (cushion 1.75 or more and Claude's pick's other tests), and
  // whether a reading passes its later-buy test. A later buy is one record a market (k5); the paper book takes it while this is
  // the paper playbook, and live may buy it (lateLive). A market already recorded is read again only while a live account
  // that wants it has no order in it yet.
  const hcTaken = tk => { const b = rec.get(tk); return !!(b && b.result !== 'void' && b.ask >= XB_LO && (b.vol?.z ?? 0) >= HC_Z && cpkOk({ px: b.avgN || b.ask, z: b.vol?.z, dp: b.vol?.dp, r2: b.vol?.r2 })); };
  const hcLateOk = (v, px, cz) => cpkOk({ px, z: v?.z, dp: v?.dp, r2: v?.r2 }) && (v?.z ?? 0) >= HC_Z && lateMOk(v, 0.2) && !(cz > XC_Z);
  async function hcNote(s, v, cz, left, now, days) {
    const had = rec5.get(s.tk); if (had && (had.side !== s.leader || !lateWants(had, now, 'cph'))) return false;
    const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= XB_LO && ask <= XB_HI)) return true;
    const series = activeSeries().find(x => coin(x) === s.coin) || null; if (!series) return true;
    const avgN = walk(asks, BOOK_N), lad = asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]);
    const r = { ...(had || {}), lad, ticker: s.tk, late: 1, hc: 1, cz, series, at: Date.now(), close: s.close, left: +left.toFixed(2), side: s.leader, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: rec.get(s.tk)?.title || null, ya: b.yesAsks[0]?.[0] ?? null, na: b.noAsks[0]?.[0] ?? null, depth: asks.reduce((q0, x) => q0 + x[1], 0), vol: v, src: 'cloud' };
    if (!had) { rec5.set(s.tk, r); saveRec5(r); const a = walk(asks, Math.floor(50 / ask));
      xRows.push({ tk: s.tk, s: series, c: s.coin, k: 'h', at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: a == null ? null : +a.toFixed(4), z: v.z, dp: v.dp, r2: v.r2, cz, left: +left.toFixed(1), lad }); days.add(etDay(s.close)); viewDirty = true;
      say(`${s.tk} ${s.leader.toUpperCase()} at ${Math.round(ask * 100)}c <- Prime pick, high confidence, later buy, ${v.z} moves clear, ${left.toFixed(1)} min left`); }
    try { await lateLive(had ? r : rec5.get(s.tk), now, 'cph'); } catch (e) { fail('high confidence order error: ' + e.message); }
    return true;
  }
  // the trade check took this market under Claude's pick's own test (so later watched has nothing to add)
  const cpkTaken = tk => { const b = rec.get(tk); return !!(b && b.result !== 'void' && b.ask >= XB_LO && cpkOk({ px: b.avgN || b.ask, z: b.vol?.z, dp: b.vol?.dp, r2: b.vol?.r2 })); };
  // MC 2026-11-18 a later-watched buy on the live accounts. Real money, so every condition has to hold: live is on and not
  // paused, the account's playbook is Claude's pick, later watched, its "Buy later-watched coins" setting is on (lateBuy, off
  // unless turned on), the coin and price are inside that account's live band, and the hour is not switched off. The order
  // then goes through the same path as a trade-check order (onRule, and buy in books.js), so the size cap, the daily stops,
  // the cash floor, the window cap, the order limit under 95c and the missed-fill retry all apply unchanged. A market the
  // account only has a skip note for (passed at the check, nothing sent) can be bought; one where an order was already sent
  // is left alone, filled or not.
  // does any live account still want this later buy: it runs the playbook with the setting on and has no order in the market yet
  const lateWants = (r, now, pb = 'cpl') => { const c = ctl(); if (!c.enabled || c.autoPause || !hasKeys()) return false; const p = L.get(r.ticker);
    return (stratAt(c.strat, now) === pb && cfgL.lateBuy === 1 && !c.paused && (!p || !!p.skipped)) || books.lateOpen(r.ticker, now, cfgL, pb); };
  async function lateLive(r, now, pb = 'cpl') {
    const c = ctl(); if (!c.enabled || c.autoPause || !hasKeys()) return;
    const lab = labDefs(cfgL).find(l => l.id === pb), sends = [], missed = [], cn = coin(r.series), hc = pb === 'cph';
    // MC 2026-11-18 lateZ: the least cushion a later buy needs (1 = the playbook's own bar). Asked for after a NEAR later buy at
    // 1.18 moves turned into a coin flip in its last minutes on all three accounts.
    const ok = cfg => cfg.lateBuy === 1 && (r.vol?.z ?? 0) >= Math.max(hc ? HC_Z : 1, cfg.lateZ ?? 1) - 1e-9 && !((hc || cfg.lateCrowd !== 0) && (r.crowd || r.cz > XC_Z)) && lateMOk(r.vol, Math.max(hc ? 0.2 : 0, cfg.lateM ?? 0.2)) && (!cfg.coins?.length || cfg.coins.includes(cn)) && r.ask >= cfg.minAsk && r.ask <= (cfg.maxAsk ?? 0.99) + 1e-9 && !offAt(cfg, now, etHour);
    if (!c.paused && stratAt(c.strat, now) === pb && stratAt(c.strat, r.close - 600000) === pb && ok(cfgL) && liveSeries().includes(r.series)) { const prev = L.get(r.ticker);   // a paused Main sits out (request 13); the books still look
      if (!prev || prev.skipped) { if (prev) L.delete(r.ticker);
        try { await onRule(r, lab, sends, missed); } catch (e) { fail('order error: ' + e.message); }
        const x = L.get(r.ticker); if (!x) { if (prev) L.set(r.ticker, prev); } else { x.late = 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveL(x); } } }
    // MC 2026-11-23 Mitchell: a later buy paper took showed "Main · not taken: live was not trading when this market was
    // checked" with live on and nothing restricting it. Main had passed on it for one of its own later-buy bars and kept no note,
    // so the page guessed. The bar that stopped it is now kept as a skip note (first reason only; a later minute that passes
    // still buys, the note is then replaced by the order as with any skip).
    else if (stratAt(c.strat, now) === pb && liveSeries().includes(r.series) && !L.has(r.ticker)) { const z = r.vol?.z ?? 0, zN = Math.max(hc ? HC_Z : 1, cfgL.lateZ ?? 1), m = Math.max(hc ? 0.2 : 0, cfgL.lateM ?? 0.2);
      const why = cfgL.lateBuy !== 1 ? null : cfgL.coins?.length && !cfgL.coins.includes(cn) ? null : !(r.ask >= cfgL.minAsk && r.ask <= (cfgL.maxAsk ?? 0.99) + 1e-9) ? null
        : holOff(cfgL, now, etHour) ? `later buy passed: sitting out ${holName(now, etHour)}`
        : offAt(cfgL, now, etHour) ? `later buy passed: off schedule (${slotName(slotOf(now, etHour))} ET half hour)`
        : z < zN - 1e-9 ? `later buy passed: cushion ${z}, live's later buys need ${zN}`
        : (hc || cfgL.lateCrowd !== 0) && (r.crowd || r.cz > XC_Z) ? 'later buy passed: it trails a crowded move (the other coins are already far clear)'
        : !lateMOk(r.vol, m) ? `later buy passed: not inside every line by live's margin of ${m}` : null;
      if (why) { skipLive(r, why); const x = L.get(r.ticker); if (x) { x.late = 1; saveL(x); } } }
    const ts = Date.now();
    await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('order error: ' + e.message)))), books.onLate(r, now, lab, cfgL, ok, cfg => coldSet(now, cfg), missed, pb).catch(e => say('books error: ' + e.message))]);
    if (sends.length) console.log(`later watched: ${r.ticker} order answered ${Date.now() - ts}ms after sending`);
    try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
    resv = 0; viewDirty = true;
  }
  // MC 2026-12-26 Early pick. Mitchell: "what's a similar side trade pattern that can get up 98-100 that we haven't done yet", then "yes you
  // can build in paper and live in its own section of settings ... it gets its own card when live too like market sweep did".
  // Every rule so far buys at the trade check (10 minutes left) or after it. On the minute prices from Aug 21 to Dec 19 the three
  // looks before it (13, 12 and 11 minutes left) with a coin at 85c to 95c already 2.8 usual moves clear of its target: 99 buys,
  // 98 won, +$353 at $60, every month at 97% or better; a 3.0 cushion went 50 of 50. They cost about a cent less than the same
  // coins at the check, and the check itself takes only a third of them (the rest have grown too dear by then). The one loss
  // (XRP, Sep 8) was alone: 6 of the other 8 coins leaned the other way, BTC with them. Asking for 6 or more of the other 8 on
  // its side keeps 95 of the 99 and none of them lost, so that is a setting too (ebSame). Searched the same day and not built:
  // after the check, anything the other rules do not already take topped out at 95% to 97%.
  // Three parts, as BTC catch-up and Strong cushion: the log (eRows, table keb, real order book at $50, every pick from a 2.5
  // cushion and up to 96c so a setting can be moved and the record re-read), the paper bank (ebPaper) and live (ebBuy, each
  // account's own, off until switched on). One buy a market. A market an early pick holds is not bought again at the trade
  // check or by a later rule. Plain trade size: neither size-up applies. Nothing is recorded before the check, so this has no
  // history of its own yet; the log is the test.
  const EB = { lo: 0.85, hi: 0.96, z: 2.5, usd: 50, l0: 10.5, l1: 13.5, per: 4 }, EBL = { id: 'eb', name: 'Early pick' }, ebDone = new Map();
  const ebOf = cfg => { const z = Math.max(EB.z, Number(cfg?.ebZ) || 2.8), lo = Math.min(EB.hi, Math.max(EB.lo, Number(cfg?.ebMin) || 0.85)), hi = Math.max(lo, Math.min(EB.hi, Number(cfg?.ebMax) || 0.95)); return { z, lo, hi, same: cfg?.ebSame == null ? 6 : Math.max(0, Math.min(8, Math.round(Number(cfg.ebSame) || 0))) }; };
  const eFits = (cfg, z, px, oth) => { const o = ebOf(cfg); return z >= o.z - 1e-9 && px >= o.lo - 1e-9 && px <= o.hi + 1e-9 && oth >= o.same; };
  const eOk = r => eFits(cfgP, r.z ?? 0, r.ask ?? r.px ?? 0, r.oth ?? 0);
  const ebCands = (out, now) => out.filter(s => s.leader && s.lask != null && s.strike > 0 && CBPID[s.coin] && (s.close - now) / 60000 >= EB.l0 && (s.close - now) / 60000 <= EB.l1 && s.lask >= EB.lo - 1e-9 && s.lask <= EB.hi + 1e-9).sort((a, b) => b.lask - a.lask);
  const ebOth = (out, s) => out.filter(o => o !== s && o.close === s.close && o.leader === s.leader).length;
  // MC 2026-12-28 Mitchell, the same ZEC window: Early pick was live and bought nothing, and its log had not taken one pick in two
  // days. Nothing said what it had seen. Each look now writes one line a coin priced 85c or more (ebSee, kept 400, kebsee): the
  // minutes left, the price, the cushion when there is a reading, and why it was not a pick. The cushion is the scanner's own
  // reading from the same minute (pbV) or Early pick's; no extra call. Shown in the Early pick sheet.
  let ebSee = null; const ebSeeLoad = async () => { if (!ebSee) { try { ebSee = (await kv.get('kebsee')) || []; } catch { ebSee = []; } } return ebSee; };
  async function ebNote(out, now, got) { const A = await ebSeeLoad(); let n = 0;
    for (const s of out) { const left = (s.close - now) / 60000; if (!s.leader || s.lask == null || left < EB.l0 || left > EB.l1 || !(s.lask >= EB.lo - 1e-9)) continue;
      const v = got.get(s.tk) || (s.pbV && s.pbSide === s.leader ? s.pbV : null), z = v?.z ?? null, o = ebOf(cfgL), oth = ebOth(out, s);
      const why = s.lask > o.hi + 1e-9 ? 'px' : z == null ? 'nr' : z < o.z - 1e-9 ? 'z' : oth < o.same ? 'oth' : eRows.some(r => r.tk === s.tk) ? 'ok' : 'bk';
      A.push([now, s.coin, +left.toFixed(1), s.lask, z, oth, why]); n++; }
    if (n) { if (A.length > 400) A.splice(0, A.length - 400); try { await kv.put('kebsee', A); } catch { } } }
  async function ebLook(out, now) {
    let k = 0; const got = new Map();
    for (const s of ebCands(out, now)) { if (eRows.some(r => r.tk === s.tk)) continue; if (++k > EB.per) break;
      const v = await volAt(s.coin, s.strike, s.leader).catch(() => null); if (v && v.src !== 'stale' && v.z != null) got.set(s.tk, v); if (!v || v.src === 'stale' || v.z == null || v.z < EB.z - 1e-9) continue;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= EB.lo - 1e-9 && ask <= EB.hi + 1e-9)) continue;
      const n = Math.floor(EB.usd / ask), a = walk(asks, n); if (a == null || !(n > 0)) continue;
      const left = (s.close - now) / 60000, oth = ebOth(out, s);
      eRows.push({ tk: s.tk, c: s.coin, at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: +a.toFixed(4), n, z: v.z, mg: v.margin ?? null, dp: v.dp ?? null, r2: v.r2 ?? null, oth, left: +left.toFixed(1), lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) }); eSave(etDay(s.close)); viewDirty = true;
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Early pick (log): cushion ${v.z}, ${oth} of the other coins on its side, ${left.toFixed(1)} min left`); }
    try { await ebNote(out, now, got); } catch (e) { say('Early pick look note error: ' + e.message); }
  }
  // Live: the same way in as BTC catch-up's buys (onRule for Main, books.onLate '+' for the others), so size, daily stops, cash
  // floor, window cap, schedule and the maximum price apply; the minimum price does not (these start at 85c by design). Each
  // account's own switch and bars (ebBuy, ebZ, ebMin, ebMax, ebSame). One try a market.
  // MC 2026-12-31 Mitchell turned holidays on for paper and Market sweep took a full loss on New Year's Eve (SOL NO at 94.4c, cushion 1.48): "we
  // need to investigate the market sweep loss today if i had holidays on, thats a side rule and needs to win 100%". Nothing in
  // its readings set it apart from the sweep's winners (under a 1.22 cushion they went 32 of 32, under a 0.6% likely line 70
  // with this one loss). The holiday did: at his 91.5c floor since Nov 17 the sweep was 243 of 243 on normal days and 29 with
  // this loss on holidays, and on holidays with a cushion of 1.8 or more 18 of 18. With holidays sat out the side rules sit
  // out too, so live never saw it. holSide (each book's own, 0 or 1) is for a holiday that IS traded (holidays on, or the day
  // is in Holidays traded anyway): the side rules that can buy under the holiday cushion, which are Market sweep, BTC catch-up
  // and a Price held near miss, then need holZ like the trade check does on a holiday sat out (holZ 0: they sit that holiday
  // out). Early pick, Strong cushion, Late lock and Price held proper already ask for 1.8 or more and are left alone. The
  // cushion is the pick's own reading at its look; for the sweep on live, the coin's reading at the trade check. Paper starts
  // with it on, live and an account with its own rules with it off ("yes put that right below the other 1.8 setting").
  const holSideOk = (cfg, t, z) => { if (+cfg?.holSide !== 1 || !holName(t, etHour) || holOff(cfg, t, etHour)) return true; const b = Number(cfg.holZ) || 0; return b > 0 && z != null && z >= b - 1e-9; };
  const ebOk = (cfg, cn, t) => cfg.ebBuy === 1 && (!cfg.coins?.length || cfg.coins.includes(cn)) && !offAt(cfg, t, etHour);
  async function ebLive(out, now) { return sideTurn('eb', out, now, t => ebLive1(out, t)); }
  async function ebLive1(out, now) {
    const c = ctl(); if (!c.enabled || c.autoPause || !hasKeys() || entryBusy) return;
    if ((cfgL.ebBuy !== 1 || c.paused) && !books.ebAny(cfgL)) return;
    for (const [k, t] of ebDone) if (t < now) ebDone.delete(k);
    let k = 0;
    for (const s of ebCands(out, now)) { if (ebDone.has(s.tk)) continue;
      const cn = s.coin, series = liveSeries().find(x => coin(x) === cn) || null, p = L.get(s.tk);
      if (!(!!series && !c.paused && ebOk(cfgL, cn, now) && (!p || !!p.skipped)) && !books.scOpen(s.tk, cn, now, cfgL, ebOk)) continue;
      if (++k > EB.per) break;
      const v = await volAt(cn, s.strike, s.leader).catch(() => null); if (!v || v.src === 'stale' || v.z == null || v.z < EB.z - 1e-9) continue;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null) continue;
      const left = (s.close - Date.now()) / 60000, oth = ebOth(out, s); if (left < EB.l0 - 0.3) continue;   // the trade check is next: leave the market to it
      const okZ = (cfg, cn2, t) => ebOk(cfg, cn2, t) && eFits(cfg, v.z, ask, oth);   // each account's own bars
      const mainWants = !!series && !c.paused && okZ(cfgL, cn, now) && (!p || !!p.skipped), bkWants = books.scOpen(s.tk, cn, now, cfgL, okZ); if (!mainWants && !bkWants) continue;
      ebDone.set(s.tk, s.close + 60000);
      const avgN = walk(asks, BOOK_N), ser = series || scanSeries().find(x => coin(x) === cn) || ('KX' + cn + '15M');
      const r = { lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]), ticker: s.tk, late: 1, eb: 1, series: ser, at: Date.now(), close: s.close, left: +left.toFixed(2), side: s.leader, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: null, ya: b.yesAsks[0]?.[0] ?? null, na: b.noAsks[0]?.[0] ?? null, depth: asks.reduce((q0, x) => q0 + x[1], 0), vol: v, src: 'cloud' };
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Early pick: cushion ${v.z}, ${oth} of the other coins on its side, ${left.toFixed(1)} min left`);
      const sends = [], missed = [];
      if (mainWants) { const prev = L.get(s.tk); if (prev) L.delete(s.tk);
        try { await onRule(r, EBL, sends, missed); } catch (e) { fail('Early pick order error: ' + e.message); }
        const x = L.get(s.tk); if (!x) { if (prev) L.set(s.tk, prev); } else { x.late = 1; x.eb = 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveL(x); } }
      await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('Early pick order error: ' + e.message)))), books.onLate(r, now, EBL, cfgL, cfg => okZ(cfg, cn, now), cfg => coldSet(now, cfg), missed, '+').catch(e => say('books error: ' + e.message))]);
      try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
      { const vp = volPick(v), fl = flOf(r, v), mark = x => { if (!x || x.skipped || x.strat !== 'eb') return false; x.vol = vp; if (fl) x.fl = fl; if (x.strike == null && s.strike > 0) x.strike = s.strike; return true; };
        const x = L.get(s.tk); if (mark(x)) saveL(x); for (const y of books.rowsOf(s.tk)) if (mark(y)) books.saveAny(y); }
      resv = 0; viewDirty = true; }
  }
  function ebView() { const d0 = etDay(Date.now()), done0 = eRows.filter(r => r.res === 'yes' || r.res === 'no'), done = done0.filter(eOk), S = h => ({ n: h.length, won: h.filter(r => r.won).length, net: +h.reduce((x, r) => x + bcPnl(r), 0).toFixed(2) });
    return { today: { ...S(done.filter(r => etDay(r.close) === d0)), open: eRows.filter(r => !r.res && eOk(r)).length }, all: S(done), log: S(done0), pap: { today: papP(done.filter(r => etDay(r.close) === d0)), all: papP(done) }, since: eRows[0]?.at || null, rule: { ...ebOf(cfgP), l0: EB.l0, l1: EB.l1, usd: EB.usd, logZ: EB.z, logHi: EB.hi }, see: (A => { const W = A.filter(x => x[0] > Date.now() - 7 * 86400000), c = {}; for (const x of W) c[x[6]] = (c[x[6]] || 0) + 1; return { n: W.length, by: c, since: A[0]?.[0] || null, top: W.filter(x => x[4] != null).sort((a, b) => b[4] - a[4]).slice(0, 12) }; })(ebSee || []),
      rows: eRows.filter(eOk).slice(-60).reverse().map(r => ({ tk: r.tk, c: r.c, strike: r.strike ?? null, final: rec.get(r.tk)?.final ?? null, mg: r.mg ?? null, at: r.at, close: r.close, side: r.side, px: r.px, n: r.n, z: r.z, oth: r.oth, left: r.left, res: r.res || null, won: r.won ?? null, pnl: r.res === 'yes' || r.res === 'no' ? bcPnl(r) : null })) }; }
  // MC 2026-12-26 Price held, a log and a paper card for now. Mitchell, after a day when 517 of 520 passed trades won: "any way to
  // track a pattern of days like this to allow more looser trades?", then "yes, if it's a side rule i'd like to win 100%".
  // Tried first and dropped the same evening: loosening on a good day so far (a day's first half says nothing about its second,
  // correlation -0.05 over 116 days); loosening when 5 to 8 coins are priced 90c+ (94.5%, about break-even lately); resting a bid
  // 1c to 5c under the ask (it fills when the price falls, and those fills won 82% to 92% while the unfilled won 98% to 99.8%).
  // What held: the mirror of that last one. Take a trade-check reading with a cushion of 2 or more at 89c to 98.5c, look again
  // about 100 seconds later, and buy only if our side's ask is the same or higher and not over 99c. On the tracker's own trade
  // checks Nov 4 to Dec 26 (one-minute price samples): 350 buys, 0 lost, +$494 at $60, both months alike; 313 of them were
  // readings Main did not buy. At a 1.8 cushion it was 528 buys with 1 loss (ETH, Nov 22). A falling price took out 19 of the 22
  // losers in the pool, the six coins of Dec 5 5:35 AM among them. Readings whose lead was new at the check stayed bad with the
  // price holding (33 buys, 2 lost), so they are flagged (nl) and left out. These are dear buys, half at 98c or more: a win pays
  // about $1 and a loss costs about $59, so it has to stay near 100% to be worth anything, and 53 days found and measured on the
  // same data is not proof of that. So it logs first (hRows, table khl, real order book at $50, every held reading from a 1.8
  // cushion so the bar can be re-read). No paper bank and no live buying yet: those wait for the log.
  const HL = { z: 1.8, nz: 1.2, zOk: 2, dp: -2, lo: 0.89, hi: 0.985, cap: 0.99, usd: 50, l0: 7.6, l1: 8.7, per: 5 }, hlSeen = new Map();
  // MC 2026-12-27 Mitchell, on the 12 losses the four-month minute record showed for this rule (1,142 buys, Aug 21 to Dec 19,
  // against none in the tracker's own 53 days): "pattern to filter them out?", then "yes let's dial it in". Two things marked them.
  // Six had swung 2 usual moves or more onto the wrong side in the half hour before the check, the reading the trade check
  // already refuses: leaving those out made it 941 buys, 6 lost, and MORE money (+$1,085 against +$1,025). That is built in
  // (HL.dp), flagged on the log as sg so the bar can be re-read. Four more had a cushion that had slipped under 2 by the
  // second look though the price held: needing it still 2 there made it 782 buys, 4 lost, but less money (+$843), so that
  // is a setting, off by default (hlZ2, 0 off). The log reads the cushion at its second look (z2) either way. The last four
  // looked like winners on every reading there is. Tried and found no use: coins leaning the same way, coins priced 90c+,
  // the gap, a price up 1c or more, the lead's age.
  const hSw = v => v?.dp != null && v.dp <= HL.dp + 1e-9;
  const hOk = r => (r.z ?? 0) >= HL.zOk - 1e-9 && !r.nl && !r.sg;
  // MC 2026-12-27 Mitchell: "let's go live with paper and live settings for firing buys for price held". The paper bank side
  // (hlPaper, as bcPaper): a logged pick joins the paper book as a later buy when it meets paper's own bars (hlZ, hlMax) and
  // paper holds nothing in that market. Not held to paper's Maximum price, as live is not. Plain trade size.
  // MC 2026-12-27 Mitchell, on the trades his settings passed in the last 30 days: "any noticeable patterns of winners that we
  // could take secondary action on?", then "yes". One held up: a reading that cleared the account's own cushion bar, likely
  // line and lead tests and was passed ONLY for a near-straight path or a price over the maximum, whose price then held at
  // the second look. 163 of those in 30 days, none lost; 61 had a cushion of 2+ and are Price held's already, the other 102
  // (cushion 1.22 to 2, about 3 a day, +$151 at $60, avg 97.4c) nothing took. A setting, off by default (hlNear: 0 off, else
  // the least cushion, never under HL.nz). Each account is held to its OWN trade-check bars, so it is "what the check would
  // have bought but for the path or the price". The log writes these rows down from today (z under HL.z, with r2) whether
  // or not anyone has it on. Caution kept on the card: 30 days, found after slicing many ways, and Price held at a plain
  // 1.8 cushion lost on the four-month record, which cannot test the likely line or the lead. Tried and dropped from the same
  // pool: cushion-only skips (no second look got past 96%), under 89c (95 to 97%), new leads (lost money in the last 15 days).
  const hNearZ = cfg => { const n = Number(cfg?.hlNear) || 0; return n > 0 ? Math.max(HL.nz, n) : 0; };
  const hNear = (cfg, r) => { const n = hNearZ(cfg), z = r.z; if (!(n > 0) || z == null || r.nl || r.sg || z < n - 1e-9) return false;
    return z >= (Number(cfg.chkZ) || 1) - 1e-9 && coinZOk(cfg, r.c, z, r.side) && lkPass(cfg, r.lk, z) && gapOk(cfg, r) && !(+cfg.chkLone && r.lone) && ((r.r2 != null && r.r2 >= 0.7) || (r.ask0 ?? 0) > hiTop(cfg, z) + 1e-9); };
  // MC 2026-12-29 Mitchell, of his side rules: "i want all my side rules to be sure 100% wins", "this and price held needs to get dialed
  // in", and "yes" to a switch that skips near-straight paths. On the four-month minute record (cushion 2+, swing ok, price held:
  // 923 buys, 5 lost, 99.46%, +$1,263 at $60) four of the five losers had a path reading of 0.67 or more, the reading the trade
  // check refuses at 0.7. Left out at 0.7: 563 buys, 2 lost, 99.64%, +$836. With the cushion still 1.8 at the second look (hlZ2)
  // as well: 529 buys, 1 lost, 99.81%, +$810. It gives up 43% of the buys and about $450 for four fewer losses, and with five
  // losses to go on that could be chance: a rule truly at 99.5% shows one loss or none in 529 buys about one time in four. The
  // near-straight buys on their own still made money (360 buys, 3 lost, +$426). No rule searched got to none lost and kept
  // its buys, and the last loser reads clean on everything (cushion 2.1 then 3.2). hlPath, paper's and each live account's own:
  // on for paper, and live keeps buying them until its own switch is turned on (load sets 0 where none was saved). A pick
  // logged before Dec 28 has no path reading and is kept. With hlNear on, a near miss passed for its straight path is left out too.
  const hPath = (cfg, r2) => +cfg?.hlPath !== 1 || !(r2 != null && r2 >= 0.7 - 1e-9);
  const hCand = (v0, c0) => v0.z >= HL.z - 1e-9 || (v0.z >= HL.nz - 1e-9 && ((v0.r2 != null && v0.r2 >= 0.7) || c0.ask >= 0.96 - 1e-9));   // worth a look at all
  const hFits = (cfg, r) => { const z = Math.max(HL.z, Number(cfg?.hlZ) || HL.zOk), cap = Math.min(HL.cap, Math.max(0.9, Number(cfg?.hlMax) || HL.cap)); const z2 = Number(cfg?.hlZ2) || 0; return ((r.z ?? 0) >= z - 1e-9 || hNear(cfg, r)) && !r.nl && !r.sg && (r.ask ?? 9) <= cap + 1e-9 && (!(z2 > 0) || (r.z2 != null && r.z2 >= z2 - 1e-9)) && hPath(cfg, r.r2); };
  async function hlLook(out, now) {
    for (const [k0, t] of hlSeen) if (t < now) hlSeen.delete(k0);
    let k = 0;
    for (const s of out) { if (!s.leader || s.lask == null || !(s.strike > 0) || !CBPID[s.coin]) continue;
      const left = (s.close - now) / 60000; if (left < HL.l0 || left > HL.l1 || hlSeen.has(s.tk) || hRows.some(r => r.tk === s.tk)) continue;
      const c0 = rec.get(s.tk), v0 = c0?.vol; if (!c0 || c0.side !== s.leader || v0?.z == null || !hCand(v0, c0) || !(c0.ask >= HL.lo - 1e-9 && c0.ask <= HL.hi + 1e-9)) continue;
      if (++k > HL.per) break;
      hlSeen.set(s.tk, s.close + 60000);
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || ask < c0.ask - 1e-9 || ask > HL.cap + 1e-9) continue;
      const n = Math.floor(HL.usd / ask), a = walk(asks, n); if (a == null || !(n > 0)) continue;
      const nl = v0.sw != null && v0.sw > 1 ? 1 : 0;
      let z2 = null; try { const v2 = await volAt(s.coin, s.strike, s.leader); if (v2?.z != null && v2.src !== 'stale') z2 = v2.z; } catch { }
      hRows.push({ tk: s.tk, c: s.coin, at: now, close: s.close, side: s.leader, strike: s.strike, ask0: c0.ask, ask, px: +a.toFixed(4), n, z: v0.z, mg: v0.margin ?? null, lk: v0.lk ?? null, sw: v0.sw ?? null, dp: v0.dp ?? null, r2: v0.r2 ?? null, tl: v0.tl ?? null, lone: v0.loneL || v0.lone ? 1 : 0, nl, sg: hSw(v0) ? 1 : 0, z2, left: +left.toFixed(1), lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) }); hSave(etDay(s.close)); viewDirty = true;
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Price held (log): ${(c0.ask * 100).toFixed(1)}c at the trade check, cushion ${v0.z}${z2 != null ? ', now ' + z2 : ''}${nl ? ', new lead' : ''}${hSw(v0) ? ', swung against' : ''}, ${left.toFixed(1)} min left`); }
  }
  // MC 2026-12-27 Mitchell, the morning after the log went in (5 logged, 5 won): "add price held to live sections settings as its
  // own section". Live buying, off until switched on, each account its own (hlBuy, hlZ, hlMax). The same way in as Early pick
  // and BTC catch-up (onRule for Main, books.onLate '+' for the others), so size, daily stops, cash floor, window cap, benched
  // coins, blackouts and the off half hours and holidays apply. Maximum price does not: these buys have their own (hlMax, in
  // orderLimit). Only an account with nothing in the market buys, so a trade-check buy is never doubled. A reading whose lead
  // was new at the check is never bought. Plain trade size. One try a market, before the log's look so both see the same book.
  const HLL = { id: 'hl', name: 'Price held' }, hlDone = new Map();
  const hlOf = cfg => ({ z: Math.max(HL.z, Number(cfg?.hlZ) || HL.zOk), cap: Math.min(HL.cap, Math.max(0.9, Number(cfg?.hlMax) || HL.cap)), z2: Math.max(0, Number(cfg?.hlZ2) || 0) });
  const hlOn = (cfg, cn, t) => cfg.hlBuy === 1 && (!cfg.coins?.length || cfg.coins.includes(cn)) && !offAt(cfg, t, etHour) && !holOff(cfg, t, etHour);
  async function hlLive(out, now) { return sideTurn('hl', out, now, t => hlLive1(out, t)); }
  async function hlLive1(out, now) {
    const c = ctl(); if (!c.enabled || c.autoPause || !hasKeys() || entryBusy) return;
    if ((cfgL.hlBuy !== 1 || c.paused) && !books.hlAny(cfgL)) return;
    const nearAny = (cfgL.hlBuy === 1 && hNearZ(cfgL) > 0) || books.hlNearAny(cfgL);   // MC 2026-12-27 near misses (note at hNear): looked at only when an account asks
    for (const [k0, t] of hlDone) if (t < now) hlDone.delete(k0);
    let k = 0;
    for (const s of out) { if (!s.leader || s.lask == null || !(s.strike > 0) || !CBPID[s.coin] || hlDone.has(s.tk)) continue;
      const left0 = (s.close - now) / 60000; if (left0 < HL.l0 || left0 > HL.l1) continue;
      const c0 = rec.get(s.tk), v0 = c0?.vol; if (!c0 || c0.side !== s.leader || v0?.z == null || !(nearAny ? hCand(v0, c0) : v0.z >= HL.z - 1e-9) || (v0.sw != null && v0.sw > 1) || hSw(v0) || !(c0.ask >= HL.lo - 1e-9 && c0.ask <= HL.hi + 1e-9)) continue;
      const cn = s.coin, series = liveSeries().find(x => coin(x) === cn) || null, p = L.get(s.tk);
      if (!(!!series && !c.paused && hlOn(cfgL, cn, now) && (!p || !!p.skipped)) && !books.scOpen(s.tk, cn, now, cfgL, hlOn)) continue;
      if (++k > HL.per) break;
      hlDone.set(s.tk, s.close + 60000);
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || ask < c0.ask - 1e-9) continue;
      const left = (s.close - Date.now()) / 60000; if (left < HL.l0 - 0.4) continue;
      // the cushion now, read once and only when an account asks for it (hlZ2); no reading means no buy for that account
      let z2 = null; const wantZ2 = cfg => hlOf(cfg).z2 > 0; if (wantZ2(cfgL) || books.hlZ2Any(cfgL)) { try { const v2 = await volAt(cn, s.strike, s.leader); if (v2?.z != null && v2.src !== 'stale') z2 = v2.z; } catch { } }
      const okZ = (cfg, cn2, t) => { const o = hlOf(cfg); return hlOn(cfg, cn2, t) && holSideOk(cfg, t, v0.z) && (v0.z >= o.z - 1e-9 || hNear(cfg, { c: cn, z: v0.z, lk: v0.lk ?? null, tl: v0.tl ?? null, r2: v0.r2 ?? null, lone: v0.loneL || v0.lone ? 1 : 0, ask0: c0.ask })) && ask <= o.cap + 1e-9 && (!(o.z2 > 0) || (z2 != null && z2 >= o.z2 - 1e-9)) && hPath(cfg, v0.r2); };   // each account's own bars
      const mainWants = !!series && !c.paused && okZ(cfgL, cn, now) && (!p || !!p.skipped), bkWants = books.scOpen(s.tk, cn, now, cfgL, okZ); if (!mainWants && !bkWants) continue;
      const avgN = walk(asks, BOOK_N), ser = series || scanSeries().find(x => coin(x) === cn) || ('KX' + cn + '15M');
      const r = { lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]), ticker: s.tk, late: 1, series: ser, at: Date.now(), close: s.close, left: +left.toFixed(2), side: s.leader, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: null, ya: b.yesAsks[0]?.[0] ?? null, na: b.noAsks[0]?.[0] ?? null, depth: asks.reduce((q0, x) => q0 + x[1], 0), vol: v0, src: 'cloud' };
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Price held${v0.z < HL.z - 1e-9 ? ' (near miss)' : ''}: ${(c0.ask * 100).toFixed(1)}c at the trade check, cushion ${v0.z}${z2 != null ? ', now ' + z2 : ''}, ${left.toFixed(1)} min left`);
      const sends = [], missed = [];
      if (mainWants) { const prev = L.get(s.tk); if (prev) L.delete(s.tk);
        try { await onRule(r, HLL, sends, missed); } catch (e) { fail('Price held order error: ' + e.message); }
        const x = L.get(s.tk); if (!x) { if (prev) L.set(s.tk, prev); } else { x.late = 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveL(x); } }
      await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('Price held order error: ' + e.message)))), books.onLate(r, now, HLL, cfgL, cfg => okZ(cfg, cn, now), cfg => coldSet(now, cfg), missed, '+').catch(e => say('books error: ' + e.message))]);
      try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
      { const vp = volPick(v0), fl = flOf(r, v0), mark = x => { if (!x || x.skipped || x.strat !== 'hl') return false; x.vol = vp; if (fl) x.fl = fl; if (x.strike == null && s.strike > 0) x.strike = s.strike; return true; };
        const x = L.get(s.tk); if (mark(x)) saveL(x); for (const y of books.rowsOf(s.tk)) if (mark(y)) books.saveAny(y); } }
  }
  function hlView() { const hOk = r => hFits(cfgP, r), d0 = etDay(Date.now()), done0 = hRows.filter(r => r.res === 'yes' || r.res === 'no'), done = done0.filter(hOk), S = h => ({ n: h.length, won: h.filter(r => r.won).length, net: +h.reduce((x, r) => x + bcPnl(r), 0).toFixed(2) });
    return { today: { ...S(done.filter(r => etDay(r.close) === d0)), open: hRows.filter(r => !r.res && hOk(r)).length }, all: S(done), log: S(done0.filter(r => r.z >= HL.z - 1e-9)), near: S(done0.filter(r => r.z < HL.z - 1e-9 && !r.nl && !r.sg)), pap: { today: papP(done.filter(r => etDay(r.close) === d0)), all: papP(done) }, since: hRows[0]?.at || null, rule: { path: cfgP?.hlPath === 1 ? 1 : 0, z: Math.max(HL.z, Number(cfgP?.hlZ) || HL.zOk), logZ: HL.z, lo: HL.lo, hi: HL.hi, cap: Math.min(HL.cap, Math.max(0.9, Number(cfgP?.hlMax) || HL.cap)), z2: Math.max(0, Number(cfgP?.hlZ2) || 0), near: hNearZ(cfgP), dp: HL.dp, usd: HL.usd },
      rows: hRows.filter(hOk).slice(-60).reverse().map(r => ({ tk: r.tk, c: r.c, strike: r.strike ?? null, final: rec.get(r.tk)?.final ?? null, mg: r.mg ?? null, lk: r.lk ?? null, at: r.at, close: r.close, side: r.side, ask0: r.ask0, px: r.px, n: r.n, z: r.z, left: r.left, res: r.res || null, won: r.won ?? null, pnl: r.res === 'yes' || r.res === 'no' ? bcPnl(r) : null })) }; }
  // MC 2026-12-27 Late lock: a log, a paper bank switch, live buying and a card, each account its own bars. Mitchell, after Price held:
  // "spend time on finding another side rule that wins >= 98", "all of the entirely possible combinations and time and everything
  // we can throw at this", "anything 100% that we don't do now with full signal and claude's pick late?", then "build it".
  // The search: four months of minute prices (Aug 21 to Dec 19, 99,544 markets), every pair of 42 readings at every minute from
  // 13 to 3 left in 35 price bands, about 250,000 rules, each made to win 98% and make money in BOTH halves, only on markets
  // the trade check, later buys, Early pick and Price held would not already hold. 12,148 passed and all were one idea: late in
  // the window, a cushion big for the time left, paying 95c to 99c. Nothing passed before the check, nothing capped at 95c,
  // nothing without a cushion (coins the same way, momentum, last window's result, BTC's side, the gap: all tried alone).
  // The cushion here is counted against the minutes left, not ten: zt = cushion * sqrt(10 / minutes left).
  // What marked the ones that never lost was the rest of the market: the other coins' average cushion, counted toward this
  // coin's side. At zt 3.0 with the others averaging 1.5, 95c to 99c, 7 to 4 minutes left: 850 buys, none lost, +$708 at $60
  // (262 of them in the second half); the same held from 6 and from 5 minutes. Looser: zt 2.25 with the others at 1.5, 8 to 4
  // minutes, 3,095 buys, 15 lost (99.5%), +$2,198. Without the others reading: zt 2.5, 95c to 98c, 1,398 buys, 6 lost.
  // Be straight about the zero: it was picked out of 250,000 rules, a win at 98c pays about $1 and a loss costs about $59,
  // and the minute prices are whole cents. So it logs every look (llRows, table kll, real order book at $50, from zt 2.25 and
  // the others at 1.0 so the bars can be re-read), and paper and live are switches that are off until turned on.
  // One pass does the log and the buy so they see the same book. It costs up to nine Coinbase readings a minute while a coin
  // qualifies, in minutes 8 to 4 of a window, which is clear of the trade check.
  const LL = { zt: 2.25, oth: 1, lo: 0.93, hi: 0.99, l0: 3.55, l1: 8.45, usd: 50, per: 4 }, LLL = { id: 'll', name: 'Late lock' }, llTry = new Map();
  const llOf = cfg => { const lo = Math.min(0.98, Math.max(LL.lo, Number(cfg?.llMin) || 0.95)), from = Math.min(8, Math.max(4, Number(cfg?.llFrom) || 7)); return { z: Math.max(LL.zt, Number(cfg?.llZ) || 3), oth: Math.max(LL.oth, Number(cfg?.llOth) || 1.5), lo, hi: Math.max(lo, Math.min(LL.hi, Number(cfg?.llMax) || 0.99)), from, to: Math.min(from, Math.max(4, Number(cfg?.llTo) || 4)) }; };
  const llFits = (cfg, r) => { const o = llOf(cfg); return (r.zt ?? 0) >= o.z - 1e-9 && (r.oth ?? -9) >= o.oth - 1e-9 && r.ask >= o.lo - 1e-9 && r.ask <= o.hi + 1e-9 && r.left <= o.from + 0.45 && r.left >= o.to - 0.45; };
  // the first look of each market that meets these bars: what an account with them would have bought
  const llFirst = (cfg, rows) => { const seen = new Set(), out = []; for (const r of rows) { if (seen.has(r.tk) || !llFits(cfg, r)) continue; seen.add(r.tk); out.push(r); } return out; };
  const llOn = (cfg, cn, t) => cfg.llBuy === 1 && (!cfg.coins?.length || cfg.coins.includes(cn)) && !offAt(cfg, t, etHour) && !holOff(cfg, t, etHour);
  async function llLook(out, now) {
    for (const [k0, t] of llTry) if (t[0] < now) llTry.delete(k0);
    const C = out.filter(s => s.leader && s.lask != null && s.strike > 0 && CBPID[s.coin] && s.lask >= LL.lo - 0.011 && s.lask <= LL.hi + 1e-9 && (s.close - now) / 60000 >= LL.l0 && (s.close - now) / 60000 <= LL.l1); if (!C.length) return;
    // MC 2026-12-27 its first live window (5:25 PM) drew "429, too many requests" from Coinbase on four of the nine readings: they went
    // out back to back. A quarter second between them now; a reading that comes back stale still counts as no reading.
    const vm = new Map(), vOf = async s => { if (!vm.has(s.coin)) { let v = null; if (vm.size) await new Promise(r => setTimeout(r, 250)); try { v = await volAt(s.coin, s.strike, s.leader); } catch { } vm.set(s.coin, v && v.z != null && v.src !== 'stale' ? v : null); } return vm.get(s.coin); };
    const c = ctl(), llWant = c.enabled && ((cfgL.llBuy === 1 && !c.paused) || books.llAny(cfgL)), liveOk = c.enabled && !c.autoPause && hasKeys() && !entryBusy && ((cfgL.llBuy === 1 && !c.paused) || books.llAny(cfgL));
    let k = 0, noTurn = false;
    for (const s of C.sort((a, b) => b.lask - a.lask)) {
      const v = await vOf(s); if (!v) continue; const left0 = (s.close - now) / 60000, zt0 = v.z * Math.sqrt(10 / left0); if (zt0 < LL.zt - 1e-9) continue;
      const O = []; for (const o of out) { if (o.coin === s.coin || !o.leader || !(o.strike > 0) || !CBPID[o.coin]) continue; const vo = await vOf(o); if (vo) O.push(o.leader === s.leader ? vo.z : -vo.z); }
      if (O.length < 5) continue; const oth = +(O.reduce((x, y) => x + y, 0) / O.length).toFixed(2); if (oth < LL.oth - 1e-9) continue;
      if (++k > LL.per) break;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || ask < LL.lo - 1e-9 || ask > LL.hi + 1e-9) continue;
      const left = (s.close - Date.now()) / 60000, zt = +(v.z * Math.sqrt(10 / Math.max(left, 0.5))).toFixed(2), n = Math.floor(LL.usd / ask), a = walk(asks, n); if (a == null || !(n > 0) || left < LL.l0 - 0.3) continue;
      const row = { tk: s.tk, c: s.coin, at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: +a.toFixed(4), n, z: v.z, zt, oth, mg: v.margin ?? null, left: +left.toFixed(1) };
      llRows.push(row); llSave(etDay(s.close)); viewDirty = true;
      if (!llRows.some(r => r !== row && r.tk === s.tk)) say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Late lock (log): cushion ${v.z} (${zt} for the time left), other coins ${oth}, ${left.toFixed(1)} min left`);
      if (!liveOk) { if (llWant && llFits(cfgL, row)) await sideNote('ll', [s], c.autoPause ? 'automatic buying was paused' : entryBusy ? 'the trade check was still running' : 'live was not ready to send an order', now); continue; }
      const cn = s.coin, series = liveSeries().find(x => coin(x) === cn) || null, p = L.get(s.tk), tr = llTry.get(s.tk) || [s.close + 60000, 0]; if (tr[1] >= 2) continue;
      let cur = row, B = b, AS = asks, V = v;   // what the buy goes by: the log's look, or a new read after a wait for the turn
      const okZ = (cfg, cn2, t) => llOn(cfg, cn2, t) && llFits(cfg, cur);   // each account's own bars
      const wants = () => [!!series && !c.paused && okZ(cfgL, cn, now) && (!p || !!p.skipped), books.scOpen(s.tk, cn, now, cfgL, okZ)];
      let [mainWants, bkWants] = wants(); if (!mainWants && !bkWants) { if (!p || p.skipped) await sideNote('ll', [s], c.paused ? 'Main was paused by hand' : !series ? `${cn} is not one of live's coins` : cfgL.llBuy !== 1 ? 'Late lock is off for live' : !llOn(cfgL, cn, now) ? 'this time is switched off in live\'s schedule' : 'it did not meet live\'s own Late lock settings', now); continue; }
      const w = noTurn ? -1 : await turn('ll'); if (w < 0) { noTurn = true;   /* one wait a minute: the next coin of this look does not wait another 5 seconds */ await sideNote('ll', [s], `${SIDENM[mpWho] || 'another rule'}'s buy look was still running after ${TURN_MS / 1000} seconds, so Late lock did not get its look that minute`, now); continue; }
      try {
        if (w > 150) {   // waited: the cushion and the price are read again, and every account is held to its bars on those
          if (entryBusy) { await sideNote('ll', [s], 'the trade check started while it waited for its turn', now); continue; }
          let v2 = null; try { v2 = await volAt(s.coin, s.strike, s.leader); } catch { } const b2 = book(await get(`/markets/${s.tk}/orderbook`)), as2 = s.leader === 'yes' ? b2.yesAsks : b2.noAsks, ask2 = as2[0]?.[0], left2 = (s.close - Date.now()) / 60000;
          if (!v2 || v2.z == null || v2.src === 'stale' || ask2 == null) { await sideNote('ll', [s], `after ${(w / 1000).toFixed(1)} seconds waiting for its turn there was no fresh reading, so it did not buy`, now); continue; }
          cur = { ...row, ask: ask2, z: v2.z, zt: +(v2.z * Math.sqrt(10 / Math.max(left2, 0.5))).toFixed(2), left: +left2.toFixed(1) }; B = b2; AS = as2; V = v2; [mainWants, bkWants] = wants();
          if (!(ask2 >= LL.lo - 1e-9 && ask2 <= LL.hi + 1e-9) || left2 < LL.l0 - 0.3 || (!mainWants && !bkWants)) { say(`${s.tk} Late lock: after a ${(w / 1000).toFixed(1)} s wait the price is ${(ask2 * 100).toFixed(1)}c and the cushion ${cur.zt} for the time left, no longer a buy`); await sideNote('ll', [s], `after ${(w / 1000).toFixed(1)} seconds waiting for its turn the price was ${(ask2 * 100).toFixed(1)}c and the cushion ${cur.zt}, which no longer met the settings`, now); continue; } }
        tr[1]++; llTry.set(s.tk, tr);
        const avgN = walk(AS, BOOK_N), ser = series || scanSeries().find(x => coin(x) === cn) || ('KX' + cn + '15M');
        const r = { lad: AS.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]), ticker: s.tk, late: 1, series: ser, at: Date.now(), close: s.close, left: +((s.close - Date.now()) / 60000).toFixed(2), side: s.leader, ask: cur.ask, depthAtAsk: AS[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: null, ya: B.yesAsks[0]?.[0] ?? null, na: B.noAsks[0]?.[0] ?? null, depth: AS.reduce((q0, x) => q0 + x[1], 0), vol: V, src: 'cloud' };
        say(`${s.tk} ${s.leader.toUpperCase()} at ${(cur.ask * 100).toFixed(1)}c <- Late lock: cushion ${V.z} (${cur.zt} for the time left), other coins ${oth}, ${cur.left.toFixed(1)} min left`);
        const sends = [], missed = [];
        if (mainWants) { const prev = L.get(s.tk); if (prev) L.delete(s.tk);
          try { await onRule(r, LLL, sends, missed); } catch (e) { fail('Late lock order error: ' + e.message); }
          const x = L.get(s.tk); if (!x) { if (prev) L.set(s.tk, prev); } else { x.late = 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveL(x); } }
        await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('Late lock order error: ' + e.message)))), books.onLate(r, now, LLL, cfgL, cfg => okZ(cfg, cn, now), cfg => coldSet(now, cfg), missed, '+').catch(e => say('books error: ' + e.message))]);
        try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
        { const vp = volPick(V), fl = flOf(r, V), mark = x => { if (!x || x.skipped || x.strat !== 'll') return false; x.vol = vp; if (fl) x.fl = fl; if (x.strike == null && s.strike > 0) x.strike = s.strike; return true; };
          const x = L.get(s.tk); if (mark(x)) saveL(x); for (const y of books.rowsOf(s.tk)) if (mark(y)) books.saveAny(y); }
      } finally { mpBusy = false; }
    }
  }
  function llView() { const d0 = etDay(Date.now()), all0 = llFirst(cfgP, llRows), done = all0.filter(r => r.res === 'yes' || r.res === 'no'), o = llOf(cfgP), S = h => ({ n: h.length, won: h.filter(r => r.won).length, net: +h.reduce((x, r) => x + bcPnl(r), 0).toFixed(2) });
    const one = new Set(), log0 = llRows.filter(r => (r.res === 'yes' || r.res === 'no') && !one.has(r.tk) && one.add(r.tk));
    return { today: { ...S(done.filter(r => etDay(r.close) === d0)), open: all0.filter(r => !r.res).length }, all: S(done), log: S(log0), pap: { today: papP(done.filter(r => etDay(r.close) === d0)), all: papP(done) }, since: llRows[0]?.at || null, rule: { ...o, logZ: LL.zt, logOth: LL.oth, usd: LL.usd },
      rows: all0.slice(-60).reverse().map(r => ({ tk: r.tk, c: r.c, strike: r.strike ?? null, final: rec.get(r.tk)?.final ?? null, mg: r.mg ?? null, at: r.at, close: r.close, side: r.side, px: r.px, n: r.n, z: r.z, zt: r.zt, oth: r.oth, left: r.left, res: r.res || null, won: r.won ?? null, pnl: r.res === 'yes' || r.res === 'no' ? bcPnl(r) : null })) }; }
  async function xSettle(now) {
    let k = 0; const days = new Set(), got = {};
    for (const r of xRows) { if (r.res || now < r.close + 30000) continue;
      let res = rec.get(r.tk)?.result || got[r.tk]; if (!res) { if (++k > (PAID ? 9 : 3)) break; try { res = got[r.tk] = (await get(`/markets/${r.tk}`))?.market?.result; } catch { continue; } }
      if (res !== 'yes' && res !== 'no') { if (res === 'void' || now > r.close + 6 * 3600000) { r.res = 'void'; days.add(etDay(r.close)); } continue; }
      r.res = res; r.won = res === r.side ? 1 : 0; days.add(etDay(r.close)); }
    for (const d of days) xSave(d); if (days.size) viewDirty = true;
  }
  // MC 2026-11-25 Mitchell asked what buying the one coin that has not followed the other eight looks like, then for a winning
  // version of it. The cheap straggler (40c to 65c) was a coin flip at its price: 205 buys in the six days that have quotes
  // that low, 57.1% won at 55.5c, nothing after fees, and no extra test fixed it. A laggard at 80c to 85c won about 87% on 96
  // days of Edge data, but it won the same with no other coin agreeing, so the pack was not the reason. The one place the
  // pack showed was BTC: five or more other coins at 85c+ on a side and BTC on the same side at 80c to under 85c, cushion 0.6
  // or more, 3 to 8 minutes left: 532 buys, 90.6% won, +$4.37 on $50, positive in all four months (3 to 4 others strong 86.4%,
  // 0 to 2 85.9%). The old days carry a made-up 1c spread and BTC was the best of nine coins looked at, so it is not traded:
  // this logs what it would have bought at the real order book for $50, one a market, the first minute it passes, in its own
  // table (kbc). It is not in the paper bank, the labs or live, and nothing reads it but the Paper header.
  // MC 2026-12-16 Mitchell asked to lift its win rate. Of the 38 picks logged at the real order book (Nov 24 to Dec 15) the ones
  // bought with 7.5 minutes or more left won 15 of 17 (88.2%, +$3.11 each); the later ones 14 of 21 (-$9.97 each), and 7 of the 9
  // losses were bought with 7.3 minutes or less left: when BTC still lags the others that late it often never catches up. The
  // backtest seed agrees (95.9% early against 91.7% overall). A higher cushion, more coins agreeing, side and hour did not hold up
  // in both. So it now looks only with 7.5 to 8.5 minutes left (the first look or two after the trade check); bOk keeps every
  // count, the paper join and the Labs line on the same rule, and the older picks are shown apart (old).
  // MC 2026-12-17 Mitchell: "let me change the rules cushion via setting in live and paper". bcZ, 0.6 to 2. The log still takes
  // every pick from 0.6 (BC.z, its floor), so moving the setting re-reads the whole record: paper's bcZ decides which logged picks
  // the card, the paper bank and the Labs line count (bOk), and each live account's own bcZ decides what it buys (bcLive). In four
  // months of minute prices at 8 minutes left: 0.6, 286 picks, 86.7% won, +$503 at $50; 0.8, 147, 91.2%, +$615; 1, 62, 93.5%,
  // +$339; 1.2, 22, 95.5%, +$147. Tried with it: the likely line (1+ moves at a 0.8 cushion, 93.0% and +$604) and more coins
  // agreeing, each a point or two and less money, so neither is a setting.
  // MC 2026-12-17 Mitchell: setting .8 or .6 came back as 1. Same fault on pbMax (any ceiling saved as 0.99). bcZ was missing from the settings save's list of keys kept to two
  // decimals, so it was rounded to a whole number like a count. Added there.
  const BC = { lo: 0.8, hi: 0.85, z: 0.6, others: 5, usd: 50, left: 7.5, wCap: 0.97, w0: 100000, w1: 185000 }, bcZOf = cfg => Math.max(BC.z, Number(cfg?.bcZ) || BC.z), bOk = r => (r.left ?? 9) >= BC.left - 1e-9 && (r.z ?? 9) >= bcZOf(cfgP) - 1e-9;
  // MC 2026-12-28 Mitchell: "i still would like to get the btc catch up to 100% win rate without cutting many trades", then of the
  // wait-and-confirm version, "add it as a setting in btc catch up and if i turn it on it changes paper balance". bcWait, off by
  // default, paper's and each live account's own: the rule fires as before at about 8 minutes left but nothing is bought; about
  // two minutes later it looks again and buys only if our side costs the same or more than it did, up to BC.wCap. Four months
  // of minute prices at $60 (Aug 21 to Dec 19): at once 278 buys, 87.1%, +$757; waiting 177, 94.4%, +$406; waiting with the
  // cushion bar (bcZ) at 0.76, 111 buys, 3 lost, 97.3%, +$496. It pays about 90c instead of 82c, so it needs about 91%.
  // The version first shown him also wanted the cushion there a minute earlier (100 buys, 2 lost, +$480); left out, as the plain
  // cushion bar does as well and needs no reading the log does not have. Tried and dropped: taking profit at 86c to 98c (up to
  // 91.4% ahead, less money), stops at 40c to 70c (worse), a three-filter mix that went 59-0 at 8 minutes and lost 14 of 83 at 9.
  // The log takes the second look (w) on every pick whether anyone has it on or not. Picks from before today get theirs from
  // the minute prices kept with the trade check (bcFill, quoted price, q 1); the Labs seed has none, so it sits out while on.
  // MC 2026-12-29 Steven's tracker bought the 2:00 PM BTC market and Mitchell's did not ("steve took a btc catch up but my ac couint
  // didnt???"): the rule had one look a window, on the minute, and his fell at 8.3 minutes left with BTC at 78c and next at 7.3,
  // past the cutoff, while Steven's minute fell in between. Then: "Id like to get this close to 100% win rate without sacrificing a
  // lot of trades", and "when you add settings for it default them to your findings. im going to keep it live on paper, and hold
  // off on live yet". Three settings, paper's and each live account's own:
  //   bcFast  look every 10 seconds from 8.5 to 7.5 minutes left (fastLook) and take the first that passes. On for paper; live
  //           stays on the one look a minute until its own switch is turned on (load sets 0 where none was saved).
  //   bcZ2    with the wait on, BTC's own cushion at the second look must be this or more. 0.7; 0 turns it off.
  //   bcLow   with the wait on, the weakest of the other coins must cost this or more on BTC's side at the second look. 80c; 0 off.
  // Four months of minute prices at $60 (Aug 21 to Dec 19), the 10-second prices drawn straight between the minute readings: one
  // look and the wait, 177 to 187 buys, 92.3 to 94.4% by which second it falls on; every 10 seconds and the wait, 479 buys, 92.7%,
  // +$618; with both checks, 224 buys, 96.9% (96.9% in the first 60% of the days and in the last 40%), 7 lost, +$676. The weakest
  // coin moves it a step at a time (60c 94.4%, 70c 95.2%, 75c 96.2%, 80c 96.9%). Not used: the five strongest others averaging
  // 91.5c at the first look scored 97.9% but only at that number (95.1% at 90c, 95.6% at 93c). What still loses reads like a
  // winner at the buy (cushion 0.9 to 1.5, all eight leaning, weakest at 85c+), so nothing here reaches 100%. The earlier note's
  // 97.3% at a cushion bar of 0.76 was the look at exactly 8.0 minutes; at 8.3 it is 92.9%.
  // A row found by a 10-second look carries f, and t when the minute's own look passed too, so the log holds both rules: an
  // account without bcFast reads t (bcBase). Each look has its own second look (w, and t.w), which now keeps BTC's cushion (z)
  // and the weakest other coin (low). Picks from before today have neither, so they sit out while a check is on.
  const bcZ2Of = cfg => Math.max(0, Number(cfg?.bcZ2 ?? 0.7) || 0), bcLowOf = cfg => Math.max(0, Number(cfg?.bcLow ?? 0.8) || 0);
  const bcHeld = r => !!(r.w && r.w.ask != null && r.w.ask >= r.ask - 1e-9 && r.w.ask <= BC.wCap + 1e-9);
  const bcWok = (r, cfg) => { if (!bcHeld(r)) return false; const z2 = bcZ2Of(cfg), lo = bcLowOf(cfg); return (!(z2 > 0) || (r.w.z != null && r.w.z >= z2 - 1e-9)) && (!(lo > 0) || (r.w.low != null && r.w.low >= lo - 1e-9)); };
  const bcBase = (r, cfg) => !r.f || +cfg?.bcFast === 1 ? r : r.t ? { ...r, ...r.t, w: r.t.w, f: 0, t: undefined } : null;
  const bcWait1 = (r, cfg) => +cfg?.bcWait !== 1 ? r : bcWok(r, cfg) ? { ...r, at: r.w.at, ask: r.w.ask, px: r.w.px, n: r.w.n, left: r.w.left, lad: r.w.lad, ask0: r.ask } : null;
  const bcEff = (r0, cfg) => { const r = bcBase(r0, cfg); return r ? bcWait1(r, cfg) : null; };
  const bcPicks = cfg => bRows.map(r => bcBase(r, cfg)).filter(r => r && bOk(r)).map(r => bcWait1(r, cfg)).filter(Boolean);
  const bcWeak = (out, s, side) => { const o = out.filter(x => x !== s && x.close === s.close && x.leader && x.lask != null).map(x => x.leader === side ? x.lask : +(1 - x.lask).toFixed(4)); return o.length >= 6 ? Math.min(...o) : null; };
  function bcFill() { const days = new Set(), now = Date.now();
    for (const r of bRows) { if (r.w !== undefined || !(r.close < now)) continue; const pt = rec.get(r.tk)?.path; if (!pt?.length) continue;
      const t = r.at / 1000 + 120; let q = null; for (const x of pt) if (Math.abs(x[0] - t) <= 45 && (!q || Math.abs(x[0] - t) < Math.abs(q[0] - t))) q = x; if (!q) continue;
      const ask = r.side === 'yes' ? q[2] : q[1] == null ? null : +(1 - q[1]).toFixed(4); if (ask == null || !(ask > 0 && ask < 1)) { r.w = { at: q[0] * 1000, ask: null, q: 1 }; days.add(etDay(r.close)); continue; }
      r.w = { at: q[0] * 1000, left: +((r.close / 1000 - q[0]) / 60).toFixed(1), ask, px: ask, n: Math.floor(BC.usd / ask), q: 1 }; days.add(etDay(r.close)); }
    for (const d of days) bSave(d); }
  async function bcLook2(out, now) {
    for (const r of bRows.slice(-3)) { if (r.res) continue; let got = null;
      for (const T of [r, r.t]) { if (!T || T.w !== undefined || now - T.at < BC.w0 || now - T.at > BC.w1) continue;
        const s = out.find(x => x.tk === r.tk); if (!s || !s.leader) continue;
        const left = +((r.close - now) / 60000).toFixed(1); if (s.leader !== r.side) { T.w = { at: now, left, ask: null }; bSave(etDay(r.close)); viewDirty = true; continue; }
        if (!got) { const b = book(await get(`/markets/${r.tk}/orderbook`)), asks = r.side === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null) continue;
          const n = Math.floor(BC.usd / ask), a = n > 0 ? walk(asks, n) : null; if (a == null) continue;
          const v = await volAt('BTC', r.strike, r.side).catch(() => null);
          got = { at: now, left, ask, px: +a.toFixed(4), n, z: v && v.src !== 'stale' && v.z != null ? v.z : null, low: bcWeak(out, s, r.side), lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) }; }
        T.w = got; bSave(etDay(r.close)); viewDirty = true;
        say(`${r.tk} BTC catch-up second look (log${T === r ? '' : ', minute look'}): ${(T.ask * 100).toFixed(1)}c then, ${(got.ask * 100).toFixed(1)}c now, ${bcHeld(T) ? 'held' : 'not held'}, cushion ${got.z ?? '?'}, weakest other coin ${got.low == null ? '?' : (got.low * 100).toFixed(0) + 'c'}, ${left} min left`); } }
  }
  async function bcLook(out, now, fast) {
    const s = out.find(x => x.coin === 'BTC' && x.leader && x.lask != null && x.strike > 0); if (!s) return;
    const left = (s.close - now) / 60000; if (left < BC.left || left > 8.5) return;
    const r0 = bRows.find(r => r.tk === s.tk); if (r0 && (fast || !r0.f || r0.t !== undefined || r0.side !== s.leader)) return;   // the minute's look still adds t to a row a 10-second look found
    if (!(s.lask >= BC.lo && s.lask < BC.hi - 1e-9)) return;
    const oth = out.filter(o => o !== s && o.close === s.close && o.leader === s.leader && o.lask >= 0.85).length; if (oth < BC.others) return;
    const v = await volAt('BTC', s.strike, s.leader).catch(() => null); if (!v || v.src === 'stale' || v.z == null || v.z < BC.z - 1e-9) return;
    const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= BC.lo && ask < BC.hi - 1e-9)) return;
    const n = Math.floor(BC.usd / ask), a = walk(asks, n); if (a == null || !(n > 0)) return;
    const look = { at: now, ask, px: +a.toFixed(4), n, z: v.z, oth, left: +left.toFixed(1), lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) };
    if (r0) r0.t = look; else bRows.push({ tk: s.tk, close: s.close, side: s.leader, strike: s.strike, mg: v.margin ?? null, ...look, ...(fast ? { f: 1 } : {}) }); bSave(etDay(s.close)); viewDirty = true;
    say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- BTC catch-up (paper log only${fast ? ', 10-second look' : r0 ? ', the minute look too' : ''}): ${oth} other coins at 85c+, ${v.z} moves clear, ${left.toFixed(1)} min left`);
  }
  // MC 2026-12-16 Strong cushion, later buy. Mitchell asked for more stand-beside rules near 98%, like the BTC catch-up and Full
  // Signal picks. On the tracker's own record of every trade-check market, Nov 16 to Dec 16 (19,990 markets, $60 a buy at the
  // minute's ask plus 1c, fees in): a coin whose cushion at the trade check was 2.0 or more, bought the first time its price sat
  // at 90c to 96c with 2.5 to 7.5 minutes left, won 126 of 126 (+$3.24 each); the 68 the trade check had not already bought
  // won 68 of 68. Both halves of the month and every minute from 7 down to 3 held. At a cushion of 1.8 it was 225 of 230 and
  // +$1.85, so 2.0 is the line. Tried the same day and dropped: the catch-up for every coin (77 to 82% won), all nine coins
  // agreeing at the check (95%), three rising minutes in a row (95%, a loss after fees). 126 without a loss is not 100%: the
  // true rate is more likely 97 to 99, and one loss costs about 18 wins.
  // Three parts, each on its own switch and all off until turned on: the log (always runs: what $50 would have bought at the
  // real order book, table ksc, the card on the Paper header), the paper bank (scPaper, as bcPaper) and live (scBuy, each
  // account's own, off by default, in Live settings). The cushion is the trade check's own reading for the market (rec), the
  // one the test used; the side must still be the leader. One a market; a market an account already holds is left alone.
  const SC = { z: 2, lo: 0.9, hi: 0.96, l0: 2.5, l1: 7.5, usd: 50 }, SCL = { id: 'sc', name: 'Strong cushion' }, scDone = new Map();
  const scHit = (s, now) => { const left = (s.close - now) / 60000; if (!s.leader || s.lask == null || !(s.strike > 0) || left < SC.l0 || left > SC.l1) return null; if (!(s.lask >= SC.lo - 1e-9 && s.lask <= SC.hi + 1e-9)) return null;
    const rc = rec.get(s.tk); if (!rc || rc.late || rc.side !== s.leader || !(rc.vol?.z >= SC.z - 1e-9) || rc.vol.src === 'stale') return null; return { left, rc }; };
  async function scLook(out, now) {
    let reads = 0;
    for (const s of out) { const h = scHit(s, now); if (!h || sRows.some(r => r.tk === s.tk)) continue; if (++reads > 3) break;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= SC.lo - 1e-9 && ask <= SC.hi + 1e-9)) continue;
      const n = Math.floor(SC.usd / ask), a = walk(asks, n); if (a == null || !(n > 0)) continue;
      sRows.push({ tk: s.tk, c: s.coin, at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: +a.toFixed(4), n, z: h.rc.vol.z, lk: h.rc.vol.lk ?? null, mg: h.rc.vol.margin ?? null, left: +h.left.toFixed(1), lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) }); sSave(etDay(s.close)); viewDirty = true;
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Strong cushion (paper log): cushion ${h.rc.vol.z} at the trade check, ${h.left.toFixed(1)} min left`);
    }
  }
  // MC 2026-12-17 Reading charts, Labs only (note at chartRead). Of every rule tried on Aug 21 to Dec 17, kept the three that won
  // above their price and made money in both halves, $60 a trade after fees: a, 75c to 88c, cushion 1+, 3+ wobbles past the
  // line and MACD just crossed its way, 8 to 3 minutes left (160 buys, 93.8% won at 84c, +$5.91 a trade); b, 60c to 75c,
  // cushion 1+, 2+ past a line heading its way, MACD on its side and rising, likely line on its side, 13 to 8 left (226, 80.5%
  // at 71c, +$6.35); c, 88c to 97c, cushion 2+, 2+ past a line that was heading against it, 13 to 3 left (804, 97.3% at 94c,
  // +$1.44). Chart signals alone (break, MACD, line heading its way) won half a point over Kalshi's price and lost on fees.
  // Looked at once a minute on the scanner's rows; the candles are the ones the readings already pulled when they are under
  // 65 seconds old, else at most two Coinbase asks a minute and none in the trade check's minute. One buy a market per rule, the
  // first minute it passes, priced at the real order book for $60. Logged only (krc, rRows); nothing buys on it.
  const RCR = { a: o => o.ask >= 0.75 && o.ask < 0.88 && o.z >= 1 && o.brk >= 3 && o.mCross && o.left <= 8, b: o => o.ask >= 0.6 && o.ask < 0.75 && o.z >= 1 && o.brk >= 2 && o.slope > 0 && o.mW && o.mRise && o.lk > 0 && o.left >= 8, c: o => o.ask >= 0.88 && o.ask < 0.97 && o.z >= 2 && o.brk >= 2 && o.slope < 0 };
  async function rcLook(out, now) {
    let asks0 = 0, reads = 0; const nowS = Math.floor(now / 1000);
    for (const s of out) { if (!s.leader || s.lask == null || !(s.strike > 0) || !CBPID[s.coin]) continue; const left = (s.close - now) / 60000, el = now - s.open; if (left < 3 || left > 13 || !(s.lask >= 0.6 && s.lask < 0.97)) continue;
      const todo = Object.keys(RCR).filter(k => !rRows.some(r => r.tk === s.tk && r.k === k)); if (!todo.length) continue;
      let cd = CCACHE[s.coin]; if (!cd || now - cd.at > 65000) { if (el > 285000 && el < 345000) continue; if (++asks0 > 2) continue; try { const a = await advCandles(CBPID[s.coin], nowS - 299 * 60, nowS); if (!a || a.length < 61) continue; a.sort((x, y) => x[0] - y[0]); cd = CCACHE[s.coin] = { at: now, all: a }; } catch { continue; } }
      const g = chartRead(cd.all, s.leader, nowS); if (!g) continue;
      const rows = cd.all.slice(-61), v = volCalc(cd.all, rows, rows[rows.length - 1][4], s.strike, s.leader, Math.max(0, nowS - rows[rows.length - 1][0]), 'candle'); if (v?.z == null) continue;
      const o = { ask: s.lask, z: v.z, lk: v.lk ?? -1, left, ...g }, hit = todo.filter(k => RCR[k](o)); if (!hit.length) continue; if (++reads > 3) break;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null) continue;
      for (const k of hit) { if (!RCR[k]({ ...o, ask })) continue; const n = Math.floor(60 / ask), a = walk(asks, n); if (a == null || !(n > 0)) continue;
        rRows.push({ k, tk: s.tk, c: s.coin, at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: +a.toFixed(4), n, z: v.z, lk: v.lk ?? null, brk: g.brk, slope: g.slope, left: +left.toFixed(1), lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) });
        say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Reading charts ${k} (Labs): cushion ${v.z}, ${g.brk} past the trend line, ${left.toFixed(1)} min left`); }
      rSave(etDay(s.close)); viewDirty = true; }
    const old = now - 120 * 86400000; if (rRows.length && rRows[0].close < old) rRows = rRows.filter(r => r.close >= old);
  }
  // MC 2026-12-17 Mitchell: "add btc catch up to live settings to turn on when ready (and when on it will have the block on home
  // screen)". Not turned on: the switch is bcBuy, each account's own, off by default, in Live settings under Later buys. Same
  // test as the log (bcLook: BTC 80c to under 85c on the side 5 or more other coins hold at 85c+, cushion 0.6+, 7.5 to 8.5
  // minutes left), the same way in as Strong cushion's live buys (onRule for Main, books.onLate '+' for the others), so size,
  // daily stops, cash floor, window cap, schedule and the maximum price apply. The minimum price does not: onRule never had it,
  // and every pick here sits under it by design. One try a market.
  const BCL = { id: 'bc', name: 'BTC catch-up' }, bcDone = new Map();
  const bcOk = (cfg, cn, t) => cfg.bcBuy === 1 && (!cfg.coins?.length || cfg.coins.includes(cn)) && !offAt(cfg, t, etHour);
  async function bcLive(out, now, fast) { if (!fast) return sideTurn('bc', out, now, t => bcLive1(out, t, fast)); if (mpBusy) return; mpBusy = true; mpWho = 'bc'; try { await bcLive1(out, now, fast); } finally { mpBusy = false; } }   // its 10-second looks do not wait, the next is 10 seconds off
  const bcNow = (cfg, cn, t) => bcOk(cfg, cn, t) && cfg.bcWait !== 1, bcThen = (cfg, cn, t) => bcOk(cfg, cn, t) && cfg.bcWait === 1;   // MC 2026-12-28 buys at once, or waits two minutes (note at bcWok)
  async function bcLive1(out, now, fast) {
    const c = ctl(); if (!c.enabled || c.autoPause || !hasKeys() || entryBusy) return;
    if ((cfgL.bcBuy !== 1 || c.paused) && !books.bcAny(cfgL)) return;
    for (const [k, t] of bcDone) if (t < now) bcDone.delete(k);
    const s = out.find(x => x.coin === 'BTC' && x.leader && x.lask != null && x.strike > 0); if (!s) return; if (!fast) await bcLiveW(s, out, now);
    const kd = s.tk + (fast ? ':f' : ''); if (bcDone.has(kd)) return;
    const left = (s.close - now) / 60000; if (left < BC.left || left > 8.5 || !(s.lask >= BC.lo && s.lask < BC.hi - 1e-9)) return;
    const oth = out.filter(o => o !== s && o.close === s.close && o.leader === s.leader && o.lask >= 0.85).length; if (oth < BC.others) return;
    const series = liveSeries().find(x => coin(x) === 'BTC') || null, p = L.get(s.tk), bcN = (cfg, cn, t) => bcNow(cfg, cn, t) && (!fast || cfg.bcFast === 1);   // a 10-second look buys only for an account with bcFast on; an account that already holds the market is left alone by onRule and onLate
    if (!(!!series && !c.paused && bcN(cfgL, 'BTC', now) && (!p || !!p.skipped)) && !books.scOpen(s.tk, 'BTC', now, cfgL, bcN)) return;
    const v = await volAt('BTC', s.strike, s.leader).catch(() => null); if (!v || v.src === 'stale' || v.z == null || v.z < BC.z - 1e-9) return;
    const okZ = (cfg, cn, t) => bcN(cfg, cn, t) && v.z >= bcZOf(cfg) - 1e-9 && holSideOk(cfg, t, v.z);   // each account's own cushion bar (bcZ)
    const mainWants = !!series && !c.paused && okZ(cfgL, 'BTC', now) && (!p || !!p.skipped), bkWants = books.scOpen(s.tk, 'BTC', now, cfgL, okZ); if (!mainWants && !bkWants) return;
    const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= BC.lo && ask < BC.hi - 1e-9)) return;
    bcDone.set(kd, s.close + 60000);
    await bcSend(s, now, v, b, asks, left, series, mainWants, okZ, `${oth} other coins at 85c+, cushion ${v.z}${fast ? ', 10-second look' : ''}`);
  }
  // the second look for accounts with bcWait on. The log's own row says what the first look saw, so a restart in between loses nothing.
  // MC 2026-12-29 one for each first look the row holds: the 10-second one serves accounts with bcFast, the minute's the rest (note at bcBase)
  async function bcLiveW(s, out, now) {
    const r0 = bRows.find(r => r.tk === s.tk); if (!r0 || r0.side !== s.leader) return;
    for (const [T, mine, tag] of [[r0, cfg => !r0.f || cfg.bcFast === 1, ':w'], [r0.t, cfg => !!r0.f && cfg.bcFast !== 1, ':wt']]) {
      const key = s.tk + tag; if (!T || bcDone.has(key) || (T.left ?? 9) < BC.left - 1e-9 || now - T.at < BC.w0 || now - T.at > BC.w1) continue;
      const ok0 = (cfg, cn, t) => bcThen(cfg, cn, t) && mine(cfg) && (T.z ?? 0) >= bcZOf(cfg) - 1e-9 && holSideOk(cfg, t, T.z), series = liveSeries().find(x => coin(x) === 'BTC') || null, p = L.get(s.tk), c = ctl(), free = !!series && !c.paused && (!p || !!p.skipped);
      if (!(free && ok0(cfgL, 'BTC', now)) && !books.scOpen(s.tk, 'BTC', now, cfgL, ok0)) continue;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null) continue;
      bcDone.set(key, s.close + 60000); if (ask < T.ask - 1e-9 || ask > BC.wCap + 1e-9) continue;
      const v = await volAt('BTC', s.strike, s.leader).catch(() => null); if (!v || v.src === 'stale' || v.z == null) continue;
      const low = bcWeak(out, s, s.leader), okW = (cfg, cn, t) => { if (!ok0(cfg, cn, t)) return false; const z2 = bcZ2Of(cfg), lo = bcLowOf(cfg); return (!(z2 > 0) || v.z >= z2 - 1e-9) && (!(lo > 0) || (low != null && low >= lo - 1e-9)); };
      const mainWants = free && okW(cfgL, 'BTC', now); if (!mainWants && !books.scOpen(s.tk, 'BTC', now, cfgL, okW)) continue;
      await bcSend(s, now, v, b, asks, (s.close - now) / 60000, series, mainWants, okW, `held from ${(T.ask * 100).toFixed(1)}c two minutes ago, cushion ${T.z} then, ${v.z} now, weakest other coin ${low == null ? '?' : (low * 100).toFixed(0) + 'c'}`);
    }
  }
  async function bcSend(s, now, v, b, asks, left, series, mainWants, okZ, note) {
    const ask = asks[0][0];
    const avgN = walk(asks, BOOK_N), ser = series || scanSeries().find(x => coin(x) === 'BTC'), rc = rec.get(s.tk);
    const r = { lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]), ticker: s.tk, late: 1, bc: 1, series: ser, at: Date.now(), close: s.close, left: +left.toFixed(2), side: s.leader, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: rc?.title || null, ya: b.yesAsks[0]?.[0] ?? null, na: b.noAsks[0]?.[0] ?? null, depth: asks.reduce((q0, x) => q0 + x[1], 0), vol: v, src: 'cloud' };
    say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- BTC catch-up: ${note}, ${left.toFixed(1)} min left`);
    const sends = [], missed = [];
    if (mainWants) { const prev = L.get(s.tk); if (prev) L.delete(s.tk);
      try { await onRule(r, BCL, sends, missed); } catch (e) { fail('BTC catch-up order error: ' + e.message); }
      const x = L.get(s.tk); if (!x) { if (prev) L.set(s.tk, prev); } else { x.late = 1; x.bc = 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveL(x); } }
    await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('BTC catch-up order error: ' + e.message)))), books.onLate(r, now, BCL, cfgL, cfg => okZ(cfg, 'BTC', now), cfg => coldSet(now, cfg), missed, '+').catch(e => say('books error: ' + e.message))]);
    try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
    { const vp = volPick(v), fl = flOf(r, v), mark = x => { if (!x || x.skipped || x.strat !== 'bc') return false; x.vol = vp; if (fl) x.fl = fl; if (x.strike == null && s.strike > 0) x.strike = s.strike; return true; };
      const x = L.get(s.tk); if (mark(x)) saveL(x); for (const y of books.rowsOf(s.tk)) if (mark(y)) books.saveAny(y); }
    resv = 0; viewDirty = true;
  }
  // MC 2026-12-18 Learned v2 (dash/learn2.js has the why and the test). Once a minute, for every coin whose leader is 85c to
  // under 96.5c with 13 to 3 minutes left, the tracker takes the same reading the model was trained on: the minute's finished
  // Coinbase closes through volCalc as a history reading, the leader's ask now and one and three minutes ago (L2A, kept here),
  // how many other coins lean its way and how many of those are at 85c+, the spread, the hour of the close. When the model's
  // chance clears L2R the market is logged once, priced at the real order book for $60 (kl2, l2Rows). Labs only: nothing buys.
  // Candles come from the readings' cache when under 65 seconds old, else at most three Coinbase asks a minute, none in the
  // trade check's minute. l2Last keeps the last look's chances for the Learning tab.
  const L2A = new Map(); let l2Last = { at: 0, rows: [] };
  async function l2Look(out, now) {
    if (!L2M?.trees?.length) return; const T = Math.floor(now / 60000) * 60, rowsL = [];
    for (const s of out) if (s.leader && s.lask != null) { const m = L2A.get(s.tk) || L2A.set(s.tk, {}).get(s.tk); m[T] = [s.leader, s.lask]; }
    for (const [k, m] of L2A) { const ts = Object.keys(m).map(Number); if (!ts.length || Math.max(...ts) < T - 1800) L2A.delete(k); }
    let asks0 = 0, reads = 0;
    for (const s of out) { if (!s.leader || s.lask == null || !(s.strike > 0) || !CBPID[s.coin]) continue; const left = Math.round((s.close / 1000 - T) / 60), el = now - s.open;
      if (left < L2R.l0 || left > L2R.l1 || !(s.lask >= L2R.lo && s.lask < L2R.hi) || l2Rows.some(r => r.tk === s.tk)) continue;
      let cd = CCACHE[s.coin]; if (!cd || now - cd.at > 65000 || !cd.all.length || cd.all[cd.all.length - 1][0] < T - 60) { if (el > 285000 && el < 345000) continue; if (++asks0 > 3) continue; try { const a = await advCandles(CBPID[s.coin], T - 300 * 60, T); if (!a || a.length < 61) continue; a.sort((x, y) => x[0] - y[0]); cd = CCACHE[s.coin] = { at: now, all: a }; } catch { continue; } }
      const all = cd.all.filter(k => k[0] <= T - 60).slice(-300), rows = all.slice(-61); if (rows.length < 61 || rows[rows.length - 1][0] !== T - 60) continue;
      const v = volCalc(all, rows, rows[rows.length - 1][4], s.strike, s.leader, 0, 'history'); if (v?.z == null) continue;
      const oth = out.filter(o => o !== s && o.close === s.close && o.leader && o.lask != null), same = oth.filter(o => o.leader === s.leader), hist = L2A.get(s.tk) || {}, pa = d => { const q = hist[T - d * 60]; return q && q[0] === s.leader ? q[1] : null; };
      const hr = +new Date(s.close).toLocaleString('en-US', { timeZone: 'America/New_York', hour: 'numeric', hour12: false }) % 24;
      const p = l2pred(L2M, l2feats({ ask: s.lask, left, v, same: same.length, nOth: oth.length, strong: same.filter(o => o.lask >= 0.85).length, prev: pa(1), prev3: pa(3), spr: s.ya != null && s.yb != null ? s.ya - s.yb : null, hr }));
      rowsL.push({ c: s.coin, side: s.leader, ask: s.lask, p: p == null ? null : +p.toFixed(4), left });
      if (!l2take(p, s.lask, left)) continue; if (++reads > 3) break;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !l2take(p, ask, left)) continue;
      const n = Math.floor(L2R.usd / ask), a = walk(asks, n); if (a == null || !(n > 0)) continue;
      l2Rows.push({ tk: s.tk, c: s.coin, at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: +a.toFixed(4), n, p: +p.toFixed(4), left, z: v.z, lk: v.lk ?? null, lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) });
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Learned v2 (Labs): model ${(p * 100).toFixed(1)}%, ${left} min left`); l2Save(etDay(s.close)); viewDirty = true; }
    if (rowsL.length) l2Last = { at: now, rows: rowsL.sort((x, y) => (y.p ?? 0) - (x.p ?? 0)).slice(0, 12) };
    const old = now - 120 * 86400000; if (l2Rows.length && l2Rows[0].close < old) l2Rows = l2Rows.filter(r => r.close >= old);
  }
  // MC 2026-12-18 Market sweep, the stand-beside rule from the Labs lines swa/swb (notes in labDefs). In a window where all 9
  // coins lean the same way at the trade check and 2 or more pass Claude's pick on the account's own settings, the other
  // leaders are bought too once they cost 85c or more (up to the account's maximum price), at the check or any minute after it
  // with 3 or more minutes left. One buy a market. Three parts, as Strong cushion: the log (mRows, table kms, the card on the
  // Paper header, always on, judged on paper's settings), the paper bank (msPaper) and live (msBuy, each account's own, off until
  // switched on). Labs over Nov 17 to Dec 18: at the check 185 buys, 184 won; with the later coins 205, 203 won. The coins in a
  // sweep move together, so a window that turns can lose several at once.
  const MS = { lo: 0.85, l0: 3, usd: 50, chkL: 9.25 }, MSL = { id: 'ms', name: 'Market sweep' }, msDone = new Map(), msMemo = new Map();
  // MC 2026-12-19 a window's record rows (with readings), for loneOf in the paper book and the views; rebuilt every 30 s
  const winOf = (() => { let at = 0, m = null; return cl => { if (!m || Date.now() - at > 30000) { m = new Map(); for (const x of rec.values()) if (x.side && x.vol) { const a = m.get(x.close) || []; a.push(x); m.set(x.close, a); } at = Date.now(); } return m.get(cl) || []; }; })();
  const msQual = (cfg, close, g0) => { const key = close + JSON.stringify([cfg.chkZ, cfg.coinZ, cfg.chkZy, cfg.chkZn, cfg.chkLk, cfg.lkSkipZ, cfg.chkSw, cfg.swPx, cfg.swLk, cfg.chkGap, cfg.chkSpr, cfg.pbMax, cfg.minAsk, cfg.maxAsk]), m = msMemo.get(key); if (m && Date.now() - m.at < 50000) return m.q;
    const g = g0 || [...rec.values()].filter(r => r.close === close && r.side && r.result !== 'void'); let q = null;   // MC 2026-12-18 g0: msSeed's own group, so a fill-in no longer walks every tracked market once per window
    if (g.length === 9 && g.every(r => r.side === g[0].side)) { const cplD = labDefs(cfg).find(l => l.id === 'cpl');
      const pass = r => { const v = r.vol || {}; if (!cplD || !(r.ask >= (cfg.minAsk ?? 0.9) - 1e-9 && r.ask <= (cfg.maxAsk ?? 0.99) + 1e-9)) return false; return cplD.filter({ px: r.avgN || r.ask, win: 9, same: 9, z: v.z ?? null, z2: v.z2 ?? null, z10: v.z10 ?? null, tl: v.tl ?? null, lk: v.lk ?? null, sw: v.sw ?? null, dp: v.dp ?? null, r2: v.r2 ?? null }) === true; };
      const P = g.filter(pass); if (P.length >= 2) q = { side: g[0].side, pass: new Set(P.map(r => r.ticker)), n: P.length }; }
    if (g.length >= 9) msMemo.set(key, { at: Date.now(), q }); if (msMemo.size > 400) msMemo.clear(); return q; };   // MC 2026-12-18 an answer from before the check's readings were all in is not kept: it hid the window from the look right after the check
  // MC 2026-12-18 msMin, each book's own least price for a sweep buy (85c unless set): the one loss in the trade-check line (HYPE
  // at 88.6c, Nov 19) and the one more in the later line (NEAR at 85.5c) were both under 89c, and 89c and up went 153 of 153.
  // The log keeps everything from 85c so the card can show both; the paper bank and live use the account's own floor.
  // MC 2026-12-18 (later) the 153 of 153 was read off the 85c Labs line, which had skipped two 90c+ losers on its daily limits. The
  // 89c line, taking them, came to 181 of 183. The floor trims the cheap losses; it does not make the rule lossless.
  // MC 2026-12-27 Mitchell asked what went wrong with the one loss in 241 sweep buys on paper (DOGE, Dec 3, 94.2c): "anything detectable
  // chart wise or coin wise?", then "yes!" to a guard. DOGE had swung 2.05 usual moves onto the wrong side in the half hour before
  // the check, the reading the trade check refused it for; a sweep bought it anyway because a sweep applies none of the coin's own
  // tests. Of the 241, the 9 with a swing of 2 or more went 8 won, 1 lost, -$32; the other 232 lost none. A straight path or a
  // new lead flagged far too many winners (44 and 100 buys) to be worth a test. One loss proves nothing by itself, but the same
  // reading marked half of Price held's losses on four months of minute prices. msSw: a sweep leaves a coin that swung this far
  // against it (0 off, default 2), on paper and live, each account its own. The log still writes those picks down (with dp).
  const msSwOf = cfg => cfg?.msSw == null ? 2 : Math.max(0, Number(cfg.msSw) || 0), msSwung = (cfg, dp) => { const w = msSwOf(cfg); return w > 0 && dp != null && dp <= -w + 1e-9; };
  const msMinOf = cfg => Math.min(0.97, Math.max(MS.lo, Number(cfg?.msMin) || MS.lo));
  // MC 2026-12-18 Mitchell: "i don't want sweep buys to run late, or if they do, up the price limit to 92 and test that". The
  // later part (a coin bought once it reaches the price after the trade check) can be switched off (msNoLate 1) or given its own
  // least price (msLateMin, never under the main one; 0 = the same). null means no later buys.
  const msNoLateOf = cfg => +cfg?.msNoLate === 1 ? 1 : 0;
  // MC 2026-12-20 Mitchell turned later sweep buys off on paper to get the sweep to 100% and it cost about $2,000 of paper profit,
  // then asked for a way to keep them on. Every later-buy loss at 91.5c and up since Nov 17 was on HYPE, NEAR or ZEC (Nov 19,
  // Dec 3, Dec 5): later sweep buys on those three went 45 of 48 and lost $29 at $60 a trade, the other six went 80 of 80 for
  // $278, more than all nine together ($249). Tried first: a higher price floor (the losses were at 92c, 93.5c and 95.9c) and a
  // cushion floor (later buys under a 1.0 cushion went 46 of 46), neither separated them; skipping the last coin swept in a
  // window removed two of the three. msLateSkip is the coins a later sweep buy leaves alone, each account its own; the trade
  // check's sweep buys are not affected. He asked for the three to start skipped, so an account that never saved the setting
  // skips them, and a saved empty list skips none. Three losses is a small sample: it is a filter fitted to them, not a proof.
  const msSkipOf = cfg => Array.isArray(cfg?.msLateSkip) ? cfg.msLateSkip : MS_LATE_SKIP;
  const msLateOf = (cfg, cn) => +cfg?.msNoLate === 1 || (cn && msSkipOf(cfg).includes(cn)) ? null : Math.max(msMinOf(cfg), Number(cfg?.msLateMin) >= MS.lo ? Math.min(0.97, Number(cfg.msLateMin)) : 0);
  const msHit = (cfg, s, now) => { const left = (s.close - now) / 60000; if (!s.leader || s.lask == null || !(s.strike > 0) || left < MS.l0 || left > 10.05) return null; const q = msQual(cfg, s.close); if (!q || s.leader !== q.side || q.pass.has(s.tk)) return null;
    const lo = cfg === cfgP ? MS.lo : left >= MS.chkL ? msMinOf(cfg) : msLateOf(cfg, s.coin); if (lo == null) return null;   // the log (cfgP) keeps every 85c pick
    if (cfg !== cfgP && msSwung(cfg, rec.get(s.tk)?.vol?.dp)) return null;
    if (!(s.lask >= lo - 1e-9 && s.lask <= Math.min(0.99, cfg.maxAsk ?? 0.99) + 1e-9)) return null; return { left, q }; };
  // MC 2026-12-18 Mitchell: "backfill paper balance too". The paper bank takes Market sweep's picks from the tracker's own
  // records back to Nov 16 (every coin led at 60c+ is kept with its reading and minute prices), the same way the Labs lines are
  // filled, for markets that closed before the first logged pick; the log takes over from there. Picks are judged on the
  // paper settings as they are now (Claude's pick bars, least price, maximum price), priced at the order book at the check or
  // the minute's ask plus half a cent later, as the Labs lines are. So the paper record reads as if it had been on all along.
  const msSeed = K => { const first = mRows.length ? Math.min(...mRows.map(r => r.close)) : Infinity, W = new Map(), out = [], sAsk = (r, q) => r.side === 'yes' ? q[2] : q[1] != null ? 1 - q[1] : null, lo = msMinOf(K), hi = Math.min(0.99, K.maxAsk ?? 0.99);
    for (const r of rec.values()) { if (r.close < EP_FROM || r.close >= first || !r.side || r.result === 'void' || !r.result) continue; (W.get(r.close) || W.set(r.close, []).get(r.close)).push(r); }
    for (const [cl] of W) { const q = msQual(K, cl, W.get(cl)); if (!q) continue;
      for (const r of W.get(cl)) { if (q.pass.has(r.ticker) || r.side !== q.side) continue; const base = { tk: r.ticker, c: coin(r.series), sd: r.side, close: cl, side: r.side, strike: r.strike ?? null, res: r.result, won: r.result === r.side ? 1 : 0, z: r.vol?.z ?? null, mg: r.vol?.margin ?? null, dp: r.vol?.dp ?? null }; if (msSwung(K, r.vol?.dp)) continue;
        if (r.ask >= lo - 1e-9 && r.ask <= hi + 1e-9) { out.push({ ...base, at: r.at, ask: r.ask, px: +Math.min(0.99, r.avgN || r.ask).toFixed(4), left: 10, k: 'chk' }); continue; }
        const lo2 = msLateOf(K, coin(r.series)); if (r.ask >= lo - 1e-9 || lo2 == null) continue; const qq = (r.path || []).find(x => x[0] * 1000 > r.at && x[0] * 1000 < cl - MS.l0 * 60000 && sAsk(r, x) != null && sAsk(r, x) >= lo2 - 1e-9 && sAsk(r, x) <= hi + 1e-9);
        if (qq) { const a = sAsk(r, qq); out.push({ ...base, at: qq[0] * 1000, ask: a, px: +Math.min(0.99, a + 0.005).toFixed(4), left: +((cl - qq[0] * 1000) / 60000).toFixed(1), k: 'late' }); } } }
    return out; };
  async function msLook(out, now) {
    let reads = 0;
    for (const s of out) { const h = msHit(cfgP, s, now); if (!h || mRows.some(r => r.tk === s.tk)) continue; if (++reads > 4) break;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= MS.lo - 1e-9 && ask <= Math.min(0.99, cfgP.maxAsk ?? 0.99) + 1e-9)) continue;
      const n = Math.floor(MS.usd / ask), a = walk(asks, n); if (a == null || !(n > 0)) continue; const v = rec.get(s.tk)?.vol || {};
      mRows.push({ tk: s.tk, c: s.coin, at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: +a.toFixed(4), n, z: v.z ?? null, lk: v.lk ?? null, mg: v.margin ?? null, dp: v.dp ?? null, left: +h.left.toFixed(1), k: h.left >= MS.chkL ? 'chk' : 'late', pn: h.q.n, lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) }); mSave(etDay(s.close)); viewDirty = true;
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Market sweep (paper log): ${h.q.n} coins passed Prime pick, all 9 ${h.q.side.toUpperCase()}, ${h.left.toFixed(1)} min left`);
    }
  }
  const msOk = (cfg, cn, t, s) => cfg.msBuy === 1 && (!cfg.coins?.length || cfg.coins.includes(cn)) && !offAt(cfg, t, etHour) && holSideOk(cfg, t, rec.get(s.tk)?.vol?.z) && !!msHit(cfg, s, t);
  // MC 2026-12-18 Mitchell asked how to put Market sweep on live without the later buys. Live only looked on the minute run, and at
  // the trade-check minute that run lands while the check is still reading and buying (entryBusy), and the window's readings are
  // not in yet, so it passed; its next look, a minute on, already counts as later. With later buys off live would almost never
  // have bought. It now also looks the moment the check is done, from the check's own records (price at the check), the same
  // price the paper fill-in uses. "At the check" is now 9.25 minutes left or more (was 9.5), room for a slow check.
  async function msAtCheck() { const now = Date.now(), out = [];
    for (const r of rec.values()) { if (r.result || !r.side || r.ask == null || !(r.close - now >= MS.chkL * 60000 && r.close - now <= 10.05 * 60000)) continue; out.push({ coin: coin(r.series), tk: r.ticker, close: r.close, strike: r.strike ?? null, leader: r.side, lask: r.ask }); }
    if (!out.length) return; try { await msLive(out, now); } catch (e) { say('Market sweep buy error: ' + e.message); } try { await msLook(out, Date.now()); } catch (e) { say('Market sweep log error: ' + e.message); } }
  async function msLive(out, now) { return sideTurn('ms', out, now, t => msLive1(out, t)); }
  async function msLive1(out, now) {
    const c = ctl(); if (!c.enabled || c.autoPause || !hasKeys() || entryBusy) return;
    if ((cfgL.msBuy !== 1 || c.paused) && !books.msAny(cfgL)) return;
    for (const [k, t] of msDone) if (t < now) msDone.delete(k);
    // MC 2026-12-18 Mitchell: "since I won't have capital to buy all market sweep coins, does this buy the best ones first?" It went
    // in the scanner's order. Cash, the window cap and the daily stops are used up by whatever is bought first, so the coins now go
    // strongest first: highest price (the market's own odds), then the bigger cushion at the trade check. Both losses so far were
    // the cheapest, thinnest coins of their window, which this order reaches last.
    const zOf = x => rec.get(x.tk)?.vol?.z ?? -9, ord = [...out].sort((a, b) => (b.lask ?? 0) - (a.lask ?? 0) || zOf(b) - zOf(a));
    for (const s of ord) { if (msDone.has(s.tk) || !s.leader || s.lask == null || s.lask < MS.lo - 1e-9) continue;
      const ok = (cfg, cn, t) => msOk(cfg, cn, t, s), series = liveSeries().find(x => coin(x) === s.coin) || null, p = L.get(s.tk);
      const mainWants = !!series && !c.paused && ok(cfgL, s.coin, now) && (!p || !!p.skipped), bkWants = books.scOpen(s.tk, s.coin, now, cfgL, ok); if (!mainWants && !bkWants) continue;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= MS.lo - 1e-9 && ask <= 0.99) || (mainWants && !bkWants && ask < (((s.close - now) / 60000 >= MS.chkL ? msMinOf(cfgL) : msLateOf(cfgL, s.coin)) ?? 9) - 1e-9)) continue;   // the real offer is outside the band: looked at again next minute
      msDone.set(s.tk, s.close + 60000);
      const rc = rec.get(s.tk), v = rc?.vol || {}, left = (s.close - now) / 60000, avgN = walk(asks, BOOK_N), ser = series || scanSeries().find(x => coin(x) === s.coin);
      const r = { lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]), ticker: s.tk, late: 1, ms: 1, series: ser, at: Date.now(), close: s.close, left: +left.toFixed(2), side: s.leader, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: rc?.title || null, ya: b.yesAsks[0]?.[0] ?? null, na: b.noAsks[0]?.[0] ?? null, depth: asks.reduce((q0, x) => q0 + x[1], 0), vol: v, src: 'cloud' };
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Market sweep: all 9 coins ${s.leader.toUpperCase()}, 2+ passed Prime pick, ${left.toFixed(1)} min left`);
      const sends = [], missed = [];
      if (mainWants) { const prev = L.get(s.tk); if (prev) L.delete(s.tk);
        try { await onRule(r, MSL, sends, missed); } catch (e) { fail('Market sweep order error: ' + e.message); }
        const x = L.get(s.tk); if (!x) { if (prev) L.set(s.tk, prev); } else { x.late = 1; x.ms = 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveL(x); } }
      await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('Market sweep order error: ' + e.message)))), books.onLate(r, now, MSL, cfgL, cfg => ok(cfg, s.coin, now), cfg => coldSet(now, cfg), missed, '+').catch(e => say('books error: ' + e.message))]);
      try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
      { const vp = volPick(v), fl = flOf(r, v), mark = x => { if (!x || x.skipped || x.strat !== 'ms') return false; x.vol = vp; if (fl) x.fl = fl; if (x.strike == null && s.strike > 0) x.strike = s.strike; return true; };
        const x = L.get(s.tk); if (mark(x)) saveL(x); for (const y of books.rowsOf(s.tk)) if (mark(y)) books.saveAny(y); }
      resv = 0; viewDirty = true;
    }
  }
  const scOk = (cfg, cn, t) => cfg.scBuy === 1 && (!cfg.coins?.length || cfg.coins.includes(cn)) && !offAt(cfg, t, etHour);
  async function scLive(out, now) { return sideTurn('sc', out, now, t => scLive1(out, t)); }
  async function scLive1(out, now) {
    const c = ctl(); if (!c.enabled || c.autoPause || !hasKeys() || entryBusy) return;
    if ((cfgL.scBuy !== 1 || c.paused) && !books.scAny(cfgL)) return;
    for (const [k, t] of scDone) if (t < now) scDone.delete(k);
    for (const s of out) { const h = scHit(s, now); if (!h || scDone.has(s.tk)) continue;
      const series = liveSeries().find(x => coin(x) === s.coin) || null, p = L.get(s.tk);
      const mainWants = !!series && !c.paused && scOk(cfgL, s.coin, now) && (!p || !!p.skipped), bkWants = books.scOpen(s.tk, s.coin, now, cfgL, scOk); if (!mainWants && !bkWants) continue;
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null || !(ask >= SC.lo - 1e-9 && ask <= SC.hi + 1e-9)) continue;   // the real offer is outside the band: looked at again next minute
      scDone.set(s.tk, s.close + 60000);
      const v = h.rc.vol, avgN = walk(asks, BOOK_N), ser = series || scanSeries().find(x => coin(x) === s.coin);
      const r = { lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]), ticker: s.tk, late: 1, sc: 1, series: ser, at: Date.now(), close: s.close, left: +h.left.toFixed(2), side: s.leader, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: h.rc.title || null, ya: b.yesAsks[0]?.[0] ?? null, na: b.noAsks[0]?.[0] ?? null, depth: asks.reduce((q0, x) => q0 + x[1], 0), vol: v, src: 'cloud' };
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Strong cushion: cushion ${v.z} at the trade check, ${h.left.toFixed(1)} min left`);
      const sends = [], missed = [];
      if (mainWants) { const prev = L.get(s.tk); if (prev) L.delete(s.tk);
        try { await onRule(r, SCL, sends, missed); } catch (e) { fail('Strong cushion order error: ' + e.message); }
        const x = L.get(s.tk); if (!x) { if (prev) L.set(s.tk, prev); } else { x.late = 1; x.sc = 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveL(x); } }
      await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('Strong cushion order error: ' + e.message)))), books.onLate(r, now, SCL, cfgL, cfg => scOk(cfg, s.coin, now), cfg => coldSet(now, cfg), missed, '+').catch(e => say('books error: ' + e.message))]);
      try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
      { const vp = volPick(v), fl = flOf(r, v), mark = x => { if (!x || x.skipped || x.strat !== 'sc') return false; x.vol = vp; if (fl) x.fl = fl; if (x.strike == null && s.strike > 0) x.strike = s.strike; return true; };
        const x = L.get(s.tk); if (mark(x)) saveL(x); for (const y of books.rowsOf(s.tk)) if (mark(y)) books.saveAny(y); }
      resv = 0; viewDirty = true;
    }
  }
  // MC 2026-12-18 the card read "Logged 0" while the paper bank already held filled-in sweep buys: the card only counted its own
  // log (started tonight), the bank also counted msSeed. The card now adds the filled-in picks at the rule's 85c floor and $50,
  // marked fill, so both tell the same story. Cached a minute: msSeed walks every tracked market.
  let msVMemo = null;
  const msFill = () => { const m = Math.floor(Date.now() / 60000) + ':' + mRows.length + ':' + rec.size; if (msVMemo?.m === m) return msVMemo;   // MC 2026-12-18 returned .r, left from when the memo held one list: the card failed on every second look in a minute
    let r = [], b = [], alt = null; try { const f = x => ({ ...x, n: Math.floor(MS.usd / x.px), fill: 1 }); r = msSeed({ ...cfgP, msMin: MS.lo }).map(f); b = msSeed(cfgP).map(f); alt = { off: msSeed({ ...cfgP, msNoLate: 1 }).map(f), l92: msSeed({ ...cfgP, msNoLate: 0, msLateMin: Math.max(0.92, msMinOf(cfgP)) }).map(f) }; } catch (e) { if (msVMemo?.e !== e.message) say('Market sweep card fill error: ' + e.message); msVMemo = { m, r, b, alt, e: e.message }; return msVMemo; } msVMemo = { m, r, b, alt }; return msVMemo; };
  // MC 2026-12-18 the card's paper-setup line counted every pick from 85c while the bank only takes picks at the least price;
  // it now counts the same picks the bank can take (still before the bank's own skips: markets already held, daily limits).
  function msView() { try { return msView1(); } catch (e) { say('Market sweep card error: ' + e.message); return { today: { n: 0, won: 0, net: 0, open: 0 }, all: { n: 0, won: 0, net: 0 }, chk: { n: 0, won: 0, net: 0 }, late: { n: 0, won: 0, net: 0 }, atMin: { n: 0, won: 0, net: 0 }, min: msMinOf(cfgP), pap: null, rows: [], rule: MS }; } }
  // MC 2026-12-18 "At 91c+" counted the 85c picks whose price was already 91c, but the bank, set to 91c, waits for a coin to
  // reach 91c later in the window and buys it there (152 trades, 2 lost, against the card's 93 and 1). The at-your-price figures
  // now come from the same fill-in the bank uses (fb), and list rows under the least price are marked low.
  function msView1() { const FM = msFill(), lo0 = msMinOf(cfgP), all = [...FM.r, ...mRows].sort((a, b) => a.at - b.at), lg = r => r.ask >= (r.k === 'late' ? msLateOf(cfgP, r.c) ?? 9 : lo0) - 1e-9 && !msSwung(cfgP, r.dp ?? rec.get(r.tk)?.vol?.dp), fin = r => r.res === 'yes' || r.res === 'no', fb = [...FM.b, ...mRows.filter(lg)].filter(fin), d0 = etDay(Date.now()), done = all.filter(r => r.res === 'yes' || r.res === 'no'), S = h => ({ n: h.length, won: h.filter(r => r.won).length, net: +h.reduce((x, r) => x + bcPnl(r), 0).toFixed(2) });
    return { today: { ...S(done.filter(r => etDay(r.close) === d0)), open: mRows.filter(r => !r.res).length }, fill: all.filter(r => r.fill).length, all: S(done), chk: S(done.filter(r => r.k === 'chk')), late: S(done.filter(r => r.k === 'late')), min: msMinOf(cfgP), atMin: S(fb), pap: { today: papP(fb.filter(r => etDay(r.close) === d0)), all: papP(fb) }, lateCfg: { min: msLateOf(cfgP), off: msNoLateOf(cfgP) },
      alt: FM.alt ? Object.fromEntries(Object.entries({ cur: FM.b, ...FM.alt }).map(([k, v]) => { const h = v.filter(fin); return [k, { ...S(h), late: h.filter(r => r.k === 'late').length, pap: papP(h).net }]; })) : null, since: all[0]?.at || null, logAt: mRows[0]?.at || null, rule: MS,
      rows: all.slice(-60).reverse().map(r => ({ fill: r.fill || 0, low: r.ask < lo0 - 1e-9 ? 1 : 0, tk: r.tk, c: r.c, strike: r.strike ?? null, final: rec.get(r.tk)?.final ?? null, mg: r.mg ?? null, lk: r.lk ?? null, at: r.at, close: r.close, side: r.side, px: r.px, n: r.n, z: r.z, left: r.left, k: r.k, pn: r.pn, res: r.res || null, won: r.won ?? null, pnl: r.res === 'yes' || r.res === 'no' ? bcPnl(r) : null })) }; }
  function scView() { const d0 = etDay(Date.now()), done = sRows.filter(r => r.res === 'yes' || r.res === 'no'), S = h => ({ n: h.length, won: h.filter(r => r.won).length, net: +h.reduce((x, r) => x + bcPnl(r), 0).toFixed(2) });
    // new: the ones the paper book's trade check had not taken; fs: the ones Full Signal's paper log also picked (the overlap)
    const tookP = r => (pnT || []).some(t => t.mk === r.tk && !t.capped && !t.sc), isFs = r => fRows.some(f => f.tk === r.tk && !f.lo);
    return { today: { ...S(done.filter(r => etDay(r.close) === d0)), open: sRows.filter(r => !r.res).length }, all: S(done), pap: { today: papP(done.filter(r => etDay(r.close) === d0)), all: papP(done) }, fresh: S(done.filter(r => !tookP(r) && !isFs(r))), fs: S(done.filter(isFs)), since: sRows[0]?.at || null, rule: SC,
      // MC 2026-12-17 strike, final and margin on the card rows so a tapped row can draw its chart (page kxAddSheet)
      rows: sRows.slice(-60).reverse().map(r => ({ tk: r.tk, c: r.c, strike: r.strike ?? null, final: rec.get(r.tk)?.final ?? null, mg: r.mg ?? null, lk: r.lk ?? null, at: r.at, close: r.close, side: r.side, px: r.px, n: r.n, z: r.z, left: r.left, fs: isFs(r) ? 1 : 0, res: r.res || null, won: r.won ?? null, pnl: r.res === 'yes' || r.res === 'no' ? bcPnl(r) : null })) }; }
  async function bSettle(now) {
    let k = 0;
    for (const [rows, save] of [[bRows, bSave], [eRows, eSave], [hRows, hSave], [llRows, llSave], [fRows, fSave], [sRows, sSave], [rRows, rSave], [l2Rows, l2Save], [mRows, mSave]]) { const days = new Set();
      for (const r of rows) { if (r.res || now < r.close + 30000) continue;
        let res = rec.get(r.tk)?.result; if (!res) { if (++k > 3) break; try { res = (await get(`/markets/${r.tk}`))?.market?.result; } catch { continue; } }
        if (res !== 'yes' && res !== 'no') { if (res === 'void' || now > r.close + 6 * 3600000) { r.res = 'void'; days.add(etDay(r.close)); } continue; }
        r.res = res; r.won = res === r.side ? 1 : 0; days.add(etDay(r.close)); }
      for (const d of days) save(d); if (days.size) viewDirty = true; }
  }
  const bcPnl = r => +((r.won ? r.n * (1 - r.px) : -r.n * r.px) - fee(r.px, r.n)).toFixed(2);
  // MC 2026-12-17 Mitchell: the BTC catch-up tile on paper "is not equating for 6 accounts at $60 like I have paper set". The logs
  // are priced at $50 for one account; papP is the same picks at paper's trade size in every paper account (contracts per account
  // from the size, times the accounts), for the Home tile and the card, so they read on the same scale as the rest of paper.
  const papP = h => { const usd = Number(cfgP?.sizeUsd) || 50, ac = Math.min(10, Math.max(1, Math.round(cfgP?.paperAccts || 1))); return { usd, ac, net: +h.reduce((x, r) => { const n = Math.floor(usd / r.px); return x + ((r.won ? n * (1 - r.px) : -n * r.px) - fee(r.px, n)) * ac; }, 0).toFixed(2) }; };
  function bcView() { const d0 = etDay(Date.now()), done0 = bRows.filter(r => r.res === 'yes' || r.res === 'no'), B = bcPicks(cfgP), done = B.filter(r => r.res === 'yes' || r.res === 'no'), S = h => ({ n: h.length, won: h.filter(r => r.won).length, net: +h.reduce((x, r) => x + bcPnl(r), 0).toFixed(2) });
    return { today: { ...S(done.filter(r => etDay(r.close) === d0)), open: B.filter(r => !r.res).length }, all: S(done), old: S(done0), pap: { today: papP(done.filter(r => etDay(r.close) === d0)), all: papP(done) }, since: bRows[0]?.at || null, rule: { ...BC, z: bcZOf(cfgP), wait: cfgP.bcWait === 1 ? 1 : 0, fast: cfgP.bcFast === 1 ? 1 : 0, z2: bcZ2Of(cfgP), low: bcLowOf(cfgP) }, first: S(done0.map(r => bcBase(r, cfgP)).filter(r => r && bOk(r))), min1: S(done0.map(r => bcBase(r, { bcFast: 0 })).filter(r => r && bOk(r))), every: S(done0.filter(bOk)),
      rows: B.slice(-60).reverse().map(r => ({ tk: r.tk, c: 'BTC', strike: r.strike ?? null, final: rec.get(r.tk)?.final ?? null, mg: r.mg ?? null, at: r.at, close: r.close, side: r.side, px: r.px, n: r.n, z: r.z, oth: r.oth, left: r.left, ask0: r.ask0 ?? null, z2: r.w?.z ?? null, low: r.w?.low ?? null, fast: r.f ? 1 : 0, res: r.res || null, won: r.won ?? null, pnl: r.res === 'yes' || r.res === 'no' ? bcPnl(r) : null })) }; }
  function fsView() { const c0 = fsC(), fK = fsOne(fRows.filter(r => fsKeep(r, c0))), d0 = etDay(Date.now()), done = fK.filter(r => r.res === 'yes' || r.res === 'no'), S = h => ({ n: h.length, won: h.filter(r => r.won).length, net: +h.reduce((x, r) => x + bcPnl(r), 0).toFixed(2) }), c = fsC();
    return { on: cfgP.fsPaper === 1 ? 1 : 0, today: { ...S(done.filter(r => etDay(r.close) === d0)), open: fK.filter(r => !r.res).length }, all: S(done), own: FS_KEYS.some(k => cfgP[k] != null) ? 1 : 0, use: { edge: c.mpEdge ?? MPE, z: c.mpZ ?? MPZ, dp: c.mpDp ?? MPD, lk: c.mpLk ?? MPLK, min: c.mpMin ?? 0.85, max: c.mpMax ?? MPX, cap: c.mpCap ?? 2, end: c.mpEnd ?? 4, after: c.mpAfter ?? 8, pre: c.mpNoPre === 1 ? 0 : 1, preZ: c.mpPreZ ?? 2, news: c.mpNews === 0 ? 0 : 1 },
      rows: fK.slice(-60).reverse().map(r => ({ tk: r.tk, c: r.c, strike: r.strike ?? null, final: rec.get(r.tk)?.final ?? null, mg: r.mg ?? null, at: r.at, close: r.close, side: r.side, px: r.px, n: r.n, z: r.z, lk: r.lk ?? null, e: r.e, left: r.left, res: r.res || null, won: r.won ?? null, pnl: r.res === 'yes' || r.res === 'no' ? bcPnl(r) : null })) }; }
  // MC 2026-11-22 Mitchell asked for a switch that buys a Full Signal pick (the scanner's purple glow) with real money, on top of the
  // playbook the account runs. Off unless turned on (live setting mpBuy; a book with its own rules has its own). The rule, the
  // one backtested the same day: leader at 85c to under 96.5c, 13 down to 2 minutes left, cushion 1 or more, likely line on
  // its side, at least 7 of the window's leaders on the same side, and the hand-buy check at +1c a contract or better. It is
  // looked for on the minute scan and, between scans, every 10 seconds (fastLook below), before and after the trade check but
  // not around the check itself (the playbook's orders go out then, and two buyers in the same second could both take one market). The first minute a market
  // passes, the order book is read, the rule is checked again on the real ask, and the order goes through the same path as
  // every other live order (onRule, and buy in books.js): size, daily stops, protect profit, cash floor, window cap, bench,
  // off hours and the coin list all hold, and the limit stays under 96.5c. One go a market: bought or refused, it is not
  // tried again, and an account that already has an order in the market is left alone. Nothing here touches paper.
  const MPL = { id: 'mp', name: 'Full Signal pick' }, mpDone = new Map();
  const mpOk = (cfg, cn, now) => cfg.mpBuy === 1 && (!cfg.coins?.length || cfg.coins.includes(cn)) && !offAt(cfg, now, etHour);
  let mpBusy = false, mpWho = null; const mpRead = new Map();
  // MC 2026-12-29 Mitchell, on a BTC card at 7:15 PM: paper took it by Late lock at 98.5c, live had Late lock on with the same bars, all eight
  // accounts bought nothing, and the card gave the trade check's reason from five minutes before. Every path that gets as far as an
  // account writes its reason, so the live half was dropped before that. The one gate that drops it in silence is mpBusy: one buy
  // look at a time, and a look that finds another running gives up its minute. Which one was running is not known for that
  // market. Now each drop, and each of Late lock's own passes, is kept beside the market for the card (sideWhy: market, rule, when,
  // why). A record only: nothing here decides a buy.
  let sideW = null; const sideLoad = async () => { if (!sideW) { try { sideW = (await kv.get('ksidew')) || {}; } catch { sideW = {}; } } return sideW; };
  const SIDENM = { mp: 'Full Signal', sc: 'Strong cushion', bc: 'BTC catch-up', ms: 'Market sweep', eb: 'Early pick', hl: 'Price held', ll: 'Late lock' };
  async function sideNote(id, list, why, now) { try { const W = await sideLoad(); for (const [k, v] of Object.entries(W)) if (v.close < now - 3600000) delete W[k];
    for (const s of list) (W[s.tk] = W[s.tk] || { close: s.close })[id] = [now, why]; await kv.put('ksidew', W); } catch { } }
  const sideBusy = (id, out, now) => { const who = SIDENM[mpWho] || 'another rule'; say(`${SIDENM[id]} live look skipped: ${who} was still looking after ${TURN_MS / 1000} s`); return sideNote(id, out.filter(s => s.leader && s.close > now), `${who}'s buy look was still running after ${TURN_MS / 1000} seconds, so ${SIDENM[id]} did not get its look that minute`, now); };
  // MC 2026-12-29 Mitchell, asked whether a side rule should wait for its turn when another rule's look is running: "what do you recommend",
  // then "go ahead". One buy look runs at a time (mpBusy), and a rule that found another one running gave up its minute: Late lock
  // lost the 7:09 PM BTC buy that way with every bar met. The minute's rules run one after another, so the one in the way is nearly
  // always Full Signal's 10-second look, which takes a second or two. A side rule now waits for it, up to TURN_MS, and then looks
  // with the time as it is after the wait. Each of them reads the order book itself before it orders, and Early pick, BTC catch-up
  // and Late lock read the coin again as well (Late lock in llLook, where its reading was taken before the wait), so the buy is
  // made on what is true after the wait and only if its bars still hold. Full Signal's own looks do not wait: they come round
  // every 10 seconds. The trade check is not waited for either (entryBusy), a look that meets it stands down as before.
  // turn: the wait in ms once it has the look, or -1 when the other look was still running at the end.
  const TURN_MS = 5000;
  const turn = async id => { const t0 = Date.now(); while (mpBusy && Date.now() - t0 < TURN_MS) await sleep(100); if (mpBusy) return -1; mpBusy = true; mpWho = id; const w = Date.now() - t0; if (w > 150) say(`${SIDENM[id]} waited ${(w / 1000).toFixed(1)} s for its turn`); return w; };
  const sideTurn = async (id, out, now, run) => { const w = await turn(id); if (w < 0) return sideBusy(id, out, now); try { await run(w > 150 ? Date.now() : now); } finally { mpBusy = false; } };
  // MC 2026-12-15 Mitchell saw SOL glow purple at 94c with a 1.8 cushion and nothing was bought. The scanner row keeps only the last
  // answer of the Full Signal look, and a minute later that said "97.4c, outside the band", so the reason at 94c was gone. Every
  // change of answer is now kept for the window (mpLog: time, the leader's ask, the answer), saved once the window has closed
  // and held about a day, so a card can show what the tracker saw each time it looked. It records only; nothing buys on it.
  const mpLog = new Map();
  const mpNote = (s, why) => { let w = mpLog.get(s.close); if (!w) mpLog.set(s.close, w = { close: s.close, coins: {} }); const a = w.coins[s.coin] = w.coins[s.coin] || []; if (a.length && a[a.length - 1][2] === why) return; a.push([Date.now(), Math.round((s.lask || 0) * 1000), why]); if (a.length > 90) a.splice(0, a.length - 90); };
  const mpLogKeep = async now => { for (const [c, w] of mpLog) { if (c < now - 60000 && !w.saved) { w.saved = 1; try { await state.storage.put('mpl:' + c, w); } catch { } } if (c < now - 26 * 3600000) mpLog.delete(c); }
    if (now - (mpLogKeep.at || 0) > 3600000) { mpLogKeep.at = now; try { const old = await state.storage.list({ prefix: 'mpl:', end: 'mpl:' + (now - 26 * 3600000), limit: 40 }); if (old.size) await state.storage.delete([...old.keys()]); } catch { } } };
  const mpLooks = async close => { const w = mpLog.get(close) || await state.storage.get('mpl:' + close).catch(() => null); return w ? { close: w.close, coins: w.coins } : { close, coins: {} }; };
  const mpWanted = () => { const c = ctl(); return !!c.enabled && !c.autoPause && hasKeys() && ((cfgL.mpBuy === 1 && !c.paused) || books.mpAny(cfgL)); };
  async function mpLive(out, now, fast = false) { if (mpBusy) return; mpBusy = true; mpWho = 'mp'; try { await mpLive1(out, now, fast); } finally { mpBusy = false; } }
  async function mpLive1(out, now, fast) {
    const c = ctl(); if (!c.enabled || c.autoPause || !hasKeys() || entryBusy) return;
    if ((cfgL.mpBuy !== 1 || c.paused) && !books.mpAny(cfgL)) return;
    for (const [k, t] of mpDone) if (t.t < now) mpDone.delete(k);
    try { await mpLogKeep(now); } catch { }
    // MC 2026-11-22 Mitchell: one popped up purple and it did not buy, and nothing said why. The glow is the browser's reading
    // and the buy is the tracker's own, taken on its own prices and then on the real order book, so they can disagree by a
    // hair. Every look now leaves its answer on the scanner row (mpWhy, mpAt) and the page shows it beside the purple tag.
    const W = out.filter(s => s.leader && s.lask != null && s.strike > 0); let reads = 0; const no = (s, why) => { s.mpWhy = why; s.mpAt = Date.now(); try { mpNote(s, why); } catch { } };
    for (const s of W) {
      const left = (s.close - now) / 60000, el = now - s.open; if (left < 2 || left > 13) continue; if (!fast && el > 285000 && el < 345000) { no(s, 'waiting out the trade check'); continue; } if (mpDone.has(s.tk) && !(books.mpMiss(L.get(s.tk)) || books.mpMissAny(s.tk))) { no(s, mpDone.get(s.tk).why || 'already tried this market once'); continue; }   // the minute scan sits out the check's minute; the 10-second look has its own pause (fastWant)
      // MC 2026-11-22 Mitchell: purple rows that did not buy said "the tracker has not looked at it yet" when it had. A coin the
      // tracker's own price put outside the band left no note at all, and the notes were dropped each minute when the scanner
      // rows were rebuilt (tick now carries them over). A price outside the band is said only when it is close enough to
      // have glowed (80c and up), so the other coins' rows stay clean.
      if (!(s.lask >= 0.85 && s.lask < 0.965 - 1e-9)) { if (s.lask >= 0.8) no(s, `the tracker has it at ${(s.lask * 100).toFixed(1)}c, outside 85c to 96.5c`); continue; }
      const same = W.filter(o => o.close === s.close && o.leader === s.leader).length; if (same < 7) { no(s, `only ${same} of ${W.filter(o => o.close === s.close).length} coins lean its way on the tracker's prices`); continue; }
      const series = liveSeries().find(x => coin(x) === s.coin) || null, p = L.get(s.tk);
      const mainFull = books.mpFull(L, cfgL, s.close, s.tk); let mainWants = !!series && !c.paused && mpOk(cfgL, s.coin, now) && !mainFull && (!p || !!p.skipped || books.mpMiss(p)), bkWants = books.mpOpen(s.tk, s.coin, now, cfgL, mpOk, s.close); if (!mainWants && !bkWants) { no(s, mainFull && cfgL.mpBuy === 1 ? `Full Signal pick cap: Main has its ${cfgL.mpCap ?? 2} for this window (Settings, Live)` : p && !p.skipped ? 'every account that wants it already has an order in this market' : cfgL.mpBuy === 1 && c.paused ? `Main is paused by hand ${pauseText(c.pauseTo)}` : cfgL.mpBuy === 1 && offAt(cfgL, now, etHour) ? 'this half hour is switched off in the live schedule (Settings, Live)' : cfgL.mpBuy === 1 && !series ? 'this coin is not in the live coin list' : 'no account wants it'); continue; }
      // a 10-second look takes its own reading (the minute scan's can be most of a minute old), one a coin every 8 seconds at most
      let v = !fast && s.pbV && s.pbSide === s.leader ? s.pbV : null; if (!v) { const m = mpRead.get(s.tk + s.leader); if (m && now - m.at < 8000) v = m.v; else { if (++reads > (fast ? 4 : 6)) break; v = await volAt(s.coin, s.strike, s.leader).catch(() => null); mpRead.set(s.tk + s.leader, { at: now, v }); if (mpRead.size > 40) mpRead.clear(); } }
      if (!v || v.src === 'stale' || v.z == null) { no(s, 'no fresh price reading for this coin'); continue; } if (v.z < MPZ - 1e-9) { no(s, `cushion ${v.z} on the tracker's reading, needs ${MPZ}`); continue; } if (!(v.lk > 0)) { no(s, 'likely line is against it on the tracker\'s reading'); continue; }
      // MC 2026-11-23 Mitchell: a Full Signal pick buy needs a cushion of 1.2, not 1, on every account (MPZ, the page's KXMPZ is the
      // same number so the purple glow and the buy agree). On the 90 days of Edge data at $35 a buy: 1.0 gave 3,475 buys, 94.0%
      // won, $0.72 a trade; 1.2 gave 3,374, 94.3%, $0.80, and both halves of the period were better. 1.1 changed nothing and
      // 1.5 cut a sixth of the buys for the same pay a trade. An account's before-the-check setting under 1.2 now acts as 1.2.
      // MC 2026-11-22 Mitchell, after the first Full Signal pick loss (BTC bought with 12 minutes left, lost by $5.87): a setting for
      // the cushion a Full Signal pick needs when it is bought before the trade check, 1.3 unless changed (he said 1.5, then 1.3).
      // Each account has its own (mpPreZ), so one may take a buy another passes on. From the trade check on the rule's own
      // cushion applies as before (1 then, 1.2 from Nov 23). A 94-day backtest of 1.3 early changed 13 buys in 6,227, so this is a guard, not an edge.
      // MC 2026-11-23 the owner moved his own to 2 after a night of watching it and asked for 2 to be the start for everyone.
      // MC 2026-11-24 Mitchell, after SOL NO was bought with 3 minutes left at 93c and lost by 0.004% on all four accounts: two
      // time limits on a Full Signal pick, each account its own. mpEnd, no buy with fewer minutes left than this (4 unless changed):
      // the 90 days of Edge data have no buy that late at all, so it was never tested, and at 93c it risks $49 to make $3.50.
      // mpAfter, after the trade check no buy until this many minutes are left (8 unless changed, 10 is no wait): buys at 8 to
      // 9 minutes left made $0.35 a trade in the backtest against $2.47 to $2.72 either side, and live they were 26 of 32
      // markets won where 6 to 7 minutes was 26 of 28. Dropping them costs about $1 a day in the backtest.
      const okT = cfg => left >= (cfg.mpEnd ?? 4) && !(left < 10 && left >= (cfg.mpAfter ?? 8));
      // MC 2026-11-24 Mitchell, watching BNB and XRP bought 3 minutes into a window on the opening drop and then drift back to
      // their targets: the early cushion went to 2.5 for an hour and back to 2 (note in load()), and there is a switch to buy no Full Signal pick before the trade check
      // at all (mpNoPre, off unless turned on, each account its own). In the backtest the early buys are the best stretch
      // (95.9% won, $2.72 a trade); live so far they are 12 of 15 markets, so the switch is his call and not the default.
      const nw = newsAt(s.close), okN = cfg => !nw || cfg.mpNews === 0;
      const pre = left > 10, okZ = cfg => !pre || (cfg.mpNoPre !== 1 && v.z >= (cfg.mpPreZ ?? 2) - 1e-9), mpOkZ = (cfg, cn, t) => mpOk(cfg, cn, t) && okZ(cfg) && okT(cfg) && okN(cfg);
      { const mw = mainWants && okT(cfgL), bw = books.mpOpen(s.tk, s.coin, now, cfgL, mpOkZ, s.close); if (!mw && !bw && okZ(cfgL)) { no(s, left < (cfgL.mpEnd ?? 4) ? `${left.toFixed(1)} minutes left, Full Signal picks stop at ${cfgL.mpEnd ?? 4} (Settings, Live)` : `after the trade check Full Signal picks wait until ${cfgL.mpAfter ?? 8} minutes are left (Settings, Live)`); continue; } if (!pre) mainWants = mw; }
      if (pre) { const mw = mainWants && okZ(cfgL), bw = books.mpOpen(s.tk, s.coin, now, cfgL, mpOkZ, s.close); if (!mw && !bw) { no(s, cfgL.mpNoPre === 1 ? 'no Full Signal picks before the trade check (Settings, Live); it is looked at again after' : `cushion ${v.z} before the trade check, needs ${cfgL.mpPreZ ?? 2} (it is looked at again after the check)`); continue; } mainWants = mw; }
      // the release blackout (newsAt, note at NEWS): Main and the books each by their own switch
      if (nw) { const mw = mainWants && okN(cfgL), bw = books.mpOpen(s.tk, s.coin, now, cfgL, mpOkZ, s.close); if (!mw && !bw) { const [x, y] = newsSpan(nw); no(s, `${NEWS_NAME[nw[1]]} comes out at ${etHm(nw[0])} ET, so Full Signal picks sit out ${etHm(x)} to ${etHm(y)} (Settings, Live)`); continue; } mainWants = mw; }
      const edge = a => hcEdge({ ask: a, z: v.z, dp: v.dp ?? null, pv: v.pv ?? null, spr: s.ya != null && s.yb != null ? (s.ya - s.yb) * 100 : null, left });
      // each account's own Check bar (mpEdge), on the tracker's reading here and again on the real offer below
      // MC 2026-11-26 Mitchell asked how to cut losses and keep the profit. On his own 107 Full Signal picks (Nov 22 to 25) a
      // cushion under 2 won 81% and 2 or more won 95%, and the ones under 88c lost money live and in both halves of the 98-day
      // backtest. Each account now has its own cushion floor (mpZ, 1.3 to 3) and price floor (mpMin, 85c to 94c). They ship at
      // 1.3 and 85c, which is what every account had, so nothing changes until one is moved. Tested with the Check bar, so an
      // account with a higher floor passes a pick the others still take. Tried and left out: a straightness floor (the backtest
      // liked 0.7 and up, the live picks did not) and selling when the cushion or price falls (16 versions, all lost money).
      // MC 2026-11-26 Mitchell, the same day: "there's no max setting here for price, add that and default it to 96 for all". mpMax,
      // 90c to 96.5c, each account's own. An account that never set it buys up to 96c (MPX); the rule's own band still ends at 96.5c.
      // MC 2026-11-30 Mitchell, on a SOL Full Signal pick that lost with "swing -2.7 in 30 min" on its chip: "should we factor in
      // swing too? or would that trade a lot less", then "yes add it and default -2.5 for all". mpDp, each account's own: a pick
      // is passed when the coin was that many usual moves or more on the wrong side of its target at any point in the last 30
      // minutes (v.dp, the reading Claude's pick has always cut at -2). Kept as a plain number, 2.5 means -2.5; 0 switches it off.
      // His own picks Nov 3 to 29: 13 trades in 6 markets past -2.5, 4 of the 6 lost, -$280. 97 days of history (3,316 picks
      // by price, cushion and 7 of 9): past -2.5 was 6% of picks and lost in both halves; -2.5 to -2 won 98%, so the line is
      // -2.5 and not Claude's pick's -2. On for every account at his say-so, unlike the usual off by default.
      // MC 2026-12-08 Mitchell, on a SOL Full Signal pick that lost in all six accounts with its likely line 0.47% clear: "add a
      // setting for all users on full signal picks to also default .6 likely line". The trade check's likely line floor (chkLk) only
      // covered Claude's pick. mpLk, each account's own, in percent: a pick is passed when the likely line lands less than that
      // far on the winning side of the target, or has no reading. His own picks at 8 minutes or less, Nov 16 to Dec 8: under
      // 0.6% clear 59 trades won 88%, -$423 over the accounts; 0.6% and up 54 trades won 98%, +$583; 7 of the 8 losses sat
      // between 0.39% and 0.51%. Tested first and dropped the same evening: a least lead in percent (the smallest leads won most).
      // On at 0.6 for every account at his say-so; 0 switches it off.
      const lBar = cfg => Math.max(0, +(cfg.mpLk ?? MPLK) || 0), okL = cfg => !(lBar(cfg) > 0) || (v.lk != null && v.lk >= lBar(cfg) / 100 - 1e-12);
      const dBar = cfg => cfg.mpDp ?? MPD, okD = cfg => !(dBar(cfg) > 0) || v.dp == null || v.dp > -dBar(cfg) + 1e-9;
      const eBar = cfg => cfg.mpEdge ?? MPE, zBar = cfg => cfg.mpZ ?? MPZ, pBar = cfg => cfg.mpMin ?? 0.85, tBar = cfg => cfg.mpMax ?? MPX, okE = (cfg, a) => edge(a) >= eBar(cfg) - 1e-9 && v.z >= zBar(cfg) - 1e-9 && okD(cfg) && okL(cfg) && a >= pBar(cfg) - 1e-9 && a <= tBar(cfg) + 1e-9, mpOkE = a => (cfg, cn, t) => mpOkZ(cfg, cn, t) && okE(cfg, a);
      const whyE = a => a > tBar(cfgL) + 1e-9 ? `${(a * 100).toFixed(1)}c is over your Full Signal top price of ${+(tBar(cfgL) * 100).toFixed(1)}c (Settings, Live)` : a < pBar(cfgL) - 1e-9 ? `${(a * 100).toFixed(1)}c is under your Full Signal price floor of ${Math.round(pBar(cfgL) * 100)}c (Settings, Live)` : v.z < zBar(cfgL) - 1e-9 ? `cushion ${v.z}, your Full Signal picks need ${zBar(cfgL)} (Settings, Live)` : !okD(cfgL) ? `it swung ${(+v.dp).toFixed(1)} moves onto the wrong side in the last 30 minutes, past your Full Signal limit of -${dBar(cfgL)} (Settings, Live)` : !okL(cfgL) ? (v.lk == null ? `no likely line reading yet, and your Full Signal picks want it ${lBar(cfgL)}% clear (Settings, Live)` : `the likely line is ${(v.lk * 100).toFixed(2)}% clear, your Full Signal picks need ${lBar(cfgL)}% (Settings, Live)`) : null;
      { const mw = mainWants && okE(cfgL, s.lask), bw = books.mpOpen(s.tk, s.coin, now, cfgL, mpOkE(s.lask), s.close); if (!mw && !bw) { no(s, whyE(s.lask) || `check ${edge(s.lask) >= 0 ? '+' : ''}${edge(s.lask).toFixed(1)}c on the tracker's reading, needs +${eBar(cfgL)}c (Settings, Live)`); continue; } mainWants = mw; }
      const b = book(await get(`/markets/${s.tk}/orderbook`)), asks = s.leader === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0]?.[0]; if (ask == null) { no(s, 'nothing on offer in the order book'); continue; }
      if (!(ask >= 0.85 && ask < 0.965 - 1e-9)) { no(s, `the real offer is ${(ask * 100).toFixed(1)}c, outside 85c to 96.5c`); continue; } { const mw = mainWants && okE(cfgL, ask), bw = books.mpOpen(s.tk, s.coin, now, cfgL, mpOkE(ask), s.close); if (!mw && !bw) { no(s, whyE(ask) || `at the real offer of ${(ask * 100).toFixed(1)}c the check is ${edge(ask).toFixed(1)}c, needs +${eBar(cfgL)}c`); continue; } mainWants = mw; }   // the real ask moved it out of the rule: look again next minute
      mpDone.set(s.tk, { t: s.close + 60000, why: 'order sent' }); no(s, 'order sent');
      const avgN = walk(asks, BOOK_N), ser = series || scanSeries().find(x => coin(x) === s.coin);
      const r = { lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]), ticker: s.tk, late: 1, mp: 1, series: ser, at: Date.now(), close: s.close, left: +left.toFixed(2), side: s.leader, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: s.strike, title: rec.get(s.tk)?.title || null, ya: b.yesAsks[0]?.[0] ?? null, na: b.noAsks[0]?.[0] ?? null, depth: asks.reduce((q0, x) => q0 + x[1], 0), vol: v, src: 'cloud' };
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Full Signal pick: ${v.z} moves clear, ${same} of ${W.filter(o => o.close === s.close).length} on its side, edge +${edge(ask).toFixed(1)}c, ${left.toFixed(1)} min left`);
      const sends = [], missed = [];
      // a row Kalshi answered with nothing filled is tried again here on this look's fresh reading (books.js mpMiss, two more at most)
      if (mainWants) { const prev = L.get(s.tk), re = books.mpMiss(prev); if (!prev || prev.skipped || re) { if (prev) L.delete(s.tk);
        try { await onRule(re ? { ...r, cidx: '-m' + ((prev.mpTry || 0) + 1) } : r, MPL, sends, missed); } catch (e) { fail('Full Signal pick order error: ' + e.message); }
        const x = L.get(s.tk); if (!x) { if (prev) L.set(s.tk, prev); } else { x.late = 1; x.mp = 1; if (re) x.mpTry = (prev.mpTry || 0) + 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveL(x); } } }
      await Promise.all([Promise.all(sends.map(f => f().catch(e => fail('Full Signal pick order error: ' + e.message)))), books.onLate(r, now, MPL, cfgL, cfg => mpOkE(ask)(cfg, s.coin, now), cfg => coldSet(now, cfg), missed, '*').catch(e => say('books error: ' + e.message))]);
      try { await missCheck(missed); } catch (e) { say('miss check error: ' + e.message); }
      // MC 2026-11-22 the first Full Signal pick loss could not be checked against the rule. The export showed cushion 1.13 for a buy
      // that needed the check at +1c, and several earlier wins showed a cushion under 1. The reading on the export was the
      // market's own record (taken at the trade check or the later watch), not the one this look bought on, and the
      // sub accounts' rows kept no reading at all. Every row this buy made now keeps the look's own reading (vol, fl) and
      // the check's edge at the real offer (mpE), so the Trades story and the CSV show what the buy was decided on.
      { const vp = volPick(v), fl = flOf(r, v), e = +edge(ask).toFixed(2), mark = x => { if (!x || x.skipped || x.strat !== 'mp') return false; x.vol = vp; if (fl) x.fl = fl; x.mpE = e; if (x.strike == null && s.strike > 0) x.strike = s.strike; return true; };
        const x = L.get(s.tk); if (mark(x)) saveL(x); for (const y of books.rowsOf(s.tk)) if (mark(y)) books.saveAny(y); }
      resv = 0; viewDirty = true;
      { const x = L.get(s.tk); no(s, x?.skipped ? 'not bought: ' + x.skipped : x?.fill > 0 ? `bought ${x.fill} at ${(x.px * 100).toFixed(1)}c` : x?.err ? 'order refused: ' + x.err : x ? 'order sent, nothing filled' : mainWants ? 'no order went out' : 'sent for the subaccounts'); mpDone.get(s.tk).why = s.mpWhy; }
    }
  }
  // MC 2026-11-22 Mitchell: once a minute is not often enough. While "Buy Full Signal picks" is on for any account the tracker now
  // looks every 10 seconds: one request refreshes Kalshi's prices for the nine markets, then the same rule and the same buy as
  // the minute look, on a reading taken then. It eases off around the trade check (from 45 seconds before it to 30 after), when
  // the check takes its own Coinbase readings and sends the playbook's orders, and it does nothing outside 13 to 2 minutes
  // left. With the setting off there is nothing for the tracker to do faster: the glow is worked out in the browser, and the
  // page already asks for fresh Kalshi prices while it is open (scanQuick, every 10 seconds now).
  // MC 2026-11-25 Mitchell asked to run Claude's pick with later buys, Full Signal picks and the BTC catch-up together on paper,
  // with the Full Signal picks using his live settings. Full Signal only ever bought live, so paper had no record of it. With the
  // paper switch on (fsPaper, off unless turned on) this logs the pick paper would have bought: the same rule as mpLive1, read
  // off Main's live settings as they stand (Check bar, picks a window, early buys and their cushion, the wait after the check,
  // the last minute, the release blackout), priced at the real order book for paper's size. One a market, never one the paper
  // book already holds. It looks once a minute, and every 10 seconds while live is looking too, on the reading live just
  // took (it takes none of its own then, so Coinbase is asked no more often). The paper book takes these rows as later buys
  // (kalshiView); a market the playbook took at the trade check keeps the playbook's buy.
  // MC 2026-12-14 turning early buys on or off for paper did not change the past record ("it doesnt change the past analytics like
  // it does for other settings"). Paper only ever logged the picks its settings let through, so with early buys off there were
  // no early picks on record to bring back. Early picks are now logged either way, down to a 1.5 cushion: one the settings of
  // the moment would not have taken is marked lo and stays out of the book until the early settings allow it (fsKeep). A market
  // can hold an early lo row and the later pick the settings did take; the book uses the first one the settings allow.
  // Picks from before today are still missing: nothing was written down for them.
  const fsKeep = (r, c) => !(r.left != null && r.left > 10 && (c.mpNoPre === 1 || (r.z != null && r.z < (c.mpPreZ ?? 2) - 1e-9)));
  const fsOne = rows => { const seen = new Set(); return [...rows].sort((a, b) => a.at - b.at).filter(r => !seen.has(r.tk) && seen.add(r.tk)); };
  const fsC = () => { const o = { ...(cfgL || {}) }; for (const k of FS_KEYS) if (cfgP[k] != null) o[k] = cfgP[k]; return o; };
  async function fsPaper(out, now, fast = false) {
    if (cfgP.fsPaper !== 1) return; const c = fsC(), W = out.filter(s => s.leader && s.lask != null && s.strike > 0), mine = new Set(activeSeries().map(coin)); let reads = 0;
    for (const s of W) { const left = (s.close - now) / 60000, el = now - s.open; if (left < 2 || left > 13 || (!fast && el > 285000 && el < 345000)) continue;
      const had = fRows.filter(r => r.tk === s.tk); if (!mine.has(s.coin) || had.some(r => !r.lo) || (left > 10 && had.length) || !(s.lask >= 0.85 && s.lask < 0.965 - 1e-9)) continue;
      if (W.filter(o => o.close === s.close && o.leader === s.leader).length < 7) continue;
      if (fRows.filter(r => r.close === s.close && !r.lo).length >= (c.mpCap ?? 2)) break;
      if ((pnT || []).some(t => t.mk === s.tk && !t.capped) || (cfgP.bcPaper === 1 && bRows.some(r => r.tk === s.tk && bcEff(r, cfgP))) || (cfgP.scPaper === 1 && sRows.some(r => r.tk === s.tk))) continue;
      if (left < (c.mpEnd ?? 4) || (left < 10 && left >= (c.mpAfter ?? 8)) || (newsAt(s.close) && c.mpNews !== 0)) continue;
      if (left > 10 && fRows.filter(r => r.close === s.close).length >= (c.mpCap ?? 2)) continue;   // early picks, kept or only on record, stay inside the window's cap
      let v = null; { const m = mpRead.get(s.tk + s.leader); if (m && now - m.at < 8000) v = m.v; else { if (fast || ++reads > 4) continue; v = await volAt(s.coin, s.strike, s.leader).catch(() => null); mpRead.set(s.tk + s.leader, { at: now, v }); } }
      if (!v || v.src === 'stale' || v.z == null || v.z < (c.mpZ ?? MPZ) - 1e-9 || ((c.mpDp ?? MPD) > 0 && v.dp != null && v.dp <= -(c.mpDp ?? MPD)) || !(v.lk > 0) || ((c.mpLk ?? MPLK) > 0 && v.lk < (c.mpLk ?? MPLK) / 100 - 1e-12) || (left > 10 && v.z < Math.min(c.mpPreZ ?? 2, 1.5) - 1e-9)) continue;
      const lo = left > 10 && (c.mpNoPre === 1 || v.z < (c.mpPreZ ?? 2) - 1e-9) ? 1 : 0;
      const edge = a => hcEdge({ ask: a, z: v.z, dp: v.dp ?? null, pv: v.pv ?? null, spr: s.ya != null && s.yb != null ? (s.ya - s.yb) * 100 : null, left }), bar = (c.mpEdge ?? MPE) - 1e-9; if (edge(s.lask) < bar) continue;
      // MC 2026-12-14 live bought a ZEC Full Signal pick on six accounts (93.5c to 94.5c) and paper logged nothing: paper reads the
      // order book right after live's orders, and by then live had bought the cheap offers, so the price paper saw failed the Check.
      // When Main has just filled this pick (the last 20 seconds), paper takes the price Main read and prices itself at Main's
      // fill, whichever is higher, with its own settings still deciding. Otherwise it reads the book as before.
      const lx = L.get(s.tk), lvJust = lx && lx.strat === 'mp' && !lx.hand && lx.side === s.leader && lx.fill > 0 && lx.px > 0 && lx.ask > 0 && now - lx.at < 20000 ? lx : null;
      let asks = [], ask = null, a = null, n = 0;
      if (lvJust) { ask = lvJust.ask; a = Math.max(lvJust.ask, lvJust.px); n = Math.floor((cfgP.sizeUsd || 50) / a); }
      else { const b = book(await get(`/markets/${s.tk}/orderbook`)); asks = s.leader === 'yes' ? b.yesAsks : b.noAsks; ask = asks[0]?.[0]; }
      if (ask == null || !(ask >= (c.mpMin ?? 0.85) - 1e-9 && ask < 0.965 - 1e-9 && ask <= (c.mpMax ?? MPX) + 1e-9) || edge(ask) < bar) continue;
      if (!lvJust) { n = Math.floor((cfgP.sizeUsd || 50) / ask); a = walk(asks, n); } if (a == null || !(n > 0)) continue;
      fRows.push({ tk: s.tk, c: s.coin, at: now, close: s.close, side: s.leader, strike: s.strike, ask, px: +a.toFixed(4), n, z: v.z, lk: v.lk ?? null, mg: v.margin ?? null, e: +edge(ask).toFixed(2), left: +left.toFixed(1), ...(lo ? { lo: 1 } : {}), lad: asks.slice(0, 10).map(([p0, q0]) => [Math.round(p0 * 1000), Math.round(q0)]) }); fSave(etDay(s.close)); viewDirty = true;
      say(`${s.tk} ${s.leader.toUpperCase()} at ${(ask * 100).toFixed(1)}c <- Full Signal pick on paper: ${v.z} moves clear, check +${edge(ask).toFixed(1)}c, ${left.toFixed(1)} min left`); }
  }
  const fastMp = now => { if (!mpWanted() || !scan.length) return false; const s = scan.find(x => x.close > now); if (!s) return false; const left = (s.close - now) / 60000, el = now - s.open; return left <= 13.2 && left >= 1.9 && !(el > 255000 && el < 330000); };
  // MC 2026-12-29 BTC catch-up's own minute (8.5 to 7.5 left) is looked at every 10 seconds too, whoever has Full Signal on: the log keeps the 10-second pick either way (note at bcBase)
  const fastBc = now => { const s = scan.find(x => x.coin === 'BTC' && x.close > now); if (!s) return false; const left = (s.close - now) / 60000; return left <= 8.55 && left >= 7.45; };
  // MC 2026-12-31 Mitchell: "i want the high end and low end sell extremely accurately and not miss because of seconds ... we could miss a sell
  // early and take a big loss", then "go ahead" to a test that sells nothing. The low-end sell looks once a minute and the
  // high-end sell once a market, so a move that starts just after a look waits up to a minute. Before any real sale hangs on
  // a faster look it has to show it is worth it: the every-minute high-end look tried on 265 trades sold 46 winners for -$33
  // and caught no loser. So this is the same two tests run every 10 seconds on the markets Main holds, written down only.
  // Low end: the cushion for the time left (one Coinbase price, the trade's own one-minute move) under lagZ with our side
  // still bid at lagPx or more, in the real sell's own span (55 s after the trade check to 45 s before the close). High end:
  // our side's mid at 98.5c or more with the 10-minute cushion under exitZ, on a market 85c or more at the check, at any look
  // in that span (the row keeps the time left, so looks outside the real sell's 5-minute slot can be told apart). Prices are
  // the 10-second quote (bid and ask), not the full order book the real sells read before they send, and the high end's
  // cushion uses the trade's saved one-minute move where the real one takes a new reading. The first time each test is met
  // on a market it is kept (kshadow, last 800) with the bid; shView scores it once the market settles against holding to the
  // close and against what the account really did. Main's settings, Main's holdings. Nothing is sold and no order is sent.
  const SH_MAX = 800; let shRows = null, shBusy = false;
  const shLoad = async () => { if (!shRows) { try { shRows = (await kv.get('kshadow')) || []; } catch { shRows = []; } } return shRows; };
  const shOn = () => lagOn(cfgL) || Number(cfgL?.exitZ) > 0;
  const shHeld = now => { const out = []; for (const x of L.values()) { if (!(x.fill > 0) || x.result || x.sold || !(x.close - now >= 45000) || x.close - now > 580000 || now - x.at < 15000) continue; const r = rec.get(x.tk); if (r && !r.result && r.side === x.side && r.strike > 0 && r.vol?.sigma > 0 && now - r.at >= 55000) out.push([r, x]); } return out; };
  const shWant = now => { if (!shOn() || !scan.length) return false; if (!shRows) { shLoad(); return false; } return shHeld(now).some(([r]) => !(shRows.some(q => q.tk === r.ticker && q.k === 'lo') && shRows.some(q => q.tk === r.ticker && q.k === 'hi'))); };
  async function shadowSell(now) { if (shBusy) return; shBusy = true;
    try { const R = await shLoad(), has = (tk, k) => R.some(q => q.tk === tk && q.k === k), byCoin = {}; let ch = false;
      for (const h of shHeld(now)) if (!(has(h[0].ticker, 'lo') && has(h[0].ticker, 'hi'))) (byCoin[coin(h[0].series)] ||= []).push(h);
      for (const [c, list] of Object.entries(byCoin)) { const px = await lagSpot(c); if (!(px > 0)) continue;
        for (const [r, x] of list) { const q = scan.find(z => z.tk === r.ticker), t = Date.now(); if (!q || !q.q || t - q.q > 12000) continue;   // only off a quote read in the last 12 seconds
          const bid = r.side === 'yes' ? q.yb : q.ya == null ? null : +(1 - q.ya).toFixed(4), ask = r.side === 'yes' ? q.ya : q.yb == null ? null : +(1 - q.yb).toFixed(4); if (!(bid > 0)) continue;
          const left = (r.close - t) / 60000; if (!(left > 0.5)) continue;
          const m = (r.side === 'yes' ? px - r.strike : r.strike - px) / r.strike, zl = +(m / (r.vol.sigma * Math.sqrt(left))).toFixed(2), z10 = +(m / (r.vol.sigma * Math.sqrt(10))).toFixed(2), mid = ask == null ? bid : +((bid + ask) / 2).toFixed(4);
          const add = (k, z) => { R.push({ tk: r.ticker, c, side: r.side, k, at: t, close: r.close, left: +left.toFixed(2), bid, mid, z, fill: x.fill, cost: x.cost ?? null }); ch = true; say(`test only, nothing sold: ${k === 'lo' ? 'low-end' : 'high-end'} sell met on a 10-second look, ${r.ticker} ${r.side.toUpperCase()}, our side bid ${(bid * 100).toFixed(1)}c, cushion ${z}, ${left.toFixed(1)} min left`); };
          if (!has(r.ticker, 'lo') && lagHit(cfgL, bid, zl)) add('lo', zl);
          if (!has(r.ticker, 'hi') && Number(cfgL.exitZ) > 0 && r.ask >= KEEP_ASK && mid >= EXIT_MID && z10 < Number(cfgL.exitZ)) add('hi', z10); } }
      if (ch) { if (R.length > SH_MAX) R.splice(0, R.length - SH_MAX); try { await kv.put('kshadow', R); } catch { } viewDirty = true; }
    } finally { shBusy = false; } }
  const shView = () => { if (!shRows) { shLoad(); return null; } const one = k => { const A = shRows.filter(q => q.k === k), o = { n: A.length, done: 0, lost: 0, real: 0, vsHold: 0, vsReal: 0, in5: 0 };
      for (const q of A) { const res = rec.get(q.tk)?.result, x = L.get(q.tk), f = q.fill || 0, sale = f * q.bid - fee(q.bid, f); if (x?.sold) o.real++; if (q.left * 60 >= 200 && q.left * 60 <= 330) o.in5++;
        if (res !== 'yes' && res !== 'no') continue; o.done++; const won = res === q.side; if (!won) o.lost++; o.vsHold += sale - (won ? f : 0); if (x?.pnl != null && q.cost != null) o.vsReal += (sale - q.cost) - x.pnl; }
      o.vsHold = +o.vsHold.toFixed(2); o.vsReal = +o.vsReal.toFixed(2); return o; };
    return { on: shOn(), since: shRows[0]?.at || null, lo: one('lo'), hi: one('hi'), rows: shRows.slice(-40).reverse().map(q => { const res = rec.get(q.tk)?.result, x = L.get(q.tk); return { ...q, res: res === 'yes' || res === 'no' ? (res === q.side ? 1 : 0) : null, real: x?.sold ? (x.sold.why || 'sold') : null }; }) }; };
  // MC 2026-12-31 the test asked for 10-second looks of its own for an hour: every one was another Kalshi price read, and two sub accounts had
  // been told to slow down on balance reads that morning. Mitchell: "yeah i dont want to cause issues with kalshi asking to slow
  // down". It no longer wakes the tracker. It rides the 10-second looks Full Signal and BTC catch-up already make (with Full
  // Signal on that is most of a window, bar the 75 seconds around the trade check) and reads the quote they fetched, so it adds
  // no Kalshi request at all: one Coinbase price a held coin a look is all it costs.
  const fastWant = now => fastMp(now) || fastBc(now);
  // MC 2027-01-02 Mitchell: "lets do a test build of the stream to see if this could work". The stream runs in its own object (stream.js, all
  // the notes are there); this end only tells it what is on and keeps its last answer for the page. Nothing here waits on it,
  // no buy or sell reads it, and a copy without the STREAM binding skips all of it.
  let sxV = null, sxAt = 0, sxBusy = false;
  function sxPing() { const now = Date.now(); if (!env.STREAM || sxBusy || now - sxAt < 8000 || !scan.length) return; sxBusy = true; sxAt = now;
    (async () => { const h = [];
      for (const x of L.values()) { if (!(x.fill > 0) || x.result || x.sold || !(x.close > now)) continue; const r = rec.get(x.tk); if (!r || r.side !== x.side || !(r.strike > 0) || !(r.vol?.sigma > 0)) continue;
        h.push({ tk: x.tk, side: x.side, close: x.close, strike: r.strike, sigma: r.vol.sigma, ask: r.ask, at: r.at, n: x.fill, px: x.px, tot: x.fill + books.rowsOf(x.tk).reduce((q, y) => q + (y.side === x.side && !y.sold && y.fill > 0 ? y.fill : 0), 0) }); }
      const r = await env.STREAM.get(env.STREAM.idFromName('s')).fetch('https://do/', { method: 'POST', body: JSON.stringify({ cfg: { lagPx: cfgL.lagPx || 0, lagZ: cfgL.lagZ ?? 0.75, exitZ: cfgL.exitZ || 0 }, m: scan.filter(x => x.close > now).map(x => ({ tk: x.tk, coin: x.coin, close: x.close, strike: x.strike, yb: x.yb, ya: x.ya, q: x.q || 0 })), h }), signal: AbortSignal.timeout(6000) });
      sxV = await r.json(); })().catch(e => { if (sxV) sxV.why = 'not answering: ' + String(e.message || e).slice(0, 60); }).finally(() => { sxBusy = false; }); }
  // the stream's answer with each market's ending joined on: what its sales would have made against holding, and of the trades
  // held to a loss while it was listening, how many it, the 10-second test and the real sells would have got out of
  const sxView = () => { if (!env.STREAM || !sxV) return null; const resOf = tk => { const r = rec.get(tk)?.result; return r === 'yes' || r === 'no' ? r : null; }, rows = (sxV.rows || []).map(q => { const res = resOf(q.tk), won = res == null ? null : res === q.side ? 1 : 0, v = (px, got, n) => won == null || px == null ? null : +(got * px - fee(px, got) + (won ? n - got : 0) - (won ? n : 0)).toFixed(2), s10 = (shRows || []).find(x => x.tk === q.tk && x.k === q.k);
      return { ...q, res: won, d1: v(q.px, q.got, q.n), dA: v(q.pxAll, q.gotAll, q.tot), s10: s10 ? Math.round((s10.at - q.at) / 1000) : null }; });
    const one = k => { const A = rows.filter(r => r.k === k), D = A.filter(r => r.res != null); return { n: A.length, done: D.length, lost: D.filter(r => !r.res).length, d1: +D.reduce((q, r) => q + (r.d1 || 0), 0).toFixed(2), dA: +D.reduce((q, r) => q + (r.dA || 0), 0).toFixed(2), s10: A.filter(r => r.s10 != null).length }; };
    const H = Object.entries(sxV.held || {}).filter(([tk, t]) => t.sec >= 240 && resOf(tk)), lost = H.filter(([tk, t]) => resOf(tk) !== t.side), { held, rows: _, ...rest } = sxV;
    return { ...rest, lo: one('lo'), hi: one('hi'), rows: rows.slice(-30).reverse(), watched: H.length, lost: lost.length, lostS: lost.filter(([tk]) => rows.some(r => r.tk === tk)).length, lost10: lost.filter(([tk]) => (shRows || []).some(x => x.tk === tk)).length, lostR: lost.filter(([tk]) => L.get(tk)?.sold).length }; };
  let fastBusy = false, coreAt = 0, preMark = 0, preRan = 0;
  async function fastLook(now) {
    if (fastBusy || entryBusy || !fastWant(now)) return; fastBusy = true;
    try { const live = scan.filter(x => x.close > now); if (!live.length) return;
      if (now - Math.max(scanAt, sqAt) >= 7000) { sqAt = now; const j = await get(`/markets?tickers=${live.map(x => x.tk).join(',')}&limit=${live.length + 5}`), M = new Map((j?.markets || []).map(m => [m.ticker, m]));
        for (const x of live) { const m = M.get(x.tk); if (!m) continue; const yb = d4(num(m.yes_bid_dollars ?? m.yes_bid)), ya = d4(num(m.yes_ask_dollars ?? m.yes_ask)), last = d4(num(m.last_price_dollars ?? m.last_price)); if (yb == null && ya == null) continue;
          const na = yb == null ? null : +(1 - yb).toFixed(4); x.yb = yb; x.ya = ya; x.last = last; x.leader = ya == null || na == null ? null : ya >= na ? 'yes' : 'no'; x.lask = x.leader === 'yes' ? ya : x.leader === 'no' ? na : null; x.q = Date.now(); } }
      if (fastMp(now)) { await mpLive(scan, Date.now(), true);
        try { await fsPaper(scan, Date.now(), true); } catch (e) { say('Full Signal paper log error: ' + e.message); } }
      if (fastBc(now)) { try { await bcLook(scan, Date.now(), true); } catch (e) { say('BTC catch-up log error: ' + e.message); }
        try { await bcLive(scan, Date.now(), true); } catch (e) { say('BTC catch-up buy error: ' + e.message); } }
      if (shWant(now)) { try { await shadowSell(Date.now()); } catch (e) { say('sell test error: ' + e.message); } }
      sxPing();
    } finally { fastBusy = false; }
  }
  // ---------- every minute: scanner, price paths, settlement ----------
  async function tick() {
    await load();
    const now = Date.now(), K = cfgP, out = [];
    try { compact(now); } catch (e) { console.log('compact: ' + e.message); }
    try { await gapWatch(now); } catch (e) { console.log('gap watch: ' + e.message); }
    try { await edgeFetch(now); } catch (e) { console.log('edge search: ' + e.message); }
    try { await checkFetch(now); } catch (e) { console.log('check fit: ' + e.message); }
    // a missed mark (alarm didn't fire) is caught here up to a minute late
    const mk = nextMark(now) - Q; if (now - mk < 60000 && st.lastMark < mk) { await entry(now); await msAtCheck(); }
    for (const s of activeSeries()) {
      const j = await get(`/markets?series_ticker=${s}&status=open&limit=6`);
      const ms = (j?.markets || []).map(m => ({ m, o: Date.parse(m.open_time), c: Date.parse(m.close_time) })).filter(x => x.c > now).sort((a, b) => a.c - b.c);
      const cur = ms.find(x => x.o <= now) || ms[0], nxt = ms.find(x => x.c > (cur?.c || now));
      if (!cur) continue;
      const m = cur.m, yb = d4(num(m.yes_bid_dollars ?? m.yes_bid)), ya = d4(num(m.yes_ask_dollars ?? m.yes_ask)), last = d4(num(m.last_price_dollars ?? m.last_price));
      const na = yb == null ? null : +(1 - yb).toFixed(4), det = detail(m), leader = ya == null || na == null ? null : ya >= na ? 'yes' : 'no', lask = leader === 'yes' ? ya : leader === 'no' ? na : null;
      out.push({ coin: coin(s), tk: m.ticker, open: cur.o, close: cur.c, strike: det.strike ?? null, yb, ya, last, leader, lask, next: nxt ? { tk: nxt.m.ticker, open: nxt.o, close: nxt.c } : null, taken: rec.has(m.ticker) ? (rec.get(m.ticker).ask >= K.minAsk ? 'rule' : 'skip') : null });
      const r = rec.get(m.ticker);
      mkMem.set(s, m);
      // MC 2026-11-17 on the paid plan every kept leader (60c and up) gets its minute prices, and they are saved each minute.
      // Before, the path lived in memory until the trade settled, and Cloudflare drops this object from memory between minutes
      // when nobody has the page open, so most paths held only their last minute or two.
      if (r && !r.result && (r.ask >= K.minAsk || (PAID && r.ask >= KEEP_LO))) { r.path = r.path || []; r.path.push([Math.round(now / 1000), yb, ya, last]); if (r.path.length > 40) r.path.splice(0, r.path.length - 40); if (PAID) saveRec(r); }
    }
    // MC 2026-11-18 asked: on the scanner, tell a leader that only qualifies on price from one the running playbook would buy.
    // The chart readings a playbook needs were only taken at the trade check, so before it the page could not know. Each
    // minute before the check the leaders that qualify on price now get the same Coinbase reading and the running playbook's
    // own test (live's when live is on, paper's otherwise): pb 1 = would buy, 0 = would pass (pbWhy says why), unset = no
    // reading. Not read in the last 50 seconds before the check, so these calls never compete with the check's own readings;
    // the last answer is carried over.
    try { await scanPbRead(out, now); } catch (e) { say('scanner playbook read error: ' + e.message); }
    { const was = new Map(scan.map(x => [x.tk, x])); for (const x of out) { const o = was.get(x.tk); if (o?.mpWhy && x.mpWhy == null) { x.mpWhy = o.mpWhy; x.mpAt = o.mpAt; } } }   // keep the Full Signal pick look's last answer on the row
    scan = out; scanAt = now; sxPing();
    try { await mpLive(out, now); } catch (e) { say('Full Signal pick buy error: ' + e.message); }
    try { await fsPaper(out, now); } catch (e) { say('Full Signal paper log error: ' + e.message); }
    try { await bcLook(out, now); } catch (e) { say('BTC catch-up log error: ' + e.message); }
    try { await bcLook2(out, now); } catch (e) { say('BTC catch-up second look error: ' + e.message); }
    try { await scLive(out, now); } catch (e) { say('Strong cushion buy error: ' + e.message); }
    try { await bcLive(out, now); } catch (e) { say('BTC catch-up buy error: ' + e.message); }
    try { await ebLive(out, now); } catch (e) { say('Early pick buy error: ' + e.message); }
    try { await ebLook(out, now); } catch (e) { say('Early pick log error: ' + e.message); }
    try { await hlLive(out, now); } catch (e) { say('Price held buy error: ' + e.message); }
    try { await hlLook(out, now); } catch (e) { say('Price held log error: ' + e.message); }
    try { await llLook(out, now); } catch (e) { say('Late lock error: ' + e.message); }
    try { await scLook(out, now); } catch (e) { say('Strong cushion log error: ' + e.message); }
    try { await msLive(out, now); } catch (e) { say('Market sweep buy error: ' + e.message); }
    try { await msLook(out, now); } catch (e) { say('Market sweep log error: ' + e.message); }
    try { await rcLook(out, now); } catch (e) { say('Reading charts log error: ' + e.message); }
    try { await l2Look(out, now); } catch (e) { say('Learned v2 log error: ' + e.message); }
    // MC 2026-11-14 the path capture and the volatility repair stand aside from 7 to 3 minutes before each close, when the trend
    // check reads Coinbase (they were using up Coinbase's allowance and the trend check got 429s on most coins)
    const toClose = Q - (now % Q);
    if (now - mk > 150000 && nextMark(now) - now > 90000) { const cbOk = toClose > 420000 || toClose < 180000;
      if (cbOk) try { await trendFill(now, PAID ? 600 : 60); } catch (e) { say('trend fill error: ' + e.message); }
      if (cbOk) try { await pathFill(now); } catch (e) { console.log('path fill error: ' + e.message); }
      try { await gapFill(now); } catch (e) { say('gap fill error: ' + e.message); }
      try { await moneySync(now); } catch (e) { console.log('money sync error: ' + e.message); }
      if (cbOk) try { await volRepair(now, PAID ? 400 : 40); } catch (e) { say('repair error: ' + e.message); } }
    await settleSome(now, false);
    try { await lsSettle(now); } catch (e) { say('last look settle error: ' + e.message); }
    // MC 2026-12-16 audit item 7: the Kalshi API tier and limits were read only when the button was pressed (last Nov 30). Read once
    // a day on their own now; failures leave the old reading and try again the next day.
    if (hasKeys() && now - (apiV?.at || 0) > 86400000 && now - (apiTry || 0) > 3600000) { apiTry = now; try { const [l, v] = await Promise.all([kreq('GET', '/account/limits'), kreq('GET', '/account/api_usage_level/volume_progress')]); if (l?.ok) { const o = { at: now, ok: true, limits: l.j, err: null, vol: v?.ok ? (v.j?.volume_progress || [])[0] || null : apiV?.vol || null }; await kv.put('kapi', o); apiV = o; } } catch (e) { say('api tier read error: ' + e.message); } }
    try { await dipFill(now); } catch (e) { say('dip lab error: ' + e.message); }
    try { await scFill(now); } catch (e) { say('strong cushion lab error: ' + e.message); }
    try { await xSettle(now); } catch (e) { say('early/late lab settle error: ' + e.message); }
    try { await bSettle(now); } catch (e) { say('BTC catch-up settle error: ' + e.message); }
    try { await trendCheck(now); } catch (e) { say('trend check error: ' + e.message); }
    try { await lagCheck(now); } catch (e) { say('lag sell error: ' + e.message); }
    try { cbWarm(now); } catch { }   // MC 2026-12-23 Coinbase's minutes for all nine coins, asked just before the trade check
    try { await minute10(now, out); } catch (e) { say('minute 10 error: ' + e.message); }
    try { await keepFill(now); } catch (e) { say('share fill error: ' + e.message); }
    try { await settle3(now); } catch (e) { say('minute 10 settle error: ' + e.message); }
    // MC 2026-11-10 was also gated on st.lastMark >= mk, which lives in memory: the object is dropped from memory between
    // minutes often enough that the second look never ran once in its first three windows. The clock alone decides now.
    if (now - mk > 70000) { try { await secondLook(now, out); } catch (e) { say('second look error: ' + e.message); } }
    try { await settle2(now); } catch (e) { say('second look settle error: ' + e.message); }
    try { await settleH(now); } catch (e) { say('hand paper settle error: ' + e.message); }
    // live account upkeep
    const c = ctl();
    if (c.sellAllAt && c.sellAllAt > st.sellAllDone) { st.sellAllDone = c.sellAllAt; await kv.put('kst', { sellAllDone: st.sellAllDone }); say('LIVE sell-all requested'); try { await sellAll(); } catch (e) { fail('sell-all error: ' + e.message); } }
    if (hasKeys() && (c.enabled || now - st.balAt > 5 * 60000)) { try { await balance(); } catch (e) { fail(e.message); } }
    if (c.enabled && st.balAt) { try { await fund(c); } catch (e) { fail('funding error: ' + e.message); } }
    // a timed pause on the main account that has run out is cleared and said (request 13); buying already resumed when the time passed
    if (ctlL.pauseTo > 0 && ctlL.pauseTo <= now) { ctlL = { ...ctlL, pauseTo: 0 }; await kv.put('kctl', ctlL); say('LIVE Main: the pause ended, buying again by itself'); viewDirty = true; }
    try { await books.upkeep(now); } catch (e) { say('books upkeep error: ' + e.message); }
    // MC 2026-12-04 the main account's rows refused with a 409 "already exists": look each one up once (books.js adoptOrder)
    try { for (const x of L.values()) { if (!x.err || x.dupTried || !/409/.test(x.err) || !/already exists/i.test(x.err) || x.fill > 0 || now - (x.at || 0) > 3 * 86400000) continue; x.dupTried = 1;
        let o = null; for (const sfx of ['', '-m1', '-m2']) { o = await adoptOrder(p => kreq('GET', p), x.tk, `cr-${x.tk}${sfx}`, x.side, '&subaccount=0').catch(() => null); if (o) break; }
        if (o && o.fill_count > 0) { const fill = o.fill_count, avgYes = o.average_fill_price, px = avgYes == null ? (x.limit ?? null) : +(x.side === 'yes' ? avgYes : 1 - avgYes).toFixed(4), fees = +(fill * o.average_fee_paid).toFixed(4);
          Object.assign(x, { id: o.order_id, fill, avgYes, px, fees, cost: px == null ? null : +(fill * px + fees).toFixed(2), adopted: 1, errWas: x.err }); delete x.err; viewDirty = true; say(`LIVE ${x.tk}: the 409 order was Kalshi's after all, ${fill} filled`); }
        saveL(x); } } catch (e) { say('409 lookup error: ' + e.message); }
    try { await vault.upkeep(now); } catch (e) { say('vault upkeep error: ' + e.message); }
    const a = await state.storage.getAlarm(), want = nextAlarm(now); if (!a || a < now || a > want) await state.storage.setAlarm(want);
    await publish(true);
  }
  // MC 2026-11-08 settlement was only checked on the 1-minute cron and only once a market had been closed a full minute, so a
  // trade sat at 0:00 for 1 to 3 minutes before the totals moved. Now the alarm also wakes 15 seconds after each close with an
  // open trade and retries every 20 seconds until Kalshi posts the result (up to 10 minutes, then the cron keeps trying).
  // quick=true only looks at our trades closed in the last 10 minutes.
  // MC 2026-11-12 the dashboard was down from about 2:40 PM to 8 PM (Cloudflare's daily read limit) and every trade check in
  // between was missed. Kalshi keeps a minute-by-minute price history for each market, so a missed check can be rebuilt: the
  // quote at the 10-minutes-left mark, then the result. gapWatch notes when the tracker has been off for more than 20 minutes
  // (a heartbeat saved each tick), gapFill rebuilds one missed window a minute, away from the live trade check. Rebuilt rows
  // are marked src 'fill'. They carry the quoted price only, no order-book depth, so they are left out of Room in the book,
  // and the volatility reading comes from the usual repair pass. The first run with this code looks back two days for windows
  // with nothing recorded at all, which is how today's gap gets picked up.
  let gaps = null, beat = null, gapAt = 0, dayLogAt = 0;
  async function gapWatch(now) {
    if (gaps == null) { gaps = (await kv.get('kgaps')) || []; beat = (await kv.get('kbeat2')) ?? null;
      if (beat == null) { gaps = []; const have = new Set(); let first = Infinity; for (const m of [rec, rec3]) for (const r of m.values()) { have.add(r.close); if (r.close < first) first = r.close; }
        let run = null; for (let w = Math.ceil(Math.max(now - 48 * 3600000, first) / Q) * Q; w <= now - Q; w += Q) { if (!have.has(w)) { if (!run) run = [w - 601000, 0]; run[1] = w - 599000; } else if (run) { gaps.push(run); run = null; } } if (run) gaps.push(run);
        gaps = gaps.filter(g => g[1] - g[0] >= Q); if (gaps.length) { await kv.put('kgaps', gaps); say(`found ${gaps.length} stretch${gaps.length === 1 ? '' : 'es'} with no trade checks in the last two days; filling them in`); } } }
    if (beat != null && now - beat > 20 * 60000) { gaps.push([beat, now]); await kv.put('kgaps', gaps); say(`tracker was off for ${Math.round((now - beat) / 60000)} minutes; filling in the trade checks it missed`); }
    beat = now; await kv.put('kbeat2', now);
  }
  const cpx = o => o == null ? null : o.close_dollars != null ? +o.close_dollars : o.close != null ? o.close / 100 : null;
  async function gapFill(now) {
    if (!gaps || !gaps.length || now - gapAt < 50000) return; gapAt = now;
    // longest stretch first: a real outage runs for hours, a quiet spell where no coin reached 85c is two or three windows
    const g = gaps.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)), w = Math.ceil((g[0] + 600000) / Q) * Q;   // the first window whose trade check fell inside the gap
    if (w - 600000 > g[1] || w < now - 7 * 86400000) { gaps.splice(gaps.indexOf(g), 1); await kv.put('kgaps', gaps); return; }
    if (w > now) return;
    let n = 0; const why = { nomkt: 0, had: 0, nocandle: 0, noquote: 0, low: 0 }; let smp = '';
    for (const s of activeSeries()) {
      // MC 2026-11-12 the first version asked without a status and Kalshi sent back an empty list for every coin, so the first
      // few windows were passed over with nothing added (the heartbeat key was renamed to make the look-back run again).
      const c = w / 1000; let j = await get(`/markets?series_ticker=${s}&status=settled&min_close_ts=${c - 5}&max_close_ts=${c + 5}&limit=5`);
      if (!(j?.markets || []).length) j = await get(`/markets?series_ticker=${s}&status=closed&min_close_ts=${c - 5}&max_close_ts=${c + 5}&limit=5`);
      const m = (j?.markets || []).find(x => Date.parse(x.close_time) === w); if (!m) { why.nomkt++; if (!smp) smp = 'list ' + JSON.stringify((j?.markets || []).map(x => x.close_time)).slice(0, 120); continue; } if (rec.has(m.ticker)) { why.had++; continue; }
      const t = c - 600, k = await get(`/series/${s}/markets/${m.ticker}/candlesticks?start_ts=${t - 180}&end_ts=${t + 60}&period_interval=1`);
      const cd = (k?.candlesticks || []).filter(x => x.end_period_ts <= t).pop(); if (!cd) { why.nocandle++; if (!smp) smp = 'candles ' + JSON.stringify(k).slice(0, 200); continue; }
      const ya = cpx(cd.yes_ask), yb = cpx(cd.yes_bid); if (!(ya > 0 && ya < 1) || !(yb > 0 && yb < 1)) { why.noquote++; if (!smp) smp = 'quote ' + JSON.stringify(cd).slice(0, 260); continue; }
      const na = +(1 - yb).toFixed(4), side = ya >= na ? 'yes' : 'no', ask = side === 'yes' ? ya : na; if (ask < KEEP_LO) { why.low++; continue; }
      const r = { ticker: m.ticker, series: s, at: w - 600000, close: w, left: 10, side, ask, depthAtAsk: null, avgN: null, ...detail(m), ya, na, src: 'fill' };
      if (m.result === 'yes' || m.result === 'no') { r.result = m.result; r.won = m.result === side; r.final = fin(m); }
      rec.set(m.ticker, r); saveRec(r); n++;
    }
    if (why.nomkt === activeSeries().length && w > now - 6 * 3600000) { console.log(`gapfill ${new Date(w).toISOString()} no markets listed yet ${smp}`); return; }
    g[0] = w - 599000; await kv.put('kgaps', gaps); viewDirty = true;
    say(`filled in the ${new Date(w - 600000).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' })} ET trade check: ${n} coin${n === 1 ? '' : 's'} at 85c or more`);
    console.log(`gapfill ${new Date(w).toISOString()} added ${n} ${JSON.stringify(why)} ${smp}`);
  }
  // MC 2026-11-14 a row counts as ours for the fast settle when paper or live would take it at its price (live's band can start
  // lower than paper's), or when the live account holds it
  // MC 2026-11-26 Mitchell's screenshots a minute apart: the cash had already gone up by a win while Home still said "Settling",
  // then it said "Paying out" for cash that was already there. Two causes. A market that only a sub account held (its own
  // settings, or a hand buy) did not get the quick look for its result, so it waited for the minute run and Kalshi had paid
  // by then: it gets the quick look now. And a win's payout was awaited from whatever the balance was when the result was
  // read, even when that balance already had the money in it: paidAlready (below) checks the cash from before the close first.
  const ours = r => r.ask >= Math.min(cfgP.minAsk, cfgL?.minAsk ?? 1) || L.has(r.ticker) || books.rowsOf(r.ticker).some(x => x.fill > 0);
  async function settleSome(now, quick) {
    let k = 0, any = false;
    for (const r of rec.values()) {
      if (r.result || now < r.close + (quick ? 15000 : 60000)) continue;
      if (quick && (!ours(r) || now > r.close + 600000)) continue;
      if (++k > (PAID ? 40 : 12)) break;
      const j = await get(`/markets/${r.ticker}`), res = j?.market?.result;
      if (res !== 'yes' && res !== 'no') { if (now > r.close + 6 * 3600000) { r.result = 'void'; saveRec(r); viewDirty = true; } continue; }
      r.result = res; r.won = res === r.side; Object.assign(r, detail(j.market), { final: fin(j.market) });
      r.pnl1 = +((r.won ? 1 : 0) - r.ask - fee(r.ask, 1)).toFixed(4);
      r.pnlN = r.avgN == null ? null : +((r.won ? 1 : 0) - r.avgN - fee(r.avgN, BOOK_N) / BOOK_N).toFixed(4);
      r.path = thin(r.path); saveRec(r); viewDirty = true;
      if (r.ask >= cfgP.minAsk) say(`settled ${r.ticker}: ${r.won ? 'won' : 'LOST'}`);
      try { onSettle(r); } catch (e) { fail('settle error: ' + e.message); }
      try { books.onSettle(r); } catch (e) { say('books settle error: ' + e.message); }
      any = true;
    }
    // MC 2026-11-15 a hand buy stayed "open" on Trades after its market closed. Live positions were only ever settled through the
    // tracker's own record of the market, and a market under 85c at the trade check has no record, so a hand buy there was
    // paid by Kalshi but never closed here. Any live position (Main's or a book's) past its close with no record of its own
    // is now asked for directly, six a pass.
    { const due = new Set(); for (const x of L.values()) if (x.fill > 0 && !x.result && x.close <= now - 15000 && x.close > now - 86400000 && !(x.sold && !x.sold.cash && !x.sold.manual)) due.add(x.tk); try { for (const tk of books.dueTks(now - 15000)) due.add(tk); } catch { }
      let n = 0; for (const tk of due) { const r0 = rec.get(tk); if (r0 && !r0.result && now < r0.close + 6 * 3600000) continue; if (++n > 6) break;
        let res = r0?.result, mk = null; if (res !== 'yes' && res !== 'no') { try { const j = await get(`/markets/${tk}`); mk = j?.market || null; res = mk?.result; } catch { continue; } }
        if (mk) { const fin = kNum(mk.expiration_value); for (const x of [L.get(tk), ...books.rowsOf(tk)]) if (x) { if (x.strike == null) x.strike = kStrike(mk); x.title = x.title || mk.title || null; if (fin != null && x.final == null) x.final = fin; if (mk.result === 'yes' || mk.result === 'no') x.mr = mk.result; } }
        if (res !== 'yes' && res !== 'no') continue;
        const r = { ticker: tk, result: res }; say(`settled ${tk} (live position, no tracker record): ${res}`);
        try { onSettle(r); } catch (e) { fail('settle error: ' + e.message); } try { books.onSettle(r); } catch (e) { say('books settle error: ' + e.message); } any = true; viewDirty = true; } }
    // MC 2026-11-16 hand buys made before their rows kept the market's target have no replay under Trades; fill the target,
    // title and settled value in from the market, a few a pass, for the last week
    // MC 2026-11-18 a settled live trade's replay showed "settled at –": the value Kalshi settled on was only kept on the row when
    // the market had to be asked for directly. It is now copied from the tracker's own record when the trade settles (onSettle),
    // and a row that settled without it (Kalshi can post the result a moment before the value) is filled here afterwards.
    // MC 2026-11-22 Mitchell: the replays were gone from Trades. A live row only kept the market's target when the market had no
    // tracker record; with a record the page took the target from it, but only from a trade-check record. Full Signal picks and
    // later buys have a later-watch record, so the page found no target and drew no replay. The target is now kept on every
    // live row: copied here for rows already made, set at the buy for Full Signal picks, and the views fall back to the record.
    { for (const x of [...L.values(), ...books.allRows()]) { if (!(x.fill > 0) || x.strike != null || x.close < now - 7 * 86400000) continue; const k = rec.get(x.tk)?.strike ?? rec4?.get(x.tk)?.strike; if (k > 0) { x.strike = k; if (L.get(x.tk) === x) saveL(x); else books.saveAny(x); viewDirty = true; } } }
    { for (const x of [...L.values(), ...books.allRows()]) { if (!(x.fill > 0) || !x.result || x.final != null || x.close < now - 86400000) continue; const f = rec.get(x.tk)?.final; if (typeof f === 'number') { x.final = f; if (L.get(x.tk) === x) saveL(x); else books.saveAny(x); viewDirty = true; } }
      const need = [...L.values(), ...books.allRows()].filter(x => x.fill > 0 && x.result && x.final == null && !x.finTry && x.close > now - 86400000 && x.close < now - 120000).slice(0, 4);
      for (const x of need) { try { const j = await get(`/markets/${x.tk}`), fv = kNum(j?.market?.expiration_value), mr = j?.market?.result; for (const y of [L.get(x.tk), ...books.rowsOf(x.tk)]) if (y) { y.finTry = 1; if (fv != null && y.final == null) y.final = fv; if (mr === 'yes' || mr === 'no') y.mr = mr; if (L.get(x.tk) === y) saveL(y); else books.saveAny(y); } viewDirty = true; } catch { } } }
    { const need = [...L.values(), ...books.allRows()].filter(x => x.hand && x.strike == null && !x.metaTry && x.close > now - 7 * 86400000 && x.close < now - 60000 && !rec.get(x.tk)?.strike).slice(0, 4);
      for (const x of need) { x.metaTry = 1; try { const j = await get(`/markets/${x.tk}`), mk = j?.market; if (!mk) continue; const fin = kNum(mk.expiration_value);
          for (const y of [L.get(x.tk), ...books.rowsOf(x.tk)]) if (y && y.strike == null) { y.strike = kStrike(mk) ?? null; y.title = y.title || mk.title || null; if (fin != null) y.final = fin; if (L.get(x.tk) === y) saveL(y); else books.saveAny(y); } viewDirty = true; } catch { } } }
    if (any) { st.balAt = 0; }
    return any;
  }
  // the next wake: the next 10-minute mark, or sooner when one of our trades just closed or is still waiting on its result
  // ---------- 30 seconds before each close: what every coin's leader could be bought for ----------
  // MC 2026-11-22 Mitchell: a BNB card showed 100% winning through the last minute and Kalshi settled it lost. The page judges the
  // last minute on Coinbase's price alone; Kalshi settles on CF Benchmarks' index, an average across several exchanges, and
  // on a coin that trades thinly on Coinbase the two can sit on opposite sides of the target. Kalshi's API streams that index
  // itself (websocket channel cfbenchmarks_value: the value about once a second, a trailing 60-second average, and in the
  // last minute before each quarter hour the running average the market settles on). The tracker reads it for the 75 seconds
  // around each close, only while a page is asking, and hands it to the page (/api/kidx), which then draws and calls the last
  // minute from the index. If Kalshi refuses the feed the page stays on Coinbase and says so, and the reason shows on Live account.
  // The docs give the socket host without a path, so the known Trade API socket is tried first, then the two forms the docs
  // allow; the one that answers is remembered. Not tried again for 10 minutes after every form is refused.
  const IDX = { BTC: 'BRTI', ETH: 'ETHUSD_RTI', SOL: 'SOLUSD_RTI', XRP: 'XRPUSD_RTI', DOGE: 'DOGEUSD_RTI', BNB: 'BNBUSD_RTI', HYPE: 'HYPEUSD_RTI', ZEC: 'ZECUSD_RTI', NEAR: 'NEARUSD_RTI' }, IDXC = Object.fromEntries(Object.entries(IDX).map(([c, i]) => [i, c]));
  const IDXW = [['https://api.elections.kalshi.com/trade-api/ws/v2', '/trade-api/ws/v2'], ['https://external-api-ws.kalshi.com/trade-api/ws/v2', '/trade-api/ws/v2'], ['https://external-api-ws.kalshi.com/', '/']];
  const ix = { ws: null, st: 'off', why: null, d: {}, until: 0, retryAt: 0, cand: 0, busy: false, tick: 0, ok: 0 };
  function idxMsg(ev) {
    let j; try { j = JSON.parse(typeof ev.data === 'string' ? ev.data : new TextDecoder().decode(ev.data)); } catch { return; }
    if (j.type === 'error') { ix.why = String(j.msg?.msg || j.msg?.code || 'error').slice(0, 140); return; }
    if (j.type !== 'cfbenchmarks_value' && j.type !== 'cfbenchmarks_value_5hz') return;
    const m = j.msg || {}, c = IDXC[m.index_id]; if (!c) return; let raw = null; try { raw = typeof m.data === 'string' ? JSON.parse(m.data) : m.data; } catch { }
    const v = Number(raw?.value), t = Number(raw?.time) || Number(m.received_at) || Date.now(); if (!(v > 0)) return;
    const o = ix.d[c] || (ix.d[c] = { s: [] }), sec = Math.floor(t / 1000); o.v = v; o.t = t; o.a = Number(m.avg_60s_data?.value) || null;
    const f = m.last_60s_windowed_average_15min; if (f && Number(f.value) > 0) o.f = { v: Number(f.value), n: Number(f.window_size) || 0, q: Math.round(Number(f.window_end_ts_exclusive || t) / Q) * Q };
    if (o.s.length && o.s[o.s.length - 1][0] >= sec) o.s[o.s.length - 1][1] = v; else o.s.push([sec, v]); if (o.s.length > 150) o.s.splice(0, o.s.length - 150);
    ix.tick = Date.now(); ix.st = 'on'; ix.why = null; ix.ok = ix.tick;
    if (Date.now() > ix.until) idxClose();
  }
  function idxClose() { const w = ix.ws; ix.ws = null; if (ix.st !== 'refused') ix.st = 'off'; try { w?.close(1000, 'done'); } catch { } }
  async function idxOpen(until) {
    ix.until = Math.max(ix.until, until); if (ix.ws || ix.busy || !hasKeys() || Date.now() < ix.retryAt) return; ix.busy = true; const seen = [];
    try {
      for (let i = 0; i < IDXW.length && !ix.ws; i++) { const [url, path] = IDXW[(ix.cand + i) % IDXW.length];
        // MC 2027-01-02 AbortSignal.timeout also cut the open feed 4 seconds after it connected (found on the stream test), so it was off and on
        // through the last minute. The timer is cleared once Kalshi has answered.
        try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 4000); let r; try { r = await fetch(url, { headers: { Upgrade: 'websocket', ...(await sign('GET', path)) }, signal: ac.signal }); } finally { clearTimeout(tm); } const w = r.webSocket;
          if (!w) { seen.push(r.status); continue; }
          const t0 = Date.now(); w.accept(); ix.ws = w; ix.cand = (ix.cand + i) % IDXW.length; ix.st = 'waiting';
          w.addEventListener('message', idxMsg); w.addEventListener('close', () => { if (ix.ws === w) { ix.ws = null; if (ix.st !== 'refused') ix.st = 'off'; } }); w.addEventListener('error', () => { if (ix.ws === w) { ix.ws = null; ix.st = 'off'; } });
          w.send(JSON.stringify({ id: 1, cmd: 'subscribe', params: { channels: ['cfbenchmarks_value'], index_ids: Object.values(IDX) } }));
          setTimeout(() => { if (ix.ws === w && Date.now() >= ix.until) idxClose(); else if (ix.ws === w) setTimeout(() => { if (ix.ws === w) idxClose(); }, Math.max(1000, ix.until - Date.now())); }, Math.max(1000, ix.until - Date.now()));
          // connected but nothing in 6 seconds: the account is not let on this channel (or the reason Kalshi sent is in why)
          setTimeout(() => { if (ix.ws === w && ix.tick < t0) { ix.st = 'refused'; ix.why = ix.why || 'connected, but Kalshi sent no index values'; ix.retryAt = Date.now() + 600000; idxClose(); } }, 6000);
        } catch (e) { seen.push(String(e.message || e).slice(0, 40)); } }
      if (!ix.ws) { ix.st = 'refused'; ix.why = 'Kalshi did not open the index feed (' + seen.join(', ') + ')'; ix.retryAt = Date.now() + 600000; say('index feed: ' + ix.why); }
    } finally { ix.busy = false; }
  }
  // what the page asks for once a second in the last minute: the coins it is showing, each with its last value, Kalshi's running
  // settlement average and the last 90 one-second values
  function idxView(coins) {
    const now = Date.now(), c = Math.ceil(now / Q) * Q, left = c - now, prev = now - (c - Q);
    if (left <= 80000) idxOpen(c + 8000).catch(() => { }); else if (prev <= 8000) idxOpen(c - Q + 8000).catch(() => { });
    const out = {}; for (const k of String(coins || '').split(',').filter(x => IDX[x]).slice(0, 9)) { const o = ix.d[k]; if (o && now - o.t < 120000) out[k] = { v: o.v, t: o.t, a: o.a, f: o.f || null, s: o.s.slice(-90) }; }
    return { at: now, st: ix.st, why: ix.why, d: out };
  }
  const idxInfo = () => ({ st: ix.st, why: ix.why, ok: ix.ok || null });
  async function lastLook(now, close) {
    const one = async s => { const m = mkMem.get(s); if (!m || Date.parse(m.close_time) !== close || lsRows.some(r => r.tk === m.ticker)) return null;
      const b = book(await get(`/markets/${m.ticker}/orderbook`)), ya = b.yesAsks[0]?.[0], na = b.noAsks[0]?.[0]; if (ya == null || na == null) return null;
      const side = ya >= na ? 'yes' : 'no', asks = side === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0][0]; if (ask < LS_KEEP_LO || ask > LS_KEEP_HI) return null;
      const n = Math.floor(50 / ask), a = walk(asks, n);
      return { tk: m.ticker, s, at: Date.now(), close, side, ask, n, px: a == null ? null : +a.toFixed(4), dep: Math.round(asks.filter(x => x[0] <= LS_HI + 1e-9).reduce((q, x) => q + x[1], 0)), strike: detail(m).strike ?? null }; };
    const got = (await Promise.all(scanSeries().map(s => one(s).catch(() => null)))).filter(Boolean);
    if (got.length) { lsRows.push(...got); lsSave(etDay(close)); viewDirty = true; }
    console.log(`last look: ${got.length} leader${got.length === 1 ? '' : 's'} between ${LS_KEEP_LO * 100}c and ${LS_KEEP_HI * 100}c, ${Math.round((close - now) / 1000)}s before the close, read in ${Date.now() - now}ms`);
  }
  // the Dip buy lab's rows (labDefs dip8): each settled trade-check market is looked at once, oldest first, a few hundred a run
  let dipRows = [], dipTo = 0, dipLoaded = false;
  async function dipFill(now) {
    if (!dipLoaded) { const j = await kv.get('kdip'); if (j) { dipRows = j.rows || []; dipTo = j.to || 0; } dipLoaded = true; }
    const G = new Map(); for (const r of rec.values()) { if (r.late || !(r.close > dipTo) || r.close > now - 120000) continue; let g = G.get(r.close); if (!g) G.set(r.close, g = []); g.push(r); }
    let n = 0, to = dipTo, add = 0;
    for (const c of [...G.keys()].sort((a, b) => a - b)) {
      const g = G.get(c); if (c > now - 6 * 3600000 && g.some(r => !r.result)) break;   // not all settled yet: come back to it
      for (const r of g) { n++;
        if ((r.result !== 'yes' && r.result !== 'no') || !(r.ask >= 0.85) || !r.path?.length || !(r.strike > 0)) continue;
        const aOf = p => r.side === 'yes' ? p[2] : p[1] == null ? null : 1 - p[1];
        const h = r.path.find(p => { const left = (r.close / 1000 - p[0]) / 60, a = aOf(p); return left >= 3 && left < 9.6 && a != null && a <= r.ask - 0.08 + 1e-9 && a >= 0.5; }); if (!h) continue;
        const cp = await pathOf(r.ticker); if (!cp?.length) continue;
        const at = t => { let v = null; for (const q of cp) { if (q[0] > t) break; v = q[1]; } return v; }, l0 = at(r.path[0][0]), l1 = at(h[0]); if (l0 == null || l1 == null) continue;
        const sg = r.side === 'yes' ? 1 : -1, m0 = sg * (l0 - r.strike) / r.strike, m1 = sg * (l1 - r.strike) / r.strike; if (!(m0 > 0) || m1 / m0 < 0.8) continue;
        const a = aOf(h); dipRows.push({ tk: r.ticker, s: r.series, at: h[0] * 1000, close: r.close, side: r.side, px: +Math.min(0.99, a + 0.01).toFixed(3), a0: r.ask, d: +(r.ask - a).toFixed(3), mh: +(m1 / m0).toFixed(2), won: r.result === r.side ? 1 : 0 }); add++; }
      to = c; if (n >= 500) break; }
    if (to === dipTo) return; dipTo = to; dipRows = dipRows.filter(r => r.close > now - 120 * 86400000);
    await kv.put('kdip', { to: dipTo, rows: dipRows }); if (add) viewDirty = true;
  }
  // the Strong cushion lab's history (labDefs scl): each settled trade-check market looked at once, as dipFill does
  let scHist = [], scTo = 0, scLoaded = false;
  async function scFill(now) {
    if (!scLoaded) { const j = await kv.get('ksch'); if (j) { scHist = j.rows || []; scTo = j.to || 0; } scLoaded = true; }
    const G = new Map(); for (const r of rec.values()) { if (r.late || !(r.close > scTo) || r.close > now - 120000) continue; let g = G.get(r.close); if (!g) G.set(r.close, g = []); g.push(r); }
    let n = 0, to = scTo;
    for (const c of [...G.keys()].sort((a, b) => a - b)) {
      const g = G.get(c); if (c > now - 6 * 3600000 && g.some(r => !r.result)) break;
      for (const r of g) { n++;
        if ((r.result !== 'yes' && r.result !== 'no') || !(r.vol?.z >= SC.z - 1e-9) || !r.path?.length) continue;
        const aOf = p => r.side === 'yes' ? p[2] : p[1] == null ? null : 1 - p[1];
        const h = r.path.find(p => { const left = (r.close / 1000 - p[0]) / 60, a = aOf(p); return left <= SC.l1 + 0.1 && left >= SC.l0 && a != null && a >= SC.lo - 1e-9 && a <= SC.hi + 1e-9; }); if (!h) continue;
        scHist.push({ tk: r.ticker, s: r.series, at: h[0] * 1000, close: r.close, side: r.side, px: +Math.min(0.99, aOf(h) + 0.01).toFixed(3), z: r.vol.z, won: r.result === r.side ? 1 : 0 }); }
      to = c; if (n >= 3000) break; }
    if (to === scTo) return; scTo = to; scHist = scHist.filter(r => r.close > now - 120 * 86400000);
    await kv.put('ksch', { to: scTo, rows: scHist }); viewDirty = true;
  }
  async function lsSettle(now) {
    let k = 0; const days = new Set();
    for (const r of lsRows) { if (r.res || now < r.close + 30000) continue;
      let res = rec.get(r.tk)?.result; if (!res) { if (++k > (PAID ? 9 : 3)) break; try { res = (await get(`/markets/${r.tk}`))?.market?.result; } catch { continue; } }
      if (res !== 'yes' && res !== 'no') { if (res === 'void' || now > r.close + 6 * 3600000) { r.res = 'void'; days.add(etDay(r.close)); } continue; }
      r.res = res; r.won = res === r.side ? 1 : 0; days.add(etDay(r.close)); }
    for (const d of days) lsSave(d); if (days.size) viewDirty = true;
  }
  function nextAlarm(now) {
    let t = nextMark(now + 1000);
    { const at = t - 12000; if (now < at - 500) t = at; }   // the wake 12 seconds before a trade check that reads the balances (preMark, in alarm)
    { const c = Math.ceil((now + 1000) / Q) * Q, at = c - 30000; if (lsDone !== c && now < at) t = Math.min(t, at); }
    for (const r of rec.values()) {
      if (r.result || !ours(r) || now > r.close + 600000) continue;
      t = Math.min(t, now < r.close + 15000 ? r.close + 15000 : now + (now < r.close + 180000 ? 10000 : 20000));
    }
    // live positions with no tracker record (hand buys) get the same quick look after their close
    // MC 2026-11-21 a sub account's hand buy that Main did not also make had no quick look and waited for the minute run
    for (const x of [...L.values(), ...books.allRows()]) { if (x.result || !(x.fill > 0) || rec.has(x.tk) || now > x.close + 600000) continue; t = Math.min(t, now < x.close + 15000 ? x.close + 15000 : now + (now < x.close + 180000 ? 10000 : 20000)); }
    if (books.payWait() || mainWait()) t = Math.min(t, now + 10000);   // a sub account's win not paid yet: read its cash again in 10 seconds
    coreAt = t; if (fastWant(now + 10000) || fastWant(now)) t = Math.min(t, now + 10000);   // the 10-second Full Signal pick look (fastLook)
    return t;
  }
  async function alarm() {
    await load();
    const now = Date.now(), mk = nextMark(now) - Q;
    // MC 2026-12-15 trade-check orders were going out 4.5 to 9 seconds after the price was read (the step timing added Dec 14:
    // every coin in at 0.2 s, the order's turn at 4.6 s or 8.9 s). The wait was the balance read: it starts with the scan, Kalshi
    // answers 429 to some of the burst of calls at the check, and kreq waits 0.7, 1.4 and 2.1 seconds between tries (4.2 s), once
    // for Main and again for the books. The orders sat behind it. The balances are now read 12 seconds before the check, when
    // nothing else is calling, so at the check they are under 30 seconds old and nothing is asked. If this read fails the check
    // reads them as before.
    // MC 2026-12-15 (later) the early read made a trade check late. A 3:50 PM check began at 3:50:10: this wake waited for every
    // balance one after another (and a turned-away one retries for 4.2 s), then ran the rest of the alarm, and took 22 seconds, so
    // the check's own wake came ten seconds after the mark. Four of six accounts then found nothing at their price. The read is
    // now started and left to finish on its own, it stops asking 3 seconds before the mark, and this wake does nothing else.
    { const nm = nextMark(now), left = nm - now; if (left <= 20000 && left >= 2500 && preMark !== nm) { preMark = nm; preRan = Date.now();
        (async () => { try { if (ctl().enabled && hasKeys()) await balance(true).catch(() => { }); await books.warm(true, nm - 3000).catch(() => { }); } catch { } })();
        await state.storage.setAlarm(nextAlarm(Date.now())); return; } }
    // MC 2026-11-22 an alarm that is only the 10-second look does that and goes back to sleep: the settle checks and the rest
    // below keep the pace they had (coreAt is when they were next due; unknown after a restart, so the full run happens)
    if (coreAt && now < coreAt - 1500) { try { await fastLook(now); } catch (e) { say('Full Signal pick look error: ' + e.message); } await state.storage.setAlarm(nextAlarm(Date.now())); if (viewDirty) await publish(true); return; }
    try { await fastLook(now); } catch (e) { say('Full Signal pick look error: ' + e.message); }
    if (now - mk < 60000 && st.lastMark < mk) { try { await entry(now); } catch (e) { say('entry error: ' + e.message); } await msAtCheck(); }
    { const c = Math.ceil(now / Q) * Q, left = c - now; if (left <= 31500 && left >= 12000 && lsDone !== c) { lsDone = c; try { await lastLook(now, c); } catch (e) { say('last look error: ' + e.message); } } }
    let moved = false; try { moved = await settleSome(now, true); } catch (e) { say('quick settle error: ' + e.message); }
    if (moved && hasKeys()) { try { await balance(); } catch (e) { fail(e.message); } }
    if (hasKeys()) await mainPayRead();
    if (moved || books.payWait()) { try { await books.afterSettle(); } catch (e) { say('books balance after settle: ' + e.message); } }   // MC 2026-11-18 the books' cash too, not only Main's
    await state.storage.setAlarm(nextAlarm(now));
    await publish(true);
  }

  // ---------- what the page reads ----------
  // MC 2026-11-15 Kalshi's prices on the scanner were read once a minute, too slow to trade the other coins by hand. While
  // someone has the board open the page asks for a fresh read, and the nine markets' prices are fetched again, at most once
  // every 9 seconds however many devices ask. Nothing is recorded from it; the minute read still does the bookkeeping.
  let sqAt = 0, sqBusy = null;
  // MC 2026-11-15 later: the first version read the nine markets one by one, nine requests at once every 9 seconds while anyone
  // watched, and with the sell quotes below it Steven's tracker was turned away by Kalshi (429). Now one request for all nine
  // (the market list takes a list of tickers) every 15 seconds at most.
  // MC 2026-11-22 every 10 seconds: Mitchell wants the purple glow fresh enough to buy by hand. Still one request a read.
  async function scanQuick() {
    await load(); const now = Date.now(); if (!scan.length) return null; if (now - Math.max(scanAt, sqAt) < 10000) return false; if (sqBusy) return sqBusy; sqAt = now;
    sqBusy = (async () => { try { const live = scan.filter(x => x.close > Date.now()); if (!live.length) return true;
        const j = await get(`/markets?tickers=${live.map(x => x.tk).join(',')}&limit=${live.length + 5}`), M = new Map((j?.markets || []).map(m => [m.ticker, m]));
        for (const x of live) { const m = M.get(x.tk); if (!m) continue;
          const yb = d4(num(m.yes_bid_dollars ?? m.yes_bid)), ya = d4(num(m.yes_ask_dollars ?? m.yes_ask)), last = d4(num(m.last_price_dollars ?? m.last_price)); if (yb == null && ya == null) continue;
          const na = yb == null ? null : +(1 - yb).toFixed(4); x.yb = yb; x.ya = ya; x.last = last; x.leader = ya == null || na == null ? null : ya >= na ? 'yes' : 'no'; x.lask = x.leader === 'yes' ? ya : x.leader === 'no' ? na : null; x.q = Date.now(); }
        return true; } catch { return true; } finally { sqBusy = null; } })();
    return sqBusy;
  }
  // MC 2026-12-11 Mitchell, the phone board stuck on "waiting for the tracker's first read" a lot one night. Every few seconds the
  // board asked for this whole answer: 718 KB, 556 KB of it the sub accounts' last 150 orders and their full trade history, and
  // Main's, resent each time though they change a few times an hour. On a phone over cell that is slow enough that the board sat
  // empty. A lite answer leaves out recent and hist (Main's and every book's); the page asks for the full one every 30 seconds
  // and keeps those parts from it in between (page.html kxPoll).
  const liteOf = b => { if (!b?.live) return b; const L = { ...b.live }; delete L.recent; delete L.hist; L.books = (L.books || []).map(x => { const y = { ...x }; delete y.recent; delete y.hist; return y; }); return { ...b, live: L, lite: 1 }; };
  const liveJson = (lite = false) => JSON.stringify(lite ? liteOf(kliveBody()) : kliveBody());
  function kliveBody() {
    const now = Date.now(), K = cfgP, open = [], fresh = tk => { const z = scan.find(q => q.tk === tk); return z?.q && now - z.q < 60000 ? z : null; };
    // MC 2026-11-17 a card sat with no tag for a minute or two after the trade check: the tag came from the paper book's own
    // list, which is rebuilt up to two minutes later. The playbook's answer for each open market is worked out here as well (pb 1
    // took it, 0 passed with the reason), so the card can say so at once. The window cap and the day's stops still come from the
    // paper book when it catches up.
    const sidP = stratAt(K.strat, now), labP = labDefs(K).find(l => l.id === sidP), wN = {}, sN = {};
    for (const r of rec.values()) if (!r.result && r.ask >= K.minAsk && r.ask <= hiTop(K, r.vol?.z) + 1e-9) { wN[r.close] = (wN[r.close] || 0) + 1; sN[r.close + r.side] = (sN[r.close + r.side] || 0) + 1; }
    const pbOf = (r, px) => { if (!labP || labP.late || labP.m10Only || labP.size || sidP === 'kelly') return {}; const tt = { px, win: wN[r.close] || 1, same: sN[r.close + r.side] || 1, z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, tl: r.vol?.tl ?? null, lk: r.vol?.lk ?? null, sw: r.vol?.sw ?? null, dp: r.vol?.dp ?? null, r2: r.vol?.r2 ?? null, spr: sprOf(r), lone: loneOf(K, r, winOf(r.close)) ? 1 : 0, c: coin(r.series), sd: r.side, kf: null, pl: r.lp ?? null };
      let f; try { f = sidP === 'rule' ? true : labP.filter(tt); } catch { return {}; } return f === true ? { pb: 1 } : { pb: 0, why: labWhy(sidP, tt, K) }; };
    for (const r of rec.values()) {
      if (r.result || !(r.ask >= K.minAsk) || now > r.close + 300000) continue;   // MC 2026-11-08 keep a closed trade on the board until it settles (was dropped after 90s)
      const px = r.avgN || r.ask, n = Math.floor(K.sizeUsd / px), lp = r.path?.at(-1);
      open.push({ ...pbOf(r, px), tk: r.ticker, coin: coin(r.series), side: r.side, px: +px.toFixed(4), ask: r.ask, n, cost: +(n * px + fee(px, n)).toFixed(2), at: r.at, close: r.close, strike: r.strike ?? null, title: r.title || null, yb: fresh(r.ticker)?.yb ?? lp?.[1] ?? null, ya: fresh(r.ticker)?.ya ?? lp?.[2] ?? null, last: fresh(r.ticker)?.last ?? lp?.[3] ?? null, path: r.path || [], z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, pl: r.lp ?? null, sg: r.vol?.sigma ?? null, fl: flOf(r) || flTk(r.ticker) || null });   // MC 2026-12-28 sg: the one-minute usual move, for the early sell meter. MC 2026-12-10 fl: the readings at the buy, for the chips on the open trade's card
    }
    // MC 2026-11-18 a playbook change applies from the next trade check, but a later-watched buy made minutes after the switch,
    // inside the window already running, was joining the paper book (NEAR, bought 8:11 PM right after the 8:11 switch). A later
    // buy now counts only when the playbook was already running at that window's trade check. Same for live (lateLive).
    { const sN0 = stratAt(K.strat, now); if (sN0 === 'look2' || sN0 === 'cpl' || sN0 === 'cph') for (const r of (sN0 === 'cpl' ? rec4 : sN0 === 'cph' ? rec5 : rec2).values()) {
      if (sN0 === 'cph' && stratAt(K.strat, r.close - 600000) !== 'cph') continue;
      if (sN0 === 'cpl' && (stratAt(K.strat, r.close - 600000) !== 'cpl' || r.lb === 0 || (r.vol?.z ?? 0) < (r.lz ?? 1) - 1e-9 || (r.crowd && r.lc) || !lateMOk(r.vol, r.lm))) continue;   // MC 2026-12-13 request 22: not while paper's switch was off
      if (r.result || now > r.close + 300000 || (sN0 === 'cpl' ? cpkTaken(r.ticker) : sN0 === 'cph' ? hcTaken(r.ticker) : baseTaken(r.ticker))) continue;
      const px = r.avgN || r.ask, n = Math.floor(K.sizeUsd / px), lp = rec.get(r.ticker)?.path?.at(-1), i = open.findIndex(o => o.tk === r.ticker), o = { late: 1, lw: r.lw || 0, hc: r.hc || 0, left: r.left, tk: r.ticker, coin: coin(r.series), side: r.side, px: +px.toFixed(4), ask: r.ask, n, cost: +(n * px + fee(px, n)).toFixed(2), at: r.at, close: r.close, strike: r.strike ?? null, title: r.title || null, yb: lp?.[1] ?? null, ya: lp?.[2] ?? null, last: lp?.[3] ?? null, path: rec.get(r.ticker)?.path || [], z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, pl: null, sg: rec.get(r.ticker)?.vol?.sigma ?? r.vol?.sigma ?? null, fl: flOf(r) || flTk(r.ticker) || null };
      if (i >= 0) open[i] = o; else open.push(o);
    } }
    // MC 2026-12-16 audit item 3: a ZEC at 9:32 AM showed "would take" in a half hour Mitchell has switched off. Whether this
    // window's trade check falls in an off half hour (schedule, day or holiday), for live and for paper, so the card can say so.
    const chkT = Math.floor(now / 900000) * 900000 + 300000, offL = !!cfgL && offAt(cfgL, chkT, etHour), offP = offAt(K, chkT, etHour);
    return { problems: errs.slice(-50), offL, offP, at: Math.max(scanAt, ...scan.map(z => z.q || 0)) || now, open, scan: scan.map(({ pbV, ...z }) => z), scanPb: scanPbOf, size: K.sizeUsd, minAsk: K.minAsk, live: liveView(), where: 'cloud' };
  }
  async function publish(save) {
    if (errDirty) { errDirty = false; try { await kv.put('kerrs', errs.slice(-50)); } catch { } }
    const kl = JSON.stringify(kliveBody());
    if (viewDirty || !view || Date.now() - viewAt > 120000) { view = JSON.stringify(kalshiView()); viewDirty = false; viewAt = Date.now(); }
    await keep({ klive: kl, kview: view }, false);
  }

  // ---------- notifications ----------
  // MC 2026-11-10 what the phone is told. One message per 15-minute window per account, never one per coin: nine buzzes in a
  // second is noise. "Positions opened" goes out once the window's entries are in. "Settled" waits until every position in the
  // window has its result (or 4 minutes after the close), so the message carries the whole window: how many won, the net, each
  // coin, then the day and the bank. Each trade is marked once it has been reported, and the marks live in storage because
  // memory does not last between minutes. Nothing older than the lookback is sent, so turning notifications on does not replay
  // the day. The worker decides which devices get which message; this only writes them. Wording is plain and exact on purpose.
  let pnT = null, pnBank = null;
  let edgeS = { seen: {}, mon: {} };   // edge search results and edge check alert times (kv 'kedge')
  // ---------- edge check and edge search (asked Nov 19, after two red days in a sell-off) ----------
  // MC 2026-11-19 two things. The edge check: the running rule's last 7 days against the 7 before, as won % minus the average
  // price paid (an edge of 0 means it only broke even before fees). Live Main's own fills when it took 40+ trades that week,
  // paper's otherwise. Under 0 for a week is "slipping"; under 0 two weeks running is the warning to pause. In 90 days of
  // backtest the rule never had two such weeks in a row (its worst weeks, Aug 17 and Aug 31, came back the week after).
  // The edge search runs on the public repo every night (research/edge, Sundays deeper) and writes edges/latest.json to the
  // research-data branch. Read once an hour; a found edge not seen before raises one alert, and the Labs-able ones get a
  // paper line. Nothing here changes what live trades: a found edge only becomes a playbook when it is built on purpose.
  const EDGE_URL = 'https://raw.githubusercontent.com/mcClaudeAi/kalshi-radar/research-data/edges/latest.json', eq = [];
  async function edgeFetch(now) {
    if (now - (edgeS.at || 0) < 3600000) return; edgeS.at = now;
    const r = await fetch(EDGE_URL + '?t=' + Math.floor(now / 3600000), { headers: { 'user-agent': 'kalshi-radar' } }); if (!r.ok) { await kv.put('kedge', edgeS); return; }
    const j = await r.json(); if (j?.v !== 1) return;
    const keep = e => ({ id: e.id, kind: e.kind, family: e.family, label: e.label, spec: e.spec, p: e.p, gain: e.gain ?? null, overlap: e.overlap ?? null, hold: e.hold, holdBase: e.holdBase || null, all: e.all, at: (j.at || '').slice(0, 10) });
    edgeS.latest = { at: j.at, mode: j.mode, days: j.days, holdFrom: j.holdFrom, markets: j.markets, tested: j.tested, base: j.base, health: j.health, found: (j.found || []).map(keep), near: (j.near || []).slice(0, 3).map(e => ({ label: e.label, why: e.why })) };
    EDGE_FOUND = edgeS.latest.found; viewDirty = true;
    for (const e of EDGE_FOUND) { if (edgeS.seen[e.id]) continue; edgeS.seen[e.id] = now; const h = e.hold || {};
      eq.push({ book: 'live', kind: 'edge', tag: 'kedge-' + e.id, url: '/', title: e.kind === 'better' ? 'New edge found: better than your rule' : 'New edge found: extra trades alongside your rule',
        body: `${e.label}. On the last 30 days, which it was not picked on: ${h.n} trades, won ${h.won}%, $${(+h.usdDay).toFixed(2)} a day at $20${e.kind === 'better' ? ` ($${(+e.gain).toFixed(2)} a day more than your rule)` : ''}. ${e.family === 'A' ? 'It is on Labs as a paper line now.' : 'It needs a playbook built before it can run.'}` }); }
    await kv.put('kedge', edgeS);
  }
  // the buy check's nightly weights (hcEdge above). Read once an hour; kept in kv 'kcheck' so a restart has them at once.
  let checkS = {};
  const CHECK_URL = 'https://raw.githubusercontent.com/mcClaudeAi/kalshi-radar/research-data/edges/check.json';
  async function checkFetch(now) {
    if (now - (checkS.at || 0) < 3600000) { hcSet(checkS.j, now); return; } checkS.at = now;   // the age test runs each time, so a fit that has gone stale drops out
    const r = await fetch(CHECK_URL + '?t=' + Math.floor(now / 3600000), { headers: { 'user-agent': 'kalshi-radar' } });
    if (r.ok) { const j = await r.json(); if (hcOk(j, now)) { if (checkS.j?.at !== j.at) say(`check weights refitted: ${j.from} to ${j.to}, ${j.n} readings`); checkS.j = { v: 1, at: j.at, from: j.from, to: j.to, days: j.days, curve: j.curve, n: j.n, m: j.m, r: j.r, b: j.b, buy: j.buy, score: (j.score || []).slice(-30) }; viewDirty = true; } else say('check weights: the nightly file failed its checks, keeping ' + (HCL ? 'the last good fit' : 'the typed-in weights')); }
    hcSet(checkS.j, now); await kv.put('kcheck', checkS);
  }
  function edgeMonOf(now) {
    const W = 7 * 86400000, sum = l => { const n = l.length, w = l.filter(x => x.won).length, ap = n ? l.reduce((a, x) => a + x.px, 0) / n : 0;
      return { n, won: n ? +(100 * w / n).toFixed(1) : null, paid: n ? +(100 * ap).toFixed(1) : null, edge: n ? +(100 * (w / n - ap)).toFixed(1) : null, net: +l.reduce((a, x) => a + (x.pnl || 0), 0).toFixed(2) }; };
    const live = [...L.values()].filter(x => x.fill > 0 && x.px != null && x.result && x.result !== 'void').map(x => ({ close: x.close, px: x.px, won: !!x.won, pnl: x.pnl || 0 }));
    const paper = (pnT || []).filter(t => t.done && !t.capped && t.run).map(t => ({ close: t.close, px: t.px, won: !!t.won, pnl: t.pnl || 0 }));
    const useLive = live.filter(x => x.close > now - W).length >= 40, src = useLive ? live : paper;
    const w1 = sum(src.filter(x => x.close > now - W)), w2 = sum(src.filter(x => x.close <= now - W && x.close > now - 2 * W));
    const st = w1.n < 20 ? 'quiet' : w1.edge >= 0 ? 'ok' : (w2.n >= 20 && w2.edge < 0) ? 'gone' : 'slip';
    return { src: useLive ? 'live' : 'paper', st, w1, w2, at: now };
  }
  async function events(now = Date.now()) {
    await load(); if (!pnT) kalshiView();
    const seen = (await kv.get('kpn')) || {}, out = [], K = cfgP; let ch = false;
    const mark = k => { seen[k] = now; ch = true; }, usd = v => '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), sg = v => (v < 0 ? '\u2212' : '+') + usd(v);
    const c1 = px => (px * 100).toFixed(1) + '\u00a2', sd = x => x === 'yes' ? 'Yes' : 'No', tm = t => new Date(t).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }) + ' ET';
    const join = l => l.length > 6 ? l.slice(0, 6).join('  \u00b7  ') + `  \u00b7  and ${l.length - 6} more` : l.join('  \u00b7  '), D = etDay(now);
    const build = (book, label, opens, wins, key, rows, dayNet, bankLine, pbName) => { const pre = book === 'paper' ? 'Paper: ' : '';
      const byW = {}; for (const x of rows) (byW[x.close] = byW[x.close] || []).push(x);
      for (const [cl, w] of Object.entries(byW)) { const close = +cl;
        const o = w.filter(x => !seen[key + 'o' + x.id] && now - x.at < 12 * 60000 && now < close + 60000);
        if (o.length) { const cost = o.reduce((a, x) => a + x.cost, 0); o.forEach(x => mark(key + 'o' + x.id));
          // MC 2026-11-22 Mitchell: be more like Kalshi's own notifications. Theirs is a short headline and one line ("You called
          // it! / $40.00 paid out · ETH 15 min · $1,713.26 target"); ours ran to four lines and the headline was cut off on the
          // lock screen before the money ("Live account: ETH No won, +$1..."). The coin and the money now come first in the
          // headline, "Live account" is dropped (paper says Paper), and the body is one line of facts and one for the day.
          // MC 2026-12-27 audit: the buy notification named only Full Signal; every other side rule read "later buy". Each names itself now.
          const HOWN = { mp: 'Full Signal pick', sc: 'Strong cushion', bc: 'BTC catch-up', ms: 'Market sweep', eb: 'Early pick', hl: 'Price held', ll: 'Late lock' };
          const how = x => HOWN[x.kd] ? ' · ' + HOWN[x.kd] : x.mp ? ' · Full Signal pick' : x.late ? ' · later buy' : '', ac = x => x.acc > 1 ? ` on ${x.acc} accounts` : '';
          out.push({ book, kind: 'open', tag: key + 'o' + close, url: '/', title: o.length === 1 ? `${pre}Bought ${o[0].coin} ${sd(o[0].side)} at ${c1(o[0].px)}` : `${pre}Bought ${o.length}: ${o.map(x => x.coin).join(', ')}`,
            body: (o.length === 1 ? `${o[0].n} contracts${ac(o[0])} · ${usd(cost)} in${how(o[0])}` : join(o.map(x => `${x.coin} ${sd(x.side)} ${c1(x.px)}`)) + `\n${usd(cost)} in`) + ` · settles ${tm(close)}` }); }
        const d = w.filter(x => x.done && !seen[key + 's' + x.id] && now - close < 40 * 60000), all = w.every(x => x.done);
        // MC 2026-11-21 asked: wins and losses as separate notifications, so a glance says which it was. A window with both sends
        // two, losses first, each with its own tag (one never replaces the other) and its own sound hint (snd) for the phone.
        if (d.length && (all || now > close + 4 * 60000) && (book !== 'live' || !(books.payWait() || mainWait()) || now > close + 150000)) { d.forEach(x => mark(key + 's' + x.id));
          const acc = x => x.acc > 1 ? ` · ${x.acc} accounts` : '', tail = `\nToday ${sg(dayNet)}${bankLine ? ' · ' + bankLine : ''}`;
          for (const [won, G] of [[false, d.filter(x => !x.won)], [true, d.filter(x => x.won)]]) { if (!G.length) continue; const net = G.reduce((a, x) => a + x.pnl, 0);
            out.push({ book, kind: 'settle', win: won, loss: !won, snd: won ? 'win' : 'loss', tag: key + (won ? 'w' : 'l') + close, url: '/',
              title: `${won ? '\u{1F389}' : '\u{1F4C9}'} ${pre}${G.length === 1 ? `${G[0].coin} ${sd(G[0].side)} ${won ? 'won' : 'lost'}` : `${G.length} ${won ? 'won' : 'lost'}`} ${sg(net)}`,
              body: (G.length === 1 ? `${won ? usd(G[0].cost + G[0].pnl) + ' paid out · ' : ''}${G[0].n} at ${c1(G[0].px)}${acc(G[0])}` : join(G.slice().sort((a, b) => won ? b.pnl - a.pnl : a.pnl - b.pnl).map(x => `${x.coin} ${sg(x.pnl)}`)) + (G.some(x => x.acc > 1) ? ` · ${Math.max(...G.map(x => x.acc))} accounts` : '')) + tail }); } } }
    };
    // paper: the active playbook's own trades in the current run
    const pt = (pnT || []).filter(t => !t.capped && t.run && now - t.t < 60 * 60000).map(t => ({ id: t.tk, at: t.t, close: t.close, coin: t.coin, side: t.side, px: t.px, n: t.n, cost: t.cost, done: t.done, won: t.won, pnl: t.pnl ?? 0, late: t.late, kd: t.hand ? 'hand' : t.mp ? 'mp' : t.bc ? 'bc' : t.eb ? 'eb' : t.hl ? 'hl' : t.ll ? 'll' : t.sc ? 'sc' : t.ms ? 'ms' : null }));
    if (pt.length) { const today = (pnT || []).filter(t => t.done && !t.capped && t.run && pDay(t.close) === D).reduce((a, t) => a + (t.pnl || 0), 0), sid = stratAt(K.strat, now), nm = sid === 'rule' ? 'The rule' : (labDefs(K).find(l => l.id === sid)?.name || null);
      build('paper', 'Paper account', 0, 0, 'p', pt, today, `bank ${usd(pnBank ?? K.startUsd)}`, nm); }
    // live: orders that filled, and their results
    // MC 2026-11-21 every live account, not Main alone: a market is one line, its contracts and money added up over the accounts
    // that hold it (acc). A sold position counts as a win when it made money. Today and the cash are every account's.
    const bk = books.view(), lt0 = [...[...L.values()], ...books.allRows()].filter(x => x.fill > 0 && x.px != null && now - x.at < 60 * 60000), byTk = new Map();
    for (const x of lt0) { const g = byTk.get(x.tk) || { id: x.tk, at: x.at, close: x.close, coin: x.coin, side: x.side, n: 0, pxn: 0, cost: 0, pnl: 0, done: true, acc: 0, late: x.late, mp: x.strat === 'mp' && !x.hand ? 1 : 0, kd: x.hand ? 'hand' : kindOf(x) }; byTk.set(x.tk, g);
      g.at = Math.min(g.at, x.at); g.n += x.fill; g.pxn += x.fill * x.px; g.cost += x.cost ?? x.fill * x.px; g.pnl += x.pnl ?? 0; g.done = g.done && !!x.result; g.acc++; }
    const lt = [...byTk.values()].map(g => ({ ...g, px: g.n ? g.pxn / g.n : 0, won: g.pnl > 0 }));
    if (lt.length) { const today = [...L.values()].filter(x => x.result && x.fill > 0 && etDay(x.at) === D).reduce((a, x) => a + (x.pnl || 0), 0) + bk.reduce((a, b) => a + (b.today?.net || 0), 0), sid = stratAt(ctl().strat, now), nm = sid === 'rule' ? 'The rule' : (labDefs(K).find(l => l.id === sid)?.name || null);
      // MC 2026-11-22 Mitchell read the cash as short ("i should be over 1500") when the rest was sitting in a trade still open.
      // Money in open trades is not cash until they settle, so the line now says how much is out: "cash $1,468.47 · $31.50 in open trades".
      const cash = (st.bal ?? 0) + bk.reduce((a, b) => a + (b.bal || 0), 0), out$ = [...L.values(), ...books.allRows()].filter(x => x.fill > 0 && !x.result && !(x.sold && x.sold.fill >= x.fill) && now < x.close + 10 * 60000).reduce((a, x) => a + (x.cost ?? x.fill * x.px) * (1 - (x.sold?.fill || 0) / x.fill), 0);
      build('live', 'Live account', 0, 0, 'l', lt, today, st.bal != null ? `cash ${usd(bk.length ? cash : st.bal)}${out$ >= 0.5 ? ` · ${usd(out$)} in open trades` : ''}` : '', nm); }
    if (ch) { for (const k of Object.keys(seen)) if (now - seen[k] > 6 * 3600000) delete seen[k]; await kv.put('kpn', seen); }
    // MC 2026-11-13 vault sweeps go out as live win notices
    while (vq.length) { const e = vq.shift(); out.push({ book: 'live', kind: 'settle', win: true, loss: false, title: e.title, body: e.body, tag: 'kvault', url: e.url }); }
    // MC 2026-11-19 edge check alerts: slipping at most once a day, the two-week warning at most every three days
    { const m = edgeMonOf(now), S = edgeS.mon || (edgeS.mon = {}), w = x => `won ${x.won}% at ${x.paid}\u00a2 paid (edge ${x.edge > 0 ? '+' : ''}${x.edge} points, ${x.n} ${m.src} trades)`; let put = false;
      if (m.st === 'slip' && now - (S.slip || 0) > 86400000) { S.slip = now; put = true; out.push({ book: 'live', kind: 'edge', tag: 'kedge-mon', url: '/', title: 'Edge check: slipping this week', body: `Last 7 days: ${w(m.w1)}. One bad week happens; two in a row is the warning.` }); }
      if (m.st === 'gone' && now - (S.gone || 0) > 3 * 86400000) { S.gone = now; put = true; out.push({ book: 'live', kind: 'edge', tag: 'kedge-mon', url: '/', title: 'Edge check: two weeks under the price paid', body: `This week ${w(m.w1)}. The week before ${w(m.w2)}. Think about pausing live or cutting the trade size until it turns.` }); }
      while (eq.length) out.push(eq.shift());
      if (put) await kv.put('kedge', edgeS); }
    try { const A = (await kv.get('kalert')) || {}, was = JSON.stringify(A), c = ctl(), al = (cat, title, body, tag) => out.push({ kind: 'alert', cat, title, body, tag: 'kal-' + (tag || cat), url: '/' });
      while (aq.length) { const e = aq.shift(); al(e.cat, e.title, e.body, e.tag); }
      const dayRows = [...L.values(), ...books.allRows()].filter(x => x.result && x.fill > 0 && etDay(x.at) === D), net = allNet();
      if (c.enabled && c.dailyLossUsd > 0 && realized(todayL()) <= -c.dailyLossUsd && A.stop !== D) { A.stop = D; al('stop', 'Daily stop hit', `Main is down ${usd(realized(todayL()))} today, at its ${usd(c.dailyLossUsd)} stop. No more automatic buys on Main today.`); }
      if (c.enabled && c.allWinUsd > 0 && net >= c.allWinUsd && A.tgt !== D) { A.tgt = D; al('stop', 'Profit target hit', `All accounts are up ${usd(net)} today, past your ${usd(c.allWinUsd)} target.`); }
      if (A.on === true && !c.enabled) al('pause', 'Live trading is off', 'Live was switched off. Nothing will be bought until it is turned back on.');
      A.on = !!c.enabled;
      { const bk2 = [...new Set([...rec].filter(([, r]) => r.close > now && r.vol?.from && r.vol.from !== 'adv' && r.vol.from !== 'exchange').map(([tk]) => SERIES.find(z => String(tk).startsWith(z + '-'))).filter(Boolean).map(coin))];
        if (bk2.length && !A.src) { A.src = now; al('source', 'Coinbase prices missing', `${bk2.join(', ')} ${bk2.length === 1 ? 'is' : 'are'} being read from a backup exchange.${+cfgL.cbOnly === 1 ? ' Only buy on Coinbase readings is on, so they are skipped.' : ' The tracker still buys on these readings.'}`); }
        else if (!bk2.length && A.src && now - A.src > 120000) { A.src = 0; al('source', 'Coinbase is back', 'Every coin is read from Coinbase again.'); } }
      { const byC = {}; for (const x of dayRows) byC[x.close] = (byC[x.close] || 0) + (x.pnl || 0); const W = Object.entries(byC).map(([k, v]) => [+k, v]).sort((a, b) => a[0] - b[0]), l2 = W.slice(-2);
        if (l2.length === 2 && l2[0][1] < 0 && l2[1][1] < 0 && A.streak !== l2[1][0]) { A.streak = l2[1][0]; al('streak', 'Two losing windows in a row', `Live lost ${usd(l2[0][1])} and ${usd(l2[1][1])} in its last two windows. Today ${sg(net)}.`); } }
      if (etHour(now) >= 21 && A.sum !== D) { A.sum = D; if (dayRows.length) { const w = dayRows.filter(x => (x.pnl || 0) > 0).length; al('sum', `Today: ${sg(net)}`, `${w} won, ${dayRows.length - w} lost across all live accounts.`); } }
      if (JSON.stringify(A) !== was) await kv.put('kalert', A);
    } catch (e) { console.log('alerts: ' + e.message); }
    return out;
  }

  // ---------- cash out on a turning trend (Steven's request) ----------
  // MC 2026-11-11 at the 10-minute mark of each window (5 minutes left) every trade the rule took gets the trend line the replay
  // draws: a straight line fitted to Coinbase's 1-minute closes from minute 5 to minute 10, signed so + is toward our side, flat
  // inside 0.02% of the target. When it runs against us, the price the contracts would sell for right then is read off Kalshi's
  // order book (the average over 100 contracts, the same depth the buys use) and saved on the trade. Every trade is checked
  // whether the setting is on or not, so the Labs page can show what cashing out would have done against holding. With
  // trendExit on, the paper book books those trades at the sale price, fee included. Paper only: live keeps holding.
  // Second-look entries are left out (most are bought after minute 10). Tried and dropped: a projection to the close; the owner
  // wants the straight 5-to-10 line first and to refine the projection later.
  // the least-squares slope of Coinbase's 1-minute closes from minute 5 to minute 10 of a window, per second; kept a few windows so
  // the cash-out check and the minute-10 prices share one candle request per coin
  const slopes = new Map(), leads = new Map();
  // MC 2026-11-11 Steven (request 5): the slope alone doesn't say whether to cash out; what matters is how much of the lead is
  // left at minute 10. Share of the lead kept = (price at minute 10 - target) / (high from minute 5 to 10 - target) for a YES,
  // mirrored with the low for a NO. His example: high 0.067722, minute 10 0.067497, target 0.067325 gives 43%. The high, low and
  // minute-10 price are the same 1-minute closes the trend line is fitted to. Under the target at minute 10 counts as 0, and so
  // does never having been past it; the share never goes above 1.
  const keepOf = (L, side, strike) => { if (!L || !(strike > 0)) return null; const lead = side === 'yes' ? L.p10 - strike : strike - L.p10, best = side === 'yes' ? L.hi - strike : strike - L.lo; return best > 0 ? +Math.max(0, Math.min(1, lead / best)).toFixed(3) : 0; };
  async function slopeOf(c, closeMs) {
    const key = c + ':' + closeMs; if (slopes.has(key)) return slopes.get(key);
    const close = closeMs / 1000, x0 = close - 900, pid = CBPID[c]; if (!pid) return null;
    // MC 2026-11-14 the trend check was turned away by Coinbase (429) on most coins since the price path capture started sharing
    // the same API; one retry after a pause, and the capture now stands aside around minute 10 (see tick)
    let pts = []; try { let raw; try { raw = await advCandles(pid, x0 + 240, x0 + 600); } catch (e) { if (e.status !== 429) throw e; await sleep(1500); raw = await advCandles(pid, x0 + 240, x0 + 600); } pts = raw.map(k => [k[0] + 60, k[4]]).filter(p => p[0] >= x0 + 300 && p[0] <= x0 + 600); } catch (e) { console.log(`trend ${c}: ${e.message}`); return null; }
    if (pts.length < 3) { console.log(`trend ${c}: only ${pts.length} points`); return null; }
    // MC 2026-11-12 request 7: Coinbase sends these candles newest first, so the last point was the minute-5 close, not minute 10.
    // The slope did not care, but the share of the lead kept did: with the trend against the bet, minute 5 is the best price of
    // the stretch, so every such trade read as 100% kept and cash out never sold. Oldest first from here on.
    pts.sort((a, b) => a[0] - b[0]);
    const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n; let sxx = 0, sxy = 0; for (const p of pts) { sxx += (p[0] - mx) ** 2; sxy += (p[0] - mx) * (p[1] - my); }
    const slope = sxx ? sxy / sxx : 0; slopes.set(key, slope); for (const k of slopes.keys()) if (+k.split(':')[1] < closeMs - 2 * Q) { slopes.delete(k); leads.delete(k); }
    const ys = pts.map(p => p[1]); leads.set(key, { hi: Math.max(...ys), lo: Math.min(...ys), p10: ys[ys.length - 1] });
    return slope;
  }
  // MC 2026-11-11 trend checks made before the share-of-the-lead rule have no share saved, so those trades could not be scored
  // under it (they just read as held). The minute prices for those windows are still on Coinbase, so this works the share out
  // after the fact, a few per minute, and the paper book, Labs and the cash-out panel re-score themselves. Three tries each.
  // MC 2026-11-12 request 7: shares saved before the candle order fix (keepV under 2) were read off the wrong minute, so they are
  // worked out again the same way, the fresh ones first.
  const KEEP_V = 2;
  // MC 2026-11-13 Steven could not replay early-morning trades: the page drew the replay from Coinbase's recent-trades feed,
  // which only reaches back an hour or so on a busy coin, then fell back to one price a minute. Each window's exact path is now
  // kept here. A short while after a window closes, every coin the tracker recorded in it (85c and up) is queued; the queue
  // asks Coinbase Advanced Trade's public trades for that window, 1,000 trades a request (BTC needs about 15, a quiet coin 1),
  // newest first, stepping back until the window's start, at most 8 requests a minute and never near a trade check. The path is
  // stored as one price per second where it changed, about 5 KB a coin-window, kept 30 days, and read back only when a replay
  // opens. The first run also queues the last two days. The exchange feed is not used: it rate-limits Cloudflare (Nov 10).
  sql.exec('CREATE TABLE IF NOT EXISTS kpath (tk TEXT PRIMARY KEY, close INTEGER, j TEXT)');
  let pq = null, pqAt = null, pj = null, pqSaveAt = 0;
  const PATH_DAYS = 30, PATH_BUDGET = PAID ? 30 : 8;
  async function pathQueue(now) {
    if (pq == null) { pq = (await kv.get('kpq')) || []; pqAt = (await kv.get('kpqAt')) ?? now - 2 * 86400000; pj = (await kv.get('kpj')) || null; }
    const upTo = now - 45000; let add = 0;
    if (upTo > pqAt) { const have = new Set(pq.map(x => x.tk)); if (pj) have.add(pj.tk);
      for (const r of rec.values()) { if (!(r.close > pqAt && r.close <= upTo) || !(r.ask >= KEEP_ASK) || have.has(r.ticker) || !CBPID[coin(r.series)]) continue; pq.push({ tk: r.ticker, coin: coin(r.series), o: Math.floor(r.close / 1000) - 900, c: Math.floor(r.close / 1000) }); add++; }
      pqAt = upTo; pq.sort((a, b) => b.c - a.c);   // newest first, so today's trades are ready before the backfill
      if (add) { await kv.put('kpq', pq); } await kv.put('kpqAt', pqAt); }
  }
  async function pathFill(now) {
    await pathQueue(now); let used = 0;
    while (used < PATH_BUDGET && (pj || pq.length)) {
      if (!pj) { const x = pq.shift(); if ([...sql.exec('SELECT COUNT(*) n FROM kpath WHERE tk = ?', x.tk)][0].n) continue; pj = { ...x, end: x.c + 2, pts: {} }; }
      const r = await fetch(`https://api.coinbase.com/api/v3/brokerage/market/products/${CBPID[pj.coin]}/ticker?limit=1000&start=${pj.o - 60}&end=${pj.end}`, { headers: CBH }); used++;
      // Coinbase answers 429 when the shared Cloudflare address is busy: wait for the next minute without counting it against the job
      if (!r.ok) { console.log(`path ${pj.tk}: ${r.status}`); if (r.status !== 429) { pj.err = (pj.err || 0) + 1; if (pj.err >= 4) pj = null; } break; }
      const t = (await r.json())?.trades || []; let min = Infinity; await new Promise(z => setTimeout(z, 350));
      for (const x of t) { const ms = Date.parse(x.time), sec = Math.floor(ms / 1000), px = +x.price; if (!(px > 0) || !isFinite(sec)) continue; if (ms < min) min = ms; if (!(sec in pj.pts)) pj.pts[sec] = px; }
      const next = Math.floor(min / 1000);
      if (t.length < 1000 || !isFinite(next) || next <= pj.o - 60 || next >= pj.end) {   // reached the start of the window (or nothing older)
        // stored as deltas: seconds since the last change and price steps in the coin's smallest quoted unit (about 5 KB for BTC)
        const secs = Object.keys(pj.pts).map(Number).sort((a, b) => a - b), dec = Math.min(8, Math.max(0, ...secs.map(sc => (String(pj.pts[sc]).split('.')[1] || '').length))), f = 10 ** dec, dt = [], dp = [];
        let ls = pj.o - 60, lv = null, p0 = null;
        for (const sc of secs) { const v = Math.round(pj.pts[sc] * f); if (v === lv && sc !== secs[secs.length - 1]) continue; if (p0 == null) { p0 = v; lv = v; } dt.push(sc - ls); dp.push(v - lv); ls = sc; lv = v; }
        if (dt.length) sql.exec('INSERT OR REPLACE INTO kpath (tk, close, j) VALUES (?, ?, ?)', pj.tk, pj.c * 1000, JSON.stringify({ t0: pj.o - 60, d: dec, p0, dt, dp }));
        pj = null;
      } else pj.end = next;   // trades in the same second as the oldest may be cut; the second already holds a price
    }
    if (used) { await kv.put('kpj', pj); if (now - pqSaveAt > 300000 || !pq.length) { pqSaveAt = now; await kv.put('kpq', pq); } }
    if (Math.floor(now / 3600000) !== Math.floor((now - 60000) / 3600000)) sql.exec('DELETE FROM kpath WHERE close < ?', now - PATH_DAYS * 86400000);
  }
  const pathOf = async tk => { const r = [...sql.exec('SELECT j FROM kpath WHERE tk = ?', tk)][0]; if (!r) return null; try { const j = JSON.parse(r.j), f = 10 ** j.d, out = []; let t = j.t0, v = j.p0; for (let i = 0; i < j.dt.length; i++) { t += j.dt[i]; v += j.dp[i]; out.push([t, v / f]); } return out; } catch { return null; } };
  async function keepFill(now) {
    let n = 0;
    const due = [...rec.values()].filter(r => { const x = r.exit; return x && (x.keep == null || (x.keepV || 0) < KEEP_V) && (x.keepTry || 0) < 3 && r.strike > 0 && r.close <= now - 60000; }).sort((a, b) => b.close - a.close);
    for (const r of due) { const x = r.exit; if (++n > (PAID ? 40 : 8)) break;
      const c = coin(r.series), key = c + ':' + r.close; if (!leads.has(key)) { slopes.delete(key); try { await slopeOf(c, r.close); } catch { } }
      const L = leads.get(key); if (!L) { x.keepTry = (x.keepTry || 0) + 1; saveRec(r); continue; }
      x.keep = keepOf(L, r.side, r.strike); x.keepV = KEEP_V; saveRec(r); viewDirty = true; }
    if (n) console.log(`trend share filled for ${Math.min(n, 8)} earlier checks`);
  }
  // MC 2026-12-23 Mitchell, after a ZEC loss that crossed its target, came back and crossed again: "can you find some type of
  // pattern", then "yes add it as a new setting section too for paper and live". Searched every minute after the buy on the 2,058
  // trade checks since Nov 4 at a cushion of 1 or more. What paid: selling while Kalshi still prices our side high after the coin
  // itself has drifted close to its target. Cushion for the time left under 0.75 with our side at 80c or more: 328 sales, 22% of
  // them lost when held, sold at 88c on average, +$6.16 a $60 trade against holding, ahead in November and in December. Tried and
  // dropped: a stop 5c to 30c under the buy price (lost at every level: Kalshi has caught up by then), a fast move against it
  // alone (break even), and selling when it comes back to our side after crossing (sold near 59c, lost $12 a trade).
  // The cushion here is for the minutes left: lead / (the reading's one-minute move x the square root of the minutes left), not
  // the 10-minute cushion on the card. lagPx (0 off, a price) is the least our side must still fetch; lagZ is the cushion it must
  // be under. Each account its own, off until lagPx is set. Looked at once a minute, from a minute after the buy to 45 seconds
  // before the close, and only when some account or paper has it on: it costs one Coinbase price read a coin a minute. Each look
  // is kept on the market (lag: [second, our bid, cushion]) so paper can replay it from the day it is first switched on.
  const lagOn = cfg => Number(cfg?.lagPx) > 0, lagHit = (cfg, bid, z) => lagOn(cfg) && bid >= Number(cfg.lagPx) - 1e-9 && z < (Number(cfg.lagZ) || 0);
  const lagSpot = async c => { const pid = CBPID[c]; if (!pid) return null;
    for (const [u, f] of [[`https://api.exchange.coinbase.com/products/${pid}/ticker`, j => j?.price], [`https://api.coinbase.com/api/v3/brokerage/market/products/${pid}`, j => j?.price]]) {
      try { const r = await fetch(u, { headers: CBH, signal: AbortSignal.timeout(2500) }); if (!r.ok) continue; const p = Number(f(await r.json())); if (p > 0) return p; } catch { } }
    return null; };
  async function lagCheck(now) {
    if (!(lagOn(cfgL) || lagOn(cfgP) || books.anyCfg?.(lagOn, cfgL))) return;
    const due = [...rec.values()].filter(r => !r.result && r.strike > 0 && r.vol?.sigma > 0 && r.path?.length && now - r.at >= 55000 && r.close - now >= 45000 && r.close - now <= 580000);
    if (!due.length) return;
    const byCoin = {}; for (const r of due) { const p = r.path[r.path.length - 1]; if (!p || now / 1000 - p[0] > 75) continue; const bid = r.side === 'yes' ? p[1] : p[2] == null ? null : +(1 - p[2]).toFixed(4); if (!(bid >= 0.5)) continue; (byCoin[coin(r.series)] = byCoin[coin(r.series)] || []).push([r, bid]); }
    let first = true;
    for (const [c, list] of Object.entries(byCoin)) {
      if (!first) await sleep(120); first = false;
      const px = await lagSpot(c); if (!(px > 0)) { console.log(`lag ${c}: no Coinbase price this minute`); continue; }
      for (const [r, bid] of list) {
        const left = (r.close - Date.now()) / 60000; if (!(left > 0.5)) continue;
        const m = (r.side === 'yes' ? px - r.strike : r.strike - px) / r.strike, z = +(m / (r.vol.sigma * Math.sqrt(left))).toFixed(2);
        // MC 2026-12-28 Mitchell, "yes! fix", on the first live lag sell: ZEC NO at 8:53:50 AM asked 86c or better off a price read about 7
        // seconds earlier (87c), Kalshi was already near 82c, nobody filled it on any account, and paper booked 87c. The price came from the
        // start of the minute's tick and the order allowed 1c. Now a cushion under any account's bar reads the order book first; that price
        // decides (still at or over the account's lagPx) and sets the order: down to 3c under it, never under lagPx. An immediate order
        // takes the best bids first, so the room is only used if the price is falling. Not filled: one more try off a new read. Paper
        // sells at the same read, at the average for its own number of contracts (lag row's fourth figure).
        const cut = Math.max(lagOn(cfgL) ? Number(cfgL.lagZ) || 0 : 0, lagOn(cfgP) ? Number(cfgP.lagZ) || 0 : 0, books.lagZTop?.(lagOn, cfgL) || 0);
        const keep = row => { r.lag = r.lag || []; r.lag.push(row); if (r.lag.length > 12) r.lag.splice(0, r.lag.length - 12); saveRec(r); };
        if (!(z < cut)) { keep([Math.round(Date.now() / 1000), bid, z]); continue; }
        const readBids = async () => { try { const ob = await getQ(`/markets/${r.ticker}/orderbook`); if (!ob) return null; const b = bids(ob); return r.side === 'yes' ? b.yes : b.no; } catch { return null; } };
        for (let k = 0; k < 2; k++) {
          if (k) await sleep(1200); const mine = await readBids(), now2 = mine?.[0]?.[0] ?? (mine ? 0 : k ? null : bid); if (now2 == null) break;
          { if (k) r.lag.pop();   /* a missed first try: paper takes the second read, as live does */ const need = Math.max(1, Math.floor((Number(cfgP.sizeUsd) || 50) / Math.max(0.5, now2)) * acctsAt(cfgP.acLog, Date.now())), avg = mine?.length ? walk(mine, need) ?? mine[mine.length - 1][0] : null; keep(avg == null ? [Math.round(Date.now() / 1000), now2, z] : [Math.round(Date.now() / 1000), now2, z, +avg.toFixed(4)]); viewDirty = true; }
          const hit = cfg => lagHit(cfg, now2, z), room = cfg => Math.max(0, Math.min(0.03, now2 - Number(cfg.lagPx)));
          let miss = 0;
          if (hit(cfgL)) { say(`LIVE lag sell ${r.ticker}: our side pays ${(now2 * 100).toFixed(1)}c${k ? ' (second try)' : ''} with a cushion of ${z} for the ${left.toFixed(1)} min left, under ${cfgL.lagZ}`); try { if (await cashLive(r, now2, room(cfgL), 'lag') === 0) miss++; } catch (e) { fail('lag sell error: ' + e.message); } }
          try { miss += await books.cashOut(r, now2, hit, cfgL, room, 'lag') || 0; } catch (e) { say('books lag sell error: ' + e.message); }
          if (!miss) break;
        }
      }
    }
  }
  async function trendCheck(now) {
    const due = [...rec.values()].filter(r => !r.exit && r.ask >= KEEP_ASK && r.strike > 0 && r.result !== 'void' && r.close - now <= 330000 && r.close - now >= 200000);
    if (!due.length) return;
    const byCoin = {}; for (const r of due) (byCoin[coin(r.series)] = byCoin[coin(r.series)] || []).push(r);
    let first = true;
    for (const [c, list] of Object.entries(byCoin)) {
      if (!first) await sleep(150); first = false;
      const slope = await slopeOf(c, list[0].close);
      // MC 2026-11-14 no trend reading: on the last try before the close still keep the minute-10 sale price (m10), so Trades has it
      if (slope == null) { for (const r of list) if (!r.m10 && r.close - now < 265000) { try { const b = bids(await get(`/markets/${r.ticker}/orderbook`)), mine = r.side === 'yes' ? b.yes : b.no; r.m10 = { at: now, best: mine[0]?.[0] ?? null, px: mine.length ? +(walk(mine, BOOK_N) ?? mine[0][0]).toFixed(4) : null }; saveRec(r); viewDirty = true; } catch { } } continue; }
      for (const r of list) {
        const pct = slope * 300 / r.strike * 100 * (r.side === 'yes' ? 1 : -1), dir = Math.abs(pct) < 0.02 ? 0 : pct > 0 ? 1 : -1, x = { at: now, pct: +pct.toFixed(4), dir, keep: keepOf(leads.get(c + ':' + r.close), r.side, r.strike), keepV: KEEP_V };
        // MC 2026-11-14 Steven: keep the sale price at minute 10 on every trade, not only the ones trending against the bet, to see
        // what a cash-out would have paid against how the trade ended (also for trades that turned back into wins)
        { try { const b = bids(await get(`/markets/${r.ticker}/orderbook`)), mine = r.side === 'yes' ? b.yes : b.no; if (mine.length) { x.best = mine[0][0]; x.mid = +((x.best + 1 - ((r.side === 'yes' ? b.no : b.yes)[0]?.[0] ?? 0)) / 2).toFixed(4); const avg = walk(mine, BOOK_N); x.px = +(avg ?? mine[0][0]).toFixed(4); x.depth = mine.reduce((a, q) => a + q[1], 0); } } catch (e) { console.log(`trend ${r.ticker}: book ${e.message}`); } }
        // MC 2026-12-21 the cushion right now, kept on every market priced 98.5c or more here whether exitZ is on or not, so
        // paper can replay the early sell from this day on (note at EXIT_MID)
        if (x.mid >= EXIT_MID) { try { const v = await volAt(c, r.strike, r.side); if (v?.z != null) x.zn = +Number(v.z).toFixed(2); } catch { } }
        r.exit = x; saveRec(r); viewDirty = true;
        { const safe = cfg => Number(cfg.exitZ) > 0 && x.zn != null && x.mid >= EXIT_MID && x.zn < Number(cfg.exitZ) && x.best != null;
          if (x.zn != null && x.best != null) {
            if (safe(cfgL)) { say(`LIVE early sell ${r.ticker}: price ${(x.mid * 100).toFixed(1)}c with a cushion of ${x.zn}, under ${cfgL.exitZ}`); try { await cashLive(r, x.best, 0.01, 'hi'); } catch (e) { fail('early sell error: ' + e.message); } }
            try { await books.cashOut(r, x.best, safe, cfgL, 0.01, 'hi'); } catch (e) { say('books early sell error: ' + e.message); } } }
        // MC 2026-11-14 Steven: cash out on live too, from live's own setting (off unless turned on in Live settings)
        // MC 2026-11-15 each book reads the cash out rule from its own live rules now (Main's when it follows Main)
        { const turn = cfg => !!cfg.trendExit && dir < 0 && x.keep != null && x.keep * 100 < (cfg.trendKeep ?? 50) && x.best != null;
          if (turn(cfgL)) { try { await cashLive(r, x.best); } catch (e) { fail('cash out error: ' + e.message); } }
          if (dir < 0 && x.best != null) { try { await books.cashOut(r, x.best, turn, cfgL); } catch (e) { say('books cash out error: ' + e.message); } } }
        console.log(`trend ${c} ${r.side} ${pct >= 0 ? '+' : ''}${pct.toFixed(3)}% ${dir > 0 ? 'with' : dir < 0 ? 'against, bid ' + (x.px != null ? (x.px * 100).toFixed(1) + 'c' : 'none') : 'flat'}${x.keep != null ? ` kept ${Math.round(x.keep * 100)}%` : ''}`);
      }
    }
  }
  // what cashing out would have done against holding, on every settled rule trade that was checked, at the saved size
  function trendStats(K) {
    const S = { keep: K.trendKeep ?? 50, since: null, n: 0, with: { n: 0, won: 0 }, flat: { n: 0, won: 0 }, mild: { n: 0, won: 0 }, against: { n: 0, heldWon: 0, holdNet: 0, cashNet: 0, noBid: 0 } };
    for (const r of rec.values()) { const x = r.exit; if (!x || !r.result || r.result === 'void' || !(r.ask >= K.minAsk)) continue; S.n++; S.since = S.since == null ? r.close : Math.min(S.since, r.close);
      if (x.dir > 0) { S.with.n++; if (r.won) S.with.won++; } else if (x.dir === 0) { S.flat.n++; if (r.won) S.flat.won++; } else if (!(x.keep != null && x.keep * 100 < S.keep)) { S.mild.n++; if (r.won) S.mild.won++; }
      else { const a = S.against, px = r.avgN || r.ask, k = Math.floor(K.sizeUsd / px), cost = k * px + fee(px, k); a.n++; if (r.won) a.heldWon++; a.holdNet += (r.won ? k : 0) - cost; if (x.px == null) { a.noBid++; a.cashNet += (r.won ? k : 0) - cost; } else a.cashNet += k * x.px - fee(x.px, k) - cost; } }
    S.against.holdNet = +S.against.holdNet.toFixed(2); S.against.cashNet = +S.against.cashNet.toFixed(2); return S;
  }

  // ---------- second look ----------
  const baseTaken = tk => { const b = rec.get(tk); return !!(b && b.ask >= cfgP.minAsk && b.result !== 'void' && b.vol?.z >= 1); };
  // MC 2026-11-10 asked the same evening: "9 coins passed this round, did the recheck take them?" There was nowhere to see it.
  // Each minute's verdict per coin is now kept (the latest one per market, last few windows) and shown on the Labs page: bought,
  // or the reason it was not (price outside 91c to 95c, not far enough past the target, no current price).
  let l2log = null;
  let l2sum = null;
  async function secondLook(now, out) {
    if (!l2log) l2log = (await kv.get('kl2')) || {};
    let n = 0, touched = false; const note = (o, side, ask, left, why, took) => { const was = l2log[o.tk]; l2log[o.tk] = { coin: o.coin, close: o.close, side, ask, left: +left.toFixed(1), why, took: !!took, at: now, ...(was?.tr ? { tr: was.tr } : {}) }; touched = true; };
    // MC 2026-11-14 asked for: every second-look row should show how it ended and the money, whatever its price, judged by the
    // coin's trend line. Two additions. (1) Results: the tracker only keeps markets that were 85c or more at the mark, so a 58c
    // row never learned its result; settled rows now ask Kalshi for it, nine a minute at most, five tries each. (2) Trend: at the
    // last look of a window (4 to 5 minutes left) each coin's last five 1-minute closes are fitted with a straight line and
    // carried to the close; the side that line lands on, and that side's ask then, are kept on the row (tr). One Coinbase request
    // a coin a window, after the minute-10 trend check has run, and it stops for the minute at the first 429.
    { let asked = 0; for (const [tk, x] of Object.entries(l2log)) { if (x.res || x.close > now - 90000 || (x.rt || 0) >= 5 || asked >= 9) continue; asked++;
        try { const m = await get(`/markets/${tk}`), r = (m?.market || m)?.result; if (r === 'yes' || r === 'no') x.res = r; else x.rt = (x.rt || 0) + 1; } catch { x.rt = (x.rt || 0) + 1; } touched = true; } }
    // MC 2026-11-15 asked for a 24h / 7d / All summary and chart on top of the table: what taking these would have made. The
    // table only holds the last hour, so each row is added to a running tally once, when its result arrives. Two lines are kept:
    // (a) every coin the second look passed, bought on the leader's side at the last price seen, and (b) the side the trend line
    // pointed to, bought at that side's price at the last look, for every coin with a reading. Paper size, fee in, same sums as
    // the table. Kept by the hour for the last day and by the ET day for everything older, so it stays small.
    if (!l2sum) l2sum = (await kv.get('kl2h')) || { h: {}, d: {}, since: now };
    { const size = +cfgP.sizeUsd || 50, pay = (px, won) => { if (!(px > 0 && px < 1)) return null; const n = Math.floor(size / px); if (n < 1) return null; const c = n * px + fee(px, n); return won ? n - c : -c; }; let add = 0;
      for (const x of Object.values(l2log)) { if (!x.res || x.h) continue; x.h = 1; touched = true;
        const hk = Math.floor(x.close / 3600000) * 3600000, dk = etDay(x.close), put = (i, v, won) => { if (v == null) return; for (const [m, k] of [[l2sum.h, hk], [l2sum.d, dk]]) { const r = m[k] || (m[k] = [0, 0, 0, 0, 0, 0]); r[i]++; if (won) r[i + 1]++; r[i + 2] = +(r[i + 2] + v).toFixed(2); } add++; };
        if (!x.took && x.why !== 'held' && x.side) put(0, pay(x.ask, x.res === x.side), x.res === x.side);
        if (x.tr?.side && x.tr.ask != null) put(3, pay(x.tr.ask, x.res === x.tr.side), x.res === x.tr.side); }
      if (add) { for (const k of Object.keys(l2sum.h)) if (+k < now - 26 * 3600000) delete l2sum.h[k]; await kv.put('kl2h', l2sum); } }
    for (const o of out) {
      const left = (o.close - now) / 60000; if (left > MIN_LEFT - 1 || left < L2_MIN_LEFT) continue;
      if (rec2.has(o.tk)) continue;
      if (baseTaken(o.tk)) { note(o, rec.get(o.tk).side, rec.get(o.tk).ask, left, 'held', false); continue; }
      if (!(o.strike > 0) || o.lask == null) continue;
      if (!(o.lask >= L2_LO && o.lask <= L2_HI)) { note(o, o.leader, o.lask, left, o.lask > L2_HI ? 'over' : 'under', false); continue; }
      if (++n > 4) break;   // at most four coins a minute: each costs an order book and a price
      const b = book(await get(`/markets/${o.tk}/orderbook`)), ya = b.yesAsks[0]?.[0], na = b.noAsks[0]?.[0]; if (ya == null || na == null) continue;
      const side = ya >= na ? 'yes' : 'no', asks = side === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0][0]; if (!(ask >= L2_LO && ask <= L2_HI)) { note(o, side, ask, left, ask > L2_HI ? 'over' : 'under', false); continue; }
      const v = await volAt(o.coin, o.strike, side); console.log(`look2 ${o.coin} ${side} ${Math.round(ask * 100)}c ${left.toFixed(1)} min left: ${!v ? 'no reading' : v.src === 'stale' ? 'stale price' : v.z + ' moves clear'}`);
      if (!v || v.src === 'stale') { note(o, side, ask, left, 'noprice', false); continue; }
      if (!(v.z >= 1)) { note(o, side, ask, left, 'close:' + v.z, false); continue; }
      const avgN = walk(asks, BOOK_N), series = activeSeries().find(x => coin(x) === o.coin) || rec.get(o.tk)?.series;
      const r = { ticker: o.tk, late: 1, series, at: now, close: o.close, left: +left.toFixed(2), side, ask, depthAtAsk: asks[0][1], avgN: avgN == null ? null : +avgN.toFixed(4), strike: o.strike, title: rec.get(o.tk)?.title || null, ya, na, depth: asks.reduce((a, x) => a + x[1], 0), vol: v, src: 'cloud' };
      rec2.set(o.tk, r); saveRec2(r); viewDirty = true; note(o, side, ask, left, 'bought:' + v.z, true); say(`${o.tk} ${side.toUpperCase()} at ${Math.round(ask * 100)}c <- second look, ${left.toFixed(1)} min left`);
    }
    for (const o of out) { const left = (o.close - now) / 60000, x = l2log[o.tk]; if (!(left < L2_MIN_LEFT + 1 && left >= L2_MIN_LEFT) || !x || x.tr || !(o.strike > 0) || !CBPID[o.coin]) continue;
      let pts = null; try { const sec = Math.floor(now / 1000), raw = await advCandles(CBPID[o.coin], sec - 360, sec); pts = raw.map(k => [k[0] + 60, k[4]]).filter(p => p[0] <= sec + 5).sort((a, b) => a[0] - b[0]).slice(-5); } catch (e) { console.log(`look2 trend ${o.coin}: ${e.message}`); if (e.status === 429) break; }
      if (!pts || pts.length < 3) { x.tr = { none: 1 }; touched = true; continue; }
      const m = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / m, my = pts.reduce((a, p) => a + p[1], 0) / m; let sxx = 0, sxy = 0; for (const p of pts) { sxx += (p[0] - mx) ** 2; sxy += (p[0] - mx) * (p[1] - my); }
      const slope = sxx ? sxy / sxx : 0, proj = my + slope * (o.close / 1000 - mx), side = proj >= o.strike ? 'yes' : 'no', ask = side === 'yes' ? o.ya : (o.yb != null ? +(1 - o.yb).toFixed(4) : null);
      x.tr = { side, ask: ask > 0 && ask < 1 ? ask : null, proj: +proj.toPrecision(8), pm: +(slope * 60 / my * 100).toFixed(4), left: +left.toFixed(1) }; touched = true; await sleep(250); }
    const inWin = out.filter(o => { const l = (o.close - now) / 60000; return l <= MIN_LEFT - 1 && l >= L2_MIN_LEFT; }); if (inWin.length) console.log(`look2 minute: ${inWin.length} coins, prices ${inWin.map(o => o.coin + ' ' + (o.lask == null ? '-' : Math.round(o.lask * 100))).join(', ')}; read ${n}`);
    if (touched) { for (const k of Object.keys(l2log)) if (l2log[k].close < now - 4 * Q) delete l2log[k]; await kv.put('kl2', l2log); viewDirty = true; }
  }
  // MC 2026-11-11 asked whether the trend line could decide the buy itself. It can't at the 10-minutes-left mark: the line runs
  // from minute 5 to minute 10, after that buy. So this tests buying later instead: at minute 10 (5 minutes left), every coin's
  // leader is priced from Kalshi's order book (the average over 100 contracts, same as every buy) next to its trend line, whether
  // or not anything was bought at the mark. The Wait for the trend lab buys the ones priced at least the minimum price and at most
  // 98c whose line runs with the bet or is flat, and settles them like second-look entries. Nothing is bought for real or on
  // paper; it is Labs only, so there is something to judge it on. Higher prices at minute 10 mean smaller wins, which is the
  // question it answers. Up to 9 order books a window, one per coin.
  async function minute10(now, out) {
    for (const o of out) {
      const left = o.close - now; if (left > 330000 || left < 200000 || rec3.has(o.tk) || !(o.strike > 0)) continue;
      const slope = await slopeOf(o.coin, o.close); if (slope == null) continue;
      let b; try { b = book(await get(`/markets/${o.tk}/orderbook`)); } catch (e) { console.log(`m10 ${o.coin}: ${e.message}`); continue; }
      const ya = b.yesAsks[0]?.[0], na = b.noAsks[0]?.[0]; if (ya == null || na == null) continue;
      const side = ya >= na ? 'yes' : 'no', asks = side === 'yes' ? b.yesAsks : b.noAsks, ask = asks[0][0], avgN = walk(asks, BOOK_N);
      const pct = slope * 300 / o.strike * 100 * (side === 'yes' ? 1 : -1), dir = Math.abs(pct) < 0.02 ? 0 : pct > 0 ? 1 : -1, m = rec.get(o.tk);
      const r = { ticker: o.tk, m10: 1, series: activeSeries().find(x => coin(x) === o.coin) || m?.series, at: now, close: o.close, side, ask, avgN: avgN == null ? null : +avgN.toFixed(4), ya, na, strike: o.strike, pct: +pct.toFixed(4), dir, mark: m ? { side: m.side, ask: m.ask } : null };
      rec3.set(o.tk, r); saveRec3(r); viewDirty = true;
      console.log(`m10 ${o.coin} ${side} ${Math.round(ask * 100)}c trend ${pct >= 0 ? '+' : ''}${pct.toFixed(3)}% ${dir > 0 ? 'with' : dir < 0 ? 'against' : 'flat'}`);
    }
    { const old = []; for (const [k, r] of rec3) if (r.close < now - 21 * 86400000) old.push(k); if (old.length) { for (const k of old) rec3.delete(k); dropT('k3', old); } }
  }
  async function settle3(now) {
    let k = 0;
    for (const r of rec3.values()) {
      if (r.result || now < r.close + 60000) continue;
      const b = rec.get(r.ticker) || rec2.get(r.ticker); let res = b?.result;
      if (!res) { if (++k > 6) break; const j = await get(`/markets/${r.ticker}`); res = j?.market?.result; }
      if (res !== 'yes' && res !== 'no') { if (res === 'void' || now > r.close + 6 * 3600000) { r.result = 'void'; saveRec3(r); viewDirty = true; } continue; }
      r.result = res; r.won = res === r.side; saveRec3(r); viewDirty = true;
    }
  }
  // MC 2026-11-15 paper buys and sells by hand (asked for after the scanner's Buy turned out to be live only). A hand buy is its
  // own record in kh: the market, side, the price the book would have filled the paper size at when Buy was pressed, and the
  // contracts. The paper book takes these as they are, past every rule, stop, cap and the playbook, the same way a hand buy on
  // live skips them, and they never count toward the rule's analytics or the labs. A hand sell works on any open paper position
  // (the rule's or a hand buy): psold on the record holds the price the book's buyers would have paid, and the book scores the
  // trade at that instead of the settlement. Nothing here touches Kalshi's order endpoints or needs keys.
  sql.exec('CREATE TABLE IF NOT EXISTS kh (tk TEXT PRIMARY KEY, close INTEGER, j TEXT)');
  let recH = null; const loadH = () => { if (recH) return recH; recH = new Map(); for (const r of sql.exec('SELECT j FROM kh')) { try { const j = JSON.parse(r.j); recH.set(j.ticker, j); } catch {} } return recH; };
  const saveH = r => sql.exec('INSERT OR REPLACE INTO kh (tk, close, j) VALUES (?, ?, ?)', r.ticker, r.close, JSON.stringify(r));
  async function settleH(now) {
    let k = 0;
    for (const r of loadH().values()) {
      if (r.result || now < r.close + 60000) continue;
      let res = rec.get(r.ticker)?.result; if (!res) { if (++k > 6) break; const j = await get(`/markets/${r.ticker}`); res = j?.market?.result; }
      if (res !== 'yes' && res !== 'no') { if (res === 'void' || now > r.close + 6 * 3600000) { r.result = 'void'; saveH(r); viewDirty = true; } continue; }
      r.result = res; r.won = res === r.side; saveH(r); viewDirty = true; say(`settled ${r.ticker} (paper, by hand): ${r.won ? 'won' : 'LOST'}`);
    }
  }
  // the open paper position in a market, from the last book run: the rule's trade, a second look, or a hand buy
  const paperPos = tk => { const t = (pnT || []).find(t => t.mk === tk && !t.capped && !t.done); return t ? { t, r: t.hand ? loadH().get(tk) : t.mp ? (fRows.find(r => r.tk === tk && fsKeep(r, fsC())) || fRows.find(r => r.tk === tk)) : t.bc ? bRows.find(r => r.tk === tk) : t.hl ? hRows.find(r => r.tk === tk) : t.ll ? llFirst(cfgP, llRows).find(r => r.tk === tk) : t.sc ? sRows.find(r => r.tk === tk) : t.late ? (t.hc ? rec5.get(tk) : t.lw ? rec4.get(tk) : rec2.get(tk)) : rec.get(tk), save: t.hand ? saveH : t.mp ? r => fSave(etDay(r.close)) : t.bc ? r => bSave(etDay(r.close)) : t.sc ? r => sSave(etDay(r.close)) : t.late ? (t.lw ? saveRec4 : saveRec2) : saveRec } : null; };
  async function paperBuyQuote(tk, side) {
    tk = String(tk || ''); const s = handMkt(tk, side); if (!s) return { ok: false, msg: 'Unknown market.' };
    kalshiView(); if (loadH().has(tk) || (pnT || []).some(t => t.mk === tk && !t.capped)) return { ok: false, msg: 'Paper already holds this market.' };
    let m, ob; try { [m, ob] = await Promise.all([get(`/markets/${tk}`), get(`/markets/${tk}/orderbook`)]); m = m?.market || m; } catch { return { ok: false, msg: 'Could not read the market. Try again.' }; }
    const now = Date.now(), close = Date.parse(m?.close_time); if (!(close > now + 20000)) return { ok: false, msg: 'That market is about to close, too late to buy.' };
    const b = book(ob), mine = b[side === 'yes' ? 'yesAsks' : 'noAsks'], best = mine[0]?.[0] ?? null; if (best == null) return { ok: false, msg: `Nobody is selling ${side.toUpperCase()} right now.` };
    const size = cfgP.sizeUsd, n = Math.floor(size / best), depth = mine.reduce((a, l) => a + l[1], 0), est = Math.min(n, depth); if (est < 1) return { ok: false, msg: 'Your paper size is too small for one contract at this price.' };
    const avg = walk(mine, est) ?? best, fe = fee(avg, est), cost = +(est * avg + fe).toFixed(2), cn = coin(s), mark = close - 10 * 60000;
    const notes = [now < mark ? `${Math.round((mark - now) / 60000)} min before the trade check` : `after the trade check (${Math.max(0, Math.round((close - now) / 60000))} min left)`];
    return { ok: true, paper: 1, tk, coin: cn, side, best, avg: +avg.toFixed(4), maxPx: +avg.toFixed(4), room: 0, n, est, size, cost, fee: fe, ifWin: +(est - cost).toFixed(2), ifLose: -cost, close, notes, series: s, strike: m?.floor_strike ?? m?.cap_strike ?? null, ya: b.yesAsks[0]?.[0] ?? null, na: b.noAsks[0]?.[0] ?? null };
  }
  async function paperSellQuote(tk) {
    tk = String(tk || ''); kalshiView(); const p = paperPos(tk); if (!p?.r) return { ok: false, msg: 'Paper has no open position in that market.' };
    if (p.r.psold) return { ok: false, msg: 'That paper position is already sold.' }; if (Date.now() >= p.t.close) return { ok: false, msg: 'That market has closed; it settles by itself.' };
    let ob; try { ob = await get(`/markets/${tk}/orderbook`); } catch { return { ok: false, msg: 'Could not read the market. Try again.' }; }
    const bb = bids(ob), mine = p.t.side === 'yes' ? bb.yes : bb.no, best = mine[0]?.[0] ?? null; if (best == null) return { ok: false, msg: 'Nobody is buying right now, so there is nothing to sell into.' };
    const n = p.t.n, depth = mine.reduce((a, l) => a + l[1], 0), est = Math.min(n, depth), avg = walk(mine, est) ?? best, fe = fee(avg, n), proceeds = +(n * avg - fe).toFixed(2);
    return { ok: true, paper: 1, tk, coin: p.t.coin, side: p.t.side, left: n, est, best, avg: +avg.toFixed(4), minPx: +avg.toFixed(4), proceeds, pnl: +(proceeds - p.t.cost).toFixed(2), ifWin: +(n - p.t.cost).toFixed(2), ifLose: -p.t.cost, paid: p.t.px };
  }
  async function settle2(now) {
    let k = 0;
    for (const r of rec2.values()) {
      if (r.result || now < r.close + 60000) continue;
      const b = rec.get(r.ticker); let res = b?.result, fin0 = b?.final;
      if (!res) { if (++k > 6) break; const j = await get(`/markets/${r.ticker}`); res = j?.market?.result; if (j?.market) fin0 = fin(j.market); }
      if (res !== 'yes' && res !== 'no') { if (res === 'void' || now > r.close + 6 * 3600000) { r.result = 'void'; saveRec2(r); viewDirty = true; } continue; }
      r.result = res; r.won = res === r.side; r.final = fin0 ?? null; saveRec2(r); viewDirty = true; say(`settled ${r.ticker} (second look): ${r.won ? 'won' : 'LOST'}`);
    }
    for (const r of rec4.values()) {
      if (r.result || now < r.close + 60000) continue;
      const b = rec.get(r.ticker); let res = b?.result, fin0 = b?.final;
      if (!res) { if (++k > 6) break; const j = await get(`/markets/${r.ticker}`); res = j?.market?.result; if (j?.market) fin0 = fin(j.market); }
      if (res !== 'yes' && res !== 'no') { if (res === 'void' || now > r.close + 6 * 3600000) { r.result = 'void'; saveRec4(r); viewDirty = true; } continue; }
      r.result = res; r.won = res === r.side; r.final = fin0 ?? null; saveRec4(r); viewDirty = true; say(`settled ${r.ticker} (later watched): ${r.won ? 'won' : 'LOST'}`);
    }
    for (const r of rec5.values()) {
      if (r.result || now < r.close + 60000) continue;
      const b = rec.get(r.ticker); let res = b?.result, fin0 = b?.final;
      if (!res) { if (++k > 6) break; const j = await get(`/markets/${r.ticker}`); res = j?.market?.result; if (j?.market) fin0 = fin(j.market); }
      if (res !== 'yes' && res !== 'no') { if (res === 'void' || now > r.close + 6 * 3600000) { r.result = 'void'; saveRec5(r); viewDirty = true; } continue; }
      r.result = res; r.won = res === r.side; r.final = fin0 ?? null; saveRec5(r); viewDirty = true; say(`settled ${r.ticker} (high confidence, later): ${r.won ? 'won' : 'LOST'}`);
    }
  }

  // ---------- repair of stale volatility readings ----------
  // MC 2026-11-10 before 1.0.39 a reading could come from a Coinbase candle list minutes behind (an XRP trade read 0.000% from its
  // target with Kalshi at 92c). Those readings carry no age, so they are found by what they claimed: any un-aged reading whose
  // win chance sat 15 points or more under the price paid is rebuilt from Coinbase's history for that minute. If the rebuilt
  // margin differs by more than a third of a typical 10-minute move the reading is replaced (the old numbers are kept under
  // `was`), the Learned call is redone from that morning's fit, and every playbook re-judges the trade on the next view, paper
  // bank included. Readings that hold up are marked checked. A probe that evening showed the plain candles URL running about
  // 3 minutes behind as a matter of course, so after the suspects every other un-aged reading is rechecked the same way, newest
  // first, and older trades with no 10-minute measure get one (v2 and Learned then reach back as far as the readings do).
  // Up to forty a minute from the cron tick (most need no request now), five minutes off after a 429 without using up a try, kept away from the trade check, three tries each.
  let fixAt = 0;
  // MC 2026-11-15 the AI checked playbook needs the trend and likely readings on every trade to show a history in Labs. Trades
  // recorded before today do not have them, so they are worked out from Coinbase's minute history, newest first, on the same
  // request allowance as the repair pass (the candles of one coin are shared between its trades). Two tries a trade.
  // the readings kept on a live row: distance from the target in usual moves and as a share of the price, the 10-minute move,
  // and the chart readings
  const volPick = v => ({ z: v.z ?? null, margin: v.margin ?? null, sigma: v.sigma ?? null, z10: v.z10 ?? null, tl: v.tl ?? null, lk: v.lk ?? null, sw: v.sw ?? null, dp: v.dp ?? null, r2: v.r2 ?? null, pv: v.pv ?? null, src: v.src || null, from: v.from || null });
  // every live trade with a fill, Main's and the books', for the export under Trades
  // MC 2026-11-19 a later-watched buy exported the trade check's readings (cushion 0.41 on a buy made at 1.0 or more), which
  // made it look like the tracker bought under its own bar. It now exports the readings taken when it was bought.
  // MC 2026-12-20 Mitchell asked how often live passes because the price fell since the read, and how those markets ended. The
  // export held fills only and the page keeps the last 150 orders, about a day. skips=true returns the orders that were passed
  // instead, each with its reason, the price read and how the market settled. The normal export is unchanged.
  // MC 2026-12-23 Mitchell, on the list of his 108 live losses: "would be cool in analytics to see live past trades and see settings now
  // prevent this take". nowWhy reads one filled trade against Main's settings of this minute, with the same tests the buys go
  // through, by how it was bought: the trade check, a later buy, a Full Signal pick, Strong cushion, BTC catch-up or Market
  // sweep. It returns the reasons it would be skipped, [] when it would still be bought, null when it was bought by hand or its
  // readings were not kept. Left out because they hang on the other trades of the day: most trades a window, protect profit,
  // the daily stops, the crowd test and coins sitting out a cold spell. It only reads; nothing here is used to buy.
  // MC 2026-12-23 Mitchell, on HYPE Dec 5 ("still taken") and BTC Nov 22 (no tag): "these are the unavoidable ones?". Neither was. HYPE was
  // read at 91.1c and filled at 86c: the price-fell check (dropWhy, on since Dec 8) passes on that now, so a buy from before that
  // day is held to it by its fill. Later buys went through the check itself and are not judged again. BTC's readings were not
  // kept, but its price alone is under the Full Signal floor: price, half hour, coin and switches are now judged without readings.
  const DROP_FROM = Date.parse('2026-12-08T13:00:00Z');
  function nowWhy(x, kind) {
    if (kind === 'hand') return null; const c = cfgL, b = rec.get(x.tk), v = x.vol || (x.late ? rec4.get(x.tk)?.vol : b?.vol) || null, chk = kind === 'chk', cn = x.coin, f = [];
    const rd = !!v && v.z != null, ask = x.ask ?? x.paperPx ?? x.fl?.ask ?? (chk ? b?.ask : null) ?? x.px, px = (chk && b?.avgN) || ask, z = rd ? +v.z : null, left = (x.close - x.at) / 60000, ct = q => (q * 100).toFixed(1).replace(/\.0$/, '') + '¢', pc = q => (q * 100).toFixed(2) + '%', n2 = q => +(+q).toFixed(2);
    if (c.coins?.length && !c.coins.includes(cn)) f.push(`${cn} is turned off`);
    if (+c.cbOnly === 1 && v?.from && v.from !== 'adv' && v.from !== 'exchange') f.push(`read from ${SRCNM[v.from] || v.from}, not Coinbase`);
    const hO = holOff(c, x.at, etHour), rv = rd ? { vol: v } : { vol: { z: 9 } };   // without readings a cushion bar is given the benefit of the doubt
    if (hO && !(chk && Number(c.holZ) > 0 && rv.vol.z >= Number(c.holZ) - 1e-9)) f.push(`holiday (${holName(x.at, etHour)})`); else if (offAt(c, x.at, etHour) && !(chk && offPass(c, rv, x.at, etHour))) f.push(`${slotName(slotOf(x.at, etHour))} is off`);
    if (c.mpNews !== 0 && newsAt(x.close)) f.push('release blackout');
    const band = (lo, hi) => { if (ask < lo - 1e-9) f.push(`price ${ct(ask)} under ${ct(lo)}`); else if (ask > hi + 1e-9) f.push(`price ${ct(ask)} over ${ct(hi)}`); }, zMin = q => { if (rd && z < q - 1e-9) f.push(`cushion ${n2(z)} under ${n2(q)}`); };
    if (x.at < DROP_FROM && x.px > 0) { const d = Math.max(0, Math.min(10, +(c.dropC ?? 2) || 0)), fell = (ask - x.px) * 100; if (d && fell >= d - 1e-6) f.push(`price fell ${fell.toFixed(1)}¢ before the order`); }
    if (chk && !rd) band(c.minAsk ?? 0.9, Math.max(c.maxAsk ?? 0.99, Number(c.hiPx) || 0));
    else if (chk) { zMin(Math.max(Number(c.chkZ) || 1, coinBar(c, cn, x.side))); if (!lkPass(c, v.lk, z)) f.push(v.lk == null ? 'no likely line' : `likely line ${pc(v.lk)} under ${n2(c.chkLk)}%`); if (!swPass(c, v.sw, px, v.lk)) f.push('lead all new'); if (!gapOk(c, v)) f.push('spike past the trend'); if (!sprOk(c, { spr: sprOf(b) })) f.push(`buy/sell gap ${sprOf(b)}¢ is ${n2(c.chkSpr)}¢ or more`);
      if (+c.chkLone && b && loneOf(c, b, winOf(b.close))) f.push('lone turn'); if (v.dp != null && v.dp <= -2) f.push(`swung ${n2(v.dp)} moves`); if (v.r2 != null && v.r2 >= 0.7) f.push('path too straight'); band(c.minAsk ?? 0.9, hiTop(c, z)); }
    else if (kind === 'late') { if (c.lateBuy !== 1) f.push('later buys are off'); const m = c.lateM ?? 0.2; zMin(Math.max(1 + m, c.lateZ ?? 1)); if (v?.dp != null && v.dp <= -2 + m) f.push(`swung ${n2(v.dp)} moves`); if (v?.r2 != null && v.r2 >= 0.7 - m) f.push('path too straight'); band(c.minAsk ?? 0.9, c.maxAsk ?? 0.99); }
    else if (kind === 'mp') { if (c.mpBuy !== 1) f.push('Full Signal picks are off'); zMin(c.mpZ ?? MPZ); const lb = c.mpLk ?? MPLK; if (rd && lb > 0 && !(v.lk >= lb / 100 - 1e-12)) f.push(v.lk == null ? 'no likely line' : `likely line ${pc(v.lk)} under ${n2(lb)}%`); if (v?.dp != null && v.dp <= -(c.mpDp ?? MPD)) f.push(`swung ${n2(v.dp)} moves`); band(c.mpMin ?? 0.85, c.mpMax ?? MPX);
      if (x.mpE != null && x.mpE < (c.mpEdge ?? MPE) - 1e-9) f.push(`check +${n2(x.mpE)}¢ under +${n2(c.mpEdge ?? MPE)}¢`); if (left > 10.05) { if (c.mpNoPre === 1) f.push('before the trade check'); else if (rd && z < (c.mpPreZ ?? 2) - 1e-9) f.push(`cushion ${n2(z)} under ${n2(c.mpPreZ ?? 2)} before the trade check`); } else if (left < (c.mpEnd ?? 4) - 0.05) f.push(`under ${c.mpEnd ?? 4} min left`); }
    else if (kind === 'sc') { if (c.scBuy !== 1) f.push('Strong cushion is off'); }
    else if (kind === 'bc') { if (c.bcBuy !== 1) f.push('BTC catch-up is off'); else { zMin(bcZOf(c)); if (c.bcWait === 1 && left > 7) f.push('BTC catch-up now waits 2 minutes'); } }
    else if (kind === 'll') { if (c.llBuy !== 1) f.push('Late lock is off'); else { const o = llOf(c); if (ask < o.lo - 1e-9 || ask > o.hi + 1e-9) f.push(`price ${ct(ask)} outside ${ct(o.lo)} to ${ct(o.hi)}`); } }
    else if (kind === 'hl') { if (c.hlBuy !== 1) f.push('Price held is off'); else { const o = hlOf(c); zMin(o.z); if (ask > o.cap + 1e-9) f.push(`price ${ct(ask)} over ${ct(o.cap)}`); if (x.vol?.dp != null && x.vol.dp <= HL.dp + 1e-9) f.push(`swung ${Math.abs(x.vol.dp).toFixed(1)} moves against before the check`); } }
    else if (kind === 'eb') { if (c.ebBuy !== 1) f.push('Early pick is off'); else { const o = ebOf(c); zMin(o.z); band(o.lo, o.hi); } }
    else if (kind === 'ms') { if (c.msBuy !== 1) f.push('Market sweep is off'); else { if (ask < msMinOf(c) - 1e-9) f.push(`price ${ct(ask)} under ${ct(msMinOf(c))}`); const dq = b?.vol?.dp; if (msSwung(c, dq)) f.push(`swung ${Math.abs(dq).toFixed(1)} moves against before the check`); } }
    return f.length || rd ? f : null; }
  const kindOf = x => x.hand ? 'hand' : x.mp || x.strat === 'mp' ? 'mp' : x.bc ? 'bc' : x.eb || x.strat === 'eb' ? 'eb' : x.strat === 'hl' ? 'hl' : x.strat === 'll' ? 'll' : x.sc || x.strat === 'sc' ? 'sc' : x.ms ? 'ms' : x.late ? 'late' : 'chk';
  // MC 2026-12-25 Mitchell, after asking on Christmas Eve and Christmas Day what the day would have made: "I wish there was a way I could
  // see total of day if taken ... for half hours off, if there were on what would they be, holidays off what would they be on my
  // settings for the day, in total, instead of keep asking you". whatIf replays a book's trade checks and later buys with its own
  // settings four ways: as set, trading holidays, trading the off half hours and days, and both. Same tests as the buys (the
  // playbook's filter, price band, coins, Coinbase only, most trades a window) and the same size-ups, held to the close, at the
  // price at the check, after fees. The Passed table's "Time switched off" row could not answer it: it puts holidays and half
  // hours in one line, leaves the window cap out and has no later buys. Left out: Full Signal, sweep, Strong cushion and BTC
  // catch-up buys, early sells, protect profit and the daily stops. Reads only. Kept a minute per book.
  // MC 2026-12-25 (later) Mitchell on the wording and the rows: "something like 'if trading was on today' and have a section below for 1/2
  // hours if on, holiday if on, blackout if on with current settings". The release blackout is its own row now (news), and the
  // last row is all of them on together.
  // MC 2026-12-25 (evening) switched off at 2:10 PM while the restarts were traced, and back now: it was not the cause. With 30,685 rows
  // the most memory the tracker needs is the same with it and without it, and it takes about a quarter of a second, once a minute at most.
  const wiMemo = {};
  function whatIf(bk) {
    const pap = bk === 'paper', cfg = pap ? cfgP : cfgL; if (!cfg) return { ok: false }; const now = Date.now(), key = JSON.stringify(cfg), mm = wiMemo[bk]; if (mm && mm.key === key && now - mm.at < 60000) return mm.v;
    const sizes = pap ? Array(acctsAt(cfg.acLog, now) || 1).fill(cfg.sizeUsd) : [Number(ctl().sizeUsd) || 0, ...books.sizesOn()].filter(x => x > 0), day = etDay(now), from = now - 31 * 864e5, labs = labDefs(cfg), hol = +cfg.hol === 1, half = offSlots(cfg).size > 0 || !!(cfg.skipDays && Object.values(cfg.skipDays).some(x => x?.length));
    const ALLH = { skipSlots: [], skipHours: [], skipDays: null }, sc = { set: cfg, half: { ...cfg, ...ALLH }, hol: { ...cfg, hol: 0 }, news: { ...cfg, mpNews: 0 }, all: { ...cfg, ...ALLH, hol: 0, mpNews: 0 } };
    const okBase = r => !(cfg.coins?.length && !cfg.coins.includes(coin(r.series))) && !(+cfg.cbOnly === 1 && r.vol?.from && r.vol.from !== 'adv' && r.vol.from !== 'exchange') && (r.result === 'yes' || r.result === 'no') && r.vol?.z != null && r.close > from;
    const chk = [], late = [];
    for (const r of rec.values()) { if (!okBase(r) || !(r.ask >= cfg.minAsk) || r.ask > hiTop(cfg, r.vol.z) + 1e-9) continue; const sid = stratAt(pap ? cfg.strat : ctl().strat, r.at), lab = labs.find(l => l.id === sid), v = r.vol; if (!lab && sid !== 'rule') continue;
      let f = sid === 'rule'; if (!f) try { f = lab.filter({ px: r.avgN || r.ask, win: 9, same: 9, z: v.z, z2: v.z2 ?? null, z10: v.z10 ?? null, tl: v.tl ?? null, lk: v.lk ?? null, sw: v.sw ?? null, dp: v.dp ?? null, r2: v.r2 ?? null, spr: sprOf(r), lone: loneOf(cfg, r, winOf(r.close)) ? 1 : 0, c: coin(r.series), sd: r.side, kf: null, pl: r.lp ?? null }) === true; } catch { }
      if (f && !(leadWhy(cfg, coin(r.series), v.margin ?? null))) chk.push(r); }
    if (pap ? cfg.lateBuy !== 0 : cfg.lateBuy === 1) { const m = cfg.lateM ?? 0.2, zb = Math.max(1 + m, cfg.lateZ ?? 1); for (const r of rec4.values()) if (okBase(r) && r.vol.z >= zb - 1e-9 && lateMOk(r.vol, m) && r.ask >= cfg.minAsk && r.ask <= (cfg.maxAsk ?? 0.99) + 1e-9 && !(cfg.lateCrowd !== 0 && r.crowd)) late.push(r); }
    const one = (r, lt) => { const px = r.avgN || r.ask, up = 1 + (strongUp(cfg, r, !lt) || strongLate(cfg, r, lt)) / 100; let t = 0; for (const s of sizes) { const n = Math.floor(s * up / px); t += (r.result === r.side ? n * (1 - px) : -n * px) - fee(px, n); } return +t.toFixed(2); };
    const cap = cfg.winCap ?? 9, run = c => { const nw = r => c.mpNews !== 0 && !!newsAt(r.close), by = new Map(), out = []; for (const r of chk) if (!nw(r) && (!offAt(c, r.at, etHour) || offPass(c, r, r.at, etHour))) { const a = by.get(r.close) || []; a.push(r); by.set(r.close, a); }
      const got = new Map(); for (const [cl, a] of by) { a.sort((x, y) => hiOver(cfg, x) - hiOver(cfg, y) || y.vol.z - x.vol.z); const s = a.slice(0, cap); got.set(cl, s.length); for (const r of s) out.push([r, 0]); }
      const has = new Set(out.map(x => x[0].ticker)); for (const r of [...late].sort((x, y) => x.at - y.at)) { if (has.has(r.ticker) || nw(r) || offAt(c, r.at, etHour) || (got.get(r.close) || 0) >= cap) continue; has.add(r.ticker); got.set(r.close, (got.get(r.close) || 0) + 1); out.push([r, 1]); }
      return out; };
    const rng = { d1: r => pDay(r.close) === day, d7: r => r.close > now - 7 * 864e5, d30: r => r.close > now - 30 * 864e5 }, v = { ok: true, at: now, n: sizes.length, hol, half, holZ: Number(cfg.holZ) || 0, offZ: Number(cfg.offZ) || 0, today: holOff({ ...cfg, hol: 1 }, now, etHour) ? holName(now, etHour) : null, news: cfg.mpNews !== 0, newsToday: NEWS_LIST.filter(e => etDay(e[0]) === day).map(e => NEWS_NAME[e[1]]).join(', ') || null, slots: [...offSlots(cfg)].sort((a, b) => a - b).map(slotName), s: {} };
    const base = run(sc.set), bset = new Set(base.map(x => x[0].ticker));
    for (const id of ['set', 'half', 'hol', 'news', 'all']) { const T = id === 'set' ? base : run(sc[id]), o = { t: [] }; for (const [k, f] of Object.entries(rng)) { const a = T.filter(x => f(x[0])); o[k] = [a.filter(x => x[0].result === x[0].side).length, a.filter(x => x[0].result !== x[0].side).length, +a.reduce((s, x) => s + one(...x), 0).toFixed(2)]; }
      o.t = T.filter(x => rng.d7(x[0]) && (id === 'set' ? rng.d1(x[0]) : !bset.has(x[0].ticker))).sort((x, y) => y[0].at - x[0].at).slice(0, 60).map(([r, lt]) => [r.at, coin(r.series), r.side, r.avgN || r.ask, +(+r.vol.z).toFixed(2), r.result === r.side ? 1 : 0, one(r, lt), lt, rng.d1(r) ? 1 : 0]); v.s[id] = o; }
    // MC 2026-12-27 the 30 days of trades "as your settings are", one short row each (close, coin, later buy, cushion, won, price), so a
    // question like "how do these do when only 3 or 4 coins are priced high" can be answered from the tracker's own rule and not a copy of it
    v.s.set.l30 = base.filter(x => rng.d30(x[0])).map(([r, lt]) => [r.close, coin(r.series), lt, +(+r.vol.z).toFixed(2), r.result === r.side ? 1 : 0, r.avgN || r.ask]);
    wiMemo[bk] = { key, at: now, v }; return v; }
  async function liveAll(skips = false) { if (skips === 'whatif' || skips === 'whatifp') { await load(); await books.load(); return whatIf(skips === 'whatifp' ? 'paper' : 'live'); } if (skips === 'slow') return { now: Date.now(), calls: kLog.length, from: kLog[0]?.[0] || null, slow: kSlow, src: vSrc, db: sql.databaseSize, w: wLog, born: wBorn };
    await load(); await books.load();
    if (skips === 'now') return [...L.values(), ...books.allRows()].filter(x => x.fill > 0 && x.close).map(x => { const kd = kindOf(x); return [x.close, x.coin, x.side, kd, nowWhy(x, kd)]; });   // MC 2026-12-23 note at nowWhy
    if (skips) { const sk = (x, acct) => ({ acct, tk: x.tk, coin: x.coin, side: x.side, at: x.at, close: x.close, ask: x.ask ?? x.paperPx ?? null, why: x.skipped, strat: x.strat || null, late: x.late ? 1 : 0, result: rec.get(x.tk)?.result || null });
      return [...[...L.values()].filter(x => x.skipped && !(x.fill > 0)).map(x => sk(x, 'Main')), ...books.allRows().filter(x => x.skipped && !(x.fill > 0)).map(x => sk(x, books.nameOf(x)))].sort((a, b) => b.at - a.at); }
    // MC 2026-12-20 kind: which rule made the buy. The export said late or not, so a Market sweep or BTC catch-up buy could not be told from a later buy when going through the live record.
    const one = (x, acct) => ({ acct, tk: x.tk, coin: x.coin, side: x.side, at: x.at, close: x.close, px: x.px ?? null, fill: x.fill ?? 0, cost: x.cost ?? null, hand: x.hand ? 1 : 0, strat: x.strat || null, result: x.result || null, won: x.won ?? null, pnl: x.pnl ?? null, strike: x.strike ?? rec.get(x.tk)?.strike ?? null, final: x.final ?? rec.get(x.tk)?.final ?? null, sold: x.sold ? { px: x.sold.px, fill: x.sold.fill } : null, mpE: x.mpE ?? null, v: x.vol || (x.hand ? null : x.late && rec4.get(x.tk)?.vol ? volPick(rec4.get(x.tk).vol) : (rec.get(x.tk)?.vol ? volPick(rec.get(x.tk).vol) : null)), late: x.late ? 1 : 0, kind: kindOf(x) });
    return [...[...L.values()].filter(x => x.fill > 0).map(x => one(x, 'Main')), ...books.allRows().filter(x => x.fill > 0).map(x => one(x, books.nameOf(x)))].sort((a, b) => b.at - a.at); }
  let tfAt = 0, tfN = 0, tfReset = false;
  // MC 2026-11-16 asked for: find deposits and withdrawals on their own, for Steven's copy and his. Kalshi lists both
  // (/portfolio/deposits, /portfolio/withdrawals, amounts in cents). Read every 6 hours, or soon after the Money box asks; only
  // applied ones count. When Kalshi answers, its list is the one used and hand-entered notes stay as a fallback for when it doesn't.
  let kmoney = null, moneyAt = 0;
  // MC 2026-12-19 Mitchell, after a bad save reset 14 live settings: "add that", an Undo the last live change. Each Main live save
  // (the rules, and the size, daily stop, profit target and cash floor) keeps the values it replaced; saves within two minutes
  // of each other count as one change, since one Save on the page sends the rules and the limits apart. Undo puts those back and
  // keeps what it replaced, so a second tap redoes. Main only: accounts with their own settings are not covered.
  let undoL = null;
  const UNDO_CTL = ['sizeUsd', 'dailyLossUsd', 'allWinUsd', 'minBank'];
  async function undoKeep(part, prev, ch) { const now = Date.now(), u = undoL && !undoL.rev && now - undoL.at < 120000 ? undoL : { at: now, rules: {}, limits: {}, ch: [] };
    for (const [k, v] of Object.entries(prev)) if (!(k in u[part])) u[part][k] = v; u.ch = [...(u.ch || []), ...ch].slice(-40); u.at = now; delete u.rev; undoL = u; await kv.put('kundoL', u); }
  async function moneySync(now, force = false) {
    if (!hasKeys() || (!force && (now - moneyAt < 600000 || (kmoney?.at && now - kmoney.at < 6 * 3600000 && !kmoney.want)))) return; moneyAt = now;
    const ms = t => +t > 0 ? (+t < 1e12 ? +t * 1000 : +t) : null, pull = async (path, key) => { const out = []; let cur = '';
      for (let i = 0; i < 4; i++) { const r = await kreq('GET', `/portfolio/${path}?limit=500${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`);
        if (!r?.ok) return { err: r?.status || 'no answer' }; out.push(...(r.j?.[key] || [])); cur = r.j?.cursor; if (!cur || !(r.j?.[key] || []).length) break; }
      return { list: out }; };
    const [d, w] = [await pull('deposits', 'deposits'), await pull('withdrawals', 'withdrawals')];
    if (d.err || w.err) { kmoney = { ...(kmoney || {}), at: now, want: 0, err: `Kalshi answered ${d.err || w.err}` }; await kv.put('kmoney', kmoney); viewDirty = true; return; }
    const one = (x, sign) => ({ id: 'k' + x.id, at: ms(x.finalized_ts) || ms(x.created_ts) || now, usd: sign * Math.round(+x.amount_cents || 0) / 100, fee: Math.round(+x.fee_cents || 0) / 100, note: `${x.type || ''} ${sign > 0 ? 'deposit' : 'withdrawal'}`.trim(), auto: 1 });
    const list = [...d.list.filter(x => x.status === 'applied').map(x => one(x, 1)), ...w.list.filter(x => x.status === 'applied').map(x => one(x, -1))].sort((a, b) => a.at - b.at);
    kmoney = { at: now, want: 0, err: null, list, pend: [...d.list, ...w.list].filter(x => x.status === 'pending').length };
    await kv.put('kmoney', kmoney); viewDirty = true; say(`money: ${list.length} deposit${list.length === 1 ? '' : 's'} and withdrawals from Kalshi`);
  }
  async function trendFill(now, max = 60) {
    if (now - tfAt < 50000) return; tfAt = now;
    if (!tfReset) { tfReset = true; if (!(await kv.get('tfReset1'))) { for (const r of rec.values()) if (r.vol && r.vol.dp === undefined && r.vol.tlTry) { delete r.vol.tlTry; saveRec(r); } await kv.put('tfReset1', 1); } }
    // hand buys from before their readings were kept: worked out from Coinbase's history at the moment of the buy, a few a pass
    { const hs = [...L.values(), ...books.allRows()].filter(x => x.hand && x.fill > 0 && x.strike > 0 && !x.vol && (x.volTry || 0) < 2 && x.at > now - 21 * 86400000).sort((a, b) => b.at - a.at).slice(0, PAID ? 200 : 20);
      CCB = CCB_MAX; for (const x of hs) { try { const v = await volPast(x.coin, x.strike, x.side, x.at); if (v) x.vol = volPick(v); else x.volTry = (x.volTry || 0) + 1; if (L.get(x.tk) === x) saveL(x); else books.saveAny(x); viewDirty = true; }
        catch (e) { if (e.status === 'budget' || /subrequest/i.test(e.message || '')) break; if (e.status === 429) { tfAt = now + 5 * 60000; return; } x.volTry = (x.volTry || 0) + 1; break; } } }
    // MC 2026-12-11 Mitchell lowered Full Signal's lowest price to 88c and "Your live setup" fell $49 on two 88c to 89c paper picks
    // that lost: "even with likely line?". Nobody could say, a paper pick never kept its likely line, so the line could not hold
    // old picks to the floor. A pick now keeps it when it is recorded (lk), and picks from before are worked out here from
    // Coinbase's history at the moment of the pick, a few a pass, the way hand buys are above. Two tries, then left unknown.
    // MC 2026-12-11 same night: "it's been doing this a lot tonight", the board stuck on "waiting for the tracker's first read". A
    // ten-minute log watch showed Coinbase answering 429 to 12 of the live readings, which then fell back to prices up to 7 minutes
    // old. This backfill was taking up to 40 picks a pass, every 50 seconds, from the same Coinbase allowance the live readings
    // use. It now takes 3 a pass, only in the quiet minutes of a window (from 12 minutes in to 2 minutes into the next, clear of
    // the trade check and the later buys), and stops for 15 minutes after a 429.
    const wm = new Date(now).getUTCMinutes() % 15, quiet = wm >= 12 || wm < 2;
    if (quiet && now >= (globalThis.__lkHold || 0)) { const fs = fRows.filter(r => r.lk === undefined && r.strike > 0 && (r.lkTry || 0) < 2 && r.at < now - 120000).sort((a, b) => b.at - a.at).slice(0, 3), days = new Set();
      CCB = CCB_MAX; for (const r of fs) { try { const v = await volPast(r.c, r.strike, r.side, r.at); if (v) r.lk = v.lk ?? null; else r.lkTry = (r.lkTry || 0) + 1; days.add(etDay(r.close)); }
        catch (e) { if (e.status === 'budget' || /subrequest/i.test(e.message || '')) break; if (e.status === 429) { globalThis.__lkHold = now + 15 * 60000; break; } r.lkTry = (r.lkTry || 0) + 1; days.add(etDay(r.close)); break; } }
      for (const d of days) fSave(d); if (days.size) viewDirty = true; }
    const todo = [...rec.values()].filter(r => r.ask >= KEEP_ASK && r.vol && (r.vol.tl === undefined || r.vol.sw === undefined || r.vol.dp === undefined) && r.strike > 0 && (r.vol.tlTry || 0) < 2 && r.at < now - 120000 && r.at > now - 21 * 86400000).sort((a, b) => b.at - a.at).slice(0, max); if (!todo.length) return;
    let n = 0; CCB = CCB_MAX;
    for (const r of todo) { try { const v = await volPast(coin(r.series), r.strike, r.side, r.at); if (v) { r.vol.tl = v.tl ?? null; r.vol.lk = v.lk ?? null; r.vol.sw = v.sw ?? null; r.vol.dp = v.dp ?? null; r.vol.r2 = v.r2 ?? null; n++; } else r.vol.tlTry = (r.vol.tlTry || 0) + 1; saveRec(r); }
      // MC 2026-11-16 the fill stalled at Nov 15 for no late swing and chart checked. It runs last in a busy minute, and when the
      // run had used up Cloudflare's calls the fetch threw "Too many subrequests", which counted as a failed try on that trade:
      // two of those and the trade was dropped for good, one trade per pass, so the fill stopped moving. Running out of calls now
      // just ends the pass. Trades dropped that way get their tries back once (tfReset).
      catch (e) { if (e.status === 'budget' || /subrequest/i.test(e.message || '')) break; if (e.status === 429) { tfAt = now + 5 * 60000; break; } r.vol.tlTry = (r.vol.tlTry || 0) + 1; saveRec(r); break; } }
    if (n) { labRowsMem = null; viewDirty = true; tfN += n; console.log(`trend fill: ${n} trades given their chart readings`); }
  }
  async function volRepair(now, max = 40) {
    if (now - fixAt < 50000) return; fixAt = now;
    const sus = [], none = [], old = [], rest = [];
    for (const r of rec.values()) { const v = r.vol;
      // no reading at all (Coinbase did not answer at the check): rebuild it from history, within the last week
      if (!v) { if (r.ask >= KEEP_ASK && r.strike > 0 && (r.vrt || 0) < 3 && r.at < now - 120000 && r.at > now - 7 * 86400000) none.push(r); continue; }
      if (!(r.ask >= KEEP_ASK) || (v.age != null && v.src !== 'stale') || v.chk || v.fixed || (v.rt || 0) >= 3 || !(r.strike > 0) || r.at > now - 120000) continue;
      const zz = v.z10 ?? v.z; if (v.src === 'stale' || (zz != null && winP(zz) < (r.avgN || r.ask) - 0.15)) sus.push(r); else if (v.z10 == null) old.push(r); else rest.push(r); }
    const todo = [...sus.sort((a, b) => b.at - a.at), ...none.sort((a, b) => b.at - a.at), ...rest.sort((a, b) => b.at - a.at), ...old.sort((a, b) => b.at - a.at)].slice(0, max); if (!todo.length) return;
    let fixed = 0; CCB = CCB_MAX;
    for (const r of todo) {
      const v = r.vol;
      try {
        const n = await volPast(coin(r.series), r.strike, r.side, r.at);
        if (!v) { if (n) { r.vol = { ...n, fixed: 1 }; delete r.lp; fixed++; } else r.vrt = (r.vrt || 0) + 1; saveRec(r); viewDirty = true; continue; }
        if (!n) { v.rt = (v.rt || 0) + 1; if (v.rt >= 3) v.chk = 1; saveRec(r); continue; }
        const typ = n.sigma10 || n.sigma * Math.sqrt(10), moved = Math.abs(n.margin - v.margin) > typ / 3;
        if (moved) { r.vol = { ...n, fixed: 1, was: { px: v.px, margin: v.margin, z: v.z, z10: v.z10 ?? null } }; delete r.lp; fixed++; }
        else r.vol = { ...v, sigma15: v.sigma15 ?? n.sigma15, drift: v.drift ?? n.drift, z2: v.z2 ?? n.z2, sigma10: v.sigma10 ?? n.sigma10, z10: v.z10 ?? (n.sigma10 > 0 ? +(v.margin / n.sigma10).toFixed(2) : null), tl: v.tl ?? n.tl ?? null, lk: v.lk ?? n.lk ?? null, sw: v.sw ?? n.sw ?? null, dp: v.dp ?? n.dp ?? null, r2: v.r2 ?? n.r2 ?? null, chk: 1 };
        saveRec(r); viewDirty = true;
      } catch (e) { if (e.status === 'budget') break; console.log(`repair ${r.ticker}: ${e.message}`); if (e.status === 429) fixAt = now + 5 * 60000; else { if (v) v.rt = (v.rt || 0) + 1; else r.vrt = (r.vrt || 0) + 1; saveRec(r); } break; }
    }
    if (fixed) { for (const k of Object.keys(LW)) delete LW[k]; say(`volatility readings: ${fixed} corrected from Coinbase history`); }
  }

  // ---------- self-learning ----------
  // MC 2026-11-10 one fit per ET day, on the seed plus every settled live rule trade from earlier days. Deterministic for a day,
  // so it is cached in memory and simply recomputed after a restart. A trade's prediction (r.lp) is frozen on its record at the
  // trade check and never rewritten, which is what makes the Learned record honest: every number on it was made before the
  // result existed. Records from before this shipped get the prediction that day's fit would have made (still earlier days only).
  // Live rows inside the seed's date range predict but do not train (the seed already has them).
  const LW = {};
  const learnSame = () => { const m = {}; for (const r of rec.values()) if (r.ask >= 0.9 && r.result !== 'void') m[r.close + r.side] = (m[r.close + r.side] || 0) + 1; return m; };
  const learnX = (r, same) => feats({ px: r.avgN || r.ask, z10: r.vol?.z10 ?? null, s10: r.vol?.sigma10, s15: r.vol?.sigma15, s1: r.vol?.sigma, drift: r.vol?.drift, same: Math.max(1, same[r.close + r.side] || 1) });
  function learnW(D) {
    if (LW[D]) return LW[D];
    const same = learnSame(), tr = seedLoad().filter(q => q.d < D);
    for (const r of rec.values()) { if (!(r.ask >= 0.9) || r.at <= SEED.end || !r.result || r.result === 'void' || etDay(r.close) >= D) continue; const x = learnX(r, same); if (x) tr.push({ x, o: logit(Math.min(0.99, Math.max(0.5, r.avgN || r.ask))), y: r.won ? 1 : 0 }); }
    return LW[D] = { w: fit(tr, SEED.lam), n: tr.length };
  }
  function learnFill(before) {
    let same = null;
    for (const r of rec.values()) {
      if (r.lp != null || r.at >= before || r.vol?.z10 == null || !(r.ask >= KEEP_ASK)) continue;
      same = same || learnSame(); const x = learnX(r, same); if (!x) continue;
      try { r.lp = +predict(learnW(etDay(r.close)).w, x, logit(Math.min(0.99, Math.max(0.5, r.avgN || r.ask)))).toFixed(4); saveRec(r); } catch (e) { say('learn error: ' + e.message); return; }
    }
  }
  // what the Learning tab shows: today's fit, how its past predictions lined up with what happened, and the Learned playbook
  // against the plain rule on trades it had not seen (four months of backfill, then live). Flat $ per trade, fee included.
  let seedAgg = null;
  function learnView(trades, K) {
    try {
      const D = etDay(Date.now()), m = learnW(D), size = K.sizeUsd, pnl = (px, y) => { const n = Math.floor(size / px); return (y ? n : 0) - n * px - fee(px, n); };
      const mk = () => ({ n: 0, won: 0, net: 0 }), add = (b, px, y) => { b.n++; if (y) b.won++; b.net += pnl(px, y); };
      const CB = [[0, 0.9], [0.9, 0.93], [0.93, 0.95], [0.95, 0.97], [0.97, 1.01]], calNew = () => CB.map(([lo, hi]) => ({ lo, hi, n: 0, said: 0, mkt: 0, act: 0 }));
      const calAdd = (c, p, px, y) => { const b = c.find(b => p >= b.lo && p < b.hi); if (b) { b.n++; b.said += p; b.mkt += px; b.act += y; } };
      const tally = () => ({ rule: mk(), learn: mk(), skip: mk(), months: {}, cal: calNew(), from: null, to: null });
      const put = (T, at, px, y, p) => { const take = p >= needPx(px), mo = etDay(at).slice(0, 7), M = T.months[mo] = T.months[mo] || { m: mo, rule: mk(), learn: mk() }; add(T.rule, px, y); add(M.rule, px, y); if (take) { add(T.learn, px, y); add(M.learn, px, y); } else add(T.skip, px, y); calAdd(T.cal, p, px, y); T.from = T.from ?? at; T.to = at; };
      if (!seedAgg || seedAgg.size !== size) { const T = tally(); for (const q of seedLoad()) if (q.p != null) put(T, q.at, q.px, q.y, q.p); seedAgg = { size, T }; }
      const live = tally(); for (const t of trades) if (t.done && t.pl != null && t.t > SEED.end && t.res !== 'void') put(live, t.t, t.px, t.won ? 1 : 0, t.pl);
      const fin = T => ({ rule: rnd(T.rule), learn: rnd(T.learn), skip: rnd(T.skip), from: T.from, to: T.to, months: Object.values(T.months).sort((a, b) => a.m < b.m ? -1 : 1).map(M => ({ m: M.m, rule: rnd(M.rule), learn: rnd(M.learn) })),
        cal: T.cal.filter(b => b.n).map(b => ({ lo: b.lo, hi: b.hi, n: b.n, said: +(b.said / b.n).toFixed(4), mkt: +(b.mkt / b.n).toFixed(4), act: +(b.act / b.n).toFixed(4) })) });
      const rnd = b => ({ n: b.n, won: b.won, net: +b.net.toFixed(2) });
      const today = trades.filter(t => etDay(t.close) === D && t.pl != null).slice(-40).reverse().map(t => ({ tk: t.tk, t: t.t, coin: t.coin, side: t.side, px: t.px, p: t.pl, need: +needPx(t.px).toFixed(4), take: t.pl >= needPx(t.px), done: t.done, won: t.won }));
      const v2 = (() => { const done = l2Rows.filter(r => r.res === 'yes' || r.res === 'no'), wf = L2M?.wf || [], wfNet = wf.reduce((x, r) => { const px = Math.min(0.99, r[5] / 1000 + 0.01), n = Math.floor(60 / px); return x + (r[4] ? n * (1 - px) : -n * px) - fee(px, n); }, 0);
        return L2M?.trees?.length ? { at: L2M.at, days: L2M.days, n: L2M.n, trees: L2M.trees.length, rule: L2R, wf: { n: wf.length, won: wf.filter(r => r[4]).length, net: +wfNet.toFixed(2), from: L2M.wfFrom, extra: wf.filter(r => !r[8]).length },
          live: { n: done.length, won: done.filter(r => r.won).length, net: +done.reduce((x, r) => x + (r.won ? r.n * (1 - r.px) : -r.n * r.px) - fee(r.px, r.n), 0).toFixed(2), open: l2Rows.filter(r => !r.res).length, from: l2Rows.length ? l2Rows[0].at : null },
          recent: l2Rows.slice(-20).reverse().map(r => ({ tk: r.tk, c: r.c, side: r.side, at: r.at, close: r.close, px: r.px, p: r.p, left: r.left, res: r.res || null, won: r.won ?? null })), now: l2Last } : null; })();
      return { v2, day: D, n: m.n, seedN: seedLoad().length, liveN: m.n - seedLoad().filter(q => q.d < D).length, w: LEARN_F.map((k, i) => ({ k, name: LEARN_NAME[k], v: m.w[i] })), size, hist: fin(seedAgg.T), live: fin(live), today };
    } catch (e) { return { err: e.message }; }
  }

  // ---------- the Kalshi tab (same shape as notify.js kalshiView) ----------
  // a paper trade's price path and check readings, read from its record when it is sent rather than kept on every trade
  const TP = { get path() { const r = this.hand ? loadH().get(this.mk) || rec.get(this.mk) : rec.get(this.mk); return thin(r?.path); }, get fl() { return flTk(this.mk); }, toJSON() { return { ...this, path: this.path, fl: this.fl }; } };
  function kalshiView() {
    tradesMem = null; pnT = null;
    learnFill(Date.now() - 90000);
    // MC 2026-11-10 within a window the clearest coins come first (most moves past the target), so when profit protection limits
    // how much a window may stake, it is the strongest trades that get the room
    const hiP = r => !r.late && !r.hand && hiOver(cfgP, r), byClear = (a, b) => a.at - b.at || hiP(a) - hiP(b) || ((b.vol?.z ?? -9) - (a.vol?.z ?? -9));   // MC 2026-12-23 hiPx buys last in the window, as live
    // MC 2026-12-11 Mitchell, after the paper bank was redrawn at live's rules and still showed a $1,808 drop from Nov 5 to 8: the
    // playbook in force then (The rule) and the later buys and Full Signal picks booked then stayed as they were. replay (a paper
    // switch, off unless set) runs the whole record as if today's rules had always been on: today's playbook from the first
    // trade, later buys held to today's later-buy cushion, room and crowd setting, and Full Signal picks from the start of the
    // record held to live's Full Signal price band, cushion, minutes left and likely line floor where the reading is known.
    // Not done: a later buy is kept or dropped as it was recorded, never moved to a later minute that would have met a higher
    // bar, so a raised later-buy cushion slightly undercounts later buys. The Labs line "Your live setup" does move them.
    const RP = cfgP.replay === 1, nowRP = Date.now();
    const K = RP ? { ...cfgP, strat: [{ at: 0, id: stratAt(cfgP.strat, nowRP) || 'rule', by: 'replay' }] } : cfgP, rows = [...rec.values()].filter(r => !r.lo).sort(byClear), sum = l => +l.reduce((a, t) => a + t.pnl, 0).toFixed(2);
    const H = [], net30 = (c, at) => { let x = 0, k = 0; for (const h of H) if (h.coin === c && h.close <= at && h.close > at - K.coldDays * 86400000) { x += h.pnl; k++; } return { x, k }; };
    const perWin = {}, dayNet = {}, dayPeak = {}, stopDay = {}, trades = [], labs0 = labDefs(K), winN = {};
    // MC 2026-11-08 the active playbook (K.strat log) filters and sizes the paper book from the moment it was switched on;
    // everything before that stays as the plain rule, so the history never gets rewritten by a switch.
    const sameN = {}; for (const r of rows) if (r.ask >= K.minAsk && r.result !== 'void') { winN[r.close] = (winN[r.close] || 0) + 1; sameN[r.close + r.side] = (sameN[r.close + r.side] || 0) + 1; }
    let bal = K.startUsd, peak = bal, maxDd = 0, open = 0, balU = K.startUsd; const eq = [[rows[0]?.at || Date.now(), bal]];
    const kS = kNew(), kQ = []; let kI = 0;
    // MC 2026-11-09 a paper run: "Start a new paper run" in Settings stamps paperFrom, and the bank, equity and the Home numbers
    // count only trades after it, from the starting bank again. Earlier trades stay in the log for Analytics, Trades and the labs,
    // marked run:false. Asked for because changing a rule and wanting a clean $1,000 test meant fudging the balance before.
    const runFrom = K.paperFrom || 0; let runOn = !runFrom, ddRef = null, ddLastDay = null;
    // MC 2026-11-10 second-look entries join the paper book only while "Margin vs volatility + second look" is the playbook, in
    // time order with the mark trades. They never count toward the window tallies, the cold-coin history, Kelly or the rule's
    // own analytics, and one whose market the mark trade already holds is dropped.
    const lates = [...[...rec2.values()].filter(r => r.result !== 'void' && stratAt(K.strat, r.at) === 'look2' && !baseTaken(r.ticker)), ...[...rec4.values()].filter(r => r.result !== 'void' && stratAt(K.strat, r.close - 600000) === 'cpl' && !cpkTaken(r.ticker) && (RP ? K.lateBuy !== 0 && (r.vol?.z ?? 0) >= (K.lateZ ?? 1) - 1e-9 && !(K.lateCrowd !== 0 && r.crowd) && lateMOk(r.vol, K.lateM ?? 0.2) : r.lb !== 0 && (r.vol?.z ?? 0) >= (r.lz ?? 1) - 1e-9 && !(r.crowd && r.lc) && lateMOk(r.vol, r.lm))), ...[...rec5.values()].filter(r => r.result !== 'void' && stratAt(K.strat, r.close - 600000) === 'cph' && !hcTaken(r.ticker))];
    // MC 2026-12-13 request 22: paper has its own "Buy later-watched coins" switch (lateBuy, on unless set to 0, like live's
    // but paper's starts on). A later watched row records the switch as it stood (lb), so off applies from the next window and
    // the rows already booked stay, the same way the cushion and margin do; with Replay on, today's switch runs the whole record.
    // MC 2026-11-25 Full Signal picks (fsPaper) and the BTC catch-up (bcPaper) join the paper book as later buys while their
    // switch is on, from when it was turned on. One position a market: a market the playbook took at the trade check keeps
    // that buy, and where a later buy and one of these are both there the earlier one stands.
    { const xr = (r, k) => ({ ticker: r.tk, late: 1, [k]: 1, series: 'KX' + (r.c || 'BTC') + '15M', at: r.at, close: r.close, side: r.side, ask: r.ask, avgN: r.px, left: r.left, strike: r.strike ?? null, result: r.res === 'yes' || r.res === 'no' ? r.res : undefined, won: !!r.won, vol: r.mg !== undefined ? { z: r.z, margin: r.mg } : { z: r.z }, psold: r.psold, lad: r.lad, e: r.e ?? null });
      // MC 2026-12-17 the 9:30 PM HYPE Strong cushion pick (won) never reached the paper bank: took said the trade check held HYPE
      // because Claude's pick's own rule passed it (cpkTaken), but paper's trade check had skipped it on its own settings (lead all
      // new, chkSw). Nobody held it and the add-on was dropped anyway; Full Signal and BTC catch-up had the same hole. Taken now
      // also needs paper's own trade-check bars: cushion (chkZ), likely line (chkLk), a lead that is not all new (chkSw).
      const chkK = b => { const v = b?.vol || {}; return (v.z ?? 0) >= (Number(K.chkZ) || 1) - 1e-9 && coinZOk(K, coin(b?.series), v.z, b?.side) && lkPass(K, v.lk, v.z) && swPass(K, v.sw, b?.avgN || b?.ask, v.lk) && gapOk(K, v) && sprOk(K, { spr: sprOf(b) }) && !(+K.chkLone && loneOf(K, b, winOf(b.close))); };
      const took = r => { const sid = stratAt(K.strat, r.close - 600000), b = rec.get(r.tk); return sid === 'cpl' ? cpkTaken(r.tk) && chkK(b) : sid === 'cph' ? hcTaken(r.tk) : !!(b && !b.lo && b.ask >= K.minAsk && b.result !== 'void'); };
      // MC 2026-12-14 (later) the Check bar is out of the replay again: an hour after it went in, the paper balance read $3,533 where it had
      // been $5,400 under the same settings. Picks taken while the bar was lower were being dropped. The early cushion stays.
      // MC 2026-12-14 a change to the early-buy cushion on paper did not redraw the paper record: the replay checked the price band, cushion,
      // timing and likely line but not the early cushion (mpPreZ) or the Check bar (mpEdge). Both are on every logged pick, so both replay now.
      // MC 2026-12-20 Mitchell: "when i add btc catch up to paper balance it doesn't update total (recalc)". BTC catch-up and Strong
      // cushion only joined from the minute their switch went on, so adding one changed nothing until its next pick. With Replay on
      // they now run over their whole record, as Full Signal and Market sweep already did.
      const Lc = fsC(), fsOk = r => !RP || ((r.px ?? 0) >= (Lc.mpMin ?? 0.85) - 1e-9 && (r.px ?? 1) <= (Lc.mpMax ?? MPX) + 1e-9 && !(r.z != null && r.z < (Lc.mpZ ?? MPZ) - 1e-9) && !(r.left != null && (r.left > (Lc.mpNoPre === 1 ? (Lc.mpAfter ?? 8) : 15) + 0.05 || r.left < (Lc.mpEnd ?? 4) - 0.05)) && !((Lc.mpLk ?? MPLK) > 0 && r.lk != null && r.lk < (Lc.mpLk ?? MPLK) / 100 - 1e-12) && !(r.left != null && r.left > 10 && r.z != null && r.z < (Lc.mpPreZ ?? 2) - 1e-9));
      const ex = [...(K.fsPaper === 1 ? fsOne(fRows.filter(r => r.res !== 'void' && (RP || r.at >= (K.fsPaperAt || 0)) && fsOk(r) && fsKeep(r, Lc))).filter(r => !took(r)).map(r => xr(r, 'mp')) : []), ...(K.bcPaper === 1 ? bcPicks(K).filter(r => r.res !== 'void' && (RP || r.at >= (K.bcPaperAt || 0)) && !took(r)).map(r => xr(r, 'bc')) : []), ...(K.ebPaper === 1 ? eRows.filter(r => r.res !== 'void' && eOk(r) && (RP || r.at >= (K.ebPaperAt || 0))).map(r => xr(r, 'eb')) : []), ...(K.hlPaper === 1 ? hRows.filter(r => r.res !== 'void' && hFits(K, r) && (RP || r.at >= (K.hlPaperAt || 0)) && !took(r)).map(r => xr(r, 'hl')) : []), ...(K.llPaper === 1 ? llFirst(K, llRows).filter(r => r.res !== 'void' && (RP || r.at >= (K.llPaperAt || 0)) && !took(r)).map(r => xr(r, 'll')) : []), ...(K.scPaper === 1 ? sRows.filter(r => r.res !== 'void' && (RP || r.at >= (K.scPaperAt || 0)) && !took(r)).map(r => xr(r, 'sc')) : []), ...(K.msPaper === 1 ? [...msSeed(K), ...mRows.filter(r => r.res !== 'void' && r.ask >= (r.k === 'late' ? msLateOf(K, r.c) ?? 9 : msMinOf(K)) - 1e-9 && !msSwung(K, r.dp ?? rec.get(r.tk)?.vol?.dp))].sort((a, b) => a.at - b.at || b.ask - a.ask).filter(r => !took(r)).map(r => xr(r, 'ms')) : [])];
      if (ex.length) { const all = [...lates, ...ex].sort((a, b) => a.at - b.at), seen = new Set(); lates.length = 0; for (const r of all) { if (seen.has(r.ticker)) continue; seen.add(r.ticker); lates.push(r); } } }
    const hands = [...loadH().values()].filter(r => r.result !== 'void');
    const K0 = K, kMul = A => ({ ...K0, sizeUsd: K0.sizeUsd * A, dailyLossUsd: K0.dailyLossUsd * A, dailyWinUsd: (K0.dailyWinUsd || 0) * A, giveBackMin: (K0.giveBackMin ?? 25) * A, lockAt: (K0.lockAt || 0) * A, lockAt2: (K0.lockAt2 || 0) * A, lockAt3: (K0.lockAt3 || 0) * A, ratchetAdd: (K0.ratchetAdd ?? 10) * A, ratchetEvery: (K0.ratchetEvery ?? 200) * A }), KA = { 1: K0 };   // paper as several accounts (note at multiPx)
    const rowsAll = lates.length || hands.length ? [...rows, ...lates, ...hands].sort(byClear) : rows, lockRem = {}, lockBy = {}, wSnap = {}, tookW = {}, ifW = {}, ebHeld = new Set(), chkHeld = new Set(), wCap = K.winCap ?? 9, offK = offSlots(K), lockOn = lockTiers(K).length > 0;
    for (const r of rowsAll) {
      const A = acctsAt(K0.acLog, r.at), K = KA[A] || (KA[A] = kMul(A));
      const late = !!r.late, hand = !!r.hand;
      if (!late && !hand && ebHeld.has(r.ticker)) continue;   // MC 2026-12-26 an early pick already holds this market: the trade check does not buy it again
      // MC 2026-12-27 the other way round for Late lock and Price held: took() above misses a trade check bought on one of the
      // exceptions (a test copy showed one market in 228 bought twice), so they also stand down for any market the check holds
      if (late && (r.ll || r.hl) && chkHeld.has(r.ticker)) continue;
      if (!(r.ask >= K.minAsk) && !late || r.result === 'void') continue;
      if (!late && r.ask > (hand ? K.maxAsk ?? 0.99 : hiTop(K, r.vol?.z)) + 1e-9) continue;
      // MC 2026-12-07 request 18: under its least lead, out of the book like a price outside the band. MC 2026-12-08 request 21: later
      // buys too, on their own reading; a pick recorded before its lead was kept (no margin field at all) is left as it was.
      if (!hand && !(late && r.vol?.margin === undefined) && leadWhy(K, coin(r.series), r.vol?.margin ?? null)) continue;
      // MC 2026-11-11 the run's first day starts from zero too. The daily stops used to count the whole ET day, including trades
      // from before the run, so a run started at 2:59 PM after a morning down $160 was stopped the moment it began once the loss
      // stop was lowered to $150 (and saving re-books the whole log, so the owner's Nov 10 run lost every trade overnight).
      if (!runOn && r.at >= runFrom) { runOn = true; bal = K.startUsd; peak = bal; ddRef = bal; maxDd = 0; balU = K.startUsd; eq.length = 0; eq.push([runFrom, bal]); const d0 = etDay(runFrom); dayNet[d0] = 0; dayPeak[d0] = 0; delete stopDay[d0]; for (const k of Object.keys(wSnap)) if (+k > runFrom) delete wSnap[k]; }
      const inRun = runOn;
      const w = r.close; if (!late) perWin[w] = (perWin[w] || 0) + 1;
      // MC 2026-11-09 two more stops beside the daily loss cap, both for keeping profit already made. Give-back: once today's
      // profit has reached giveBackMin, stop for the day if it falls to giveBackPct of today's peak. Bank drawdown: stop for the
      // day once the bank is bankDdPct under its all-time high. Each stays on for the rest of that ET day once it trips.
      const dk = pDay(r.close); if (dayPeak[dk] == null) dayPeak[dk] = 0;
      // MC 2026-11-11 every stop reads the day as it stood when the window opened. All of a window's coins are bought at the same
      // moment, before any of them settles, but the book used to apply the day's result coin by coin, so a stop could skip the
      // third coin because the first two lost: knowledge the real tracker never has. It flattered tight stops in the backtests.
      const ws = wSnap[w] || (wSnap[w] = { net: dayNet[dk] || 0, peak: dayPeak[dk], bal });
      const gb = K.giveBackPct > 0 && (stopDay[dk] === 'giveback' || (ws.peak >= (K.giveBackMin ?? 25) && ws.net <= ws.peak * K.giveBackPct / 100));
      // MC 2026-11-09 the drawdown stop measures against its own reference high, not the all-time peak: the day after it trips
      // the reference resets to the bank as it stands, or a bank that fell under the line could never trade its way back (the
      // smoke test showed 13 trades in four months with the all-time peak as the line)
      if (ddRef == null) ddRef = bal; if (ddLastDay && ddLastDay !== dk && stopDay[ddLastDay] === 'bankdd') ddRef = bal; ddLastDay = dk; ddRef = Math.max(ddRef, bal);
      const bd = K.bankDdPct > 0 && (stopDay[dk] === 'bankdd' || ws.bal <= ddRef * (1 - K.bankDdPct / 100));
      // MC 2026-11-10 daily profit lockout (request R-2): once the day is up by dailyWinUsd, the rest of the day is skipped
      const tw = K.dailyWinUsd > 0 && ws.net >= K.dailyWinUsd;
      const haltWhy = K.dailyLossUsd > 0 && ws.net <= -K.dailyLossUsd ? 'daily' : tw ? 'target' : gb ? 'giveback' : bd ? 'bankdd' : null, halted = !!haltWhy;
      if (haltWhy && haltWhy !== 'daily' && !stopDay[dk]) stopDay[dk] = haltWhy;
      const c30 = K.coldDays > 0 ? net30(coin(r.series), r.at) : { x: 0, k: 0 }, cold = K.coldDays > 0 && c30.x < 0;
      const px = r.avgN || r.ask, sid = stratAt(K.strat, r.at), lab = sid === 'rule' ? null : labs0.find(l => l.id === sid);
      while (kI < kQ.length && kQ[kI].close <= r.at) { kAdd(kS, kQ[kI].px, kQ[kI].won); kI++; }
      const ko = kOf(kS, px);
      const f = late ? true : lab ? lab.filter({ px, win: winN[w], same: sameN[w + r.side], z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, tl: r.vol?.tl ?? null, lk: r.vol?.lk ?? null, sw: r.vol?.sw ?? null, dp: r.vol?.dp ?? null, r2: r.vol?.r2 ?? null, spr: sprOf(r), lone: !late && loneOf(K, r, winOf(r.close)) ? 1 : 0, c: late || hand ? null : coin(r.series), sd: late || hand ? null : r.side, kf: ko.kf, pl: r.lp ?? null }) : true, strat = f !== true ? sid : null;
      const sizeUsd0 = lab?.size ? lab.size(bal, { kf: ko.kf, win: winN[w] }, { peak, start: K.startUsd }) : K.sizeUsd;
      // MC 2026-12-18 Market sweep's own most per account (msUsd, 0 = normal size), times the paper accounts like every size here
      // MC 2026-12-21 and a strong pick at the trade check bigger by strongUp percent, the same as live (books.js strongUp)
      const sizeUsd = (r.ms && Number(K0.msUsd) > 0 ? Math.min(sizeUsd0, Math.max(5, Number(K0.msUsd)) * A) : sizeUsd0) * (1 + (strongUp(K0, r, !late && !hand && sid === 'cpl') || strongLate(K0, r, !hand && !r.ms && !r.eb && !r.hl && !r.ll && (sid === 'mp' || sid === 'sc' || (sid === 'cpl' && !!late))) || ebUp(K0, !!r.eb)) / 100);   // MC 2026-12-23 strongLate, the same as live
      const off = (offAt(K, r.at, etHour) && !(!late && !hand && offPass(K, r, r.at, etHour))) || ((r.ms || r.bc || r.hl) && !holSideOk(K, r.at, r.vol?.z)),   // MC 2026-12-31 holSide (note at holSideOk)
         capped0 = !hand && ((!late && perWin[w] > K.maxPerWindow) || halted || (cold && !late) || off || !!strat);
      // MC 2026-11-10 protect today's profit (Steven's request). Once the day's high reaches lockAt, a window may stake no more than
      // today's profit minus lockKeep% of the day's high, so the worst a window can do is take the day back to that floor (keep 0:
      // back to even). The budget is fixed when the window's first trade comes up and shared across its coins, clearest first; a
      // coin that does not fit in full is bought smaller, and one that cannot buy a single contract is skipped. Tested on the
      // four-month history with a $200 target, starting at $100 and keeping 0%: more green days on every playbook; more profit on
      // Margin vs volatility and v2, much less on the plain rule (it stakes many coins a window and runs out of budget). Off by default.
      // MC 2026-11-21 the tiers and the progressive stop share the window's budget (books.js buyRoom): it is the smaller of the
      // room above the level kept and the room left before the daily stop, as the day stood when the window opened
      let lockCut = false, szUse = sizeUsd;
      if ((lockOn || K.lossTaper === 1) && !capped0 && !hand) { if (lockRem[w] == null) { const g = buyRoom(K, K.dailyLossUsd, ws.net, ws.peak); lockRem[w] = g.room; lockBy[w] = g.by; } if (lockRem[w] < px + fee(px, 1)) lockCut = true; else szUse = Math.min(sizeUsd, lockRem[w]); }
      const wcap = !late && !capped0 && !lockCut && (tookW[w] || 0) >= wCap; if (!late && !capped0 && !lockCut && !wcap) tookW[w] = (tookW[w] || 0) + 1;
      // MC 2026-11-12 asked to see what a day would have come to if trading had gone on past a stop (daily loss, profit target,
      // give-back, bank drawdown, protect profit). A trade skipped only because of a stop is scored as if it had been taken, at
      // full size, if the playbook, schedule, bench and window cap would all have let it through. Nothing else changes: the bank
      // and the day's total still stop where the stop stopped them.
      const stopSk = !late && (halted || lockCut) && !strat && !off && !cold && !(perWin[w] > K.maxPerWindow) && (tookW[w] || 0) + (ifW[w] || 0) < wCap; if (stopSk) ifW[w] = (ifW[w] || 0) + 1;
      const capped = capped0 || lockCut || wcap, pxB = A > 1 && !hand ? multiPx(r, A * Math.floor(szUse / A / px), px) : px, n = hand && r.n ? r.n : A * Math.floor(szUse / A / pxB), cost = +(n * pxB + (hand ? fee(pxB, n) : A * fee(pxB, n / A))).toFixed(2);
      if (!capped && isFinite(lockRem[w] ?? Infinity)) lockRem[w] -= cost;
      if (r.eb && !capped) ebHeld.add(r.ticker); if (!late && !hand && !capped) chkHeld.add(r.ticker);
      const t = { __proto__: TP, stopSk: stopSk ? 1 : 0, wcap: wcap ? 1 : 0, lock: lockCut ? 1 : 0, lockBy: lockCut || (!capped && szUse < sizeUsd) ? lockBy[w] || null : null, lockSz: !capped && szUse < sizeUsd ? +szUse.toFixed(2) : null, late: late ? 1 : 0, lw: r.lw ? 1 : 0, hc: r.hc ? 1 : 0, mp: r.mp ? 1 : 0, bc: r.bc ? 1 : 0, eb: r.eb ? 1 : 0, hl: r.hl ? 1 : 0, ll: r.ll ? 1 : 0, sc: r.sc ? 1 : 0, ms: r.ms ? 1 : 0, mk: r.ticker, tk: hand ? r.ticker + ':h' : late ? r.ticker + ':2' : r.ticker, t: r.at, close: r.close, coin: coin(r.series), side: r.side, px: +pxB.toFixed(3), px1: A > 1 && !hand ? +px.toFixed(3) : undefined, pxF: A > 1 && !hand ? multiPx(r, A * Math.floor(sizeUsd / A / px), px) : undefined, ac: hand ? 1 : A, n, cost, capped, halted, haltWhy, off, offBy: off ? offWhy(!late && !hand ? K : { ...K, holZ: 0, offZ: 0 }, r, r.at, etHour) : undefined, run: inRun, done: !!r.result, won: !!r.won, pnl: null, strat, stratWhy: strat ? (f === null ? (sid === 'learn' ? 'no model reading' : 'no volatility reading') : sid === 'kelly' ? 'Kelly: no edge at this price yet' : lab.name) : null, why: strat ? labWhy(sid, { px, win: winN[w], same: sameN[w + r.side], z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, z10: r.vol?.z10 ?? null, tl: r.vol?.tl ?? null, lk: r.vol?.lk ?? null, sw: r.vol?.sw ?? null, dp: r.vol?.dp ?? null, r2: r.vol?.r2 ?? null, spr: sprOf(r), lone: !late && loneOf(K, r, winOf(r.close)) ? 1 : 0, c: late || hand ? null : coin(r.series), sd: late || hand ? null : r.side, kf: ko.kf, pl: r.lp ?? null }, K) : null, book: sid,
        left: r.left, ask: r.ask, ya: r.ya ?? null, na: r.na ?? null, dAsk: r.depthAtAsk ?? null, depth: r.depth ?? null, bookAvg: r.avgN != null, fee: hand ? fee(pxB, n) : A * fee(pxB, n / A),
        title: r.title || null, sub: r.sub || null, kq: ko.kq, kf: ko.kf, kn: ko.kn, strike: r.strike ?? null, final: r.final ?? null, res: r.result || null, cold, net30: +c30.x.toFixed(2), z: r.vol?.z ?? null, z2: r.vol?.z2 ?? null, vpx: r.vol?.px ?? null, vmg: r.vol?.margin ?? null, vage: r.vol?.age ?? null, vsrc: r.vol?.src ?? null, vfix: r.vol?.fixed ? 1 : 0, vwas: r.vol?.was?.margin ?? null, vsg: r.vol?.sigma ?? null, vsg15: r.vol?.sigma15 ?? null, vdr: r.vol?.drift ?? null, z10: r.vol?.z10 ?? null, vsg10: r.vol?.sigma10 ?? null, pl: r.lp ?? null,
        // MC 2026-11-16 the chart readings went on the trade record but not on this copy, so the Labs lines for the playbooks that
        // read them (AI checked v1, no late swing, chart checked) found no reading on any trade and drew nothing
        tl: r.vol?.tl ?? null, lk: r.vol?.lk ?? null, sw: r.vol?.sw ?? null, dp: r.vol?.dp ?? null, r2: r.vol?.r2 ?? null, spr: sprOf(r), lone: !late && loneOf(K, r, winOf(r.close)) ? 1 : 0, c: late || hand ? null : coin(r.series), sd: late || hand ? null : r.side, mpE: r.e ?? null,   // MC 2026-12-07 a Full Signal pick's check edge, for the paper export (request 20)
        // MC 2026-12-27 the tracker restarted on its own three times in a day (4:13 PM, 2:43 AM, 12:43 PM). A picture of its memory on
        // a test copy showed 10.8 MB of 95 going to these paper trades alone: each one carried its own private copy of its list of
        // field names (about 2 KB, 5,488 of them), where trades should share one. The cause is the fields below being added to a
        // trade after it is made (t.xPx = ..., t.fin = ...): on an object made with __proto__ in the literal, V8 gives every such
        // object a shape of its own. Naming them here, empty, means the later lines fill a field that already exists and the
        // trades share one shape. An empty field is left out when a trade is sent, so nothing the page reads changes. A field
        // set on a trade later must be added to this list too.
        ifPnl: undefined, rulePnl: undefined, hand: undefined, cashed: undefined, lagSold: undefined, exitPx: undefined, exitPct: undefined, heldWon: undefined, hsold: undefined, trend: undefined, trendPct: undefined, keep: undefined, m10: undefined, m10b: undefined, xPx: undefined, fin: undefined, hw: undefined, same: undefined, win: undefined };
      if (r.result && !late) { let i = kQ.length; while (i > kI && kQ[i - 1].close > r.close) i--; kQ.splice(i, 0, { close: r.close, px, won: !!r.won }); }
      if (stopSk && r.result) { const nf = Math.floor(sizeUsd / px); t.ifPnl = +((r.won ? nf : 0) - nf * px - fee(px, nf)).toFixed(2); }
      if (r.result && !late) { const n50 = Math.floor(50 / px); H.push({ coin: t.coin, close: r.close, pnl: (r.won ? n50 : 0) - n50 * px - fee(px, n50) }); const nr = Math.floor(K0.sizeUsd / px); t.rulePnl = +((r.won ? nr : 0) - nr * px - fee(px, nr)).toFixed(2); }
      // MC 2026-11-11 Steven (request 5): sell only when the line runs against the bet AND less than trendKeep percent of the lead
      // is left at minute 10 (see keepOf). Replaces the "past 0.15%" slope test from this morning, which sold trades that still
      // held most of their lead. Checks recorded before this have no share saved and are held.
      const steep = r.exit?.dir < 0 && r.exit.keep != null && r.exit.keep * 100 < (K.trendKeep ?? 50);
      // a hand sell comes first: it happened when the button was pressed, whatever the minute-10 cash out would have done later
      const hs = !capped && r.psold?.px > 0 ? r.psold : null; if (hand) t.hand = 1;
      // MC 2026-12-21 the early sell (exitZ, note at EXIT_MID): price 98.5c or more with the cushion at that moment under the setting
      const safeX = !late && Number(K.exitZ) > 0 && r.exit?.zn != null && r.exit.mid >= EXIT_MID && r.exit.zn < Number(K.exitZ) && r.exit.px != null && r.at < r.exit.at;
      // MC 2026-12-23 the lag sell (lagPx and lagZ, note at lagCheck): the first look after this buy where our side still fetched
      // lagPx and the cushion for the time left was under lagZ. It sells at that bid, as tested. Earlier than the minute-10 sale
      // when both would fire.
      const lagRow = Number(K.lagPx) > 0 && Array.isArray(r.lag) ? r.lag.find(g => g[0] * 1000 > r.at + 50000 && g[1] >= Number(K.lagPx) - 1e-9 && g[2] < (Number(K.lagZ) || 0)) : null;
      const cashed0 = !!(K.trendExit && !late && steep && r.exit.px != null && r.at < r.exit.at) || safeX, lagX = !hs && lagRow && (!cashed0 || lagRow[0] * 1000 < r.exit.at) ? lagRow : null;
      // MC 2026-12-28 Mitchell: "paper logged that sell early on zec as a L even though it profited?" The trade check had passed ZEC and
      // Market sweep bought it (+$19.96), but the passed row was given an early sale too, at 87c against 95.8c, so it read as a loss on a
      // market that won. 115 passed rows had one. A trade paper never held has nothing to sell: it now shows how the market ended.
      const cashed = !capped && !hs && (cashed0 || !!lagX), xPxC = lagX ? lagX[3] ?? lagX[1] : r.exit?.px;
      if (cashed) { t.cashed = 1; if (lagX) t.lagSold = 1; t.exitPx = xPxC; t.exitPct = lagX ? null : r.exit.pct; t.heldWon = r.result ? !!r.won : null; t.done = true; t.won = n * xPxC - fee(xPxC, n) - cost > 0; }
      if (hs) { t.cashed = 1; t.hsold = 1; t.exitPx = hs.px; t.heldWon = r.result ? !!r.won : null; t.done = true; t.won = n * hs.px - fee(hs.px, n) - cost > 0; }
      if (r.exit) { t.trend = r.exit.dir; t.trendPct = r.exit.pct; t.keep = r.exit.keep ?? null; t.m10 = r.exit.px ?? null; t.m10b = r.exit.best ?? null; } else if (r.m10) { t.m10 = r.m10.px; t.m10b = r.m10.best; }
      // MC 2026-11-11 the Labs cash-out switch needs every trade's sale price whether or not the setting is on, plus how it would
      // have ended if held, so each playbook can be replayed both ways. xPx is set only when the trend turned against the bet
      // after the buy; fin and hw are the settled result untouched by a paper cash-out.
      t.xPx = !late && steep && r.exit.px != null && r.at < r.exit.at ? r.exit.px : null; t.fin = !!r.result; t.hw = !!r.won;
      if (!capped && (r.result || cashed || hs)) { t.pnl = +(hs ? n * hs.px - fee(hs.px, n) - cost : cashed ? n * xPxC - fee(xPxC, n) - cost : (r.won ? n : 0) - cost).toFixed(2); dayNet[dk] = (dayNet[dk] || 0) + t.pnl; dayPeak[dk] = Math.max(dayPeak[dk], dayNet[dk]); if (inRun) { bal += t.pnl; peak = Math.max(peak, bal); maxDd = Math.max(maxDd, peak - bal); eq.push([r.close, +bal.toFixed(2)]); } }
      if (r.result && inRun) balU += (r.won ? n : 0) - cost;
      if (!capped && !r.result && !hs) open += cost;
      trades.push(t);
    }
    const grpW = {}; for (const t of trades) { if (t.late) continue; const g = t.close + t.side; grpW[g] = (grpW[g] || 0) + 1; } for (const t of trades) { t.same = grpW[t.close + t.side] || 1; t.win = perWin[t.close] || 1; }
    // every second-look entry as a bare trade for the Labs line, whichever playbook the paper book is on
    const lateT = [...rec2.values()].filter(r => r.result !== 'void').map(r => { const px = r.avgN || r.ask; return { late: 1, bTaken: baseTaken(r.ticker), tk: r.ticker, t: r.at, close: r.close, coin: coin(r.series), side: r.side, px: +px.toFixed(3), done: !!r.result, won: !!r.won, z: r.vol?.z ?? null, win: 1, same: 1, off: offK.has(slotOf(r.at, etHour)) }; });
    const m10T = [...rec3.values()].filter(r => r.result !== 'void').map(r => ({ m10: 1, tk: r.ticker + ':10', t: r.at, close: r.close, coin: coin(r.series), side: r.side, px: +(r.avgN || r.ask).toFixed(3), done: !!r.result, won: !!r.won, dir: r.dir, pct: r.pct, z: null, win: 1, same: 1, off: offK.has(slotOf(r.at, etHour)) }));
    // MC 2026-11-16 Early pack's own rows: every leader at 60c to 90c at the trade check, with how many coins led the same way
    const epN = {}; for (const r of rows) if (r.ask >= KEEP_LO && r.result !== 'void') epN[r.close + r.side] = (epN[r.close + r.side] || 0) + 1;
    const epT = rows.filter(r => r.at >= EP_FROM && r.ask >= EP_LO && r.ask < EP_HI && r.result !== 'void').map(r => ({ ep: 1, tk: r.ticker, t: r.at, close: r.close, coin: coin(r.series), side: r.side, px: +(r.avgN || r.ask).toFixed(3), done: !!r.result, won: !!r.won, z: r.vol?.z ?? null, win: 1, same: epN[r.close + r.side] || 1, hr: etHour(r.at), off: offK.has(slotOf(r.at, etHour)) }));
    const dpT = dipRows.map(r => ({ dip: 1, ep: 1, tk: r.tk, t: r.at, close: r.close, coin: coin(r.s), side: r.side, px: r.px, a0: r.a0, done: true, won: !!r.won, z: null, win: 1, same: 1, hr: etHour(r.at), off: false })).sort((a, b) => a.t - b.t);
    const sFirst = sRows.length ? Math.min(...sRows.map(r => r.close)) : Infinity;
    const scT = [...scHist.filter(r => r.close < sFirst).map(r => ({ ...r, c: coin(r.s), res: 1 })), ...sRows.filter(r => r.res !== 'void')].map(r => ({ scl: 1, ep: 1, tk: r.tk, t: r.at, close: r.close, coin: r.c, side: r.side, px: +(+r.px).toFixed(3), done: !!r.res, won: !!r.won, z: r.z ?? null, win: 1, same: 1, hr: etHour(r.at), off: false })).sort((a, b) => a.t - b.t);
    // MC 2026-12-17 the Reading charts lines: the tracker's own log (rRows, real order book) with the seed (rc-seed.js, quoted prices
    // from Aug 21) for markets before the first logged one
    const rFirst = rRows.length ? Math.min(...rRows.map(r => r.close)) : Infinity, cOf = tk => (/^KX([A-Z]+)15M/.exec(tk) || [])[1] || null;
    const rcT = [...RCSEED.filter(r => r[4] < rFirst).map(r => ({ k: r[0], tk: r[1], side: r[2], at: r[3], close: r[4], res: 1, won: r[5], px: r[6] / 1000, z: r[7] })), ...rRows.filter(r => r.res !== 'void')].map(r => ({ rc: 1, ep: 1, rk: r.k, tk: r.tk, t: r.at, close: r.close, coin: r.c || cOf(r.tk), side: r.side, px: +(+r.px).toFixed(3), done: !!r.res, won: !!r.won, z: r.z ?? null, win: 1, same: 1, hr: etHour(r.at), off: false, ...(r.lad ? { lad: r.lad } : {}) })).sort((a, b) => a.t - b.t);
    // MC 2026-12-18 the Learned v2 lines: the daily walk-forward picks in learn2-model.js (each week scored by a model that had not
    // seen it, quoted ask) for markets before the tracker's own log, then the log (real order book). cp: Claude's pick took the
    // market at the trade check by paper's own settings (cpkTaken plus chkZ, likely line, lead), for the add-on line.
    const l2First = l2Rows.length ? Math.min(...l2Rows.map(r => r.close)) : Infinity, cpOf = tk => { const b = rec.get(tk); if (!b || !cpkTaken(tk)) return 0; const v = b.vol || {}; return (v.z ?? 0) >= (Number(K.chkZ) || 1) - 1e-9 && coinZOk(K, coin(b?.series), v.z, b?.side) && lkPass(K, v.lk, v.z) && swPass(K, v.sw, b?.avgN || b?.ask, v.lk) && gapOk(K, v) && sprOk(K, { spr: sprOf(b) }) && !(+K.chkLone && loneOf(K, b, winOf(b.close))) ? 1 : 0; };
    const l2T = [...(L2M?.wf || []).filter(r => r[3] < l2First).map(r => ({ tk: r[0], side: r[1], at: r[2], close: r[3], res: 1, won: r[4], px: Math.min(0.99, r[5] / 1000 + 0.005), cp: r[8] })), ...l2Rows.filter(r => r.res !== 'void').map(r => ({ ...r, cp: cpOf(r.tk) }))].map(r => ({ l2: 1, ep: 1, tk: r.tk, t: r.at, close: r.close, coin: r.c || (/^KX([A-Z]+)15M/.exec(r.tk) || [])[1] || null, side: r.side, px: +(+r.px).toFixed(3), done: !!r.res, won: !!r.won, cp: r.cp, win: 1, same: 1, hr: etHour(r.at), off: false, ...(r.lad ? { lad: r.lad } : {}) })).sort((a, b) => a.t - b.t);
    // MC 2026-12-18 Market sweep lines (swa, swb): see their note in labDefs. pass is paper's Claude's pick at the check (its price
    // band and the cpl filter with paper's settings); a window counts only when all 9 coins were kept (led at 60c+) on one side.
    const swT = (() => { const cplD = labDefs(K).find(l => l.id === 'cpl'), out = [], W = new Map(), sAsk = (r, q) => r.side === 'yes' ? q[2] : q[1] != null ? 1 - q[1] : null;
      for (const r of rec.values()) { if (r.close < EP_FROM || r.result === 'void' || !r.side) continue; (W.get(r.close) || W.set(r.close, []).get(r.close)).push(r); }
      const pass = r => { const v = r.vol || {}; if (!(r.ask >= (K.minAsk ?? 0.9) - 1e-9 && r.ask <= (K.maxAsk ?? 0.99) + 1e-9) || !cplD) return false; return cplD.filter({ px: r.avgN || r.ask, win: 9, same: 9, z: v.z ?? null, z2: v.z2 ?? null, z10: v.z10 ?? null, tl: v.tl ?? null, lk: v.lk ?? null, sw: v.sw ?? null, dp: v.dp ?? null, r2: v.r2 ?? null }) === true; };
      for (const [cl, g] of W) { if (g.length !== 9 || !g.every(x => x.side === g[0].side)) continue; const P = g.filter(pass); if (P.length < 2) continue;
        for (const r of g) { if (P.includes(r)) continue; const base = { swp: 1, ep: 1, tk: r.ticker, close: cl, coin: coin(r.series), side: r.side, done: !!r.result, won: !!r.won, z: r.vol?.z ?? null, win: 1, same: 1, off: false };
          if (r.ask >= 0.85) { out.push({ ...base, sk: 'a', t: r.at, px: +Math.min(0.99, r.avgN || r.ask).toFixed(3), hr: etHour(r.at) }); continue; }
          const q = (r.path || []).find(q => q[0] * 1000 > r.at && q[0] * 1000 < cl - 180000 && sAsk(r, q) != null && sAsk(r, q) >= 0.85 && sAsk(r, q) <= 0.97);
          if (q) out.push({ ...base, sk: 'b', t: q[0] * 1000, px: +Math.min(0.99, sAsk(r, q) + 0.005).toFixed(3), hr: etHour(q[0] * 1000) }); } }
      return out.sort((a, b) => a.t - b.t); })();
    const lsT = lsRows.filter(r => r.res !== 'void' && r.px != null).map(r => ({ ls: 1, ep: 1, tk: r.tk, t: r.at, close: r.close, coin: coin(r.s), side: r.side, px: +r.px.toFixed(3), done: !!r.res, won: !!r.won, z: null, win: 1, same: 1, hr: etHour(r.at), off: false })).sort((a, b) => a.t - b.t);
    // MC 2026-11-19 asked to fill the three Claude's pick labs back to when the others start (Nov 12). The tracker only began
    // saving minute-3, minute-4 and after-the-check readings on the evening of Nov 18, so the earlier part comes from Kalshi's
    // own one-minute history (labs-seed.js, built by research/learn/xseed.mjs): the same tests on the same minutes, priced at the
    // quoted ask in whole cents rather than the order book. A seeded row is used only for markets that closed before the first
    // row the tracker recorded itself, so the two never overlap.
    const xFirst = {}; for (const r of xRows) xFirst[r.k] = Math.min(xFirst[r.k] ?? Infinity, r.close);
    const xAll = [...XSEED.filter(r => r.close < (xFirst[r.k] ?? Infinity)), ...xRows];   // each kind switches over when the tracker's own rows of that kind begin
    const xT = xAll.filter(r => r.res !== 'void' && r.px != null).map(r => ({ lad: r.lad || null, cz: r.cz ?? null, dp: r.dp ?? null, r2: r.r2 ?? null, x: r.k, tk: r.tk, t: r.at, close: r.close, coin: r.c, side: r.side, px: +r.px.toFixed(3), done: !!r.res, won: !!r.won, z: r.z ?? null, win: 1, same: 1, off: offK.has(slotOf(r.at, etHour)) }));
    // MC 2026-11-25 Mitchell asked for the BTC catch-up test as a lab with its history filled in. Its line is the tracker's own
    // log (bRows, real order book) with the seed (btc-seed.js, quoted prices from Nov 2) for markets before the first logged one.
    const bFirst = bRows.length ? Math.min(...bRows.map(r => r.close)) : Infinity;
    const bcT = [...(cfgP.bcWait === 1 ? [] : BSEED.filter(r => r.close < bFirst && bOk(r)).map(r => ({ ...r, res: 1 }))), ...bcPicks(cfgP).filter(r => r.res !== 'void')].map(r => ({ bc: 1, tk: r.tk, t: r.at, close: r.close, coin: 'BTC', side: r.side, px: +r.px.toFixed(3), done: !!r.res, won: !!r.won, z: r.z ?? null, win: 1, same: (r.oth || 0) + 1, off: offK.has(slotOf(r.at, etHour)) })).sort((a, b) => a.t - b.t);
    // MC 2026-12-14 a paper Buy press took 7 seconds to answer and held up the live one behind it ("wouldnt let me hit buy no, it
    // was extremly slow to open"). Timed from outside, stage by stage: about 5 of the seconds were the Labs lines, every line run
    // four times over the whole record each time the view was built, and the view is built on every look. They are now run again
    // only when something they read has changed: a trade taken, settled or given a reading, a setting on either book, the found
    // edges, the day, or ten minutes gone by. Anything that clears labRowsMem (the chart-reading fill) also runs them again.
    const lSig = (() => { const c = a => { let d = 0, x = 0, q = 0; for (const t of a) { if (t.fin ?? t.done) d++; if (t.xPx != null) x++; q += (t.pnl || 0) + (t.px || 0) + (t.z || 0) + (t.lk || 0) + (t.sw || 0) + (t.dp || 0) + (t.r2 || 0); } return a.length + ':' + d + ':' + x + ':' + q.toFixed(3); };
      return [etDay(Date.now() - Date.now() % 900000), JSON.stringify(K), JSON.stringify(cfgL || {}), JSON.stringify(EDGE_FOUND).length, c(trades), c(lateT), c(m10T), c(epT), c(lsT), c(xT), c(bcT), c(scT), c(rcT), c(l2T), c(swT), dipRows.length, fRows.length, fRows.filter(r => r.res).length, [...L.values()].filter(x => x.hand && x.result).length].join('|'); })();
    const labsOld = labsMemo && labsMemo.sig === lSig && labRowsMem && labRowsMem === labsMemo.rows && Date.now() - labsMemo.at < 600000;
    if (!labsOld) { const W = new Map(); for (const r of rec.values()) { if (!r.side || !r.vol || r.close < EP_FROM) continue; const a = W.get(r.close) || []; a.push({ coin: coin(r.series), side: r.side, px: r.avgN || r.ask, z: r.vol.z ?? null, lk: r.vol.lk ?? null, tl: r.vol.tl ?? null, sw: r.vol.sw ?? null, dp: r.vol.dp ?? null, r2: r.vol.r2 ?? null }); W.set(r.close, a); } LAB_WIN = W; }
    if (!labsOld) { labsMemo = null; labRowsMem = null; }
    const labs = labsOld ? labsMemo.labs : runLabs(trades, K, lateT, m10T, epT, lsT, xT, bcT, dpT, scT, rcT, l2T, swT);
    if (!labsOld) labsMemo = { sig: lSig, labs, rows: labRowsMem, at: Date.now() };
    pnT = trades; pnBank = bal;
    const doneAll = trades.filter(t => t.done && !t.capped), done = doneAll.filter(t => t.run), today = done.filter(t => pDay(t.close) === etDay(Date.now()));
    // MC 2026-11-12 today's taken paper trades in the worker log every 10 minutes, so a day's total can be checked from the tail
    // without the dashboard (the paper day went to -$65 after the outage fill-in and needed checking)
    if (Date.now() - dayLogAt > 600000) { dayLogAt = Date.now(); console.log('daylog ' + JSON.stringify({ db: Math.round((sql.databaseSize || 0) / 1048576 * 10) / 10, paths: (() => { try { return [...sql.exec('SELECT COUNT(*) n FROM kpath')][0].n; } catch { return null; } })(), cap: K.winCap, strat: K.strat?.at?.(-1) ?? K.strat, net: sum(today), n: today.length, t: today.map(t => [t.tk.replace(/^KX|15M-\d+/g, ''), t.side[0], t.px, t.won ? 1 : 0, t.pnl, rec.get(t.mk)?.src === 'fill' ? 'F' : '', rec.get(t.mk)?.vol?.z ?? null, new Date(t.close).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' })]) })); }
    const byCoin = {}; for (const t of doneAll) { const b = byCoin[t.coin] = byCoin[t.coin] || { coin: t.coin, n: 0, won: 0, net: 0 }; b.n++; if (t.won) b.won++; b.net = +(b.net + t.pnl).toFixed(2); }
    const winLoss = {}; for (const t of done) { if (!t.won) winLoss[t.close] = (winLoss[t.close] || 0) + 1; }
    let streak = 0; for (let i = done.length - 1; i >= 0 && done[i].won; i--) streak++;
    const seen = rows.filter(r => r.ask >= KEEP_ASK).length, rule = rows.filter(r => r.ask >= K.minAsk).length, under = rows.filter(r => r.result && r.result !== 'void' && r.ask >= KEEP_ASK && r.ask < K.minAsk);
    const step = Math.max(1, Math.ceil(eq.length / 240));
    const agg = (l, key) => { const o = {}; for (const t of l) { const k = key(t); if (k == null) continue; const b = o[k] = o[k] || { n: 0, won: 0, net: 0 }; b.n++; if (t.won) b.won++; b.net = +(b.net + t.pnl).toFixed(2); } return o; };
    // MC 2026-11-09 by entry hour now (was close hour) so it lines up with the schedule picker; uses every settled rule trade so
    // hours already switched off still show what they would have done
    const ruleDone = trades.filter(t => t.done && t.rulePnl != null).map(t => ({ ...t, pnl: t.rulePnl })), byHour = agg(ruleDone, t => etHour(t.t)), byHalf = agg(ruleDone, t => slotOf(t.t, etHour)), bySide = agg(doneAll, t => t.side), byPx = agg(doneAll, t => t.px < 0.92 ? '90-92' : t.px < 0.95 ? '92-95' : t.px < 0.97 ? '95-97' : '97-99'), bySame = agg(ruleDone, t => String(t.same));
    // MC 2026-11-09 the coins-lined-up card lumped 4 and up together, so there was no way to tell 4 from 6. Now exact counts,
    // plus "N or more" so a cutoff can be read straight off (with and without the 95c cap). Every settled rule trade, at the rule's own $ per trade, so the active playbook doesn't hide any.
    const allDone = ruleDone, sameMin = []; for (let k = 1; k <= 9; k++) { const at = l => { const x = l.filter(t => t.same >= k), w = x.filter(t => t.won).length; return { n: x.length, won: w, net: +x.reduce((a, t) => a + (t.rulePnl ?? t.pnl ?? 0), 0).toFixed(2) }; }; const a = at(allDone); if (!a.n) break; sameMin.push({ k, ...a, u95: at(allDone.filter(t => t.px < 0.95)) }); }
    const dayMap = {}; for (const t of trades) { if (t.capped && !t.halted && t.ifPnl == null) continue; const k = pDay(t.close); const d = dayMap[k] = dayMap[k] || { d: k, n: 0, won: 0, net: 0, low: 0, run: 0, halted: false, skipped: 0, stopN: 0, stopNet: 0 }; if (t.ifPnl != null && t.run) { d.stopN++; d.stopNet = +(d.stopNet + t.ifPnl).toFixed(2); } if (t.capped && !t.halted) continue; if (t.halted) { d.halted = true; d.haltWhy = d.haltWhy || t.haltWhy || 'daily'; d.skipped++; continue; } if (!t.done) continue; d.n++; if (t.won) d.won++; d.run = +(d.run + t.pnl).toFixed(2); d.net = d.run; d.low = Math.min(d.low, d.run); }
    const daily = Object.values(dayMap).sort((a, b) => a.d < b.d ? -1 : 1).slice(-21).map(({ run, ...d }) => ({ ...d, ifNet: d.stopN ? +(d.net + d.stopNet).toFixed(2) : null }));
    const roll = []; for (let i = 0; i < done.length; i++) { if (i % 5 && i !== done.length - 1) continue; const w = done.slice(Math.max(0, i - 99), i + 1); roll.push([done[i].close, +(w.filter(t => t.won).length / w.length).toFixed(4)]); }
    // MC 2026-12-16 audit item 2: a paper row the book had no room for has n 0, and cost / 0 made the break-even NaN, which the
    // Live account page showed as "Win rate NaN%+". Only rows with contracts count here and in the last-300 rate.
    const doneN = done.filter(t => t.n > 0);
    const breakEven = doneN.length ? +(doneN.reduce((a, t) => a + t.cost / t.n, 0) / doneN.length).toFixed(4) : 0.93;
    const h2 = done.length >> 1, halves = { a: { n: h2, net: sum(done.slice(0, h2)) }, b: { n: done.length - h2, net: sum(done.slice(h2)) } };
    const last300 = doneN.slice(-300), wr300 = last300.length ? last300.filter(t => t.won).length / last300.length : 0;
    const worstDay = daily.length ? Math.min(...daily.map(d => d.low)) : 0, stopsWeek = daily.slice(-7).filter(d => d.halted).length;
    const firstT = done[0]?.close || Date.now(), daysOn = (Date.now() - firstT) / 86400000, keys = hasKeys();
    const checks = [
      { k: 'n', label: '300 paper trades', val: done.length, target: 300, pct: Math.min(1, done.length / 300), ok: done.length >= 300, note: `${done.length} so far` },
      { k: 'wr', label: `Win rate ${Math.round((breakEven + 0.015) * 1000) / 10}%+ over the last 300`, val: +(wr300 * 100).toFixed(1), target: +((breakEven + 0.015) * 100).toFixed(1), pct: last300.length ? Math.min(1, Math.max(0, (wr300 - 0.85) / (breakEven + 0.015 - 0.85))) : 0, ok: last300.length >= 100 && wr300 >= breakEven + 0.015, note: `break-even is ${(breakEven * 100).toFixed(1)}%; the margin above it is the whole edge` },
      { k: 'halves', label: 'Profit in both halves', val: halves.a.net > 0 && halves.b.net > 0 ? 1 : 0, target: 1, pct: (halves.a.net > 0 ? .5 : 0) + (halves.b.net > 0 ? .5 : 0), ok: done.length >= 100 && halves.a.net > 0 && halves.b.net > 0, note: `first half ${halves.a.net < 0 ? '-' : '+'}$${Math.abs(halves.a.net).toFixed(0)}, second ${halves.b.net < 0 ? '-' : '+'}$${Math.abs(halves.b.net).toFixed(0)}` },
      { k: 'days', label: '14 days of live paper', val: +daysOn.toFixed(1), target: 14, pct: Math.min(1, daysOn / 14), ok: daysOn >= 14, note: `${daysOn.toFixed(1)} days, including ${daily.filter(d => d.net < 0).length} losing day${daily.filter(d => d.net < 0).length === 1 ? '' : 's'}` },
      { k: 'stop', label: 'Daily stop hit at most once a week', val: stopsWeek, target: 1, pct: stopsWeek <= 1 ? 1 : 0, ok: stopsWeek <= 1, note: stopsWeek ? `${stopsWeek} stop${stopsWeek === 1 ? '' : 's'} in the last 7 days` : 'not hit in the last 7 days' },
      { k: 'keys', label: env.KEY_HELP ? 'Kalshi API key connected' : 'Kalshi API key in Cloudflare', val: keys ? 1 : 0, target: 1, pct: keys ? 1 : 0, ok: keys, note: env.KEY_HELP ? (keys ? 'saved on the Connections page' : 'add it on the Connections page') : (keys ? 'set as Cloudflare secrets' : 'run set-kalshi-secrets.bat on the PC once') },
    ];
    // MC 2026-11-11 Analytics gets every paper trade, not just the current run, each flagged with whether it is in the run.
    // Settings always said earlier trades stay in Analytics, but this sent the run only, so starting a new run emptied the
    // daily P&L and the calendar of every day before it.
    const all = doneAll.slice(-4000).map(t => [t.close, t.coin, t.side, t.px, t.n, t.pnl, t.won ? 1 : 0, t.run ? 1 : 0, t.hand ? 1 : 0, t.hand ? 'hand' : t.mp ? 'mp' : t.bc ? 'bc' : t.eb ? 'eb' : t.hl ? 'hl' : t.ll ? 'll' : t.sc ? 'sc' : t.ms ? 'ms' : t.late ? 'late' : 'chk', t.z ?? t.v?.z ?? null]);   // MC 2026-12-22 column 10: the cushion at the buy, as live's rows carry. MC 2026-12-16 column 9: how it was bought, for the trade sheet   // MC 2026-12-15 hand flag (column 8, as live's rows have) so paper Analytics can leave hand buys out
    tradesMem = trades;
    return {
      byHour, byHalf, bySide, byPx, bySame, sameMin, daily, roll, breakEven, halves, checks, all, live: { at: scanAt, scan, live: liveSlim() }, keys, wr300: +(wr300 * 100).toFixed(1), worstDay, dd: +(peak - bal).toFixed(2),
      bounds: BOUNDS, coinsAll: COINS, cfg: K, balance: +bal.toFixed(2), net: +(bal - K.startUsd).toFixed(2), inPlay: +open.toFixed(2), maxDd: +maxDd.toFixed(2),
      popen: trades.filter(t => !t.capped && !t.done && t.close > Date.now()).map(t => ({ tk: t.mk, coin: t.coin, side: t.side, px: t.px, n: t.n, cost: t.cost, hand: t.hand || 0 })),
      // MC 2026-11-25 Mitchell asked for the Paper header to tell the playbook's trade-check buys from its later buys and from
      // the BTC catch-up log. late and hand are today's paper trades of each kind (the rest are trade-check buys); bcu is the log.
      bcu: { ...bcView(), on: K.bcPaper === 1 ? 1 : 0, live: cfgL?.bcBuy === 1 ? 1 : 0 }, ebu: { ...ebView(), on: K.ebPaper === 1 ? 1 : 0, live: cfgL?.ebBuy === 1 ? 1 : 0 }, hlu: { ...hlView(), on: K.hlPaper === 1 ? 1 : 0, live: cfgL?.hlBuy === 1 ? 1 : 0 }, llu: { ...llView(), on: K.llPaper === 1 ? 1 : 0, live: cfgL?.llBuy === 1 ? 1 : 0 }, scu: { ...scView(), on: K.scPaper === 1 ? 1 : 0, live: cfgL?.scBuy === 1 ? 1 : 0 }, msu: { ...msView(), on: K.msPaper === 1 ? 1 : 0, live: cfgL?.msBuy === 1 ? 1 : 0 }, fsp: fsView(),
      n: done.length, won: done.filter(t => t.won).length, today: { n: today.length, won: today.filter(t => t.won).length, net: sum(today),
        late: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.late && !t.hand && !t.mp && !t.bc && !t.eb && !t.hl && !t.ll && !t.sc && !t.ms)), ll: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.ll)), hl: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.hl)), eb: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.eb)), ms: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.ms)), sc: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.sc)), fs: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.mp)), bc: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.bc)), hand: (h => ({ n: h.length, won: h.filter(t => t.won).length, net: sum(h) }))(today.filter(t => t.hand)),
        // MC 2026-11-10 what the playbook passed on today and how those would have gone, so a filter can be judged at a glance
        // MC 2026-12-15 the Passed, if taken table for paper too ("put these on paper too"): the same sums by rule for today, 7 and
        // 30 days, from the trades the paper playbook passed. Sized as all of paper's accounts together, the way live's All is.
        ph: passHist(trades.filter(t => t.strat && t.run && t.done).map(t => ({ skipped: t.why || 'passed', strat: 1, at: t.close, tk: t.tk, paperPx: t.px1 ?? t.px, side: t.side, mr: t.won ? t.side : t.side === 'yes' ? 'no' : 'yes', fl: { dp: t.dp, r2: t.r2 } })), (K.sizeUsd || 50) * Math.max(1, +K.paperAccts || 1), () => null, tk => rec.get(tk)?.vol, Date.now(), K),
        ...(() => { const ps = trades.filter(t => t.strat && t.run && pDay(t.close) === etDay(Date.now())), pd = ps.filter(t => t.done); return { passed: ps.length, pWon: pd.filter(t => t.won).length, pLost: pd.filter(t => !t.won).length, pNet: passNet(pd.map(t => [t.px, t.won]), K.sizeUsd) }; })(),
        ...(() => { const sk = trades.filter(t => t.ifPnl != null && t.run && pDay(t.close) === etDay(Date.now())); if (!sk.length) return {}; const x = +sk.reduce((a, t) => a + t.ifPnl, 0).toFixed(2); return { stop: { n: sk.length, won: sk.filter(t => t.ifPnl > 0).length, net: x, ifNet: +(sum(today) + x).toFixed(2) } }; })() },
      avg: done.length ? +(sum(done) / done.length).toFixed(2) : 0, streak, uncappedNet: +(balU - K.startUsd).toFixed(2), capped: trades.filter(t => t.capped).length,
      runFrom: runFrom || null, runN: done.length, prevN: doneAll.length - done.length, worstWin: Math.max(0, ...Object.values(winLoss)), halts: trades.filter(t => t.halted).length, seen, rule, since: (runFrom ? (done[0]?.t || runFrom) : rows[0]?.at) || null, last: rows[rows.length - 1]?.at || null,
      under: { n: under.length, won: under.filter(r => r.won).length, c: under.length ? +(under.reduce((a, r) => a + (r.pnl1 || 0), 0) / under.length * 100).toFixed(2) : 0 },
      eq: eq.filter((x, i) => i % step === 0 || i === eq.length - 1), byCoin: Object.values(byCoin).sort((a, b) => b.net - a.net), room: roomOf(rows, K), paid: PAID, paidSee, news: newsNext(Date.now()), newsEnd: NEWS[NEWS.length - 1][0],
      cold: K.coldDays > 0 ? Object.fromEntries([...new Set(trades.map(t => t.coin))].map(c => [c, +net30(c, Date.now()).x.toFixed(2)])) : null, coldSkips: trades.filter(t => t.cold).length,
      look2sum: l2sum ? { since: l2sum.since, size: +cfgP.sizeUsd || 50, h: Object.entries(l2sum.h).map(([k, v]) => [+k, ...v]).sort((a, b) => a[0] - b[0]), d: Object.entries(l2sum.d).map(([k, v]) => [k, ...v]).sort((a, b) => a[0] < b[0] ? -1 : 1) } : null,
      look2: Object.entries(l2log || {}).map(([tk, x]) => ({ tk, ...x, res: rec2.get(tk)?.result || rec.get(tk)?.result || x.res || null, won: rec2.get(tk)?.result ? !!rec2.get(tk).won : null, final: (rec.get(tk)?.result || x.res) ? ((rec.get(tk)?.result || x.res) === x.side) : null })).sort((a, b) => b.close - a.close || (a.coin < b.coin ? -1 : 1)), trendx: trendStats(K), chartfill: (() => { const now = Date.now(); let left = 0, oldest = null; for (const r of rec.values()) { if (!r.vol || !(r.strike > 0) || r.at < now - 21 * 86400000 || r.at > now - 120000) continue; if (r.vol.dp === undefined && (r.vol.tlTry || 0) < 2) left++; else if (r.vol.dp != null && (oldest == null || r.at < oldest)) oldest = r.at; } return { left, oldest }; })(),
      volfix: (() => { let fixed = 0, left = 0; for (const r of rec.values()) { const v = r.vol; if (v?.fixed) fixed++; else if (v ? ((v.age == null || v.src === 'stale') && !v.chk && (v.rt || 0) < 3) : (r.ask >= KEEP_ASK && r.strike > 0 && (r.vrt || 0) < 3 && r.at > Date.now() - 7 * 86400000)) left++; } return { fixed, left }; })(), learn: learnView(trades, K), pending: trades.filter(t => !t.done && !t.capped).slice(-12), recent: trades.filter(t => t.done || t.capped).slice(-60).reverse(), where: 'cloud', logs: logs.slice(-20), labs, edge: { mon: edgeMonOf(Date.now()), search: edgeS.latest || null }, check: HCL && checkS.j ? checkS.j : null,
      playbook: { id: stratAt(K.strat, Date.now()), since: stratSince(K.strat, Date.now()), log: (K.strat || []).slice(-12), stratSkips: trades.filter(t => t.strat).length } };
  }

  // ---------- Labs: each idea as its own paper account over the same trades ----------
  // filter(t) returns true (take), false (skip) or null (can't tell yet: the lab starts at its first decidable trade and such
  // trades are left out of both the lab and its rule comparison). size(bank) returns the stake; the rule's own is fixed.
  // MC 2026-11-12 room in the book, per coin, over the last 30 days of qualifying marks: contracts resting at the best price
  // (median), and what 100, 250 and 500 contracts cost over that price in cents. ok = share of marks where the book held that
  // many at all. The 250 and 500 columns count only marks logged since those sizes were recorded.
  function roomOf(rows, K) {
    const cut = Date.now() - 30 * 86400000, by = {};
    for (const r of rows) { if (!(r.ask >= K.minAsk) || r.at < cut || r.result === 'void' || r.src === 'fill') continue; const b = by[coin(r.series)] || (by[coin(r.series)] = { coin: coin(r.series), d: [], s: { 100: [0, 0, 0], 250: [0, 0, 0], 500: [0, 0, 0], 1000: [0, 0, 0] } });
      if (r.depthAtAsk != null) b.d.push(r.depthAtAsk);
      for (const [n, a] of [[100, r.avgN], [250, r.a250], [500, r.a500], [1000, r.a1000]]) { if (a === undefined) continue; const x = b.s[n]; x[0]++; if (a != null) { x[1]++; x[2] += (a - r.ask) * 100; } } }
    return Object.values(by).map(b => { b.d.sort((x, y) => x - y); const o = { coin: b.coin, n: b.d.length, med: b.d.length ? Math.round(b.d[b.d.length >> 1]) : null };
      for (const n of [100, 250, 500, 1000]) { const x = b.s[n]; o['n' + n] = x[0]; o['ok' + n] = x[0] ? +(x[1] / x[0]).toFixed(3) : null; o['c' + n] = x[1] ? +(x[2] / x[1]).toFixed(2) : null; } return o; }).sort((a, b) => (b.med ?? 0) - (a.med ?? 0));
  }
  function runLabs(tradesIn, K, lateT = [], m10T = [], epT = [], lsT = [], xT = [], bcT = [], dpT = [], scT = [], rcT = [], l2T = [], swT = []) {
    labRowsMem = {};
    // MC 2026-12-15 asked for Labs' own dollars a trade, as paper has. labSize (a paper setting, 0 or under $5 = use the paper
    // size) replaces the size for every line here and nowhere else; the paper book keeps its own.
    if (K.labSize >= 5) K = { ...K, sizeUsd: Math.round(K.labSize) };
    const lockOn = lockTiers(K).length > 0;   // MC 2026-11-21 protect profit tiers or the progressive stop (see sim)
    const LABS = labDefs(K), plain = tradesIn.filter(t => !t.late).map(t => t.px1 != null ? { ...t, px: t.px1 } : t), withLate = lateT.length ? [...plain, ...lateT].sort((a, b) => a.t - b.t) : plain;
    // the two Claude's pick labs: the trade-check trades plus their own rows; a coin bought early is not bought again at the check
    // later watched as paper runs it: for each market, the first later minute that meets paper's cushion, margin and crowd settings
    { const zb = K.lateZ ?? 1, mb = K.lateM ?? 0.2, cr = K.lateCrowd !== 0, seen = new Set();   // MC 2026-12-13 request 22: none while paper's switch is off
      for (const t of K.lateBuy === 0 ? [] : xT.filter(t => t.x === 'm').sort((a, b) => a.t - b.t)) { if (seen.has(t.tk) || !(t.z >= zb - 1e-9) || !lateMOk({ z: t.z, dp: t.dp, r2: t.r2 }, mb) || (cr && t.cz > XC_Z)) continue; seen.add(t.tk); t.x = 'y'; } }
    // MC 2026-11-19 found edges with later buys: each takes the first later minute meeting its own cushion, margin and crowd
    for (const lab of LABS) { if (!lab.found || !lab.x) continue; const e = EDGE_FOUND.filter(e => e.family === 'A' && e.spec?.q === 5)[+lab.id.slice(2)], lt = e?.spec?.late; if (!lt) continue;
      const seen = new Set(), own = [];
      for (const t of xT.filter(t => t.x === 'm' || t.x === 'y').sort((a, b) => a.t - b.t)) { if (seen.has(t.tk) || !(t.z >= lt.z - 1e-9) || !lateMOk({ z: t.z, dp: t.dp, r2: t.r2 }, lt.m) || (lt.crowd && t.cz > XC_Z)) continue; seen.add(t.tk); own.push({ ...t, x: lab.x }); }
      lab._own = own; }
    // MC 2026-12-11 Mitchell: "i would LOVE a labs line that shows my current settings/rule/full signal picks, everything my account
    // is setup to take". "mine" is Main's live setup run over the paper record at the Labs size: Claude's pick at the trade check
    // with live's own cushion, likely line floor, new-lead switch and price band; then, where live's later buys are on, the first
    // later minute that meets live's cushion, room and crowd settings; then, where Full Signal picks are on, the picks paper
    // recorded, kept when they sit inside live's price band, cushion and minutes-left window. One buy a market, the earliest.
    // It moves when a live setting is saved, so it answers "what would today's settings have made", not "what did I make".
    // Not in it: the price-fell skip (needs the order book at the buy), a likely line floor on old Full Signal picks (their
    // likely line was not kept), and live's own stops, coin list and hours off; the day's stops are paper's, like every Labs line.
    try { const Lc = cfgL || {}, cz = Math.max(1, Number(Lc.chkZ) || 1), clk = Math.max(0, Number(Lc.chkLk) || 0) / 100, lo = Lc.minAsk ?? 0.9, hi = Math.min(Math.min(0.99, Math.max(0.9, Number(Lc.pbMax) || 0.95)), Lc.maxAsk ?? 0.95);
      const chk = t => t.z == null || t.dp == null || t.r2 == null ? null : t.z >= cz - 1e-9 && coinZOk(Lc, t.coin, t.z, t.side ?? t.sd) && lkPass(Lc, t.lk, t.z) && swPass(Lc, t.sw, t.px, t.lk) && gapOk(Lc, t) && sprOk(Lc, { spr: sprOf(t) }) && !(+Lc.chkLone && loneOf(Lc, rec.get(t.mk), winOf(t.close))) && t.px >= lo - 1e-9 && t.px < hi + (hi < 0.95 ? 1e-9 : 0) && t.px < 0.95 && t.dp > -2 && t.r2 < 0.7;
      const got = new Set(plain.filter(t => chk(t) === true).map(t => t.mk || t.tk)), own = [];
      if (Lc.lateBuy === 1) { const zb = Lc.lateZ ?? 1, mb = Lc.lateM ?? 0.2, cr = Lc.lateCrowd !== 0;
        for (const t of xT.filter(t => t.x === 'm' || t.x === 'y').sort((a, b) => a.t - b.t)) { if (got.has(t.tk) || !(t.z >= zb - 1e-9) || !lateMOk({ z: t.z, dp: t.dp, r2: t.r2 }, mb) || (cr && t.cz > XC_Z)) continue; got.add(t.tk); own.push({ ...t, x: 'q' }); } }
      if (Lc.mpBuy === 1) { const mn = Lc.mpMin ?? 0.85, mx = Lc.mpMax ?? MPX, mz = Lc.mpZ ?? MPZ, aft = Lc.mpNoPre === 1 ? (Lc.mpAfter ?? 8) : 15, end = Lc.mpEnd ?? 4, ml = Math.max(0, +(Lc.mpLk ?? MPLK) || 0) / 100;   // ml: live's likely line floor for picks; a pick whose likely line is not known yet is kept
        for (const r of [...fRows].sort((a, b) => a.at - b.at)) { if (r.res === 'void' || r.px == null || got.has(r.tk) || r.px < mn - 1e-9 || r.px > mx + 1e-9 || (r.z != null && r.z < mz - 1e-9) || (ml > 0 && r.lk != null && r.lk < ml - 1e-12) || (r.left != null && (r.left > aft + 0.05 || r.left < end - 0.05)) || !fsKeep(r, Lc)) continue; got.add(r.tk);
          own.push({ x: 'q', fs: 1, lad: null, cz: null, dp: null, r2: null, tk: r.tk, t: r.at, close: r.close, coin: r.c, side: r.side, px: +(+r.px).toFixed(3), done: r.res === 'yes' || r.res === 'no', won: !!r.won, z: r.z ?? null, win: 1, same: 1, off: false }); } }
      const pc = x => (x * 100).toFixed(0) + 'c';
      LABS.push({ id: 'mine', name: 'Your live setup', x: 'q', _own: own, color: '#FF4D8D', filter: t => t.x ? true : chk(t),
        desc: `Everything Main is set to take right now, run over the paper record at the Labs size. Prime pick at the trade check, ${pc(lo)} to under ${pc(hi)}, cushion ${cz}${clk > 0 ? `, likely line ${+(clk * 100).toFixed(2)}% clear` : ''}${+Lc.chkSw ? ', new leads passed' : ''}. ${Lc.lateBuy === 1 ? `Later buys at cushion ${Lc.lateZ ?? 1}${(Lc.lateM ?? 0.2) > 0 ? ` with ${Lc.lateM ?? 0.2} of room` : ''}${Lc.lateCrowd !== 0 ? ', crowded moves skipped' : ''}.` : 'Later buys off.'} ${Lc.mpBuy === 1 ? `Full Signal picks ${pc(Lc.mpMin ?? 0.85)} to ${pc(Lc.mpMax ?? MPX)}${(Lc.mpLk ?? MPLK) > 0 ? `, likely line ${Lc.mpLk ?? MPLK}% clear` : ''}${Lc.mpNoPre === 1 ? `, from ${Lc.mpAfter ?? 8} minutes left` : ''}.` : 'Full Signal picks off.'} It changes when you save a live setting, so it shows what today's settings would have made, not what the account made. Not counted: the price-fell skip, and live's own stops, coins and hours off. Full Signal picks are held to your likely line floor wherever their likely line is known; older picks get it filled in from price history over the first hours.` }); } catch (e) { console.log('labs mine: ' + (e?.message || e)); }   // a fault here must not take the other lines down
    const xMix = {}; for (const lab of LABS) if (lab._own) xMix[lab.x] = [...plain, ...lab._own].sort((a, b) => a.t - b.t);
    for (const k of ['e', 'l', 'h', 'y']) { const own = xT.filter(t => t.x === k), got = new Set(k === 'e' ? own.map(t => t.tk) : []); xMix[k] = [...plain.filter(t => !got.has(t.tk)), ...own].sort((a, b) => a.t - b.t); }
    const todayK = etDay(Date.now());
    // MC 2026-11-18 asked: Labs priced every trade as one $50 buy, but three accounts buy the same coin in the same second and
    // the second and third pay more (HYPE filled at 91.1c, 92.6c and 92.2c). labAccts (1 to 4, a paper setting) prices each
    // trade as that many accounts buying together: the average price across all of them, from the order book kept with the
    // trade. The ten best offers are kept (lad) since Nov 17; before that the 100, 250 and 500 contract prices are used; a trade
    // with neither keeps its own price. Results stay per account, so multiply by the number of accounts for the total.
    // MC 2026-12-15 Mitchell trades six accounts at $60 and Labs stopped at four and only ran at the paper size. Up to six now.
    const AC = Math.min(6, Math.max(1, Math.round(K.labAccts || 1)));
    const ladPx = (lad, need) => { let left = need, cost = 0, last = null; for (const [p, q] of lad) { const g = Math.min(left, q); cost += g * p / 1000; left -= g; last = p / 1000; if (!left) break; } if (left) cost += left * Math.min(0.99, (last ?? 0.98) + 0.01); return cost / need; };
    // MC 2026-12-15 a Dip buy row (t.dip) keeps its own price: the order book saved for its market is the trade check's, minutes
    // before the dip, and pricing several accounts from it put the dip buys back at the check's 92c or so. Its first numbers
    // (28 buys, -$272 with Labs on 4 accounts) were that.
    const acM = new Map();   // the same trade is priced once for each line that takes it: keep the answer for this run
    const acctPx = (t, A, size) => { const need = A * Math.floor(size / t.px), key = t.mk || t.tk, r = t.lad ? t : t.x || t.dip || t.scl || t.rc || t.l2 ? null : t.late ? (rec4.get(key) || rec2.get(key)) : rec.get(key); if (!r || need < 1) return t.px;
      const mk = r === t ? null : (t.late ? 'l' : '') + key + '|' + need; let p = mk ? acM.get(mk) ?? null : null; const lad = p == null ? r.lad : null; if (p != null) { } else if (lad?.length) p = ladPx(lad, need);
      else { const P = [[100, r.avgN], [250, r.a250], [500, r.a500], [1000, r.a1000]].filter(x => x[1] != null); if (P.length > 1 && need > P[0][0]) { let i = 0; while (i < P.length - 2 && need > P[i + 1][0]) i++; const [n0, a0] = P[i], [n1, a1] = P[i + 1]; p = a0 + (a1 - a0) * Math.min(1, (need - n0) / (n1 - n0)); } }
      if (mk && p != null) acM.set(mk, p);
      return p == null ? t.px : Math.min(0.99, Math.max(t.px, +p.toFixed(4))); };
    // MC 2026-11-11 cash, when set, sells every trade whose trend turned against it at the minute-10 bid (the Cash out when the
    // trend turns setting) and holds the rest; unset, every trade is held to settlement. Either way the result does not depend on
    // what the paper setting is, so the Labs switch shows both before the setting goes on.
    // MC 2026-11-13 keep: also return each trade the playbook took ([close, coin, side, px, contracts, pnl, won, 1], the paper
    // "all" shape) so the Rule analytics tab can draw the full Analytics charts for any playbook. Kept in memory, served by /klab.
    const sim = (lab, from, baseline, cash = false, keep = false) => {
      const rows = keep ? [] : null;
      let bank = K.startUsd, peak = bank, dd = 0, n = 0, won = 0, sk = 0, skNet = 0; const day = {}, dayPk = {}, stopD = {}, eq = [], td = { n: 0, won: 0, net: 0 }, lockR = {}, wS = {}, tw = {}, wCap = K.winCap ?? 9; let ddRef = bank, ddLast = null;
      const trades = lab.swp ? swT : lab.l2 ? l2T : lab.rc ? rcT : lab.scl ? scT : lab.dip ? dpT : lab.ls ? lsT : lab.bc ? bcT : lab.ep ? epT : lab.x && !baseline ? xMix[lab.x] : lab.m10Only && !baseline ? m10T : lab.late && !baseline ? withLate : plain;
      for (const t of trades) {
        const cx = cash && !t.late && t.xPx != null, held = t.hw ?? t.won;
        if (!(cx || (t.fin ?? t.done)) || t.close < from) continue;
        if (t.win > K.maxPerWindow || t.off) continue;
        const f = baseline ? true : lab.filter(t); if (f == null) continue;
        const dk = pDay(t.close), ws = wS[t.close] || (wS[t.close] = { net: day[dk] || 0, pk: dayPk[dk] || 0, bank });   // the day as the window opened
        if (K.dailyLossUsd > 0 && ws.net <= -K.dailyLossUsd) continue;
        if (stopD[dk]) continue; if (dayPk[dk] == null) dayPk[dk] = 0;
        if (ddLast && ddLast !== dk && stopD[ddLast] === 'bankdd') ddRef = bank; ddLast = dk; ddRef = Math.max(ddRef, bank);
        if (K.dailyWinUsd > 0 && ws.net >= K.dailyWinUsd) continue;
        if (K.giveBackPct > 0 && ws.pk >= (K.giveBackMin ?? 25) && ws.net <= ws.pk * K.giveBackPct / 100) { stopD[dk] = 'giveback'; continue; }
        if (K.bankDdPct > 0 && ws.bank <= ddRef * (1 - K.bankDdPct / 100)) { stopD[dk] = 'bankdd'; continue; }
        let size = lab.size && !baseline ? lab.size(bank, t, { peak, start: K.startUsd }) : K.sizeUsd, lockCut = false;
        if ((lockOn || K.lossTaper === 1) && f) { if (lockR[t.close] == null) lockR[t.close] = buyRoom(K, K.dailyLossUsd, ws.net, ws.pk).room; if (lockR[t.close] < t.px + fee(t.px, 1)) lockCut = true; else size = Math.min(size, lockR[t.close]); }
        const pxE = AC > 1 ? acctPx(t, AC, size) : t.px, k = Math.floor(size / pxE), cost = k * pxE + fee(pxE, k), pnl = cx ? k * t.xPx - fee(t.xPx, k) - cost : (held ? k : 0) - cost, ok = cx ? pnl > 0 : held;
        if (!f) { sk++; skNet += t.rulePnl ?? t.pnl ?? 0; continue; }
        if (lockCut) continue; if (!t.late) { if ((tw[t.close] || 0) >= wCap) continue; tw[t.close] = (tw[t.close] || 0) + 1; }
        if (isFinite(lockR[t.close] ?? Infinity)) lockR[t.close] -= cost;
        n++; if (ok) won++; bank += pnl; day[dk] = (day[dk] || 0) + pnl; dayPk[dk] = Math.max(dayPk[dk], day[dk]); peak = Math.max(peak, bank); dd = Math.max(dd, peak - bank); eq.push([t.close, +bank.toFixed(2)]);
        if (rows) rows.push([t.close, t.coin, t.side, +t.px, k, +pnl.toFixed(2), ok ? 1 : 0, 1]);
        if (dk === todayK) { td.n++; if (ok) td.won++; td.net += pnl; }
      }
      const step = Math.max(1, Math.ceil(eq.length / 120));
      return { n, won, net: +(bank - K.startUsd).toFixed(2), dd: +dd.toFixed(2), today: { n: td.n, won: td.won, net: +td.net.toFixed(2) }, skipped: { n: sk, net: +skNet.toFixed(2) }, eq: eq.filter((x, i) => i % step === 0 || i === eq.length - 1), rows };
    };
    // MC 2026-12-11 the same message: "id also like to see one for manual taken trades". "hand" is Main's own by-hand buys, the real
    // fills, each scaled to the Labs size so it sits on the chart with the others: the trade's real result (a sale counts as it
    // sold) over its real cost, times the size. Not a rule, so it has no baseline and nothing skipped. Main only: a hand buy on a
    // sub account alone is not in it.
    const handLab = () => { const H = [...L.values()].filter(x => x.hand && x.fill > 0 && x.result && x.cost > 0 && x.pnl != null).sort((a, b) => (a.close || a.at) - (b.close || b.at));
      let bank = K.startUsd, peak = bank, dd = 0, won = 0; const eq = [], td = { n: 0, won: 0, net: 0 }, rows = [];
      for (const x of H) { const pnl = x.pnl / x.cost * K.sizeUsd, ok = wonL(x), at = x.close || x.at; bank += pnl; if (ok) won++; peak = Math.max(peak, bank); dd = Math.max(dd, peak - bank); eq.push([at, +bank.toFixed(2)]); rows.push([at, x.coin, x.side, +x.px, Math.floor(K.sizeUsd / x.px), +pnl.toFixed(2), ok ? 1 : 0, 1]);
        if (etDay(at) === todayK) { td.n++; if (ok) td.won++; td.net += pnl; } }
      labRowsMem.hand = JSON.stringify(rows.slice(-20000)); const step = Math.max(1, Math.ceil(eq.length / 120)), r = { n: H.length, won, net: +(bank - K.startUsd).toFixed(2), dd: +dd.toFixed(2), today: { n: td.n, won: td.won, net: +td.net.toFixed(2) }, skipped: { n: 0, net: 0 }, eq: eq.filter((x, i) => i % step === 0 || i === eq.length - 1), base: null, delta: null };
      return { id: 'hand', name: 'Bought by hand', desc: `The trades you bought by hand on Main with real money, each scaled to $${K.sizeUsd} a trade so it can sit beside the other lines. The result is the real one: the price you filled at, and the sale when you sold early. It is a record, not a rule, so it has no trades skipped.`, color: '#F4A261', arch: false, labOnly: true, found: false, since: H[0] ? (H[0].close || H[0].at) : null, ...r, cx: r }; };
    return [...LABS.map(lab => {
      // MC 2026-11-19 a Claude's pick lab starts with its first trade of either kind, not its first early or later buy: with a
      // cushion bar of 1.75 the first later buy came on Nov 6, which left four days of its trade-check buys off the line
      const trades = lab.swp ? swT : lab.l2 ? l2T : lab.rc ? rcT : lab.scl ? scT : lab.dip ? dpT : lab.ls ? lsT : lab.bc ? bcT : lab.ep ? epT : lab.x ? xMix[lab.x] : lab.m10Only ? m10T : plain;
      const first = trades.find(t => t.done && t.win <= K.maxPerWindow && lab.filter(t) != null);
      if (!first) return { id: lab.id, name: lab.name, desc: lab.desc, color: lab.color, labOnly: !!(lab.m10Only || lab.ep || lab.bc || lab.found || (lab.x && !lab.run)), arch: ARCH.has(lab.id), since: null, n: 0, won: 0, net: 0, dd: 0, today: { n: 0, won: 0, net: 0 }, skipped: { n: 0, net: 0 }, eq: [], base: null, delta: null };
      const both = cash => { const r = sim(lab, first.close, false, cash, !cash), b = lab.id === 'rule' ? null : sim(lab, first.close, true, cash); if (r.rows) labRowsMem[lab.id] = JSON.stringify(r.rows.slice(-20000)); delete r.rows;
        return { ...r, base: b ? { n: b.n, won: b.won, net: b.net, dd: b.dd, today: b.today } : null, delta: b ? +(r.net - b.net).toFixed(2) : null }; };
      return { id: lab.id, name: lab.name, desc: lab.desc, color: lab.color, arch: ARCH.has(lab.id), labOnly: !!(lab.m10Only || lab.ep || lab.bc || lab.found || (lab.x && !lab.run)), found: !!lab.found, since: first.close, ...both(false), cx: both(true) };
    }), (() => { try { return handLab(); } catch (e) { console.log('labs hand: ' + (e?.message || e)); return null; } })()].filter(Boolean);
  }

  // ---------- dashboard commands, applied here ----------
  async function command(type, a, who = {}) {
    await load();
    // MC 2026-11-10 a locked device may change paper settings and the paper playbook, and nothing else, and only while live is off
    if (who.locked && (ctlL.enabled === true || !(type === 'kalshiSet' || type === 'kalshiPaperBuy' || type === 'kalshiPaperSell' || (type === 'kalshiStrat' && a?.book === 'paper')))) return { ok: false, msg: type === 'kalshiBuyOne' || type === 'kalshiSellOne' ? `${type === 'kalshiBuyOne' ? 'Buying' : 'Selling'} needs an unlocked device.` : ctlL.enabled === true ? 'Live trading is on, so settings need an unlocked device.' : 'That needs an unlocked device.' };
    if (type === 'kalshiSet') {
      // MC 2026-11-14 paper and live keep separate rules: book 'live' edits the live set (LIVE_KEYS only), from an unlocked device.
      // copyFrom 'paper' sets every live rule to what paper uses now.
      // MC 2026-11-15 a.sub names a subaccount book: the same form and checks, saved to that book's own copy of the live rules
      const bk = a.book === 'live' && a.sub ? books.get(a.sub) : null; if (a.book === 'live' && a.sub && !bk) return { ok: false, msg: 'No such book.' };
      const isL = a.book === 'live', cur = bk ? { ...cfgL, ...(bk.cfg ? { ...OWN_NEW, ...bk.cfg } : {}) } : isL ? cfgL : { ...Object.fromEntries(FS_KEYS.map(k => [k, cfgL?.[k] ?? { mpEdge: MPE, mpZ: MPZ, mpDp: MPD, mpLk: MPLK, mpMin: 0.85, mpMax: MPX, mpCap: 2, mpEnd: 4, mpAfter: 8, mpNoPre: 0, mpPreZ: 2, mpNews: 1 }[k]])), ...Object.fromEntries(Object.entries(cfgP).filter(([, v]) => v != null)) }, out = {}, ch = [];   // MC 2026-12-13 paper's Full Signal boxes show live's values until paper has its own, so an untouched box is not saved as a change
      if (isL && who.locked) return { ok: false, msg: 'Live settings need an unlocked device.' };
      if (isL && !bk && a.undo) { const u = undoL, R0 = u?.rules || {}, C0 = u?.limits || {}; if (!Object.keys(R0).length && !Object.keys(C0).length) return { ok: false, msg: 'Nothing to undo.' };
        const now = Date.now(), rev = { at: now, rev: 1, rules: {}, limits: {}, ch: [] }, sh = v => v == null ? 'unset' : typeof v === 'object' ? JSON.stringify(v) : v;
        if (Object.keys(R0).length) { const pin = {}; for (const k of FS_KEYS) if (k in R0 && cfgP[k] == null && JSON.stringify(R0[k] ?? null) !== JSON.stringify(cfgL?.[k] ?? null)) pin[k] = cfgL?.[k] ?? { mpEdge: MPE, mpZ: MPZ, mpDp: MPD, mpLk: MPLK, mpMin: 0.85, mpMax: MPX, mpCap: 2, mpEnd: 4, mpAfter: 8, mpNoPre: 0, mpPreZ: 2, mpNews: 1 }[k];
          if (Object.keys(pin).length) { cfgP = { ...cfgP, ...pin }; await kv.put('kcfg', cfgP); say(`PAPER kept its own ${Object.keys(pin).join(', ')} while live changed`); }
          const nx = { ...cfgL }; for (const [k, v] of Object.entries(R0)) { rev.rules[k] = cfgL[k] ?? null; rev.ch.push(`${k} ${sh(cfgL[k])} -> ${sh(v)}`); if (v == null) delete nx[k]; else nx[k] = v; }
          if (LOCK_KEYS.some(k => k in R0)) { if (!lockLevel(cfgL, dayRunL().pk)?.on) nx.lockFrom = now; await books.lockMark(cfgL); } cfgL = nx; await kv.put('kcfgL', cfgL); }
        if (Object.keys(C0).length) { const nx = { ...ctlL }; for (const [k, v] of Object.entries(C0)) { rev.limits[k] = ctlL[k] ?? null; rev.ch.push(`${k} ${sh(ctlL[k])} -> ${sh(v)}`); if (v == null) delete nx[k]; else nx[k] = v; } nx.at = now; nx.by = 'dashboard undo'; ctlL = nx; await kv.put('kctl', ctlL); }
        undoL = rev; await kv.put('kundoL', rev); say(`LIVE undo: ${rev.ch.join(', ')}`); viewDirty = true; await publish(true); return { ok: true, msg: `Put back: ${rev.ch.join(', ')}.` }; }
      // MC 2026-12-13 copy paper to live took every live key from paper, and paper has no Full Signal settings or order-only
      // switches, so a copy would have reset live's Full Signal cushion, price band and likely line to the defaults. Those stay live's own now.
      // MC 2026-12-13 paper's own Full Signal settings go across now; where paper has none it was reading live's, so live's stay.
      if (isL && !bk && a.copyFrom === 'paper') { const nx = pickL(cfgP), lv0 = pickL(cfgL); for (const k of LIVE_KEYS) if (/^(slipC|dropC|capPb|retryFill|mpBuy)$/.test(k) || (FS_KEYS.includes(k) && cfgP[k] == null)) nx[k] = lv0[k]; if (JSON.stringify(nx) === JSON.stringify(pickL(cfgL))) return { ok: false, msg: 'Live already matches paper.' }; cfgL = nx; await kv.put('kcfgL', cfgL); viewDirty = true; await publish(true); say('LIVE settings copied from paper'); return { ok: true, msg: 'Live settings now match paper. They apply from the next trade check.' }; }
      // MC 2026-12-11 Mitchell: "add me the button, don't miss any settings! and let's see it update the paper account". copyFrom
      // 'live' on paper is the mirror of the line above: every live rule paper has its own copy of, the playbook, live's daily loss
      // cap, and the paper-only switches set to what live does (least lead off, BTC catch-up off, Full Signal picks in the bank when
      // live buys them). Paper's own size, number of accounts, starting bank and Labs pricing stay, so the bank keeps its scale.
      // The Full Signal settings themselves need no copy: paper's Full Signal record already reads live's. The order-only live
      // switches (price room, price-fell skip, retry, playbook cap) have no paper version. Saved like any paper save, so the paper
      // book, Labs and the passed-trades tally redraw from the next publish, as they do when a single setting is saved.
      if (!isL && a.copyFrom === 'live') { const now = Date.now(), skip = new Set(['slipC', 'dropC', 'capPb', 'retryFill', 'mpBuy']), nx = {}, ch2 = [], J = v => JSON.stringify(v ?? null);
        for (const k of LIVE_KEYS) { if (skip.has(k)) continue; const v = cfgL[k] ?? PAPER_DEF[k] ?? null; if (J(v) !== J(cfgP[k] ?? PAPER_DEF[k])) { nx[k] = v; ch2.push(k); } }
        const dl = +ctlL.dailyLossUsd; if (dl >= 25 && dl <= 2000 && dl !== cfgP.dailyLossUsd) { nx.dailyLossUsd = dl; ch2.push('daily loss cap'); }
        if (cfgP.leadMin != null && J(leadParse(cfgP.leadMin)) !== J(leadParse(null))) { nx.leadMin = null; ch2.push('least lead off'); }
        const fs = cfgL.mpBuy === 1 ? 1 : 0; if ((cfgP.fsPaper === 1 ? 1 : 0) !== fs) { nx.fsPaper = fs; if (fs) nx.fsPaperAt = now; ch2.push(`Full Signal picks ${fs ? 'on' : 'off'}`); }
        if (cfgP.bcPaper === 1) { nx.bcPaper = 0; ch2.push('BTC catch-up off'); }
        const ls = stratAt(ctlL.strat, now) || 'rule', ps = stratAt(cfgP.strat, now) || 'rule'; if (ls !== ps && LAB_IDS.includes(ls)) { nx.strat = [...(cfgP.strat || []), { at: now, id: ls, by: 'copy live' }].slice(-60); ch2.push('playbook'); }
        if (!ch2.length) return { ok: false, msg: 'Paper already matches live.' };
        cfgP = { ...cfgP, ...nx }; await kv.put('kcfg', cfgP); say(`PAPER settings copied from live: ${ch2.join(', ')}`); viewDirty = true; await publish(true);
        return { ok: true, msg: `Paper now uses live's rules (${ch2.length} change${ch2.length === 1 ? '' : 's'}). The paper bank and Labs redraw in a moment.` }; }
      // MC 2026-11-13 the minimum and maximum price keep a tenth of a cent (request 10); the other prices stay whole cents
      // MC 2026-11-18 price room keeps a tenth of a cent: 1.5 was saved as 2, because every setting without its own rule is
      // rounded to a whole number. Kalshi prices move in tenths at 90c and up, so tenths are real steps here.
      for (const k of Object.keys(BOUNDS)) { if (isL && !LIVE_KEYS.includes(k)) continue; if (!isL && (k === 'slipC' || k === 'dropC' || k === 'capPb' || k === 'mpBuy')) continue; if (a[k] == null || a[k] === '') continue; const v0 = Number(a[k]), v = (k === 'mpMin' || k === 'mpMax') && v0 > 1 ? v0 / 100 : v0; if (!isFinite(v)) continue; const x = Math.min(BOUNDS[k][1], Math.max(BOUNDS[k][0], k === 'minAsk' || k === 'maxAsk' || k === 'pbMax' || k === 'mpMin' || k === 'mpMax' || k === 'msMin' || k === 'msLateMin' || k === 'swPx' || k === 'lagPx' || k === 'hiPx' || k === 'ebMin' || k === 'ebMax' || k === 'hlMax' || k === 'llMin' || k === 'llMax' || k === 'bcLow' ? Math.round(v * 1000) / 1000 : k === 'bcZ2' || k === 'chkZy' || k === 'chkZn' || k === 'mixMaxPx' || k === 'mpZ' || k === 'lateZ' || k === 'chkZ' || k === 'chkLk' || k === 'mpLk' || k === 'lateM' || k === 'mpPreZ' || k === 'bcZ' || k === 'chkGap' || k === 'offZ' || k === 'holZ' || k === 'exitZ' || k === 'lkSkipZ' || k === 'swLk' || k === 'lagZ' || k === 'hiZ' || k === 'ebZ' || k === 'hlZ' || k === 'hlZ2' || k === 'hlNear' || k === 'llZ' || k === 'llOth' || k === 'msSw' ? Math.round(v * 100) / 100 : k === 'slipC' || k === 'dropC' || k === 'chkSpr' || k === 'mpEdge' || k === 'mpDp' || k === 'mpEnd' || k === 'mpAfter' ? Math.round(v * 10) / 10 : Math.round(v))); if (x !== cur[k]) { out[k] = x; ch.push(`${k} ${cur[k]} -> ${x}`); } }
      if (Array.isArray(a.msLateSkip)) { const v = COINS.filter(x => a.msLateSkip.includes(x)), was = COINS.filter(x => (Array.isArray(cur.msLateSkip) ? cur.msLateSkip : MS_LATE_SKIP).includes(x)); if (JSON.stringify(v) !== JSON.stringify(was)) { out.msLateSkip = v; ch.push(`Market sweep later skips ${v.length ? v.join(', ') : 'no coins'}`); } }   // MC 2026-12-20 note at msLateOf
      if (Array.isArray(a.coins)) { const want = COINS.filter(x => a.coins.includes(x)); if (!want.length) return { ok: false, msg: 'Pick at least one coin.' }; const v = want.length === COINS.length ? null : want, was = cur.coins || null; if (JSON.stringify(v) !== JSON.stringify(was)) { out.coins = v; ch.push(`coins ${v ? v.join(', ') : 'all nine'}`); } }
      // MC 2026-12-07 request 18: the least lead by coin (note at leadFloor). Paper's setting here; live takes it only once leadMin is a live key.
      if (Array.isArray(a.holOn)) { const v0 = HOLN.filter(n => a.holOn.includes(n)), v = v0.length ? v0 : null, was = Array.isArray(cur.holOn) && cur.holOn.length ? HOLN.filter(n => cur.holOn.includes(n)) : null; if (JSON.stringify(v) !== JSON.stringify(was)) { out.holOn = v; ch.push(`holidays traded anyway: ${v ? v.join(', ') : 'none'}`); } }   // MC 2026-12-25 note at holOff (books.js)
      if (a.coinZ !== undefined) { const v = coinZParse(a.coinZ), was = coinZParse(cur.coinZ); if (JSON.stringify(v) !== JSON.stringify(was)) { out.coinZ = v; ch.push(`least cushion by coin ${coinZTxt(v)}`); } }
      if (a.leadMin !== undefined && (!isL || LIVE_KEYS.includes('leadMin'))) { const v = leadParse(a.leadMin), was = leadParse(cur.leadMin); if (JSON.stringify(v) !== JSON.stringify(was)) { out.leadMin = v; ch.push(`least lead ${leadTxt(v)}`); } }
      if (out.minAsk != null || out.maxAsk != null) { const lo = out.minAsk ?? cur.minAsk, hi = out.maxAsk ?? cur.maxAsk ?? 0.99; if (lo > hi) return { ok: false, msg: 'The maximum price can\'t be below the minimum price.' }; }
      if (out.mixSame != null || out.mixSameMax != null) { const lo = out.mixSame ?? cur.mixSame ?? 3, hi = out.mixSameMax ?? cur.mixSameMax ?? 9; if (lo > hi) return { ok: false, msg: 'Coins on the same side: the most can\'t be below the least.' }; }
      if (['fixed', 'pct', 'kelly', 'ratchet'].includes(a.mixSize) && a.mixSize !== (cur.mixSize || 'fixed')) { out.mixSize = a.mixSize; ch.push(`mix sizing ${a.mixSize}`); }
      if (!isL && a.paperFrom != null) { const v = a.paperFrom === 0 ? 0 : Math.min(Date.now(), Math.max(0, +a.paperFrom || 0)); if (v !== (cfgP.paperFrom || 0)) { out.paperFrom = v; out.paperPrev = cfgP.paperFrom || 0; ch.push(v ? `new paper run from ${new Date(v).toISOString().slice(0, 16)}Z` : 'paper run covers everything again'); } }
      // MC 2026-11-21 off times in half hours: skipSlots (0 to 47). skipHours keeps the hours that are off in full, for anything
      // that still reads hours; an older page that sends hours only has them turned into half hours here.
      if (Array.isArray(a.skipSlots) || Array.isArray(a.skipHours)) { const v = Array.isArray(a.skipSlots) ? [...new Set(a.skipSlots.map(Number).filter(h => Number.isInteger(h) && h >= 0 && h < 48))].sort((x, y) => x - y) : [...new Set(a.skipHours.map(Number).filter(h => Number.isInteger(h) && h >= 0 && h < 24))].flatMap(h => [h * 2, h * 2 + 1]).sort((x, y) => x - y);
        if (v.length === 48) return { ok: false, msg: 'Leave at least one half hour on.' };
        const was = [...offSlots(cur)].sort((x, y) => x - y); if (JSON.stringify(v) !== JSON.stringify(was)) { out.skipSlots = v; out.skipHours = [...Array(24).keys()].filter(h => v.includes(h * 2) && v.includes(h * 2 + 1)); ch.push(`off half hours ${v.length ? v.map(slotName).join(', ') : 'none'}`); } }
      // MC 2026-11-24 half hours off on some days of the week only (skipDays, books.js dayOff). A half hour already off every day
      // is left out of a day's list, and seven empty lists are saved as none.
      if (Array.isArray(a.skipDays)) { const base = new Set(out.skipSlots || [...offSlots(cur)]), v = Array.from({ length: 7 }, (_, d) => [...new Set((Array.isArray(a.skipDays[d]) ? a.skipDays[d] : []).map(Number).filter(h => Number.isInteger(h) && h >= 0 && h < 48 && !base.has(h)))].sort((x, y) => x - y));
        // MC 2026-12-13 request 23: paper may have a whole day off (the page's Switch these days off); live keeps the guard until the owner releases that half
        if (isL && v.some(x => x.length + base.size >= 48)) return { ok: false, msg: 'Leave at least one half hour on every day.' };
        const nv = v.some(x => x.length) ? v : null, norm = x => JSON.stringify(Array.isArray(x) && x.some(y => y?.length) ? Array.from({ length: 7 }, (_, d) => x[d] || []) : null);
        if (norm(nv) !== norm(cur.skipDays)) { out.skipDays = nv; const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; ch.push(`off by day ${nv ? nv.map((x, d) => x.length ? `${DN[d]} ${x.map(slotName).join(' ')}` : '').filter(Boolean).join('; ') : 'none'}`); } }
      // MC 2026-12-07 request 19: a least lead save that lands as no change says what this book holds, so a page whose boxes
      // disagree with the tracker (one left open from before a save elsewhere, say) shows the person which side has what
      if (!ch.length) return { ok: false, msg: a.leadMin !== undefined && (!isL || LIVE_KEYS.includes('leadMin')) ? `Nothing changed: the least lead is already ${leadTxt(leadParse(cur.leadMin))}.` : 'Nothing changed.' };
      const lockCh = isL && LOCK_KEYS.some(k => k in out);
      if (bk) { await books.setCfg(bk.id, pickL({ ...cur, ...out }), ch.join(', '), lockCh ? cur : null); viewDirty = true; await publish(true); return { ok: true, msg: `${bk.name} now has its own live rules: ${ch.join(', ')}.` }; }
      if (!isL) { if (out.fsPaper === 1) out.fsPaperAt = Date.now(); if (out.bcPaper === 1) out.bcPaperAt = Date.now(); if (out.ebPaper === 1) out.ebPaperAt = Date.now(); if (out.hlPaper === 1) out.hlPaperAt = Date.now(); if (out.llPaper === 1) out.llPaperAt = Date.now(); if (out.scPaper === 1) out.scPaperAt = Date.now(); if (out.msPaper === 1) out.msPaperAt = Date.now(); if (out.paperAccts != null) out.acLog = [{ at: 0, n: out.paperAccts }]; }   // MC 2026-12-11 the whole record, see acctsAt   // the paper book takes these picks from the moment they are switched on, never from before
      // MC 2026-12-18 Mitchell changed Full Signal's least Check from 1.7 to 1.5 in live and paper moved to 1.5 too. Paper had never
      // saved its own Check, and a Full Signal setting paper has not saved reads live's (fsC, kxPaperFs), so any live change carried
      // straight into the paper book. A live Full Signal change now first writes live's old value into paper wherever paper had
      // none, so paper keeps the number it was running on and only changes when it is changed on the paper side.
      if (isL && !bk) { const pin = {}; for (const k of FS_KEYS) if (k in out && cfgP[k] == null && JSON.stringify(out[k] ?? null) !== JSON.stringify(cfgL?.[k] ?? null)) pin[k] = cfgL?.[k] ?? { mpEdge: MPE, mpZ: MPZ, mpDp: MPD, mpLk: MPLK, mpMin: 0.85, mpMax: MPX, mpCap: 2, mpEnd: 4, mpAfter: 8, mpNoPre: 0, mpPreZ: 2, mpNews: 1 }[k];
        if (Object.keys(pin).length) { cfgP = { ...cfgP, ...pin }; await kv.put('kcfg', cfgP); say(`PAPER kept its own ${Object.keys(pin).join(', ')} while live changed`); } }
      if (isL) { { const prev = {}; for (const k of Object.keys(out)) if (k !== 'lockFrom') prev[k] = cfgL[k] ?? null; await undoKeep('rules', prev, ch); }
        if (lockCh) { if (!lockLevel(cfgL, dayRunL().pk)?.on) out.lockFrom = Date.now(); await books.lockMark(cfgL); } cfgL = { ...cfgL, ...out }; await kv.put('kcfgL', cfgL); say(`LIVE settings: ${ch.join(', ')}`); } else { cfgP = { ...cfgP, ...out }; await kv.put('kcfg', cfgP); }
      viewDirty = true; await publish(true);
      return { ok: true, msg: `${isL ? 'Live' : 'Paper'} settings saved: ${ch.join(', ')}.` };
    }
    if (type === 'kalshiShard') {
      // MC 2026-11-15 asked to see what is on the main balance and what is on the crypto trading balance, and to move money between
      // them from the dashboard. Kalshi holds the 15-minute crypto markets' money on its own exchange shard: deposits, withdrawals
      // and subaccount transfers use shard 0, orders spend the crypto shard, and until now only the automatic top-up moved money
      // between them. This moves a chosen amount either way inside the same account, from a fresh balance read. Nothing leaves
      // the account. With live on, the top-up still refills the crypto side before a trade check if it runs low.
      if (who.locked) return { ok: false, msg: 'Moving money needs an unlocked device.' };
      if (!hasKeys()) return { ok: false, msg: 'Connect the Kalshi key first.' };
      const to = a.to === 'main' ? 'main' : a.to === 'crypto' ? 'crypto' : null, amt = Math.floor((+a.amount || 0) * 100) / 100; if (!to || !(amt >= 1)) return { ok: false, msg: 'Move at least $1.' };
      st.balAt = 0; if (await balance(true) == null) return { ok: false, msg: 'Could not read your Kalshi balances. Try again.' };
      const from = to === 'crypto' ? 0 : XI, dest = to === 'crypto' ? XI : 0, free = Math.max(0, (st.shard[from] ?? 0) - (from === 0 ? vault.held() : 0));
      if (amt > free + 0.005) return { ok: false, msg: `Only $${free.toFixed(2)} is free on the ${to === 'crypto' ? 'main' : 'crypto trading'} balance right now.` };
      const res = await kreq('POST', '/portfolio/intra_exchange_instance_transfer', { source: 'event_contract', destination: 'event_contract', amount: Math.round(amt * 100) * 100, source_exchange_shard: from, destination_exchange_shard: dest, client_transfer_id: crypto.randomUUID() });
      if (!res?.ok) return { ok: false, msg: `Kalshi refused the move: ${errOf(res)} (code ${res?.status})` };
      st.xferAt = Date.now(); st.balAt = 0; await balance(true); viewDirty = true; await publish(true); say(`LIVE moved $${amt.toFixed(2)} to the ${to === 'crypto' ? 'crypto shard' : 'main balance'} by hand`);
      return { ok: true, msg: `$${amt.toFixed(2)} moved to the ${to === 'crypto' ? 'crypto trading' : 'main'} balance.` };
    }
    if (type === 'kalshiPaperBuy') {
      const q = await paperBuyQuote(a.tk, a.side); if (!q.ok) return q;
      const r = { ticker: q.tk, hand: 1, late: 1, series: q.series, at: Date.now(), close: q.close, left: +((q.close - Date.now()) / 60000).toFixed(2), side: q.side, ask: q.best, avgN: q.avg, n: q.est, strike: q.strike, ya: q.ya, na: q.na, title: rec.get(q.tk)?.title || null, src: 'hand' };
      loadH().set(r.ticker, r); saveH(r); for (const [k, v] of recH) if (v.close < Date.now() - 45 * 86400000) { recH.delete(k); sql.exec('DELETE FROM kh WHERE tk = ?', k); }
      viewDirty = true; await publish(true); say(`${r.ticker} ${r.side.toUpperCase()} at ${Math.round(q.avg * 100)}c <- paper, by hand`);
      return { ok: true, msg: `Paper bought ${q.est} ${q.coin} ${q.side.toUpperCase()} at ${(q.avg * 100).toFixed(1)}¢ for $${q.cost.toFixed(2)}. Practice money only.` };
    }
    if (type === 'kalshiPaperSell') {
      const q = await paperSellQuote(a.tk); if (!q.ok) return q; const p = paperPos(q.tk);
      p.r.psold = { px: q.avg, at: Date.now() }; p.save(p.r); viewDirty = true; await publish(true); say(`${q.tk} paper position sold by hand at ${Math.round(q.avg * 100)}c`);
      return { ok: true, msg: `Paper sold ${q.left} ${q.coin} ${q.side.toUpperCase()} at ${(q.avg * 100).toFixed(1)}¢, ${q.pnl >= 0 ? '+' : '-'}$${Math.abs(q.pnl).toFixed(2)} on the trade. Practice money only.` };
    }
    if (type === 'kalshiBuyOne') {
      // MC 2026-11-14 buy one market now (the Buy button on a scanner card). The page shows the quote first; maxPx is the ceiling
      // it showed, so the order never pays more than what was confirmed. IOC: whatever does not fill at once is not bought.
      if (who.locked) return { ok: false, msg: 'Buying needs an unlocked device.' };
      // MC 2026-11-15 a.accts picks the accounts: 'main' and book ids. Main and the books are sent side by side at the same
      // ceiling price, each at its own size. Books go only with Main, or when Main already holds the market.
      if (Array.isArray(a.accts) && !a.one) { const tk = String(a.tk || ''), s = handMkt(tk, a.side); if (!s) return { ok: false, msg: 'Unknown market.' };
        const ids = a.accts.filter(x => x !== 'main').map(String), wantMain = a.accts.includes('main'), held = (() => { const x = L.get(tk); return !!(x && busy(x) && x.result !== 'sold'); })();
        if (!wantMain && !ids.length) return { ok: false, msg: 'Pick at least one account.' };
        if (!wantMain && !held) return { ok: false, msg: 'A hand buy for a subaccount goes with Main, unless Main already holds that market.' };
        const maxPx = Math.min(0.99, Math.max(0.01, Number(a.maxPx) || 0)); if (!(Number(a.maxPx) > 0)) return { ok: false, msg: 'No price to buy at. Open the quote again.' };
        let m = null; try { m = await get(`/markets/${tk}`); m = m?.market || m; } catch { } const close = Date.parse(m?.close_time); if (!(close > Date.now() + 15000)) return { ok: false, msg: 'That market is about to close, too late to buy.' };
        // MC 2026-12-19 a book's hand buy now keeps the chart readings at the buy too (only Main's did, so a buy that filled only on
        // books showed no readings on its card). Read once for all of them, after the orders are sent so none is held up.
        const strike0 = kStrike(m) ?? null, at0 = Date.now(), rd = ids.length && strike0 > 0 ? volAt(coin(s), strike0, a.side).then(v => v && v.z != null ? { vol: volPick(v), fl: flOf({ close, side: a.side, ask: Number(a.ask) || null, left: (close - at0) / 60000 }, v) } : null).catch(() => null) : null;
        const [mr, br] = await Promise.all([wantMain ? command('kalshiBuyOne', { tk, side: a.side, maxPx: a.maxPx, ask: a.ask, one: 1, prot: !!a.prot }, who) : null, ids.length ? books.handBuy(ids, { tk, coin: coin(s), side: a.side, maxPx, close, prot: !!a.prot, strike: strike0, title: m?.title || null, ask: Number(a.ask) || null, cfg: cfgL, retry: handRetry, rd }) : []]);
        handNote(tk, close, maxPx, mr, br);
        viewDirty = true; await publish(true);
        return { ok: !!mr?.ok || br.some(x => x.ok), msg: [mr ? `Main: ${mr.msg}` : '', ...br.map(x => `${x.name}: ${x.msg}.`)].filter(Boolean).join(' ') }; }
      const tk = String(a.tk || ''), side = a.side, s = handMkt(tk, side); if (!s) return { ok: false, msg: 'Unknown market.' };
      const c = ctl(), g = handGate(c, tk, side); if (g) return { ok: false, msg: g };
      // MC 2026-11-21 an open position on this side takes more, up to the live size; one sold in full is set apart and bought again
      const ad = addOf(L.get(tk), side, c.sizeUsd), add = ad?.add || null;
      const maxPx = Math.min(0.99, Math.max(0.01, Number(a.maxPx) || 0)); let size = add ? Math.min(c.sizeUsd, ad.room) : c.sizeUsd, n = Math.floor(size / maxPx);
      if (!(Number(a.maxPx) > 0)) return { ok: false, msg: 'No price to buy at. Open the quote again.' };
      if (n < 1) return { ok: false, msg: add ? `${HELD} at its full $${c.sizeUsd} size.` : 'No price to buy at. Open the quote again.' };
      let m = null; try { m = await get(`/markets/${tk}`); m = m?.market || m; } catch { }
      const close = Date.parse(m?.close_time); if (!(close > Date.now() + 15000)) return { ok: false, msg: 'That market is about to close, too late to buy.' };
      // MC 2026-11-20 "Hold to buy protected": cut to the room above today's protected level, or not sent at all
      if (a.prot) { const lr = lockRoomL(); if (lr?.active) { if (lr.room < 5) return { ok: false, msg: lr.by === 'stop' ? `Not bought, protected: only $${lr.room.toFixed(2)} of room left before your -$${lr.stop} daily stop. Hold Buy unprotected to buy anyway.` : `Not bought, protected: only $${lr.room.toFixed(2)} of room left above the $${lr.floor.toFixed(2)} you keep today. Hold Buy unprotected to buy anyway.` }; size = Math.min(size, lr.room); n = Math.floor(size / maxPx); if (n < 1) return { ok: false, msg: 'Not bought, protected: the room left is under one contract. Hold Buy unprotected to buy anyway.' }; } }
      const bal = await balance(true); if (bal == null) return { ok: false, msg: 'Could not read your Kalshi cash. Try again.' };
      const floor = c.minBank ?? HARD.minBank; if (bal - vault.held() - resv < floor) return { ok: false, msg: `Your Kalshi cash ($${bal.toFixed(2)}) is under the $${floor} floor.` };
      if ((st.shard[XI] ?? 0) - resv < size + 1) { st.xferAt = 0; await fund(c); }
      const grid = p => (p < 0.1 || p >= 0.9) ? 0.001 : 0.01, down = p => +(Math.floor(p / grid(p) + 1e-9) * grid(p)).toFixed(4), up = p => +(Math.ceil(p / grid(p) - 1e-9) * grid(p)).toFixed(4), cid = `crh${Date.now() % 100000}-${tk}`.slice(0, 60);
      const body = side === 'yes'
        ? { ticker: tk, side: 'bid', count: String(n), price: down(maxPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', client_order_id: cid }
        : { ticker: tk, side: 'ask', count: String(n), price: up(1 - maxPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', client_order_id: cid };
      const spend = d => { if (!d) return; if (st.bal != null) st.bal = +(st.bal - d).toFixed(2); if (st.shard[XI] != null) st.shard[XI] = +(st.shard[XI] - d).toFixed(2); };
      if (add) {
        // adding to the position: the fills go into the same trade (contracts, average price, fees, cost), as a second try does
        const f0 = add.fill, c0 = add.cost || 0, a0 = add.again || 0, held0 = ad.held, cn = coin(s); add.adding = 1; resv += size; let res;
        try { res = await kreq('POST', '/portfolio/events/orders', body); } finally { delete add.adding; resv = Math.max(0, resv - size); }
        if (!res?.ok) { const e = `${res?.status} ${errOf(res)}`.slice(0, 200); fail(`hand add ${tk} refused: ${e}`); await publish(true); return { ok: false, msg: `Kalshi refused the order: ${e}` }; }
        const j = res.j?.order || res.j || {}, g1 = fillMerge(add, side, j); add.again = a0; let topped = g1.fill > 0;
        if (topped) { add.tops = (add.tops || 0) + 1; add.id = add.id || j.order_id || null; saveL(add); spend(g1.cost); }
        let tried = 0; const more = () => Math.floor(n - (add.fill - f0) + 1e-9);
        if (cfgL.retryFill && more() >= 1) tried = await handRetry(tk, side, maxPx, Number(a.ask) || 0, close, more, async k => {
          const r2 = await kreq('POST', '/portfolio/events/orders', { ...body, count: String(more()), client_order_id: `crh${k}a${Date.now() % 100000}-${tk}`.slice(0, 60) });
          if (!r2?.ok) { say(`LIVE hand add ${tk} second try refused: ${r2?.status} ${errOf(r2)}`.slice(0, 200)); return; }
          const j2 = r2.j?.order || r2.j || {}, g2 = fillMerge(add, side, j2); if (g2.fill > 0) { if (!topped) { add.tops = (add.tops || 0) + 1; topped = true; } saveL(add); spend(g2.cost); } });
        const got = +(add.fill - f0).toFixed(2), paid = +((add.cost || 0) - c0).toFixed(2), held = +(add.fill - (add.sold?.fill || 0)).toFixed(2);
        st.balAt = 0; viewDirty = true; await publish(true);
        if (!(got > 0)) return { ok: false, msg: `Nothing more bought at ${(maxPx * 100).toFixed(1)}¢ or less; the price moved.${cfgL.retryFill && tried ? ` Tried ${tried} more time${tried === 1 ? '' : 's'}.` : ''} Main still holds ${held0}. Nothing was spent.` };
        say(`LIVE added ${got}/${n} ${tk} ${side.toUpperCase()} by hand for $${paid.toFixed(2)}, now ${held} held at ${(add.px * 100).toFixed(1)}c`);
        return { ok: true, msg: `Added ${got}${got < n ? ` of ${n}` : ''} ${cn} ${side.toUpperCase()} for $${paid.toFixed(2)}. Main now holds ${held} at ${(add.px * 100).toFixed(1)}¢ on average and is paid $${held.toFixed(Number.isInteger(held) ? 0 : 2)}${Number.isInteger(held) ? '.00' : ''} if ${side.toUpperCase()} wins.` };
      }
      if (ad?.sold) setApart(ad.sold);
      const prev = L.get(tk), cn = coin(s), row = { tk, coin: cn, side, at: Date.now(), close, strike: kStrike(m) ?? null, title: m?.title || null, ask: Number(a.ask) || null, want: n, limit: maxPx, limWhy: 'the price you confirmed', size, fill: 0, strat: 'hand', hand: 1, pend: 1, ...(prev?.skipped ? { was: prev.skipped } : {}) };
      // a buy that does not happen leaves the market as it was (the rule's skip, say), so the record of why the rule passed stays
      const undo = () => { if (prev) { L.set(tk, prev); saveL(prev); } else { L.delete(tk); sql.exec('DELETE FROM ko WHERE tk = ?', tk); } viewDirty = true; };
      L.set(tk, row); saveL(row); resv += size;
      // MC 2026-11-16 asked to find a pattern in the hand buys that won: keep the chart readings at the moment of the buy, read
      // after the order is sent so the order is not held up
      if (row.strike > 0) volAt(cn, row.strike, side).then(v => { if (v) { row.vol = volPick(v); row.fl = flOf({ close, side, ask: row.ask, left: (close - row.at) / 60000 }, v); saveL(row); } }).catch(() => { });
      const t0 = Date.now(); let res; try { res = await kreq('POST', '/portfolio/events/orders', body); } finally { delete row.pend; resv = Math.max(0, resv - size); }
      row.rtt = Date.now() - t0;
      if (!res?.ok) { const e = `${res?.status} ${errOf(res)}`.slice(0, 200); undo(); fail(`hand buy ${tk} refused: ${e}`); await publish(true); return { ok: false, msg: `Kalshi refused the order: ${e}` }; }
      const j = res.j?.order || res.j || {}, fill = +(j.fill_count ?? 0), avgYes = j.average_fill_price != null ? +j.average_fill_price : null, avgFee = j.average_fee_paid != null ? +j.average_fee_paid : 0;
      if (fill > 0 && avgYes != null) { Object.assign(row, { id: j.order_id || null, fill, avgYes, px: +(side === 'yes' ? avgYes : 1 - avgYes).toFixed(4), fees: +(fill * avgFee).toFixed(4) }); row.cost = +(fill * row.px + row.fees).toFixed(2); saveL(row); spend(row.cost); }
      let tried = 0;
      if (cfgL.retryFill && row.fill < n) tried = await handRetry(tk, side, maxPx, Number(a.ask) || 0, close, () => Math.floor(n - row.fill + 1e-9), async k => {
        const r2 = await kreq('POST', '/portfolio/events/orders', { ...body, count: String(Math.floor(n - row.fill + 1e-9)), client_order_id: `crh${k}r${Date.now() % 100000}-${tk}`.slice(0, 60) });
        if (!r2?.ok) { say(`LIVE hand buy ${tk} second try refused: ${r2?.status} ${errOf(r2)}`.slice(0, 200)); return; }
        const j2 = r2.j?.order || r2.j || {}, got = fillMerge(row, side, j2); if (got.fill > 0) { row.id = row.id || j2.order_id || null; row.tries = k; saveL(row); spend(got.cost); } });
      if (!(row.fill > 0) || row.px == null) { undo(); await publish(true); return { ok: false, msg: `Nothing bought at ${(maxPx * 100).toFixed(1)}¢ or less; the price moved.${cfgL.retryFill ? (tried ? ` Tried ${tried} more time${tried === 1 ? '' : 's'}, still nothing on offer at your price.` : ' No second try: nothing was on offer at your price when it looked again.') : ''} Nothing was spent.` }; }
      saveL(row);
      st.balAt = 0; viewDirty = true; await publish(true);
      say(`LIVE bought ${tk} ${side.toUpperCase()} by hand: ${row.fill}/${n} at ${(row.px * 100).toFixed(1)}c ($${row.cost.toFixed(2)})${row.again ? `, ${row.again} second tr${row.again === 1 ? 'y' : 'ies'} filled` : ''}`);
      return { ok: true, msg: `Bought ${row.fill}${row.fill < n ? ` of ${n}` : ''} ${cn} ${side.toUpperCase()} at ${(row.px * 100).toFixed(1)}¢ for $${row.cost.toFixed(2)}${row.again ? ' (a second try filled the rest)' : ''}. It pays $${row.fill.toFixed(Number.isInteger(row.fill) ? 0 : 2)}${Number.isInteger(row.fill) ? '.00' : ''} if ${side.toUpperCase()} wins.${row.fill <= n - 1 ? ' Buy more on its card to add the rest.' : ''}` };
    }
    if (type === 'kalshiSellOne') {
      // MC 2026-11-14 sell one open live position now (the Sell button on its card). The page shows the quote first; minPx is the
      // floor it showed, so the sale never goes below what was confirmed. Needs an unlocked device.
      if (who.locked) return { ok: false, msg: 'Selling needs an unlocked device.' };
      if (Array.isArray(a.accts) && !a.one) { const tk = String(a.tk || ''), ids = a.accts.filter(z => z !== 'main').map(String), wantMain = a.accts.includes('main'); if (!wantMain && !ids.length) return { ok: false, msg: 'Pick at least one account.' };
        const minPx = Math.min(0.99, Math.max(0.01, Number(a.minPx) || 0.01));
        const [mr, br] = await Promise.all([wantMain ? command('kalshiSellOne', { tk, minPx: a.minPx, one: 1 }, who) : null, ids.length ? books.handSell(ids, tk, minPx) : []]);
        viewDirty = true; await publish(true);
        return { ok: !!mr?.ok || br.some(z => z.ok), msg: [mr ? `Main: ${mr.msg}` : '', ...br.map(z => `${z.name}: ${z.msg}.`)].filter(Boolean).join(' ') }; }
      const x = L.get(String(a.tk || '')); if (!x || !(x.fill > 0) || x.result) return { ok: false, msg: 'No open live position in that market.' };
      if (x.close <= Date.now()) return { ok: false, msg: 'That market has closed; it settles on its own.' };
      const minPx = Math.min(0.99, Math.max(0.01, Number(a.minPx) || 0.01)), o = await sellPos(x, minPx, 'manual');
      if (o.err) return { ok: false, msg: `Kalshi refused the sale: ${o.err}` };
      await publish(true);
      if (!o.f) return { ok: false, msg: `Nothing sold at ${(minPx * 100).toFixed(1)}¢ or better; the price moved. The position is still open.` };
      say(`LIVE sold ${x.tk} by hand: ${o.f}/${x.fill} at ${(o.px * 100).toFixed(1)}c`);
      return { ok: true, msg: `Sold ${o.f} of ${x.fill} ${x.coin} ${x.side.toUpperCase()} at ${(o.px * 100).toFixed(1)}¢${x.result === 'sold' ? `, ${x.pnl >= 0 ? '+' : '-'}$${Math.abs(x.pnl).toFixed(2)} on the trade` : '. The rest is still open'}.` };
    }
    if (type === 'kalshiLive') {
      // MC 2026-11-22 request 13: pause one account, some, or all of them, for the rest of today, until a time, or until resumed,
      // from the accounts panel on Home; the same call resumes. ids name the accounts ('main' and book ids), to is 'day', 'hold',
      // 'resume' or a time in ms up to seven days out. Only the tracker's own buying stops on a paused account: hand buys and
      // sells, the cash out rule and settlement go on, and open trades ride as they would have. A timed pause lifts itself.
      if (a.pause && typeof a.pause === 'object') {
        const now = Date.now(), p = a.pause, ids = Array.isArray(p.ids) ? p.ids.map(String).slice(0, 80) : [];
        const to = p.to === 'resume' ? 0 : p.to === 'hold' ? -1 : p.to === 'day' ? etDayEnd(now) : Math.round(+p.to);
        if (!ids.length) return { ok: false, msg: 'Pick at least one account.' };
        if (!(to === 0 || to === -1 || (to > now + 30000 && to <= now + 7 * 86400000))) return { ok: false, msg: 'Pick a time between a minute and seven days from now.' };
        const ch = [], word = to ? `paused ${pauseText(to, now)}` : 'resumed';
        if (ids.includes('main') && (to || pauseOn(+ctlL.pauseTo || 0, now))) { ctlL = { ...ctlL, pauseTo: to, pauseAt: now, at: now, by: 'dashboard' }; await kv.put('kctl', ctlL); ch.push('Main'); }
        ch.push(...await books.pause(ids.filter(i => i !== 'main'), to, now));
        if (!ch.length) return { ok: false, msg: to ? 'Nothing changed.' : 'None of those accounts was paused.' };
        say(`LIVE ${to ? 'paused' : 'resumed'} by hand: ${ch.join(', ')}${to ? ', ' + pauseText(to, now) : ''}`); viewDirty = true; await publish(true);
        return { ok: true, msg: `${ch.join(', ')} ${word}.` };
      }
      const next = { ...ctlL }, ch = [];
      if (a.enabled === true || a.enabled === false) { if (next.enabled !== a.enabled) ch.push(a.enabled ? 'live trading ON' : 'live trading OFF'); next.enabled = a.enabled; }
      if (a.sizeUsd != null && isFinite(+a.sizeUsd)) { const v = Math.min(HARD.maxSize, Math.max(5, Math.round(+a.sizeUsd))); if (v !== next.sizeUsd) ch.push(`size $${next.sizeUsd} -> $${v}`); next.sizeUsd = v; }
      if (a.dailyLossUsd != null && isFinite(+a.dailyLossUsd)) { const v = Math.min(500, Math.max(10, Math.round(+a.dailyLossUsd))); if (v !== next.dailyLossUsd) ch.push(`daily loss cap $${next.dailyLossUsd} -> $${v}`); next.dailyLossUsd = v; }
      if (a.allWinUsd != null && isFinite(+a.allWinUsd)) { const v = Math.min(100000, Math.max(0, Math.round(+a.allWinUsd))), was = Math.max(0, +next.allWinUsd || 0); if (v !== was) ch.push(v ? `profit target across all accounts ${was ? '$' + was : 'off'} -> $${v}` : 'profit target across all accounts off'); next.allWinUsd = v; }
      if (a.minBank != null && isFinite(+a.minBank)) { const v = Math.min(100000, Math.max(0, Math.round(+a.minBank))); if (v !== (next.minBank ?? HARD.minBank)) ch.push(`cash floor $${next.minBank ?? HARD.minBank} -> $${v}`); next.minBank = v; }
      // MC 2026-11-15 asked for: pause the tracker's own buying but keep buying and selling by hand. autoPause leaves live on (hand
      // buys need it) and stops the trade check from placing orders for the main account and every book. Positions already
      // open ride as they would have; the cash out rule, if it is on, still acts on them.
      // MC 2026-11-21 Mitchell asked for a pause that ends by itself: stop for the rest of today, buy again tomorrow. pauseDay holds
      // the ET day it was set on and ctl() counts it as autoPause only while that is still today, so nothing has to run at
      // midnight to lift it. Resume clears it, and a plain pause (until resumed) replaces it.
      if (a.pauseToday === true) { const d = etDay(Date.now()); if (next.pauseDay !== d || next.autoPause === true) ch.push('automatic buying PAUSED for the rest of today'); next.pauseDay = d; next.autoPause = false; }
      else if (a.autoPause === true || a.autoPause === false) { const was = next.autoPause === true || next.pauseDay === etDay(Date.now()); if (was !== a.autoPause || (a.autoPause && next.autoPause !== true)) ch.push(a.autoPause ? 'automatic buying PAUSED' : 'automatic buying RESUMED'); next.autoPause = a.autoPause; delete next.pauseDay; }
      if (a.sellAll === true) { next.sellAllAt = Date.now(); ch.push('sell all open live positions'); }
      if (a.moneySync === true) { try { await moneySync(Date.now(), true); } catch (e) { return { ok: false, msg: 'Could not reach Kalshi: ' + e.message }; } publish(true); return { ok: !kmoney?.err, msg: kmoney?.err ? `Kalshi didn't share the list (${kmoney.err}).` : `Kalshi lists ${kmoney?.list?.length || 0} deposits and withdrawals.` }; }
      // MC 2026-11-16 asked for: the money he put in (and took out) beside the trading result, so the dash can say where the
      // account stands all time. Kalshi's API doesn't list deposits, so he enters them. + is money in, - is a withdrawal.
      if (a.moneyAdd) { const v = Math.round(+a.moneyAdd.usd * 100) / 100, at = +a.moneyAdd.at > 0 ? +a.moneyAdd.at : Date.now();
        if (!isFinite(v) || !v || Math.abs(v) > 1e7) return { ok: false, msg: 'Enter an amount.' };
        next.money = [...(next.money || []), { id: Date.now().toString(36), at, usd: v, note: String(a.moneyAdd.note || '').slice(0, 60) }].sort((x, y) => x.at - y.at).slice(-300);
        ch.push(`${v > 0 ? 'deposit' : 'withdrawal'} of $${Math.abs(v).toFixed(2)} noted`); }
      // MC 2026-11-16 asked to leave two old Kalshi entries out (a deposit and the withdrawal of it before this run). Hidden by id,
      // never deleted, and shown dimmed in the box so they can be counted again.
      if (a.moneyHide || a.moneyShow) { const id = String(a.moneyHide || a.moneyShow), h = new Set(next.moneyHide || []); if (a.moneyHide) h.add(id); else h.delete(id); next.moneyHide = [...h].slice(-200); ch.push(a.moneyHide ? 'money entry left out' : 'money entry counted again'); }
      if (a.moneyDel) { const was = (next.money || []).length; next.money = (next.money || []).filter(x => x.id !== a.moneyDel); if (next.money.length !== was) ch.push('money entry removed'); }
      if (!ch.length) return { ok: false, msg: 'Nothing changed.' };
      if (next.enabled && !hasKeys()) return { ok: false, msg: env.KEY_HELP || 'The Kalshi key is not set in Cloudflare yet. Run set-kalshi-secrets.bat on the PC once, then try again.' };
      { const prev = {}; for (const k of UNDO_CTL) if ((next[k] ?? null) !== (ctlL[k] ?? null)) prev[k] = ctlL[k] ?? null; if (Object.keys(prev).length) await undoKeep('limits', prev, ch.filter(x => /^(size|daily loss|profit target|cash floor)/.test(x))); }
      next.at = Date.now(); next.by = 'dashboard'; ctlL = next; await kv.put('kctl', ctlL); say('LIVE ' + ch.join(', '));
      if (a.sellAll === true) { st.sellAllDone = next.sellAllAt; await kv.put('kst', { sellAllDone: st.sellAllDone }); try { await sellAll(); } catch (e) { fail('sell-all error: ' + e.message); } }
      // MC 2026-11-14 the dashboard header read "Paper only" for up to two minutes after live was turned on: the page's main view
      // was only rebuilt every two minutes unless marked dirty, and this command did not mark it
      viewDirty = true; await publish(true);
      return { ok: true, msg: `Kalshi live: ${ch.join(', ')}. Applied in the cloud right away.` };
    }
    // MC 2026-11-13 request 8: Kalshi's API usage level, read and upgraded from the Live account tab. 'check' reads the tier and
    // limits (GET /account/limits) and the 30-day volume toward the volume tiers (GET /account/api_usage_level/volume_progress).
    // 'upgrade' asks Kalshi for the permanent Advanced grant (POST /account/api_usage_level/upgrade). Kalshi only gives it when
    // at least one of the account's last 100 orders came in through the API, so a 403 means no live order has been placed yet.
    // Advanced is what subaccounts (live books) need. The answer is kept in kapi so the tab shows it without asking again.
    if (type === 'kalshiVault') {
      if (who.locked) return { ok: false, msg: 'That needs an unlocked device.' };
      const r = await vault.command(a || {}); viewDirty = true; await publish(true); return r;
    }
    if (type === 'kalshiApi') {
      if (who.locked) return { ok: false, msg: 'That needs an unlocked device.' };
      if (!hasKeys()) return { ok: false, msg: env.KEY_HELP || 'The Kalshi key is not set in Cloudflare yet.' };
      const read = async () => { const [l, v] = await Promise.all([kreq('GET', '/account/limits'), kreq('GET', '/account/api_usage_level/volume_progress')]);
        const o = { at: Date.now(), ok: !!l?.ok, limits: l?.ok ? l.j : null, err: l?.ok ? null : `${l?.status} ${errOf(l)}`, vol: v?.ok ? (v.j?.volume_progress || [])[0] || null : null };
        await kv.put('kapi', o); apiV = o; return o; };
      if (a?.op === 'upgrade') {
        // MC 2026-11-14 sent with no body the request carried no content type and Kalshi answered 400 invalid_content_type; an empty JSON body fixes that
        const r = await kreq('POST', '/account/api_usage_level/upgrade', {});
        say(`LIVE api usage upgrade asked: ${r?.status}`);
        const o = await read(); viewDirty = true; await publish(true);
        if (r?.ok) return { ok: true, msg: 'Kalshi granted the Advanced API level. Subaccounts can be created now.', api: o };
        if (r?.status === 403) return { ok: false, msg: 'Kalshi said no: it gives Advanced only once at least one of your last 100 orders was placed through the API. Turn live on and let it place one trade, then try again.', api: o };
        return { ok: false, msg: `Kalshi would not upgrade: ${r?.status} ${errOf(r)}`, api: o };
      }
      const o = await read(); viewDirty = true; await publish(true);
      return o.ok ? { ok: true, msg: 'Read your API level from Kalshi.', api: o } : { ok: false, msg: `Kalshi did not answer: ${o.err}`, api: o };
    }
    if (type === 'kalshiBook') {
      if (who.locked) return { ok: false, msg: 'Live books need an unlocked device.' };
      if (a?.op === 'even' || a?.op === 'winnings') { st.balAt = 0; a.mainBal = await balance(true); a.mainOpen = [...L.values()].some(x => x.fill > 0 && !x.result && x.close > Date.now() - 86400000); }
      if (a?.op === 'match') { const c = ctl(); a.main = { strat: stratAt(c.strat, Date.now()), size: c.sizeUsd, loss: c.dailyLossUsd, floor: c.minBank ?? HARD.minBank, cfg: cfgL }; }
      const r = await books.command(a || {}, LAB_IDS.filter(id => { const l = labDefs(cfgP).find(l => l.id === id); return !l.m10Only && !l.ep && !l.bc && !(l.x && !l.run); })); viewDirty = true; await publish(true); return r;
    }
    if (type === 'kalshiStrat') {
      // MC 2026-11-08 switch the paper book or the live gate to a lab (or back to the rule), logged with a timestamp so the
      // books apply it from now on and the history before it stays as it was.
      const id = String(a.id || 'rule'), book = a.book === 'live' ? 'live' : 'paper';
      if (!LAB_IDS.includes(id)) return { ok: false, msg: 'Unknown playbook.' };
      { const l = labDefs(cfgP).find(l => l.id === id); if (l.m10Only || l.ep || l.bc || (l.x && !l.run)) return { ok: false, msg: `${l.name} runs in Labs only for now.` }; }
      const name = labDefs(cfgP).find(l => l.id === id).name, now = Date.now();
      if (book === 'paper') {
        if (stratAt(cfgP.strat, now) === id) return { ok: false, msg: `Paper already runs ${name}.` };
        cfgP = { ...cfgP, strat: [...(cfgP.strat || []), { at: now, id, by: 'dashboard' }].slice(-60) }; await kv.put('kcfg', cfgP);
      } else {
        if (stratAt(ctlL.strat, now) === id) return { ok: false, msg: `Live already runs ${name}.` };
        ctlL = { ...ctlL, strat: [...(ctlL.strat || []), { at: now, id, by: 'dashboard' }].slice(-60), at: now, by: 'dashboard' }; await kv.put('kctl', ctlL);
      }
      say(`${book.toUpperCase()} playbook -> ${name}`); viewDirty = true; await publish(true);
      return { ok: true, msg: `${book === 'paper' ? 'Paper' : 'Live'} now runs ${name} from the next 10-minute mark.` };
    }
    return { ok: false, msg: 'Unknown Kalshi command.' };
  }

  // ---------- one-time import of the PC's history ----------
  async function importRows(b) {
    await load();
    let p = 0, o = 0;
    for (const r of b.paper || []) { if (!r?.ticker || !(r.ask >= KEEP_ASK) || rec.has(r.ticker)) continue; r.path = thin(r.path); rec.set(r.ticker, r); saveRec(r); p++; }
    for (const x of b.orders || []) { if (!x?.tk || L.has(x.tk)) continue; L.set(x.tk, x); saveL(x); o++; }
    if (b.cfg && !(await kv.get('kcfg'))) { const c = {}; for (const k of Object.keys(PAPER_DEF)) if (b.cfg[k] != null && isFinite(+b.cfg[k])) c[k] = +b.cfg[k]; cfgP = { ...PAPER_DEF, ...c }; await kv.put('kcfg', cfgP); }
    if (b.ctl && !(await kv.get('kctl'))) { ctlL = { enabled: false, sizeUsd: Math.min(25, Math.max(5, +b.ctl.sizeUsd || 10)), dailyLossUsd: Math.min(500, Math.max(10, +b.ctl.dailyLossUsd || 100)), sellAllAt: 0, at: Date.now(), by: 'import' }; await kv.put('kctl', ctlL); }
    viewDirty = true; await publish(true);
    return { ok: true, paper: p, orders: o, total: rec.size, live: L.size };
  }

  async function status() {
    await load();
    const open = [...rec.values()].filter(r => !r.result).length;
    return { now: Date.now(), scanAt, scanCoins: scan.length, alarm: await state.storage.getAlarm(), lastMark: st.lastMark, rows: rec.size, openRows: open, liveOrders: L.size, cfg: cfgP, live: { on: ctlL.enabled, size: ctlL.sizeUsd, keys: hasKeys(), keyOk: st.keyOk, bal: st.bal, err: st.lastErr }, logs: logs.slice(-25) };
  }
  // MC 2026-11-08 used by the plug-and-play edition's Connections page: drop the cached key after a change, and test a key by reading
  // the balance with it. The caller swaps env's key fields; nothing here stores the key.
  async function checkKeys() { KEY = null; st.keyOk = null; st.bal = null; st.balAt = 0; st.lastErr = null; viewDirty = true; try { const b = await balance(true); return b == null ? { ok: false, msg: st.lastErr || 'Kalshi did not return a balance.' } : { ok: true, bal: b }; } catch (e) { return { ok: false, msg: e.message }; } }
  function resetKey() { KEY = null; st.keyOk = null; st.bal = null; st.balAt = 0; viewDirty = true; }
  // MC 2026-11-13 Steven could not replay early-morning trades: the view only carries the last 60 in full, older ones arrive as
  // short rows with no target price, so Trades could not open them. One full trade is now served on request (/ktrade).
  // MC 2026-11-17 the Backtest page can run on this tracker's own record. Same row shape as the published four-month history
  // (research/learn/btdata.mjs): every settled leader at 90c or more, priced at what 100 contracts cost in the book.
  const btRows = async () => { await load(); const R = [...rec.values()].filter(r => !r.late && (r.result === 'yes' || r.result === 'no') && r.ask >= 0.9 && r.ask <= 0.99 + 1e-9 && r.src !== 'fill'), byW = {};
    for (const r of R) (byW[r.close] = byW[r.close] || []).push(r);
    const cs = [...new Set(R.map(r => coin(r.series)))].sort(), i = (v, k) => v == null || !isFinite(v) ? null : Math.round(v * k);
    const rows = R.sort((a, b) => a.close - b.close).map(r => { const W = byW[r.close], v = r.vol || {}, x = r.exit || null;
      return [Math.round((r.close - 600000) / 60000), cs.indexOf(coin(r.series)), i(r.avgN || r.ask, 1000), r.result === r.side ? 1 : 0, W.filter(q => q.side === r.side).length, W.length, i(v.z, 100), i(v.z2, 100), i(v.z10, 100), i(r.lp, 1000), i(x?.pct, 1000), i(x?.px ?? x?.best, 1000), i(x?.keep, 1000), i(v.dp, 100), i(v.r2, 100), i(v.lk, 10000)]; });   // MC 2026-12-04 lk last: the likely line, in hundredths of a percent, for the backtest's Claude's pick, likely line clear
    return { own: 1, built: Date.now(), from: rows.length ? rows[0][0] * 60000 : null, to: rows.length ? rows[rows.length - 1][0] * 60000 : null, coins: cs, rows, m10: [] }; };
  // one stretch of settled trades (a day at most) with each one's minute prices and the coin's price at those minutes, for the
  // path export: [seconds, yes bid, yes ask, last] from the minute scan, and the Coinbase price from the saved second path
  const pathsOf = async (from, to, x = 0) => { await load(); to = Math.min(to, from + 86400000); const out = [];
    for (const r of rec.values()) { if (r.late || !(r.close >= from && r.close < to) || !r.path?.length || !(r.result === 'yes' || r.result === 'no')) continue;
      const cp = await pathOf(r.ticker); let k = 0; const lead = r.path.map(p => { if (!cp) return null; while (k + 1 < cp.length && cp[k + 1][0] <= p[0]) k++; return cp[k][0] <= p[0] ? cp[k][1] : null; });
      // MC 2026-12-15 with ?x=1 each market also carries what the trade check saw (the readings, the top ten asks with their sizes,
      // the cost to fill $250/$500/$1000, minutes left) and where Kalshi settled it, for testing book depth and the other new ideas.
      out.push({ tk: r.ticker, coin: coin(r.series), side: r.side, at: r.at, close: r.close, ask: r.ask, px: r.avgN ?? r.ask, strike: r.strike ?? null, won: r.result === r.side ? 1 : 0, path: r.path, lead,
        ...(x ? { left: r.left ?? null, final: r.final ?? r.settle ?? null, dA: r.depthAtAsk ?? null, depth: r.depth ?? null, a250: r.a250 ?? null, a500: r.a500 ?? null, a1000: r.a1000 ?? null, lad: r.lad ?? null, v: r.vol ? { from: r.vol.from ?? null, z: r.vol.z, lk: r.vol.lk, sw: r.vol.sw, dp: r.vol.dp, r2: r.vol.r2, tl: r.vol.tl, sigma: r.vol.sigma, sigma15: r.vol.sigma15, sigma10: r.vol.sigma10, margin: r.vol.margin, pv: r.vol.pv } : null } : {}) }); }
    return out.sort((a, b) => a.close - b.close); };
  // MC 2026-12-07 request 20: every settled paper trade in the book, in the same shape as liveAll, so the paper export under
  // Trades is the live export's twin and the two files compare column for column. A trade the book skipped (capped, stopped,
  // off hours) is not in it, the same as a live skip has no fill. Paper is one account, named Paper, or Paper x3 while the
  // paper book is priced as three accounts buying at once. A paper cash-out or hand sell reads as sold, like a live sale.
  // MC 2026-12-20 Mitchell asked what protect profit costs and what the safest steps are. The export only held the trades the bank
  // took, so the ones it skipped or shrank could not be replayed under other steps. all=1 adds every settled trade the bank passed
  // over, in the order the bank met them, each with why (protect profit, window cap, a daily stop, schedule, playbook, bench) and
  // the price a full-size buy would have paid. The plain export is unchanged.
  const paperAll = async all => { await load(); if (!tradesMem) kalshiView();
    if (all) return (tradesMem || []).map((t, i) => ({ i, t })).filter(x => x.t.done).map(({ i, t }) => ({ i, tk: t.mk, coin: t.coin, side: t.side, at: t.t, close: t.close, px: t.px, px1: t.px1 ?? null, pxF: t.pxF ?? null, ac: t.ac, fill: t.n, cost: t.cost, pnl: t.pnl, won: (t.hw ?? t.won) ? 1 : 0, hand: t.hand ? 1 : 0, late: t.late ? 1 : 0, cashed: t.cashed ? 1 : 0, exitPx: t.exitPx ?? null, capped: t.capped ? 1 : 0, lock: t.lock, wcap: t.wcap, halt: t.haltWhy || null, off: t.off ? 1 : 0, strat: t.strat || null, cold: t.cold ? 1 : 0, win: t.win ?? null, run: t.run ? 1 : 0, z: t.z, kind: t.mp ? 'mp' : t.bc ? 'bc' : t.eb ? 'eb' : t.hl ? 'hl' : t.ll ? 'll' : t.sc ? 'sc' : t.ms ? 'ms' : t.late ? 'late' : 'chk' }));
    return (tradesMem || []).filter(t => t.done && !t.capped).map(t => ({ acct: t.ac > 1 ? `Paper x${t.ac}` : 'Paper', tk: t.mk, coin: t.coin, side: t.side, at: t.t, close: t.close, px: t.px, fill: t.n, cost: t.cost, hand: t.hand ? 1 : 0, strat: t.hand ? null : t.mp ? 'mp' : t.bc ? 'bc' : t.eb ? 'eb' : t.hl ? 'hl' : t.ll ? 'll' : t.sc ? 'sc' : t.book || null, result: t.cashed ? 'sold' : t.res || null, won: t.won ? 1 : 0, pnl: t.pnl, strike: t.strike ?? null, final: t.final ?? null, sold: t.cashed && t.exitPx != null ? { px: t.exitPx, fill: t.n } : null, mpE: t.mpE ?? null, v: { z: t.z, margin: t.vmg, sigma: t.vsg, tl: t.tl, lk: t.lk, sw: t.sw, dp: t.dp, r2: t.r2, src: t.vsrc }, late: t.late ? 1 : 0, run: t.run ? 1 : 0 })).sort((a, b) => b.at - a.at); };
  const tradeAt = async (close, coin) => { await load(); if (!tradesMem) kalshiView(); return (tradesMem || []).find(t => t.close === close && t.coin === coin && !t.late) || null; };
  const labRows = async id => { await load(); if (!labRowsMem) kalshiView(); const t = labRowsMem?.[id]; return t ? JSON.parse(t) : null; };
  return { readNow, mpLooks, idxView, buyQuote: (tk, side, bk) => bk === 'paper' ? paperBuyQuote(tk, side) : buyQuote(tk, side), sellQuote: (tk, bk) => bk === 'paper' ? paperSellQuote(tk) : sellQuote(tk), pathOf, pathsOf, paperAll, btRows, logoSet, logoOf, lastLook, lsRows: () => lsRows, xRows: () => xRows, nextAlarmAt: now => nextAlarm(now), paid: PAID, paidSee, tradeAt, labRows, events, scanQuick, liveJson, liteOf, liveAll, tick, alarm, entry, command, importRows, publish, load, status, checkKeys, resetKey, coins: COINS, _t: { allWhy, fund, ctl, volCalc, trendFill, settleSome, settleH, secondLook, l2: () => l2log, onSettle, cashLive, missCheck, pathFill, gapWatch, gapFill, gaps: () => gaps, compact, saveRec, saveRec3, dropT, sql, books, keepFill, trendCheck, minute10, settle3, rec3: () => rec3, volRepair, secondLook, settle2, rec2: () => rec2, rec4: () => rec4, rec5: () => rec5, fRows: () => fRows, bRows: () => bRows, trades: () => tradesMem, kalshiView, kliveBody, liveView, rec: () => rec, L: () => L, st, nextMark, onRule, sign, logs } };
}
