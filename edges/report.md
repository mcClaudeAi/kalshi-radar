# Edge search, daily, 2026-12-12 23:15 UTC

75,188 markets, 2026-09-13 to 2026-12-11. Picked on the first 60 days, judged on the last 30 (from 2026-11-12). 840 rules tried.

Reference rule: Claude's pick at the trade check: 90¢ to under 95¢, cushion 1.2+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0.2, crowd rule on

- Last 7 days: 133 trades, won 93.2% at 92.3c (edge +0.9), $1.25 a day at $20, 43% green days
- Last 30 days: 726 trades, won 93.9% at 92.3c (edge +1.7), $5.78 a day at $20, 53% green days
- Last 90 days: 2493 trades, won 95.0% at 92.3c (edge +2.7), $12.83 a day at $20, 68% green days

## Found

- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 1450 trades, won 94.3%, $16.87 a day, 70% green (p 0.021).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 814 trades, won 94.6%, $11.88 a day, 67% green (p 0.03).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 721 trades, won 94.5%, $10.09 a day, 70% green (p 0.044).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 596 trades, won 96.1%, $9.8 a day, 70% green (p 0.032).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 517 trades, won 96.3%, $9.21 a day, 73% green (p 0.025).

## Closest that did not pass

- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout gain could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -2, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.06).
