# Edge search, daily, 2026-12-11 00:26 UTC

75,233 markets, 2026-09-11 to 2026-12-09. Picked on the first 60 days, judged on the last 30 (from 2026-11-10). 840 rules tried.

Reference rule: Claude's pick at the trade check: 90¢ to under 95¢, cushion 1.2+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0.2, crowd rule on

- Last 7 days: 140 trades, won 92.9% at 92.3c (edge +0.5), $-0.24 a day at $20, 29% green days
- Last 30 days: 749 trades, won 94.3% at 92.3c (edge +2.0), $7.63 a day at $20, 53% green days
- Last 90 days: 2491 trades, won 95.0% at 92.3c (edge +2.7), $13.03 a day at $20, 68% green days

## Found

- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 1324 trades, won 95.3%, $19.09 a day, 73% green (p 0.0).
- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0, crowd rule on. Holdout: 1224 trades, won 95.3%, $18.04 a day, 73% green (p 0.0).
- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 1191 trades, won 95.3%, $17.26 a day, 70% green (p 0.048).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 615 trades, won 96.7%, $12.76 a day, 77% green (p 0.0).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 800 trades, won 94.6%, $12.12 a day, 70% green (p 0.025).

## Closest that did not pass

- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout gain could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.08).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.08).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.5; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.08).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 2+, margin 0, crowd rule on: holdout result could be luck (p 0.11).
