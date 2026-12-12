# Edge search, daily, 2026-12-12 00:41 UTC

75,170 markets, 2026-09-12 to 2026-12-10. Picked on the first 60 days, judged on the last 30 (from 2026-11-11). 840 rules tried.

Reference rule: Claude's pick at the trade check: 90¢ to under 95¢, cushion 1.2+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0.2, crowd rule on

- Last 7 days: 135 trades, won 94.1% at 92.3c (edge +1.8), $4.86 a day at $20, 43% green days
- Last 30 days: 742 trades, won 94.2% at 92.3c (edge +1.9), $7.29 a day at $20, 53% green days
- Last 90 days: 2484 trades, won 95.0% at 92.3c (edge +2.7), $12.93 a day at $20, 68% green days

## Found

- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 1304 trades, won 95.2%, $17.48 a day, 73% green (p 0.003).
- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0, crowd rule on. Holdout: 1201 trades, won 95.2%, $16.3 a day, 73% green (p 0.008).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 781 trades, won 94.6%, $11.89 a day, 70% green (p 0.03).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 601 trades, won 96.5%, $11.43 a day, 73% green (p 0.0).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 521 trades, won 96.5%, $10.12 a day, 77% green (p 0.003).

## Closest that did not pass

- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout gain could be luck (p 0.07).
- Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout gain could be luck (p 0.09).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.11).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.11).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7: holdout result could be luck (p 0.16).
