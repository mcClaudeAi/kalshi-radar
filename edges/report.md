# Edge search, daily, 2026-12-03 09:15 UTC

75,219 markets, 2026-09-04 to 2026-12-02. Picked on the first 60 days, judged on the last 30 (from 2026-11-03). 840 rules tried.

Reference rule: Claude's pick at the trade check: 90¢ to under 95¢, cushion 1.2+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0.2, crowd rule on

- Last 7 days: 168 trades, won 92.3% at 92.2c (edge +0.0), $-2.61 a day at $20, 57% green days
- Last 30 days: 811 trades, won 94.7% at 92.3c (edge +2.4), $10.64 a day at $20, 63% green days
- Last 90 days: 2566 trades, won 95.2% at 92.3c (edge +2.9), $14.26 a day at $20, 71% green days

## Found

- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0, crowd rule on. Holdout: 1307 trades, won 95.2%, $17.41 a day, 73% green (p 0.036).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 601 trades, won 95.8%, $8.37 a day, 70% green (p 0.021).

## Closest that did not pass

- Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout gain could be luck (p 0.07).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1.5+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.10).
- Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.10).
- Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout gain could be luck (p 0.43).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.51).
