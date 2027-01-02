// Live books on Kalshi subaccounts.
//
// MC 2026-11-11 asked to run several live bankrolls side by side (four to start, no fixed number), each at up to $50 a trade, on
// subaccounts of one Kalshi account. Kalshi gives an account up to 63 numbered subaccounts, each with its own cash and positions,
// and lets an API key be locked to one of them: a locked key can trade only its subaccount and can't move money anywhere else.
//   - Adding a book uses the account's main key (the one the dashboard already has) to create the subaccount and generate a key
//     locked to it. Kalshi hands the private key over once; it goes straight into this worker's storage, encrypted, and is never
//     sent to the page. Linking an existing subaccount with a locked key pasted on the dashboard is the fallback.
//   - Money goes in and out with the main key (subaccount transfers stay inside the Kalshi account). The page asks for a hold.
//   - Each book has its own playbook, $ per trade (5 to 500), daily loss cap, cash floor and live switch, and its own trades.
//     Orders, balances and the move to the crypto shard all go through the book's own locked key.
//   - Paper settings that already govern the main live book (profit target, give-back, protect profit, bench, off hours) apply to
//     every book the same way, so a book differs from the main one only in what is set here.
// The main live book is left exactly as it was (its code is in kalshi-cloud.js); this file repeats its order logic per book
// rather than reshaping it, so nothing changes for the main book while this is new.

const enc = new TextEncoder(), dec = new TextDecoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const unhex = s => new Uint8Array(String(s).match(/../g).map(h => parseInt(h, 16)));
const B64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
export const BOOK_MAX = 500, BOOK_MIN = 5;   // MC 2026-12-02 was 50, lifted with the main account's cap (kalshi-cloud.js HARD)

// MC 2026-11-21 the money guards every account shares (the main account in kalshi-cloud.js, these books, the paper book and the
// Labs replays), kept here so all of them do the same sums.
// Protect profit in tiers (Steven asked for three pairs, e.g. from $40 keep 0%, from $50 keep 50%, from $75 keep 85%): tier one
// is the old lockAt/lockKeep, tiers two and three are lockAt2/lockKeep2 and lockAt3/lockKeep3, a "from" of 0 is unused. Once the
// day's high reaches a tier, the level kept is that high times the largest keep % of every tier reached, so it only ever rises
// as the high does, whatever order the tiers were typed in.
// MC 2026-12-21 Mitchell asked what a really strong pick looks like, then for a way to put more on those. Of everything read at
// the trade check, only the cushion told the passing trades apart: on the live and paper records to Dec 21, trade-check buys
// that passed the rule with a cushion of 1.8 or more went 108 of 108, and all 13 losses among the 429 passing buys had a
// cushion between 1.26 and 1.71. Tried and no use as a marker: a higher likely line (3 lost in 140 at 1.0%+), an older lead, no
// swing, a steadier path, a higher price. The cushion only counts with the rest of the rule: buys the rule refused lost with
// cushions of 2.6 to 3.0. strongUp (0 off, to 100) is how many percent bigger such a trade-check buy is, each account its own.
// It is the trade check only: later buys, Strong cushion, Full Signal and sweep buys keep their size, their record at 1.8+ is
// 9 to 18 trades each. The bigger size still goes through the size limit, protect profit, the cash floor and the daily stop.
// 108 of 108 is a run, not a rate: it fits a true 97%, and a loss at the bigger size costs that much more.
export const STRONG_Z = 1.8;
// MC 2026-12-23 Mitchell: "deep dive all my passed trades, see if you can find a new pattern for 100% wins". Of 3,347 passed trade checks
// since Nov 4 in the price band nothing beat the rule, but coins priced over his 96.5c maximum did when the cushion was 2 or more: Aug
// 21 to Dec 19, 96.5c to 99c, 424 trades, 2 lost (NEAR Sep 25, DOGE Nov 28), +$436 at $60 on one account, up in every month. The
// same prices at a cushion of 1.22 to 2 went 267 trades, 8 lost, -$75, so raising the maximum for everything is not the answer.
// hiPx (0 off, a price) is the maximum for a trade-check buy whose cushion is hiZ (2 unless set) or more; every other rule still
// applies. Each account its own, off until set. Tried and dropped: 94c+ with a path under 0.3 (131 of 131 since Nov 4, but 12 lost
// in 380 before it) and 15,000 pairs of readings (the 53 perfect in November won 92.1% in December, the same as any pass).
// A win here pays about $1.35 against a $59 loss, so these buys keep the plain size (no strongUp) and stand last in the window:
// the cheaper trades get the room under winCap first, as in the test. Not for later buys, Full Signal, sweep or hand buys.
export const hiTop = (cfg, z) => { const mx = cfg?.maxAsk ?? 0.99, h = Number(cfg?.hiPx) || 0; return h > mx && z != null && z >= (Number(cfg.hiZ) || 2) - 1e-9 ? h : mx; };
export const hiOver = (cfg, r) => Number(cfg?.hiPx) > 0 && (r?.ask ?? 0) > (cfg.maxAsk ?? 0.99) + 1e-9;
// MC 2027-01-02 Mitchell: "are there any bets where i should go higher than my 35% increase on?", then "add it to live and paper". The 1.8 and up
// group is two groups. Four months of minute prices to Dec 19 (no likely line): a cushion of 1.8 to 2 went 434 with 14 lost (96.8%,
// and 95.1% against the 94.5% it needed in the later half), 2 and up 533 with 8 lost (98.5%). At his bars since Nov 17: 61 and
// 113, none lost. His own fills: 48 with 3 that lost money, and 61 with none. strongTop (0 off, to 100) is the percent for a
// trade-check buy at a cushion of 2 or more, used in place of strongUp there; 0 leaves those on strongUp. Kept to the trade check,
// which is where the record is. Looked at and left alone: YES picks under 1.8 (132 with 1 lost since Nov 17, but 94 to 96% over
// the four months), Early pick, Market sweep and Late lock (a win is too small to carry a bigger loss). Paper starts at 50, live
// and an account with its own rules at 0. Past 50 the book is the limit: on 71 of 169 strong picks there was under $891, what 11
// accounts ask for at 35%, for sale within a cent of the price.
export const TOP_Z = 2;
export const strongUp = (cfg, r, chk) => { const z = r?.vol?.z ?? -9, t = Number(cfg?.strongTop) || 0, p = t > 0 && z >= TOP_Z - 1e-9 ? t : Number(cfg?.strongUp); return chk && p > 0 && !hiOver(cfg, r) && z >= STRONG_Z - 1e-9 ? Math.min(100, p) : 0; };
// MC 2026-12-23 Mitchell, on an ETH later buy at cushion 2.4 that went in at the flat size: "seems like strong picks aren't increasing
// full signal buys", then "yes separate setting off by default". strongUp was held to trade-check buys because its 108-of-108
// record is all trade-check buys. strongLate (0 off, to 100) is the same size-up for the tracker's later buys: a later Claude's
// pick, a Full Signal pick or a Strong cushion buy whose cushion at the buy is 1.8 or more. Not Market sweep (it has its own
// size) and not hand buys. The later-buy record is thinner: at 1.8 and up, 12 of 12 on paper and 12 of 12 live through Dec 22.
export const strongLate = (cfg, r, late) => { const p = Number(cfg?.strongLate); return late && p > 0 && (r?.vol?.z ?? -9) >= STRONG_Z - 1e-9 ? Math.min(100, p) : 0; };
// MC 2026-12-26 Mitchell, on Early pick at a 2.8 cushion: "does this fall into the higher bet % into it (my 35%)", then "yes" to a
// setting of its own. Early pick keeps the plain size unless ebUp (0 off, to 100) says how many percent bigger, each account its own.
// It is kept apart from strongUp and strongLate because its record is 95 to 99 tested buys and no real ones.
export const ebUp = (cfg, on) => { const p = Number(cfg?.ebUp); return on && p > 0 ? Math.min(100, p) : 0; };
export const OWN_NEW = { strongTop: 0, holSide: 0, chkZy: 0, chkZn: 0, bcWait: 0, bcFast: 0, bcZ2: 0.7, bcLow: 0.8, llBuy: 0, llZ: 3, llOth: 1.5, llMin: 0.95, llMax: 0.99, llFrom: 7, llTo: 4, hlBuy: 0, hlZ: 2, hlMax: 0.99, hlZ2: 0, hlNear: 0, hlPath: 0, ebBuy: 0, ebZ: 2.8, ebMin: 0.85, ebMax: 0.95, ebSame: 6, ebUp: 0, chkSpr: 0, holOn: null, coinZ: null, holZ: 0, hiPx: 0, hiZ: 2, lagPx: 0, lagZ: 0.75, strongLate: 0, swPx: 0, swLk: 0, lkSkipZ: 0, strongUp: 0, exitZ: 0, hol: 0, mpZ: 1.3, mpDp: 2.5, mpLk: 0.6, mpMin: 0.85, mpMax: 0.96, mpBuy: 0, scBuy: 0, bcBuy: 0, msBuy: 0, msMin: 0.85, msSw: 2, msUsd: 0, msNoLate: 0, msLateMin: 0, mpPreZ: 2, mpNoPre: 0, mpNews: 1, mpCap: 2, mpEdge: 2, mpEnd: 4, mpAfter: 8, lockOff: 0, lockAt2: 0, lockKeep2: 0, lockAt3: 0, lockKeep3: 0, lossTaper: 0, skipSlots: null, skipDays: null };
// MC 2026-11-22 Steven asked to be able to turn protect profit off. lockOff 1 switches every step off and leaves the numbers
// saved, so turning it back on brings the same steps back. It is off (0) unless chosen, so nothing changes for anyone else.
export const lockTiers = c => c?.lockOff === 1 ? [] : [[c?.lockAt, c?.lockKeep], [c?.lockAt2, c?.lockKeep2], [c?.lockAt3, c?.lockKeep3]].map(([a, k]) => [+a || 0, Math.min(90, Math.max(0, +k || 0))]).filter(([a]) => a > 0).sort((x, y) => x[0] - y[0]);
// the level today keeps with a high of pk: null with no tiers set, on:false under the first tier, else the floor and the next tier
export function lockLevel(c, pk) {
  const T = lockTiers(c); if (!T.length) return null; const hit = T.filter(([a]) => pk >= a - 1e-9), nx = T.find(([a]) => pk < a - 1e-9) || null;
  if (!hit.length) return { on: false, at: T[0][0], keep: T[0][1], floor: null, next: nx };
  const keep = Math.max(...hit.map(t => t[1])); return { on: true, at: hit[hit.length - 1][0], keep, floor: pk * keep / 100, next: nx };
}
// MC 2026-12-03 asked for a sign on Home that an account has reached its protect profit amount and what share it is keeping.
// The page could not work it out itself: the high it is judged on can start partway through the day (lockFrom), and only the
// tracker knows that. lockView is what each account's row is sent: null with no steps set, else whether a step is reached, the
// share and dollars kept, the day's high it is measured from and the next step up.
export const lockView = (c, r) => { const lv = lockLevel(c, r.pk); return lv ? { on: lv.on, at: lv.at, keep: lv.keep, floor: lv.on ? +lv.floor.toFixed(2) : null, pk: +r.pk.toFixed(2), next: lv.next ? { at: lv.next[0], keep: lv.next[1] } : null } : null; };
// Progressive stop (lossTaper 1): a buy may only stake what is left before the daily stop, the stop plus today's result less
// what is already riding on open trades, so the day cannot end under the stop even if every open trade loses. At a $150 stop and
// -$100 a $50 trade goes in full; at -$130 it is cut to $20; wins give the room back.
export const stopRoom = (c, loss, run, riding = 0) => c?.lossTaper === 1 && loss > 0 ? loss + run - riding : Infinity;
// the most a new buy may stake under both: room (Infinity when neither limits it), by (which one sets it), the profit level kept
export function buyRoom(c, loss, run, pk, riding = 0) {
  const lv = lockLevel(c, pk), pr = lv?.on ? run - lv.floor - riding : Infinity, sr = stopRoom(c, loss, run, riding), room = Math.min(pr, sr);
  return { lv, pr, sr, room, by: !isFinite(room) ? null : pr <= sr ? 'profit' : 'stop' };
}
// MC 2026-12-02 a step changed after the fact was judged against a high from before the change. A sub account peaked at +$45
// with the first step at $50, so nothing was being kept, then lost twice to -$53; lowering the step to $40 afterwards made the
// morning's +$45 count as a reached step and stopped the account for the day "protecting" profit it never held. Now, when the
// steps are changed while none is reached, the high is measured from that moment (lockFrom): the result at the change, then
// whatever it climbs to after. A change made while a step is already reached leaves the high alone, so it can't shake off a
// real floor. lockFrom only counts on the day it was set.
export const LOCK_KEYS = ['lockOff', 'lockAt', 'lockKeep', 'lockAt2', 'lockKeep2', 'lockAt3', 'lockKeep3'];
export function dayRunOf(t, from = 0) {
  let run = 0, pk = from ? null : 0;
  for (const x of t.filter(x => x.pnl != null).sort((a, z) => a.at - z.at)) { if (pk == null && x.at >= from) pk = run; run += x.pnl; if (pk != null) pk = Math.max(pk, run); }
  return { run, pk: pk == null ? run : pk };
}
// MC 2026-12-04 Steven's College Fund 2 showed Error: "order KXHYPE15M-26DEC042045-45 refused: 409 order already exists". The
// request helpers send to a second Kalshi host when the first one throws, and a POST can throw after Kalshi has already taken the
// order (the answer is lost on the way back). The second host then refuses the same client_order_id with a 409, and the row was
// marked as an error with nothing filled while the account may in fact hold the position. On a 409 "already exists" the order
// is now looked up by its client_order_id (GET /portfolio/orders for that ticker) and, when found, used as the answer: its fill,
// what it cost and its fees. Not found, the row keeps the error as before. The id staying the same on the resend is what stopped
// a double order here, so it is kept.
export async function adoptOrder(get, tk, cid, side, sub = '') {
  const r = await get(`/portfolio/orders?ticker=${encodeURIComponent(tk)}&limit=200${sub}`); if (!r?.ok) return null;
  const o = (r.j?.orders || []).find(x => x.client_order_id === cid); if (!o) return null;
  const fill = +(o.fill_count_fp ?? o.fill_count ?? 0), cost = +(o.taker_fill_cost_dollars || 0) + +(o.maker_fill_cost_dollars || 0), fees = +(o.taker_fees_dollars || 0) + +(o.maker_fees_dollars || 0);
  let px = fill > 0 && cost > 0 ? cost / fill : null; if (px != null && (px >= 1 || px <= 0)) px = null;
  return { order_id: o.order_id || null, fill_count: fill, average_fill_price: px == null ? null : (side === 'yes' ? px : 1 - px), average_fee_paid: fill > 0 ? fees / fill : 0, adopted: 1 };
}
const isDup = res => res?.status === 409 && /already exists/i.test(String(res?.j?.error?.message || res?.j?.message || res?.j?.error?.code || res?.t || ''));
export { isDup };

