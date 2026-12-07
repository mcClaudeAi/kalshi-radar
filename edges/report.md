# Edge search, daily, 2026-12-07 20:55 UTC

75,153 markets, 2026-09-08 to 2026-12-06. Picked on the first 60 days, judged on the last 30 (from 2026-11-07). 840 rules tried.

Reference rule: Claude's pick at the trade check: 90¢ to under 95¢, cushion 1.2+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0.2, crowd rule on

- Last 7 days: 161 trades, won 92.5% at 92.3c (edge +0.2), $-1.58 a day at $20, 43% green days
- Last 30 days: 785 trades, won 94.8% at 92.3c (edge +2.5), $11.0 a day at $20, 63% green days
- Last 90 days: 2560 trades, won 95.0% at 92.3c (edge +2.7), $13.47 a day at $20, 70% green days

## Found

- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 1381 trades, won 95.4%, $21.37 a day, 73% green (p 0.005).
- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0, crowd rule on. Holdout: 1285 trades, won 95.5%, $20.42 a day, 77% green (p 0.0).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 596 trades, won 96.6%, $11.96 a day, 77% green (p 0.0).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 831 trades, won 94.5%, $11.68 a day, 67% green (p 0.027).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 604 trades, won 96.2%, $10.5 a day, 77% green (p 0.003).

## Closest that did not pass

- Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout gain could be luck (p 0.05).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.10).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.13).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.13).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.14).
