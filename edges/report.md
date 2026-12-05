# Edge search, daily, 2026-12-05 16:29 UTC

75,151 markets, 2026-09-06 to 2026-12-04. Picked on the first 60 days, judged on the last 30 (from 2026-11-05). 840 rules tried.

Reference rule: Claude's pick at the trade check: 90¢ to under 95¢, cushion 1.2+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0.2, crowd rule on

- Last 7 days: 166 trades, won 94.0% at 92.4c (edge +1.6), $5.3 a day at $20, 57% green days
- Last 30 days: 800 trades, won 94.8% at 92.3c (edge +2.5), $10.95 a day at $20, 63% green days
- Last 90 days: 2565 trades, won 95.2% at 92.3c (edge +2.9), $14.26 a day at $20, 71% green days

## Found

- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 1393 trades, won 95.3%, $20.22 a day, 70% green (p 0.028).
- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0, crowd rule on. Holdout: 1297 trades, won 95.4%, $19.25 a day, 73% green (p 0.006).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 596 trades, won 96.1%, $9.65 a day, 73% green (p 0.003).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 603 trades, won 95.9%, $8.88 a day, 73% green (p 0.049).

## Closest that did not pass

- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.15).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.29).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.29).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.39).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on: holdout gain could be luck (p 0.41); worse worst day.