// the skip reason when a buy does not fit (the page reads these: kxPlain)
export const roomWhy = (g, loss, riding) => g.by === 'stop' ? `near the daily stop: $${Math.max(0, g.sr).toFixed(2)} of room left before -$${(+loss).toFixed(0)}${riding > 0 ? `, $${riding.toFixed(2)} riding on this window` : ''}` : `protecting today's profit: $${Math.max(0, g.pr).toFixed(2)} of room left${riding > 0 ? `, $${riding.toFixed(2)} riding on this window` : ''}`;
// for a hand buy's quote: null when neither guard is set
export function handRoom(c, loss, run, pk, riding, min) {
  const tiers = lockTiers(c).length > 0, taper = c?.lossTaper === 1 && loss > 0; if (!tiers && !taper) return null;
  const g = buyRoom(c, loss, run, pk, riding), lv = g.lv;
  return { tiers, taper, active: isFinite(g.room), by: g.by, room: isFinite(g.room) ? +Math.max(0, g.room).toFixed(2) : null, floor: lv?.on ? +lv.floor.toFixed(2) : null, at: lv?.at ?? null, keep: lv?.keep ?? null, next: lv?.next || null, pk: +pk.toFixed(2), stop: taper ? +loss : null, riding: +riding.toFixed(2), min };
}
// Off times in half hours (asked for in place of whole hours). skipSlots holds the half hours off, 0 to 47 (9 = 4:30 to 5:00 AM
// ET); a setting saved before this has skipHours only, and each of those hours is both of its halves. A trade belongs to the
// half hour its own time falls in. Eastern time is a whole number of hours off UTC, so the half comes from the UTC minutes.
export const offSlots = c => new Set(Array.isArray(c?.skipSlots) ? c.skipSlots : (c?.skipHours || []).flatMap(h => [h * 2, h * 2 + 1]));
export const slotOf = (t, etHour) => etHour(t) * 2 + (new Date(t).getUTCMinutes() >= 30 ? 1 : 0);
// MC 2026-11-24 Mitchell: the schedule had no days, so 9 to 10 AM could not be off on weekdays only. skipDays is seven lists of
// half hours, Sunday first, off on that day of the week on top of skipSlots (off every day). The day is the Eastern one: the
// gap between the UTC hour and etHour is the offset, so no second date formatter is needed. offAt is the one test to use.
export const dayOff = (c, t, etHour) => { const D = c?.skipDays; if (!Array.isArray(D)) return false; const gap = (new Date(t).getUTCHours() - etHour(t) + 24) % 24, a = D[new Date(t - gap * 3600000).getUTCDay()]; return Array.isArray(a) && a.includes(slotOf(t, etHour)); };
// MC 2026-11-26 Mitchell, Thanksgiving morning: "put in a feature for all accounts to turn on and turn off holiday days, we got
// whacked today". hol (0 or 1, off unless turned on, each account's own like the schedule) sits the account out for the whole
// Eastern day on a US holiday: no buy of any kind, the same as an off half hour. Open positions still settle. The backtest
// two days earlier had said holidays were fine (three of them in the data, all green), which was too few days to lean on.
// The list is the US market holidays and the thin days beside them, through New Year 2028; add to it each year.
export const HOLS = [['2026-11-26', "Thanksgiving"], ['2026-11-27', "Day after Thanksgiving"], ['2026-12-24', "Christmas Eve"], ['2026-12-25', "Christmas Day"], ['2026-12-31', "New Year's Eve"], ['2027-01-01', "New Year's Day"], ['2027-01-18', "Martin Luther King Jr. Day"], ['2027-02-15', "Presidents Day"], ['2027-03-26', "Good Friday"], ['2027-05-31', "Memorial Day"], ['2027-06-18', "Juneteenth (observed)"], ['2027-07-04', "Independence Day"], ['2027-07-05', "Independence Day (observed)"], ['2027-09-06', "Labor Day"], ['2027-11-25', "Thanksgiving"], ['2027-11-26', "Day after Thanksgiving"], ['2027-12-24', "Christmas Eve"], ['2027-12-25', "Christmas Day"], ['2027-12-31', "New Year's Eve"], ['2028-01-01', "New Year's Day"]];
const HOLM = new Map(HOLS);
export const holName = (t, etHour) => { const gap = (new Date(t).getUTCHours() - etHour(t) + 24) % 24; return HOLM.get(new Date(t - gap * 3600000).toISOString().slice(0, 10)) || null; };
// MC 2026-12-25 Mitchell: "give me a way in settings in schedule for holidays to turn certain ones on and off ... if me or steve have the
// setting on to skip holidays now, default all holidays to on to skip". holOn is the list of holidays (by name, so it holds for
// next year's date too) an account trades as a normal day while its holiday switch is on. Empty or missing sits out every one,
// which is what an account with the switch on was already doing, so nothing changes until a holiday is unticked.
export const HOLN = [...new Set(HOLS.map(h => h[1]))];
export const holOff = (c, t, etHour) => { const n = holName(t, etHour); return c?.hol === 1 && !!n && !(Array.isArray(c.holOn) && c.holOn.includes(n)); };
export const offAt = (c, t, etHour) => offSlots(c).has(slotOf(t, etHour)) || dayOff(c, t, etHour) || holOff(c, t, etHour);
// MC 2026-12-20 Mitchell, after the look at the losses his off half hours hide (all 4 had a cushion under 1.6; the 17 buys at 1.6+
// in those half hours all won): "give me a setting inside the schedules for take trades inside the off schedule with cushion of".
// offZ (0 off, 1.3 to 3): a trade-check buy in an off half hour still goes when its cushion is at least this. Holidays stay off,
// and so does everything that is not the trade check (later buys, Full Signal, sweeps, Strong cushion, BTC catch-up).
// MC 2026-12-24 Mitchell, on Christmas Eve: "is there a methodology similar to off half hours still taking 1.6 and higher, would that make
// sense for holidays?", then "if holidays are skipped on, have a setting to still take trades over 1.8 with all our other settings".
// holZ (0 off, to 3) does for a holiday what offZ does for a half hour: a trade-check buy still goes when its cushion is at least
// this. 1.6 was tried first and is wrong here: on Thanksgiving and the day after, cushions of 1.6 to 1.8 lost 3 of 14 while 1.8
// and up lost none of 14 (36 of 36 on five holidays since Labor Day). A holiday that falls in an off half hour has to clear both
// bars. Later buys, Full Signal, sweeps, Strong cushion and BTC catch-up still sit the holiday out: only the trade check was tested.
const zOver = (r, bar) => Number(bar) > 0 && (r?.vol?.z ?? -9) >= Number(bar) - 1e-9, slotShut = (c, t, etHour) => offSlots(c).has(slotOf(t, etHour)) || dayOff(c, t, etHour);
const holShut = (c, r, t, etHour) => holOff(c, t, etHour) && !zOver(r, c?.holZ);
export const offPass = (c, r, t, etHour) => !holShut(c, r, t, etHour) && (!slotShut(c, t, etHour) || zOver(r, c?.offZ));
export const offWhy = (c, r, t, etHour) => { const need = bar => Number(bar) > 0 ? `, cushion ${r?.vol?.z ?? 'unknown'} is under the ${bar} it needs there` : '';
  return holShut(c, r, t, etHour) ? `sitting out ${holName(t, etHour)} (holidays off, Settings, Schedule)${need(c?.holZ)}` : `off schedule (${slotName(slotOf(t, etHour))} ET half hour)${need(c?.offZ)}`; };
export const slotName = s => `${(Math.floor(s / 2) % 12) || 12}:${s % 2 ? '30' : '00'} ${s < 24 ? 'AM' : 'PM'}`;
// MC 2026-11-21 a hand buy filled 1 of 40 and nothing could buy the rest; selling that one to start again left the market
// counted as held, so it could not be bought at all. addOf(x, side, size) reads the row an account already has for a market:
//   null         nothing held there (no row, or a pass the rule wrote down): a fresh buy, as before
//   {sold}       all of it was sold: the sold trade is set apart under its own key (apartKey; it stays in today's results)
//                and the buy starts a new one
//   {add, room}  an open position on the same side: a hand buy adds to it, up to the trade size counted at what was paid
//                for what is still held
//   {why}        the other side is held, a buy for it is still going through, or it has settled
export function addOf(x, side, size) {
  if (!x || !(x.fill > 0 || x.pend)) return null;
  if (x.pend || x.adding) return { why: 'a buy for it is still going through' };
  if (x.result === 'sold') return { sold: x };
  if (x.result) return { why: 'it has settled' };
  if (x.side !== side) return { why: 'it holds the other side' };
  const held = Math.max(0, +(x.fill - (x.sold?.fill || 0)).toFixed(2)), inv = (x.cost ?? x.fill * (x.px || 0)) * held / x.fill;
  return { add: x, held, room: +Math.max(0, size - inv).toFixed(2) };
}
export const apartKey = x => `${x.tk}~${x.at}`;
// orders sent today: each trade, plus every later buy added to it by hand
export const ordersOf = (t, busy) => t.reduce((a, x) => a + (busy(x) ? 1 + (x.tops || 0) : 0), 0);
const LIMITS = { maxPerWindow: 9, maxPerDay: 150 };

