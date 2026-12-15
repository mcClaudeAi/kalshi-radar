# MC 2026-12-15 minute data for seven ideas tested against the paper rules (book depth and resting orders come from the tracker
# itself; this covers the other five). Coinbase spot minutes with high, low and volume (the coin's own volume and the day's levels),
# and Binance USD-M perpetual minutes with taker-buy volume (who was pushing, and whether the perp moved before spot). Binance
# comes from its public archive (data.binance.vision, one zip a day); the live API refuses US addresses, so the last day or so
# may be missing. Public market data only, no keys.
# Usage: python3 feat.py COIN START_DATE END_DATE OUT_DIR   (dates YYYY-MM-DD, UTC)
import sys, json, gzip, time, io, zipfile, urllib.request, datetime as dt

COIN, D0, D1, OUT = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
t0 = int(dt.datetime.fromisoformat(D0).replace(tzinfo=dt.timezone.utc).timestamp())
t1 = int(dt.datetime.fromisoformat(D1).replace(tzinfo=dt.timezone.utc).timestamp()) + 86400
UA = {'user-agent': 'kalshi-radar-research', 'accept': 'application/json'}

def get(url, tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as e:
            if e.code in (404, 403, 451): return e.code, b''
            time.sleep(1 + i)
        except Exception:
            time.sleep(1 + i)
    return 0, b''

# Coinbase: Advanced Trade public candles, 300 a call; the exchange list if that refuses
cb, ok, bad = {}, 0, 0
for s in range(t0, t1, 300 * 60):
    e = min(t1, s + 299 * 60)
    st, b = get(f'https://api.coinbase.com/api/v3/brokerage/market/products/{COIN}-USD/candles?start={s}&end={e}&granularity=ONE_MINUTE')
    rows = None
    if st == 200:
        try: rows = [[int(k['start']), float(k['open']), float(k['high']), float(k['low']), float(k['close']), float(k['volume'])] for k in json.loads(b).get('candles', [])]
        except Exception: rows = None
    if rows is None:
        st, b = get(f'https://api.exchange.coinbase.com/products/{COIN}-USD/candles?granularity=60&start={dt.datetime.utcfromtimestamp(s).isoformat()}Z&end={dt.datetime.utcfromtimestamp(e).isoformat()}Z')
        if st == 200:
            try: rows = [[int(k[0]), float(k[3]), float(k[2]), float(k[1]), float(k[4]), float(k[5])] for k in json.loads(b)]
            except Exception: rows = None
    if rows is None: bad += 1
    else:
        ok += 1
        for r in rows:
            if r[4] > 0: cb[r[0]] = r[1:]
    time.sleep(0.12)
print(COIN, 'coinbase minutes', len(cb), 'pulls ok', ok, 'failed', bad, flush=True)

# Binance USD-M perpetual, daily archive zips: open_time, o, h, l, c, volume, close_time, quote_vol, trades, taker_buy_base, ...
bf, days_ok, days_bad = {}, 0, 0
sym = COIN + 'USDT'
d = dt.date.fromisoformat(D0)
while d <= dt.date.fromisoformat(D1):
    st, b = get(f'https://data.binance.vision/data/futures/um/daily/klines/{sym}/1m/{sym}-1m-{d.isoformat()}.zip')
    if st == 200 and b:
        try:
            z = zipfile.ZipFile(io.BytesIO(b))
            for line in z.read(z.namelist()[0]).decode().splitlines():
                p = line.split(',')
                if not p[0].isdigit(): continue
                ts = int(p[0]) // 1000
                if ts > 1e11: ts //= 1000  # some archives are in microseconds
                bf[ts] = [float(p[4]), float(p[5]), float(p[9])]
            days_ok += 1
        except Exception:
            days_bad += 1
    else:
        days_bad += 1
    d += dt.timedelta(days=1)
print(COIN, 'binance perp minutes', len(bf), 'days ok', days_ok, 'missing', days_bad, flush=True)

ks = sorted(cb)
kb = sorted(bf)
out = {'coin': COIN, 'cb_t': ks, 'cb': [cb[k] for k in ks], 'bf_t': kb, 'bf': [bf[k] for k in kb]}
with gzip.open(f'{OUT}/{COIN}.json.gz', 'wt') as f: json.dump(out, f, separators=(',', ':'))
print(COIN, 'written', flush=True)
