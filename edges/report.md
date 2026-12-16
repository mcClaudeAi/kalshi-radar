# Edge search, daily, 2026-12-16 03:01 UTC

75,236 markets, 2026-09-16 to 2026-12-14. Picked on the first 60 days, judged on the last 30 (from 2026-11-15). 840 rules tried.

Reference rule: Claude's pick at the trade check: 90¢ to under 95¢, cushion 1.2+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0.2, crowd rule on

- Last 7 days: 163 trades, won 95.7% at 92.4c (edge +3.3), $13.64 a day at $20, 71% green days
- Last 30 days: 733 trades, won 94.4% at 92.3c (edge +2.1), $8.13 a day at $20, 57% green days
- Last 90 days: 2490 trades, won 94.9% at 92.3c (edge +2.6), $12.46 a day at $20, 68% green days

## Found

- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 1468 trades, won 94.6%, $19.55 a day, 73% green (p 0.018).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 559 trades, won 96.6%, $10.58 a day, 73% green (p 0.006).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 92¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 360 trades, won 97.8%, $6.4 a day, 83% green (p 0.018).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 92¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 384 trades, won 97.7%, $6.39 a day, 83% green (p 0.017).

## Closest that did not pass

- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.05).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout gain could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.08).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -2, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.08).
