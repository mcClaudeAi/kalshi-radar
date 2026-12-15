# MC 2026-12-15 builds the per-window readings from feat.py output (see feat.yml). Public market data only.
# Per 15-minute window, per coin: readings at the trade check (10 minutes left), from minutes that had finished by then, plus
# Coinbase's price over the window's last minute. Output: one gz JSON, {coin: [[close_s, ...fields], ...]}, fields listed in F.
import sys, json, gzip, math, glob, os, statistics as st
SRC, OUT = sys.argv[1], sys.argv[2]
F = ['close', 'p', 'volR', 'sv15', 'tb5', 'tb15', 'vr10_60', 'vr15_240', 'hi1', 'lo1', 'hi4', 'lo4', 'hi24', 'lo24',
     'pr1', 'sr1', 'pr3', 'sr3', 'bas', 'bas60', 'finTyp', 'finClose', 'finOpen']
res = {}
for fn in sorted(glob.glob(os.path.join(SRC, '**', '*.json.gz'), recursive=True)):
    d = json.load(gzip.open(fn, 'rt'))
    coin = d['coin']
    cb = dict(zip(d['cb_t'], d['cb']))           # t -> [o,h,l,c,v]
    bf = dict(zip(d['bf_t'], d['bf']))           # t -> [c, v, takerbuy]
    if not cb: continue
    t_lo, t_hi = min(cb), max(cb)
    rows = []
    c0 = (t_lo // 900 + 1) * 900 + 86400        # a day of history first
    for C in range(c0, t_hi + 60, 900):
        T = C - 600; last = T - 60                # last finished minute at the check
        if last not in cb: continue
        p = cb[last][3]
        def rng(a, b):                            # minutes with start in [a, b]
            return [cb[t] for t in range(a, b + 1, 60) if t in cb]
        m60 = rng(last - 59 * 60, last); m15 = rng(last - 14 * 60, last); m5 = rng(last - 4 * 60, last)
        if len(m60) < 45 or len(m15) < 12: continue
        v5 = sum(k[4] for k in m5); v60 = sum(k[4] for k in m60) / len(m60) * 5
        volR = v5 / v60 if v60 > 0 else None
        vt = sum(k[4] for k in m15); sv15 = sum(k[4] * (1 if k[3] > k[0] else -1 if k[3] < k[0] else 0) for k in m15) / vt if vt > 0 else None
        def tb(n):
            b = [bf[t] for t in range(last - (n - 1) * 60, last + 1, 60) if t in bf]
            v = sum(x[1] for x in b); return (sum(x[2] for x in b) / v) if v > 0 and len(b) >= n * 0.8 else None
        def rets(a):
            return [math.log(a[i][3] / a[i - 1][3]) for i in range(1, len(a)) if a[i - 1][3] > 0 and a[i][3] > 0]
        def sd(x): return st.pstdev(x) if len(x) >= 5 else None
        r60 = rets(m60); r10 = rets(rng(last - 10 * 60, last)); r15 = rets(m15); r240 = rets(rng(last - 239 * 60, last))
        s10, s60, s15, s240 = sd(r10), sd(r60), sd(r15), sd(r240)
        vr10_60 = s10 / s60 if s10 and s60 else None
        vr15_240 = s15 / s240 if s15 and s240 else None
        h1 = m60; h4 = rng(last - 239 * 60, last); h24 = rng(last - 1439 * 60, last)
        hi = lambda a: max(k[1] for k in a) if a else None
        lo = lambda a: min(k[2] for k in a) if a else None
        def ret(src, i, n, j):                    # log return over n minutes ending at minute last
            a, b = src.get(last - n * 60), src.get(last)
            return math.log(b[j] / a[j]) if a and b and a[j] > 0 and b[j] > 0 else None
        pr1, pr3 = ret(bf, 0, 1, 0), ret(bf, 0, 3, 0)
        sr1, sr3 = ret(cb, 0, 1, 3), ret(cb, 0, 3, 3)
        bas = (bf[last][0] / p - 1) if last in bf else None
        bb = [bf[t][0] / cb[t][3] - 1 for t in range(last - 59 * 60, last + 1, 60) if t in bf and t in cb]
        bas60 = sum(bb) / len(bb) if len(bb) >= 30 else None
        fk = cb.get(C - 60)
        fin = [(fk[0] + fk[1] + fk[2] + fk[3]) / 4, fk[3], fk[0]] if fk else [None, None, None]
        rows.append([C, p, volR, sv15, tb(5), tb(15), vr10_60, vr15_240, hi(h1), lo(h1), hi(h4), lo(h4), hi(h24), lo(h24),
                     pr1, sr1, pr3, sr3, bas, bas60] + fin)
    def rnd(x):
        if x is None or isinstance(x, int): return x
        return float(f'{x:.7g}')
    res[coin] = [[rnd(v) for v in r] for r in rows]
    print(coin, 'windows', len(rows), 'cb minutes', len(cb), 'perp minutes', len(bf), flush=True)
json.dump({'fields': F, 'coins': res}, gzip.open(OUT, 'wt'), separators=(',', ':'))
print('written', OUT, os.path.getsize(OUT))