// PEM to PKCS#8 bytes; an RSA key in PKCS#1 ("BEGIN RSA PRIVATE KEY", what Kalshi's site hands out) is wrapped first
function pkcs8(pem) {
  const s = String(pem).replace(/\\n/g, '\n'), rsa1 = /BEGIN RSA PRIVATE KEY/.test(s), b = atob(s.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  if (!rsa1) return u;
  const len = n => n < 128 ? [n] : n < 256 ? [0x81, n] : n < 65536 ? [0x82, n >> 8, n & 255] : [0x83, n >> 16, (n >> 8) & 255, n & 255];
  const oct = [0x04, ...len(u.length), ...u], alg = [0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00], body = [0x02, 0x01, 0x00, ...alg, ...oct];
  return new Uint8Array([0x30, ...len(body.length), ...body]);
}
async function importPem(pem) {
  const der = pkcs8(pem);
  try { return { k: await crypto.subtle.importKey('pkcs8', der, { name: 'Ed25519' }, false, ['sign']), alg: { name: 'Ed25519' } }; }
  catch { return { k: await crypto.subtle.importKey('pkcs8', der, { name: 'RSA-PSS', hash: 'SHA-256' }, false, ['sign']), alg: { name: 'RSA-PSS', saltLength: 32 } }; }
}

// MC 2026-11-30 a trade sold out early counts as a win when it sold for more than it cost (see wonL in kalshi-cloud.js, same rule).
const wonL = x => x.result === 'sold' ? x.pnl > 0 : !!x.won;
export function createBooks(D) {
  // D: { state, env, say, HOSTS, API, XI, coin, etDay, etHour, fee, stratAt, stratSince, mainReq, mainKeys, labName, cfg }
  const { state, env } = D, sql = state.storage.sql, kv = state.storage;
  sql.exec('CREATE TABLE IF NOT EXISTS kb (bid TEXT, tk TEXT, at INTEGER, j TEXT, PRIMARY KEY (bid, tk))');
  let list = null;                         // [{ id, name, sub, keyEnd, on, size, loss, floor, strat: [], at, sellAt, sellDone }]
  const L = {}, S = {}, K = {};            // per book: trades Map, state, imported key

  async function aes() {
    let raw = env.ENC_KEY ? await crypto.subtle.digest('SHA-256', enc.encode(env.ENC_KEY)) : null;
    if (!raw) { let k = await kv.get('enck'); if (!k) { k = hex(crypto.getRandomValues(new Uint8Array(32))); await kv.put('enck', k); } raw = unhex(k); }
    return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  }
  const seal = async o => { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: hex(iv), ct: hex(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(), enc.encode(JSON.stringify(o)))) }; };
  const open = async b => JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(b.iv) }, await aes(), unhex(b.ct))));

  // MC 2026-12-18 Move winnings went wrong tonight in two ways. A release mid-run left it half done with no word on the page, and
  // when it was run again the first run was in fact still going (just slow, Kalshi was turning balance reads away), so two runs
  // moved money at the same time. A multi-account move (Make even, Sweep to Main, Move winnings) is now a job: each step is
  // written down as it happens (kmjob, shown on Home), every other money move is refused while one is running, and a job that
  // has not stepped for 3 minutes counts as stopped, so it can never block forever. Running it again is how a stopped one is
  // finished: each works from the cash as it is when it starts.
  let JOB = null; const JOB_STALE = 180000;
  const jobBusy = () => JOB && !JOB.end && Date.now() - JOB.hb < JOB_STALE ? JOB : null;
  const jobSave = async () => { try { await kv.put('kmjob', JOB); } catch { } try { D.touch?.(); } catch { } };
  async function jobRun(label, plan, step, okMsg, doneSay) {
    JOB = { id: hex(crypto.getRandomValues(new Uint8Array(4))), label, at: Date.now(), hb: Date.now(), n: plan.length, steps: [], end: 0, ok: null, msg: '' }; await jobSave();
    const done = [];
    for (const p of plan) { JOB.hb = Date.now(); JOB.now = p.say; await jobSave(); const r = await step(p);
      if (!r.ok) { JOB.steps.push({ t: p.say, ok: 0, why: r.msg }); JOB.end = Date.now(); JOB.ok = false; JOB.now = null;
        JOB.msg = `${done.length ? `Moved so far: ${done.join('; ')}. Then ` : ''}${p.say} did not go through: ${r.msg} Nothing is lost; the money is on Main or still where it was. Run it again to finish.`; await jobSave(); return { ok: false, msg: JOB.msg }; }
      done.push(p.say); JOB.steps.push({ t: p.say, ok: 1 }); }
    JOB.end = Date.now(); JOB.ok = true; JOB.now = null; JOB.msg = okMsg(done); await jobSave(); if (doneSay) D.say(doneSay(done)); return { ok: true, msg: JOB.msg };
  }
  function jobView() { if (!JOB) return null; const t = Date.now(); if (JOB.end && t - JOB.end > 30 * 60000) return null; const dead = !JOB.end && t - JOB.hb >= JOB_STALE; return { label: JOB.label, at: JOB.at, n: JOB.n, steps: JOB.steps, now: dead ? null : JOB.now || null, end: JOB.end || null, ok: dead ? false : JOB.ok, dead, msg: dead ? `Stopped after ${JOB.steps.length} of ${JOB.n} steps (the tracker restarted or lost the connection). Nothing is lost; run it again to finish.` : JOB.msg }; }
  async function load() {
    if (list) return;
    list = (await kv.get('kbooks')) || [];
    try { JOB = (await kv.get('kmjob')) || null; } catch { JOB = null; }
    // MC 2026-12-28 Mitchell: "checking cash alot still, any idea". Cloudflare drops the tracker from memory whenever nothing has asked it
    // for anything in a little while, and it comes back on the next look. The cash came back with it (lastBal) but not when it was
    // read, so every sub account said "checking cash…" until the next minute's reads, and those took three calls an account
    // (about 35 s for all of them) because the split's time was gone too. The times are kept once a minute (kbat) and put back,
    // unless a trade filled or closed after the read. seenAt is the last read that worked; the page goes by it.
    let bat = {}; try { bat = (await kv.get('kbat')) || {}; } catch { }
    for (const b of list) { L[b.id] = new Map(); // MC 2026-11-15 after every restart (each release is one) a book showed a dash for cash until its next balance check, which
      // read as the money being gone. The last balance read is kept on the book and shown until the fresh one arrives.
      S[b.id] = S[b.id] || { bal: b.lastBal ?? null, balAt: 0, shard: b.lastBal != null && b.lastCx != null ? { 0: Math.max(0, +(b.lastBal - b.lastCx).toFixed(2)), [D.XI]: b.lastCx } : {}, keyOk: null, err: null, errAt: 0, stopped: null, xferAt: 0, lastXfer: null, host: 0 }; }
    for (const r of sql.exec('SELECT bid, j FROM kb')) { try { const j = JSON.parse(r.j); (L[r.bid] = L[r.bid] || new Map()).set(j.key || j.tk, j); } catch { } }
    for (const b of list) { const t = bat[b.id], s = S[b.id]; if (!t || s.balAt || b.lastBal == null || !(Date.now() - t[1] < 1200000)) continue; s.seenAt = t[1];
      if (t[0] > 0 && ![...(L[b.id]?.values() || [])].some(x => x.fill > 0 && (x.at > t[0] || (x.close > t[0] - 60000 && x.close < Date.now()) || x.sold?.at > t[0]))) { s.balAt = t[0]; s.shAt = t[2] || 0; } }
  }
  const saveList = () => kv.put('kbooks', list);
  // one-off for kalshi-cloud.js load(): undoes the hour the early cushion's start was 2.5, a book moved to 2.5 then goes back to 2
  async function preZ20() { await load(); let n = 0; for (const b of list) if (b.cfg && b.cfg.mpPreZ === 2.5) { b.cfg.mpPreZ = 2; n++; } if (n) await saveList(); return n; }
  const saveRow = (b, x) => sql.exec('INSERT OR REPLACE INTO kb (bid, tk, at, j) VALUES (?, ?, ?, ?)', b.id, x.key || x.tk, x.at, JSON.stringify(x));
  // a sold trade set apart so the market can be bought again (addOf): kept under its own key, the market's key freed for the new one
  const setApart = (b, x) => { const Lb = L[b.id]; if (Lb.get(x.tk) === x) Lb.delete(x.tk); x.key = apartKey(x); Lb.set(x.key, x); saveRow(b, x); };
  const fail = (b, m) => { S[b.id].err = m; S[b.id].errAt = Date.now(); D.say(`BOOK ${b.name}: ${m}`); };
  const errOf = r => r?.j?.error?.message || r?.j?.message || r?.j?.error || r?.t || 'no answer';

  // signed request with the book's own locked key
  async function key(b) { if (K[b.id]) return K[b.id]; const box = await kv.get('kbk:' + b.id); if (!box) throw new Error('no key saved for this book'); const k = await open(box); K[b.id] = { id: k.id, ...(await importPem(k.pem)) }; return K[b.id]; }
  async function breq1(b, method, p, body) {
    const k = await key(b), s = S[b.id]; let last = null;
    for (let i = 0; i < D.HOSTS.length; i++) {
      const h = D.HOSTS[(s.host + i) % D.HOSTS.length], full = D.API + p, ts = String(Date.now());
      const sig = await crypto.subtle.sign(k.alg, k.k, enc.encode(ts + method + full.split('?')[0]));
      try {
        D.kSeen?.(b.name, method, p);   // MC 2026-12-20 the call log behind /api/klive?all=slow (kalshi-cloud.js kSeen)
        const r = await fetch(h + full, { method, headers: { accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}), 'KALSHI-ACCESS-KEY': k.id, 'KALSHI-ACCESS-TIMESTAMP': ts, 'KALSHI-ACCESS-SIGNATURE': B64(sig) }, body: body ? JSON.stringify(body) : undefined });
        const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { }
        if (r.status === 429) D.kTurned?.(b.name, method, p, t, D.kHd?.(r) || {});
        last = { ok: r.ok, status: r.status, j, t: t.slice(0, 300) };
        if (r.status === 404 && i < D.HOSTS.length - 1) continue;
        if (r.ok) s.host = (s.host + i) % D.HOSTS.length;
        return last;
      } catch (e) { last = { ok: false, status: 0, t: e.message }; }
    }
    return last;
  }
  async function breq(b, m, p, body) { for (let a = 0; a < 4; a++) { const r = await breq1(b, m, p, body); if (r?.status !== 429 || a === 3) return r; await new Promise(z => setTimeout(z, 700 * (a + 1))); } }

  // the 7 and 30 day sums of what the passed trades would have made, by rule (kalshi-cloud.js passHist), kept 2 minutes an account (10 until today's column was added)
  const phC = {}, passH = b => { if (!D.passHist || !D.resOf) return null; const now = Date.now(), k = phC[b.id]; if (!k || now - k.at > 120000) phC[b.id] = { at: now, v: D.passHist([...(L[b.id]?.values() || [])], b.size, D.resOf, D.volOf, now, cfgOf(b, D.mainCfg?.() || {})) }; return phC[b.id].v; };
  const today = b => { const d = D.etDay(Date.now()); return [...L[b.id].values()].filter(x => D.etDay(x.at) === d); };
  const realized = l => l.reduce((a, x) => a + (x.pnl ?? 0), 0);
  async function balance(b, force, quick) {
    const s = S[b.id]; if (Date.now() - s.balAt < (force ? 30000 : 60000)) return s.bal;
    // MC 2026-12-15 the wait before trade-check orders was this read. Timed on a 10:05 order: the tracker's own work done at 0.34 s,
    // Main's balance 16 s old (so not asked), the early read run 13 s before, and still the balances "in" at 4.57 s. A book whose
    // early read Kalshi turned away (429) was asked again at the check, turned away again, and breq waited 0.7, 1.4 and 2.1 s
    // between tries: 4.2 s with every order behind it. A book that was just turned away now answers with the balance it has for
    // the next 45 seconds and is not asked again in that time. Reading them early (1.3.234) could not help while this retried.
    if (s.bal != null && Date.now() - (s.slowAt || 0) < 45000) return s.bal;
    // MC 2026-11-15 Steven's second book showed "balance check failed: 0 Too many subrequests by single Worker invocation".
    // Cloudflare caps the outside calls one run may make (50 on the free plan), and the per-shard reads added today turned
    // every balance check into three calls, for the main account and for each book, every minute. The split is now read
    // again only when the total changed, when something set balAt to 0 (a fill, a settle, a transfer), or after 10 minutes;
    // otherwise the last split is kept. Running out of calls is also no longer shown as an error on the book: the last
    // figures stay and the next run reads again.
    const stale = !s.balAt, was = s.bal, keep = s.shard;
    // MC 2026-12-15 one ask, no waiting it out. A 5:35 PM ZEC order still went 4.6 s after the mark with the balances the last
    // thing in: a book's read was turned away (429) and breq sat 0.7, 1.4 and 2.1 s before asking again, and the 45 s rule above
    // only starts once that has run out. A balance is not worth seconds before an order, so a 429 here is kept as slowAt at once.
    // MC 2026-12-15 (1.3.244) only on the way to an order (quick). 1.3.243 made every balance read one-shot, and the payout reads
    // after a win fire for several books at once: one 429 each and the book sat on its pre-payout cash (Gamble City, The Chosen
    // One and Porsche Fund after the 8:00 PM NEAR win). Reads off the order path keep the retries.
    // MC 2026-12-20 Kalshi allows one balance read a second across every key on the account, so each read takes its turn in one
    // line shared with Main (kalshi-cloud.js balTurn). gate marks a read that was not sent because the slot was taken: no 45 s
    // hold and no note, the balance in hand is used. A real refusal is asked once more on its next turn (never before an order).
    const turn = D.balTurn || (async () => true), rq = async (bk, m, p) => { if (!(await turn(quick))) return { ok: false, status: 429, gate: 1 }; let x = await breq1(bk, m, p); if (x?.status === 429 && !quick && await turn(false)) x = await breq1(bk, m, p); return x; };
    const r = await rq(b, 'GET', '/portfolio/balance'); if (r?.status === 429 && !r.gate) s.slowAt = Date.now();
    if (r?.ok) { const j = r.j || {}; s.bal = j.balance_dollars != null ? +j.balance_dollars : j.balance != null ? j.balance / 100 : null; s.balAt = Date.now(); if (s.bal != null) s.seenAt = s.balAt; if (s.bal != null) { (s.hist = s.hist || []).push([s.balAt, s.bal]); if (s.hist.length > 14) s.hist.shift(); } s.keyOk = true; if (/^balance check failed/.test(s.err || '')) s.err = null; s.shard = {}; for (const x of j.balance_breakdown || []) s.shard[x.exchange_index] = +x.balance;
      // MC 2026-11-15 Kalshi leaves balance_breakdown out for a key locked to one subaccount, which is every book's key. With no
      // breakdown the book saw nothing on either shard, so it never moved money to the crypto shard and its orders had no cash
      // behind them. Each shard is now asked for by itself with exchange_index whenever the breakdown is missing or does not
      // add up to the book's own balance.
      const sum = Object.values(s.shard).reduce((a, v) => a + v, 0);
      if (s.bal != null && (!(j.balance_breakdown || []).length || Math.abs(sum - s.bal) > 0.01)) {
        if (!stale && was === s.bal && keep && Object.keys(keep).length && Date.now() - (s.shAt || 0) < 600000) s.shard = keep; else {
        const val = q => q?.ok ? (q.j?.balance_dollars != null ? +q.j.balance_dollars : q.j?.balance != null ? q.j.balance / 100 : null) : null;
        const a0 = await rq(b, 'GET', '/portfolio/balance?exchange_index=0'), ax = await rq(b, 'GET', `/portfolio/balance?exchange_index=${D.XI}`), v0 = val(a0), vx = val(ax);
        // MC 2026-12-20 a pool read that failed kept the old split and its old time, so for up to 10 minutes it was not asked again though the total had moved. shAt 0 asks again next time.
        if (v0 != null && vx != null) { s.shard = { 0: v0, [D.XI]: vx }; s.shAt = Date.now(); } else { if (keep && Object.keys(keep).length) s.shard = keep; s.shAt = 0; } } } }
    // MC 2026-11-15 Steven's book showed "balance check failed: 429 too many requests". Kalshi turning a read away for a moment
    // is not a fault with the book, so it is handled like running out of calls: last figures kept, tried again next minute.
    else if (r?.gate) { }
    else if (/subrequest/i.test(errOf(r) || '') || r?.status === 429) { s.slowAt = Date.now(); D.say(`BOOK ${b.name}: ${r?.status === 429 ? 'Kalshi asked to slow down' : 'out of calls this run'}, balance kept`); }
    else { s.keyOk = r?.status === 401 || r?.status === 403 ? false : s.keyOk; fail(b, `balance check failed: ${r?.status} ${errOf(r)}`); }
    if (r?.ok && s.bal != null && (b.lastBal !== s.bal || b.lastCx !== (s.shard[D.XI] ?? null))) { b.lastBal = s.bal; b.lastCx = s.shard[D.XI] ?? null; try { await saveList(); } catch { } }
    return s.bal;
  }
  // the crypto markets trade on shard XI; keep about 12 trades' worth there, moved inside the book's own subaccount
  const subXfer = (b, amount, from, to) => ({ source: 'event_contract', destination: 'event_contract', amount, source_exchange_shard: from, destination_exchange_shard: to, source_subaccount: b.sub, destination_subaccount: b.sub });
  // MC 2026-11-17 The Retirement Plan stopped with "could not move $500.86 to the crypto shard: 400 insufficient balance" right
  // after money was moved out of it. A move out first brings the whole crypto balance back to the main balance, so the next
  // top-up asked for everything there. Kalshi fills at tenths of a cent, so a balance carries a fraction of a cent, and the
  // figure it reports is rounded: $500.86 can be $500.856, and asking for the full $500.86 is refused. Until now a top-up
  // almost never took the whole balance, which is why this had not shown. The top-up now leaves 2 cents behind. If Kalshi
  // still says there is not enough, the balances are read fresh and it tries once more leaving $1, and the account only
  // shows an error when the crypto side cannot cover the next order.
  // MC 2026-11-22 Mitchell moved money between accounts and The Retirement Plan showed "Could not move $479.99 to the crypto
  // shard: 400 insufficient balance" in red until the next minute, when it went through. A move out takes several seconds (the
  // crypto balance comes back first, then the transfer), and the minute's top-up ran in the middle of it on balances that
  // were already on their way out. The top-up now stands back while a move is under way and for 15 seconds after, and a
  // refusal in the three minutes after a move is logged and tried again next minute, not shown as an error.
  async function fund(b, again) {
    const s = S[b.id]; if (!again && Date.now() - s.xferAt < 60000) return; if (Date.now() - (s.moveAt || 0) < 15000) return;
    const have = s.shard[D.XI] ?? 0, src = s.shard[0] ?? 0, want = Math.round(b.size * 12), low = b.size * 9;
    if (have >= low || src < 1) return; const amt = Math.floor(Math.min(src - (again ? 1 : 0.02), want - have) * 100) / 100; if (amt < 1) return;
    s.xferAt = Date.now();
    // MC 2026-11-15 the first book to go live showed ERROR with its $200 stuck off the crypto shard. For a numbered subaccount
    // Kalshi's docs say this call rejects client_transfer_id (primary accounts only) and that both subaccount fields must name the
    // key's own subaccount; the book was sending the main account's form of the request. subXfer builds the subaccount form.
    const res = await breq(b, 'POST', '/portfolio/intra_exchange_instance_transfer', subXfer(b, Math.round(amt * 100) * 100, 0, D.XI));
    if (!res?.ok) {
      if (!again && res?.status === 400 && /insufficient/i.test(errOf(res) || '')) { s.balAt = 0; s.shAt = 0; try { await balance(b, true); } catch { } return fund(b, true); }
      const m = `could not move $${amt.toFixed(2)} to the crypto shard: ${res?.status} ${errOf(res)}`; s.balAt = 0;
      if (have >= b.size + 1) D.say(`BOOK ${b.name}: ${m} (the crypto side still covers the next order)`); else if (Date.now() - (s.moveAt || 0) < 180000) D.say(`BOOK ${b.name}: ${m} (money was just moved, trying again next minute)`); else fail(b, m); return; }
    s.lastXfer = { at: Date.now(), amt: +amt.toFixed(2) }; s.balAt = 0; if (/crypto shard/.test(s.err || '')) s.err = null; D.say(`BOOK ${b.name} moved $${amt.toFixed(2)} to the crypto shard`);
  }

  // MC 2026-11-20 same as Main: the riding kind clears when its window closes
  // MC 2026-11-22 quiet: write the pass down without making it the book's "not trading" reason (a pause by hand, request 13)
  function skip(b, r, why, quiet = false) { if (L[b.id].has(r.ticker) && !ebPass(L[b.id].get(r.ticker))) return; const x = { tk: r.ticker, coin: D.coin(r.series), side: r.side, at: Date.now(), close: r.close, paperPx: r.avgN || r.ask, skipped: why, strat: D.stratAt(b.strat, Date.now()) }; L[b.id].set(r.ticker, x); saveRow(b, x); if (quiet) return; S[b.id].stopped = why; S[b.id].stoppedDay = /^(daily |give-back|bank drawdown|cash)/.test(why) || (/^(protecting|near the daily stop)/.test(why) && !/ riding /.test(why)); S[b.id].stoppedTo = S[b.id].stoppedDay ? null : r.close; }   // MC 2026-11-16 a one-window reason ends with its window, as on Main
  // the same checks and order as the main live book (kalshi-cloud.js onRule), with this book's size, loss cap and floor
  // MC 2026-11-14 like the main book: each book checks its orders one by one against its own limits (its own window cap, day,
  // loss cap, floor and fills), counting a planned order as if it filled, then sends them all at once. Books run side by side.
  const busy = x => x.fill > 0 || !!x.pend;
  // today's running result and its high, in the order the trades were made; and what is at stake on open trades (every one not
  // settled yet, in case the last window's result has not come in)
  const lockFromOf = b => b.lockFrom && D.etDay(b.lockFrom) === D.etDay(Date.now()) ? b.lockFrom : 0;
  const dayRun = (t, b) => dayRunOf(t, b ? lockFromOf(b) : 0);
  const ridingOf = Lb => [...Lb.values()].filter(x => busy(x) && !x.result && x.close > Date.now() - 3600000).reduce((a, x) => a + (x.cost || (x.pend ? x.size : 0) || 0), 0);
  async function buy(b, r, lab, cfgP, bench, later, missed) {
    const s = S[b.id], Lb = L[b.id]; if (Lb.has(r.ticker) && !ebPass(Lb.get(r.ticker))) return; s.resv = s.resv || 0;
    const cn = D.coin(r.series), t = today(b), why = (() => {
      { const g = D.newsWhy?.(r.close, cfgP); if (g) return g; }   // release blackout, every automatic buy (kalshi-cloud.js newsWhy)
      { const g = D.srcWhy?.(r.vol ? r : { vol: D.volOf?.(r.ticker) }, cfgP, cn); if (g) return g; }   // MC 2026-12-19 Only buy on Coinbase readings (kalshi-cloud.js srcWhy)
      if (bench.has(cn)) return `${cn} is benched (down over its last ${cfgP.coldDays} days)`;
      if (realized(t) <= -b.loss) return `daily loss cap hit (${realized(t).toFixed(2)})`;
      if (cfgP.dailyWinUsd > 0 && realized(t) >= cfgP.dailyWinUsd) return `daily profit target hit (+$${realized(t).toFixed(2)})`;
      { const g = D.allWhy?.(); if (g) return g; }   // one target for every account added up (kalshi-cloud.js allWhy)
      if (cfgP.giveBackPct > 0) { let run = 0, pk = 0; for (const x of t.filter(x => x.pnl != null).sort((a, z) => a.at - z.at)) { run += x.pnl; pk = Math.max(pk, run); } if (pk >= (cfgP.giveBackMin ?? 25) && run <= pk * cfgP.giveBackPct / 100) return `give-back stop: today peaked at +$${pk.toFixed(2)}`; }
      if (ordersOf(t, busy) >= LIMITS.maxPerDay) return 'daily order limit';
      { const cap = Math.min(LIMITS.maxPerWindow, cfgP.winCap ?? 9); if ([...Lb.values()].filter(x => x.close === r.close && busy(x)).length >= cap) return cap < LIMITS.maxPerWindow ? `window is full (${cap} a window, clearest first)` : 'window limit'; }
      return null; })();
    if (why) return skip(b, r, why);
    const bal = await balance(b, true, true); if (bal == null) { fail(b, `no order for ${r.ticker}: could not read the balance`); return; }
    if (bal - s.resv < b.floor) return skip(b, r, `cash $${bal.toFixed(2)} is under the $${b.floor} floor`);
    s.stopped = null;
    let rS = null; if (lab?.size) { let run = 0, pk = 0; for (const x of [...Lb.values()].filter(x => x.pnl != null).sort((a, z) => a.at - z.at)) { run += x.pnl; pk = Math.max(pk, run); } rS = { peak: bal + (pk - run), start: bal - run }; }
    let size = lab?.size ? Math.min(b.size, BOOK_MAX, Math.max(BOOK_MIN, lab.size(bal, { kf: r.kf, win: r.win }, rS))) : b.size;
    if (lab?.id === 'ms' && Number(cfgP?.msUsd) > 0) size = Math.min(size, Math.max(BOOK_MIN, Number(cfgP.msUsd)));   // MC 2026-12-18 Market sweep's own most per account (kalshi-cloud.js msUsd)
    // MC 2026-12-21 a strong pick at the trade check is bought bigger by this account's strongUp percent (note at strongUp above)
    { const rv = r.vol ? r : { ask: r.ask, vol: D.volOf?.(r.ticker) }, up = strongUp(cfgP, rv, lab?.id === 'cpl' && !r.late && !r.hand) || strongLate(cfgP, rv, !r.hand && (lab?.id === 'mp' || lab?.id === 'sc' || (lab?.id === 'cpl' && !!r.late))) || ebUp(cfgP, lab?.id === 'eb'); if (up) size = Math.min(BOOK_MAX, +(size * (1 + up / 100)).toFixed(2)); }   // MC 2026-12-23 or a strong later buy by strongLate
    // MC 2026-11-21 protect profit in tiers and the progressive stop, the same sums as the main account (buyRoom above)
    { const { run, pk } = dayRun(t, b), riding = ridingOf(Lb), g = buyRoom(cfgP, b.loss, run, pk, riding);
      if (g.room < BOOK_MIN) return skip(b, r, roomWhy(g, b.loss, riding)); if (isFinite(g.room)) size = Math.min(size, g.room); }
    if ((s.shard[D.XI] ?? 0) - s.resv < size + 1) { s.xferAt = 0; await fund(b); }
    // MC 2026-11-14 same top price as the main book: live's room, never past the maximum price or the playbook's limit
    const lim = D.orderLimit(r, lab?.id || 'rule', cfgP), maxPx = lim.top; if (maxPx < r.ask - 1e-9) return skip(b, r, `the ${(r.ask * 100).toFixed(1)}c ask is over the limit (${lim.why})`);
    if ((cfgP.dropC ?? 2) > 0 && D.askNow) { const g = D.dropWhy(cfgP, r.ask, await D.askNow(r.ticker, r.side)); if (g) return skip(b, r, g); }   // the price fell since the read (kalshi-cloud.js dropWhy)
    const n = Math.floor(size / maxPx); if (n < 1) return;
    // MC 2026-11-15 a book with $144 took two $50 trades in a window and would have sent a third with $44 left, which Kalshi
    // refuses and the row then shows as an error. The order is passed here instead when the book's cash, less what its other
    // orders this moment have set aside, does not cover the whole trade and its fee. A smaller order with what is left was the
    // other choice; Mitchell picked the plain skip.
    { const need = n * maxPx + D.fee(maxPx, n), free = (s.bal ?? bal) - s.resv; if (free < need - 0.005) return skip(b, r, `cash $${Math.max(0, free).toFixed(2)} does not cover a $${size.toFixed(0)} trade`); }
    const grid = p => (p < 0.1 || p >= 0.9) ? 0.001 : 0.01, down = p => +(Math.floor(p / grid(p) + 1e-9) * grid(p)).toFixed(4), up = p => +(Math.ceil(p / grid(p) - 1e-9) * grid(p)).toFixed(4);
    const cid = `cr${b.sub}-${r.ticker}${r.cidx || ''}`, body = r.side === 'yes'
      ? { ticker: r.ticker, side: 'bid', count: String(n), price: down(maxPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', client_order_id: cid }
      : { ticker: r.ticker, side: 'ask', count: String(n), price: up(1 - maxPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', client_order_id: cid };
    const row = { tk: r.ticker, coin: cn, side: r.side, at: Date.now(), close: r.close, paperPx: r.avgN || r.ask, ask: r.ask, read: r.at, want: n, limit: maxPx, limWhy: lim.why, size, fill: 0, strat: lab?.id || 'rule', pend: 1 };
    Lb.set(r.ticker, row); saveRow(b, row); s.resv += size;
    const send = async () => {
      const t0 = Date.now(); row.sent = t0 - (r.at || t0);
      let res; try { res = await breq(b, 'POST', '/portfolio/events/orders', body); } finally { delete row.pend; s.resv = Math.max(0, s.resv - size); }
      row.rtt = Date.now() - t0;
      if (isDup(res)) { const o = await adoptOrder(p => breq(b, 'GET', p), r.ticker, cid, r.side).catch(() => null); if (o) { res = { ok: true, j: { order: o } }; row.adopted = 1; D.say(`BOOK ${b.name} ${r.ticker}: Kalshi already had this order (409), took its fill from the order list`); } }
      if (!res?.ok) { row.err = `${res?.status} ${errOf(res)}`.slice(0, 200); saveRow(b, row); fail(b, `order ${r.ticker} refused: ${row.err}`); return; }
      const j = res.j?.order || res.j || {}, fill = +(j.fill_count ?? 0), avgYes = j.average_fill_price != null ? +j.average_fill_price : null, avgFee = j.average_fee_paid != null ? +j.average_fee_paid : 0;
      Object.assign(row, { id: j.order_id || null, fill, avgYes, px: avgYes == null ? null : +(r.side === 'yes' ? avgYes : 1 - avgYes).toFixed(4), fees: +(fill * avgFee).toFixed(4) });
      row.cost = row.px == null ? null : +(fill * row.px + row.fees).toFixed(2); saveRow(b, row);
      D.say(`BOOK ${b.name} ${r.ticker} ${r.side.toUpperCase()} ${fill}/${n} filled${row.px != null ? ` at ${(row.px * 100).toFixed(1)}c` : ''} (sent ${row.sent}ms after the price was read)`);
      if (row.cost) { if (s.bal != null) s.bal = +(s.bal - row.cost).toFixed(2); if (s.shard[D.XI] != null) s.shard[D.XI] = +(s.shard[D.XI] - row.cost).toFixed(2); }
      // MC 2026-11-17 the second try for a missed fill, as on Main (see missCheck): same top price, the contracts still wanted
      if (fill < n && missed) missed.push({ row, save: () => saveRow(b, row), retry: !!cfgP.retryFill, floor: Math.max(cfgP.minAsk ?? 0.9, r.ask - 0.01), again: async k => {
        const res2 = await breq(b, 'POST', '/portfolio/events/orders', { ...body, count: String(Math.floor(row.want - row.fill + 1e-9)), client_order_id: `${cid}-r${k}` });
        if (!res2?.ok) { D.say(`BOOK ${b.name} ${r.ticker} second try refused: ${res2?.status} ${errOf(res2)}`.slice(0, 200)); return 0; }
        const got = D.fillMerge(row, r.side, res2.j?.order || res2.j || {}); saveRow(b, row);
        if (got.cost) { if (s.bal != null) s.bal = +(s.bal - got.cost).toFixed(2); if (s.shard[D.XI] != null) s.shard[D.XI] = +(s.shard[D.XI] - got.cost).toFixed(2); }
        return got.fill; } });
    };
    if (later) later.push(send); else await send();
  }
  async function sellAll(b) {
    for (const x of [...L[b.id].values()].filter(x => x.fill > 0 && !x.result && !x.sold && x.close > Date.now())) {
      const body = x.side === 'yes'
        ? { ticker: x.tk, side: 'ask', count: String(x.fill), price: '0.0010', time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: `crs${b.sub}-${x.tk}-${Date.now()}` }
        : { ticker: x.tk, side: 'bid', count: String(x.fill), price: '0.9990', time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: `crs${b.sub}-${x.tk}-${Date.now()}` };
      const res = await breq(b, 'POST', '/portfolio/events/orders', body);
      if (!res?.ok) { fail(b, `sell ${x.tk} refused: ${res?.status} ${errOf(res)}`); continue; }
      const j = res.j?.order || res.j || {}, f = +(j.fill_count ?? 0), avg = j.average_fill_price != null ? +j.average_fill_price : null, fe = j.average_fee_paid != null ? +j.average_fee_paid * f : 0;
      if (f > 0 && avg != null) { const px = +(x.side === 'yes' ? avg : 1 - avg).toFixed(4); x.sold = { at: Date.now(), fill: f, px }; x.pnl = +(f * px - fe - (x.cost ?? 0) * f / x.fill).toFixed(2); x.result = 'sold'; saveRow(b, x); D.say(`BOOK ${b.name} sold ${x.tk}`); }
    }
    S[b.id].balAt = 0;
  }

  // ---------- hooks from the engine ----------
  // gate(sid, r) -> { ok, why, lab } is the engine's own playbook check, the one the main live book uses
  // MC 2026-11-15 asked for: the cash out rule and the rest of Live settings per subaccount. A book followed the main account's
  // live rules for everything but playbook, size, loss cap and floor. A book may now hold its own copy (b.cfg, the same keys as
  // the main account's live rules); without one it follows Main as before. own(b) hands back that book's trades to consider,
  // playbook check and benched coins worked out from its own rules, so its price band, coins, off hours, stops and window cap
  // are its own.
  // MC 2026-11-21 a book's own copy saved before the protect steps, the progressive stop and the half-hour schedule existed has
  // none of them: they stay off for it (its own hours still count) rather than following Main's, until saved for that book
  const cfgOf = (b, main) => b.cfg ? { ...main, ...OWN_NEW, ...b.cfg } : main;
  // MC 2026-11-22 request 13: a book paused by hand (pauseTo, set from the accounts panel; -1 is until resumed) is on but places
  // no automatic buys: the trade check, later buys and Full Signal picks pass it over, while hand buys and sells, the cash out rule
  // and settlement go on. live(b) is "on and not paused"; the pause lifts itself when its time passes.
  const paused = b => D.pauseOn(+b.pauseTo || 0), live = b => b.on && !paused(b), pausedWhy = b => `${b.name} is paused by hand ${D.pauseText(+b.pauseTo)}`;
  async function onMark(hits0, now, gate0, cfg0, bench0, missed = null, own = null) {
    await load(); if (!hits0.length && !own) return;
    await Promise.all(list.filter(b => b.on).map(async b => {
      const sid = D.stratAt(b.strat, now), sends = [], o = b.cfg && own ? own(cfgOf(b, cfg0)) : null, hits = o ? o.hits : hits0, gate = o ? o.gate : gate0, cfgP = o ? o.cfg : cfg0, bench = o ? o.bench : bench0;
      const sl = slotOf(now, D.etHour), offNow = offAt(cfgP, now, D.etHour);
      if (paused(b)) { for (const r of hits) skip(b, r, pausedWhy(b), true); return; }   // written down like Main's pause, so Trades says why
      try {
        for (const r of hits) {
          if (offNow && !offPass(cfgP, r, now, D.etHour)) { skip(b, r, offWhy(cfgP, r, now, D.etHour)); continue; }
          const g = gate(sid, r); if (!g.ok) { skip(b, r, g.why); continue; }
          try { await buy(b, r, g.lab, cfgP, bench, sends, missed); } catch (e) { fail(b, 'order error: ' + e.message); }
        }
        await Promise.all(sends.map(f => f().catch(e => fail(b, 'order error: ' + e.message))));
      } finally { S[b.id].resv = 0; }
    }));
  }
  // MC 2026-11-18 a later-watched buy (kalshi-cloud.js lateLive) for the books. Only a book that is on, runs Claude's pick, later
  // watched, and has "Buy later-watched coins" on in the rules it follows (its own, or Main's). ok(cfg) is that setting plus the
  // price band, coins and off hours, read with the book's rules. The order goes through buy(), so the book's own size, loss cap,
  // floor, window cap and order limit hold. A market the book only has a skip note for can be bought; one where an order was
  // already sent is left alone.
  // a book that runs later watched with the setting on and has no order in this market yet (kalshi-cloud.js lateWants)
  const lateOpen = (tk, now, cfg0, pb = 'cpl') => (list || []).some(b => { if (!live(b) || D.stratAt(b.strat, now) !== pb || cfgOf(b, cfg0).lateBuy !== 1) return false; const p = L[b.id]?.get(tk); return !p || !!p.skipped; });
  // MC 2026-11-22 the Full Signal pick buy (kalshi-cloud.js mpLive) uses onLate with pb '*': any playbook, the book only has to have
  // the setting on in the rules it follows. mpAny: is it on for any live book; mpOpen: a book that wants this market and has no order in it.
  const mpAny = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).mpBuy === 1);
  // MC 2026-11-23 Mitchell: Main's Full Signal pick order found nothing for sale (his own accounts all send in the same second and
  // the top of the book only covered one of them), and that was the end of that market for Main while the price sat 1.5c
  // lower for minutes. An order that Kalshi answered with nothing filled no longer closes the market for that account: the
  // next 10-second look runs the whole rule again on a fresh reading and, if it still passes, sends again. Two more orders a
  // market at most (mpTry), each with its own order id (Kalshi refuses a repeated one). "Try again for a missed fill" was
  // not enough here: it gives up when the offer has dropped more than 1c, which is what happened. mpMiss is that test, used
  // by the main account too (kalshi-cloud.js mpLive1); avgYes is only on a row once Kalshi has answered the order.
  const mpMiss = p => !!p && p.strat === 'mp' && !p.skipped && !p.pend && !p.err && p.fill === 0 && p.avgYes !== undefined && (p.mpTry || 0) < 2 && !p.result;
  // MC 2026-11-23 Mitchell, after one window took four Full Signal picks in each of three accounts and lost all twelve (ETH, SOL, BNB
  // and ZEC all leaning NO, the market bounced): a cap on Full Signal picks a window, each account its own (mpCap, 2 unless changed,
  // 9 is no cap). A Full Signal pick needs 7 of 9 coins leaning one way, so several in one window are close to one bet. On 90 days
  // at $50 a buy: no cap $43 a day with a worst window of -$295, cap 4 $44 and -$200, cap 3 $39 and -$150, cap 2 $33 and
  // -$101; the fifth buy on loses money on average. Taken in the order they pass, as live does. mpCount is the Full Signal picks an
  // account holds or has an order out for in the window, leaving out this market (so a no-fill can still be tried again).
  // "Most trades a window" (winCap) still counts everything; this one counts Full Signal picks only.
  const mpCount = (Lb, close, tk) => { let n = 0; if (Lb) for (const x of Lb.values()) if (x.close === close && x.tk !== tk && x.strat === 'mp' && !x.skipped && !x.err && (x.fill > 0 || x.pend)) n++; return n; };
  const mpFull = (Lb, cfg, close, tk) => { const cap = cfg.mpCap ?? 2; return cap < 9 && close != null && mpCount(Lb, close, tk) >= cap; };
  const mpOpen = (tk, cn, now, cfg0, ok, close = null) => (list || []).some(b => { const cf = cfgOf(b, cfg0); if (!live(b) || !ok(cf, cn, now) || mpFull(L[b.id], cf, close, tk)) return false; const p = L[b.id]?.get(tk); return !p || !!p.skipped || mpMiss(p); });
  // MC 2026-12-16 Strong cushion later buys (kalshi-cloud.js SC): scAny, on for any live book; scOpen, a book that wants this
  // market and holds nothing in it. Sent through onLate with pb '+': every live book whose own switch is on, with none of the
  // Full Signal cap or its third try.
  const scAny = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).scBuy === 1);
  const msAny = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).msBuy === 1);   // MC 2026-12-18 Market sweep live buys, same path
  const lagZTop = (on, cfg0) => (list || []).reduce((m, b) => { if (!b.on) return m; const c = cfgOf(b, cfg0); return on(c) ? Math.max(m, Number(c.lagZ) || 0) : m; }, 0);   // MC 2026-12-28 the highest lag cushion bar any account has on
  const hlNearAny = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).hlBuy === 1 && Number(cfgOf(b, cfg0).hlNear) > 0);   // MC 2026-12-27 note at hNear in kalshi-cloud.js
  const hlZ2Any = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).hlBuy === 1 && Number(cfgOf(b, cfg0).hlZ2) > 0);
  const llAny = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).llBuy === 1);   // MC 2026-12-27 Late lock live buys, same path
  const hlAny = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).hlBuy === 1);   // MC 2026-12-27 Price held live buys, same path
  const ebAny = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).ebBuy === 1);   // MC 2026-12-26 Early pick live buys, same path
  // an early pick is tried before the trade check. A pass it wrote must not keep the check from the market (kalshi-cloud.js ebPass)
  const ebPass = x => !!(x && x.skipped && x.eb);
  const bcAny = cfg0 => (list || []).some(b => live(b) && cfgOf(b, cfg0).bcBuy === 1);   // MC 2026-12-17 BTC catch-up live buys, same path (scOpen takes the rule's ok)
  const scOpen = (tk, cn, now, cfg0, ok) => (list || []).some(b => { const cf = cfgOf(b, cfg0); if (!live(b) || !ok(cf, cn, now)) return false; const p = L[b.id]?.get(tk); return !p || !!p.skipped; });
  const mpMissAny = tk => (list || []).some(b => live(b) && mpMiss(L[b.id]?.get(tk)));
  async function onLate(r, now, lab, cfg0, ok, benchOf, missed = null, pb = 'cpl') {
    await load();
    await Promise.all(list.filter(b => live(b) && (pb === '*' || pb === '+' || (D.stratAt(b.strat, now) === pb && D.stratAt(b.strat, r.close - 600000) === pb))).map(async b => {
      const cfgP = cfgOf(b, cfg0), Lb = L[b.id], sends = []; if (!ok(cfgP)) return;
      if (pb === '*' && mpFull(Lb, cfgP, r.close, r.ticker)) { skip(b, r, `Full Signal pick cap: ${cfgP.mpCap ?? 2} a window already taken`, true); return; }
      const prev = Lb.get(r.ticker), re = pb === '*' && mpMiss(prev); if (prev && !prev.skipped && !re) return; if (prev) Lb.delete(r.ticker);
      try { await buy(b, re ? { ...r, cidx: '-m' + ((prev.mpTry || 0) + 1) } : r, lab, cfgP, benchOf(cfgP), sends, missed);
        const x = Lb.get(r.ticker); if (!x) { if (prev) Lb.set(r.ticker, prev); } else { x.late = 1; if (lab?.id === 'eb') x.eb = 1; if (re) x.mpTry = (prev.mpTry || 0) + 1; if (prev?.skipped && !x.skipped) x.was = prev.skipped; saveRow(b, x); }
        await Promise.all(sends.map(f => f().catch(e => fail(b, 'order error: ' + e.message))));
      } catch (e) { fail(b, 'order error: ' + e.message); } finally { S[b.id].resv = 0; }
    }));
  }
  // read every live book's balance ahead of the orders (called while the coins are being scanned)
  // MC 2026-12-15 seq: one book after another, a sixth of a second apart, for the read 12 seconds before a trade check. All of
  // them at once (with Main's and each one's two shard reads) is the burst Kalshi turns away.
  async function warm(seq, until) { await load(); if (!seq) { await Promise.all(list.filter(b => b.on).map(b => balance(b, true, true).catch(() => { }))); return; }
    for (const b of list.filter(b => b.on)) { if (until && Date.now() > until) break; try { await balance(b, true); } catch { } await new Promise(z => setTimeout(z, 160)); } }   // until: stop asking near the trade check (MC 2026-12-15)
  // MC 2026-11-14 live cash out at minute 10, each book on its own key, same terms as the main book (kalshi-cloud.js cashLive)
  // MC 2026-11-15 want(cfg) is the cash out rule read with the book's own settings (or Main's when it follows Main)
  const anyCfg = (f, main) => (list || []).some(b => b.on && f(cfgOf(b, main)));   // MC 2026-12-23 does any account switched on have this setting on (kalshi-cloud.js lagCheck)
  async function cashOut(r, best, want = null, main = null, room = 0.03, why = 'trend') {   // MC 2026-12-21 room: how far under the best bid the sale may fill (kalshi-cloud.js EXIT_MID passes 1c)
    await load(); let miss = 0;   // MC 2026-12-28 returns how many accounts asked and sold nothing; room may be a function of the account's settings (lagCheck)
    for (const b of list) { if (!b.on) continue; if (want && !want(cfgOf(b, main))) continue; const x = L[b.id]?.get(r.ticker); if (!x || !(x.fill > 0) || x.result || x.sold || x.close <= Date.now()) continue;
      const minPx = Math.max(0.01, best - (typeof room === 'function' ? room(cfgOf(b, main)) : room)), grid = p => (p < 0.1 || p >= 0.9) ? 0.001 : 0.01, up = p => +(Math.ceil(p / grid(p) - 1e-9) * grid(p)).toFixed(4), down = p => +(Math.floor(p / grid(p) + 1e-9) * grid(p)).toFixed(4);
      const cid = `crx${b.sub}-${Date.now() % 1000000}-${x.tk}`.slice(0, 60);   // MC 2026-12-28 was the same id every time, so a second try was refused as a duplicate
      const body = x.side === 'yes'
        ? { ticker: x.tk, side: 'ask', count: String(x.fill), price: up(minPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: cid }
        : { ticker: x.tk, side: 'bid', count: String(x.fill), price: down(1 - minPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: cid };
      const res = await breq(b, 'POST', '/portfolio/events/orders', body);
      if (!res?.ok) { fail(b, `cash out ${x.tk} refused: ${res?.status} ${errOf(res)}`); miss++; continue; }
      const j = res.j?.order || res.j || {}, f = +(j.fill_count ?? 0), avg = j.average_fill_price != null ? +j.average_fill_price : null, fe = j.average_fee_paid != null ? +j.average_fee_paid * f : 0;
      if (!(f > 0) || avg == null) { miss++; continue; }
      const px = +(x.side === 'yes' ? avg : 1 - avg).toFixed(4); x.sold = { at: Date.now(), fill: f, px, fee: +fe.toFixed(4), cash: 1, why };
      if (f >= x.fill) { x.pnl = +(f * px - fe - (x.cost ?? 0)).toFixed(2); x.result = 'sold'; }
      saveRow(b, x); S[b.id].balAt = 0; D.say(`BOOK ${b.name} cashed out ${x.tk}: ${f}/${x.fill}`); }
    return miss;
  }
  // MC 2026-11-15 Mitchell bought XRP by hand and only the main account got it. Hand buys and sells can now name the books to
  // include. A hand buy skips the playbook (it is a hand buy) but keeps the book's own limits: one position a market, the daily
  // loss cap, the cash floor, and enough cash for the whole trade. Same ceiling price as the main order, the book's own size.
  // MC 2026-11-21 a book that holds the market on this side can add to it up to its size (addOf); one that sold it can buy again
  const handWhy = (b, tk, side) => { const ad = addOf(L[b.id]?.get(tk), side, b.size), t = today(b), s = S[b.id], need = ad?.add ? ad.room : b.size;
    return !b.on ? 'not trading' : ad?.why ? (ad.why === 'it holds the other side' ? 'holds the other side' : ad.why === 'it has settled' ? 'already settled' : 'a buy is still going through') : ad?.add && ad.room < BOOK_MIN ? 'already holds it at full size'
      : realized(t) <= -b.loss ? 'daily loss cap hit' : ordersOf(t, busy) >= LIMITS.maxPerDay ? 'daily order limit' : s.bal != null && s.bal < Math.max(b.floor, 1) ? 'under its cash floor' : s.bal != null && s.bal < need ? `cash $${s.bal.toFixed(2)} does not cover $${need}` : null; };
  // MC 2026-11-20 room above the protected level for a hand buy, with the same sums as buy()'s protect check: today's run and
  // high, the share of the high kept, and what is already riding on that window. null when the account has no protection set.
  // MC 2026-11-21 with the tiers and the progressive stop (handRoom above); riding counts every open trade, as buy() does
  const lockRoom = (b, cfg0) => { const c = cfgOf(b, cfg0 || {}), { run, pk } = dayRun(today(b), b); return handRoom(c, b.loss, run, pk, ridingOf(L[b.id]), BOOK_MIN); };
  const handList = (tk, cfg0, close, side) => (list || []).filter(b => b.on).map(b => { const why = handWhy(b, tk, side), ad = why ? null : addOf(L[b.id]?.get(tk), side, b.size);
    return { id: b.id, name: b.name, sub: b.sub, size: ad?.add ? Math.min(b.size, ad.room) : b.size, cash: S[b.id].bal, ok: !why, why, prot: lockRoom(b, cfg0), ...(ad?.add ? { add: ad.held } : ad?.sold ? { again: 1 } : {}) }; });
  const heldList = tk => (list || []).map(b => { const x = L[b.id]?.get(tk); return x && x.fill > 0 && !x.result && x.close > Date.now() && x.fill - (x.sold?.fill || 0) > 0 ? { id: b.id, name: b.name, sub: b.sub, left: x.fill - (x.sold?.fill || 0), px: x.px } : null; }).filter(Boolean);
  async function handBuy(ids, o) {
    await load();
    return Promise.all(list.filter(b => ids.includes(b.id)).map(async b => { const s = S[b.id], Lb = L[b.id], nm = b.name;
      try {
        const w0 = handWhy(b, o.tk, o.side); if (w0) return { name: nm, ok: false, msg: w0 };
        const ad = addOf(Lb.get(o.tk), o.side, b.size), add = ad?.add || null;
        const bal = await balance(b, true); if (bal == null) return { name: nm, ok: false, msg: 'could not read its balance' };
        let size = add ? Math.min(b.size, ad.room) : b.size;
        // MC 2026-11-20 "Hold to buy protected": the buy is cut to the room above the level this account keeps today, or not sent
        if (o.prot) { const lr = lockRoom(b, o.cfg); if (lr?.active) { if (lr.room < BOOK_MIN) return { name: nm, ok: false, msg: lr.by === 'stop' ? `not bought, protected: only $${lr.room.toFixed(2)} of room left before its -$${lr.stop} daily stop` : `not bought, protected: only $${lr.room.toFixed(2)} of room left above the $${lr.floor.toFixed(2)} it keeps today` }; size = Math.min(size, lr.room); } }
        const n = Math.floor(size / o.maxPx); if (n < 1) return { name: nm, ok: false, msg: o.prot ? 'not bought, protected: its room left is under one contract' : 'its size is too small for one contract' };
        if (bal < b.floor) return { name: nm, ok: false, msg: `cash $${bal.toFixed(2)} is under its $${b.floor} floor` };
        if (bal < n * o.maxPx + D.fee(o.maxPx, n) - 0.005) return { name: nm, ok: false, msg: `cash $${bal.toFixed(2)} does not cover a $${size} trade` };
        if ((s.shard[D.XI] ?? 0) < size + 1) { s.xferAt = 0; await fund(b); }
        const grid = p => (p < 0.1 || p >= 0.9) ? 0.001 : 0.01, down = p => +(Math.floor(p / grid(p) + 1e-9) * grid(p)).toFixed(4), up = p => +(Math.ceil(p / grid(p) - 1e-9) * grid(p)).toFixed(4), cid = `crh${b.sub}-${Date.now() % 100000}-${o.tk}`.slice(0, 60);
        const body = o.side === 'yes'
          ? { ticker: o.tk, side: 'bid', count: String(n), price: down(o.maxPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', client_order_id: cid }
          : { ticker: o.tk, side: 'ask', count: String(n), price: up(1 - o.maxPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', client_order_id: cid };
        const spend = d => { if (!d) return; if (s.bal != null) s.bal = +(s.bal - d).toFixed(2); if (s.shard[D.XI] != null) s.shard[D.XI] = +(s.shard[D.XI] - d).toFixed(2); };
        const retry = !!cfgOf(b, o.cfg || {}).retryFill && typeof o.retry === 'function';
        if (ad?.sold) setApart(b, ad.sold);
        // MC 2026-11-21 adding to a position it holds: the fills go into the same trade (contracts, average price, fees, cost)
        if (add) { const f0 = add.fill, c0 = add.cost || 0, a0 = add.again || 0, held0 = ad.held; add.adding = 1; let res;
          try { res = await breq(b, 'POST', '/portfolio/events/orders', body); } finally { delete add.adding; }
          if (!res?.ok) { const e = `${res?.status} ${errOf(res)}`.slice(0, 160); D.say(`BOOK ${nm} hand add ${o.tk} refused: ${e}`); return { name: nm, ok: false, msg: `Kalshi refused it: ${e}` }; }
          const j = res.j?.order || res.j || {}, g1 = D.fillMerge(add, o.side, j); add.again = a0; let topped = g1.fill > 0; if (topped) { add.tops = (add.tops || 0) + 1; add.id = add.id || j.order_id || null; saveRow(b, add); spend(g1.cost); }
          let tried = 0; const more = () => Math.floor(n - (add.fill - f0) + 1e-9);
          if (retry && more() >= 1) tried = await o.retry(o.tk, o.side, o.maxPx, o.ask || 0, o.close, more, async k => {
            const r2 = await breq(b, 'POST', '/portfolio/events/orders', { ...body, count: String(more()), client_order_id: `crh${b.sub}a${k}-${Date.now() % 100000}-${o.tk}`.slice(0, 60) });
            if (!r2?.ok) { D.say(`BOOK ${nm} hand add ${o.tk} second try refused: ${r2?.status} ${errOf(r2)}`.slice(0, 200)); return; }
            const j2 = r2.j?.order || r2.j || {}, g2 = D.fillMerge(add, o.side, j2); if (g2.fill > 0) { if (!topped) { add.tops = (add.tops || 0) + 1; topped = true; } saveRow(b, add); spend(g2.cost); } });
          s.balAt = 0; const got = +(add.fill - f0).toFixed(2), paid = +((add.cost || 0) - c0).toFixed(2);
          if (!(got > 0)) return { name: nm, ok: false, msg: `nothing more filled, the price moved${retry ? (tried ? `, and ${tried} more tr${tried === 1 ? 'y' : 'ies'} found nothing at your price` : '') : ''}; it still holds ${held0}` };
          D.say(`BOOK ${nm} added ${got}/${n} ${o.tk} ${o.side.toUpperCase()} by hand, now ${add.fill - (add.sold?.fill || 0)} held`);
          return { name: nm, ok: true, msg: `added ${got}${got < n ? ` of ${n}` : ''} for $${paid.toFixed(2)}, now holds ${+(add.fill - (add.sold?.fill || 0)).toFixed(2)}` }; }
        const res = await breq(b, 'POST', '/portfolio/events/orders', body);
        if (!res?.ok) { const e = `${res?.status} ${errOf(res)}`.slice(0, 160); D.say(`BOOK ${nm} hand buy ${o.tk} refused: ${e}`); return { name: nm, ok: false, msg: `Kalshi refused it: ${e}` }; }
        const j = res.j?.order || res.j || {}, fill = +(j.fill_count ?? 0), avgYes = j.average_fill_price != null ? +j.average_fill_price : null, avgFee = j.average_fee_paid != null ? +j.average_fee_paid : 0;
        // MC 2026-11-18 with "Try again for a missed fill" on for this account, a short hand buy is sent for again (see handRetry
        // in kalshi-cloud.js). The row is only kept once something has filled.
        const prev = Lb.get(o.tk), got1 = fill > 0 && avgYes != null, px1 = got1 ? +(o.side === 'yes' ? avgYes : 1 - avgYes).toFixed(4) : null, fees1 = got1 ? +(fill * avgFee).toFixed(4) : 0;
        const row = { tk: o.tk, coin: o.coin, side: o.side, at: Date.now(), close: o.close, strike: o.strike ?? null, title: o.title || null, ask: o.ask ?? null, want: n, limit: o.maxPx, limWhy: 'the price you confirmed', size, fill: got1 ? fill : 0, ...(got1 ? { avgYes, px: px1, fees: fees1, cost: +(fill * px1 + fees1).toFixed(2) } : {}), id: j.order_id || null, strat: 'hand', hand: 1, ...(prev?.skipped ? { was: prev.skipped } : {}) };
        if (got1) { Lb.set(o.tk, row); saveRow(b, row); spend(row.cost); }
        let tried = 0;
        if (retry && row.fill < n) tried = await o.retry(o.tk, o.side, o.maxPx, o.ask || 0, o.close, () => Math.floor(n - row.fill + 1e-9), async k => {
          const r2 = await breq(b, 'POST', '/portfolio/events/orders', { ...body, count: String(Math.floor(n - row.fill + 1e-9)), client_order_id: `crh${b.sub}r${k}-${Date.now() % 100000}-${o.tk}`.slice(0, 60) });
          if (!r2?.ok) { D.say(`BOOK ${nm} hand buy ${o.tk} second try refused: ${r2?.status} ${errOf(r2)}`.slice(0, 200)); return; }
          const j2 = r2.j?.order || r2.j || {}, got = D.fillMerge(row, o.side, j2); if (got.fill > 0) { row.id = row.id || j2.order_id || null; row.tries = k; Lb.set(o.tk, row); saveRow(b, row); spend(got.cost); } });
        s.balAt = 0;
        if (!(row.fill > 0) || row.px == null) return { name: nm, ok: false, msg: 'nothing filled, the price moved' + (retry ? (tried ? `, and ${tried} more tr${tried === 1 ? 'y' : 'ies'} found nothing at your price` : ', and nothing was on offer at your price when it looked again') : '') };
        if (o.rd) o.rd.then(x => { if (x && !row.fl) { row.vol = x.vol; row.fl = x.fl; saveRow(b, row); D.touch?.(); } }).catch(() => { });   // MC 2026-12-19 the readings at the buy (kalshi-cloud.js reads them once for every book)
        D.say(`BOOK ${nm} bought ${o.tk} ${o.side.toUpperCase()} by hand: ${row.fill}/${n} at ${(row.px * 100).toFixed(1)}c${row.again ? ` (${row.again} second tr${row.again === 1 ? 'y' : 'ies'} filled)` : ''}`);
        return { name: nm, ok: true, msg: `bought ${row.fill}${row.fill < n ? ` of ${n}` : ''} at ${(row.px * 100).toFixed(1)}¢ for $${row.cost.toFixed(2)}${row.again ? ' (with a second try)' : ''}` };
      } catch (e) { return { name: nm, ok: false, msg: e.message }; } }));
  }
  async function handSell(ids, tk, minPx) {
    await load();
    return Promise.all(list.filter(b => ids.includes(b.id)).map(async b => { const x = L[b.id]?.get(tk), nm = b.name;
      try {
        if (!x || !(x.fill > 0) || x.result || x.close <= Date.now()) return { name: nm, ok: false, msg: 'no open position' };
        const left = x.fill - (x.sold?.fill || 0); if (left <= 0) return { name: nm, ok: false, msg: 'nothing left to sell' };
        const grid = p => (p < 0.1 || p >= 0.9) ? 0.001 : 0.01, up = p => +(Math.ceil(p / grid(p) - 1e-9) * grid(p)).toFixed(4), down = p => +(Math.floor(p / grid(p) + 1e-9) * grid(p)).toFixed(4), cid = `crm${b.sub}-${Date.now() % 100000}-${tk}`.slice(0, 60);
        const body = x.side === 'yes'
          ? { ticker: tk, side: 'ask', count: String(left), price: up(minPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: cid }
          : { ticker: tk, side: 'bid', count: String(left), price: down(1 - minPx).toFixed(4), time_in_force: 'immediate_or_cancel', self_trade_prevention_type: 'taker_at_cross', reduce_only: true, client_order_id: cid };
        const res = await breq(b, 'POST', '/portfolio/events/orders', body);
        if (!res?.ok) return { name: nm, ok: false, msg: `Kalshi refused it: ${res?.status} ${errOf(res)}`.slice(0, 180) };
        const j = res.j?.order || res.j || {}, f = +(j.fill_count ?? 0), avg = j.average_fill_price != null ? +j.average_fill_price : null, fe = j.average_fee_paid != null ? +j.average_fee_paid * f : 0;
        if (!(f > 0) || avg == null) return { name: nm, ok: false, msg: 'nothing sold, the price moved' };
        const px = +(x.side === 'yes' ? avg : 1 - avg).toFixed(4), was = x.sold, tf = f + (was?.fill || 0);
        x.sold = { at: Date.now(), fill: tf, px: was ? +(((was.fill * was.px) + f * px) / tf).toFixed(4) : px, fee: +((was?.fee || 0) + fe).toFixed(4), cash: 1, manual: 1 };
        if (tf >= x.fill) { x.pnl = +(x.sold.fill * x.sold.px - x.sold.fee - (x.cost ?? 0)).toFixed(2); x.result = 'sold'; }
        saveRow(b, x); S[b.id].balAt = 0; D.say(`BOOK ${nm} sold ${tk} by hand: ${f}/${left}`);
        return { name: nm, ok: true, msg: `sold ${f} of ${left} at ${(px * 100).toFixed(1)}¢` };
      } catch (e) { return { name: nm, ok: false, msg: e.message }; } }));
  }
  function onSettle(r) {
    if (!list) return;
    for (const b of list) { const x = L[b.id]?.get(r.ticker); if (!x || x.result || !(x.fill > 0) || (x.sold && !x.sold.cash)) continue; const keep = x.fill - (x.sold?.fill || 0), sale = x.sold ? x.sold.fill * x.sold.px - (x.sold.fee || 0) : 0; x.result = r.result; x.won = r.result === x.side; x.pnl = +((x.won ? keep : 0) + sale - (x.cost ?? 0)).toFixed(2); if (x.final == null && typeof r.final === 'number') x.final = r.final; saveRow(b, x); S[b.id].balAt = 0; if (x.won && keep > 0 && !(D.paidAlready && D.paidAlready(S[b.id].hist, S[b.id].bal, x.close, keep))) { S[b.id].payExp = +((S[b.id].payExp || 0) + keep).toFixed(2); if (!S[b.id].payAt) S[b.id].payWas = S[b.id].bal; S[b.id].payAt = S[b.id].payAt || Date.now(); } D.say(`BOOK ${b.name} settled ${r.ticker}: ${x.won ? 'won' : 'LOST'} ${x.pnl}`); }
  }
  // MC 2026-11-18 right after a win Main's cash was up to date and the sub accounts' was not, for up to a minute. The quick look
  // that settles a trade seconds after its close read Main's balance again but left the books for the next minute run.
  // afterSettle reads the balance of every book that has just had a trade settle (onSettle marks it with balAt 0).
  // MC 2026-11-21 the sub accounts still came into the cash total late after a win: when Kalshi had not paid them yet at that one
  // read, the next look was the minute run. A win now notes the payout due (payExp); until the balance shows it, the books are
  // read again every 10 seconds (payWait tells the alarm), for up to two minutes, then the minute run carries on as before.
  async function afterSettle() {
    // MC 2026-11-22 Mitchell: "my full account balance is not right, it didn't load all accounts before sending". Two holes in
    // the 11-21 wait. The minute run's own balance read could land between the settle and this one; it stamped the balance as
    // fresh (balAt), this skipped the book as already read, and the payout then waited out the full two minutes. And the rise
    // was measured from the read before, so a read that had already caught the payout looked like no rise at all. A book with
    // a payout due is now read here whatever its stamp says, and the rise is measured from the cash at the settle (payWas).
    if (!list) return 0; let n = 0; const due = s => s.payExp > 0 && s.payAt && Date.now() - s.payAt <= 120000;
    await Promise.all(list.filter(b => S[b.id] && (!S[b.id].balAt || due(S[b.id])) && [...(L[b.id]?.values() || [])].some(x => x.fill > 0)).map(async b => { try { const s = S[b.id], was = s.payExp > 0 && s.payWas != null ? s.payWas : s.bal; s.balAt = 0; await balance(b); n++;
      // paid once the cash is up by at least half of what is due (the figure kept between reads drifts by cents, so any rise is not enough)
      if (s.bal != null && was != null && (s.payExp > 0 ? s.bal >= was + s.payExp / 2 : s.bal > was + 0.005)) { s.payExp = 0; s.payAt = 0; }
      else { s.balAt = 0; if (s.payAt && Date.now() - s.payAt > 900000) { s.payExp = 0; s.payAt = 0; } } } catch { } }));   // MC 2026-12-15 the payout stays on show (pend.pay, "Paying out") until the cash has it or 15 minutes pass, not 2: at 8:04 PM three books still had their pre-payout cash and the page said nothing. The 10-second reads still stop at 2 minutes (payWait); the minute run carries on reading   // unchanged: Kalshi may not have paid yet, so it is read again
    return n;
  }
  const payWait = () => (list || []).some(b => S[b.id]?.payExp > 0 && S[b.id].payAt && Date.now() - S[b.id].payAt <= 120000);
  // MC 2026-12-04 rows refused with a 409 "already exists" before the fix above: look each one up once, as the send now does
  async function dupFix(b, now) {
    for (const x of L[b.id]?.values() || []) {
      if (!x.err || x.dupTried || !/409/.test(x.err) || !/already exists/i.test(x.err) || x.fill > 0 || now - (x.at || 0) > 3 * 86400000) continue; x.dupTried = 1;
      let o = null; for (const sfx of ['', '-m1', '-m2']) { o = await adoptOrder(p => breq(b, 'GET', p), x.tk, `cr${b.sub}-${x.tk}${sfx}`, x.side).catch(() => null); if (o) break; }
      if (o && o.fill_count > 0) { const fill = o.fill_count, avgYes = o.average_fill_price, px = avgYes == null ? (x.limit ?? null) : +(x.side === 'yes' ? avgYes : 1 - avgYes).toFixed(4), fees = +(fill * o.average_fee_paid).toFixed(4);
        Object.assign(x, { id: o.order_id, fill, avgYes, px, fees, cost: px == null ? null : +(fill * px + fees).toFixed(2), adopted: 1, errWas: x.err }); delete x.err; saveRow(b, x); if (/already exists/i.test(S[b.id].err || '') && S[b.id].err.includes(x.tk)) S[b.id].err = null;
        D.say(`BOOK ${b.name} ${x.tk}: the 409 order was Kalshi's after all, ${fill} filled${px != null ? ` at ${(px * 100).toFixed(1)}c` : ''}`); }
      else saveRow(b, x);
    }
  }
  async function upkeep(now) {
    await load();
    // MC 2026-12-18 the books take turns going first. The order was fixed, so when Kalshi turned reads away (429) partway through a
    // run it was always the same last three (Gamble City, The Chosen One, Porsche Fund) that kept their old cash, minute after
    // minute, until the page said "checking cash…" on them (20 minutes without a read) while the first two read fine. Each minute
    // now starts one book further along, so no book waits behind the others every time.
    const k0 = list.length ? Math.floor(now / 60000) % list.length : 0;
    for (const b of list.slice(k0).concat(list.slice(0, k0))) {
      try {
        if (b.on || L[b.id]) await dupFix(b, now).catch(e => D.say(`BOOK ${b.name}: 409 lookup ${e.message}`));
        if (b.sellAt && b.sellAt > (b.sellDone || 0)) { b.sellDone = b.sellAt; await saveList(); await sellAll(b); }
        if (b.pauseTo > 0 && b.pauseTo <= now) { delete b.pauseTo; await saveList(); D.say(`BOOK ${b.name}: the pause ended, buying again by itself`); }   // request 13: a timed pause that ran out
        if (b.on || now - S[b.id].balAt > 5 * 60000) await balance(b);
        if (b.on && S[b.id].balAt) await fund(b);
      } catch (e) { fail(b, e.message); }
    }
    try { await kv.put('kbat', Object.fromEntries(list.filter(b => S[b.id]?.seenAt).map(b => [b.id, [S[b.id].balAt || 0, S[b.id].seenAt, S[b.id].shAt || 0]]))); } catch { }   // MC 2026-12-28 note at load
  }
  function view() {
    if (!list) return [];
    return list.map(b => { const s = S[b.id], all = [...L[b.id].values()].sort((a, z) => z.at - a.at), t = today(b).filter(x => x.fill > 0), done = t.filter(x => x.result);
      return { pend: D.pendOf ? D.pendOf(L[b.id].values(), s.payExp > 0 && s.payAt && Date.now() - s.payAt <= 120000 ? s.payExp : 0, s.hist, s.bal) : null, id: b.id, name: b.name, sub: b.sub, keyEnd: b.keyEnd || null, made: b.made || 'linked', on: !!b.on, paused: paused(b), pauseTo: paused(b) ? +b.pauseTo : 0, pauseTxt: paused(b) ? D.pauseText(+b.pauseTo) : null, size: b.size, loss: b.loss, floor: b.floor, since: b.at || null, cfg: b.cfg || null,
        bal: s.bal, balAt: s.balAt || null, seenAt: s.seenAt || null, crypto: s.shard[D.XI] ?? null, keyOk: s.keyOk, err: s.err && Date.now() - s.errAt < 3600000 ? s.err : null, stopped: s.stopped && (!s.stoppedTo || Date.now() < s.stoppedTo) ? s.stopped : null, stoppedDay: !!s.stoppedDay, xfer: s.lastXfer,
        playbook: { id: D.stratAt(b.strat, Date.now()), since: D.stratSince(b.strat, Date.now()) },
        // MC 2026-11-20 the same split Main sends (by hand, later buys, passed) so Today on Home can show any one account
        today: { n: done.length, won: done.filter(wonL).length, net: +realized(done).toFixed(2), open: t.filter(x => !x.result).length,
          hand: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => x.hand)),
          scb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'sc')),
          msb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'ms')),
          bcb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'bc')),
          // MC 2026-12-27 audit, asked by Mitchell ("tested all these new side buys to show ... they bought the token on its rule"): Early
          // pick, Price held and Late lock had their tiles on Main only, so an account's own Today and the all-accounts total read 0 for them
          ebb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'eb')), hlb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'hl')), llb: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'll')),   // MC 2026-12-16 Strong cushion later buys, also inside late, for their own tile on Home
        mpe: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'mp' && x.close - x.at > 600000)), mpl: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.strat === 'mp' && !(x.close - x.at > 600000))),
          late: (h => ({ n: h.length, won: h.filter(wonL).length, net: +realized(h).toFixed(2) }))(done.filter(x => !x.hand && x.late)),
          ...(() => { const ps = today(b).filter(x => x.skipped && x.strat && !(x.fill > 0)), rs = ps.map(x => [x, D.resOf ? D.resOf(x.tk) : null]).filter(z => z[1]); return { passed: ps.length, pWon: rs.filter(z => z[1] === z[0].side).length, pLost: rs.filter(z => z[1] !== z[0].side).length, pNet: D.passNet ? D.passNet(rs.map(z => [z[0].paperPx, z[1] === z[0].side]), b.size) : null, ph: passH(b) }; })() },
        lock: lockView(cfgOf(b, D.mainCfg?.() || {}), dayRun(today(b), b)),
        total: { n: all.filter(x => x.result && x.fill > 0).length, won: all.filter(x => wonL(x) && x.fill > 0).length, net: +realized(all.filter(x => x.fill > 0)).toFixed(2) },
        open: all.filter(x => x.fill > 0 && !x.result).map(x => ({ tk: x.tk, coin: x.coin, side: x.side, fill: x.fill, px: x.px, cost: x.cost, close: x.close, strat: x.strat || null, late: x.late || null, hand: x.hand ? 1 : 0 })),
        hist: all.filter(x => x.fill > 0 && x.result).slice(0, 1500).map(x => [x.close, x.coin, x.side, x.px, x.fill, x.pnl, wonL(x) ? 1 : 0, 1, x.hand ? 1 : 0, x.strat === 'mp' ? 'mp' : x.strat === 'sc' ? 'sc' : x.strat === 'ms' ? 'ms' : x.strat === 'bc' ? 'bc' : x.strat === 'eb' ? 'eb' : x.strat === 'hl' ? 'hl' : x.strat === 'll' ? 'll' : x.late ? 'late' : x.hand ? 'hand' : 'chk', D.zAtBuy?.(x) ?? null]),   // MC 2026-12-27 eb, hl, ll: a sub account's side-rule buys were tagged as plain later buys in Analytics   // MC 2026-12-22 column 10: the cushion at the buy, as Main's. MC 2026-12-16 column 9: how it was bought, as Main's (kalshi-cloud.js)
        // MC 2026-11-20 150 rows (was 80): the live tiles up top now draw today from every account, and a busy day with its skips ran past 80
        recent: all.slice(0, 150).map(x => ({ fl: x.fl || (D.flOf ? D.flOf(x.tk) : null), mres: (D.resOf ? D.resOf(x.tk) : null) || x.mr || null, tk: x.tk, coin: x.coin, side: x.side, at: x.at, close: x.close, want: x.want ?? null, fill: x.fill ?? 0, px: x.px ?? null, paperPx: x.paperPx, cost: x.cost ?? null, result: x.result || null, won: x.won ?? null, pnl: x.pnl ?? null, err: x.err || null, skipped: x.skipped || null, ask: x.ask ?? null, limit: x.limit ?? null, sent: x.sent ?? null, again: x.again || 0, missAsk: x.missAsk ?? null, missQty: x.missQty ?? null, hand: x.hand || null, late: x.late || null, strat: x.strat || null /* MC 2026-12-29 the rule that bought it was not sent for a sub account's rows, so the Live account table could not name it */, strike: x.strike ?? (D.strikeOf ? D.strikeOf(x.tk) : null), title: x.title || null, final: x.final ?? null, sold: x.sold || null })) }; });
  }

  // ---------- commands from the dashboard (signed-in, unlocked device only; the engine checks that) ----------
  async function command(a, labIds) {
    await load(); const op = a.op, b = list.find(x => x.id === a.id), nm = s => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 30);
    if (!a.job && !a.dry && /^(move|fund|withdraw|even|sweep|winnings)$/.test(op || '')) { const j = jobBusy(); if (j) return { ok: false, msg: `${j.label} is still moving money (${j.steps.length} of ${j.n} steps done${j.now ? `, now: ${j.now}` : ''}). Wait for it to finish; it shows on Home.` }; }
    const fresh = (name, sub, made, end) => ({ id: hex(crypto.getRandomValues(new Uint8Array(6))), name, sub, made, keyEnd: end, on: false, size: 10, loss: 100, floor: 0, strat: [], at: Date.now(), sellAt: 0, sellDone: 0 });
    // MC 2026-11-17 one "move money" for any pair of accounts. Kalshi only moves money between the main account and a
    // subaccount, so main to a book is the old 'fund', a book to main is the old 'withdraw', and book to book is those two in
    // a row through the main account. If the second half is refused the money is left on the main account and the answer says so.
    if (op === 'move') { const F = a.from === 'main' ? null : list.find(x => x.id === a.from), T = a.to === 'main' ? null : list.find(x => x.id === a.to);
      if ((a.from !== 'main' && !F) || (a.to !== 'main' && !T) || a.from === a.to) return { ok: false, msg: 'Pick two different accounts.' };
      if (!F) return command({ op: 'fund', id: T.id, amount: a.amount }, labIds);
      if (!T) return command({ op: 'withdraw', id: F.id, amount: a.amount }, labIds);
      const out = await command({ op: 'withdraw', id: F.id, amount: a.amount }, labIds); if (!out.ok) return out;
      const m = /^\$([\d.]+) moved/.exec(out.msg || ''), amt = m ? +m[1] : +a.amount; if (!(amt >= 1)) return { ok: false, msg: `The money left ${F.name} and is on the main account, but the amount could not be read back. Move it on to ${T.name} from there.` };
      const inn = await command({ op: 'fund', id: T.id, amount: amt }, labIds);
      if (!inn.ok) return { ok: false, msg: `$${amt.toFixed(2)} left ${F.name} and is now on the main account, but the second half to ${T.name} did not go through: ${inn.msg} Nothing is lost; move it from Main to ${T.name} when ready.` };
      return { ok: true, msg: `$${amt.toFixed(2)} moved from ${F.name} to ${T.name} (through the main account).` }; }
    if (op === 'add') {
      if (!D.mainKeys()) return { ok: false, msg: 'Connect the main Kalshi key first. Books are made from it.' };
      const name = nm(a.name) || `Book ${list.length + 1}`; if (list.some(x => x.name.toLowerCase() === name.toLowerCase())) return { ok: false, msg: 'There is already a book with that name.' };
      const c = await D.mainReq('POST', '/portfolio/subaccounts', {});
      if (!c?.ok || !(c.j?.subaccount_number > 0)) return { ok: false, msg: `Kalshi would not create a subaccount: ${c?.status} ${errOf(c)}. Subaccounts need a Direct account on Kalshi's Advanced API tier or above.` };
      const sub = c.j.subaccount_number;
      const g = await D.mainReq('POST', '/api_keys/generate', { name: `Kalshi Radar ${name} (sub ${sub})`.slice(0, 60), key_type: 'ed25519', scopes: ['read', 'write'], subaccount: sub });
      if (!g?.ok || !g.j?.private_key) return { ok: false, msg: `Subaccount ${sub} was created, but Kalshi would not make a key for it: ${g?.status} ${errOf(g)}. You can make one on Kalshi locked to subaccount ${sub} and link it with "Link a subaccount".` };
      const bk = fresh(name, sub, 'auto', String(g.j.api_key_id).slice(-4));
      await kv.put('kbk:' + bk.id, await seal({ id: g.j.api_key_id, pem: g.j.private_key }));
      list.push(bk); L[bk.id] = new Map(); S[bk.id] = { bal: null, balAt: 0, shard: {}, keyOk: null, err: null, errAt: 0, stopped: null, xferAt: 0, lastXfer: null, host: 0 }; await saveList();
      try { await balance(bk, true); } catch { }
      D.say(`BOOK added ${name} on subaccount ${sub}`);
      return { ok: true, msg: `${name} is ready on subaccount ${sub}, with its own key. Move money in, pick its playbook and size, then turn it on.`, id: bk.id };
    }
    if (op === 'link') {
      const name = nm(a.name) || `Book ${list.length + 1}`, sub = Math.round(+a.sub), id = String(a.keyId || '').trim(), pem = String(a.pem || '').trim();
      if (!(sub >= 1 && sub <= 63)) return { ok: false, msg: 'Subaccount numbers run from 1 to 63.' };
      if (list.some(x => x.sub === sub)) return { ok: false, msg: `Subaccount ${sub} already has a book.` };
      if (!id || !/PRIVATE KEY/.test(pem)) return { ok: false, msg: 'Paste the key ID and the whole private key, including the BEGIN and END lines.' };
      const bk = fresh(name, sub, 'linked', id.slice(-4));
      try { K[bk.id] = { id, ...(await importPem(pem)) }; } catch { return { ok: false, msg: 'That private key could not be read. Paste it again, all of it.' }; }
      L[bk.id] = new Map(); S[bk.id] = { bal: null, balAt: 0, shard: {}, keyOk: null, err: null, errAt: 0, stopped: null, xferAt: 0, lastXfer: null, host: 0 };
      const bal = await balance(bk, true); if (bal == null) { delete K[bk.id]; delete L[bk.id]; delete S[bk.id]; return { ok: false, msg: 'Kalshi did not accept that key. Check it is locked to this subaccount and has trading access.' }; }
      await kv.put('kbk:' + bk.id, await seal({ id, pem })); list.push(bk); await saveList();
      return { ok: true, msg: `${name} is linked to subaccount ${sub}. Cash there: $${bal.toFixed(2)}.`, id: bk.id };
    }
    // MC 2026-11-26 Mitchell, with a new fifth account at $0: "a button to make all accounts even, that way it can disperse
    // equally, a preview before doing it as well". ids are the accounts to share between (Main is always one of them). The cash
    // of those accounts is added up and each is brought to the same figure: accounts over it send the extra to Main first, then
    // Main sends each account under it what it is short. It uses the same withdraw and fund steps as Move money, one after
    // another, and stops at the first that fails, saying what had already moved. It will not run while any of the accounts has
    // a trade open (cash is tied up and still changing), and a difference under $1 is left alone (Kalshi's least move here).
    // dry returns the plan and moves nothing: the page shows it before the hold to confirm.
    if (op === 'even') {
      if (!D.mainKeys()) return { ok: false, msg: 'Money moves with the main Kalshi key, and it is not connected.' };
      const ids = Array.isArray(a.ids) ? a.ids.map(String) : list.map(x => x.id), G = list.filter(x => ids.includes(x.id)); if (!G.length) return { ok: false, msg: 'Pick at least one sub account to share with.' };
      // MC 2026-11-29 Mitchell: "why can't i make even by not selecting main... i want to make all sub accounts even". noMain evens the
      // picked sub accounts among themselves: the figure is their own total over their own count, Main's cash is not in it and
      // Main ends where it began (bar the cents and under-$1 leftovers). The money still passes through Main, Kalshi has no other
      // road between sub accounts, and the takings-out run first so Main never has to front it. Needs two sub accounts.
      const noMain = !!a.noMain; if (noMain && G.length < 2) return { ok: false, msg: 'Pick at least two sub accounts to even out between themselves.' };
      const openIn = G.filter(k => [...L[k.id].values()].some(x => x.fill > 0 && !x.result)).map(k => k.name); if (a.mainOpen && !noMain) openIn.unshift('Main');
      if (openIn.length) return { ok: false, msg: `${openIn.join(', ')} ${openIn.length === 1 ? 'has' : 'have'} a trade open. Even the accounts out when nothing is open, so the cash is not still moving.` };
      for (const k of G) { S[k.id].balAt = 0; await balance(k, true); if (S[k.id].bal == null) return { ok: false, msg: `Could not read ${k.name}'s cash, so nothing was moved.` }; }
      const mb = noMain ? 0 : +a.mainBal; if (!isFinite(mb)) return { ok: false, msg: 'Could not read the main account\'s cash, so nothing was moved.' };
      const total = Math.round(mb * 100) + G.reduce((x, k) => x + Math.round(S[k.id].bal * 100), 0), each = Math.floor(total / (G.length + (noMain ? 0 : 1)));
      const plan = G.map(k => ({ id: k.id, name: k.name, bal: Math.round(S[k.id].bal * 100), d: each - Math.round(S[k.id].bal * 100) })).filter(p => Math.abs(p.d) >= 100);
      if (a.dry) return { ok: true, dry: 1, each: each / 100, total: total / 100, plan };
      if (!plan.length) return { ok: false, msg: `The accounts are already even, within $1 of $${(each / 100).toFixed(2)} each.` };
      const steps = [...plan.filter(p => p.d < 0), ...plan.filter(p => p.d > 0)].map(p => ({ ...p, amt: Math.abs(p.d) / 100, say: p.d < 0 ? `$${(Math.abs(p.d) / 100).toFixed(2)} out of ${p.name}` : `$${(p.d / 100).toFixed(2)} to ${p.name}` }));
      return jobRun('Make even', steps, p => command({ op: p.d < 0 ? 'withdraw' : 'fund', id: p.id, amount: p.amt, job: 1 }, labIds), d => `Evened out at about $${(each / 100).toFixed(2)} each: ${d.join('; ')}.`, d => `BOOKS evened out at about $${(each / 100).toFixed(2)} each: ${d.join('; ')}`);
    }
    // MC 2026-11-27 Steven: "a sweep of all accounts back to main, sweeping anything over xxx dollars back to main. I always want
    // to leave $300 in all the accounts". keep is the dollars to leave on each sub account; everything above it goes to Main with
    // the same withdraw step Move money uses. An account with a trade open is passed over, not failed: part of its cash sits on
    // the crypto shard and cannot come back until the trade settles, so it is swept next time. Under $1 over is left alone.
    // dry returns the plan and moves nothing; a failed step stops it and says what had already moved.
    if (op === 'sweep') {
      if (!D.mainKeys()) return { ok: false, msg: 'Money moves with the main Kalshi key, and it is not connected.' };
      const keep = Math.round(+a.keep * 100); if (!isFinite(keep) || keep < 0) return { ok: false, msg: 'Enter how much to leave in each account, $0 or more.' };
      const ids = Array.isArray(a.ids) ? a.ids.map(String) : list.map(x => x.id), G = list.filter(x => ids.includes(x.id)); if (!G.length) return { ok: false, msg: 'Pick at least one sub account to sweep.' };
      const busy = [], plan = [];
      for (const k of G) { if ([...L[k.id].values()].some(x => x.fill > 0 && !x.result)) { busy.push(k.name); continue; }
        S[k.id].balAt = 0; await balance(k, true); if (S[k.id].bal == null) return { ok: false, msg: `Could not read ${k.name}'s cash, so nothing was moved.` };
        const d = Math.round(S[k.id].bal * 100) - keep; if (d >= 100) plan.push({ id: k.id, name: k.name, bal: Math.round(S[k.id].bal * 100), d }); }
      const skip = busy.length ? ` ${busy.join(', ')} ${busy.length === 1 ? 'has' : 'have'} a trade open and ${busy.length === 1 ? 'was' : 'were'} left for next time.` : '';
      if (a.dry) return { ok: true, dry: 1, keep: keep / 100, plan, busy };
      if (!plan.length) return { ok: false, msg: `Nothing to sweep: no account holds $1 or more over $${(keep / 100).toFixed(2)}.${skip}` };
      const steps = plan.map(p => ({ ...p, amt: p.d / 100, say: `$${(p.d / 100).toFixed(2)} from ${p.name}` }));
      return jobRun('Sweep to Main', steps, p => command({ op: 'withdraw', id: p.id, amount: p.amt, job: 1 }, labIds), d => `Swept $${(plan.reduce((t, p) => t + p.d, 0) / 100).toFixed(2)} to Main, leaving $${(keep / 100).toFixed(2)} each: ${d.join('; ')}.${skip}`, d => `BOOKS swept to Main, leaving $${(keep / 100).toFixed(2)} each: ${d.join('; ')}`);
    }
    // MC 2026-12-18 Mitchell: "move winnings": pick one account, take the winnings (a share of them, as a percent) from all the
    // others, winnings being their cash less what was put in, move that to the picked account, and even the others out with what
    // is left. to is the account that gets the winnings ('main' or a sub id); ids are the sub accounts taking part besides it, and
    // withMain puts Main among the others. inv is the dollars put into the others in all, entered on the form and kept here as the
    // next default. Each of the others ends at (their cash - moved) / count, the picked account at its cash + moved, and accounts
    // not ticked are left alone. Kalshi only moves money between Main and a sub account, so it runs like Make even: money comes
    // out to Main first, then goes out from Main, and it stops at the first step that fails, saying what had moved. It will not
    // run while any account taking part has a trade open. dry returns the plan and moves nothing.
    if (op === 'winnings') {
      const last = (await kv.get('kwinv')) || null;
      if (!D.mainKeys()) return { ok: false, msg: 'Money moves with the main Kalshi key, and it is not connected.' };
      const to = String(a.to || ''), T = to === 'main' ? null : list.find(x => x.id === to); if (to !== 'main' && !T) return { ok: false, msg: 'Pick the account the winnings go to.' };
      const withMain = to !== 'main' && !!a.withMain, ids = Array.isArray(a.ids) ? a.ids.map(String) : [], G = list.filter(x => ids.includes(x.id) && x.id !== to), n = G.length + (withMain ? 1 : 0);
      if (!n) return { ok: false, msg: 'Tick at least one account to take winnings from.' };
      const pct = Math.min(100, Math.max(0, +a.pct)), inv = Math.round(+a.inv * 100); if (!isFinite(pct) || !(pct > 0)) return { ok: false, msg: 'Pick a share of the winnings to move, above 0%.' }; if (!isFinite(inv) || inv < 0) return { ok: false, msg: 'Enter what was put into these accounts, $0 or more.' };
      const openIn = [...G, ...(T ? [T] : [])].filter(k => [...L[k.id].values()].some(x => x.fill > 0 && !x.result)).map(k => k.name); if (a.mainOpen && (withMain || to === 'main')) openIn.unshift('Main');
      if (openIn.length) return { ok: false, msg: `${openIn.join(', ')} ${openIn.length === 1 ? 'has' : 'have'} a trade open. Move winnings when nothing is open, so the cash is not still moving.` };
      for (const k of [...G, ...(T ? [T] : [])]) { S[k.id].balAt = 0; await balance(k, true); if (S[k.id].bal == null) return { ok: false, msg: `Could not read ${k.name}'s cash, so nothing was moved.` }; }
      const mb = Math.round(+a.mainBal * 100); if ((withMain || to === 'main') && !isFinite(mb)) return { ok: false, msg: 'Could not read the main account\'s cash, so nothing was moved.' };
      const c = k => Math.round(S[k.id].bal * 100), sumO = G.reduce((t, k) => t + c(k), 0) + (withMain ? mb : 0), earn = sumO - inv, moved = earn > 0 ? Math.floor(earn * pct / 100) : 0, each = Math.floor((sumO - moved) / n);
      const plan = G.map(k => ({ id: k.id, name: k.name, bal: c(k), d: each - c(k) })).filter(p => Math.abs(p.d) >= 100); if (T && moved >= 100) plan.push({ id: T.id, name: T.name, bal: c(T), d: moved, to: 1 });
      if (a.dry) return { ok: true, dry: 1, last, sum: sumO / 100, earn: earn / 100, moved: moved / 100, each: each / 100, plan };
      if (!(moved >= 100)) return { ok: false, msg: earn > 0 ? `That is under $1 of winnings to move ($${(moved / 100).toFixed(2)}).` : `No winnings: these accounts hold $${(sumO / 100).toFixed(2)}, not more than the $${(inv / 100).toFixed(2)} put in.` };
      await kv.put('kwinv', { inv: inv / 100, to, pct, at: Date.now() });
      const tn = T ? T.name : 'Main', steps = [...plan.filter(p => p.d < 0), ...plan.filter(p => p.d > 0)].map(p => ({ ...p, amt: Math.abs(p.d) / 100, say: p.d < 0 ? `$${(Math.abs(p.d) / 100).toFixed(2)} out of ${p.name}` : `$${(p.d / 100).toFixed(2)} to ${p.name}` }));
      return jobRun('Move winnings', steps, p => command({ op: p.d < 0 ? 'withdraw' : 'fund', id: p.id, amount: p.amt, job: 1 }, labIds), d => `Moved $${(moved / 100).toFixed(2)} of winnings to ${tn}; the other ${n} account${n === 1 ? '' : 's'} now hold about $${(each / 100).toFixed(2)} each.`, d => `BOOKS moved winnings: $${(moved / 100).toFixed(2)} (${pct}% of $${(earn / 100).toFixed(2)}) to ${tn}, the others at about $${(each / 100).toFixed(2)} each: ${d.join('; ')}`);
    }
    // MC 2026-11-15 Steven: when a live setting changes on the main account, ask whether to carry it to every subaccount, then
    // update them all. The rule settings (coins, price band, schedule, window cap, profit target, price room) were already
    // shared: every book reads live's. What each book keeps for itself is its playbook, $ a trade, daily loss cap and cash
    // floor. 'match' copies the first three from the main live account to every book. The cash floor stays each book's own: it
    // depends on the money in that account, and the main account's floor on a small subaccount would stop it trading. With dry
    // it only lists what would change. It never switches a book on or off and never moves money.
    if (op === 'match') {
      // MC 2026-11-26 Mitchell, after adding a fifth account: "i want a way to copy all of mains settings in sub accnts". The match
      // only ever carried the playbook, size and daily loss cap, to every account at once, and left an account's own copy of
      // the live rules alone. With all it also drops the account's own rules (so it follows Main again); with id it does one
      // account. The cash floor stays each account's own: Main's is sized for Main's money, and copied onto a smaller account it
      // would sit above the cash there and stop it trading (tried, then taken out). It never switches an account on or off or moves money.
      const m = a.main || {}, out = [], todo = a.id ? list.filter(x => x.id === a.id) : list; if (a.id && !todo.length) return { ok: false, msg: 'No such account.' };
      for (const k of todo) { const ch = [];
        if (a.all && k.cfg) { ch.push('live rules: follows Main again'); if (!a.dry) { const was = cfgOf(k, m.cfg || {}); if (m.cfg && LOCK_KEYS.some(q => (was[q] ?? 0) !== (m.cfg[q] ?? 0)) && !lockLevel(was, dayRun(today(k), k).pk)?.on) k.lockFrom = Date.now(); delete k.cfg; } }
        if (m.strat && labIds.includes(m.strat) && D.stratAt(k.strat, Date.now()) !== m.strat) { ch.push(`playbook ${D.labName(m.strat)}`); if (!a.dry) k.strat = [...(k.strat || []), { at: Date.now(), id: m.strat, by: 'match' }].slice(-60); }
        if (isFinite(+m.size)) { const v = Math.min(BOOK_MAX, Math.max(BOOK_MIN, Math.round(+m.size))); if (v !== k.size) { ch.push(`$${k.size} -> $${v} a trade`); if (!a.dry) k.size = v; } }
        if (isFinite(+m.loss)) { const v = Math.min(1000, Math.max(10, Math.round(+m.loss))); if (v !== k.loss) { ch.push(`daily loss cap $${k.loss} -> $${v}`); if (!a.dry) k.loss = v; } }
        if (ch.length) out.push({ name: k.name, ch }); }
      if (a.dry) return { ok: true, dry: 1, books: list.length, changes: out };
      if (!out.length) return { ok: false, msg: list.length ? (a.id ? `${todo[0].name} already matches the main account.` : 'Every account already matches the main account.') : 'There are no sub accounts yet.' };
      await saveList(); D.say(`BOOKS matched to main: ${out.map(o => `${o.name} (${o.ch.join(', ')})`).join('; ')}`);
      return { ok: true, msg: out.length === 1 ? `${out[0].name} now matches the main account: ${out[0].ch.join(', ')}.` : `${out.length} accounts now match the main account.` };
    }
    if (!b) return { ok: false, msg: 'No such book.' };
    if (op === 'follow') { if (!b.cfg) return { ok: false, msg: `${b.name} already follows the main account.` }; delete b.cfg; await saveList(); D.say(`BOOK ${b.name} follows the main account's live rules again`); return { ok: true, msg: `${b.name} follows the main account's live rules again, from the next trade check.` }; }
    if (op === 'set') {
      const ch = [];
      if (a.name != null) { const n = nm(a.name); if (n && n !== b.name) { if (list.some(x => x !== b && x.name.toLowerCase() === n.toLowerCase())) return { ok: false, msg: 'There is already a book with that name.' }; ch.push(`renamed to ${n}`); b.name = n; } }
      if (a.size != null && isFinite(+a.size)) { const v = Math.min(BOOK_MAX, Math.max(BOOK_MIN, Math.round(+a.size))); if (v !== b.size) { ch.push(`$${b.size} -> $${v} a trade`); b.size = v; } }
      if (a.loss != null && isFinite(+a.loss)) { const v = Math.min(1000, Math.max(10, Math.round(+a.loss))); if (v !== b.loss) { ch.push(`daily loss cap $${v}`); b.loss = v; } }
      if (a.floor != null && isFinite(+a.floor)) { const v = Math.min(100000, Math.max(0, Math.round(+a.floor))); if (v !== b.floor) { ch.push(`cash floor $${v}`); b.floor = v; } }
      if (a.on === true || a.on === false) { if (a.on && !(await kv.get('kbk:' + b.id))) return { ok: false, msg: 'This book has no key saved.' }; if (a.on !== b.on) { ch.push(a.on ? 'live ON' : 'live OFF'); b.on = a.on; if (a.on) b.onAt = Date.now(); } }
      if (a.strat != null) { const id = String(a.strat); if (!labIds.includes(id)) return { ok: false, msg: 'Unknown playbook.' }; if (D.stratAt(b.strat, Date.now()) !== id) { b.strat = [...(b.strat || []), { at: Date.now(), id, by: 'dashboard' }].slice(-60); ch.push(`playbook ${D.labName(id)}`); } }
      if (a.sellAll === true) { b.sellAt = Date.now(); ch.push('sell all open positions'); }
      if (!ch.length) return { ok: false, msg: 'Nothing changed.' };
      b.at = b.at || Date.now(); await saveList(); D.say(`BOOK ${b.name}: ${ch.join(', ')}`);
      if (a.sellAll === true) { b.sellDone = b.sellAt; await saveList(); try { await sellAll(b); } catch (e) { fail(b, 'sell-all error: ' + e.message); } }
      return { ok: true, msg: `${b.name}: ${ch.join(', ')}.` };
    }
    if (op === 'fund' || op === 'withdraw') {
      if (!D.mainKeys()) return { ok: false, msg: 'Money moves with the main Kalshi key, and it is not connected.' };
      S[b.id].moveAt = Date.now();   // a move is under way: the crypto top-up stands back (see fund)
      let amt;
      if (op === 'withdraw') {
        // the book's money sits partly on the crypto shard; with nothing open, it is brought back to shard 0 (the book's own key)
        // first so all of it can move. While trades are open only shard 0 money moves.
        S[b.id].balAt = 0; await balance(b, true); const s = S[b.id], open = [...L[b.id].values()].some(x => x.fill > 0 && !x.result);
        const onX = s.shard[D.XI] ?? 0, want = a.amount === 'all' ? Infinity : +a.amount;
        if (!open && onX >= 0.01 && want > (s.shard[0] ?? 0) + 0.005) {
          const back = await breq(b, 'POST', '/portfolio/intra_exchange_instance_transfer', subXfer(b, Math.floor(onX * 100) * 100, D.XI, 0));
          if (!back?.ok) return { ok: false, msg: `Could not bring ${b.name}'s money back from the crypto shard: ${back?.status} ${errOf(back)}` };
          s.balAt = 0; await balance(b, true); }
        const free = s.shard[0] ?? 0; amt = Math.round((a.amount === 'all' ? free : Math.min(want, free + 0.005)) * 100);
        if (a.amount !== 'all' && want > free + 0.005) return { ok: false, msg: `Only $${free.toFixed(2)} is free to move out${open ? ' while trades are open' : ''}.` };
      } else amt = Math.round(+a.amount * 100);
      // MC 2026-11-15 moving $250 into a book was refused with "insufficient balance" while the main account showed $621. The
      // subaccount transfer only takes money from the main account's shard 0, and live keeps about twelve trades' worth on the
      // crypto shard, so shard 0 held about $21. When shard 0 is short, the shortfall is brought back from the crypto shard
      // first (the main account tops its crypto shard up again from what is left at the next trade check). If both together are
      // short, it says how much is there.
      if (op === 'fund' && amt >= 100 && D.mainShards) { const sh = await D.mainShards(), free = sh?.[0] ?? 0, onX = sh?.[D.XI] ?? 0, need = amt / 100;
        if (sh && need > free + 0.005) {
          if (need > free + onX + 0.005) return { ok: false, msg: `The main account has $${(free + onX).toFixed(2)} in cash that can move right now, less than $${need.toFixed(2)}.` };
          const mv = Math.ceil((need - free) * 100), back = await D.mainReq('POST', '/portfolio/intra_exchange_instance_transfer', { source: 'event_contract', destination: 'event_contract', amount: mv * 100, source_exchange_shard: D.XI, destination_exchange_shard: 0, client_transfer_id: crypto.randomUUID() });
          if (!back?.ok) return { ok: false, msg: `Could not bring $${(mv / 100).toFixed(2)} back from the main account's crypto shard: ${errOf(back)} (code ${back?.status})` };
          D.say(`LIVE moved $${(mv / 100).toFixed(2)} back from the crypto shard for a transfer to ${b.name}`);
          // MC 2026-11-15 the first version sent the subaccount transfer straight after and was still refused on the real account
          // (only "400" came back to the owner). The move between shards may not show on shard 0 at once, so wait for it, up to
          // about 8 seconds, and say so plainly if it has not landed.
          let landed = false; for (let i = 0; i < 6 && !landed; i++) { await new Promise(z => setTimeout(z, i ? 1500 : 600)); const s2 = await D.mainShards(); landed = !!s2 && (s2[0] ?? 0) >= need - 0.005; }
          if (!landed) return { ok: false, msg: `$${(mv / 100).toFixed(2)} was moved back from the crypto trading balance, but Kalshi is not showing it on the main balance yet. Wait a minute and try the move again.` }; } }
      if (!(amt >= 100)) return { ok: false, msg: op === 'withdraw' && a.amount === 'all' ? 'There is less than $1 to move out.' : 'Move at least $1.' }; if (amt > 10000000) return { ok: false, msg: 'That is more than this screen moves at once.' };
      const res = await D.mainReq('POST', '/portfolio/subaccounts/transfer', { client_transfer_id: crypto.randomUUID(), from_subaccount: op === 'fund' ? 0 : b.sub, to_subaccount: op === 'fund' ? b.sub : 0, amount_cents: amt });
      if (!res?.ok) { let seen = ''; if (op === 'fund' && D.mainShards) { try { const s3 = await D.mainShards(); if (s3) seen = ` Kalshi shows $${(s3[0] ?? 0).toFixed(2)} on the main balance and $${(s3[D.XI] ?? 0).toFixed(2)} on crypto trading.`; } catch { } }
        D.say(`BOOK ${b.name}: transfer of $${(amt / 100).toFixed(2)} refused: ${res?.status} ${errOf(res)}${seen}`); return { ok: false, msg: `Kalshi refused the transfer: ${errOf(res)} (code ${res?.status}).${seen}` }; }
      S[b.id].balAt = 0; S[b.id].shAt = 0; S[b.id].moveAt = Date.now(); try { await balance(b, true); } catch { } if (D.mainShards) try { await D.mainShards(); } catch { }
      D.say(`BOOK ${b.name}: ${op === 'fund' ? 'moved in' : 'moved out'} $${(amt / 100).toFixed(2)}`);
      return { ok: true, msg: `$${(amt / 100).toFixed(2)} moved ${op === 'fund' ? `from the main account to ${b.name}` : `from ${b.name} back to the main account`}.` };
    }
    if (op === 'remove') {
      if (b.on) return { ok: false, msg: 'Turn the book off first.' };
      if ([...L[b.id].values()].some(x => x.fill > 0 && !x.result)) return { ok: false, msg: 'This book still has open trades. Remove it after they settle.' };
      S[b.id].balAt = 0; await balance(b, true); const left = S[b.id].bal ?? 0;
      if (left >= 1 && !a.keepMoney) return { ok: false, msg: `${b.name} still holds $${left.toFixed(2)}. Move it out to the main account first.` };
      list = list.filter(x => x !== b); await saveList(); await kv.delete('kbk:' + b.id); delete K[b.id];
      sql.exec('DELETE FROM kb WHERE bid = ?', b.id); delete L[b.id]; delete S[b.id];
      D.say(`BOOK removed ${b.name} (subaccount ${b.sub})`);
      return { ok: true, msg: `${b.name} is removed from the dashboard.${left > 0.005 ? ` $${left.toFixed(2)} is still in subaccount ${b.sub} on Kalshi; add or link a book on it to move it back.` : ''} Its key still exists on Kalshi; you can delete it there.` };
    }
    return { ok: false, msg: 'Unknown book request.' };
  }
  const anyOn = () => !!list?.some(b => b.on);
  // MC 2026-11-22 request 13: pause or resume the named books (the engine has checked `to`: a time in ms, -1 until resumed, 0 to
  // resume). Returns the names that changed; a resume on a book that was not paused changes nothing.
  async function pause(ids, to, now = Date.now()) {
    await load(); const ch = [];
    for (const b of list) { if (!ids.includes(b.id)) continue; if (to) { b.pauseTo = to; b.pauseAt = now; ch.push(b.name); } else if (paused(b)) { delete b.pauseTo; delete b.pauseAt; ch.push(b.name); } }
    if (ch.length) await saveList();
    return ch;
  }
  // the engine checks and bounds the values (the same checks as the main account's live rules) before handing them over
  async function setCfg(id, cfg, note, lockWas = null) { await load(); const b = list.find(x => x.id === id); if (!b) return false; if (lockWas && !lockLevel(lockWas, dayRun(today(b), b).pk)?.on) b.lockFrom = Date.now(); b.cfg = cfg; await saveList(); D.say(`BOOK ${b.name} own live rules: ${note}`); return true; }
  // today's result on every sub account added up, for the target across all accounts
  // MC 2026-12-31 each book's settings and today's rows for the pass walk (passRun in kalshi-cloud.js)
  const passIn = main => (list || []).filter(b => L[b.id]).map(b => { const c = cfgOf(b, main || {}); return { id: b.id, bal: S[b.id]?.bal, size: b.size, loss: +b.loss || 0, win: +c.dailyWinUsd || 0, gbPct: +c.giveBackPct || 0, gbMin: c.giveBackMin, cap: Math.min(LIMITS.maxPerWindow, c.winCap ?? 9), floor: +b.floor || 0, rows: today(b) }; });
  const dayNet = () => (list || []).reduce((a, b) => a + (L[b.id] ? realized(today(b)) : 0), 0);
  // Main's steps changed: every account that follows Main's rules gets the same treatment, each judged on its own day
  async function lockMark(was) { await load(); let n = 0; for (const b of list) if (!b.cfg && !lockLevel(was, dayRun(today(b), b).pk)?.on) { b.lockFrom = Date.now(); n++; } if (n) await saveList(); }
  // MC 2026-12-02 once, for the day 1.3.166 went out: that fix only covers a change made after it, so an account already stopped
  // by a step lowered earlier in the day stayed stopped until the step was saved up and back down again. A step that was really
  // on never lets the day fall under the level kept (a buy is cut to the room left), so a result more than $1 under it means
  // the step was not on when the money was lost. Those accounts have the high measured from now. An account sitting at or above
  // its kept level is left alone.
  const lockUnder = (c, r) => { const lv = lockLevel(c, r.pk); return !!lv?.on && r.run < lv.floor - 1; };
  async function lockFix(main) { await load(); const out = []; for (const b of list) if (lockUnder(cfgOf(b, main || {}), dayRun(today(b), b))) { b.lockFrom = Date.now(); out.push(b.name); } if (out.length) { await saveList(); D.say(`BOOKS protect profit high restarted: ${out.join(', ')}`); } return out; }
  const get = id => (list || []).find(x => x.id === id) || null;
  // coins the books with their own rules trade (null = every coin), so the trade check reads them
  const ownCoins = () => { const o = (list || []).filter(b => b.on && b.cfg); if (!o.length) return []; if (o.some(b => !b.cfg.coins?.length)) return null; return [...new Set(o.flatMap(b => b.cfg.coins))]; };
  // positions past their close that still have no result, for the engine's settle pass
  // rows for one market across the books, every row (for the engine's target backfill), and saving a row the engine changed
  const rowsOf = tk => (list || []).map(b => L[b.id]?.get(tk)).filter(Boolean);
  const sizesOn = () => (list || []).filter(x => x.on).map(x => Number(x.size) || 0).filter(x => x > 0);   // MC 2026-12-25 for the schedule what-if (whatIf)
  const allRows = () => (list || []).flatMap(b => [...(L[b.id]?.values() || [])]);
  const nameOf = x => { for (const b of list || []) if (L[b.id]?.get(x.tk) === x) return b.name; return 'Book'; };
  const saveAny = x => { for (const b of list || []) if (L[b.id]?.get(x.tk) === x) { saveRow(b, x); return; } };
  const dueTks = now => { const o = []; for (const b of list || []) for (const x of L[b.id]?.values() || []) if (x.fill > 0 && !x.result && x.close <= now && x.close > now - 86400000 && !(x.sold && !x.sold.cash)) o.push(x.tk); return o; };
  return { sizesOn, load, onMark, onLate, lateOpen, mpAny, mpOpen, scAny, bcAny, ebAny, hlAny, hlZ2Any, hlNearAny, lagZTop, llAny, msAny, scOpen, mpMiss, mpMissAny, mpFull, preZ20, onSettle, upkeep, afterSettle, payWait, view, command, pause, anyOn, warm, cashOut, anyCfg, setCfg, dayNet, passIn, lockMark, lockFix, lockUnder, get, ownCoins, handList, heldList, handBuy, handSell, dueTks, rowsOf, allRows, saveAny, nameOf, jobView, jobBusy, _t: { L: id => L[id], S: id => S[id] } };
}
