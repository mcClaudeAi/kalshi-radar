# What's new

<!-- Format, read by the Release notes page: "## version (date): title", one summary line, then bullets tagged [new], [improved] or [fixed]. -->

## 1.3.459 (2027-01-02)

- Wording on the price stream test. Nothing changes on your copy.

## 1.3.458 (2027-01-02)

- The settlement index shown in the last minute before a close was cut off 4 seconds after each connect and had to start again. It now stays connected.

## 1.3.457 (2027-01-02)

- Groundwork for a live price stream from Kalshi, being tested on one dashboard first. It only listens and keeps score; no buy or sell uses it. Nothing changes on your copy.

## 1.3.456 (2027-01-02)

- New setting on Paper and Live settings, right under "Strong pick: size up by": "Strongest pick (cushion 2 and up): size up by". It gives the best group its own percent, in place of the one above. At 0 those picks keep using the one above.
- Paper starts at 50. Live starts at 0, so live sizes do not change until you set it.

## 1.3.455 (2027-01-01)

- Claude's pick is now called Prime pick, everywhere: tiles, Trades, Analytics, Labs, rule sheets, settings, alerts and older records. Only the name changed. What it buys, your settings and your history are the same.

## 1.3.454 (2026-12-31)

- The faster early sells test no longer makes any Kalshi request of its own. It rides the 10-second looks Full Signal already makes and reads the same quote, so it cannot add to Kalshi asking an account to slow down.

## 1.3.453 (2026-12-31)

- A test of faster early sells, with nothing sold. While Main holds a trade, the low-end and high-end sells are also checked every 10 seconds, and each time the faster look would have sold it is written down with the price. Home (Live) has a new fold, "Faster early sells", that scores them once the market settles: how many would have lost if held, and the money against holding and against what the account really did.
- The real sells are unchanged. This is to find out whether looking faster would save money before any sale depends on it.

## 1.3.452 (2026-12-31)

- New setting right under the holiday cushion: "On a holiday you trade, side rules need that cushion too". On, Market sweep, BTC catch-up and a Price held near miss need the holiday cushion on a holiday you have chosen to trade. The other side rules already ask for 1.8 or more.
- Paper starts with it on. Live starts with it off, and on a holiday you sit out nothing changes: side rules still do not buy.

## 1.3.451 (2026-12-31)

- Passed trades, One setting away: a pass priced over your maximum price that had also failed one other rule was counted under that rule alone. It now counts under Two or more rules, so each row is only what loosening that one setting would really have bought.
- The section now says plainly that it counts passes the account made, so a row with no losses is not proof the rule never saves one.

## 1.3.450 (2026-12-31)

- Home, Passed trades: in a narrow Today box the tables ran a few pixels past the edge. They scroll inside the box now.

## 1.3.449 (2026-12-31)

- Home, "Passed, if taken" is now "Passed trades" and is laid out by the question it answers: One setting away (what loosening a single setting would have added), Two or more rules (no single setting would have bought these), and If every pass had been bought (every rule ignored).
- The fold's line reads: how many were passed today, how many were one setting away and what they were worth, and the buy-everything figure under its own name.

## 1.3.448 (2026-12-31)

- Live Home, "Passed, if taken", today: now walked in order as the account could really have run it. A pass only counts if the day was not already at its daily loss stop, its profit target, the all-accounts target or the give-back stop, the window still had room, and the cash was there. The fold says how many were left out and why, and when the day stopped.
- The 7 and 30 day columns and the rows by rule still add up every pass.

## 1.3.447 (2026-12-31)

- New settings group on Paper and Live settings: Yes and no buys. Two settings to start: the least cushion for a NO buy and the least cushion for a YES buy, at the trade check. Each works on top of the least cushion and the by-coin cushion.
- Why: NO buys (a coin under its target) have lost more often than YES buys at the same cushion. Tested at 1.4 for NO. No YES bar helped.
- Paper starts with the NO cushion at 1.4 and re-books its past trades. Live starts with both off, so nothing changes on live until you set it.

## 1.3.446 (2026-12-31)

- Analytics figures, reworked: four lead boxes (win rate against what your prices need, result a trade, profit factor, max drawdown), then the rest grouped as Edge, Pace, Swings and Account, most important first.
- New figures: average buy price, what one full loss costs in wins, profit a day, trades a day, how far the total is off its peak now, the biggest single loss, and (live, all accounts) the return on the money put in.

## 1.3.445 (2026-12-31)

- Analytics, the bar under the big number: it now says what it is. Your win rate on the left, the win rate you need on the tick, and the gap in points, drawn on the part of the scale that matters.
- Live break-even on Analytics was worked out from the size of the average win against the average loss, which read 72% on a week whose few losses were small early sales. It now uses the prices you paid plus Kalshi's fee, the same figure as Home.
- Analytics on a wide screen: two bar charts in the space under it, profit by day and profit by rule.

## 1.3.444 (2026-12-31)

- Paper Home: today's High could read above today's result on a day with no losses. A market that closed at exactly midnight was counted in the High and the line under it but not in the day's total. It belongs to the day before, and both now leave it there.

## 1.3.443 (2026-12-30)

- Phone: the After taxes pickers under Kalshi cash were two tall rows. They share one compact row now.

## 1.3.442 (2026-12-30)

- Home on a laptop screen: the rule tiles in the Today box were squeezed to four a row, breaking names mid word and running the count into the result. A tile now keeps a minimum width and the box drops to three or two a row when it is narrow. Wide screens are unchanged.
- Live Home, three new figures above Filled, Price vs paper and Daily stop: your average buy price (last 7 days, today and 30 days, with the win rate that price needs), wins in a row with the last loss, and how far the account is off its best settled total with the deepest it has been.

## 1.3.441 (2026-12-30)

- Live Home on a wide screen: with trades open or settling, the lines under Kalshi cash pushed the account tiles into one narrow column and stretched the box. Those lines wrap under the cash now and the tiles keep their columns.

## 1.3.440 (2026-12-30)

- The reading box on a coin's chart now spells out both early sells in full. Low: the cushion for the time left under your bar while Kalshi still pays your set price or more. High: Kalshi at 98.5¢+ with the cushion under your bar. A new row shows what Kalshi pays for your side right now.

## 1.3.439 (2026-12-30)

- Live Home on a wide screen: with After taxes picked, the line dropped to the bottom of the box and left a gap under the cash. It sits right under the cash now.

## 1.3.438 (2026-12-30)

- Live Home: an "After taxes" dropdown under Kalshi cash. Pick Florida (no state income tax) or Pennsylvania (3.07%) and a federal rate, and it shows your total after an estimated tax on this year's settled profit across every account. Off until you pick a state; the choice is kept on your device. An estimate for planning, not tax advice.

## 1.3.437 (2026-12-30)

- Home: a long rule name on a tile ("Claude's pick, late") was cut off at the tile's edge. It wraps to a second line now.

## 1.3.436 (2026-12-30)

- Live Home: while trades are open, a smaller line under Kalshi cash shows the total with the open trades added back at cost, and how much is in how many markets. It disappears when nothing is open.

## 1.3.435 (2026-12-30)

- Compare settings with a friend now covers everything. Added to the rules already compared: by hand only, the cash floor, how many sub accounts each side has, every sub account's size, daily loss stop, cash floor and playbook, the profit vault's sweep rule, and each rule a sub account sets differently from its own Main (these used to be listed as "not compared").
- Values read plainly: holidays and coins as a list, per coin cushions as "ETH 1.4, HYPE 1.6", and "none" where a list was never saved. The early sell and lead rules have their own card instead of "Other".
- The top line says how many settings were checked in all, so a short sheet means few differences, not few checks.

## 1.3.434 (2026-12-30)

- Live Home, the chips at the top: one tidy line. "Real money on Kalshi" and the "Full Signal picks on" chip are gone, and the list of every account's name is now a count ("8 of 9 accounts trading") with the names in its tooltip.

## 1.3.433 (2026-12-30)

- Home, Today box: every rule now has its own colour and its own small mark, the same on its tile, the share bar, the Rule column in Trades, the rule's sheet and its settings group. Claude's pick late, Strong cushion, Market sweep and Late lock were all greens and teals before.
- Rule tiles: a coloured spine, a won and lost bar under the count, and a plain "No buys yet" on a rule that has not bought today.
- The "expected" line is now just the figure. The source and count after it ("· live replay (13)", "· log (28)") are gone from the tile; they are still in the tooltip and on the rule's sheet. A figure resting on fewer than 30 trades is dimmer.
- The day's result is drawn under the big number as it was made, one step per settled trade.
- Display only. No change to buying or selling.

## 1.3.432 (2026-12-29)

- Live side rules wait for their turn. Only one rule can look for a live buy at a time, and Late lock, Price held, Market sweep, Strong cushion, Early pick and BTC catch-up used to give up their minute when another rule was looking. They now wait up to 5 seconds, then look with the price and time as they are after the wait, and buy only if their settings still hold.
- If the other look is still running after 5 seconds, the rule skips that minute and the card says so.

## 1.3.431 (2026-12-29)

- Open trade cards: the size and price on top, the mark on the chart and paper's payout now show what was really bought. When a later rule bought, they kept the trade check's price. A market nobody bought says "at the trade check".
- When paper buys by a side rule and live does not, the card says why, or that the rule is off for live.
- A trade on the other side from the card is named (YES or NO) and its payout is no longer the wrong way round. A live-only trade no longer shows a paper payout.
- A later buy that paper passed on no longer reads "Paper took it".
- After the close, Win chance says "too close" when the card says Too close to call, and Margin uses the last-minute average.
- Shorter reasons, and "All 8 accounts" in place of every name.
- The tracker keeps a note when a side rule loses its live look because another rule's look was still running. Nothing about buying has changed.

## 1.3.430 (2026-12-29)

- Price held has a new switch, "Skip near-straight paths", in its group on Paper settings and Live settings. On, it leaves a coin alone when its path at the trade check read 0.7 or more, as Claude's pick does. On for paper. Live starts with it off.
- On four months of minute prices: Price held as it was, 923 buys, 5 lost; with the switch on, 563 buys, 2 lost; with the cushion at the second look at 1.8 as well, 529 buys, 1 lost.

## 1.3.429 (2026-12-29)

- BTC catch-up has three new settings, in its group on Paper settings and Live settings:
  - Look every 10 seconds. The rule looks only while 8.5 to 7.5 minutes are left; this looks six times in that minute, where before it was once, on whatever second the tracker's minute fell. On for paper. Live starts with it off.
  - Least cushion at the second look (0.7). With the wait on, BTC itself must be this far clear two minutes later.
  - Weakest other coin at the second look (80c). With the wait on, the cheapest of the other eight coins must cost this or more on BTC's side.
- On four months of minute prices with the wait on: one look, about 180 buys, 92 to 94% won; all three settings, 224 buys, 96.9% won.
- The log keeps both the 10-second pick and the minute's own pick, so the card can show either rule. Picks logged before this version do not have the two new readings and are left out while those checks are on.

## 1.3.428 (2026-12-29)

- Live account: the trades table has a Rule column naming what bought each trade (Claude's pick, Market sweep, Strong cushion and so on), in the rule's colour. On a phone it is a small line under the coin.
- A sub account's trades now carry the rule that bought them, so its rows and details name the right one.

## 1.3.427 (2026-12-29)

- Live trades: the details under a trade no longer have a row headed "Full Signal" unless Full Signal bought it. On other trades the same log of looks is headed "Looks log" and says it did not buy that one.
- Home: on an account tile, today's result no longer touches the right edge when the cash figure is long.

## 1.3.426 (2026-12-29)

- Home, live: the BTC catch-up tile has its border, dot and colour back.

## 1.3.425 (2026-12-29)

- With more than one account, the red Live button shows today's result across all of them. It showed Main's alone.
- Live account: the cash, today and all-time figures on top are every account added up, with Main's own figure under each.

## 1.3.424 (2026-12-29)

- Analytics, live: the Equity chart has a faint dotted line showing the same trades with today's settings, leaving out the ones they would now pass on. Hover reads its value beside the real total.

## 1.3.423 (2026-12-29)

- Home: the sheet that opens from a rule tile has a new look. The rule's colour heads it, the picture is larger with the buy zone lit, and Today shows bought, won, result and expected as four figures.

## 1.3.422 (2026-12-29)

- Analytics: the "Every trade" list is 10 to a page with back and forward buttons, in place of 50 rows and a "Show more" button.

## 1.3.421 (2026-12-28)

- Home on a phone and tablet: the Today box has the same look as the wide screen. The result is lit, rules that traded today glow in their own colour and the rest are quiet. Sizes and layout are unchanged.

## 1.3.420 (2026-12-28)

- Home on a wide screen: a tile's result no longer runs past the edge of its box. It sits beside the count, with the won and lost line under it.
- Home on a wide screen: the Today box has more depth. The day's result is larger and lit, rules that traded today glow in their own colour and the ones that have not are quiet. Same layout.

## 1.3.419 (2026-12-28)

- A coin passed at the trade check because its price was over your ceiling now shows in the passed list with the price and the ceiling. It was dropped with no note before.
- Early pick: its sheet has a new "What it saw at its looks" section listing each look before the trade check, with the price, the cushion and why it was not a pick.

## 1.3.418 (2026-12-28)

- Trades: an automatic sale now says when it sold, how long before the close, and which rule sold it. It used to say "at the 10-minute mark, because the trend ran against the bet" for every one. The replay chart marks the sale too.

## 1.3.417 (2026-12-28)

- Open trades: after an early sale the card now says when it sold, the average price across accounts, the result, and what Kalshi pays now. Cards with nothing to show no longer have an empty box. Accounts that sold show their result in the table instead of "if it wins" amounts.

## 1.3.416 (2026-12-28)

- Sub accounts no longer say "checking cash..." every time the tracker comes back from being idle. When each balance was last read is now remembered, and the label only shows when a balance really has gone unread. This also cuts the balance calls to Kalshi after a restart from three an account to one.

## 1.3.415 (2026-12-28)

- Fixed: a trade paper passed on could show an early sale and a loss although paper never held it. Passed trades now show how the market ended. Paper's balance never counted these and does not change.

## 1.3.414 (2026-12-28)

- Sell when Kalshi lags: the sale now reads the order book right before it sends the order, instead of using the price from the start of that minute. It sells down to 3 cents under that price, never under your own setting, and tries once more if nobody takes it. Sub accounts can now retry too (their order number used to repeat). Paper uses the same fresh price.

## 1.3.413 (2026-12-28)

- Open trades: a new "Early sell" meter on each held trade's card shows how close it is to selling early, on the low side (Sell when Kalshi lags) and the high side (Sell early at 99¢+). It shows only for the early sells you have switched on, and says so when a sale was tried and nobody took it.

## 1.3.412 (2026-12-28)

- Passed, if taken: "Two or more rules" now opens to show the exact mixes of rules that stopped each trade (today, 7 and 30 days), and how often each rule was one of them.

## 1.3.411 (2026-12-28)

- BTC catch-up: new setting "wait 2 minutes, buy if the price held", off by default, on both settings pages. On, nothing is bought when the rule first fires; about two minutes later it buys only if the price is the same or higher. On paper it re-reads the whole record, so the card and the paper balance follow the setting.
- The BTC catch-up log now takes the second look on every pick whether the setting is on or not.

## 1.3.410 (2026-12-28)

- Home on a wide screen: the top card is laid out in two bands (cash with the account chips beside it, then Today across the full width with the rule tiles four across), which removes the empty space on the left.

## 1.3.409 (2026-12-28)

- The replay under a live trade shows the cushion read at the live buy, matching the chips above it.

## 1.3.408 (2026-12-28)

- Fixed: the replay under a live trade marked paper's reading at the trade check ("passed at") even when live bought later on a side rule. It now marks the live buy at its own time and price.

## 1.3.407 (2026-12-27)

- Fixed: Paper settings showed the Price held and Late lock number settings but never saved them ("Nothing changed"). They save now.

## 1.3.406 (2026-12-27)

- Price held: new setting "near misses, from cushion", off by default, on both settings pages. Set, Price held also takes a coin under its own cushion bar when the trade check passed on it only for a near-straight path or a price over the maximum, and it cleared the account's own cushion, likely line and lead rules. The price must still hold at the second look.
- The Price held log now writes these readings down whether the setting is on or not, and its sheet shows the count.

## 1.3.405 (Dec 27, 2026): Market sweep skips a coin that swung hard against
- [new] Market sweep: skip a coin that swung this far against (moves), on Paper and Live settings, set to 2. A sweep buys the other leaders without testing each coin; it now leaves out one that was 2 usual moves or more on the wrong side of its target in the half hour before the check. That was the reading on the one loss in 241 paper sweep buys.

## 1.3.404 (Dec 27, 2026): Tap a live tile to see what the rule does
- [new] Each tile on Live's Today row opens a short sheet: what the rule buys, a picture of the 15-minute window showing the minutes and prices it buys in, its three main bars at your settings, today's count, and a button to its settings. One screen on a phone, no scrolling.

## 1.3.403 (Dec 27, 2026): Side rules name themselves everywhere
- [fixed] An audit of Early pick, Price held and Late lock found four places a buy did not say which rule made it. A buy notification now names the rule (it said "later buy" for every side rule but Full Signal). A sub account's side-rule buys are tagged with their rule in Analytics. The Early pick, Price held and Late lock tiles now add up every account, not Main alone. And a market paper bought through a side rule says so on its Home card, where it read "Skipped by Claude's pick".

## 1.3.402 (Dec 27, 2026): Clearer cushion and Strong pick tags
- [fixed] A cushion right at one of your bars now shows two decimals, so 1.79 against a bar of 1.8 no longer reads as 1.8.
- [improved] A pick that is strong on its cushion but was read from a backup exchange, or whose lead was all new, is tagged "Strong on cushion" in amber with the reason, not as a plain Strong pick.

## 1.3.401 (Dec 27, 2026): Late lock reads prices more gently
- [fixed] Late lock asked Coinbase for all nine coins back to back and some requests were refused as too many. They are now spaced a quarter second apart.

## 1.3.400 (Dec 27, 2026): Late lock, a new side rule
- [new] Late lock: with 7 to 4 minutes left, buys a coin priced 95¢ to 99¢ that is a long way clear of its target for the time left, while the other coins are on average well clear the same way. From a search of about 250,000 rules on four months of minute prices: 850 buys, none lost, at the default settings.
- [new] Its own card on the Paper Today row, a paper bank switch, and a Late lock group on Paper and Live settings (cushion for the time left, other coins' average cushion, price range, minutes). Live buying is off until you turn it on.

## 1.3.399 (Dec 27, 2026): Price held, dialed in
- [improved] Price held no longer takes a coin that had swung 2 usual moves or more against the bet in the half hour before the trade check. On four months of minute prices that removed half of its losses and made more money: 941 buys, 6 lost.
- [new] Price held: least cushion at the second look, on Paper and Live settings. Off by default. Set to 2 it took the same record to 782 buys, 4 lost, for less profit.
- [improved] The Price held card and its expected win now quote the longer four-month record (99.4%), not the tracker's own 53 days.

## 1.3.398 (Dec 27, 2026): Price held on paper
- [new] Price held can join the paper bank: "Add it to the paper bank" on its card or in its new group in Paper settings, with paper's own least cushion and highest price. It buys only in a market the trade check did not buy, at plain trade size.
- [improved] The Price held group now shows on Paper settings as well as Live settings.

## 1.3.397 (Dec 27, 2026): Less memory, for the restarts
- [fixed] The tracker had been restarting on its own a few times a day. It was running close to Cloudflare's memory limit, and about a tenth of what it held was waste in how paper trades were kept. That waste is gone. Nothing you see changes.

## 1.3.396 (Dec 27, 2026): Price held can buy live
- [new] Price held has its own group in Live settings: Buy Price held (off until you turn it on), least cushion at the trade check (2.0) and its own highest price (99¢). It buys about 100 seconds after the trade check when the price has held or risen, only in an account holding nothing in that market.
- [new] A Price held tile on Live's Today row once it is on, and its buys are tagged in Trades and Analytics.

## 1.3.395 (Dec 26, 2026): Price held, a new side rule on test
- [new] Price held: a card on the Paper Today row. After the trade check it takes a reading with a cushion of 2 or more, looks again about 100 seconds later, and logs a buy only if the price is the same or higher. It only logs for now: not in the paper bank, not bought live.

## 1.3.394 (Dec 26, 2026): If trading was on today starts closed
- [improved] The "If trading was on today" section on Home now starts closed, like Passed, if taken. Its total still shows on the closed line; tap to open it.

## 1.3.393 (Dec 26, 2026): Early pick can be bought bigger
- [new] Early pick: size up by (%), in the Early pick group on Paper and Live settings. Off by default, so early picks keep your plain trade size until you set it.

## 1.3.392 (Dec 26, 2026): Early pick's expected win follows its cushion
- [fixed] The Early pick tile read "expected 99%" whatever cushion it was set to. It now shows the tested figure for your own cushion setting until its log has 8 picks, then the log's.

## 1.3.391 (Dec 26, 2026): Early pick
- [new] Early pick, a new side rule. Before the trade check, with 13 to 11 minutes left, it takes a coin priced 85¢ to 95¢ that is already 2.8 usual moves or more clear of its target, when at least 6 of the other 8 coins lean the same way. On the minute prices from Aug 21 to Dec 19 that won 98 of 99 at a 2.8 cushion. A market it holds is not bought again at the trade check.
- [new] It logs its picks at the real order book from today. Paper always shows its card on the Today card, as a test or in the paper bank. Live shows its tile only once Buy Early picks is on.
- [new] Its own Early pick group in Paper settings and Live settings: least cushion, least and highest price, how many other coins must be on its side, and on Live the Buy Early picks switch. Live is off until you turn it on.

## 1.3.390 (Dec 26, 2026): BTC catch-up has its own settings group
- [improved] Paper settings and Live settings each have a BTC catch-up group. Live: the Buy BTC catch-up switch and its least cushion, which used to sit in two different groups. Paper: the least cushion and the button that puts it in or takes it out of the paper bank. The group shows how each cushion did in testing. No setting changes value.

## 1.3.389 (Dec 26, 2026): Market sweep buys are labeled
- [fixed] In Analytics, a trade bought by Market sweep had no tag saying what bought it. It now says Market sweep, like Claude's pick and the others.

## 1.3.388 (Dec 25, 2026): Skip a wide buy/sell gap
- [new] Trade check: skip a wide buy/sell gap (¢), on Paper and Live. Skips a trade-check buy when Kalshi's buy and sell prices for our side are this far apart or more, the sign of a thin market. From Aug 21 to Dec 19 a gap of 2¢ or more lost 9.6% of the time against 4.6% for the rest. Off (0) until you set it; 2 is the tested setting. Later buys are not changed.
- [new] Passed, if taken has a Wide buy/sell gap row for the trades it skips.

## 1.3.387 (Dec 25, 2026): Pick which holidays to sit out
- [new] Settings, Schedule: under Sit out US holidays there is now a tick box for each holiday, Paper and Live separately. Ticked is sat out, unticked is traded like any other day. Every holiday starts ticked, so an account that sits out holidays today keeps sitting out all of them until you untick one. The choice is by holiday, so it holds for next year's date too.

## 1.3.386 (Dec 25, 2026): Big cushion buys say so
- [improved] A trade bought over your maximum price by "Big cushion: maximum price" was labeled Strong pick, which made its plain size look like a missed size-up. It now says Big cushion, plain size, with what was bet. Only the label changes.

## 1.3.385 (Dec 25, 2026): If trading was on today is back
- [fixed] The "If trading was on today" section on the Today card is back, Paper and Live. It was switched off this afternoon while the restarts were traced, and it was tested to need no extra room in memory.

## 1.3.384 (Dec 25, 2026): Lighter on memory
- [fixed] The tracker kept restarting ("checking cash" and missing coins) because its record of past trades had grown close to Cloudflare's memory limit. It now holds the same record in about a third less memory. No numbers, trades or settings change.

## 1.3.383 (Dec 25, 2026): Back to last night's version
- [fixed] The tracker kept restarting this afternoon. Everything added today is taken out (the "If trading was on today" section and the memory change) while the cause is found. Your settings are not changed.

## 1.3.382 (Dec 25, 2026): Fewer tracker restarts
- [fixed] The tracker could run out of memory and restart, which blanked the scanner and showed "checking cash" on the accounts. Old trade checks now take about a third less memory. Nothing is deleted and no numbers change.

## 1.3.381 (Dec 25, 2026): If trading was on today switched off
- [fixed] The tracker was restarting about once a minute. The new "If trading was on today" section is off while that is looked into.

## 1.3.380 (Dec 25, 2026): If trading was on today fits its card
- [fixed] The 30-day column ran past the edge of the Today card. The table shows whole dollars and a shorter note.

## 1.3.379 (Dec 25, 2026): If trading was on today
- [improved] The Today card section is now called "If trading was on today" and is open from the start. One row each for what your off half hours, holidays and the release blackout would have added, then the whole day with everything on. Each row says what is off (which half hours, which holiday).

## 1.3.378 (Dec 25, 2026): What your off times would have made
- [new] "If you traded your off times" on the Today card, Paper and Live. It shows the total for today, 7 days and 30 days as your settings are, if holidays were on, if your off half hours were on, and if both were on. Tap a row for the extra trades. It replays trade checks and later buys with your current settings, so it changes when they do. It buys nothing.

## 1.3.377 (Dec 24, 2026): Least cushion by coin
- [new] Trade check: least cushion by coin. One box per coin, on Paper and Live separately, blank (off) until you set it. A coin with a number needs at least that cushion at the trade check, on top of the least cushion for every coin. 1.6 for HYPE is the tested use. Later buys and Full Signal picks are not changed.

## 1.3.376 (Dec 24, 2026): Paper says why it sat out
- [fixed] A paper card on a holiday said the time was switched off in your schedule. It now says it is sitting out the holiday, and the cushion that would have let it through. Off half hours say which half hour.

## 1.3.375 (Dec 24, 2026): Readings on the live dot, and the sell line for every account
- [new] Hover the live dot on a chart, or tap it on a phone, to see the cushion and likely line right now beside what they were at the buy, plus the cushion for the minutes left. A tap stays for 12 seconds; tap again to close. It only asks for a reading while it shows.
- [improved] The Sell line under a trade held in several accounts now gives the total for all of them, with what holding pays if it wins or loses, and Main's own figure after it.

## 1.3.374 (Dec 24, 2026): Strong pick label follows your settings
- [fixed] A strong pick with an all-new lead, or one let through without a likely line, was sized up but not labeled Strong pick. The label now follows the same settings as the buy.
- [new] The Strong pick label shows what was bet on a live trade.

## 1.3.373 (Dec 24, 2026): Settings show what you saved
- [fixed] After a save, a settings page could redraw with the old numbers even though the new ones were stored, and saving again said nothing changed. The page now waits for the saved values before it redraws.

## 1.3.372 (Dec 24, 2026): Holidays: still buy strong coins
- [new] On a holiday you sit out, still buy if the cushion is at least. With Sit out US holidays on, the trade check still buys a coin at this cushion or more when it passes every other rule. 1.8 is the tested setting. Off (0) until you set it, on Paper and Live separately. Later buys and Full Signal picks still sit the holiday out.
- [fixed] The Sit out US holidays switch on the Paper page was not saved. It is now.

## 1.3.371 (Dec 23, 2026): Past trades judged on the price drop too
- [fixed] Live Analytics said "still taken" on a trade whose price had dropped before the order went in. Trades from before the price-fell check (Dec 8) are now held to it.
- [improved] A trade whose readings were not kept is still judged on its price, half hour, coin and switches. If those all pass, it says it can't tell.

## 1.3.370 (Dec 23, 2026): Would today's settings take it?
- [new] Live Analytics, Every trade: each past trade now says whether today's settings would skip it, with the reason (cushion, likely line, price, half hour off and so on), or would still take it. Tap a trade for every reason.
- [new] A summary above the list: how many losses and wins today's settings would skip and what that adds up to, with buttons to show only the skipped or only the still-taken trades. It updates when you change a live setting. Buys by hand, the window cap, Protect profit and the daily stops are left out.

## 1.3.369 (Dec 23, 2026): Pay more for a big cushion
- [new] Big cushion: maximum price. A coin over your maximum price can be bought at the trade check, up to this price, when its cushion is 2 or more and it passes every other rule. From Aug 21 to Dec 19, prices of 96.5¢ to 99¢ with a cushion of 2 or more were 424 trades with 2 lost. Off (0) until you set it, on Paper and Live separately. 98.5 is the most it takes.
- [new] Big cushion: least cushion. The cushion those buys need, 2 unless you change it. Under 2 the same prices lost money.
- These buys keep your plain trade size, are never sized up, and go after the cheaper trades in the same window.

## 1.3.368 (Dec 23, 2026): Coinbase readings kept when Coinbase refuses
- [fixed] About one reading in ten still came from a backup exchange because Coinbase refused the request, and a backup reading can differ enough to change a buy (a HYPE trade read "lead held" on Bitstamp and "lead all new" on Coinbase). When Coinbase refuses now, the tracker uses Coinbase's own minutes from its last answer (under 75 seconds old) with Coinbase's price right now, and only goes to Kraken or Bitstamp when it has neither.
- [improved] Just before each trade check the tracker reads all nine coins from Coinbase once, so the check has Coinbase minutes on hand for every coin.
- [improved] The same coin asked twice within two seconds shares one answer, which cuts the number of requests to Coinbase.
- [fixed] Full details on a trade said "waiting for the coin's Coinbase reading" even when the reading came from Kraken or Bitstamp. It names the exchange now.

## 1.3.367 (Dec 23, 2026): Trades by day table fits the phone
- [fixed] On a phone, the Trades by day table on Analytics sat off to the right of its card and ran past the edge of the screen. It now sits inside the card.

## 1.3.366 (Dec 23, 2026): Projection caption moved clear of the high label
- [fixed] On the Analytics equity chart the "projected" caption sat on top of the high label. It now sits at the foot of the projected stretch.

## 1.3.365 (Dec 23, 2026): Projected lines on the Analytics equity chart
- [new] The equity chart on Analytics, paper and live, now runs a quarter further than the record with three dashed lines: trend (the pace of the period shown, carried forward), high and low (about two in three outcomes at that pace land between them). They follow the range and the account or rule you have picked. It is the period's pace carried on, not a forecast.

## 1.3.364 (Dec 23, 2026): Sell when Kalshi lags the coin
- [new] A new settings section, "Sell when Kalshi lags", on Paper and Live. Once a minute after a buy the tracker works out the cushion for the minutes left; if it is under your number while Kalshi still bids at least your price for your side, it sells. Off (0) on paper and live until you set a price. 80¢ and 0.75 are the tested values. Paper can replay it from the first day it is switched on.

## 1.3.363 (Dec 23, 2026): Paper accounts shown one by one
- [new] Under the paper bank on Home, a box for each paper account (Paper Account 1, 2, 3 and so on, as many as paper is set to buy as) with its share of the bank and of today's profit, beside an All box. Paper buys the same trade for every account, so the shares are even.

## 1.3.362 (Dec 23, 2026): Coinbase asked again before a backup exchange is used
- [fixed] At a trade check all nine coins are read at once, and Coinbase was refusing the last few as too many at once. Those coins were then read from Bitstamp, whose cushion can differ enough to pass on a buy Coinbase's prices would have taken; about a third of readings went that way. A refused read is now asked again, up to twice within a second, before another exchange is tried.

## 1.3.361 (Dec 23, 2026): Size up strong later buys
- [new] Setting in The rule: "Strong later buy: size up by (%)". A later Claude's pick, a Full Signal pick or a Strong cushion buy at a cushion of 1.8 or more is bought that much bigger, the way a strong pick is at the trade check. Market sweep and hand buys are not changed. Off (0) on paper and live until you set it.

## 1.3.360 (Dec 23, 2026): Which exchange each reading came from
- [new] Every reading now keeps which exchange its prices came from. When it was not Coinbase, the trade card shows "Prices Kraken backup" (or Bitstamp) with the readings at the buy. A backup exchange's cushion can sit a few tenths off Coinbase's, enough to pass or skip a buy.

## 1.3.359 (Dec 22, 2026): Buy an all-new lead when the price is high enough
- [new] Two settings under "Trade check: pass a lead that is all new": "New lead: buy anyway at this price or more" and "New lead: likely line those buys need". With the first set, an all-new lead is bought when its price is at least that much; the second adds a likely-line bar for those buys. Both off (0) on paper and live until you set them. 92 and 0.9 are the tested values.

## 1.3.358 (Dec 22, 2026): Live stats on Home by 7 days, 30 days and all time
- [improved] The stats under the Live board on Home now show three rows: 7 days, 30 days and all time, each with win rate, won and lost, average trade and profit. Filled, price vs paper and the daily stop sit under them as before.

## 1.3.357 (Dec 22, 2026): No readings from a frozen backup price
- [fixed] When Coinbase did not answer and Kraken or Bitstamp stood in, a coin that had not traded there for minutes was read at its last, frozen price, which could show a wide cushion on a coin sitting close to its target. Minutes with no trades are now left out, and a backup exchange with no trade in 6 minutes gives no reading, so nothing is bought on it.

## 1.3.356 (Dec 22, 2026): "Tracker is not answering" shown far less
- [fixed] The notice flashed whenever you came back to the app after 45 seconds away, before the first new read could land. It now waits.
- [fixed] On a slow connection the page asked for the large read again every 4 seconds until one came back, which stalled the small reads and brought the notice up. One large read at a time now, and a read that hangs gives up after 20 seconds.

## 1.3.355 (Dec 22, 2026): Trade check can skip the likely line at a high cushion
- [new] Setting in The rule: "Trade check: no likely line needed at a cushion of". At or over that cushion the trade check stops asking for the likely line; every other rule still applies. Off (0) on paper and live until you set it. 2 is the tested value.

## 1.3.354 (Dec 22, 2026): Later-buy replay reads the cushion
- [fixed] The later-buy expected win % still showed the old 30-day count because live's rows came through without their cushion.

## 1.3.353 (Dec 22, 2026): Later-buy expected win % follows your cushion
- [improved] The expected win % on the Claude's pick, late tile now replays your later buys at today's later-buy cushion and price band, so raising the cushion shows right away. It used to count the last 30 days whatever bars those buys were taken under.

## 1.3.352 (Dec 21, 2026): price history for the metals research

- [improved] The research pass-through can also read Pyth's public price history, which Kalshi's gold and silver markets settle on. Still read-only.

## 1.3.351 (Dec 21, 2026): market-data reads for research

- [new] A read-only pass-through for Kalshi's public market data (series, markets and their price history), for signed-in viewers, so other 15-minute markets can be studied. It places nothing and reads no account.

## 1.3.350 (Dec 21, 2026): sell early when the price is ahead of the cushion

- [new] Sell early at 99¢+ if the cushion is under (Paper and Live settings, The rule). Off (0) on every account until you set it. About 5 minutes before the close, a market you hold that is priced 99¢ or more while the coin sits under that many usual moves from its target is sold for a cent or two under full value. In four months of markets that case still lost about 1 time in 25.
- [improved] The tracker now keeps each 99¢+ market's cushion at that 5-minute look, so paper can replay the early sell from today on. Trades before today have no such reading and are not replayed.

## 1.3.349 (Dec 21, 2026): trend card in a trade's replay

- [fixed] On the web, opening a trade from the Strong cushion, Full Signal, BTC catch-up or Market sweep box showed the trend card one letter wide and thousands of pixels tall. The card now fits its box, with its four figures under the text when there is no room beside it.

## 1.3.348 (Dec 21, 2026): timer on the right

- [improved] On the web, the next trade check timer sits on the right of the top box, beside the chips, and no longer drops to its own row.

## 1.3.347 (Dec 21, 2026): strong picks

- [new] A bought trade's box now says Strong pick when its readings passed the rule with a cushion of 1.8 or more. Trade-check buys like that went 108 of 108 on the live and paper records through Dec 21. It is a label only and changes nothing about what is bought.
- [new] Strong pick: size up by (%), in Paper and Live settings, off (0) until you set it. A strong pick at the trade check is bought that much bigger. It still has to fit your size limit, Protect profit, the cash floor and the daily stop.
- [improved] The price-source row ("Prices live from Coinbase") moved from the top of Home into the Live board, above the timer bar.

## 1.3.346 (Dec 20, 2026): live export names the rule behind each buy

- [improved] The live export now says which rule made each buy (trade check, later buy, Strong cushion, Full Signal, Market sweep, BTC catch-up or by hand).

## 1.3.345 (Dec 20, 2026): a paged box can always be closed

- [fixed] On a phone, a long box split into pages could come out taller than the screen, with its page bar on the bottom edge and Close out of reach. Pages are measured properly now, the box is kept to the part of the screen that is showing, and a paged box has a close mark in its top corner.

## 1.3.344 (Dec 20, 2026): later sweep buys can skip coins

- [new] Market sweep, later in the window: skip these coins (Paper and Live settings, each account its own). A lit coin is not bought by a later sweep buy; the trade check's sweep buys are not affected.
- [improved] HYPE, NEAR and ZEC start skipped on every account, yours included, until you save your own list. Every later sweep loss at 91.5c and up since Nov 17 was on one of those three (45 of 48, a small loss overall); the other six coins went 80 of 80. Unlight them and save to go back to all nine.

## 1.3.343 (Dec 20, 2026): balance reads a little further apart

- [improved] Balance reads are now 1.4 seconds apart (was 1.1). At 1.1 Kalshi still refused a few when one read arrived late and the next early.

## 1.3.342 (Dec 20, 2026): balance reads take turns

- [fixed] "Kalshi asked to slow down, balance kept" kept filling the problems list. Kalshi allows one balance read a second across all accounts, and the tracker was asking for up to three per account at the same moment. Balance reads now go one at a time, just over a second apart, so they are answered instead of refused and balances are current sooner after a fill or a payout.
- [fixed] After a refused read of an account's cash pools, the old split could be kept for up to 10 minutes. It is now asked again on the next read.

## 1.3.341 (Dec 20, 2026): a record of Kalshi's "slow down" answers

- [new] When Kalshi turns a request away, the tracker now keeps what Kalshi said and what else was being asked in that moment, so the cause can be found. Nothing about trading changes.

## 1.3.340 (Dec 20, 2026): live export of passed orders

- [new] The live export can list the orders live passed on, each with its reason and how the market settled. Add all=skips to the export address. The normal export is unchanged.

## 1.3.339 (Dec 20, 2026): paper export with skipped trades

- [new] The paper export can include the trades the paper bank passed over or bought smaller, each with the reason (protect profit, window cap, a daily stop, schedule). Add all=1 to the export address. The normal export is unchanged.

## 1.3.338 (Dec 20, 2026): off half hour cushion keeps its decimals

- [fixed] The new off half hour cushion saved 1.6 as 2: it was being rounded to a whole number. It keeps two decimals now. If you entered it before this update, enter it again.

## 1.3.337 (Dec 20, 2026): strong coins can still be bought in an off half hour

- [new] Schedule setting "In an off half hour, still buy if the cushion is at least" (paper and live, 0 = off to start). An off half hour normally buys nothing; with a cushion set, the trade check there buys only coins at least that many usual moves clear and passes the rest. Over 35 days the off half hours hid 57 trade-check buys: the 40 under a 1.6 cushion lost 4 times, the 17 at 1.6 or more all won. Later buys, Full Signal, Market sweep, Strong cushion and BTC catch-up still sit out, and holidays stay off.

## 1.3.336 (Dec 20, 2026): half-cent sweep price shown as saved, add-ons recalculate the paper bank

- [fixed] A Market sweep least price of 91.5¢ saved and was used as 91.5¢, but the Market sweep card rounded it and showed 92¢. The card, its notes and the expected win line now show the price as saved.
- [fixed] Adding BTC catch-up or Strong cushion to the paper bank changed nothing until its next pick, because each only joined from the minute its switch went on. With Replay on they now run over their whole record, so the paper total recalculates when you add or remove one, as it already did for Full Signal and Market sweep.

## 1.3.335 (Dec 20, 2026): expected win % on the paper tiles

- [new] Each paper tile (Claude's pick, Late buys, Full Signal, BTC catch-up, Strong cushion, Market sweep) shows the same small "expected N%" line as the live tiles, from the same records. Full Signal is replayed at paper's own bars.

## 1.3.334 (Dec 20, 2026): paper counts the midnight window on the day it ran

- [fixed] Just after midnight, paper showed the 11:45 PM to 12:00 AM window's trades as today's while live showed them as yesterday's. Live counts a trade on the day it was bought; paper counted it on the day of its close, and a close at exactly midnight is the next day. The paper bank's Today, its day table and its daily stop now count that window on the day it ran, the same as live.

## 1.3.333 (Dec 19, 2026): Notifications on Live settings

- [improved] The Notifications group, with the alert switches and quiet hours, is on Live settings as well as Paper settings.

## 1.3.332 (Dec 19, 2026): site audit, second pass

- [improved] Labs and Requests are much shorter: a long run of playbook cards or requests shows the first few with Show all.
- [new] Settings you have edited but not saved get a dot, and a bar at the bottom names what will change, with its own Save button.
- [new] On a phone, dragging down from the top of a box closes it.
- [new] The app icon shows a count of unread notifications where the phone allows it, cleared when you open the app.
- [new] A short buzz when a hold to confirm completes (Android; iPhones do not allow it), and a toast the first time a new version loads.

## 1.3.331 (Dec 19, 2026): site audit, boxes, settings groups, alerts

- [fixed] A box a little too tall for the screen is drawn smaller to fit, so the coin box no longer scrolls (21px on a phone, about 100px on a computer).
- [fixed] The phone's back gesture closes an open box, then steps back through the pages you visited. It used to leave the app.
- [fixed] The page behind an open box stays still, and closing a box puts the keyboard focus back where it was.
- [fixed] "Last live change" names the setting and says off or on, not "chkLone null -> 1".
- [fixed] Every page load asked the backup exchange for 8 coins' history even with Coinbase fine. Coinbase's minute list is now asked with a time range, which is current, so the backup is only used when it is needed.
- [improved] Live settings on a computer opens with one group showing, not 17 screens of every group. A group you open stays open.
- [new] Settings groups: Stand-beside rules (Strong cushion and BTC catch-up, moved out of Later buys) and Price sources (Only buy on Coinbase readings).
- [new] Alerts, one switch each under Notifications: daily stop or profit target hit, live switched off, a coin read from a backup exchange, a hand buy that missed on some accounts, Kalshi refusing an order, two losing windows in a row, and a daily summary at 9 PM ET. Quiet hours hold everything back from 11 PM to 7 AM ET except losses, a daily stop and a refused order.
- [new] A pill at the top says when the phone is offline or the tracker is not answering.
- [improved] Tables over 30 rows show the first 20 with Show all, and a Top button appears on a phone two screens down. Small buttons on phones are at least 40px tall.

## 1.3.330 (Dec 19, 2026): hand buys on every account keep their readings and say why an account got nothing

- [fixed] A hand buy that filled only on subaccounts showed no readings at the buy on its card. Subaccounts now keep the same readings at the buy as Main (cushion, likely line, swing and the rest).
- [fixed] An account that got nothing from a hand buy now says why on the trade card, for example "not bought by hand: nothing left on offer at 95.3¢ or less once the accounts that filled had bought, nothing spent". It used to say "Main kept no note for this market" and show nothing for the subaccounts.
- [new] The hand buy quote warns when there isn't enough on offer at your top price to fill every account it can go to, and says how many it covers.

## 1.3.329 (Dec 19, 2026): green source row fixed

- [fixed] The green "Prices live from Coinbase" row showed as a small circle with the words running down the screen. It shares no styling with the page's round badges now.

## 1.3.328 (Dec 19, 2026): backups only after 6 quiet minutes on Coinbase, and a green row when all is well

- [new] The source note shows a short green row, "Prices live from Coinbase · all 9 coins", while every coin is live on Coinbase.
- [fixed] A coin now moves to a backup exchange only after 6 minutes with no Coinbase trade (it was 45 seconds on the page and 2 minutes for the tracker). DOGE, HYPE, NEAR and BNB can go past 45 seconds between trades in quiet hours (BNB up to 4 minutes), which flipped them to the backup and put the source note on and off the screen. A frozen market is hours old, so 6 minutes still catches it. The note also waits 8 seconds after opening, so it no longer flashes the warning while Coinbase's first prices arrive.

## 1.3.327 (Dec 19, 2026): price source note on Home, and Only buy on Coinbase readings

- [new] While Coinbase isn't sending a coin's prices, a note at the top of Home says which coins are read from which exchange, the reason and expected time back from Coinbase's status page, and the same for Kraken when Bitstamp is standing in for it. It goes away once Coinbase sends every coin's prices again.
- [new] Live setting "Only buy on Coinbase readings" (Buying group, off to start). On, it skips every automatic buy, on every account, for a coin whose reading came from Kraken or Bitstamp. Bitstamp is thin on some coins, so its minutes come in steps and the cushion can look bigger than it is. Paper isn't affected.
- [improved] When Kraken fails, the note shows why (refused, no answer, or prices not moving).

## 1.3.326 (Dec 19, 2026): Kraken prices can't come from an old copy

- [fixed] The backup prices stopped moving at about 1:12 PM. Kraken's own web cache kept handing the tracker's server the same old answer for 15 minutes, so coins Coinbase wasn't trading yet showed prices from 1:12. Every request to Kraken is now unique so no cache can answer it with an old copy. If BTC and ETH haven't moved at all on Kraken in a minute, or Kraken's newest minute is over 3 minutes old, Bitstamp answers instead.
- [improved] A freshly opened page waits 5 seconds for Coinbase before using the backup, not 20, so coins Coinbase isn't trading no longer show a dash for the first 20 seconds.

## 1.3.325 (Dec 19, 2026): Bitstamp as a third price source, and charts fill while Coinbase is down

- [new] Bitstamp stands in when Kraken is down too. It lists all 9 coins against USD and is one of the exchanges in the index Kalshi settles on. The order is now Coinbase, then Kraken, then Bitstamp, for the tracker's readings and for the page's prices and charts.
- [fixed] Charts still drew a flat line at the frozen price through the whole window. During the upgrade, Coinbase's minute list keeps adding a minute at the frozen price with no trades in it, so the chart never saw that Coinbase had stopped and never used Kraken's history. Minutes with no trades are now ignored, so this window, the previous 15 minutes and the hour's volatility all fill from the backup until Coinbase trades again. The tracker's readings ignore those empty minutes too.

## 1.3.324 (Dec 19, 2026): Kraken prices reach phones

- [fixed] Phones still had no charts during Coinbase's upgrade. The page asked Kraken directly, which worked on a computer but never answered on the phone, so there were no prices at all. The page now gets Kraken's prices and minute candles through the tracker's own server, and goes to Kraken directly only if that fails.
- [fixed] With no coin price, the scanner showed Kalshi's last contract price as the coin price (ETH $0.27, -99.98% vs target). It now shows a dash.

## 1.3.323 (Dec 19, 2026): charts stay on Kraken while Coinbase is frozen

- [fixed] An hour into Coinbase's freeze the charts went back to the frozen price. With Coinbase's live connection down, the page asks Coinbase's ticker every few seconds, and it kept answering with the 11:04 price, which replaced Kraken's each time. A Coinbase price more than 45 seconds old now never replaces a newer one, so the charts and prices stay on Kraken until Coinbase is live again.

## 1.3.322 (Dec 19, 2026): Kraken stands in when Coinbase's prices stop

- [fixed] Coinbase's exchange feed froze at 11:03 AM on Dec 19 and kept answering with the old price, so charts drew one dot and readings sat on an hour-old price. The tracker now uses Kraken's minute candles for a reading whenever Coinbase's newest minute is over 2 minutes old, and asks the price sources that are still moving first.
- [fixed] The page takes Kraken's price for any coin with no current Coinbase price (45 seconds, by Coinbase's own timestamp), and fills chart history and the hour's volatility from Kraken where Coinbase's minutes stop. Coinbase takes over again by itself when it recovers.

## 1.3.321 (Dec 19, 2026): Trade check setting "skip a lone turn"

- [new] "Trade check: skip a lone turn" in paper and live settings (off by default). Claude's pick skips a trade-check coin when it is the only coin in its window passing, the other coins leading the same way average under 80¢, and its 20-minute trend line ends on the wrong side of the target. Paper replays its record with it when turned on there; skipped coins show under "Lone turn" in the passes.

## 1.3.320 (Dec 19, 2026): Labs line "skip a lone turn"

- [new] Labs: "Claude's pick, later watched, skip a lone turn". The same as later watched, but it passes a trade-check buy when it is the only coin in its window passing, the other coins' leaders average under 80¢ on the same side, and the 20-minute trend line ends on the wrong side of the target. Two of the last 8 trade-check losses looked like that. Labs only, to see if it keeps catching losses.

## 1.3.319 (Dec 19, 2026): Trades by day in Analytics

- [new] Under the daily chart in Analytics: each day in the range, newest first, with trades, won, lost, win rate, net and how they were bought (Claude's pick, later, Full Signal, Strong cushion, Market sweep). Paper or live, whichever Analytics shows.

## 1.3.318 (Dec 19, 2026): Clear a finished money move card

- [new] A finished or stopped money move card (Make even, Sweep, Move winnings) has a ✕ to clear it on this device. It still goes away by itself 30 minutes after it ends.

## 1.3.317 (Dec 19, 2026): Purple glow follows Full Signal timing, money job card fixed

- [fixed] The purple Full Signal glow lit up before the trade check even with early buys off. It now uses the same window the tracker buys in: with early buys off, from your "start" minute (8 left unless set) down to 4; with them on, from 13 left, needing the early cushion before the check.
- [fixed] A finished money move (Sweep, Make even) drew its card squashed over the cash box: its state class clashed with a page-wide badge style.
- [fixed] The expected win % line on the live blocks wraps on a phone instead of being cut off.

## 1.3.316 (Dec 19, 2026): Full Signal's expected win % follows your current bars

- [improved] The Full Signal block's expected win % now comes from its logged picks replayed at your live Full Signal settings, instead of live's last 30 days (which were mostly the looser days of Nov 23 to 25). Small samples show their count.

## 1.3.315 (Dec 19, 2026): Undo the last live change, expected win % on the live blocks

- [new] Live settings shows the last live change at the top with an Undo button (hold to confirm). It puts back the rules and the size, daily stop, profit target and cash floor the last save replaced; saves made together count as one change. Undoing keeps what it replaced, so the same button then offers Redo. Main and the accounts that follow it; accounts with their own settings are not covered.
- [new] Each live block on Home shows a small expected win %: paper's last 30 days on today's settings when it has 20 or more trades, otherwise live's own; Strong cushion and BTC catch-up from their logs, Market sweep from its tested record at your least price.

## 1.3.314 (Dec 19, 2026): Live settings never save from a half-loaded page

- [fixed] Right after the tracker restarted, Live settings could draw its form with default values when one live update failed, and Save then wrote those defaults over the real settings. The form now waits for the real live settings ("Loading your live settings"), and Save refuses until they are in.

## 1.3.313 (Dec 19, 2026): Live blocks show from the start of the day

- [improved] The live Today card shows its blocks (Claude's pick, late, Full Signal, Strong cushion, Market sweep) at 0 from the start of the day, like paper, instead of waiting for the first settled trade. Blocks whose buying is off stay hidden until they buy.

## 1.3.312 (Dec 19, 2026): Market sweep settings in one place

- [improved] Every Market sweep setting now sits in its own Market sweep group in Paper and Live settings, below Full Signal picks: the switch (Buy Market sweep on live, In the paper bank on paper), least price, most per account, later in the window and its least price.
- [improved] Compare settings lists them under their own Market sweep heading.

## 1.3.311 (Dec 18, 2026): Buy Market sweep switch saves

- [fixed] "Buy Market sweep" in Live settings was not sent when saving, so turning it on did nothing. It saves now.
- [fixed] The Market sweep card could show empty on some refreshes.

## 1.3.310 (Dec 18, 2026): Market sweep buys right after the trade check

- [fixed] Live looked for Market sweep coins only on the minute run, which at the trade check usually came while the check was still running, so its first real look was a minute later and counted as a later buy. It now looks the moment the trade check is done, at the check's prices, the same prices the paper record uses. Needed for "trade check only".

## 1.3.309 (Dec 18, 2026): No scrolling in phone pop-ups, Market sweep later-buy settings

- [improved] On a phone, a pop-up taller than the screen is split into pages: the title and buttons stay put, with a 1 of N bar and swipe between pages. Checked on every pop-up at phone size.
- [new] "Market sweep: later in the window" (buy at the check and later, or trade check only) and "Market sweep later: least price (¢)" in paper and live settings.
- [new] The Market sweep card compares your current setting, trade check only, and later buys at 92¢+ on paper's settings.
- [fixed] The cards now say the "Buy" switches for later-buy rules are in Live settings, not Paper settings.
- [improved] The Market sweep fill-in runs much faster.

## 1.3.308 (Dec 18, 2026): Market sweep most per account

- [new] "Market sweep: most per account ($)" in paper and live settings. Each sweep buy spends at most this much per account while your other trades keep their normal size. 0 (the default) means the normal size.

## 1.3.307 (Dec 18, 2026): Market sweep card matches the paper bank at your least price

- [fixed] "At N¢+" and the paper-setup figure now count exactly what the paper bank buys at your least price, including coins that reach it later in the window.
- [improved] List rows under your least price say they are not in the bank.

## 1.3.306 (Dec 18, 2026): Market sweep card's paper line follows your least price

- [fixed] The Market sweep card's "at your paper setup" figure counted every pick from 85¢. It now counts only picks at your Market sweep least price, the same ones the paper bank can take.

## 1.3.305 (Dec 18, 2026): Market sweep card can't stall the paper view

- [fixed] If the Market sweep card's figures fail to build, the card shows empty and the error goes to Problems; the rest of the paper view keeps updating.

## 1.3.304 (Dec 18, 2026): Market sweep card counts the filled-in picks

- [fixed] The Market sweep card read 0 picks while the paper bank already held sweep buys filled in from the tracker's records. The card now counts those too (at 85¢ and $50) and says how many were filled in.

## 1.3.303 (Dec 18, 2026): Market sweep buys the strongest first

- [improved] When a window qualifies for Market sweep, live buys the extra coins strongest first: highest price, then the bigger cushion at the trade check. Cash, the window cap and daily stops go to the safest coins before the cheaper ones. The paper bank uses the same order.

## 1.3.302 (Dec 18, 2026): Market sweep note corrected

- [fixed] The Market sweep least price note said 89¢ and up went 153 of 153. That was read off the 85¢ Labs line, which had skipped two 90¢+ losses on its daily limits; the 89¢ line came to 181 of 183.

## 1.3.301 (Dec 18, 2026): Market sweep least price, paper filled in

- [new] "Market sweep: least price (¢)" in Paper and Live settings, each its own, 85 unless set. Its first two losses were bought under 89¢; with an 89¢ floor the Labs line went 181 of 183, so the floor trims losses rather than ending them.
- [new] Market sweep in the paper bank is filled in back to Nov 17 from the tracker's records, so the paper balance reads as if it had been on all along.
- [new] Labs line "Market sweep, 89¢ and up" to compare against the 85¢ lines.

## 1.3.300 (Dec 18, 2026): Market sweep, a stand-beside rule

- [new] Market sweep runs beside Claude's pick like Strong cushion. In a window where all 9 coins lean the same way at the trade check and 2 or more pass Claude's pick, it also buys every other coin once its leader costs 85¢ or more (up to your maximum price), at the check or any minute after with 3+ minutes left. Three parts: a log that always runs (the Market sweep card on the Paper header), the paper bank (Add it to the paper bank on that card) and live ("Buy Market sweep" in Live settings, each account's own, off until you turn it on). A Market sweep tile shows on Home once it is on.
- [fixed] The BTC catch-up tile on Home now adds up all accounts, not just Main.

## 1.3.299 (Dec 18, 2026): Market sweep Labs lines

- [new] Two Labs lines. Market sweep: when 2 or more coins pass Claude's pick and all 9 coins lean the same way, also buy every other leader at 85¢ or more at the trade check. Market sweep + later 85¢ coins: the same, plus the coins in those windows that reach 85¢ to 97¢ after the check, bought the first minute they do with 3+ minutes left. Both count only the extra coins, filled in from the tracker's records back to Nov 16. Labs only.

## 1.3.298 (Dec 18, 2026): Lead chip matches the trade check

- [fixed] A scanner coin could show "Lead all new" next to Will buy, when the trade check read the same lead as held. The chip now measures from the same minute the trade check does, 20 minutes before the current one.

## 1.3.297 (Dec 18, 2026): Trend gap on every coin

- [new] A Trend gap chip on each scanner coin and on a bought trade's readings: how far the likely line runs ahead of the 20-minute trend line, the number the Spike past the trend setting checks. Red with "skips" once it reaches your setting, amber from 1.5%, grey below. Trades bought from now on keep it with their readings.

## 1.3.296 (Dec 18, 2026): Spike past the trend

- [new] "Trade check: skip a spike past the trend (%)" in Paper and Live settings, each its own, off (0) until you set it. A Claude's pick trade-check buy is skipped when its likely line runs this far or more ahead of its 20-minute trend line: the look of a sharp dip or spike against the coin's own trend. Tested at 1.5: over 46 days those trades won 92.3% against 96.0% and lost money in both halves. Skips show with the reason, and in Passed, if taken as "Spike past the trend".

## 1.3.295 (Dec 18, 2026): final-minute win chance follows the settle average

- [fixed] In the final minute, the open trade's win chance could read ">99%" while the settle average so far was on the losing side (Kalshi said 16%, and it lost). It now works from the same second-by-second average as the final-minute panel, the seconds already counted plus the seconds still to come.

## 1.3.294 (Dec 18, 2026): window bar labels fit on a phone

- [fixed] The window bar's middle label ran under "Final minute" on a phone. It stays short now (Holding, Holding (2), Later buys), and the line under the bar says how many markets are held and when later buys open, are watching, or have closed.

## 1.3.293 (Dec 18, 2026): window bar follows your later buys

- [improved] The middle of the window bar follows your settings. Before the trade check it says when later buys open, after it says how many markets are held ("Holding (2)"), and while later buys are open it adds "& watching" (or "Watching for later buys" with nothing held). A purple tick marks where later buys open.

## 1.3.292 (Dec 18, 2026): window bar says Later buys

- [improved] The middle of the window bar reads Later buys instead of Holding, since later-watched coins, Full Signal picks and Strong cushion buys happen in that stretch.

## 1.3.291 (Dec 18, 2026): sturdier money moves

- [new] Make even, Sweep to Main and Move winnings show their progress on Home step by step ("$103.27 out of Gamble City ✓"), and say where they stopped if they stop.
- [new] While one of them is running, every other money move waits instead of running on top of it. A run that has not moved for 3 minutes counts as stopped, so it never blocks for long.
- [improved] Accounts that are switched off, like a savings account, start unticked in Make even, Sweep to Main and Move winnings, so money parked there is left alone unless you tick it.

## 1.3.290 (Dec 18, 2026): money moves report back

- [fixed] Move winnings, Make even and Sweep to Main could finish with nothing said on the page: moving money account by account took longer than the page waited for an answer. It now waits up to 4 minutes and says it is moving money meanwhile.

## 1.3.289 (Dec 18, 2026): Move winnings reads Money in

- [improved] Move winnings fills in what you put in from Money in (deposits less withdrawals, the ones you count), the same Put in figure Home shows. You can still change it.

## 1.3.288 (Dec 18, 2026): Move winnings

- [new] Move winnings, next to Sweep to Main. Pick the account the winnings go to, the share of the winnings to move, and what you put into the other accounts. Winnings are their cash less what was put in. That share moves to the account you picked and the other ticked accounts are evened out with what is left. The form previews every account before and after, and nothing moves until you hold to confirm.

## 1.3.287 (Dec 18, 2026): live Full Signal changes stay out of paper

- [fixed] Changing a Full Signal setting in Live settings also changed paper when paper had never saved its own value for it. Paper now keeps the value it was running on, and changes only when you change it on the paper side.

## 1.3.286 (Dec 18, 2026): version on Home

- [new] Home shows your version next to the Paper / Live switch, with "up to date" or "new version available". Tap it when a new one is out to update.

## 1.3.285 (Dec 18, 2026): coin box AI read keeps up

- [fixed] In the coin box, the AI read (and the hand-buy check) froze at what it said when the box opened. A ZEC that flipped from NO to YES still read "Would pass on NO, win chance 61%" minutes later. They now update with the rest of the box.

## 1.3.284 (Dec 18, 2026): settings compare in cards

- [improved] The compare window groups the differences into cards (Buying, Trade check, Full Signal picks, Schedule, Protect profit, Your mix, Account), each on its own background, flowing into as many columns as the screen has room for. Prices read in cents.
- [fixed] The Close button on the compare window did nothing.

## 1.3.283 (Dec 18, 2026): settings compare fits big screens

- [improved] The compare window uses three columns on a wide screen and tighter rows, so the whole list fits without scrolling.

## 1.3.282 (Dec 18, 2026): settings compare on Home, wider on the web

- [new] Home has the "Compare settings with <friend>" button next to the Full Signal chip.
- [improved] On a computer the compare window is wider and shows the differences in two columns, so it fits without scrolling. On a phone the table fits the screen width and scrolls down only.

## 1.3.281 (Dec 18, 2026): compare live settings with a friend

- [new] Live settings has a "Compare settings with <friend>" button for each friend sharing their live account with you. It opens a list of the live rules and account settings that differ between your dashboard and theirs, side by side. Balances and trades are never shown.

## 1.3.280 (Dec 18, 2026): accounts take turns reading cash

- [fixed] When Kalshi turned balance reads away partway through a minute, the same last accounts in the list missed out every time and showed "checking cash…". Each minute now starts with a different account, so none is always last.

## 1.3.279 (Dec 18, 2026): Learned v2
- [new] Learned v2, a self-learning model that retrains every morning on the last 120 days of markets: every minute from 13 to 3 minutes left, with the same readings the tracker takes (cushion, likely line, lead age, dip, path, volatility, price moves, coins agreeing). It picks a leader at 85¢ to 96.5¢ when its chance is at least 98% and 2 points over the price. Two Labs lines: every pick, and the picks Claude's pick did not take. Their history is walk-forward (every week scored by a model that had not seen it); from today the tracker logs its picks at the real order book. Labs only.
- [new] The Learning tab opens with Learned v2: when it was last retrained, its test record, its own log, its chances for the coins right now and its latest picks. The old model sits below it as Learned v1 (old), and its Labs line is now "Learned (old)".

## 1.3.278 (Dec 18, 2026): likely line and lead on the scanner
- [new] Scanner rows show the coin's likely line (how far past the target it is headed by the close) and its lead: "all new in 20 min" when it was on the other side 20 minutes ago, "held 20 min" when it was not. The same chips the trade sheets use, live.

## 1.3.277 (Dec 18, 2026): Passed, if taken counts each rule on its own
- [improved] The "Passed, if taken" table used to put each pass under the first rule it named, though most broke several, so the rows added up to far more than loosening any one rule gives back. Each trade-check pass is now checked against all your trade-check rules (cushion, likely line, lead all new, dip, path, price ceiling) and sits under a rule only when that rule alone stopped it. Passes that broke two or more rules have their own row. Applies to live, every account and paper.

## 1.3.276 (Dec 18, 2026): smaller Today tiles
- [improved] Paper's Today box: a test tile's note is one short line ("Test · 16 of 18 won · +$466.62"), and each tile keeps its own height, so Full Signal no longer stretches to match the tile beside it.

## 1.3.275 (Dec 17, 2026): test tiles at your paper size
- [fixed] A Strong cushion, Full Signal or BTC catch-up pick in the paper bank was dropped when Claude's pick's base rule would have bought that market at the trade check, even if your own trade-check settings (cushion, likely line, lead all new) had skipped it. It counts now when paper's trade check did not take the market.
- [fixed] On Paper's Today box, the BTC catch-up and Strong cushion tiles, while they are tests outside the paper bank, showed their log at $50 in one account. They now count every paper account at paper's trade size, like the rest of the box, and the cards add what the picks come to at your paper setup.

## 1.3.274 (Dec 17, 2026): BTC catch-up cushion saves its decimals
- [fixed] Saving "BTC catch-up: least cushion" at 0.8 (or any value with a decimal) came back as 1. It now keeps two decimals.
- [fixed] "Claude's pick price ceiling" had the same fault: any value saved as 99¢. It now saves what you type.

## 1.3.273 (Dec 17, 2026): BTC catch-up cushion setting
- [new] "BTC catch-up: least cushion (moves)" in Paper and Live settings, 0.6 to 2, starting at 0.6 (the rule as it was). On paper it sets which logged picks count on the card, in the paper bank and in Labs; the log keeps every pick from 0.6, so a change re-reads the whole record. On live it sets what each account buys once Buy BTC catch-up is on.

## 1.3.272 (Dec 17, 2026): tap a pick on the paper cards
- [new] On the BTC catch-up, Strong cushion and Full Signal paper cards, tap a row for its sheet: price, contracts, when it was bought and how many minutes were left, the cushion and the other readings, the target and where it settled, and the same "How it played out" replay as Trades. Back returns to the list on the same page.

## 1.3.271 (Dec 17, 2026): BTC catch-up live switch, shorter card lists
- [new] Live settings, under Later buys, has "Buy BTC catch-up", off until you turn it on. Its note says in plain words what it buys and when, with its record so far. When it is on for any account, Home's Today box gets a BTC catch-up tile.
- [improved] The BTC catch-up, Strong cushion and Full Signal paper cards fit the screen: each page of the list holds as many rows as fit, and the longer notes sit under "How it works".

## 1.3.270 (Dec 17, 2026): scanner says "will buy"
- [improved] On the scanner, a coin that passes every trade-check setting is tagged "will buy" (blue). One that is priced high enough but will be passed is tagged with the reason, like "passes: likely line" or "passes: cushion" (amber), or "price only" before the tracker has read its chart. The old "would take" tag looked like a buy when it wasn't.

## 1.3.269 (Dec 17, 2026): Reading charts in Labs
- [new] Three Labs lines that read the chart: a MACD cross breakout at 75¢ to 88¢, an early breakout at 60¢ to 75¢, and a reversal breakout at 88¢ to 97¢ (the coin breaks back through a trend line that was heading against it). Each needs a real cushion as well. Their history from Aug 21 is filled in from Kalshi's quoted minute prices; from today the tracker logs them itself at the real order book. Labs only, nothing buys on them.

## 1.3.268 (Dec 17, 2026): switched-off tiles leave the Today box
- [improved] The live Today box no longer shows a tile for a buy type that is switched off, like Full Signal early when early buys are off. If it bought something earlier today before you switched it off, the tile still shows.

## 1.3.267 (Dec 17, 2026): Claude's pick price ceiling is a setting
- [new] Paper and Live settings have "Claude's pick price ceiling", under Maximum price. The Claude's pick playbooks were fixed at under 95¢; it stays 95 until you change it, and your Maximum price still applies on top, so raise both to take 96¢ to 98¢.

## 1.3.266 (Dec 17, 2026): paper trade counts
- [fixed] Paper Analytics counted trades the book had no room for (0 contracts) as trades, and as losses when the market went the other way, so the Equity header could read "214 trades, 212 won" beside a list of 208 wins and no losses.

## 1.3.265 (Dec 17, 2026): folds stay open
- [fixed] "Passed, if taken" on Home closed again a few seconds after you opened it. It, the Problems and live-against-paper cards and the settings-difference folds now stay the way you leave them.

## 1.3.264 (Dec 16, 2026): Strong cushion tile on live Home
- [new] With Strong cushion later buys on, the live Today box has its own tile for them beside Claude's pick and Full Signal. They no longer count under "Claude's pick, late".
- [fixed] The Today box read "All accounts only". It says "only" for a single account and nothing for all.

## 1.3.263 (Dec 16, 2026): no replay of old wins on refresh
- [fixed] Since 1.3.257 the last few settled live trades dropped in as "won" chips every time the page was refreshed. Only trades that settle while the page is open show now.

## 1.3.262 (Dec 16, 2026): Strong cushion card text
- [fixed] The Strong cushion card on Paper home showed its text in capitals.

## 1.3.261 (Dec 16, 2026): Strong cushion, later buy
- [new] A new stand-beside rule: a coin whose cushion at the trade check was 2.0 or more is bought the first minute its price sits at 90¢ to 96¢ with 2.5 to 7.5 minutes left. In the 30 days to Dec 16 it won 126 of 126 on the saved minute prices, about 4 a day. Too few to call 100%; expect 97 to 99%.
- [new] Paper home has a Strong cushion card beside BTC catch-up: its log at real order-book prices, how much of it overlaps Full Signal, and a switch to add it to the paper bank.
- [new] Labs has "Strong cushion, later buy", with the history filled in from the saved minute prices.
- [new] Live settings, under Later buys: "Buy Strong cushion later buys", each account's own. Off until you turn it on. Your size, stops, cash floor, window cap, schedule and price limits apply as at the trade check.

## 1.3.260 (Dec 16, 2026): BTC catch-up looks early only
- [improved] BTC catch-up only looks with 7.5 to 8.5 minutes left (was 3 to 8). Of its logged picks, the early ones won 15 of 17; the later ones lost too often. The paper test, its card and the Labs line all follow the new rule, and the card still shows the old rule's record.

## 1.3.259 (Dec 16, 2026): first paint after opening
- [fixed] Since 1.3.257 Home could open showing "$undefined a trade" and today at $0.00 until something changed. It paints again as soon as the live figures arrive.

## 1.3.258 (Dec 16, 2026): header between 900 and 1100px
- [fixed] With the sidebar now showing from 900px, the wide header tiles were cut off up to 1100px. The two-tile strip shows there instead.

## 1.3.257 (Dec 16, 2026): the full audit
- [fixed] The dot and "bot offline" note at the top followed the old memecoin bot and had been red for weeks. They follow the Kalshi tracker now.
- [fixed] Live account showed "Win rate NaN%" when the paper book had trades it had no room for.
- [fixed] The scanner said "would take" in a half hour switched off in your schedule. It says "half hour off" now.
- [fixed] When the second try runs short of contracts, the same accounts always missed. The order now moves round each window.
- [fixed] The Kalshi API tier and limits are read once a day on their own, not only when the button is pressed.
- [improved] The page downloads far less while open: the snapshot no longer repeats the live view (sent separately) or the old memecoin archive after the first load.
- [new] Live account has a Problems list: the tracker's last 50 failed reads, refused orders and slow-downs, with times.
- [new] Live account has "Live against paper, last 7 days": the gap by day, split into both took, live only and paper only.
- [improved] Phones: the top tiles fold away while scrolling down and come back on the way up; small labels are at least 11px; settings chips and steppers are bigger to tap; the locked bar on settings is one slim line.
- [improved] The sidebar shows from 900px wide (was 1100), so an iPad in landscape gets the full layout.
- [improved] The Today box says which account it is ("Main only") so it is not mistaken for the all-accounts figure above.
- [improved] Trades opens on Live when Home is in Live mode.
- [improved] Labs shows each card's total across the accounts set, under the per-account figure.
- [improved] A sub account whose cash is waiting on a re-read is greyed with "checking cash…" instead of showing an old figure as if current.
- [improved] Editions are checked for missing functions before they go out.

## 1.3.256 (Dec 16, 2026): Analytics opens again
- [fixed] Analytics did not open on this edition after 1.3.251: tapping it changed the title but left the last page showing. A line the page needs to build its trade records was being cut out when the edition was made.

## 1.3.255 (Dec 16, 2026): how each trade was bought
- [new] The win and loss list and the trade sheet say how each trade was bought: Claude's pick at the trade check, Claude's pick late (a later buy), a Full Signal pick, BTC catch-up, or by hand. A market bought two ways across accounts shows both.

## 1.3.254 (Dec 16, 2026): fuller trade sheet
- [improved] The trade sheet combines every record of the market, so a live trade shows margin, volatility and trend too, and a reading that was not kept is left out instead of showing a dash.

## 1.3.253 (Dec 16, 2026): tidier win and loss list, tap for the full trade
- [improved] The win and loss list under the Equity chart, and a clicked day's list, show each trade as one compact row: coin and side, when, the result and price, then cushion, likely line and finish underneath. The averages sit in small tiles above.
- [new] Tap a trade for a sheet with every reading kept at the buy (cushion, likely line, swing, lead age, path, margin, volatility, trend), the target and where it settled, and the minute-by-minute price and coin path to the close.

## 1.3.252 (Dec 15, 2026): paper hand buys really left out
- [fixed] 1.3.251 could not tell paper's hand buys apart: the paper record sent to the page had no hand mark. It has one now.

## 1.3.251 (Dec 15, 2026): paper Analytics without hand buys
- [improved] Paper Analytics leaves out paper trades bought by hand, so its figures are the tracker's own picks. They still count in the paper bank and show under Trades.

## 1.3.250 (Dec 15, 2026): readings for every live trade in the list
- [improved] A live trade in the win and loss list that paper did not take now shows the tracker's readings from its record of every trade-check market, looked up for the rows on screen.

## 1.3.249 (Dec 15, 2026): the win and loss list, tidied
- [fixed] Trades the paper book had no room for ($0.00) are left out of the list, and a live market split across accounts goes under Wins or Losses by its total.
- [improved] Older live trades show the tracker's readings from the trade check for that market.

## 1.3.248 (Dec 15, 2026): every win and loss under the chart
- [new] Analytics, paper and live: under the Equity chart, a list of every win in the range picked above it (Day, Week, Month, All) with a Losses tab. Each row has the price, the result, the cushion and likely line at the buy, and where the coin finished against its target, with averages for the tab at the top. Newest first, 50 at a time.

## 1.3.247 (Dec 15, 2026): Labs at your own size, up to six accounts
- [new] Labs has its own Dollars a trade. Leave it blank to follow the paper size.
- [improved] Accounts buying at once in Labs goes up to 6.
- [fixed] The Dip buy line was priced from the trade check's order book whenever Labs was set to more than one account, which put its buys back at the pre-dip price. It keeps its own dipped price now, and has its own colour.

## 1.3.246 (Dec 15, 2026): a Labs line for buying the dip
- [new] Labs has "Dip buy, coin holding": after the trade check, a leader whose price drops 8¢ or more is bought if the coin still has most of its margin over the target. Built from the saved price paths, so it fills back as far as they go (about a month) over the first half hour. Labs only; nothing buys on it.

## 1.3.245 (Dec 15, 2026): a history of Full Signal looks
- [new] The tracker keeps every change of answer from its Full Signal look through a window, with the price at that moment, for about a day. A History button beside a coin's Auto-buy note and a button in a live trade's details list them. It records only; buying is unchanged.

## 1.3.244 (Dec 15, 2026): payouts show until they land
- [fixed] Sub account cash could sit at its pre-payout figure after a win. 1.3.243 stopped all balance reads from trying again when Kalshi said slow down; now only the reads on the way to an order skip the retries.
- [improved] "Paying out" stays on the home screen until each account's cash shows the winnings, up to 15 minutes, instead of disappearing after 2.

## 1.3.243 (Dec 15, 2026): orders no longer wait on a slow balance read
- [fixed] Trade check orders wait at most 0.6 s for the account balances and then go with the balances already read. A 5:35 PM order still went 4.6 s after the mark while a balance read waited out Kalshi's "slow down" answer.
- [fixed] A balance read that Kalshi turns away is not asked again for 45 seconds; it used to try three more times first.
- [improved] A no-fill card where the price came back to the limit now says the second tries for the other accounts can take those contracts first.

## 1.3.242 (Dec 15, 2026): the early balance read no longer delays the trade check
- [fixed] A trade check started ten seconds late (3:50:10 PM for the 3:50 check) because the wake that reads the balances early waited for all of them and overran. The read now runs on its own and stops before the check, so the check starts on the mark.

## 1.3.241 (Dec 15, 2026): the cash floor skip says what was left
- [fixed] A skip could read "cash was $169.62, under the $125 you chose to always keep". Money already going to other trades in the same window is taken off first; the reason now says how much that was and what it left.

## 1.3.240 (Dec 15, 2026): click the equity chart for that day's trades
- [new] Analytics, paper and live: click a point on the Equity chart and the day's losses are listed under it, each with its close and buy time, price, result, cushion and likely line at the buy, and how far the coin finished from its target. A button adds the day's winners.

## 1.3.239 (Dec 15, 2026): how the trades finished
- [new] Analytics has two tables for paper and for live: How it finished (lost, won close, won wide, by how far the coin settled from its target) and Before a close call (how often a close win or a loss came by cushion, price and coin at the buy).

## 1.3.238 (Dec 15, 2026): off schedule gets its own row
- [improved] Passed, if taken: trades passed because the half hour is switched off in Schedule now have their own row. They were under Other, and off-schedule later buys were under Later buy room inside the lines.

## 1.3.237 (Dec 15, 2026): orders no longer wait behind a balance Kalshi turned away
- [fixed] The 4 to 9 second wait before trade-check orders was a subaccount's balance read: Kalshi turned it away in the burst of calls, and the tracker waited 4.2 seconds retrying with every order behind it. An account that was just turned away now uses the balance it has, and the early read asks the accounts one at a time so they are not turned away to begin with.

## 1.3.236 (Dec 15, 2026): the order wait split further
- [improved] An order's Full details now also says how long the tracker's own work took after the coins were read, when the balances were in, how old Main's balance was and whether the early balance read ran. The early read alone did not end the wait before orders go out.

## 1.3.235 (Dec 15, 2026): passed, if taken, on paper
- [new] The paper Today card has the same Passed, if taken table as live: what each rule's passes would have made today, over 7 days and over 30 days, under paper's own settings.

## 1.3.234 (Dec 15, 2026): trade-check orders stop waiting on the balance read
- [fixed] Orders at the trade check went out 4.5 to 9 seconds after the price was read. They were waiting on the account balances, which Kalshi was slow to answer in the burst of calls at the check. The balances are now read 12 seconds before the check, so the orders go as soon as the coins are read.

## 1.3.233 (Dec 14, 2026): paper rows with no size
- [fixed] A paper trade that Protect profit sized down to no contracts showed as a $0.00 result, as if it had been bought. It now reads "no room" and is hidden with the other skipped rows.

## 1.3.232 (Dec 14, 2026): hide skipped rows in the paper trades
- [new] The paper trades list has the same Hide skipped button as live. It hides the rows the paper book passed on, shows how many, and remembers the choice on this device.

## 1.3.231 (Dec 14, 2026): passed, if taken, for today
- [new] The Passed, if taken table on the live Today card has a Today column beside 7 and 30 days, so each rule shows what it saved or left on the table today. The table now refreshes every 2 minutes.

## 1.3.230 (Dec 14, 2026): paper follows a Full Signal pick live just bought
- [fixed] When live bought a Full Signal pick, paper often logged nothing: it read the order book after live's orders had taken the cheap offers, and that price failed the Check. Paper now uses the price Main read and counts itself at Main's fill, with paper's own settings still deciding.
- [fixed] The card for a live-only trade said "Paper took it, second look, bought with 0 min left" when paper did not hold it.

## 1.3.229 (Dec 14, 2026): the tracker stops redoing the Labs lines on every look
- [fixed] A paper Buy or Sell press took about 7 seconds to answer, and a live one pressed after it waited behind it. Building the paper view ran every Labs line over the whole record each time; they are now run again only when a trade, a reading or a setting has changed.
- [improved] The same saving applies each time the tracker refreshes the dashboard, so its 10-second looks are no longer held up behind it.

## 1.3.228 (Dec 14, 2026): hand buy answers faster
- [fixed] Pressing Buy could sit for several seconds with nothing on screen when Kalshi was slow to answer. The price read for a hand buy now gives up on a slow try after 2.5 seconds and tries again sooner, and the button says it is reading the price the moment it is pressed.

## 1.3.227 (Dec 14, 2026): all-new leads tagged
- [new] A trade bought when the coin was on the other side of its target 20 minutes before gets a "Lead: all new" chip in its At the buy row.
- [new] Live analytics has a New-lead trades tile: how many of those orders won and what they made, for the range and account shown.

## 1.3.226 (Dec 14, 2026): paper's chart of the day in the top bar
- [new] With live on, the Paper today tile in the top bar shows paper's running result for the day as a small line, beside the live one.

## 1.3.225 (Dec 14, 2026): Check bar out of the paper replay
- [fixed] 1.3.222 made Replay drop past Full Signal picks whose Check edge was under today's bar, which removed picks taken while the bar was lower and cut the paper balance. The Check bar no longer rewrites past picks; the early cushion still replays.

## 1.3.224 (Dec 14, 2026): which settings differ
- [improved] The paper banner names the settings where live differs, with paper's value and live's, instead of only counting them.

## 1.3.223 (Dec 14, 2026): early Full Signal picks kept on record for paper
- [improved] Paper now writes down early Full Signal picks (before the trade check) whether or not early buys are on, so turning early buys on or off, or moving the early cushion, redraws the paper record with Replay on. Picks from before this version were never written down and cannot be brought back.

## 1.3.222 (Dec 14, 2026): paper replays the early cushion and the Check bar
- [fixed] With Replay on, changing the Full Signal early-buy cushion or the Check bar on paper did not redraw the paper record. Both are replayed now, like the price band, cushion, timing and likely line.

## 1.3.221 (Dec 14, 2026): likely line pass wording
- [fixed] A pass could read "lands 0.55% clear and your trade check wants at least 0.55%" when the reading was a hair under the bar and rounded up to it. It now says "just under 0.55%".

## 1.3.220 (Dec 14, 2026): live settings layout
- [fixed] On a wide screen the live settings groups after Full Signal picks fell out of their column: Schedule sat squeezed into the menu column beside Sounds. A leftover closing tag from 1.3.217 did it.

## 1.3.219 (Dec 13, 2026): each step of an order timed
- [improved] An order's Full details now says when every coin's reading was in (and which coin was slowest), when the order's turn came, when it was ready and when it went, all counted from the start of the trade check.

## 1.3.218 (Dec 13, 2026): where an order's seconds go
- [fixed] An order's "seconds after the price was read" was counted from the start of the trade check. It now counts from the moment the order book was read, and says how long of it was spent waiting for the coin's Coinbase reading.
- [improved] The price-fell check reads every coin's order book at once instead of one after another, so orders go out a little sooner.

## 1.3.217 (Dec 13, 2026): Full Signal settings on paper
- [new] Paper settings have their own Full Signal group: Check, cushion, swing limit, likely line, price band, picks a window, blackout, early buys and timing. Until one is saved, paper uses live's, as before.
- [improved] Copy live's rules brings live's Full Signal settings across to paper, and the paper bank redraws with them (the whole record when Replay is on). Copy paper's rules sends paper's to live.
- [improved] Paper and live compare the Full Signal settings again, so the banners show a Full Signal difference.

## 1.3.216 (Dec 13, 2026): paper and live compare the same settings
- [fixed] After a Full Signal change on live, the paper banner said live differs while Copy live's rules said paper already matches. Full Signal settings and the order-only switches have no paper copy (paper's Full Signal record reads live's), so they are no longer counted as a difference.
- [fixed] Copy paper's rules to live no longer resets live's Full Signal settings, price room or price-fell skip to the defaults.

## 1.3.215 (Dec 13, 2026): a whole day off in the paper schedule

Request 23: the schedule would not save a day with every half hour off.

- [new] Paper settings, Schedule: pick Mon to Fri, Sat and Sun or a single day and tap "Switch these days off" to sit those days out entirely, or "Switch these days back on". A day can now be off all day on paper; the save used to insist on one half hour left. Off every day of the week is still refused, since pausing covers that. The settings summary reads "Mon all day".
- [improved] Live keeps the one-half-hour guard for now. Its half of this request is built and waits on the owner, since nothing that decides live orders ships from a request on its own.
- [fixed] A later watched row recorded while paper's new "Buy later-watched coins" switch was off no longer shows as an open paper position.

## 1.3.214 (Dec 13, 2026): a later-buy switch for paper

Request 22: a way to be sure paper takes no later trades.

- [new] Paper settings, Later buys: "Buy later-watched coins", the same switch live has. Off, the paper book takes the trade check's buys only while the playbook is Claude's pick, later watched, and the cushion, margin and crowd settings below it do nothing. Paper starts on, as it has always run; live keeps its own switch and still starts off. Off applies from the next window; with Replay with today's rules on, the whole record is redrawn without later buys. The Labs line and Backtest row "later watched (your settings)" follow it, and "Copy live's rules" carries live's choice over.
- [improved] The paper switch's hint says what the later buys made on the published history, so the choice can be weighed: at the default settings, 1,998 later buys over 81 days, 95.2% won, about $2,049 at $50 a trade beside $3,333 from the trade check.

## 1.3.213 (Dec 12, 2026): account high and low on Live analytics

- [new] Live analytics with all accounts picked shows Account high and Account low: the most and least money the accounts have held, in dollars, with the day and how far you are from it now. It counts deposits and withdrawals plus every settled trade, and the latest point matches Worth now.

## 1.3.212 (Dec 12, 2026): likely line skip reason on subaccounts and paper

- [fixed] Subaccounts and paper said "there was no likely-line reading for this coin yet" when the coin had one. They now give the real reading, the same as Main. Only the wording was wrong: the buy decision always used the likely line.

## 1.3.211 (Dec 11, 2026): a lighter live board

- [fixed] The live board asked for about 700 KB every few seconds, mostly every account's order list and trade history. On a phone over cell that could leave the board on "waiting for the tracker's first read". It now asks for a light version, about 3 KB, and fetches the order lists every 30 seconds.

## 1.3.210 (Dec 11, 2026): fewer Coinbase limits on live readings

- [fixed] The fill-in of likely lines for older Full Signal picks was using so much of Coinbase's allowance that live readings were being turned away and fell back to prices several minutes old, and the board could sit on "waiting for the tracker's first read". It now works slowly, only in the quiet minutes of each window, and stops for 15 minutes when Coinbase asks it to slow down.

## 1.3.209 (Dec 11, 2026): replay the paper record with today's rules

- [new] Paper account box: "Replay with today's rules". When on, the whole paper record runs as if today's rules had always been on: today's playbook from the first trade, later buys held to today's later-buy settings, and Full Signal picks held to live's Full Signal limits. Off until you switch it on, and it can be switched back.

## 1.3.208 (Dec 11, 2026): paper accounts and trade size redraw the whole bank

- [improved] Changing the number of paper accounts now redraws the whole paper bank from its first trade at the new number, the same way a change of trade size does. Before, it only applied from the next trade.
- [improved] A paper bank whose account count was changed before today is redrawn once at the count it has now.
- [new] The Paper accounts box takes the trade size too, so the size per account can be changed there.

## 1.3.207 (Dec 11, 2026): copy live's rules to paper

- [new] Paper settings: "Copy live's rules" on the paper account box. It shows what will change, then sets paper to live's trade rules, playbook and daily loss cap in one go. Paper-only switches are set the way live works: least lead off, BTC catch-up off, Full Signal picks in the bank only when live buys them.
- [improved] Paper keeps its own trade size, number of accounts and starting bank. The paper bank and Labs redraw with the copied rules.
- [fixed] "Pass a lead that is all new" showed by its code name in the lists of settings that differ.

## 1.3.206 (Dec 11, 2026): Full Signal picks on "Your live setup" held to the likely line floor

- [improved] Labs, "Your live setup": Full Signal picks are now held to your likely line floor, like your live account holds them. Each paper pick keeps its likely line from now on, and older picks get theirs filled in from price history over the first hours after this update, so the line settles as they arrive.

## 1.3.205 (Dec 11, 2026): Labs lines for your live setup and your hand buys

- [new] Labs: "Your live setup". Everything Main is set to take right now, run over the paper record: Claude's pick at the trade check with live's cushion, likely line floor and price band, live's later buys, and Full Signal picks inside live's limits. It follows your live settings, so saving one redraws the line.
- [new] Labs: "Bought by hand". The trades you bought by hand on Main with real money, at the prices you filled at, scaled to the Labs trade size.

## 1.3.204 (Dec 11, 2026): readings on live-only trade cards

- [fixed] Live board: a trade the live accounts took and paper did not, such as a later buy, showed no readings on its card. It now shows the same chips as every other open trade, from the readings kept when it was bought.

## 1.3.203 (Dec 11, 2026): pass a lead that is all new

- [new] Settings, next to the trade check's likely line: "Trade check: pass a lead that is all new". With it on, Claude's pick passes a coin at the trade check when 20 minutes earlier it sat on the other side of its target, so the whole lead is a few minutes old. Off until you switch it on, each account its own, paper and live.
- [new] The pass shows its reason on the coin and has its own row, "Lead all new", in the passed-trades table on Home.
- [improved] Later buys are not touched by it.

## 1.3.202 (Dec 10, 2026): the open trade's readings as chips

- [improved] Live board, open trade card: the sentence under the prices ("1.50 moves past the target, win chance 94% (v2 92%); 10-min measure...") is now the same row of chips as Trades shows at the buy: check edge, last window, cushion, swing, path, likely line, coins and minutes left.

## 1.3.201 (Dec 10, 2026): what the passed trades would have made, over weeks

- [new] Home, live Today card: "Passed, if taken" for the last 7 and 30 days, under the automatic line. Tap it for the split by the rule that did the passing: trade check cushion, likely line floor, later buy cushion, price fell since the read and the rest.
- [new] A minus is money the rule saved, a plus is money it left on the table, so each rule can be judged on weeks and not on one morning.

## 1.3.200 (Dec 10, 2026): the right reason on a passed live trade

- [fixed] Live trades passed at the trade check said "there was no likely-line reading for this coin yet" when there was one. They now give the real reason, such as the likely line landing under your floor or a dip that went too deep. Which trades are taken has not changed.

## 1.3.199 (Dec 9, 2026): a Labs line for the likely line check

- [new] Labs: "Claude's pick, later watched, likely line 0.6% clear", next to the "no likely line check" line, so the chart shows the playbook with the check and without it by name. Shown while the paper likely line floor is on.

## 1.3.198 (Dec 9, 2026): market count at full size

- [fixed] Home, Today cards: the "on 3 markets" count was set smaller and fainter than the numbers beside it. It now matches them.

## 1.3.197 (Dec 9, 2026): paper counts buys and markets too

- [improved] Home, paper Today card: with more than one paper account the counts are buys across all of them, and the line says how many markets they were on, for example "60 trades on 6 markets, 60 won". The tiles count the same way.

## 1.3.196 (Dec 9, 2026): how many markets today's trades were on

- [new] Home, live Today card: the Automatic line says how many different markets the settled trades were on, for example "17 settled on 3 markets". Shown when several accounts bought the same market.

## 1.3.195 (Dec 8, 2026): Labs line for leads that are not new

- [new] Labs: "Claude's pick, later watched, lead not new". The same playbook, but a trade-check buy is passed when the coin was on the other side of its target 20 minutes earlier. Paper only, to see whether those buys keep doing worse.

## 1.3.194 (Dec 8, 2026): likely line floor for Full Signal picks

- [new] Live settings, Full Signal picks: "Likely line clear, at least (%)". A pick is passed unless its likely line lands at least that far on the winning side of the target. It is the same check the trade check already had for Claude's pick.
- [new] It starts at 0.6 on every account. Each account can set its own, and 0 turns it off.
- [improved] The purple Full Signal glow and the pass reason on the coin follow the new floor.

## 1.3.193 (Dec 8, 2026): edge cards name the reference rule

- [fixed] Edge search cards said "yours" for the rule they compare against. It is the search's fixed reference rule, not the settings saved now, so the cards say "reference" and the rule is spelt out above them.
- [new] A note above the cards when your saved settings have moved away from the reference rule, since a card may then list a change you already run.
- [fixed] "Extra trades" cards had the shared-trades figure the wrong way round. It is the share of the edge's own trades that the reference rule already takes.

## 1.3.192 (Dec 8, 2026): edge search cards you can read

- [improved] Labs, Edge search: each found edge is now a card that leads with what it changes against your rule ("Buys up to just under 97c, yours: 95c"), lists what stays the same in one line, and shows its 30-day figures beside your rule's.
- [improved] Each card says whether it would replace your rule or run beside it, and names the Labs chart line it is drawn as.
- [improved] Plain wording for the terms (cushion, worst dip, path steadiness, later buys, crowd rule) under the cards, and a clearer intro and market line.
- [fixed] Found edges past the third said they were on the chart. Only the first three are drawn, and the cards now say so.

## 1.3.191 (Dec 8, 2026): paper shows the day's high and low

- [new] Home, paper Today card: the day's high and low with the time each was reached, the same as the live card.

## 1.3.190 (Dec 8, 2026): the price-fell skip starts at 2c

- [improved] "Skip if the price fell since the read" now starts at 2c on every account instead of off. An account that already saved its own number keeps it, and a saved 0 still turns it off.

## 1.3.189 (Dec 8, 2026): skip when the price fell since the read

- [new] Live settings, Orders and fills: "Skip if the price fell since the read". The ask is read once more right before an automatic order goes, and the trade is passed when it has dropped by your number of cents or more. Off (0) until you set it, each account its own. Covers trade check buys, later buys and Full Signal picks.
- [new] The pass shows on the coin and in Trades with both prices, for example "the price fell 2.1c since the read (91.1c to 89.0c)".

## 1.3.188 (Dec 8, 2026): The least lead holds at every buy

The least lead by coin was checked at the trade check only, so a later buy could go into the paper book under it. It now holds at every paper buy but one by hand, and each trade's details say what the floor read. Request 21.

- [fixed] Paper settings, Least lead at the buy (was "at the trade check"): later watched, high confidence later, second look, Full Signal picks and the BTC catch-up are now held to the coin's floor too, on the reading taken at that buy. A buy by hand still skips it. The paper book is rescored from the whole log, like the price band, so a later buy under its floor leaves the book.
- [new] A trade's details have a Least lead row when its coin has one: your floor, the lead the reading put the coin at (to three decimals) and whether it passed. Later watched keeps looking for a minute that clears the floor instead of stopping at one under it.
- [fixed] On a trade's chart, the lead and cushion at the buy are now the reading the floor judged, when the trade has one. They came from the chart's own price path, which can sit a hair under the reading on a trade that passed, so a floor of 0.6% could show "lead 0.57%" on a trade bought at 0.63%.
- [improved] Full Signal picks and BTC catch-up picks keep the lead at the buy from this version on, so the floor and the export can read it. Picks from before have none kept and stay as they were.

## 1.3.187 (Dec 7, 2026): The chart's buy label says "lead"

- [fixed] On a trade's chart, the label at the buy read "cushion 1.3 moves, 0.59% clear". That percent is the coin's lead over the target at the buy, not the likely line, but both were worded "clear", so it looked as if a trade had been bought under the 0.6 likely line floor. The label now reads "lead 0.59%". The likely line stays on the At the buy row as "Likely line +0.86% clear".

## 1.3.186 (Dec 7, 2026): Paper export in the live export's shape

The paper trades file under Trades now has the same columns as the live trades file under Live, so paper and live can be set side by side to see whether a setting is working. Request 20.

- [new] Trades, Export CSV: every settled paper trade the book took, with the account, buy and close times, minutes left at the buy, playbook, price, contracts, cost, result, profit, sale price on a cash-out, target and settled value, the readings at the buy (lead, moves clear, 10-minute move, trend and likely line, lead new share, deepest wrong side, straightness, where the reading came from), later buy and the check edge. The same columns in the same order as the live export, plus one at the end, in_paper_run, that says whether the trade counts in the current paper run.
- [improved] The paper and live files are written by one builder, so the two cannot drift apart again. The paper file is named kalshi-paper-trades-<date>.csv beside kalshi-live-trades-<date>.csv.

## 1.3.185 (Dec 7, 2026): Likely line percent in the coin preview

- [new] The coin preview's "Likely by the close" tile now shows how far past the target the likely line lands on your side, for example "+0.78% clear of target". Green at 0.6% or more, red when it is headed to the wrong side.

## 1.3.184 (Dec 7, 2026): Least lead boxes say what they hold

- [improved] Paper settings, Least lead at the trade check: a box typed in that reads the same once tidied (0 is off like a blank, a third decimal is dropped) now says what the lead reads instead of a bare "Nothing changed". Request 19.
- [improved] When the tracker answers a settings save with "Nothing changed", it says what least lead it already holds, and the form is drawn again from the tracker's own numbers, so a form left open from before a save on another device shows the real values instead of keeping the old ones.
- [improved] The boxes themselves could not be made to fail on 1.3.182 or 1.3.183: setting, changing, adding a coin, clearing, 0, saving after a reload and on a phone-sized screen all went through, by hand and in a script. If a save still comes back as nothing changed, the message now names the values on each side, which is what to send with the next request.

## 1.3.183 (Dec 7, 2026): Likely line on the trade's At the buy row

- [new] A trade's details now show the likely line at the buy next to the cushion, swing and path: "Likely line +0.89% clear", in green at 0.6% or more, or "wrong side" when the coin was headed the other way.
- [improved] Trades bought before this update show it when the reading was kept with the buy or taken within two minutes of it at the trade check. A later buy with no reading of its own leaves it out rather than borrowing the trade check's.

## 1.3.182 (Dec 7, 2026): Least lead at the trade check, coin by coin

- [new] Paper settings, The rule: Least lead at the trade check (%), one box per coin. A coin with a number is bought only when its price sits at least that far past its target on the leading side at the check (the board's "% vs target" figure), on top of every other check, whichever playbook runs. A blank coin is not checked. Request 18.
- [new] The paper book is rescored from the whole log when the floor changes, like the price band, and the scanner's would-buy says when a coin is under its floor.
- [improved] Tested on 82 days of history (Aug 21 to Nov 10): a floor makes each trade a little surer and cuts the count a lot, and the trades it drops were still winners on average, so every floor tried made less in total. 0.3% on every coin kept 4,962 of the rule's 7,887 trades at 94.8% won (from 94.2%) and $2,778 (from $3,663). BTC at 0.6% was 23 trades and lost $57. Live settings do not have it yet.

## 1.3.181 (Dec 5, 2026): Chart hover boxes stay on screen

- [fixed] Hovering or tapping near the right edge of the Labs chart on a phone pushed the box off the left side, cutting the names ("aude's pick, later watched"). The box now stays inside the chart, and long names wrap. The same fix applies to the other line charts.

## 1.3.180 (Dec 4, 2026): "409 order already exists" no longer hides a real trade

- [fixed] An account could show Error with "order ... refused: 409 order already exists" while Kalshi had in fact taken the order. When the first Kalshi server drops the answer, the tracker sends the same order to the second one, and that one refuses it as a copy. The row was then kept as an error with nothing filled, so the trade was missing from the account's day, its counts and its protect profit room. Now, on that answer, the tracker looks the order up on Kalshi and records what actually filled, at what price, with its fees.
- [fixed] Rows already marked this way in the last three days are looked up once when this update arrives and corrected if Kalshi shows a fill, and the account's Error clears.
- [improved] The order keeps the same id when it is resent, which is what stopped it being bought twice.

## 1.3.179 (Dec 4, 2026): The likely line Labs line compares again

- [fixed] With "Trade check: likely line clear" set in paper settings, Claude's pick, later watched in Labs already used it, so the "Claude's pick, likely line clear" line came out identical (+$800.78 both) and showed nothing. While the floor is on, that line now runs as "Claude's pick, later watched, no likely line check", the same playbook without the floor, so the gap between the two lines is what the floor is doing. Set it back to 0 and the line is the 0.6% test again.

## 1.3.178 (Dec 4, 2026): Claude's pick, likely line clear on the Backtest page

- [new] The Backtest page has Claude's pick, likely line clear: Claude's pick at the trade check, only when the likely line lands 0.6% or more clear of the target. The same bar as the live setting and the Labs line, for the trade check buys (the Backtest rows have no later buys).
- [new] Real readings, not estimates. For "Mine" it uses the likely line the tracker recorded at each trade check. For the history, every trade's likely line was worked out from Coinbase's minute prices the same way the tracker reads a past trade, which filled 9,740 of the 9,743 trades. A trade with no reading is left out rather than guessed.

## 1.3.177 (Dec 4, 2026): Analytics by half hour

- [improved] The hour of day grid in Analytics is now by half hour: 48 cells, 12:00a through 11:30p. A trade counts in the half hour its window ran in, so the 8:15 to 8:30 window (bought at 8:20) is under 8:00a, the same half hours you can switch off in Live settings, Schedule.
- [improved] Hover or tap a cell for its trades, wins, losses and net.

## 1.3.176 (Dec 4, 2026): Home's release chip matches the blackout

- [fixed] The chip on Home before a big US release still read "Full Signal sits out". It now reads "No automatic buys 8:15 AM to 8:45 AM · Jobs report", since the blackout covers every automatic buy.

## 1.3.175 (Dec 4, 2026): The release blackout now stops every automatic buy

- [improved] Sit out big US releases is now a blackout for the whole account. From 15 minutes before to 15 minutes after CPI, the jobs report and PPI (8:15 to 8:45 AM ET), and 1:45 to 2:45 PM on Fed days, no automatic buy goes out: not Claude's pick at the trade check, not its later buys, not Full Signal picks. Before this it only stopped Full Signal picks.
- [improved] The switch has moved from Full Signal picks to Schedule in Live settings, and it no longer depends on Full Signal picks being on. It stays on for every account unless you turn it off, Main and each sub account by its own setting.
- [improved] Buys by hand are not blocked. A coin skipped in the blackout says so in its reason, and the Market news page now says automatic buys sit each release out.

## 1.3.174 (Dec 3, 2026): The protect profit tag is no longer cut off on the web

- [fixed] On a computer the tag under an account's Today figure was cut off after the dollar sign ("keeps 75% · $"). The Today column is now wide enough for the whole tag, dollars included.
- [improved] In a narrower window, where there is no room to widen the column, the tag becomes a line across the account's row, the same as on a phone: "Protecting profit: keeps 75% of today's high, $35.75".

## 1.3.173 (Dec 3, 2026): See which accounts are protecting profit, and how much

- [new] On the Accounts panel on Home, an account that has reached a protect profit step now shows it for the rest of the day: the share being kept and the dollars that comes to, for example "keeps 50% · $22.60". On a phone it is a line across the account's card: "Protecting profit: keeps 50% of today's high, $22.60".
- [improved] Before this the only sign was the status word changing to Protecting, which appears once the account has already stopped buying. The new tag appears as soon as the step is reached, while the account is still trading.
- [improved] On desktop, hover the tag for the day's high, the step it passed, the level buys stop at and the next step up. An account with no tag has not reached its first step yet.

## 1.3.172 (Dec 3, 2026): Last night's final window no longer shows up as today

- [fixed] After midnight ET, live trades from the 11:45 PM window, which closes at exactly 12:00 AM, were shown as today's in some places and yesterday's in others. The header tile counted them ("11 won"), the day's high showed their profit at 12:00 AM and each account's chart drew them, while Today read $0.00 and the accounts said "no trades yet". They now count toward the day they were traded in everywhere: the header tile, the day's high and low, the account charts and counts, the live Trades list by day, and the daily, weekly, best and worst day figures in live Analytics.
- [improved] The money side was never affected. The tracker has always filed a live trade under the day it was bought, and its daily stop, profit targets and protect profit run on that.

## 1.3.171 (Dec 2, 2026): "Trade check: likely line clear" now saves

- [fixed] Setting "Trade check: likely line clear by (%)" for the first time on an account said "Nothing changed" and threw the number away. It now goes to the confirm step and saves like every other setting, on Main and on sub accounts.
- [fixed] The same fault can no longer swallow a new setting: a field that has never been saved on an account always counts as a change.

## 1.3.170 (Dec 2, 2026): Paper can run as up to ten accounts

- [improved] Paper accounts now goes up to ten, from four. Tap the accounts chip on the Paper home page and pick a number. Each paper trade is priced off the order book for all of them buying together, so more accounts means a slightly worse average price, more so on a thin coin.
- [improved] The backtest's "Accounts buying at once" goes up to ten as well.
- [improved] Your number stays where it was until you change it, and trades already booked keep the count they were booked with.

## 1.3.169 (Dec 2, 2026): A profit target across all accounts, and paper settings laid out like live

- [new] Profit target, all accounts (Live settings, Money, on Main). One target for today's result on Main and every sub account added up. Once the total is at or past it, no account makes a new automatic buy for the rest of the day. Each account's own daily profit target still applies, so an account stops at its own target or when the total gets there, whichever comes first. It is off (0) unless you set it. Buys by hand are not blocked.
- [new] With that target set, the profit bar on the all-accounts view on Home measures against it, and a skipped coin says the target across all accounts is hit.
- [improved] Paper settings now use the same groups, in the same order, as Live settings: Money (paper run, starting bank, size per trade, daily stop), The rule, Later buys, then Protect the day and the rest. Orders and fills and Full Signal picks stay on Live only, since paper places no orders and takes Full Signal picks from its switch on the Paper tab. No setting changed value or meaning.

## 1.3.168 (Dec 2, 2026): Trade size can go above $50

- [new] The most a live trade can be set to is now $500, up from $50, for the main account and every sub account. Nobody's size changes with this update. Raise it yourself under Settings, Live account, or on a sub account's own settings.
- [improved] Sizing playbooks and buys by hand follow your saved size as before, so they can go above $50 once you raise it.
- [improved] Worth knowing before you go big: a win at about 92 cents pays roughly 8% of the stake and a loss takes all of it, and a large order can fill at a worse price than a small one because the best price often has only so many contracts on it. The daily stop, protect profit and cash floor still apply.

## 1.3.167 (Dec 2, 2026): Accounts stopped by the protect profit bug restart on their own

- [fixed] An account that was stopped today because a protect profit step was lowered after a loss now starts trading again by itself, once, when this update arrives. You no longer need to save the step up and back down. An account that is really protecting profit, sitting at or above the level it keeps, is left as it is.

## 1.3.166 (Dec 2, 2026): Protect profit no longer fires on an old high after you change the steps

- [fixed] Changing a protect profit step after a loss could stop the account for the rest of the day. The new step was checked against the day's high from before the change, so lowering a step from $50 to $40 after the account had been up $45 and then lost made it count as "protecting today's profit" on money it was never set to keep. Now, when you change the steps while none is reached, the high is measured from that moment: the result at the time of the change, then whatever it climbs to after.
- [improved] A change made while a step is already reached leaves the high alone, so the level being kept can't be shaken off by editing the numbers. Turning protect profit off still lifts it.
- [improved] The same applies to sub accounts that follow Main's rules when Main's steps change, and to an account set back to follow Main.

## 1.3.165 (Nov 30, 2026): Likely line as a trade-check rule, and tidier account chips

- [new] "Trade check: likely line clear by (%)" on Paper and Live settings, each account's own. Above 0, a trade-check buy by any Claude's pick playbook also needs the likely line to land that far clear of the target. 0.6 matches the Labs line "Claude's pick, likely line clear". Off (0) until you set it.
- [improved] When a coin is passed for it, the reason shows with both figures. Later buys keep their own rules.
- [improved] On the web, the account chips under Kalshi cash sit on an even grid, every chip the same width with cash on the left and today's result on the right. The phone keeps its single scrolling row.

## 1.3.164 (Nov 30, 2026): A trade sold early for a profit counts as a win

- [fixed] A trade you sold before the close was counted as a loss everywhere wins are counted, even when it sold for a profit. It now goes by the money: sold for more than it cost is a win, sold for less is a loss.
- [fixed] This corrects Won today on each account, the Today tiles, all-time totals, the Trades summary and Analytics, for past trades as well as new ones.

## 1.3.163 (Nov 30, 2026): Final minute chart agrees with its clock

- [fixed] The final minute chart could say "58s to come" while its clock read 0:36. Kalshi's own count of seconds had been read once early in the minute and not refreshed, and that stale count replaced the tracker's. The label now reads the clock, and Kalshi's count is only used while it is within 3 seconds of it.
- [fixed] The same stale count fed the "to lose, the last Ns would have to average" line, which is now worked from the right number of seconds.

## 1.3.162 (Nov 30, 2026): Swing on every coin's readings

- [improved] The Swing reading now always shows in a coin's row of readings, right after Cushion. It used to appear only at -2 or worse. It reads "none" when the coin has stayed on its side, turns amber from -1.5 and red from -2.
- [improved] Hover or tap it for what it means and where Claude's pick and your Full Signal picks cut off.

## 1.3.161 (Nov 30, 2026): Full Signal picks skip a coin that swung too far

- [new] Full Signal picks have a swing limit. Swing is how far the coin got onto the wrong side of its target in the last 30 minutes, in usual moves. A pick whose coin swung 2.5 moves or more the wrong way is now passed, however good it looks at the buy.
- [new] The setting is "Skip if it swung past" under Buy Full Signal picks on Live settings, each account's own. It starts at 2.5 for every account; 0 turns it off.
- [improved] When a pick is passed for its swing, the scanner says so, and Full Signal on paper follows the same limit.
- [improved] In 97 days of history the picks past 2.5 were about 1 in 16 and lost money in both halves of the period.

## 1.3.160 (Nov 29, 2026): Move money fits a phone screen

- [improved] On a phone, Move money no longer needs scrolling. Each account is one slim row with its name and cash, two to a line, and the Swap button sits on the To line.
- [improved] The stock "transfers stay inside Kalshi" line is dropped on phones to save room. Warnings, such as a trade being open, still show.

## 1.3.159 (Nov 29, 2026): Make even without Main

- [new] In Make even you can now untick Main. The ticked sub accounts are then evened out between themselves, from their own total, and Main ends with what it started with.
- [improved] The money still passes through Main on the way, since Kalshi has no direct road between sub accounts, and the form says so. It needs at least two sub accounts ticked.

## 1.3.158 (Nov 29, 2026): The phone page jump, found

- [fixed] Home on an iPhone jumped about one Accounts card down, onto the Live board, moments after you lifted your finger. The Scroll log showed it was Safari's own place-keeping going wrong when the block you were reading refreshed. That is now switched off and the page keeps your place itself, which does not follow a refreshed block to its neighbour.
- [improved] The page's own place-keeping from 1.3.150 now runs in every browser. It had been off on phones whose Safari reported having its own.
- [improved] The Scroll log also notes when a refresh changes the page's height by a lot, in case anything is left.

## 1.3.157 (Nov 29, 2026): Wins and losses on every Today tile

- [improved] The Today tiles on Home (Claude's pick, Claude's pick late, Full Signal early and late) now show won and lost, for example "74 won · 4 lost", with the lost count in red once there is one. They used to show wins only.
- [improved] The paper tiles show the same.

## 1.3.156 (Nov 29, 2026): Weekly P&L on Analytics

- [new] The Daily P&L card on Analytics has a Day / Week switch. Week shows a bar for each week, Monday to Sunday Eastern, and under it a list of the weeks, newest first, with the result, days traded, trades and win rate.
- [improved] Weeks cover every trade on record whatever range the page is on, the week in progress is marked "so far", and the list follows the accounts and paper or live view you have picked.

## 1.3.155 (Nov 29, 2026): All-time high and low on Analytics

- [new] Analytics has two more tiles: All-time high and All-time low, the highest and lowest your running total has stood, each with the day it got there and how far the total is from it now.
- [improved] On the 7D or 30D range they show the high and low inside that range, and follow the accounts and paper or live view you have picked.

## 1.3.154 (Nov 29, 2026): Chasing the page jump on phones

- [fixed] A phone's toolbar sliding away mid-scroll no longer rebuilds the whole page under your finger. Only a change of width does.
- [new] Release notes has a "Scroll log" link. If the page jumps by itself, the log on that device shows when, from where to where, and what the page was doing just before. It stays on your device.

## 1.3.153 (Nov 29, 2026): Tidier money row on Home

- [improved] The "Trades logged" figure is gone from Home. It covered Main alone beside figures for every account, and the Win rate and Average trade tiles under it already say the same thing.
- [improved] "Money in" is now a button on the Accounts card, with Move money, Make even and Sweep to Main.
- [improved] With no deposits entered, the Put in, Worth now and All time row hides instead of showing an empty box.

## 1.3.152 (Nov 28, 2026): What the passed coins would have made

- [new] The "passed" count on Home now ends with a dollar figure, for example "136 passed (118-16, -$384.36 if taken)": what those coins would have made if bought, each at its own price at the trade check and at the account's trade size, after fees.
- [improved] It works per account and on All accounts, and only counts passed coins whose market has settled, the same ones in the won-lost pair.

## 1.3.151 (Nov 28, 2026): See a friend's settings, read only

- [new] When you open a friend's dashboard, Paper settings and Live settings are now in the menu. Every field, switch and button on them is dead: you can open the groups and read, and nothing can be changed.
- [new] Live settings show only if your friend has "share my live account" on, the same switch that already shares their live account.
- [improved] While you are on a friend's dashboard, their entry in the menu reads "Back to mine" and takes you home.

## 1.3.150 (Nov 28, 2026): Home stays where you are reading on a phone

- [fixed] On a phone, Home kept jumping while you read below the Live board. The board grows by a tall card each time a trade is bought and shrinks when the window settles, and iPhone Safari does not hold your place when that happens, so the page slid by the difference. The page now holds the spot you are reading through those changes.
- [fixed] The same hold covers the account strip gaining and losing its payout lines, the scanner, and the page's regular refresh.
- [improved] At the very top of Home nothing is held, so a new trade still appears at once when you are watching the board.

## 1.3.149 (Nov 27, 2026): Pages on the paper pick lists

- [improved] The BTC catch-up dialog lists its buys 8 a page, newest first, with Newer and Older buttons and a count, instead of one long scrolling box.
- [improved] The Full Signal on paper dialog pages the same way.

## 1.3.148 (Nov 27, 2026): Sweep to Main

- [new] Sweep to Main, next to Make even on the Accounts card. Set how much to leave in each account (it starts at $300 and remembers your figure on this device) and everything above it goes back to Main.
- [new] The form is the preview: every account's cash now, after, and the amount swept, redrawn as you type or tick accounts in or out. Then hold to confirm.
- [improved] An account with a trade open is passed over and the rest still sweep. Amounts under $1 over are left alone, and if a step fails part way it stops and says what had already moved.

## 1.3.147 (Nov 27, 2026): Best day and worst day on Analytics

- [new] Analytics has two more tiles after Green days: Best day and Worst day, each with the result, the date and how many trades won. They follow the range, accounts and paper or live view you have picked.

## 1.3.146 (Nov 27, 2026): A new lab, Claude's pick, likely line clear

- [new] Labs has a test line: Claude's pick, later watched, where a trade-check buy also needs the likely line to land at least 0.6% clear of the target. Later buys are unchanged. Labs only; it can't be picked as a paper or live playbook.
- [improved] Its description says plainly that the 0.6% mark came from a small sample, so judge it on how it does from Nov 27 on, next to Claude's pick, later watched.

## 1.3.145 (Nov 27, 2026): Clearer no-fill note

- [fixed] A missed order whose price came back under the limit read "-2.6¢ over the limit". It now says "2.6¢ under the limit" and that the price had dropped back after the order missed.

## 1.3.144 (Nov 26, 2026): A cleaner summary on Live and Paper settings

- [improved] "What live takes right now" is a short list instead of one long paragraph: playbook, what it buys, price, trades a window, hours it sits out, size, day stops, profit protection and orders, one a row.
- [improved] Days with the same off hours are joined, so five weekday lines read "Mon to Fri 9:00 AM to 9:30 AM".
- [improved] On a phone, the "Different from paper" chips fold into one line with a count. Tap it to see the list.
- [improved] On a phone, the buttons under the summary sit in a tidy grid instead of running off the card.

## 1.3.143 (Nov 26, 2026): Copy Main's settings, and make accounts even

- [new] Copy all of Main's settings to a sub account in one go. On Live settings, a sub account's card has "Copy all of Main's settings", and Main's card has "Copy to every sub account". It copies the live rules, playbook, trade size and daily loss cap. Each account keeps its own cash floor, no account is switched on or off, and no money moves. You see what will change first and hold to confirm.
- [new] Make even, next to Move money on the Accounts card. It adds up the cash on the accounts you tick and brings each to the same amount. The form shows every account's cash now, after, and the change before anything moves, then you hold to confirm.
- [improved] Make even will not run while an account in the split has a trade open, leaves differences under $1 alone, and if a step fails part way it stops and says what had already moved so you can run it again.

## 1.3.142 (Nov 26, 2026): the settling line follows the cash

- [fixed] Home: when Kalshi paid a win before the tracker had read the result, the line went on saying "Settling", then "Paying out" for money that was already in the cash figure. It now checks the cash from before the close first and says nothing once the money is there.
- [fixed] A position held only by a sub account (its own settings, or a hand buy) waited up to a minute longer for its result than the others. It now gets the same 10-second look.

## 1.3.141 (Nov 26, 2026): room above the settling line

- [fixed] Home: the "Settling" line sat tight under the cash figure and touched it on a phone. It now has space above it.

## 1.3.140 (Nov 26, 2026): what is settling, under your cash

- [new] Home, under Kalshi cash: a line that says what is in flight after a window closes. "Settling 4 positions, $216.00 if they win" while Kalshi has not posted results yet, then "Paying out +$54.00" once a win is called and the cash is on its way. It clears when the cash arrives.
- [new] An account's cash figure pulses while it is waiting on a result or a payout, so you can see which numbers are about to change.
- [improved] The tracker now looks for Kalshi's result every 10 seconds for the first three minutes after a close. It was every 20.
- [improved] Kalshi posts a result a minute or two after the close and pays a little after that. That part of the wait is on their side and cannot be shortened.

## 1.3.139 (Nov 26, 2026): "Off now" on the Home tiles

- [improved] Home: a Full Signal tile whose buying has been switched off since it traded today keeps its numbers and adds "Off now, bought earlier". With no trades today it still just says Off.

## 1.3.138 (Nov 26, 2026): settings notes that follow your settings

- [new] In Settings, each Full Signal setting now has a line above its note that says what the current value means in plain numbers, and it rewrites itself as you type, before you save. The price settings show the band you are buying, what a win pays and a loss costs at that price, and the win rate needed to break even.
- [new] The same live line is on Most trades a window, the later-buy cushion and Sit out US holidays.
- [improved] Home: when Full Signal early buys are off, the "Full Signal, early" tile says Off, not "0 yet". Both Full Signal tiles say Off when Buy Full Signal picks is off.

## 1.3.137 (Nov 26, 2026): highest price for Full Signal picks

- [new] Highest price for Full Signal picks, a setting for each account (90¢ to 96.5¢), next to Lowest price in Settings.
- [improved] It starts at 96¢ for every account. Until now the top of the band was fixed at 96.5¢, so picks between 96¢ and 96.5¢ are passed unless you raise it.
- [improved] The purple glow, Full Signal on paper and the reason shown in Trades all follow it.

## 1.3.136 (Nov 26, 2026): no sideways scroll on the menu

- [fixed] The left menu no longer scrolls sideways in a small window. The mode badge drops under the name when there is no room beside it, and the menu's own scrollbar is thinner.

## 1.3.135 (Nov 26, 2026): Check box fix

- [fixed] In Settings, the "≥ +" in front of the Least Check number sat on top of the first digit. The box now leaves room for it.

## 1.3.134 (Nov 26, 2026): Full Signal cushion and price floors

- [new] Least cushion for Full Signal picks, a setting for each account (1.3 to 3). On the first live picks, the ones with a cushion under 2 won far less often than the ones at 2 or more.
- [new] Lowest price for Full Signal picks, a setting for each account (85¢ to 94¢). Picks under 88¢ lost money live and in both halves of 98 days of history.
- [improved] Both start at what every account had (1.3 and 85¢), so nothing changes until you move them. They sit under "How strong a pick has to be" in Settings.
- [improved] The purple glow uses the lowest floors among the accounts buying Full Signal picks, and Full Signal on paper follows the Main account's floors.
- [improved] A pick passed for either reason says so in Trades.

## 1.3.133 (Nov 26, 2026): sit out US holidays

- [new] Sit out US holidays, a switch in Settings under Schedule for every account and for paper. On a holiday the account makes no buys of any kind, midnight to midnight Eastern: the trade check, later buys and Full Signal picks all pass. Positions already open still settle.
- [new] The days covered are listed under the switch: the US market holidays plus the thin days beside them (the day after Thanksgiving, Christmas Eve, New Year's Eve).
- [improved] A buy passed for this reason says which holiday in Trades.
- [improved] It starts off for every account. An account with its own settings has its own switch.

## 1.3.132 (Nov 25, 2026): paper as up to four accounts

- [new] Paper can buy as up to four accounts at once, the way live does with Main and its subaccounts. Tap the trade-size chip at the top of the Paper header to pick 1 to 4.
- [new] Each account buys the paper trade size of the same coin in the same second, and every trade is priced off the order book for all of them together, so a bigger combined order pays the worse prices it would in real life.
- [improved] The stops are each account's: the daily stop, profit target and protect profit levels count once per account, and the Paper header shows them that way.
- [improved] It applies from the next trade. Trades already booked stay as they were, and it starts at one account.

## 1.3.131 (Nov 25, 2026): Full Signal and BTC catch-up on paper

- [new] Full Signal picks can run on paper, on top of the paper playbook. Paper buys the picks live would, at paper's trade size and the real order book, and follows the Main account's live Full Signal settings as they stand (Check, picks a window, early buys, the wait after the check, the last minute and the release blackout).
- [new] BTC catch-up can be added to the paper bank too. Until you add it, it keeps logging as a test outside the bank.
- [improved] The Paper header's Today card has four tiles: the playbook's trade-check buys, its later buys, Full Signal and BTC catch-up. Tap either of the last two for its picks and its switch. A dashed tile is not in the bank.
- [improved] One position a market on paper: a coin the playbook already holds is not bought again by Full Signal or BTC catch-up.
- [improved] Both switches start off, and neither touches live trading.

## 1.3.130 (Nov 25, 2026): BTC catch-up in Labs, with history

- [new] BTC catch-up is now a line in Labs, filled in from Nov 2 so it can be compared with the other labs from the same start.
- [improved] From Nov 25 on, its picks are priced at the real order book. Earlier picks use quoted prices, and before Nov 19 those quotes were estimated, so the early part of the line flatters it.
- [improved] It stays a test: Labs only, and it cannot be picked as the paper or live playbook.

## 1.3.129 (Nov 25, 2026): BTC catch-up test and a clearer Paper header

- [new] BTC catch-up, a paper test: when five or more other coins are at 85¢ or better on one side and BTC leans the same way but is still 80¢ to under 85¢ (cushion 0.6 or more, 3 to 8 minutes left), it logs what $50 would have bought at the real order book. It is a log only: not in the paper bank, the labs or live trading.
- [new] Tap the BTC catch-up tile for the rule, its record so far and every pick it has logged.
- [improved] The Paper header's Today card now splits the day: the playbook's buys at the trade check, its later buys, the BTC catch-up test on its own line, and any trades by hand.

## 1.3.128 (Nov 25, 2026): Market news

- [new] Market news in the menu: the big US releases that move crypto (CPI, the jobs report, PPI and the Fed decision), with the next one at the top, when Full Signal picks pause for it and how long until then. While a pause is on, the top says so.
- [new] It shows which of your accounts sit releases out, which trade through, and which have Full Signal off, with a link to change it.
- [new] The calendar lists this week first, then the next two months; the rest of the year folds under a link.
- [improved] The chip on Home before a release and the date list in Live settings both open Market news.

## 1.3.127 (Nov 25, 2026): chat fits the screen on the web

- [fixed] On a computer the chat ran past the bottom of the window, so you had to scroll down to reach the box to type in. It now ends at the bottom of the window whatever its size, with the message box always in view, and the friends list beside it matches its height.
- [improved] Long messages wrap at a comfortable width on wide screens instead of running across the whole page. The title above the chat takes less room. Phones are unchanged.

## 1.3.126 (Nov 25, 2026): Full Signal picks sit out big US releases

- [new] No Full Signal pick from 15 minutes before to 15 minutes after CPI, the jobs report and PPI (8:15 to 8:45 AM ET on those days), and from 1:45 to 2:45 PM on Fed decision days so the press conference is covered too. The market can jump either way the moment the numbers land.
- [new] It is on for every account. "Sit out big US releases" in Settings, Live, Full Signal picks turns it off for an account, and the setting lists the next few dates.
- [new] Home shows a heads-up chip from an hour before a release ("Full Signal sits out 8:15 to 8:45 AM · CPI") and while the pause is on. The scanner note says why a pick was skipped.
- [improved] In 96 days of history the picks bought in those windows won 87.5% against about 95% for the rest, and two of them were $50 losses. Claude's pick at the trade check is not affected.
- [improved] The dates come from the published BLS and Fed schedules and run to December 2027. Settings warns when fewer than 45 days are left on the list.

## 1.3.125 (Nov 24, 2026): the day's high and low

- [new] Home's Today card shows the day's high and low under the total, with the time each was reached. It is the running total of today's settled trades in the order they closed, for whichever account the card is showing.
- [improved] Under All accounts it follows every account added together, trade by trade. The day starts from $0 at midnight Eastern, so a day that never went red shows a low of $0.

## 1.3.124 (Nov 24, 2026): the status strip moved to Settings

- [improved] The strip that sat at the top of Home (each account's playbook, the daily stop, trades so far, and the Tracker, Prices and Cloudflare lights) is now a System status group at the bottom of Settings, on both the live and the paper page. Home starts with the account switch and your trades.
- [improved] The group's header shows the three lights at a glance, and the lights keep updating while the page is open.

## 1.3.123 (Nov 24, 2026): nothing cut off on the Settings page

- [fixed] On a phone the line under each group's name was cut off with three dots. Each part is now its own small tag and they wrap, so "On", "Check +2¢", "2 a window" and "early and late" can all be read.
- [fixed] Switch labels and section names wrap instead of being cut. Checked at three phone widths and on desktop.
- [improved] The account banner at the top of Settings no longer leaves an empty strip down its left side on a phone.

## 1.3.122 (Nov 24, 2026): the schedule by day of the week

- [new] The Schedule in Settings has a row of days above the grid: Every day, Mon to Fri, Sat and Sun, and each day on its own. Pick one and the half hours you switch off apply to those days only, so 9 to 10 AM can be off on weekdays and on at the weekend.
- [improved] Every day works as before. In a day view a half hour that is off every day shows locked, and in the Every day view a dot marks a half hour that is off on some days only. Each day's button counts what it has off.
- [improved] Paper and live each keep their own, the same as before, and the day is the Eastern one. Nothing already saved in a schedule is changed.
- [fixed] Tapping a section in the Settings list sometimes took three or four tries to get there. It goes straight to it on the first tap now.

## 1.3.121 (Nov 24, 2026): Mitch pick is now Full Signal pick

- [improved] The purple-glow rule is renamed Full Signal pick everywhere: the scanner, settings, trade rows and chips, Today, Labs and the notes on why a coin was or was not bought. The name says what it waits for: price, cushion, the Check and the other coins all agreeing.
- [improved] Only the name changed. The rule, its settings and their values are the same, and "Buy Mitch picks" is now "Buy Full Signal picks".
- [improved] Notes saved on trades before this update keep the old name, and so do earlier entries below.

## 1.3.120 (Nov 24, 2026): Sounds matches the new Settings page

- [improved] The Sounds group was still the old card sitting inside the new one. It now has the same look as the rest of Settings, and its header says what is picked, for example "On · To the moon for a win · Rug pull for a loss".
- [improved] The note about phone notifications is reworded; the sounds themselves and how they save are unchanged.

## 1.3.119 (Nov 24, 2026): a new Settings page, and Today split four ways

- [new] Settings are regrouped by what they decide: Money, Orders and fills, The rule, Mitch picks, Later buys, Protect the day, Cash out early, Your mix, Schedule and Sounds. Each group is a card that folds, with its own colour and a one-line summary of what it is set to right now.
- [new] Mitch picks have their own group with a bar of the 15-minute window that lights up the stretches when that account can buy, and updates as you change the settings. Its settings are sorted into how strong a pick has to be, early buys and late buys.
- [new] On/off settings are two-button switches. A setting that does nothing while its switch is off is dimmed and says which switch it is waiting on.
- [new] "Find a setting" filters the page as you type, and the section list follows where you are on the page.
- [improved] Long notes show their first sentence with a More link for the rest. On a phone the groups start folded so the page is short, and the save bar only appears when there is something to save.
- [improved] Nothing about how settings save has changed, and no setting was moved to a different value.
- [new] Home's Today card splits the automatic trades four ways: Claude's pick at the trade check, Claude's pick late, Mitch pick early and Mitch pick late.

## 1.3.118 (Nov 24, 2026): early cushion back to 2

- [improved] The cushion a Mitch pick needs before the trade check starts at 2 again. The move to 2.5 in 1.3.117 is undone: early buys at 2 or more had not lost, and most of them sat between 2 and 2.5.
- [improved] The "Mitch picks before the trade check" switch from 1.3.117 stays.

## 1.3.117 (Nov 24, 2026): early Mitch picks

- [improved] The cushion a Mitch pick needs before the trade check now starts at 2.5, up from 2. An account still on the old start of 2 moves to 2.5 once; any other number you set is left alone.
- [new] "Mitch picks before the trade check" in each account's live settings. It is on to start, as before. Turn it off and that account only buys Mitch picks in the later stretch of a window.
- [improved] The scanner note says when an early pick is being held back by either one.

## 1.3.116 (Nov 24, 2026): two time limits on Mitch picks

- [new] "Mitch picks: stop with this many minutes left", 4 to start. No Mitch pick is bought later than that. A late buy pays a few cents and can lose the whole stake on a last-second move, and the 90 days of history have no buy with under 4 minutes left, so that stretch was never tested.
- [new] "Mitch picks: after the trade check, wait until this many minutes are left", 8 to start (10 is no wait). Buys at 8 to 9 minutes left were the weak ones in history and in live trading, and skipping them costs very little.
- [improved] Both are in each account's live settings beside Buy Mitch picks, each account has its own, and the scanner note says when a pick is waiting on one of them. Buys before the trade check are not affected.

## 1.3.115 (Nov 24, 2026): hide skipped rows in live trades

- [new] A "Hide skipped" button on the live trades table, beside Today and All days. It hides the rows where no order went in, and shows how many it is hiding. It works under All accounts and under each account.
- [improved] Under All accounts a market stays on the list when any account bought it, even if another passed. The choice is remembered on that device.

## 1.3.114 (Nov 24, 2026): Mitch pick needs a cushion of 1.3

- [improved] A Mitch pick now has to be at least 1.3 usual moves clear of its target, up from 1.2, for the purple glow and for Auto-buy on every account.
- [improved] With the Check bar at +2¢ this changes few buys in 90 days of history (about 2% fewer, win rate 94.7% to 94.9%), so it is a slightly tighter guard. A before-the-check cushion setting under 1.3 now acts as 1.3.

## 1.3.113 (Nov 24, 2026): the Mitch pick Check bar is a setting

- [new] "Mitch picks: least Check" in each account's live settings, beside Buy Mitch picks. It is how much the Check has to say a contract is worth over its price before that account buys, +1¢ to +5¢, and each account has its own.
- [improved] It starts at +2¢ for every account. In 90 days of history +2¢ takes about a third as many buys as +1¢ for about half the profit and a worst day half as bad; in the first days of live trading the buys under +1.5¢ were the ones that lost.
- [improved] The purple glow on the scanner follows the setting: it uses the lowest bar among the accounts buying Mitch picks, so purple means at least one of them would take it.

## 1.3.112 (Nov 24, 2026): Mitch pick needs a Check of +1.3¢

- [improved] A Mitch pick now needs the Check to say +1.3¢ a contract or better, up from +1¢. This applies to the purple glow on the scanner and to Auto-buy on every account.
- [improved] The picks just over the old bar were the weakest in live trading. In 90 days of history the higher bar keeps most of the profit with about a quarter fewer buys, and the worst day is smaller.

## 1.3.111 (Nov 23, 2026): a cap on Mitch picks a window

- [new] "Mitch picks a window, at most" in each account's live settings, beside Buy Mitch picks. It starts at 2; set 9 for no cap. They are taken in the order they pass, and each account counts its own.
- [improved] A Mitch pick needs 7 of the 9 coins leaning the same way, so several in one window win or lose together. In 90 days of history a cap of 2 kept about three quarters of the profit and halved the worst day, and the fifth buy on in a window lost money on average.
- [improved] "Most trades a window" is unchanged and still counts every buy. The new cap counts Mitch picks only, so the trade-check buys are not limited by it.

## 1.3.110 (Nov 23, 2026): Equity ranges

- [fixed] With Analytics on 7D, the Equity card's buttons read Day, Week, 7D, and the last two were the same chart. Equity now has its own four: Day, Week, Month and All, whatever range the rest of the page is on.

## 1.3.109 (Nov 23, 2026): a Mitch pick that filled nothing is tried again

- [fixed] When several accounts send the same Mitch pick order in the same second, the first can take everything on offer and another account's order comes back with nothing filled. That account then sat out the market even when the price stayed in range. It now gets another go on the next 10-second look.
- [improved] The second order is not a blind repeat: the whole rule is checked again on a fresh reading (price band, cushion, coins leaning, the Check, likely line) and it only goes out if the buy still passes. Two more orders a market at most, same size, same top price rules.
- [improved] Accounts that already filled are left alone.

## 1.3.108 (Nov 23, 2026): how close a trade finished

- [new] A trade's replay now says how far from its target the market settled, as a percent and which side, next to "settled at" and "target". Hover or press it for the gap in price.
- [new] When the gap is under 0.03% the replay adds a photo finish note. A gap that small is thinner than the line on the chart, so a loss can look like a win there.

## 1.3.107 (Nov 23, 2026): Mitch pick needs a cushion of 1.2

- [improved] A Mitch pick now has to be at least 1.2 usual moves clear of its target, up from 1. This applies to the purple glow on the scanner and to Auto-buy on every account.
- [improved] On 90 days of history the higher bar dropped about 3% of the buys and those were the weaker ones: the win rate went from 94.0% to 94.3% and the pay per trade went up.
- [improved] The before-the-trade-check cushion setting still works the same way. A number under 1.2 there now acts as 1.2.

## 1.3.106 (Nov 23, 2026): the new phone Home, tightened

- [improved] New Home: the Mode and Live today tiles no longer sit above the tabs. Today's result and cash are one line at the top, which gives the first third of the screen back.
- [improved] Window panel: each coin card is shorter. Its status stays on one line and the reading line is compact (the bar is the cushion, then the path, the Check's edge and the win chance), so nearly all nine coins fit on one screen.
- [improved] Trades panel: an open position is one line (coin, side, size, winning or losing, time left). Tap it for the full card with the chart and Sell. The day's trades start right under them.
- [fixed] New Home: tapping an open position or a coin card could jump away from Home. Taps now only open and close the card.

## 1.3.105 (Nov 23, 2026): a new Home for phones, to try

- [new] On a phone, Home has a "Try the new Home" button. It splits Home into three panels you swipe or tap between: Window, Trades and Accounts. Each opens at the top, so there is far less to scroll past. "Classic Home" switches back at any time, and the choice is saved on that device. Nothing changes unless you turn it on.
- [new] Window panel: a compact window bar with the trade check countdown, then all nine coins as cards two across. Each card shows the leader and price, a live chart, the cushion as a bar, the path, the Check's edge and the win chance. Tap a card and it opens in place with the target gauge, every reading and Buy by hand; "Full chart and Check" opens the coin view.
- [new] Trades panel: what is open right now, then the day's trades with their stories and replays. Accounts panel: the summary, every account and the playbooks.

## 1.3.104 (Nov 23, 2026): Main no longer reads "$0.00 on crypto" by mistake

- [fixed] With sub accounts, Main could show "$0.00 on crypto" while its money was there. When a payout or a fill landed between two balance reads, the tracker took the sub accounts' money off Main's figures a second time and was left with nothing on either balance. In that state the automatic top-up had nothing to move and said nothing. The sub accounts' money is now only taken off when Kalshi's answer really included it, and an empty reading for an account that has cash is read again, not kept.

## 1.3.103 (Nov 23, 2026): the real reason live passed on a later buy

- [fixed] A later buy that paper took could show "Main · not taken: live was not trading when this market was checked" while live was on. Live had passed on it for one of its own later-buy bars and kept no note, so the page guessed. The tracker now keeps the reason, for example "later buy passed: cushion 1.11, live's later buys need 1.5", and the card shows it.
- [improved] Where there is no note from the tracker, the card works the reason out from live's settings (later buys off, the cushion bar, a paused account) and otherwise says only that Main kept no note. It no longer claims live was off.

## 1.3.102 (Nov 23, 2026): the Accounts buttons fit on a phone

- [fixed] On a phone the Move money, Pause accounts and Manage accounts buttons sat on top of the Accounts title. They now sit in their own row under it.

## 1.3.101 (Nov 23, 2026): Mitch picks before the trade check start at a cushion of 2

- [improved] "Mitch picks before the trade check: least cushion" now starts at 2 (was 1.3) for every account that has not set its own. A purple coin with more than 10 minutes left waits until it is 2 usual moves clear of its target; it is still looked at every 10 seconds and bought after the trade check at the rule's own 1. A value you saved yourself is kept.

## 1.3.100 (Nov 22, 2026): pause one account, or a few, by hand

- [new] Accounts panel on Home: "Pause accounts" (and Pause on each account's sheet) stops the tracker's own buying on the accounts you tick, for the rest of today, until a time you pick, or until you resume. The main account and every book can be paused on their own while the rest keep trading. A paused account still takes hand buys and sells, the cash out rule still acts on its open trades, and they settle as usual. A timed pause lifts itself; Resume lifts it sooner. Requested by a user.
- [improved] A paused account shows Paused in the accounts panel and on the Books page, with when it buys again, and a trade it passed on while paused says so on Trades.

## 1.3.99 (Nov 22, 2026): replays are back on live trades

- [fixed] The replay ("How it played out") was missing from live trades bought as Mitch picks or later buys. Those rows had not kept the market's target, and the page only looked for it on a trade-check record. Every live row now keeps its target, rows already made are filled in within a minute of updating, and the replay shows again.

## 1.3.98 (Nov 22, 2026): Mitch picks get their own cushion before the trade check

- [new] Live settings, under Buy Mitch picks: "Mitch picks before the trade check: least cushion". A Mitch pick bought with more than 10 minutes left has to be at least this many usual moves clear of its target. It starts at 1.3 and can be set from 1 to 3, per account. From the trade check on, the rule's own 1 applies as before. A coin under the bar is looked at again every 10 seconds, so it can still be bought if it clears the bar or once the check has passed.
- [improved] When this is why a purple coin was not bought, the Auto-buy note on its row says so with the cushion it saw and the cushion it needs. The purple glow itself is unchanged.

## 1.3.97 (Nov 22, 2026): protect profit's On / Off sits above its steps

- [fixed] In 1.3.96 the new On / Off choice for protect profit was drawn on top of the steps. It now sits above them, and the steps dim when it is off.

## 1.3.96 (Nov 22, 2026): protect profit can be switched off, and its steps cleared

- [new] Protect profit has an On / Off choice above its steps, in Paper and Live settings and for each account. Off switches every step off and keeps your numbers, so turning it back on brings the same steps back. It stays on unless you choose Off. Requested by a user.
- [fixed] A protect profit step could not be cleared: an emptied box was treated as "leave it as it was", so the old number came back. An empty box now means the step is unused, and its keep is cleared with it.

## 1.3.95 (Nov 22, 2026): Mitch pick buys keep the reading they were bought on

- [fixed] A Mitch pick buy's saved reading (cushion, dip, likely line) was the market's reading from the trade check or the later watch, not the one the buy was decided on, and sub accounts kept none of their own. Every account's row now keeps the exact reading the buy used, so the story on Trades and the CSV export match the decision.
- [new] The CSV export has a new last column, check_edge_cents_at_buy: the Check's edge at the real offer when a Mitch pick was bought.

## 1.3.94 (Nov 22, 2026): saving a setting no longer blanks the screen

- [fixed] After saving a setting, the settings page went blank for a few seconds and jumped back to the top, most noticeable on a phone. The page now stays as it is, at the same spot, and updates in place once the save is confirmed.

## 1.3.93 (Nov 22, 2026): no false error while moving money

- [fixed] Moving money out of an account could leave it showing a red "Could not move ... to the crypto shard: insufficient balance" for a minute. The automatic top-up was running in the middle of the move. It now waits for the move to finish, and a refusal right after a move is retried quietly the next minute.

## 1.3.92 (Nov 22, 2026): a purple coin that was not bought always says why

- [fixed] A purple coin could say "the tracker has not looked at it yet" when it had. The answer was lost each minute when the scanner refreshed, and a coin the tracker priced just outside 85¢ to 96.5¢ left no answer at all. The note now stays on the row and names the tracker's own price when that is the reason.
- [improved] Around the trade check the note says the 10-second look is paused (from 45 seconds before the check to 30 seconds after) and when it looks again. A half hour that is switched off now says it is the live schedule that has it off.

## 1.3.91 (Nov 22, 2026): fixes the blank page in 1.3.88 to 1.3.90

- [fixed] Versions 1.3.88, 1.3.89 and 1.3.90 opened to a blank page under the header. Two mistakes in how the page was put together for release stopped it from loading at all. Nothing was lost: the tracker kept running, trading and saving the whole time, only the page could not draw. Update to this version and reload.
- [improved] Every release is now checked to load before it goes out, so a page that cannot start can no longer be published.

## 1.3.90 (Nov 22, 2026): the paid plan switch is easier to get right

- [fixed] PAID_PLAN only counted when the name and the value were exact. A value saved with quotes around the 1, or as true, or a name in different letter case, was treated as not set. All of those now turn the paid plan's limits on.
- [improved] The Cloudflare chip says what the running worker sees: no PAID_PLAN setting at all, or one with a value it does not recognise, with what to do about each.

## 1.3.89 (Nov 22, 2026): the buy check learns every night

- [new] The buy check is refitted every night from a rolling window: its readings from the last 60 days of markets and its price curve from the last 30. Each night the newest day goes in and the oldest drops out. Until now its weights were fixed. Tested day by day over the last 47 days, the fixed kind made +1.37¢ a contract on the buys it rated +1¢ or better and faded as it aged; refitted nightly it made +1.90¢ and held steady. The Check, the purple Mitch pick glow and Buy Mitch picks all use it. Hover or tap the edge chip to see the date it was last refitted.
- [new] Safeguards on the nightly refit: no weight moves more than 10% in a night, a fit that looks wrong is not published, and if the nightly file is missing or more than 6 days old the tracker goes back to the built-in weights on its own.
- [fixed] An account with its own settings showed Main's "Buy Mitch picks" value in Settings while the tracker had it off for that account, and saving On there said nothing had changed. Settings now shows the real value, so it can be turned on.
- [improved] The "Mitch picks on" chip on Home names the accounts that have it off, for example "Mitch picks on · not Gamble City".

## 1.3.88 (Nov 22, 2026): one cash total, and a Mitch picks chip

- [fixed] The cash in the header and the big Kalshi cash number on Home could disagree, the header fresh and the number below it stuck on an older figure. They are now redrawn together, and a problem drawing the board can no longer hold the totals back.
- [new] Home shows a purple "Mitch picks on" chip next to the dollars-a-trade chip whenever an account that is trading has Buy Mitch picks on. When only some accounts have it on, it says how many.

## 1.3.87 (Nov 22, 2026): the cash on a win notification is every account's

- [fixed] The cash on a win or loss notification could be short. A sub account's payout was sometimes not read for up to two minutes after a win, because the minute run's own balance read made the quick re-read skip that account. An account with a payout due is now read every 10 seconds until the money shows.
- [fixed] The notification itself now waits for every account's payout to show before it goes out (two and a half minutes at most), so its cash line is the full total. Main waits for its payout the same way the sub accounts do.
- [improved] When money is sitting in trades that are still open, the notification says so next to the cash: "cash $1,468.47 · $31.50 in open trades".

## 1.3.86 (Nov 22, 2026): Shorter notifications, money first
- [improved] Notifications read more like Kalshi's own. The headline leads with the coin and the money ("ETH No won +$16.42") so it is not cut off on the lock screen before the amount, and a win uses the party popper. The body is one line of facts ("$120.00 paid out · 120 at 86.3¢ · 3 accounts") and one for the day ("Today +$41.81 · cash $1,501.03"). A buy reads "Bought ETH No at 86.3¢" with the contracts, the money in, when it settles, and whether it was a Mitch pick or a later buy. Paper notifications start with "Paper:".

## 1.3.85 (Nov 22, 2026): Cards say who bought: Mitch pick, the playbook, or you
- [improved] The tags on an open trade's card and on the scanner now end with who bought it: "Mitch pick" (in purple), the playbook ("Claude's pick", with "later buy" when it was bought after the trade check), or "by hand". Before, a Mitch pick buy read "later watched" like a later buy. Each subaccount's tag says it too.

## 1.3.84 (Nov 22, 2026): The scanner says why a purple coin was or was not bought
- [new] With "Buy Mitch picks" on, a purple coin on the scanner now carries an Auto-buy tag with the tracker's own answer from its last look: bought (how many, at what price), or the one thing that stopped it (cushion under 1 on the tracker's reading, the real offer outside the price range, the check under +1¢ at the real offer, fewer than 7 coins leaning its way, protect profit, an order already in the market, and so on). The purple tag is the browser's reading and the buy is the tracker's, on its own prices and the real order book, so the two can differ by a hair; before, nothing said so.

## 1.3.83 (Nov 22, 2026): Dropdowns no longer cut their text off
- [fixed] The dropdowns in Live settings, Paper settings and the Backtest cut their own text off, on web and phone ("On: buy a coin when it tur"). A dropdown cannot wrap, so the choices are short labels now ("On: buy purple", "Off: signal only", "Hold under it") with the detail in the note beside each setting, and the settings column is a little wider on the web.

## 1.3.82 (Nov 22, 2026): "Buy Mitch picks" saves
- [fixed] Changing "Buy Mitch picks" in Live settings showed unsaved changes, then said "Nothing changed" on save. The setting was on the form but left out of what the save reads. It saves now, with the usual hold to confirm.

## 1.3.81 (Nov 22, 2026): New Backtest rows show up sooner
- [fixed] A row added to the Backtest could stay missing for up to an hour after an update, because the tab kept getting the older copy of its data file. It now gets a fresh copy within about 5 minutes.

## 1.3.80 (Nov 22, 2026): Mitch + Claude in the Backtest
- [new] The Backtest has a "Mitch + Claude" row: one rule made from three. A buy has to pass Claude's pick, not be a straggler behind a crowded move, and be a Mitch pick at that moment. It buys at the trade check, then the first minute from 8 down to 4 minutes left. Fewer trades than either rule on its own, each one surer. Covers Aug 21 on at quoted prices.

## 1.3.79 (Nov 22, 2026): Chart readouts reach the last point
- [fixed] The readout on the Analytics profit chart would not show the chart's last point. When several trades settled in the same second (one an account) the readout stopped at the first of them, and a pointer a pixel past the end of the line switched it off. It now reads the latest point, and a pointer in the margin reads the first or last point. The same margin fix is on the Labs and Backtest charts.

## 1.3.78 (Nov 22, 2026): One Mitch pick row in the Backtest
- [improved] The Backtest showed both Mitch pick and Mitch pick 2. Mitch pick 2 (the hand-buy pattern as a rule) lost in every month and is gone. Mitch pick is the rule the purple glow uses now, and Check says buy stays beside it.

## 1.3.77 (Nov 22, 2026): A 10-second look for Mitch picks, and a second price source
- [improved] The scanner's Kalshi prices refresh every 10 seconds while Home or a coin box is open (was 15), so the purple glow is fresher for buying by hand, with the buy setting on or off.
- [improved] With "Buy Mitch picks" on, the tracker looks every 10 seconds, not once a minute, on a reading taken at that moment. It pauses from 45 seconds before the trade check to 30 seconds after it, when the check takes its own readings and the playbook's orders go out. The in-between looks follow the same rule; the backtest only has one reading a minute, so they are not tested separately.
- [new] If Coinbase refuses the tracker's price requests, the reading comes from Kraken's minute prices, and the latest price can also come from Kraken or Bitstamp. Before, a refused request meant no reading and the coin was skipped. Other exchanges sit a few hundredths of a percent off Coinbase, which only matters for a coin that close to its target.

## 1.3.76 (Nov 22, 2026): New purple-glow rule, and a switch to buy it
- [improved] The purple Mitch pick glow has a stricter rule: the leader costs 85¢ to under 96.5¢, is at least 1 usual move clear (was 0.8), the likely line lands on its side, at least 7 of the 9 coins lean the same way, the Check says +1¢ or better, and there are 2 to 13 minutes left. It glows far less often. The Backtest's Mitch pick row is this rule now: over Aug 21 to Nov 21 at quoted prices it won 92.9% at 90.4¢, positive in every month. The first rule made a small loss over the same months.
- [new] Live settings has "Buy Mitch picks", off unless you turn it on. With it on, the tracker buys a coin with real money the first minute it meets the purple-glow rule, on top of whatever playbook the account runs. It looks once a minute from 13 minutes left down to 2, before and after the trade check but not on the check's own minute. One buy a market, never a market the account already has an order in, and the order stays under 96.5¢. Size, daily stops, protect profit, cash floor, window cap, bench, coin list, time off and the pause all apply. Subaccounts that follow Main's rules follow this too; one with its own rules has its own switch. These buys show in Trades with the playbook "Mitch pick".

## 1.3.75 (Nov 22, 2026): The proposed purple-glow rule in the Backtest
- [new] The Backtest has a "Mitch pick, new rule" row: the rule proposed for the scanner's purple glow, tested before it goes on. It buys the first minute from 13 down to 3 minutes left that the leader costs 85¢ to under 96.5¢, is at least 1 usual move clear, the likely line is on its side, at least 7 of the 9 coins lead the same way and the hand-buy check says +1¢ a contract or better. The glow itself has not changed yet.

## 1.3.74 (Nov 22, 2026): A sold trade says what holding would have done
- [fixed] The replay under a trade you sold before the close said LOST every time, whatever the market did. It now says SOLD.
- [new] A sold trade's story and replay say whether holding to the close would have won or lost, with how Kalshi settled it: the settled value against the target, with extra digits when the two would print the same.

## 1.3.73 (Nov 22, 2026): Two more Backtest rows, and Trades fits a phone
- [new] The Backtest has two more rows. Mitch pick 2 buys the first minute from 12 down to 4 minutes left that the leader costs 80¢ to 94¢, the likely line is on its side and the coin had been on the wrong side of its target earlier in the window. Check says buy is the hand-buy check on its own: the first minute it puts a leader at +1¢ a contract or better. Both cover Aug 21 on at quoted prices.
- [fixed] Trades, All accounts, still scrolled sideways on a phone: one wide cell in any row set the width of the whole table. The table now has fixed columns that add up to the screen.

## 1.3.72 (Nov 22, 2026): The last minute says which prices it is counting
- [improved] On a phone the last-minute chart's footnote was too narrow to say whether it was counting Kalshi's index or Coinbase. The label over the average now reads "Settle avg · Kalshi index" or "Settle avg · Coinbase", and the short footnotes name the source too.
- [improved] When the index is in, the call after the close is made on Kalshi's own settlement average ("Won on Kalshi's index" or "Lost on Kalshi's index"), however close it finished. "Too close to call" is only for a Coinbase average.

## 1.3.71 (Nov 22, 2026): The last minute is judged on the index Kalshi settles on
- [new] A card could show a coin winning through the whole last minute and Kalshi would settle it lost. The page judged the last minute on Coinbase's price alone; Kalshi settles on CF Benchmarks' index, an average across several exchanges, and on a coin that trades thinly on Coinbase the two can end on opposite sides of the target. The tracker now reads that index from Kalshi itself for the 75 seconds around each close, while a dashboard is open. The last-minute chart, the 60-second average, the win chance and the won or lost call use the index and Kalshi's own running settlement average while it is arriving. The chart's footnote says whether it is counting on Kalshi's index or on Coinbase.
- [new] Live account, under Kalshi API level, shows whether the settlement index feed is working, or the reason Kalshi gave for refusing it. If it is refused, the last minute stays on Coinbase prices as before and it is tried again every 10 minutes.

## 1.3.70 (Nov 22, 2026): Check flags saved with every buy, shorter trade stories, All accounts readable on a phone
- [new] The tracker now keeps the scanner's check flags with every buy, as they stood at that moment: Check, Swing, Last window, Cushion, Path, Coins and the minutes left. They show under a trade in Trades as "At the buy", for Main and every subaccount, paper and live. Trades from before this update show the ones their record still has (cushion, swing and path). Win chance is not kept: it is worked out from the live prices in the browser.
- [improved] A trade's story is much shorter. It leads with one line for the market and target, the flags at the buy, one line for the trade (contracts, price, cost, payout) and the result. The long paragraphs (order, fill, each check) are folded under "Full details", which stays open once you open it.
- [fixed] The All accounts tab in Trades was unreadable on a phone: one long skip reason under a trade made the whole table several screens wide and the text huge. The line for each account now wraps inside the screen, one account a line, and the story fits the screen width.

## 1.3.69 (Nov 22, 2026): Replay plays again, and draws the trend and the buy
- [fixed] The play button under "How it played out" did nothing on a live trade that had no paper copy loaded, and the scrub bar did nothing either. The replay now keeps the trade it was opened with.
- [new] The replay draws the trend line as it happens: from minute 5 it is fitted to the prices so far, so it swings while the move forms and locks at minute 10, then a dashed line carries it on to where it pointed at the close. The readout says which way the trend is running, and the replay holds for a moment when it locks.
- [new] The buy shows on the chart when the replay reaches it: a dot on the coin's price at that moment, the side and price paid on top, and a bar from the dot to the target that is the cushion, labelled in usual 10-minute moves and in percent. The replay holds for a second on the buy. While it plays, the readout shows the cushion at every moment. A live trade with no saved reading works the usual move out from that window and marks it with ~.

## 1.3.68 (Nov 21, 2026): Hide the win rate stats and the Accounts section on Home
- [new] A Show button next to Paper / Live on Home, on phone and web, has two switches: Win rate and stats (win rate, average trade, filled, price vs paper and the daily stop under the summary) and Accounts (the totals and every account's row). Switch one off and it is no longer drawn. Saved on this device; a dot on the button means something is hidden. Nothing about trading changes.

## 1.3.67 (Nov 21, 2026): Mitch pick stops under 96.5¢
- [fixed] A leader at exactly 96.5¢ still got the purple Mitch pick glow, and because the row shows whole cents it read 97¢. The top of the range is now under 96.5¢, so a coin showing 97¢ never glows purple.

## 1.3.66 (Nov 21, 2026): No more straight slope across the middle of a chart
- [fixed] A coin's chart could show a dead straight slope across several minutes in the middle of the window, with the page open the whole time. The live price feed had gone quiet for that coin, and the chart joined the last price before the hole to the first one after it. Earlier fixes only refilled the part before the page opened or after coming back to the app. Any hole of 30 seconds or more in the live prices is now filled from Coinbase's trade history, which is fetched again when it does not reach the hole. A coin that really did not trade for a while still draws flat.

## 1.3.65 (Nov 21, 2026): Sections can span 2 or 3 columns
- [new] In Arrange on the web Home, every section has a Width choice next to its name: 1, 2 or 3 (up to the number of columns picked). A full-width section sits in a band across the top. With 3 columns, a 2-wide section sits across the top of two columns, the two carry on underneath it and the third runs beside it. It takes the left two columns unless you drag it to the third, then it takes the right two. Setting it back to 1 returns it to its column. Saved in this browser; Reset layout clears it.

## 1.3.64 (Nov 21, 2026): Home in 2 or 3 columns, and a pause for the rest of today
- [new] Arrange on the web Home has a Columns choice: Auto, 1, 2 or 3. Auto is how it was (two columns on a very wide screen, one otherwise). 2 and 3 work from a 1100px window up, and each section resizes to its column the way it does on a phone that wide, so nothing overlaps. Drag sections into the third column like the other two. Saved in this browser; Reset layout puts it back.
- [new] Pause automatic buying now asks how long: until you resume, or for the rest of today. The second lifts by itself at midnight ET and the tracker buys again from the first trade check of the new day, for Main and every subaccount. Hand buys and sells keep working while paused, open trades settle as usual, and Resume ends it early. The Live card says "paused today" while it is on.

## 1.3.63 (Nov 21, 2026): A plain-words guide on every page
- [new] A ? button in the top bar, on web and phone, opens a guide to the page you are on: what each number, chart, tag and switch is for, in everyday words, and which way is good. Home covers the top numbers, the Live board, the scanner and every tag on a coin's row (Check, Swing, Last window, Cushion, Win chance, Path, Coins, Strong setup, Mitch pick). Cockpit, Analytics, Rule analytics, Trades, Labs, Learning, Backtest, Live account, both settings pages, Requests and Release notes each have their own. Every guide ends with a short list of the words used everywhere (window, target, leader, trade check, cushion, paper and live, break-even). Also under Search as "Explain this page".

## 1.3.62 (Nov 21, 2026): Mitch pick in the Backtest
- [new] The Backtest has a Mitch pick row: the purple coin on the scanner, bought at the first minute from 12 down to 3 minutes left that it qualifies (leader at 85¢ to 96.5¢, at least 0.8 usual moves clear of its target, likely line on its side), one buy a market, at quoted prices from Aug 21 on. It opens by month, week and day like the other rows and exports the same way.

## 1.3.61 (Nov 21, 2026): Highlight colours mean the same in every theme
- [fixed] The coin highlight colours followed each theme's accents, so in some themes the key fell apart: in Amber, Bullion, Ember and Greenback "bot would buy" and "bot passes" were both gold, in Terminal "would buy" and "strong setup" were the same green, and in Amethyst "would buy" looked like a Mitch pick. They are now one fixed set in every theme: blue for bot would buy, amber for bot passes, green for strong setup or a bot buy, purple for Mitch pick, with darker shades that read on the light themes. The window bar's ticks follow the same rule (teal for the early checks, blue for the trade check), and the rows, their tags and the key always match.

## 1.3.60 (Nov 21, 2026): Totals catch up as soon as an account does
- [fixed] After a win or loss, an account's own figures moved seconds before the totals on top (Live today across the accounts, and cash). The totals were only redrawn with the page's 10-second read. They are now redrawn as soon as any account's figures change, within a few seconds of the settle.
- [fixed] A sub account's win could take up to a minute to show in its cash when Kalshi paid it a few seconds after Main. Its cash is now read again every 10 seconds until the payout shows, for up to two minutes.
- [fixed] A hand buy made only on a sub account, not on Main, waited for the minute run to settle. It now gets the same quick look 15 seconds after its close as Main's trades.

## 1.3.59 (Nov 21, 2026): Quiet coins chart to now
- [fixed] On a coin with no trades for a while, the price line stopped at its last trade, a minute or more short of the live dot. It now runs on at the last price to now, because the price holds until the next trade.
- [fixed] The 60s average showed a dash on a coin with no trade in the last minute. Each second now carries the last price before it, the way the index Kalshi settles on is read every second, so it always has a value and a trade that held for most of the minute counts for most of it.

## 1.3.58 (Nov 21, 2026): Every highlighted coin at the top
- [improved] The scanner puts every highlighted coin above the plain ones: Mitch picks first, then coins the bot holds, later buys (buy now), would buy, strong setups and would take (bot passes). Plain coins follow, sorted by leader price as before.

## 1.3.57 (Nov 21, 2026): Mitch picks at the top
- [improved] Coins glowing purple (Mitch pick) move to the top of the scanner, ahead of the rest, which stay sorted by leader price. The glow and the order are read together on every update, so a coin is never purple in the middle of the list.

## 1.3.56 (Nov 21, 2026): Mitch pick, and a colour key
- [new] Mitch pick: a coin glows bright purple on the scanner when it matches the hand buys that kept winning. The leader costs 85¢ to 96¢, it is at least 0.8 usual moves clear of the target, and the likely line lands on its side, with 2 to 13 minutes left and nobody holding it yet. The row also gets a purple Mitch pick tag, the coin box shows one beside the hand-buy check, and purple shows over the row's other colours so it is never hidden. Hiding passed coins keeps a Mitch pick on screen.
- [new] A colour key under the window bar on the Live board: the early checks, the trade check and now on the bar, and what each coin colour means (bot would buy, bot passes, strong setup or bot buy, Mitch pick). Hover an item on a computer for more.

## 1.3.55 (Nov 21, 2026): Final-minute prices fit on a phone
- [fixed] In a position's final minute, the Target, Avg so far and Now prices on the right of the chart were cut off on a phone for Bitcoin (60,163.99 is wider than the space kept for it). That column now widens to fit the longest price.

## 1.3.54 (Nov 21, 2026): Easier on the phone battery
- [improved] The dashboard uses far less of the phone while it is open. Measured on Home on a phone screen with prices streaming, the page kept the phone busy about 29% of the time before and about 5% now; the coin box went from 33% to 8%, Cockpit from 12% to 5% and Analytics from 10% to 3%. Nothing was turned off: the same live prices, readings, pulses and flashes, at the same rate.
- [fixed] The causes were all drawing, not the app's own work: the countdown ring to the next trade check, the live dots' pulse, the price flash on scanner rows, and the window bar and scanner gauges each redrew part of the screen every frame. They now animate in a way the phone's graphics chip handles on its own, or step to each new reading (moves of under a pixel).
- [improved] The coin box only rewrites its price, countdown and readings when they change, instead of four times a second.

## 1.3.53 (Nov 21, 2026): Hand buys: buy the rest, or buy again after selling
- [fixed] A hand buy that only partly fills can be topped up. Its card on the Live board, its scanner row and its coin box say how many Main holds of the number wanted, with a Buy more button. The buy goes into the same trade, up to your trade size counted at what you paid for what is still held. A subaccount that came up short adds the same way from the account list in the buy box.
- [fixed] A market you sold can be bought again. Before, selling left the market counted as held and its buy buttons gone. The sold trade stays in today's results as it was, and the new buy is a trade of its own.
- [improved] A hand buy that comes up short says so and points to Buy more. Buying the other side of a market you hold, or one with a buy still going through, is still refused.

## 1.3.52 (Nov 21, 2026): Which Cloudflare plan the tracker is using
- [new] A Cloudflare chip next to Tracker and Prices on Home says which limits the tracker runs on: green "paid plan on" when the worker has PAID_PLAN set to 1, grey "free plan limits" when it does not. Upgrading the Cloudflare account alone does not switch it: on the paid Workers plan, add a secret named PAID_PLAN with the value 1 (your worker > Settings > Variables and Secrets). Use Secret, not Text, so the hourly update does not clear it.

## 1.3.51 (Nov 21, 2026): Plainer price words
- [improved] The Win chance chip on scanner rows says "overpriced" and "underpriced" instead of "dear" and "cheap": overpriced when Kalshi's price is 3 or more points above the model's win chance, underpriced when it is 3 or more below.

## 1.3.50 (Nov 21, 2026): Open totals on the Live board
- [new] The bottom right of the window bar on the Live board shows everything open: how many trades, what they pay back if they all win (green) and what they cost if they all lose (red). On Live it adds up Main and every subaccount, fees included, counting any part already sold; on Paper it is the paper book's open trades. Hover or press it for the total put in.

## 1.3.49 (Nov 21, 2026): Hand-buy check, retested
- [improved] The hand-buy check now leads with one number: its edge in cents a contract after fees. It comes from a model that counts the price paid along with the cushion, any swing the other way, the time left, the spread and the last window, retested on every minute a leader sat at 80¢ to 97¢ from Aug 21 to Nov 20. Green from +1¢ (in the months held out of the fit, those buys made money every time), red from -1¢ (lost every time), plain between.
- [improved] Each reading shows what it is worth in cents against a typical buy at the same price, costliest first, so a thin cushion on a 95¢ coin counts for more than the same cushion at 80¢.
- [fixed] The tested line matches the price now: buys at 80 to 84¢, 85 to 89¢, 90 to 93¢ or 94 to 97¢ over the last 30 days. Before, an 80¢ buy showed the average of 85¢ to 96¢ buys. Under 80¢, over 97¢, and in the first 1½ or last 2½ minutes of a window it says not tested.
- [improved] Straight run and cushion shrinking are out of the check: once the price was counted they did not hold up. The buy box no longer warns about a straight run.

## 1.3.48 (Nov 21, 2026): Wins and losses apart, with sounds
- [new] Push notifications split wins from losses: a window with both sends two, the loss first (📉) and the win (🚀), so a glance says which it was. The Wins and Losses switches each cover one. On Android a win and a loss also vibrate differently.
- [new] Live notifications cover every account, not only Main: each coin is one line with its money added up over the accounts that held it, and the Today and cash lines are every account's.
- [new] Sounds when trades settle, while the app is open: a win sound and a loss sound, three of each to pick from (To the moon, Coin drop, Green candle; Rug pull, Red candle, Liquidated), with a volume and an off switch, saved per device in Settings under Sounds. A phone's push notification still plays the phone's own sound: iPhone does not let a web app choose it.

## 1.3.47 (Nov 21, 2026): Protect profit in steps, a progressive stop, and half-hour schedules
- [new] Protect profit in up to three steps (Steven's idea). Each step is a "from" amount and a "keep" share of the day's high, for example from $40 keep 0%, from $50 keep 50%, from $75 keep 85%: risk more early in the day and keep more as it climbs. The highest step reached sets what is kept, and what is kept never goes down as the high rises. A single step works exactly as the old setting did. On paper and live settings, per subaccount, in Labs, Analytics and the Backtest page.
- [new] Progressive stop, off until you turn it on. Near the daily stop each trade only stakes what is left before it, counting what open trades already have at stake, so the day cannot end below the stop. At a $150 stop and -$100 a $50 trade goes in full; at -$130 it is cut to $20, and wins give the room back. Under $5 of room it stops for the day. It shares one budget with profit protection: a buy gets the smaller of the two.
- [new] The schedule is now in half hours. Each hour has a :00 and a :30 button (tap the hour for both), with what the plain rule made in each half under it. Off hours saved before carry over as both halves.
- [improved] "Hold to buy protected" on a hand buy also keeps inside the progressive stop, and the account list says which one cut each buy.
- [improved] A subaccount with its own saved rules keeps these new settings off until they are set for that account.

## 1.3.46 (Nov 21, 2026): Hand-buy check
- [new] A hand-buy check on every coin: six readings that each lowered the win rate in testing (every market Aug 21 to Nov 20, 63,000 first chances to buy a leader at 85¢ to 96¢). Cushion under 1.5, a swing of 2 usual moves or more the other way in the last 30 minutes, a straight run, the last window going the same way, the cushion shrinking over the last minute, and a spread over 2¢. The check counts the warnings and shows how buys like it did: before the trade check, none won 93.5% paying 90.5¢ on average; four or more won 83.4% paying 87.4¢.
- [new] The check is on each scanner row (with a Swing chip and a Last window chip when those warn), in the coin box as a short list with a tick or a warning for each, and at the top of the buy box. Its warnings are added to the buy box's caution.
- [improved] Strong setup is not shown after a swing of 2 or more the other way.

## 1.3.45 (Nov 20, 2026): Trade cards name the account, not "Live"
- [fixed] A trade card said "Live skipped" while two subaccounts had bought it. "Live" meant the main account only. With subaccounts the tags now say Main, list the accounts that bought first, and put the accounts that passed together on one short tag, for example "Main and Fun Money skipped: protecting today's profit, done for today".

## 1.3.44 (Nov 20, 2026): Eight new themes
- [new] Eight more themes made for trading. Dark: Dim (soft blue-grey for a lit room), Blackout (true black for OLED phones), Amber (the classic market terminal), Bullion (black and gold), Greenback (money green with gold) and Neon (crypto at night). Light: Paper (newsprint with ink blue) and Mint. Every one was checked so small text, gains and losses stay easy to read on its cards.
- [improved] The theme picker is split into Dark and Light.

## 1.3.43 (Nov 20, 2026): Display clean-up on the web and phones
- [fixed] Tapping an account: the last line of its header sat under the yellow "protecting" note. The note also reads as a sentence now, here, on Live account and on each account's card.
- [fixed] Analytics, Daily P&L: the day labels under the bars ran together on a phone ("Nov 2Nov 3"), and the amounts on the left lost their "$" and minus sign at the edge. Labels are thinned to what fits, and the side amounts are whole dollars ($1.1k past a thousand). Same for the drawdown amount under Equity.
- [fixed] Analytics, By hour: amounts ran past their squares on phones and on the web. The grid drops to six across when the card is narrow.
- [fixed] Analytics, Calendar and Breakdown: amounts ran out of the day squares on small phones and past the column at $1,000 and up. Thousands are shortened (exact amount on hover).
- [fixed] Settings, Schedule: each hour's amount was cut off ("+$335..."). Now whole dollars.
- [fixed] Cockpit: the speed dial's side numbers ran into the tick marks when they had four decimals, and a nine-digit price ran into the side numbers on a phone.
- [fixed] Home: the list of trading accounts ran off the right edge on small phones, and long account names were cut in the payout table under each open trade. They wrap now.
- [fixed] Hand buy box: long account names wrap instead of being cut, and the loss line under "If YES wins" fits ("or -$34.42").
- [fixed] Coin box: "At this pace by the close" was cut on small phones. It wraps.
- [fixed] Money in and out: "withdrawal" was cut on a small phone. The kind now sits under the amount there.
- [fixed] Live account: "$290.37 on crypto" was cut on small phones.
- [fixed] Top strip on the web: "Kalshi cash, all accounts" ran past its tile (now "Kalshi cash · all"), and the Mode tile cut "8 open" short. The next check time hides when the tile is narrow.
- [fixed] Scanner rows on the web: "mark in 3:20" ran past its column.
- [fixed] Requests: the two text boxes used a typewriter font. They use the page font now.
- [fixed] Labs: the "PAPER · PRACTICE MONEY" tag broke onto two lines.
- [fixed] Light theme on a phone: "LIVE TRADING" was pale pink on pink. It uses the darker red the web uses.

## 1.3.42 (Nov 20, 2026): Home names which accounts have stopped
- [fixed] With Main protecting its profit, Home said "Not trading right now" while other accounts were still buying. It only read Main. It now names each account that is done for the day and why, then lists the accounts still trading. The red box is only for when every account that is on has stopped.

## 1.3.41 (Nov 20, 2026): Live analytics counts every account
- [fixed] Analytics on Live now adds up the trades of every account, not just Main. Chips above it pick All accounts or one account, and the heading, the cash line, the profit take and stop loss lines on Daily P&L and the Execution card all follow that pick. All uses the sum of the limits of the accounts that are on.
- [fixed] Tapping a coin's row opens its box in the middle of the screen, like the buy box, instead of at the very top. It is placed once when it opens, so it still does not jump as its numbers refresh.

## 1.3.40 (Nov 20, 2026): The hand buy box fits on one phone screen
- [improved] Buying by hand on live is now one screen: when it settles, three small tiles (best ask and the most it pays, what Main pays, what it wins or loses), the chart readings as chips, one list of the accounts with the full and protected amount side by side and their tick boxes, a short warning, and the two hold buttons next to each other.

## 1.3.39 (Nov 20, 2026): Hand buys can be protected or unprotected
- [new] Buying by hand while an account has Protect profit set now gives two hold buttons. "Hold to buy protected" cuts each account's buy to the room above the level it keeps today, and skips an account with no room left. "Hold to buy unprotected" buys at full size as before and can take the day below that level. Each button says under it what every account would buy, and the box lists each account's room, so a fast buy is never the wrong one.
- [new] An account whose protection has not started yet today buys its full size either way, and says so.

## 1.3.38 (Nov 20, 2026): "Protecting" clears when the open trade's window closes
- [fixed] When a coin was skipped because the trade already open that window was using the protected room, the account kept saying "Protecting" with that note for the rest of the day, even after the trade settled and it was trading again. That note now clears when the window closes. "Protecting" stays all day only when today's result is down at the level kept.

## 1.3.37 (Nov 20, 2026): The live tiles up top count every account
- [improved] The Live trading tile (its line, won, lost and open) and Live today now add up Main and every subaccount, not Main alone. Live today's target is the accounts' targets added together, and on the phone it says how many accounts it covers.
- [fixed] On narrow phones the cash in the corner of Live today no longer runs into the label.

## 1.3.36 (Nov 20, 2026): Trade check and later buys tiles fit at every width
- [fixed] On a mid-width screen the Trade check amount ran out of its tile. The two tiles now span the full width of the Today box, and the amount moves under the count whenever the tiles are narrow, on phone and web.

## 1.3.35 (Nov 20, 2026): Tap an account to see its day
- [new] Home, live: tapping an account under Kalshi cash now loads that account's day into the Today box beside it: its result, automatic and by-hand lines, trade check and later buys, what it passed on, and its own profit target. An "All" chip adds every account together, with the targets of the accounts that are on added up. The pick is remembered on this device.
- [improved] Subaccounts now send the same split of today's trades as Main (by hand, later buys, passed).

## 1.3.34 (Nov 20, 2026): Today splits Claude's pick into trade check and later buys
- [new] Home, Today on the live account: between Automatic and By hand, two tiles show today's automatic trades bought at the trade check and the later buys, each with its count, wins and result, and a bar under them showing the share of each.

## 1.3.33 (Nov 20, 2026): Equity by day or week, and "Protecting" instead of "Paused"
- [new] Analytics: the Equity chart has Day, Week and range buttons. Day shows today from midnight Eastern with times along the bottom, Week the last 7 days, and the third follows the page's range as before. The line above the chart gives the result, trades and drawdown for what is shown.
- [fixed] An account holding today's protected profit said "Paused" even while it was trading inside the room it had. It now says "Protecting", and the note says which case it is: a trade already open this window is using the room (other coins wait until it settles, and a win opens room again), or today's result is down at the level you chose to keep (done for the day).

## 1.3.32 (Nov 19, 2026): Edge check and the nightly edge search
- [new] Labs: an "Edge check" card at the top. It compares the running rule's last 7 days with the 7 before, as win rate minus the price paid, from Main's live fills (or paper's trades when live took under 40 that week). It reads Holding, Slipping (one week under) or Two weeks under (the warning to pause).
- [new] Edge search: every night the public repo pulls the newest markets and tries hundreds of versions of Claude's pick (thousands on Sundays, plus other minutes and price bands). Each one is picked on the first 60 of the last 90 days and judged only on the last 30, and it has to beat your rule day by day or add money on its own after a correction for how many were tried. Results show on the Edge check card.
- [new] A found edge sends one alert, and the ones that run at the trade check get a paper line in Labs ("Found edge 1"). They can't be picked as a playbook, so nothing live changes until one is built on purpose.
- [new] Notifications: an "Edge alerts" switch for new edges and edge check warnings, on unless turned off.

## 1.3.31 (Nov 19, 2026): Hide the passed-on trades on the board too
- [improved] The "Passed on" divider under your open trades now has a Hide button. It hides the cards the playbook passed on and shares one switch with the Scanner's "Hide passed", remembered on this device.

## 1.3.30 (Nov 19, 2026): A cushion bar for Claude's pick at the trade check
- [new] Settings: "Trade check: least cushion (moves)", 1 to 3, set per account. Claude's pick only buys at the trade check when a coin is at least this far clear of its target. It defaults to 1, the playbook's own bar, so nothing changes until you raise it.
- [improved] Backtest: "Claude's pick, later watched (your settings)" now uses the trade-check cushion from Paper settings too.
- [fixed] The note after saving settings showed later-buy cushions and switches as dollar amounts.

## 1.3.29 (Nov 19, 2026): Hide the coins the trade check passed on
- [new] Scanner: once the trade check has passed, a "Hide passed" switch hides the coins it passed on or skipped that window. Taken coins and green "buy now" rows stay, and the switch is remembered on this device.

## 1.3.28 (Nov 19, 2026): Claude's pick labs start with their first trade of either kind
- [fixed] A Claude's pick lab started at its first early or later buy, so with a high cushion bar its trade-check buys from the days before were left off. It now starts at its first trade of either kind.

## 1.3.27 (Nov 19, 2026): The Claude's pick labs go back to Nov 2
- [improved] Labs: early buy, later watched, no stragglers and high confidence now start on Nov 2 like Claude's pick, instead of Nov 12. Their early and later buys before the evening of Nov 18 are rebuilt from Kalshi's one-minute history.

## 1.3.26 (Nov 19, 2026): Later watched, scored with your own settings
- [new] Backtest: "Claude's pick, later watched (your settings)" uses the later-buy settings in Paper settings right now (least cushion, margin inside every line, crowd rule). Change them and the row changes with them.
- [improved] Labs: "Claude's pick, later watched" now scores its later buys with your paper settings too, back to Nov 12, so it shows the playbook exactly as you run it. Changing the settings rescores the whole line.
- [fixed] On the web, the playbook line under each account name was cut off. It wraps now.

## 1.3.25 (Nov 19, 2026): Claude's pick, high confidence; read the Backtest chart by pointing at it
- [new] New playbook, "Claude's pick, high confidence", for paper, live and sub accounts. It buys only coins at least 1.75 usual moves clear of their target, at the trade check and from 8 to 4 minutes left (later buys also need room inside every line and are never the straggler of a crowded move). About 7 trades a day in 90 days of quoted prices, 97% won. Live takes its later buys only with "Buy later-watched coins" on.
- [new] Labs: high confidence goes back to Nov 12 like the others, with its later buys before today rebuilt from Kalshi's one-minute history.
- [new] Backtest: a "Claude's pick, high confidence" row.
- [new] Backtest chart: point at it (or tap and drag on a phone) to see every playbook's amount at that moment, best first, with a dot on each line.

## 1.3.24 (Nov 19, 2026): Safer later buys: a margin inside every line
- [new] New setting for Claude's pick, later watched: "Later buys: margin inside every line", set to 0.2 for paper, live and every sub account. A buy after the trade check now has to clear Claude's pick's lines with room to spare: cushion 1.2 or more, worst dip above -1.8, straightness under 0.5. Coins right on a line are skipped and checked again the next minute. Trade-check buys are not affected. Set it to none to go back to the plain test.
- [new] Backtest: "Claude's pick, later watched, safe" shows later watched with this margin and the crowd rule.

## 1.3.23 (Nov 19, 2026): The live trades export shows a later buy's own readings
- [fixed] In the live trades CSV, a buy made after the trade check showed the readings from the trade check instead of the ones it was bought on. It now shows the readings at the moment of the buy, and a new later_buy column marks these rows.

## 1.3.22 (Nov 19, 2026): The three new Claude's pick labs go back to Nov 12
- [improved] Labs: "Claude's pick, early buy", "Claude's pick, later watched" and "Claude's pick, later watched, no stragglers" now start on Nov 12 like the others. Their early and later buys before the evening of Nov 18 are rebuilt from Kalshi's one-minute price history using the same tests; from then on they are the buys the tracker recorded itself at real order book prices.

## 1.3.21 (Nov 19, 2026): Account rows show the full playbook name on a phone
- [fixed] On a phone, a long playbook name under an account was cut off ("Claude's pick, later w…"). The line now wraps so the whole name and trade size show.

## 1.3.20 (Nov 18, 2026): Price room accepts tenths of a cent
- [fixed] Price room was rounded to a whole cent when saved, so 1.5 became 2. It now keeps a tenth of a cent, 0 to 3.

## 1.3.19 (Nov 18, 2026): More is saved with every early and later buy
- [new] With each early and later buy the tracker now also saves the bids on Kalshi, Kalshi's trades in the last minute, Coinbase's last minute in 10-second steps, and the same coin's price on Kraken and Bitstamp. Nothing about what gets bought changes; this is so there is more to learn from once enough of these buys have settled.
- [new] "Export later buys" beside the other exports downloads all of it as one file.

## 1.3.18 (Nov 18, 2026): Later buys skip the stragglers of a crowded move
- [new] New setting, on by default for paper, live and every sub account: "Skip later buys that trail a crowded move". A later buy is passed when the other coins leaning the same way are already far past their targets (over 1.5 usual moves clear on average). In 90 days of quoted prices those buys won 91.7% and lost about 81¢ each; skipping them kept 88% of the later buys and made more in total. It only ever skips a trade.
- [new] Backtest and Labs: "Claude's pick, later watched, no stragglers" sits beside the plain version so the two can be compared.
- [improved] On the scanner, a row that is skipped for this reason no longer shows the green "buy now" and says why.

## 1.3.17 (Nov 18, 2026): "Buy now" goes out when the price leaves the band
- [fixed] A row could keep its green "buy now" (or blue "would buy") after the price had run past what the playbook pays, for example 99¢ against a limit under 95¢. The tag now also checks the current price against the running playbook's price band, so it drops the moment the price is out of range.

## 1.3.16 (Nov 18, 2026): The later-buy cushion setting sits with its switch
- [fixed] In Live settings, "Later buys need a cushion of at least" was further down the page among the rule settings and easy to miss. It is now directly under "Buy later-watched coins". In Paper settings it stays with the other rules.

## 1.3.15 (Nov 18, 2026): "Too close to call" comes first
- [fixed] A card still said "Settling · looks won" on a trade that finished 0.007% from its target and then settled lost. When Coinbase's last-minute average is within 0.1% of the target the card now always says "too close to call". Kalshi's price is only used to overrule a clear Coinbase result, because the price shown can be up to a minute old.

## 1.3.14 (Nov 18, 2026): Labs and Backtest as several accounts buying at once
- [new] Labs: "Accounts buying at once" (1 to 4). Every playbook is priced as that many accounts buying the same coin in the same second, at the average price across all of them, worked out from the order book saved with each trade. Figures stay per account. Your paper book is not changed.
- [new] Backtest: the same control. Each trade's price is raised by what the extra contracts cost, from this tracker's own order book measurements by coin.
- [improved] Later-watched and early buys now keep the ten best offers in the order book, so they can be priced for any number of accounts.

## 1.3.13 (Nov 18, 2026): Corrected figures on the later-buy cushion setting
- [fixed] The help text under "Later buys need a cushion of at least" quoted backtest figures that included the first minute after the trade check, which the playbook does not trade. It now shows the figures for 8 to 4 minutes left, with 1.25 added.

## 1.3.12 (Nov 18, 2026): The settling call listens to Kalshi
- [fixed] A card could say "Settling · looks won" on a trade Kalshi then settled as lost. The guess used only Coinbase's last-minute average; Kalshi settles on its own index across several exchanges. The call now goes with Kalshi's own price when it is decisive ("Kalshi has it lost" or "Kalshi has it won"), and says "too close to call" when Coinbase finished within 0.1% of the target.

## 1.3.11 (Nov 18, 2026): A cushion bar for later buys
- [new] New setting in Paper settings and Live settings: "Later buys need a cushion of at least". It only affects buys made after the trade check by Claude's pick, later watched. At 1 (the default) nothing changes. Raise it to skip the later buys that are only just clear of their target. A coin that passes under your bar is checked again each minute and bought if it clears the bar later in the window.
- [improved] Trade-check buys and the Labs record are not affected by this setting.

## 1.3.10 (Nov 18, 2026): Every coin gets its later check in a busy window
- [fixed] The later check read at most four coins a minute and always the same four, so with more than four coins in range the rest were never looked at. Coins not yet bought go first, and on the paid plan all nine are read each minute.

## 1.3.9 (Nov 18, 2026): Each account's stake on every board card
- [new] The "pays … if it wins, … if not" line on a board card is now a small table: one line for each account that holds the market (paper, Main, each sub account) with its own contracts, price, win and loss, and a total across the live accounts. It fills in as each account's order lands.

## 1.3.8 (Nov 18, 2026): Live later buys are labelled on the board
- [improved] A live position bought after the trade check now says "later watched" on its board card too, as it already did on the scanner.

## 1.3.7 (Nov 18, 2026): Coins skipped on a reading are watched after the trade check too
- [fixed] A coin priced 90¢ or more at the trade check that the playbook skipped on a chart reading was not read again afterwards, so it could never turn green or be bought later. Only a coin the running playbook actually passed at the check is left out now.

## 1.3.6 (Nov 18, 2026): Later-watched buys wait for the next trade check after a switch
- [fixed] After switching to Claude's pick, later watched, a later buy could be taken minutes afterwards in the window already running, though a playbook change is meant to apply from the next trade check. Later buys now start with the first window whose trade check ran on that playbook, on paper and live.
- [fixed] A later-watched card said "At the trade check" over readings taken when it was bought. It now says "When it was bought".

## 1.3.5 (Nov 18, 2026): Paper and live playbook tiles look different
- [improved] The paper tile is blue with a dashed edge and a "Paper · practice money" badge. The live tile is red with a solid edge, a red rail and a "Live · real money" badge, and turns grey with "Live · off" while live is off. The playbook keeps its own colour on the dot only.

## 1.3.4 (Nov 18, 2026): Notices can be dismissed
- [fixed] A pop-up notice could not be closed and covered the buttons under it for several seconds. Tap it, swipe it to either side, or use its x to clear it. The empty space around notices no longer blocks taps.

## 1.3.3 (Nov 18, 2026): Playbook picker sorted by results, one-step setup for later buys
- [improved] The playbook picker lists the running playbook first, then the rest by profit, best first. A playbook with no settled trades yet sits near the top with a "new" tag so it is easy to find.
- [new] Choosing Claude's pick, later watched for live now asks, right after it is saved, whether to turn on the later buys for Main and the sub accounts. Hold to confirm; saying no leaves it trading like Claude's pick at the trade check.

## 1.3.2 (Nov 18, 2026): Claude's pick, later watched can run on paper and live
- [new] "Claude's pick, later watched" can be picked as the paper or live playbook, for Main and for sub accounts. At the trade check it trades exactly like Claude's pick.
- [new] Paper: while it is the paper playbook, coins the trade check passed on are bought the first minute they pass the same test afterwards, from 8 minutes left down to 4.
- [new] Live: a new Live setting, "Buy later-watched coins", off unless you turn it on. With it on, and only while the account's playbook is Claude's pick, later watched, those later buys are made with real money. Size, daily stops, cash floor, window cap and price limits apply as at the trade check, and pausing automatic buying pauses these too.
- [improved] Live and paper rows bought this way are marked "later watched".

## 1.3.1 (Nov 18, 2026): Five playbooks retired from Labs
- [improved] Size follows the bank, Margin vs volatility under 96¢, Margin vs volatility + Learned, Margin vs volatility (AI checked) and Margin vs volatility, no late swing are archived. They no longer show in Labs, the Backtest or the playbook pickers. One that an account is still running stays visible until you switch it.

## 1.3.0 (Nov 18, 2026): Two new Claude's pick playbooks to test: early buy and later watched
- [new] Backtest: "Claude's pick, early buy" buys at minute 3 or 4 of the window when a coin already passes with a wide enough cushion, and otherwise waits for the trade check. A new "Early buy cushion" control lets you compare bars from 1 to 3 moves.
- [new] Backtest: "Claude's pick, later watched" adds the coins the trade check passed on that pass the same test afterwards, from 8 minutes left down to 4.
- [new] Labs: both playbooks now record on paper at the price the order book really gives for $50, so their live record can be held against the backtest. Labs only for now; they cannot be set as the running playbook yet.
- [new] The window bar marks the two early looks (minutes 3 and 4) with lit ticks and a line under the bar.
- [improved] The scanner's chart readings are taken whichever playbook is running.
- [improved] Both new backtests cover Aug 21 on and use quoted prices in whole cents, not fills.

## 1.2.99 (Nov 18, 2026): The window bar stays up while a trade is open
- [improved] The window bar (watching, holding, final minute, with the countdown) now stays at the top of the Live board all the time. It used to disappear as soon as a trade was open.

## 1.2.98 (Nov 18, 2026): Green "buy now" rows after the trade check
- [new] After the trade check, the scanner keeps reading coins the check did not take, each minute until 4 minutes are left. When the running playbook would buy one at its price right now, the row lights up green with a BUY NOW tag so you can buy it by hand. The tracker does not buy these.

## 1.2.97 (Nov 18, 2026): "Would buy" rows stand out on the scanner
- [improved] A row the running playbook would buy now has a bright blue frame that breathes, a lit background and a solid "WOULD BUY" tag, so it cannot be missed among the rows that only qualify on price.
- [improved] A row that is also a strong setup keeps the green treatment and carries the solid "WOULD BUY" tag as well.

## 1.2.96 (Nov 18, 2026): Final-minute view rebuilt so only the price and the average move
- [improved] The target is now a fixed line through the middle for the whole minute, with the winning side tinted green and the losing side red. Before, the view slid in, the price scale kept re-fitting itself and an amber line swung further off as time ran out.
- [new] Every second that has passed is a bar from the target to that second's price: green seconds help, red seconds hurt. The average Kalshi settles on is those bars evened out, drawn as one level line that moves less and less as the minute fills.
- [new] A strip of 60 cells under the chart fills in second by second, so you can count how much of the result is already decided.
- [new] One sentence says what it would take to change the result ("to lose, the last 20s would have to average $24.80 below the target"), how that compares with a usual move for the time left, and a plain verdict: all but locked in, holding, still open, needs a big move or out of reach.
- [improved] A large clock counts the seconds, and the headline says how far the average is on the winning or losing side.

## 1.2.95 (Nov 18, 2026): New window bar on the live board
- [improved] The window bar is rebuilt. It names the three stretches of a window (watching, holding, and the final minute Kalshi averages for the result), marks every minute, and shows one large countdown to whatever comes next: the trade check, then the settle.
- [fixed] For up to a minute after a window ended the bar sat full on the old window, because it took the window from the tracker's last read. It now works the window out from the clock, so it rolls over on the second.
- [fixed] Times on the bar used the device's own clock, which can be seconds off on a phone. When the device is more than 1.5 seconds out, the bar uses the server's time.
- [new] In the final minute the bar turns amber and says the result is the average of that minute, not the last tick.

## 1.2.94 (Nov 18, 2026): "Strong setup" rows light up on the scanner
- [new] A scanner row gets a breathing green frame, a band of light crossing it and a "Strong setup" tag when every reading lines up and you do not hold the coin yet: a cushion of 2 usual moves or more, a price from 85¢ to under 95¢, a win chance at least as high as the price, a path that is not a straight run, and at least three coins in four leaning the same way.
- [improved] The effect stops as soon as you hold the coin in any account or on paper, and when 20 seconds or less are left to buy. It stays still for anyone who has reduced motion switched on.
- [improved] It is a strong reading, not a promise: hover the tag to see the five checks.

## 1.2.93 (Nov 18, 2026): "Last 30 seconds" playbook in Labs
- [new] Labs playbook "Last 30 seconds". Thirty seconds before each close the tracker reads every coin's order book, and paper-buys the leader when $50 of it can be had at 90.5¢ to 94.5¢, a price that pays about $3 to $5. It counts a buy only when the book really held that much at that price.
- [new] Labs only for now: it cannot be picked for paper or live. The point is to see what is truly on offer at that moment before any money follows it.
- [improved] The readings are kept for leaders from 88¢ to 97¢, so the price band can be studied later without waiting again.

## 1.2.92 (Nov 18, 2026): Four readings on every scanner row and in the buy box
- [new] Cushion: how far the coin is past its target, counted in its own usual 10-minute moves. Under 1 means an ordinary swing could flip it; 2 or more is a wide cushion. It is the same measure the playbooks use.
- [new] Win chance: a model's chance the leader wins from here with the time left counted, next to Kalshi's price, marked cheap or dear when the two are more than 3 points apart. A model, not a promise.
- [new] Path: whether the coin got here in a straight run, steadily or choppily over the last 15 minutes. In the backtest the straight runs won least.
- [new] Coins: how many of the window's coins lean the same way, marked "split" when fewer than three in four agree.
- [new] The buy box for a hand buy lists the cushion, the win chance and the coins, and its warning now names what to weigh first: a thin cushion, a price under 85¢, a split window or a straight run.
- [improved] These are worked out on the page from Coinbase's live price, so they show before and after the trade check and on every coin, with no extra load on the tracker.

## 1.2.91 (Nov 18, 2026): Sell by hand from sub accounts when Main does not hold the market
- [fixed] A position held only by sub accounts had no Sell button. The sale price and the button were built on Main's position alone, so when a hand buy filled in the sub accounts and not in Main, there was no way to sell it from the dashboard. The Sell row now shows whenever any account holds the market.
- [improved] The confirm box lists the accounts that hold it, and says whose figures it is showing when Main is not one of them. Holding to confirm is unchanged.

## 1.2.90 (Nov 18, 2026): Today's record split into automatic and by hand
- [improved] The Today box on the live summary shows two lines where it had one mixed count: Automatic (settled, won, lost, result, and the trades the playbook passed on) and By hand (settled, won, lost, result). A loss on a buy made by hand no longer reads as the playbook's loss.

## 1.2.89 (Nov 18, 2026): A live trade's replay shows what it settled at
- [fixed] Under a settled live trade, "Settled at" showed a dash. It now shows the 60-second average Kalshi settled the market on, next to the target, so a close loss can be read at a glance. Trades settled in the last 24 hours are filled in on their own within a few minutes.
- [fixed] The result on that panel read "would have lost" for a real trade. That is paper wording. A live trade now shows its result in dollars.

## 1.2.88 (Nov 18, 2026): Automatic and by-hand buys apart on Trades and Analytics
- [new] The live orders list on Trades has three tabs: All, Automatic and By hand. Each shows its count, wins, losses and result for the day or range picked, and tapping one filters the list. The tabs appear once that day or range has a buy made by hand. Skipped and unfilled orders are the tracker's, so they sit under Automatic.
- [improved] On Live analytics, the three tiles (All live trades, Tracker bought, Bought by hand) now spell out wins, losses, the win rate, dollars won and dollars lost. Tapping a tile still filters every figure and chart on the page to that group.

## 1.2.87 (Nov 18, 2026): Scanner shows which leaders the running playbook would buy
- [new] Before the trade check, the scanner now tells two cases apart. Yellow "would take" with a yellow glow: the leader qualifies on price only. Blue "would buy" with the blue glow: it also passes the playbook that is running right now (live's when live is on, paper's otherwise).
- [new] Hover or tap-hold a yellow tag to read why the playbook would pass, in plain words.
- [improved] The line under the window timeline lists both groups: which coins would be bought now and which qualify on price only.
- [improved] The tracker takes the chart reading for this each minute before the trade check, only for leaders that qualify on price, and not in the last 50 seconds so it never competes with the trade check's own readings. With the plain rule running, every price qualifier is blue.

## 1.2.86 (Nov 18, 2026): Smooth scrolling and sheets, friends' account pictures
- [fixed] Scrolling and opening a sheet felt shaky, on the web most of all. The frosted-glass blur behind every card, the hero's panels, the side menu and the dark layer behind a sheet had to be worked out again on every frame. Those blurs are off. The top bar and the bottom tabs keep theirs. The page looks the same apart from the layer behind an open sheet, which is plain dark now.
- [fixed] Each time the page rebuilt itself it paused, long enough to feel on a phone. Most of that pause was formatting dates and dollar amounts from scratch, thousands of times. The formatting is now reused.
- [new] A friend's dashboard shows the pictures they put on their accounts. Both copies need this version, and the friend must be sharing their live account with you. Until their copy updates you see the default M, 1, 2.

## 1.2.85 (Nov 18, 2026): Sub accounts show their cash as fast as Main after a trade settles
- [fixed] Right after a win, Main's cash updated within seconds while each sub account's cash could sit on the old figure for up to a minute. The quick check that settles a trade seconds after its close read Main's balance again but left the sub accounts for the next minute run. It now reads theirs at the same moment.
- [improved] If Kalshi has not paid a sub account yet when that read happens, it is read again at the next minute run.

## 1.2.84 (Nov 18, 2026): "Try again for a missed fill" covers hand buys
- [fixed] With "Try again for a missed fill" on, a buy made by hand that got no contracts, or fewer than it wanted, was left as it was. The second try only ran for the trade check's own orders. A hand buy now looks at the book again and sends for the rest, up to twice within about two seconds.
- [improved] It never pays more than the price you confirmed, asks for whole contracts only, and does not go again if the offer has dropped more than 3¢ under the quote you saw.
- [improved] The message after a hand buy says when a second try filled the rest, or that it looked again and found nothing at your price. Each sub account follows its own setting.

## 1.2.83 (Nov 17, 2026): Top-up after a money move no longer refused
- [fixed] After money was moved out of a sub account, the account could stop with "could not move $… to the crypto shard: 400 insufficient balance". A move out brings the account's whole balance back from crypto trading first, and the next top-up then asked for all of it. A balance can hold a fraction of a cent and Kalshi reports it rounded, so asking for the full figure was refused. The top-up now leaves 2 cents behind.
- [improved] If Kalshi still says there is not enough, the balances are read fresh and it tries once more, leaving $1. An account shows an error for this only when its crypto side cannot cover the next order.
- [improved] The main account's own top-up leaves the same 2 cents.

## 1.2.82 (Nov 17, 2026): Account pictures, movable Home sections, a clearer Move money
- [new] Give an account its own picture. Open an account's sheet (tap its round badge or the ⋯ on its line) and choose "Add a picture". It is cut to a square and shows on the badge everywhere, on every device signed in to your dashboard. M, 1, 2 stay as the default, and "Use the default" brings them back.
- [new] On the web, the sections of Home can be moved. Press "Arrange" above the page, drag Summary, Accounts, Playbooks, Live board and Scanner to where you want them in either column, then "Done". The layout is remembered in that browser; "Reset layout" puts it back.
- [new] Move money works between any two accounts, including one sub account to another. Pick From and To, type an amount or tap a quick one, and the form shows what each account will hold afterwards before you confirm.
- [improved] A move between two sub accounts goes through the main account in two steps, because Kalshi has no direct move between them. If the second step is refused the money is left on the main account and the message says so.
- [improved] "Move money" is on the Accounts panel and on the main account's sheet too. Holding to confirm is unchanged.

## 1.2.81 (Nov 17, 2026): Accounts panel rebuilt
- [improved] The Accounts panel is one table now. Cash, Today, Won today and All time sit in the same place on every line, with the column names written once on top.
- [improved] Totals for all accounts lead the panel: cash, today's result, trades open now and the all-time result.
- [new] Won today shows the count with a bar, green for wins and red for losses.
- [improved] An account's status (Trading, Paused, Off) sits under its name with its playbook, so a long name no longer pushes it onto a second line.
- [improved] Move money and Settings moved behind the ⋯ button on each line (the same sheet the round badge opens), so the lines are not crowded with buttons. "Manage books" is now "Manage accounts".
- [improved] On a phone each account is a short card with four labelled figures.

## 1.2.80 (Nov 17, 2026): Quicker trade checks, a backtest on your own record, deeper record keeping
- [improved] The trade check reads each coin faster. It no longer asks Kalshi for the market list first (the minute scan already knows the market), and it asks Coinbase for the chart at the same moment as the order book, not after it. Orders go out that much sooner after the 10-minute mark.
- [new] Backtest has a second source, "This tracker's record": every playbook run over the leaders your own tracker recorded, at the prices its own order book reads gave. The published four-month history is still the default.
- [new] Backtest setting "Stop after losses in a day": 1 means one loss and that playbook is done until the next day. Use it with "Most trades a window".
- [new] "Export minute paths" on the Trades page: each settled trade of the last 7 days, one line a minute, with what your side would have sold and bought for and how far the coin was past its target.
- [new] Each trade check saves the ten best offers in the order book, and Room in the book (Analytics) gains a 1,000 contracts column.
- [new] For copies on Cloudflare's paid Workers plan, an optional PAID_PLAN setting (see wrangler.toml). With it, chart readings and price paths for past trades fill in within minutes, and every trade's minute prices are saved as they happen. Leave it out on the free plan; nothing changes there.

## 1.2.79 (Nov 17, 2026): Claude's pick in the Backtest, and seven playbooks archived
- [new] The Backtest page runs Claude's pick and Margin vs volatility, chart checked over the full four months. The history had no chart readings, so they were worked out for every trade from Coinbase's minute prices (9,334 of the 9,743 trades; the rest had gaps in the price history and are left out of these two).
- [improved] Archived, so they no longer show on the Labs page, the Backtest page or the playbook pickers: Kelly sizing, Skip 95¢ and up, 6 or more coins (and its under 95¢ version in the Backtest), Wait for the trend, Beats the market, Beats the market v2, Two moves clear. They are not deleted and keep their history; an account still set to one keeps running it and still shows it.

## 1.2.78 (Nov 17, 2026): W or L on skipped live orders
- [new] On the Trades page, a skipped live order and a no fill show how that market ended: W if the side you would have bought won, L if it lost. It appears once the market settles, for Main and every sub account.
- [improved] A skipped trade's detail says whether it would have won or lost.

## 1.2.77 (Nov 17, 2026): Every skip says why, in plain words
- [fixed] A card on the Live board could sit with no tag for a minute or two after the trade check, showing "winning" on a trade nobody took. The tag is now worked out at the trade check and shows straight away.
- [improved] A playbook skip names the check that said no and what that check is for: the price was over the playbook's limit, the coin was too close to its target, it had been too far on the wrong side, its last 15 minutes ran too straight, too few coins were moving together, and so on, each with the numbers.
- [improved] Live's own skips are spelled out too: a full window, a daily stop or target, a benched coin, an off hour, not enough cash, a price that moved past the order's limit. "Filtered out" is gone.
- [improved] "Not taken" now says which it was: over live's maximum price, under its minimum, or not one of live's coins. A no fill says the top price it would pay and the price right after.
- [improved] The same wording shows in a trade's detail on the Trades page and on the account cards.

## 1.2.76 (Nov 17, 2026): Second try after a sliver fill
- [fixed] When an order fills only a fraction of one contract (0.02 of 54), "Try again for a missed fill" now asks for the whole contracts still wanted. It would have asked for 53.98.
- [fixed] A fill built from two tries shows as 52.02 contracts, not 52.019999999999996.

## 1.2.75 (Nov 17, 2026): Header win count matches the trades
- [fixed] The Mode tile could show a loss on a day with none. It counted a trade as won only if it made money, so a small part fill that settled a winner but made $0.00 after the fee read as lost. It now counts what settled your way, the same as the Trades page.

## 1.2.74 (Nov 17, 2026): Try again for a missed fill
A new live setting for orders that miss because the price ticked over your top price just as they arrived.
- [new] "Try again for a missed fill" in Live settings, off unless you turn it on. A short order is sent again for the contracts still wanted, once straight away and once about 4 seconds later.
- [new] The top price never changes on a second try, so it cannot pay more than the first order was allowed to. It does not go again if the price has fallen more than 1¢ under the price first read.
- [improved] Works on Main and on sub accounts, and a trade's detail says when some of it filled on a second try.

## 1.2.73 (Nov 17, 2026): iPad layout fixed
- [fixed] On an iPad held upright, the Accounts rows stacked their cash, today and all-time figures on top of each other. Two layouts were both applying at that width; the rows now follow the panel's own width.
- [fixed] The header tiles on an iPad are two across like on a phone, so Cash no longer sits on top of "Live today".
- [improved] The five live stats sit in one row on an iPad instead of wrapping unevenly.

## 1.2.72 (Nov 16, 2026): Smooth scrolling on phones
The dash stuttered while scrolling on a phone. Found and fixed the causes.
- [fixed] The whole page was rebuilt every 10 seconds, changed or not, which froze it for a moment and broke a swipe in progress. It now skips a rebuild when nothing changed, and never rebuilds while your finger is down or the page is still gliding.
- [fixed] The light that follows the mouse over cards was also running under a finger, on every movement of a swipe. It is mouse only now.
- [improved] The live charts pause their half-second redraw while the page is moving, and read the theme colours once every few seconds instead of for every chart.
- [improved] Lighter effects on phones: no blur behind the Today card, and the final-minute glow no longer repaints the card's shadow.

## 1.2.71 (Nov 16, 2026): An account only says Paused when it is
- [fixed] An account showed PAUSED whenever its playbook had passed on one coin, even with trades open. Only a day-long stop (loss cap, target, give-back, drawdown, low cash) pauses an account now.
- [improved] A pass on one coin shows as a grey note for that window and clears when the window closes.

## 1.2.70 (Nov 16, 2026): Skip tags name the real reason
- [fixed] A skipped trade always read "1.00 moves clear, needs 1", even when a chart check had turned it down. The tag now says which check failed: too straight a last 15 minutes, too far on the wrong side, a late swing, or too few coins leading the same way.
- [fixed] A moves figure just under its bar (0.996) no longer rounds up to the bar; it keeps a third decimal.

## 1.2.69 (Nov 16, 2026): "Not trading right now" no longer sticks
- [fixed] A reason for passing on one coin (a full window, a benched coin, a price over your limit) stayed up as "Not trading right now" until the next order, so the dash looked frozen. It now clears when that window closes.
- [improved] While it shows, a one-window reason reads as a quiet note ("This window: passed on a coin...") instead of a red warning. Day-long stops still show in red.

## 1.2.68 (Nov 16, 2026): Final minute view
When a trade has under a minute left, its chart zooms in to the 60 seconds that decide it.
- [new] The chart eases in to the final minute: the price second by second, the settle average as it builds, and the target.
- [new] An amber line shows the level the rest of the minute would have to average for the result to change, with your cushion (or how far short you are) and the seconds left.
- [new] The card glows while it is in its final minute, the "60s avg" figure becomes the settle average so far, and the view stays up after the close with how far ahead or behind it settled.
- [improved] The same view shows in the coin box.

## 1.2.67 (Nov 16, 2026): New playbook: Claude's pick
The best setup found in testing, as one playbook you can pick for paper or live.
- [new] Claude's pick buys leaders under 95¢ that are at least one usual move clear of their target, and skips a last 15 minutes that ran in a near-straight line (a stricter bar than chart checked) or a coin that was 2 or more usual moves on the wrong side in the last 30 minutes.
- [new] It shows in Labs beside the others, with its history filled from the trades already recorded.

## 1.2.66 (Nov 16, 2026): Paper home rebuilt to match
- [improved] The paper panel now uses the same layout as the live one: status chips with your playbook, the paper bank as the one big figure, a Today card with the profit target inside it, and a ledger row (Started with, Bank now, This run, Trades) in place of the sentence.

## 1.2.65 (Nov 16, 2026): Live home rebuilt
The live account panel was rebuilt so it reads top to bottom: status, cash, today, all time, stats.
- [improved] One big cash figure for every account, with each account's cash and today's result under it. The floating all-accounts box is gone.
- [improved] Today has its own card with settled, won, lost and passed counts and the profit target inside it.
- [new] A ledger row in place of the sentence: Put in, Worth now, All time, Trades logged, with Money in beside it.
- [improved] Status reads as chips (live on or off, size, accounts trading) and errors get their own line.
- [fixed] The cash figure and Worth no longer blank to a dash for a minute after a change or an update; the last known cash is kept.

## 1.2.64 (Nov 16, 2026): Done closes Money in
- [fixed] Done in the Money in box did nothing; it closes the box now.

## 1.2.63 (Nov 16, 2026): Leave old deposits out
- [new] Each deposit or withdrawal from Kalshi in Money in has a Leave out button, for money from before you started tracking. Left-out entries stay in the list, dimmed, with Count it to bring them back.

## 1.2.62 (Nov 16, 2026): Deposits read from Kalshi
- [new] The tracker reads your deposits and withdrawals from Kalshi every 6 hours, so "Put in" fills itself. Money in has a Check Kalshi now button.
- [improved] When Kalshi shares the list it replaces any you typed in; your own entries stay as a fallback if it can't be read.
- [fixed] A missing space before "Put in".

## 1.2.61 (Nov 16, 2026): Your result against what you put in
The live account can now show where you stand all time, counting your deposits and withdrawals.
- [new] Add deposits on the Live home, under the all-time line. Enter each deposit or withdrawal once and the line reads "Put in $750, worth $802 now, +$52 all time".
- [new] Worth counts the cash in every account plus open trades at what they cost, so a trade in play doesn't read as a loss.

## 1.2.60 (Nov 16, 2026): Early pack starts clean
- [fixed] Early pack's Labs line now starts at 1.2.59. Older trade checks only kept coins at 85¢ or more, so its line was scoring a thin 85¢ to 90¢ slice, not the playbook.

## 1.2.59 (Nov 16, 2026): New playbook in Labs: Early pack
A playbook built from your own winning hand buys, tracked in Labs from today.
- [new] Early pack buys the leader at 60¢ to 90¢ at the trade check, only when at least 3 coins lead the same way, before 9 PM ET, and never HYPE. It runs in Labs only for now, next to the other playbooks.
- [improved] The trade check now keeps every coin led at 60¢ or more, so Labs can score cheaper leaders. Paper and live still use their own price bands.

## 1.2.58 (Nov 16, 2026): Export your live trades
Hand buys now save the chart readings from the moment you buy, and the Live board can export every live trade to a CSV file.
- [new] Export CSV on the live accounts bar downloads every live trade with a fill, Main's and every sub account's, with its result and readings.
- [improved] A hand buy on Main saves the move readings (moves clear, trend line, likely line, wrong side depth, straightness) when the order goes out.
- [improved] Older hand buys get their readings filled in from price history, a few at a time in the quiet minute.

## 1.2.57 (Nov 16, 2026): The chart-reading fill-in moves again
- [fixed] Filling in past trades' chart readings (for no late swing and chart checked) stalled around Nov 15. It ran last in a busy minute, and when the tracker had already used up the calls Cloudflare allows one run, that counted as a failed try on a trade: two of those and the trade was dropped, one per pass. It now runs first in its quiet minutes, running out of calls simply ends the pass, and trades dropped that way get another chance.
- [new] The Labs caption shows the progress: how far back the chart readings are filled and how many older trades are still to go.

## 1.2.56 (Nov 16, 2026): No late swing and chart checked now show in Labs
- [fixed] The two new playbooks drew no line in Labs. The Labs comparison works from its own copy of each trade, and that copy did not carry the new chart readings, so both playbooks treated every trade as having no reading. The readings were being recorded all along, so both lines appear at once with every trade that has them, and keep growing as older trades are filled in.

## 1.2.55 (Nov 16, 2026): New playbook, Margin vs volatility, chart checked
- [new] A Labs playbook that takes Margin vs volatility under 95¢ but skips two chart shapes that tended to snap back in testing: a coin that was 1.7 or more usual moves on the wrong side of its target in the last 30 minutes, and a coin whose last 15 minutes were a near-straight run. Over Sep 8 to Nov 16 it made $0.95 a trade against $0.59 for Margin vs volatility under 95¢, more in total on 30% fewer trades, with the worst day about half as deep.
- [new] Every trade now records both shapes. Trades from the last three weeks are filled in from Coinbase's history over the next hours, so the Labs card builds a history without waiting. "No late swing" stays as it was.

## 1.2.54 (Nov 16, 2026): New playbook, Margin vs volatility, no late swing
- [new] A Labs playbook that takes Margin vs volatility under 95¢ but skips coins whose lead is mostly new: 20 minutes before the trade check they were on the other side of the target by at least half of what they now lead by. Over Sep 6 to Nov 15 those coins made $0.41 a trade against $0.94 for the rest, and leaving them out helped in both halves of that stretch. Over Nov 12 to 16 they won 83% and lost $4.95 a trade.
- [new] Every trade now records how much of its lead is new. Trades from the last three weeks are filled in from Coinbase's history over the next hours, so the Labs card builds a history without waiting.

## 1.2.53 (Nov 16, 2026): Hand buys get their replay under Trades
- [fixed] A trade bought by hand in a market the tracker had not recorded (under 85¢ at the trade check) showed no target and no "How it played out" replay under Trades, because both came from the tracker's own record of that market. Hand buys now keep the market's target, title and settled value themselves, for Main and the subaccounts.
- [improved] Hand buys from the last week that are missing them are filled in from Kalshi over the next few minutes, a few at a time, so their replays appear too.

## 1.2.52 (Nov 15, 2026): Buy either side from the coin box, all on one screen
- [new] The coin box offers Buy YES and Buy NO side by side, each with its price and what it pays if it wins. The leader is on the left.
- [improved] The AI read looks at whichever side has the better chance, so it can say "Would buy NO" when the leader is YES and fading.
- [improved] On phones the box fits the screen: Close is an x in the header, the chart and tiles are shorter, the earlier 15 minutes sit in one line, and the buy and sell area is pinned to the bottom of the box so it stays in view.

## 1.2.51 (Nov 15, 2026): Fewer calls to Kalshi, and no error when it asks to slow down
- [fixed] A book could show "balance check failed: 429 too many requests". Kalshi turns requests away for a moment when too many arrive at once, and two of tonight's additions asked more often: the scanner refresh read the nine markets one by one, and every held card asked for a sell quote every 6 seconds from every open device.
- [improved] The scanner refresh is now one request for all nine markets, at most every 15 seconds. Sell quotes on the cards come every 10 seconds, and the order book behind them is shared for 4 seconds, so several devices watching the same position cost one read.
- [improved] If Kalshi does ask to slow down, a book or the main account keeps its last balance and reads again the next minute, with no error on the row.

## 1.2.50 (Nov 15, 2026): AI read in the coin box, and boxes no longer jump
- [new] The coin box has an AI read above the buy button: "Would buy" or "Would pass", with the reason in one line. It needs a win chance of 90% or more and for that chance to beat Kalshi's price plus the fee. The win chance is the more cautious of two estimates: the board's win chance and the likely line's.
- [new] "What it looked at" opens the checklist: win chance, whether it beats the price, how many usual moves the coin is clear of its target, how many coins lead the same way, and where the trend and likely lines land.
- [fixed] Boxes could jump or flash on screen. A leftover trick for iPhone's keyboard put a transform on the whole page for one frame, which makes every fixed box lay out against the full page for that frame. It is gone.

## 1.2.49 (Nov 15, 2026): Scanner prices do refresh every 10 seconds now
- [fixed] 1.2.48 was meant to refresh Kalshi's prices on the scanner about every 10 seconds while Home is open. A mistake in the check for "is Home open" meant it only happened with a coin box open, so the scanner kept showing prices up to a minute old: a row could say 61¢ while the buy box, reading fresh, said 74¢. Home now gets the fresh prices as intended.
- [improved] When a scanner row's price is 20 seconds old or more, the buy line says so ("price read 40s ago"), so an old price cannot pass for a current one.

## 1.2.48 (Nov 15, 2026): Every coin stays quick to read on phones
- [improved] On phones the coins you do not hold are back on Coinbase's every-trade feed, read three times a second, where 1.2.46 had slowed them to once every 5 seconds. Coins you hold, or whose box is open, still get every trade.
- [new] Kalshi's own prices on the scanner (the YES and NO cents on each coin) were read once a minute. While Home or a coin box is open they are now refreshed about every 10 seconds, and position cards use the same fresher prices.
- [improved] The battery savings that mattered most stay: no drifting background or blur behind cards on phones, charts off screen are not drawn, and nothing runs in the background.

## 1.2.47 (Nov 15, 2026): The card's sell price matches the sell box
- [fixed] A position's card could read "Sells now for about 78¢" while the sell box, opened a second later, said 50¢. The card used the tracker's last reading of the market, up to a minute old; the box reads Kalshi's order book fresh. When a coin crosses its target those can be far apart. The card now gets the same fresh quote as the box every few seconds while it is on screen, so the two agree.
- [improved] Until the first fresh quote arrives, the card says its figure is the tracker's last reading and may be up to a minute old. It also says when only part of the position has buyers, or when nobody is buying.

## 1.2.46 (Nov 15, 2026): Easier on the phone's battery
- [improved] On phones the dashboard no longer keeps the screen redrawing all the time. The background and the hero glow stop drifting, and cards, tiles and chips are plain translucent panels (the top bar and bottom menu keep their frosted look).
- [improved] On phones Coinbase's every-trade feed is now used only for coins with an open position or an open coin box; the other coins update every 5 seconds. The Cockpit still gets every trade.
- [improved] Charts that are scrolled off the screen are not redrawn, and nothing runs while the app is in the background: the price feed closes and reopens when you come back. Desktop is unchanged.

## 1.2.45 (Nov 15, 2026): Pause automatic buying, keep trading by hand
- [new] The Live account tab has a "Pause automatic buying" button. While paused the tracker places no buys at the trade check, for Main and every subaccount, and live stays on so you can still buy and sell by hand on the Live board.
- [new] The header and the Live pill read "Live · by hand only" while it is paused, and each market the tracker left alone is tagged "automatic buying is paused" on the board.
- [improved] Pausing takes one tap. Resuming asks for a hold, since the tracker starts buying with real money again at the next trade check. Positions already open settle as usual.

## 1.2.44 (Nov 15, 2026): Margin vs volatility (AI checked) rebuilt on what tested well
- [improved] The AI checked playbook now takes Margin vs volatility under 95¢ only when the coin is at least 1.5 moves past its target and at least 3 coins are leading the same way. Tested on every market from Sep 6 to Nov 15: 95.4% won and $1.18 a trade against 94.1% and $0.81, with about a fifth of the losses and a worst day about half as deep, on roughly a quarter of the trades and 40% of the total profit.
- [improved] The first version (the trend line and the likely line both agreeing) was dropped as a filter after the same test: the likely line never changed a decision, and the trades the trend line threw away did better than the ones it kept. Both lines stay on the charts and are still recorded on every trade.
- [improved] The playbook's Labs card has its history at once, since both checks use readings every recorded trade already has.

## 1.2.43 (Nov 15, 2026): The bottom menu stays at the bottom on iPhone
- [fixed] On iPhone the bottom menu could end up floating in the middle of the screen. iOS sometimes leaves the app's fixed layer at the height it had with the keyboard up. The dashboard now measures that gap, makes iOS work the layer out again, and until it has, moves the menu down to the true bottom itself. It checks after typing, when you come back to the app, after a touch and every few seconds.

## 1.2.42 (Nov 15, 2026): Analytics splits hand buys from the tracker's own
- [new] Live analytics has three tiles under the header: All live trades, Tracker bought and Bought by hand, each with its result, trade count, win rate and average per trade for the range. Tap one and every figure and chart on the page shows only those trades.
- [improved] The tiles appear once there is at least one hand buy in the range. Hand buys made before today are already marked, so the split covers them too.

## 1.2.41 (Nov 15, 2026): The coin box holds still
- [fixed] On the web the coin box could jump up and down each time its figures refreshed. It was centred on the screen, so any change in its height moved the whole box. It now hangs from the top and the lines that vary in length keep room for two, so a refresh no longer moves it.

## 1.2.40 (Nov 15, 2026): Accounts panel tidied on the web
- [fixed] On the web the account rows ran past the edge of the panel: the arrow sat outside the card and the playbook line wrapped onto four lines. The row now lays itself out from the panel's own width, not the browser's.
- [improved] In a mid-width panel each account is a two-line card: name, cash, today, all time and the sparkline across the top with dividers between the figures, then the playbook and size on the left of a second line with the buttons on the right. The all-accounts totals sit in their own framed box. Phones are unchanged.

## 1.2.39 (Nov 15, 2026): New playbook, Margin vs volatility (AI checked)
- [new] A new playbook in Labs: Margin vs volatility under 95¢, taken only when both chart lines agree at the trade check. The trend line (the 15 minutes before the window plus the window so far, carried to the close) and the likely line (the last 3 minutes' pace, fading) must each finish on the side being bought.
- [new] Every trade now records where those two lines pointed at the trade check. Trades from the last three weeks are filled in from Coinbase's history over the next hours, so the playbook's Labs card builds a history without waiting.
- [improved] Both lines are formulas on Coinbase's minute prices. The name is the one asked for; there is no separate AI model behind it.

## 1.2.38 (Nov 15, 2026): One trend line across both windows
- [improved] The trend line on the coin view and the Live board cards is now a single line: fitted from the start of the previous 15 minutes through the current price, and carried on to the close. Before, one line stopped where this window began and a second started from the last 3 minutes, so the first minutes of a window had no line at all.
- [improved] The tiles follow it: "Trend since 3:15 PM" and "On that trend by the close". The amber likely line still works from the last 3 minutes' pace and is there from the first second of a window.

## 1.2.37 (Nov 15, 2026): Boxes stay on screen and the bottom menu comes back
- [fixed] On iPhone a tall box such as the coin view could open with its top cut off above the screen. Boxes are now sized from the space they actually have, scroll inside themselves, and keep clear of the notch and the home bar.
- [fixed] The bottom menu could stay hidden after the keyboard had been up. It now checks several times after a field loses focus and keeps checking until the menu is back.
- [fixed] Opening the keyboard gave the whole page a layout meant for a row of chips in the subaccount books (two things shared one name), which could shift the page while typing.

## 1.2.36 (Nov 15, 2026): Profit target shows what is made and what is left
- [improved] The profit target panel on the hero now reads, for example, "+$16.17 made · $83.83 left", where it used to show only the amount to go.

## 1.2.35 (Nov 15, 2026): Live board charts get the 15 minutes before, the trend and the likely line
- [new] Every position card on the Live board now charts the same way as the coin view: the previous 15 minutes on the left with its trend line, the straight trend line from the last 3 minutes carried to the close, and the amber likely line with its range.
- [improved] The earlier prices are fetched once a coin a window and shared between the board and the coin view.

## 1.2.34 (Nov 15, 2026): Hand buys settle on Trades
- [fixed] A position bought by hand in a market the tracker had not recorded (under 85¢ at the trade check) stayed "open" on Trades after the market closed. Kalshi had paid it out; the dashboard never closed its own row, so the day's result left it out. Any live position past its close is now looked up directly, for Main and the subaccounts, and positions already stuck are closed on the next pass.

## 1.2.33 (Nov 15, 2026): Hand buys show on the Live board
- [fixed] A market bought by hand that the rule had not taken did not appear on the Live board, so the header could say "1 open" over a board saying "Nothing open". On the Live view the board now lists every open live position, Main's and the subaccounts', with its chart, Sell button and "Add to it".
- [improved] The window line counts hand buys too, as in "0 taken this window · 1 by hand".

## 1.2.32 (Nov 15, 2026): The dashboard tells you when a newer version is ready
- [new] An open dashboard kept running the version it loaded, so a new feature could be missing until you refreshed by hand. It now checks every 2 minutes and when you come back to it, and shows a "New version ready · tap to refresh" pill at the top. It never refreshes by itself, so nothing you are in the middle of is lost.

## 1.2.31 (Nov 15, 2026): A likely line beside the trend line
- [new] The coin view draws a second, amber line: where the coin is likely to be by the close. The straight trend line carries the last 3 minutes' pace all the way; the likely line lets that pace fade, and the shaded band around it is the coin's usual minute-to-minute swing over the time left.
- [new] A "Likely by the close" tile gives that price, its range, and the rough chance the close lands on your side of the target. It is an estimate from the coin's own recent moves, not a prediction to rely on.

## 1.2.30 (Nov 15, 2026): Hand buys and sells pick their accounts
- [new] Buying by hand now asks which accounts: a tick box for Main and each trading subaccount, all ticked to start. Every account buys at the same top price, each at its own size. An account that cannot take it (no cash, loss cap hit, already holds it) is greyed out with the reason.
- [new] When Main already holds a market that a subaccount does not, its card shows "Add to it" to buy the same side in the subaccounts.
- [new] Selling by hand lists every account holding the market, so one sell can close it everywhere or only where you tick.
- [improved] A hand buy for a subaccount always goes with Main (or adds to a market Main already holds), so the Sell button on the card covers it.

## 1.2.29 (Nov 15, 2026): The 15 minutes before, on the same chart
- [improved] The coin view now draws the previous 15 minutes on the left of the live chart, not in a second chart under it: one continuous line across both windows, the earlier stretch dimmer with its own trend line. The target, the win and lose shading and the bought marker stay inside the current window. The summary of the earlier 15 minutes sits in one line under the chart.

## 1.2.28 (Nov 15, 2026): The coin view shows the 15 minutes before
- [new] Tap a coin on the board and the box now has a second chart under the live one: what the coin did in the 15 minutes before this window, with its trend line. The line above it says how far it moved, the trend per minute, and whether it ended above or below where it began.

## 1.2.27 (Nov 15, 2026): Each subaccount can have its own live settings
- [new] Live settings has an account switch: Main and each subaccount book. Pick a book and the same page shows and saves that book's own rules: cash out when the trend turns, stops and profit target, schedule, coins, price band, trades a window, price room, and its size, loss cap and cash floor.
- [new] A book follows the main account until you save a rule change for it. From then on it keeps its own copy and Main's changes no longer reach it. "Follow Main again" on the book's settings drops its copy.
- [improved] A book with its own coins or prices now takes trades Main passes on, and passes ones Main takes. Its account ring uses its own daily profit target. The book's quick settings box links to its full live settings.

## 1.2.26 (Nov 15, 2026): Second look summary and chart
- [new] The Second look section on Labs opens with "If we had taken them": 24H, 7D and All, each with the money, wins and a running-total chart. One line is every coin the second look passed, bought on the leader's side at the last price seen. The other is the side each coin's trend line pointed to at the last look. Paper size, fees in.
- [improved] The tally is kept for good, where the table below only holds the last hour. It starts counting from this update, so 7D and All fill in over the coming days.

## 1.2.25 (Nov 15, 2026): A book passes cleanly when it cannot cover a trade
- [improved] A subaccount book that does not have the cash for its full trade size now passes on that trade with a plain note, such as "cash $44.00 does not cover a $50 trade". Before, the order went to Kalshi, was refused, and the book showed an error. Money already set aside for the book's other orders in the same window is counted.

## 1.2.24 (Nov 15, 2026): Books no longer run out of calls
- [fixed] A book could show "balance check failed: Too many subrequests". Each balance check had grown to three calls to Kalshi per account every minute, which could use up what Cloudflare allows one run. A quiet minute is back to one call per account; the split between the main balance and crypto is read again only when the total changes, after a fill, settle or transfer, or every 10 minutes.
- [improved] If a run does use up its calls, the book keeps its last figures and reads again on the next run, with no error on the row. A balance error also clears as soon as the next read works.

## 1.2.23 (Nov 15, 2026): A book's cash shows right after an update
- [fixed] After each update a subaccount book showed a dash for its cash for a minute or so, and the all-accounts total left it out. A book now keeps its last known balance and shows it until the fresh one arrives.

## 1.2.22 (Nov 15, 2026): All-accounts box on the live hero, ring shows the profit target
- [new] With a subaccount, a floating box beside the live hero's cash figure gives the totals across accounts: all cash, today's result, how much is on crypto and how many accounts are trading. The hero's own figure is labelled Main, so the main account's cash no longer reads as the whole balance. Tap the box to jump to the Accounts panel.
- [improved] The ring on each account badge is now the daily profit target: it fills green as the account's result for the day climbs toward the target and closes into a full circle when the target is hit. A losing day fills red toward that account's daily stop. With no target set it shows the share of trades won.
- [improved] The header tile is back to its normal height; its corner still shows every account's cash added up.

## 1.2.21 (Nov 15, 2026): Account badges, totals across accounts, and a balance fix
- [fixed] With a subaccount funded, the main account could show more "on crypto" than it had in cash, because Kalshi's figure counted the subaccount's money too. The main account now shows, and sizes its top-ups from, its own money only.
- [new] Each account in the Accounts panel has a ring badge: the ring is today's record (green for won, red for lost) and a dot pulses while the account is trading. Tap the badge for the account's sheet: cash, how much is on crypto trading, today, all time, open trades, a larger line of the day, and its actions (Move money, Settings, Turn on or off, See trades).
- [new] With a subaccount, the header's cash is every account's cash added up, with a line for today's result across accounts and how much of the cash is on crypto. The big number and the target bar are still the main account's.
- [fixed] Long playbook names and the lines under each figure in the Accounts panel were cut off on phones. They wrap now.

## 1.2.20 (Nov 15, 2026): Books can fund their own trading balance
- [fixed] A subaccount book showed ERROR and placed no trades because it could not move its cash to its crypto trading balance. Kalshi takes that request in a different form for a numbered subaccount than for the main account, and the book was sending the main account's form.
- [improved] When an account in the Accounts panel is in error or paused, the reason is written on its row. Before, it was only in a hover tip, which a phone cannot show.

## 1.2.19 (Nov 15, 2026): Accounts view for subaccounts
A proper home for subaccount books on the dashboard and in Trades, on web and phone. It only appears once you have a book.
- [new] Accounts panel under the live hero on Home: the main account and every book in one list, each with whether it is trading, its playbook and size, cash (and how much is on crypto), today's result and record, all time, open trades and a small line of the day. Cash and today's result across all accounts are on top.
- [new] Tap an account to open its trades. Books have Move money and Settings right on their row.
- [new] Trades, Live: an account filter (All accounts, Main, each book) with that account's count and result for the day. All accounts merges them by market, keeps the line per account under each trade, and marks a trade only a book took. Picking one account shows only its orders, and a row opens the order's story.
- [new] Live board cards say which books hold that market too, with contracts and price.
- [fixed] The $ sign sat on top of the number in the Move money amount box.

## 1.2.18 (Nov 15, 2026): Live orders refused after funding a subaccount
- [fixed] After money was moved into a subaccount, the main account's orders could all be refused and the dashboard showed "could not move $600.00 to the crypto shard: insufficient balance". The tracker read how much sat on each of the account's two balances from a Kalshi figure that can count the subaccounts' money too, so it kept asking to move more than the main account had and the crypto trading balance stayed empty. It now asks Kalshi for each balance of each account by itself.
- [fixed] Subaccount books could not see their own two balances at all (Kalshi leaves that figure out for a key locked to one subaccount), so a book never moved money to its crypto trading balance and its orders had no cash behind them. Books now read both balances the same way.

## 1.2.17 (Nov 15, 2026): Moving money into a book waits for the cash to land
- [fixed] Moving money into a subaccount book could still be refused after the cash was brought back from the crypto trading balance. It now waits for Kalshi to show the money on the main balance before sending it on, and says so if it has not landed yet.
- [improved] If Kalshi refuses a move into a book, the message includes what Kalshi shows on the main and crypto trading balances.

## 1.2.16 (Nov 15, 2026): See and move your two Kalshi balances
- [new] The Live account page has a "Where your Kalshi cash is" card. It shows the main balance (deposits, withdrawals and moves to subaccount books use it) and the crypto trading balance (what live orders spend), with what each is for.
- [new] Move money between the two from the card: pick an amount, then hold to confirm. It stays inside your own Kalshi account. With live on, the tracker still refills the crypto side before a trade check if it runs low.
- Adding money by card or Apple Pay cannot be done from the dashboard. Kalshi only takes deposits in its own app and site, so the card links there.

## 1.2.15 (Nov 15, 2026): Moving money into a book works when cash is on the crypto side
- [fixed] "Move money" into a subaccount book was refused with "insufficient balance" even with plenty of cash. Kalshi only moves money to a subaccount from the main account's main balance, and live keeps most of the cash on the crypto trading balance. The shortfall is now brought back from there first, then moved. If there is not enough in total, it says how much can move.
- [improved] Kalshi's refusals on transfers show the reason first and the code after it, so "400" no longer reads like an amount.

## 1.2.14 (Nov 15, 2026): Subaccounts follow the main account
For trading the same rules on the main account and its subaccount books.
- [new] When you change the main live account's playbook, size or daily loss cap, the dashboard asks whether to apply it to every subaccount book and lists what would change in each. Hold to apply. "Match main account" on the Books page does the same at any time. Each book keeps its own cash floor and its own on or off switch, and no money moves.
- [new] In Trades, each live trade has a line underneath for every account that looked at that market: how many contracts it filled and at what price, the result, or why it has nothing (skipped, refused, no fill).
- [new] The live dashboard's top line names the accounts that are trading right now and how many books are off.
- The rule settings (coins, price band, schedule, window cap, profit target, price room) were already shared by every book, and each account's orders already go out on their own, so a miss on one account does not hold back another.

## 1.2.13 (Nov 15, 2026): Buy and sell by hand on paper
The scanner's Buy and Sell now work on the Paper view too, with practice money.
- [new] On Home's Paper view each scanner card has a paper Buy at the price now and your paper size. It goes into the paper book past your paper rules and stops, the same way a hand buy on live skips them. Nothing is sent to Kalshi.
- [new] Any open paper position, the rule's or one you bought by hand, has a Sell on paper row on its board or scanner card showing what it sells for now. The paper book then scores that trade at the sale price in place of the settlement.
- [new] The coin chart you get by tapping a scanner row has the same paper Buy or Sell on the Paper view.
- Hand trades show in Trades as bought or sold by hand, and they do not count toward the rule's analytics or the labs.
- [fixed] "Could not move $600.00 to the crypto shard: 400 insufficient balance" on the live card. The top-up worked from balances up to a minute old. It reads them fresh now, and stays quiet when the trading balance already covers the next order.

## 1.2.12 (Nov 15, 2026): Hand trading only on the Live view
- [fixed] The scanner's Buy row also showed on Home's Paper view and placed a live order from there. Buying and selling by hand now show only when Home is switched to Live. On the Paper view the coin chart still opens and says where to find them.
- [new] Live's Today line shows how many markets the live playbook passed on today and how they went, like paper's does, for example "6 passed (5-1)".
- [improved] On a phone the second look list in Labs is stacked rows instead of a wide table, so there is no sideways scrolling and it no longer jumps back to the left.

## 1.2.11 (Nov 14, 2026): Board clock no longer overlaps
- [fixed] Near the end of a window the clock above the live board's timeline ran into the window's times and stuck out past the edge. It now has its own line and stays inside the card.

## 1.2.10 (Nov 14, 2026): Second look shows how every row ended
The second look table in Labs now scores every coin, whatever its price.
- [new] Result at that price: once the window settles, each row shows whether its side won and the money a paper-size buy at the last price seen would have made or lost, fees in. Before this, rows under 85¢ never showed a result.
- [new] Trend line pointed to: at the last look of each window (4 to 5 minutes left) the coin's last five 1-minute prices are fitted with a straight line and carried to the close. The row shows the side that line lands on, that side's price then, the pace, and what buying it would have paid.
- These are what-ifs for the rows it passed on. Rows it bought show the real result.

## 1.2.9 (Nov 14, 2026): Tap a coin for its live chart
Tap or click any coin in the scanner to open its live chart, with a trend line and the Buy or Sell button.
- [new] The chart shows the coin against its target for the whole window, with a dashed trend line fitted to the last 3 minutes and carried on to the close.
- [new] Under the chart: the price now and how far it is from the target, the trend per minute and whether it is moving toward or against the leader, and where the coin lands by the close at that pace.
- [new] If live does not hold the market, the chart has the Buy row. If live holds it, it shows the position and the Sell row. Both use the same check and hold-to-confirm as before.
- [fixed] "Upgrade to Advanced" failed with "400 invalid_content_type". The request is now sent the way Kalshi expects.

## 1.2.8 (Nov 14, 2026): Cleaner header on desktop
The four boxes at the top of the desktop dashboard are now one panel.
- [improved] Mode, today's result, cash and paper sit in one panel split by thin lines, with labels, numbers and footers lined up and room above and below. The Mode cell carries the account's color and its chart for the day.
- [improved] The cash cell shows your live size and daily loss cap, the paper bank shows its all-time result, and win rate shows the trade count, so no cell is half empty.
- [improved] On narrower windows the panel takes its own row under the title so nothing is cut off. Search is an icon until the window is wide.
- The phone layout is unchanged.

## 1.2.7 (Nov 14, 2026): Buy a coin by hand
When your rules pass on a market you still want, like a coin that only took a clear lead after the trade check, you can buy it from the scanner.
- [new] With live on, each card in the scanner shows its leader's price now, your live size and what it pays if it wins, with a Buy button. Nothing shows in a market's last 20 seconds.
- [new] Buy opens a check first: how many contracts, the best ask and the average across all of them, the cost, what it pays if it wins and loses if not, when it settles, and which of your live rules the buy would not have passed (the timing, price band, coins, window cap or profit target). Hold the button to buy.
- [improved] The order never pays more than the best ask plus your price room, shown in the check. Anything not offered at that price is not bought and nothing is spent. Your daily loss cap, daily order limit, cash floor, the $50 size cap and an unlocked device still apply, and a market live already holds cannot be bought twice.
- [improved] Once bought, the scanner card shows the position with its Sell row, and the trade's story in Trades says it was bought by hand. A hand buy settles and counts toward live's numbers like any other live trade. It covers the main account; subaccount books do not copy it.
- [fixed] Gains and losses in the sell row now show in green and red.

## 1.2.6 (Nov 14, 2026): Sell a live position by hand
If a coin you hold live looks like it will not win, you can sell it from the dashboard before it settles.
- [new] Each open live position on the live board shows what it would sell for right now (the best price buyers are paying), the money that would come back, and what that means for the trade, with a Sell button next to it.
- [new] Sell opens a check first: how many contracts, the best price and the average across all of them, the money back, the result on the trade, and what holding would pay if it wins or lose if it does not. Hold the button to sell.
- [improved] The sale never goes below 3¢ under the best price shown. Anything that does not sell at that price stays open and settles as usual, and a part-sold position shows "Sell the rest" and how many were sold.
- [improved] The live trade's story in Trades has the same Sell button while the market is open. Selling needs an unlocked device, and it covers the main account (subaccount books still sell only through cash out).

## 1.2.5 (Nov 14, 2026): Smaller pinned header on phones
- [improved] On phones the pinned tiles at the top are down from four to two, so more of the page shows while scrolling. With live on: Mode and Live today, with your Kalshi cash in the corner of Live today. With live off: Mode and Paper today, with the paper bank in the corner. Paper's numbers are still on Home and Analytics, and the desktop bar keeps all four tiles.

## 1.2.4 (Nov 14, 2026): Your call on spilling past the playbook's limit
- [new] "Room past the playbook's limit" in Live settings, under Money. Hold under it (the default) keeps a live order under the playbook's own price limit, 94.9¢ for the under-95¢ playbooks. Let the room spill past it lets a coin picked under the limit fill up to your price room above it, as before 1.2.3. Your Maximum price always holds either way.

## 1.2.3 (Nov 14, 2026): Live orders never pay past your limits
Steven asked how much slippage a live order allows. It was 1¢ over the price read at the trade check, with no ceiling, so a coin picked at 94.8¢ under an under-95¢ playbook filled at 95.6¢.
- [fixed] A live order's top price now stops at your Maximum price and at the playbook's own price limit (94.9¢ for the under-95¢ playbooks, 95.9¢ for under 96¢, your mix's price cap). It can mean a few more no-fills, never a fill in the range the rule skips.
- [new] Price room in Live settings, under Money: how much over the price read a live order may pay, 0 to 3¢. It starts at 1¢, the same as before. Subaccount books use it too.
- [improved] Opening a live trade says what set its top price (the room, or a limit that held it lower), and the "What live takes" summary names the room.

## 1.2.2 (Nov 14, 2026): Your trades first on the live board
- [improved] The live board on Home now lists the trades you are in first: live buys, then paper's own trades, then a "Passed on" divider with the ones skipped, so there is no scrolling past skips to find your trades. A card moves up as soon as a live order fills.
- [fixed] The part of each price chart that has not happened yet was shaded dark navy in every theme, which looked heavy in the light themes. It follows the theme now.

## 1.2.1 (Nov 14, 2026): Board cards say which account they mean
- [fixed] With live on, a card on the live board could read "Skipped · daily profit target hit" while live was still short of its own target. That tag was paper's. It now reads "Paper skipped" or "Paper took it".
- [new] A second tag on each card says what the live account did with the same market: bought (how many and at what price), skipped and why, no fill (with the ask it missed), or not taken because it was outside live's price band or coins. Cards live bought are no longer dimmed when paper skipped them.

## 1.2.0 (Nov 14, 2026): Themes
Pick how the dashboard looks. The half-circle button at the top (or "Theme" in search) opens the theme picker.
- [new] Nine themes, each previewed in its own colors: Midnight (the original), Graphite, Ember, Ocean, Terminal, Amethyst, High contrast, Daylight and Sand.
- [new] Auto follows your phone or computer: Daylight in light mode, Midnight in dark mode, switching when the device does.
- [improved] Charts, tables, the live view, the logo and the settings pages all follow the theme. The Cockpit stays a dark instrument panel in every theme, and live trading stays red so it is never missed.
- [improved] Every theme was checked for readable text: body text, labels, gains and losses all meet standard contrast levels on their backgrounds.
- [improved] Your choice is saved on each device. A light or dark choice made with the old button carries over.

## 1.1.8 (Nov 14, 2026): Paper and live trades easier to tell apart
- [improved] The paper table in Trades is now "Paper trades" and says they are simulated fills, with the real fills under Live.
- [improved] Paper rows the live account also bought are tagged "also live" instead of "live".
- [new] "Hide trades live also took" on the paper table shows only what paper did on its own. Your choice is remembered on this device.

## 1.1.7 (Nov 14, 2026): Today's run in the Mode tile
- [new] The Mode tile at the top now shows today's running profit for the account you are in (live when live trading is on, paper otherwise): a line that steps with each settled trade, the zero line dotted, a pulsing dot for now, and under it the day's wins, losses, open trades and the next trade check. It refreshes with the header, on the web and on phones.

## 1.1.6 (Nov 14, 2026): Price charts stay straight after coming back to the app
- [fixed] After the phone had been away from the app, an open trade's price chart could double back on itself and draw a flat line across minutes it had no prices for. The line now always runs forward in time, and minutes missing from before the phone slept are fetched again.

## 1.1.5 (Nov 14, 2026): What each account takes, in plain words
- [new] The top of Paper settings and Live settings now says in one paragraph what that account takes right now: which trades the playbook buys, the price band (with the playbook's own price limit folded in, so "under 95¢" shows as 90¢ to 94.9¢), coins, trades a window, off hours, size, the daily stops, protect profit and cash out. It is built from the saved settings, so it changes when you save.

## 1.1.4 (Nov 14, 2026): Live numbers follow live settings only
Steven: changing paper's daily profit target made the live account look active again.
- [fixed] The profit target bar on the live numbers (header, Home Live view, Live account) read paper's target. It reads live's now. Live trading itself already stopped on live's own target, so no live trades were placed because of it.
- [fixed] The target line on the live Daily P&L chart and the sizing note when picking a live playbook also read paper's settings.
- [fixed] When live's minimum price is lower than paper's, live trades below paper's price now settle within seconds of the close, like the rest.
- [improved] Checked every live rule with paper set the opposite way: price band, coins, off hours, most trades a window, profit target, give-back stop, protect profit and cash out all follow Live settings only.

## 1.1.3 (Nov 14, 2026): Shared live accounts show up right away
- [fixed] On a friend's dashboard, the banner kept saying "live account private" from the moment you opened it, even after they shared it. It now follows what their dashboard sends on every refresh.
- [improved] When a friend keeps their live account private, the Live view on Home says so and how they can share it, instead of showing an empty account.

## 1.1.2 (Nov 14, 2026): Cash out on live
- [new] "Cash out when the trend turns" and "Share of the lead kept" are now in Live settings too, separate from paper. When on, a live position whose trend runs against it at the 10-minute mark, with less of its lead left than your setting, is sold at the price buyers are paying then. It gives up to 3¢ below that price if the book moves, never more, and anything that does not sell is held to the close. Subaccount books do the same.
- [improved] It starts off on live, whatever paper uses. Opening a cashed-out live trade in Trades says it was cashed out and at what price.

## 1.1.1 (Nov 14, 2026): Header shows live right away
- [fixed] After turning live on or off, the header kept the old mode (Paper only) for up to two minutes. It changes at once now.

## 1.1.0 (Nov 14, 2026): Paper and live get their own settings
Paper and live no longer share rules. Each has its own settings tab, so you can practice one way on paper and trade another way live.
- [new] Live settings tab: live's size, daily loss cap and cash floor, plus its own coins, price band, most trades a window, off hours, bench, profit target, protect profit, give-back and bank drawdown stops, and Your mix. Saving needs a hold, like turning live on.
- [new] Live settings shows which settings differ from paper, and "Copy paper's rules" sets live to match paper in one step. Live size, loss cap and floor are kept.
- [improved] Settings is now Paper settings, and nothing on it changes what live trades. Live starts with the rules paper had, so nothing changes until you change it.
- [improved] The Live account tab shows live's limits and a Live rules card marking each one that differs from paper. The subaccount books follow the live rules.
- [improved] Live can trade a coin that paper has switched off. Paper leaves those trades out of its book and labs.

## 1.0.99 (Nov 14, 2026): Two safer versions of Margin vs volatility
- [new] Margin vs volatility + Learned: Margin vs volatility under 95¢, and only when the self-learning model agrees too. In the Aug 7 to Nov 9 history it kept about 80% of the profit on about 60% of the trades, made $1.20 a trade instead of $0.93, and its worst day was smaller.
- [new] Margin vs volatility, 1.5 moves: the same, but the coin must be 1.5 normal moves past its target instead of 1. About half the profit, with the worst day and the worst drop each about half as deep and the win rate up from 94.2% to 95.2%.
- [improved] Both are in Labs and the Backtest tab, and either can be picked for paper or live. Five other ideas were tested and left out because they did not hold up on both halves of the history.

## 1.0.98 (Nov 14, 2026): Cash out works on every coin again
- [fixed] Since the price path capture started (1.0.95), it was using up Coinbase's allowance just as the minute-10 trend check needed it, so on most coins the check got no answer and "Cash out when the trend turns" did nothing for them. The capture and the volatility repair now pause from 7 to 3 minutes before each close, and the check waits and tries again if Coinbase is busy.
- [improved] When there is still no trend reading, the minute-10 sale price is kept anyway, so the Min 10 column is filled in.

## 1.0.97 (Nov 14, 2026): Live gets its own dashboard, faster orders
Steven's first live test: real fills are easier to tell apart, every live order can be opened, and orders go out faster.
- [new] Home has a Paper | Live switch. Live shows the Kalshi cash, today and all-time live results, win rate, average trade, how many contracts filled, the price paid against paper, and the last live trades, from real fills only.
- [new] Live orders in Trades open like paper trades: the price the order was based on, its limit, how fast it went out, what it filled at, fees, the result and the replay.
- [new] When an order does not fill, the tracker reads the market again right after and keeps the ask it missed. Trades shows "no fill, ask was 96.0¢" and the limit it tried.
- [new] Every trade keeps what its contracts would have sold for at the 10-minute mark, 5 minutes before the close. It is a Min 10 column in Trades, and each trade says what cashing out then would have booked against how it ended.
- [improved] Live orders in one window go out together instead of one after another, the subaccount books trade at the same time as the main account, and balances are read while the coins are scanned. Each account still checks its own limits (window cap, daily stop, cash floor) one trade at a time, clearest first.
- [improved] Paper trades the live account also bought carry a "live" tag.
- [fixed] Live trades listed the time the order was placed and paper the close time. Both show the close time now.
- [fixed] Long dates no longer push the trade tables off the side of a phone.

## 1.0.96 (Nov 13, 2026): Steadier price path capture
- [fixed] Coinbase sometimes turns away requests when it is busy, and the price path capture gave up on a window after a few of those. It now waits a minute and carries on, and spaces its requests out.

## 1.0.95 (Nov 13, 2026): Replay any trade, second by second
- [fixed] Older trades in Trades could not be opened, so they had no replay. Only the last 60 came with full details. Tapping any older row now loads that trade in full, with its replay.
- [new] The tracker now stores each window's exact price path, one price a second, for every coin it records, a few minutes after the window closes. It comes from Coinbase's trade history and is kept for 30 days. Replays read it first, so a trade from this morning or last week replays at full detail instead of one price a minute. The first run also fills in the last two days, which takes several hours in the background.

## 1.0.94 (Nov 13, 2026): No more straight line after coming back to the app
- [fixed] Coming back to the app after it was in the background left a straight line across the live trade chart for the minutes the phone had paused the price feed. The chart now rebuilds those minutes from Coinbase's trade history when you return, then carries on live. The 60-second average fills back in within a minute.

## 1.0.93 (Nov 13, 2026): Charts that draw right on arrival
- [fixed] Charts were sometimes squashed or stretched when opening the dashboard or coming back to it, because they were drawn while the page was still settling (the scrollbar appearing, the phone restoring the page from the background) and never redrawn. They now redraw whenever the page width changes and when you come back to the tab.
- [fixed] The live trade chart drew a stray tail to the left of the chart, from the minute before the window opened. That minute now starts the line at the open.
- [fixed] The small "Kalshi now" price line next to an open trade showed a lone straight stroke when it had only two or three prices. It now appears once there are enough to show a trend.

## 1.0.92 (Nov 13, 2026): Price boxes take dollars or cents
- [fixed] Minimum price, Maximum price and the Your mix price cap now take a price either way: .945 (dollars, the way Kalshi shows it) or 94.5 (cents) both save as 94.5¢. Typing .945 used to be refused. Tenths of a cent have been kept since 1.0.88; a copy that had not updated yet still rounded to the nearest cent.

## 1.0.91 (Nov 13, 2026): Would each day have hit a profit take or stop loss
- [new] The Daily P&L chart (Analytics and Rule analytics) now shows each day's intraday high and low as a thin range on its bar, draws your profit take and stop loss across the chart, and marks under each date whether the day reached the profit take (green) or fell to the stop loss (red), even when it finished somewhere else. A line above the chart counts them, for example "11 of 21 days reached +$150 · 6 fell to -$120". The levels start from your settings (the live loss cap on Live), and you can type other amounts to see how they would have played out; that only changes the chart, on your device.

## 1.0.90 (Nov 13, 2026): Rule analytics
- [new] Rule analytics, a new tab beside Analytics. Pick any playbook and see every Analytics chart for it, as if it had traded each day the tracker watched: the totals, equity with drawdown, daily P&L with what the losses cost, the calendar, and the breakdowns by hour, coin, side, price and day of week. It uses the same replay as Labs, at the paper size with your stops and window cap, and the 7D, 30D and All ranges. The playbook you picked is remembered on the device.

## 1.0.89 (Nov 13, 2026): Daily P&L, stops and losses in one chart
- [improved] The Daily P&L chart on Analytics now shows three things per day in one place: the day's result (solid bar), where it would have ended with no stops (amber marker, for the daily loss stop, profit target, give-back, bank drawdown and protect profit), and what its wins made on their own (hatched column). Three totals sit above it for the days shown: the result, with no stops and the difference, and wins alone with what the losses cost. Tap a total to hide or show that layer on the chart; it is remembered on the device. On a phone the totals stack as compact rows.

## 1.0.88 (Nov 13, 2026): Minimum and maximum price to a tenth of a cent
Request 10.
- [improved] Minimum price and Maximum price in Paper settings now take a tenth of a cent, so 94.5 means 94.5¢ and up where before it was rounded to 95. Kalshi quotes these markets to a tenth of a cent and about half the leaders in the four-month history sat between two whole cents. On that history the plain rule at a 94.5¢ minimum took 2,698 trades for +$347, between 94¢ (3,410 trades, +$703) and 95¢ (2,346 trades, +$15). Everywhere the dashboard shows the price band it now shows the tenth too, and the Save confirmation names the maximum price in cents instead of dollars.

## 1.0.88 (Nov 13, 2026): What each day made before its losses
- [new] The Daily P&L chart on Analytics draws a hatched bar on each day with a losing trade: where the day would have ended from its winning trades alone. The gap down to the solid bar is what the losses cost. Hover or tap a bar for both figures. A small legend above the chart explains the solid, hatched and dashed (no stops) marks. Works for paper and live.

## 1.0.87 (Nov 13, 2026): Easier to read profit target
- [improved] The profit target under today's profit now sits on its own panel, clear of the bank chart behind it: the target, the % reached, and how much is left to go, or "Reached. No new trades until tomorrow." once it is hit. It runs the full width on a phone.

## 1.0.86 (Nov 13, 2026): Profit target progress bar
- [new] With a daily profit target set, a progress bar sits under today's profit on the paper bank, the live card and the Paper today and Live today tiles: how far today is toward the target, and a clear "Profit target hit, stopped for today" once it gets there. With no target but Protect profit on, it tracks Protect profit's starting point instead.

## 1.0.85 (Nov 13, 2026): Profit vault, and a clear line between paper and live settings
- [new] Profit vault, on the Live account tab. A Kalshi subaccount the tracker never trades from. Profits from the main live account move into it on a schedule you pick (nightly, weekly on a day you choose, or monthly) by a rule you pick: a share of the period's profit, or everything over an amount. A losing period moves nothing, and with "make up losses first" on, its loss comes out of the next profit before anything is swept. A sweep never takes the main account under the amount you say to keep. "If it ran now" shows what the next sweep would move and why, and History lists every sweep, including the ones that moved nothing.
- [new] Send to bank. Kalshi does not let apps withdraw to a bank, so this moves the amount from the vault to your main account, holds it there for 3 days so live trading leaves it alone, and opens Kalshi to finish the withdrawal. Move money moves cash between the vault and trading by hand. The automatic switch and every move are hold-to-confirm. Needs the Advanced API level, the same as live books.
- [improved] Every setting on the Settings tab is tagged Paper and live, Paper only, or Live only, with a short guide at the top. The Live account tab has a new "What live follows" card: what is set there for real money next to the shared rules it takes from Settings, with their current values.

## 1.0.84 (Nov 13, 2026): Faster trade check and lighter page loads
- [improved] The trade check at each mark reads all nine coins at once instead of one after another, so the rule's orders go out sooner after the mark, at prices closer to the ones the rule saw. In a test with a tenth of a second per request it went from 2.6 seconds to 0.4.
- [improved] The page and the 10-second data refresh are only sent again when they have changed. Opening the dashboard again after the first time, and most refreshes in between the tracker's once-a-minute updates, now come back as a short "no change" instead of the whole thing.

## 1.0.83 (Nov 13, 2026): Maximum price, and Kalshi's API level from the Live account tab
Two of Steven's requests.
- [new] Maximum price, in Paper settings beside the minimum. Leaders above it are not taken, so a price band like 90 to 95¢ can be tried on every playbook without changing any of them. It applies wherever the minimum does: the paper book, the labs and the live account. 99 is no maximum, which is where it starts.
- [new] Kalshi API level, on the Live account tab. It shows your account's API level, its request limits and your 30-day volume, with an Upgrade to Advanced button. Advanced is free and permanent, allows more requests a second, and is what Kalshi needs before subaccount books can be made. Kalshi only grants it once at least one of your last 100 orders came through the API, so the live account has to place one trade first; the button says so if Kalshi turns it down.

## 1.0.82 (Nov 12, 2026): What a day would have come to with no stops
- [new] When a stop pauses the paper book (daily loss, daily profit target, give-back, bank drawdown or protect profit), the dashboard now shows where the day would have ended if trading had gone on. Home shows it under Paper today, the Daily P&L chart on Analytics draws it as a dashed outline on each day a stop fired, and each skipped trade in Trades says whether it would have won or lost and by how much. A skipped trade only counts if your playbook, schedule and per-window cap would have taken it, so the figure matches turning the stop off. Paper only; the bank itself still stops where the stop stopped it.

## 1.0.81 (Nov 12, 2026): Smoothed trend in the trade replay
- [new] The trade replay now draws a second, dotted trend over minute 5 to 10 using double exponential smoothing, and the trend card labels it up, down or neutral. The straight line weighs the whole five minutes the same; the smoothed one leans on the latest prices, so it shows a turn late in the stretch. The card says when the two disagree. Cash out still goes by the straight line and the share of the lead kept.

## 1.0.80 (Nov 12, 2026): Fix for filling in missed trade checks
- [fixed] The fill-in added in 1.0.79 asked Kalshi for the missed markets the wrong way and got nothing back, so it passed over windows without adding anything. It now gets them, runs its two-day look-back again, and does the longest outage first.

## 1.0.79 (Nov 12, 2026): Missed trade checks are filled back in
If the tracker is ever off for a while, the trade checks it missed are rebuilt afterwards.
- [new] When the tracker has been off for more than 20 minutes, it rebuilds the trade checks it missed from Kalshi's minute-by-minute price history, one window a minute, then settles them like any other. Each one uses the quoted price at the 10-minutes-left mark. The first run also looks back two days, so the hours lost to the outage on Nov 12 are filled in on their own. Rebuilt checks have no order-book depth, so they are left out of Room in the book.

## 1.0.78 (Nov 12, 2026): Fix for the dashboard going down after a few days
The dashboard stopped loading once its trade log was about five days long. This is the fix.
- [fixed] The dashboard went down with nothing loading and no new trades tracked. Cloudflare's free plan allows a set amount of database reading a day, and the tracker was re-reading its whole trade log every minute, so the allowance ran out once the log grew. It now packs older records together and reads a small fraction of what it did. Nothing was lost: the log is intact and tracking picks up on its own. The allowance resets at 7 PM Eastern each day, so a dashboard that is down now comes back by itself then.

## 1.0.77 (Nov 12, 2026): Share of the lead kept read off the right minute
The share of the lead kept was taken from the minute 5 price instead of minute 10, so cash out never sold.
- [fixed] Share of the lead kept. Coinbase sends the minute prices newest first and the tracker read the last one as the minute 10 price when it was really minute 5. When the trend ran against the bet, minute 5 was the best price of the stretch, so every such trade showed 100% kept, in a trade's How it played out and in Labs, and cash out held everything. Reported on NO bets; YES bets had it too. Now the prices are put in order first.
- [fixed] Shares saved before this are worked out again from the minute prices, a few trades a minute, newest first. Trades that were trending against their bet with less of the lead left than your setting are cashed out again, so the paper bank, Labs and the cash out panel will move for a while after updating.

## 1.0.76 (Nov 12, 2026): A cap on trades per window, a 96¢ playbook, and room in the book
Three things from four months of research into what the rule earns and where it loses.
- [new] Most trades a window, in Paper settings. Caps how many coins one 15-minute window may buy, clearest first, on the paper book, the labs, the live account and the live books. Coins that line up on one side lose together; in the four-month history three a window made the worst day about a third smaller on Margin vs volatility under 96¢, for about 12% less profit. It starts at 9, which is no cap, so nothing changes until you set it.
- [new] Playbook: Margin vs volatility, under 96¢. The same check as the under 95¢ playbook with the price cap one cent higher. In the history the 95¢ trades still paid after fees once the coin was clear of its target, and only 96¢ and up lost. It is in Labs and Backtest, and can be made the active playbook like any other.
- [new] Room in the book, on Analytics. For each coin: how many contracts usually rest at the quoted price when the rule looks, and how many cents more an order of 100, 250 or 500 contracts would have paid. Use it before raising a live size. The 250 and 500 columns fill in from today.
- [improved] Backtest has a Most trades a window box, so the cap can be tried on every playbook before it is set.

## 1.0.75 (Nov 11, 2026): Photos in chat, and the lead kept on every trade
Send photos to friends, land on the newest message, and see the share of the lead kept in a trade's replay.
- [new] Photos in chat. Tap the picture button next to the message box, pick a photo, add a caption if you like and send. Tap a photo to see it full screen. Photos are shrunk before sending, which also removes the camera's location details, and are kept only on your two dashboards. Both sides need this version.
- [new] A trade's How it played out now shows the share of the lead kept at minute 10, with the three prices behind it (the high or low from minute 5 to 10, the minute 10 price and the target), and says whether your cash out setting would sell or hold it. Requested by a user.
- [fixed] Opening a conversation always lands on the newest message. Coming back to one you had scrolled up in used to reopen at the top.

## 1.0.74 (Nov 11, 2026): Earlier trades re-scored under the new cash out rule
Trades from before 1.0.73 now get their share of the lead kept worked out too.
- [fixed] After 1.0.73, cash outs from earlier trend checks disappeared and those trades showed as held, because the older checks had no share of the lead saved. The dashboard now works that share out from the minute prices for those windows, a few trades a minute, and re-scores them: a trade that was trending against its bet with less of its lead left than your setting is cashed out again, the rest stay held. Expect the paper bank to move for a few minutes after updating while it catches up.

## 1.0.73 (Nov 11, 2026): Cash out by share of the lead kept
Cash out now asks how much of the lead is left, and the backtest numbers for it are corrected.
- [improved] Cash out when the trend turns uses a new test, at Steven's request: when the trend runs against the bet, sell only if less than a set share of the lead is left at minute 10. The share is (price at minute 10 minus target) divided by (high from minute 5 to 10 minus target), mirrored for a NO. The setting is Share of the lead kept (%) under Stops, default 50. It replaces Cash out only past (%).
- [improved] Labs and Backtest use the same test. The Labs panel splits trades trending against the bet into those that kept their lead (held) and those that didn't (sold).
- [fixed] The backtest's minute-10 prices were misread for older months (Kalshi's older history uses a different price scale), so the cash out and Wait for the trend results in 1.0.68 were wrong. Corrected, over four months at $50 a trade: the plain rule held makes +$4,092; cashing out under 50% of the lead kept makes +$310; under 5% kept, +$3,201; Wait for the trend loses about $6,200. Holding to the close still wins.

## 1.0.72 (Nov 11, 2026): Home tiles fixed on the web
Text that was cut off now shows in full, and a dead link works.
- [fixed] The notes under the Home figures (Drawdown and the rest) wrap onto a second line instead of being cut off with "…".
- [fixed] "See Live account" under Ready for live now opens the Live account page. It was plain text before.
- [fixed] On Analytics, larger dollar amounts no longer get clipped in narrower browser windows; the figure shrinks to fit its box.

## 1.0.71 (Nov 11, 2026): Motion, glow and a floating dock
A visual upgrade across the dashboard. Nothing about trading changes.
- [new] Numbers roll to their new value when they change: the bank, today's result, cash and book totals.
- [new] Pages rise into place when you change tabs and charts wipe in from the left. A shimmer shows while the first data loads.
- [new] On a phone the bottom bar is a floating glass dock, with a pill that slides to the tab you are on.
- [new] When a trade you took settles, a chip drops in with the coin, the result and the amount, and today's figure pulses green or red. Works for paper, live and subaccount books.
- [new] A soft light follows your cursor or finger across cards, the Home hero has a slow moving glow, and the countdown ring has a halo that speeds up near the trade check.
- [improved] All of it turns off automatically if your device is set to reduce motion.

## 1.0.70 (Nov 11, 2026): Clearer skip reasons
Trade cards say plainly why a playbook skipped a coin.
- [fixed] A coin skipped for its price under an under-95¢ playbook now says so ("paid 95.1¢, needs under 95¢"). It used to show its moves-clear reading, which had passed, so the skip looked like a volatility call.
- [improved] "Passed by" now reads "Skipped by", since "passed" could mean either.

## 1.0.69 (Nov 11, 2026): Live books on Kalshi subaccounts
Run as many separate live bankrolls as you like, each on its own Kalshi subaccount.
- [new] Subaccount books, on the Live account page. Add a book and the dashboard uses your main Kalshi key to create a subaccount and a key locked to it. The locked key can only trade that subaccount and can't move money; it is stored encrypted in your dashboard and never shown. Already have a subaccount? Link it with a locked key instead.
- [new] Each book has its own playbook, $ per trade, daily loss cap, cash floor and live switch, and its own trades, today and all-time totals. Turning a book on, selling its positions and moving money are all hold-to-confirm.
- [new] Move money between the main account and any book. Transfers stay inside your Kalshi account. Moving a book's money out brings back what sits on the crypto side too, once nothing is open.
- [improved] The live size limit is now $50 a trade (was $25), for the main live book and every subaccount book.
- [improved] Paper stops that already govern live trading (profit target, give-back, protect profit, benched coins, off hours) apply to every book too.
- Subaccounts are a Kalshi API feature for Direct accounts on the Advanced API tier or above.

## 1.0.68 (Nov 11, 2026): Cash out and Wait for the trend in Backtest
Both trend ideas can now be tested on four months of history.
- [new] Backtest has a Trend turns against the bet choice: Hold to the close, or Cash out at minute 10, with the Cash out only past (%) line next to it. With cash out on, every playbook sells the trades whose trend ran against them past that line, at what they would have sold for at minute 10, fee included.
- [new] Wait for the trend is a row in Backtest, run on every coin's price at 5 minutes left over the same four months.
- [improved] What the history shows (figures corrected in 1.0.73): over four months, cashing out past 0.15% turns the plain rule's +$4,092 into a small loss, and Wait for the trend loses about $6,200. The trend line does pick out the risky trades, but Kalshi's price at minute 10 already reflects it, so selling or waiting costs more than it saves. Labs keeps tracking both live.

## 1.0.67 (Nov 11, 2026): Bottom bar stays at the bottom
A fix for the iPhone home-screen app.
- [fixed] The bottom bar could be left floating in the middle of the screen after typing, or get dragged up by scrolling past the end of a page. It now goes back into place when the keyboard closes and hides while the keyboard is up, and the page no longer bounces past its ends.

## 1.0.66 (Nov 11, 2026): Chat as a full conversation window
The chat looks and works like a phone's messages app, and tapping a message notification opens it.
- [new] On a phone, opening a friend takes the whole screen: their name at the top, the conversation in the middle, the message box at the bottom, following the keyboard. Back returns to your friends list.
- [improved] Messages group by sender, with a time shown only when minutes have passed. Delivered or Read sits under your last message. Links are tappable. A message that didn't go through is marked with Try again.
- [fixed] Tapping a message notification now opens that conversation. It used to open whatever page was showing.
- [fixed] A new message arriving no longer closes the keyboard or clears what you were typing, and long messages no longer overlap the next one.

## 1.0.65 (Nov 11, 2026): Friends and chat fixes for phones
Friends and chat fits a phone screen, and a refresh keeps you on it.
- [fixed] If the friends list fails to load, Friends and chat now says why and offers Try again. It used to sit on Loading.
- [fixed] Pulling down to refresh on Friends and chat stays on Friends and chat. It used to jump to Home.
- [fixed] Scrolling up through older messages no longer sets off pull to refresh.
- [improved] On a phone the conversation fills the screen down to the bottom bar, so the message box is always visible. Sharing switches fold into one line above the messages (tap it to change them), and long names shorten instead of running into the buttons.

## 1.0.64 (Nov 11, 2026): Test buying on the trend line
A new Labs playbook waits for the trend before buying.
- [new] Wait for the trend, in Labs. The trend line runs from minute 5 to minute 10, after the usual buy, so it can't decide that buy. This tests buying later instead: at 5 minutes left, every coin's price is read from Kalshi's order book next to its trend line, and the playbook buys the leader when it costs from your minimum price up to 98¢ and the trend runs with the bet or is flat. It shows how that compares with the rule over the same windows.
- [new] Every coin is priced at minute 10 whether or not anything was bought at the mark, so the test covers coins the rule passed on too. Labs only for now: it can't be picked for paper or live until it has a record.

## 1.0.63 (Nov 11, 2026): Friends, chat and shared dashboards
Connect with a friend who runs their own copy, chat on the dashboard and look at each other's dashboards.
- [new] Friends and chat, in a new Shared dashboards section of the menu. Make an invite code and send it to a friend, or paste theirs. Once connected you can message each other right on the dashboard, with push notifications for new messages on devices that have notifications on.
- [new] Shared dashboards. Each friend sharing with you gets their own row in the menu. Tap it to see their dashboard, read only: Home, Trades, Labs, Analytics and more, with a bar at the top saying whose it is and a button back to yours. Nothing can be changed from there.
- [new] You choose what each friend sees: your dashboard on or off, and separately whether your live account (Kalshi cash and the live switch) is included. It starts shared with the live account private. Kalshi keys and sign-in never leave your dashboard.
- [improved] Cash out when the trend turns now only sells when the trend runs against the bet by more than 0.15% (up 0.15% on a NO, down 0.15% on a YES), at Steven's request. A gentler slope against the bet is held. The number is a setting under Stops, and Labs replays every past trade at whatever it is set to.
- [improved] The Labs cash-out panel splits trades running against the bet into those under the line (held) and those past it (sold).

## 1.0.62 (Nov 11, 2026): See cash-out on every playbook before turning it on
A Hold or Cash out switch on Labs replays every playbook both ways.
- [new] Labs has a Hold / Cash out switch at the top. On Cash out, every playbook's line, net, win rate and drop are replayed as if each trade whose trend turned against it had been sold at the 10-minute mark. Compare the two before turning on the paper setting. Your paper book is never changed by the switch.

## 1.0.61 (Nov 11, 2026): Cash out when the trend turns
Test selling a trade at the 10-minute mark when the trend runs against it.
- [new] Setting under Stops: Cash out when the trend turns. At the 10-minute mark of every window, the tracker fits the trend line from minute 5 to minute 10. With the bet or flat, the trade is held. Against the bet, the position is sold right then at the price Kalshi's buyers are paying, fee included. It applies to every playbook. Paper only for now; live keeps holding.
- [new] A Cash out when the trend turns panel on Labs measures the idea on every rule trade, whether the setting is on or not: how often trades with the trend, flat and against it won, and what selling the against ones did compared with holding them.
- [improved] Trade details say which way the trend ran at minute 10 and whether the trade was held or cashed out. Cashed trades are marked in Trades.
- [improved] The trade replay keeps the 5-to-10 minute trend line and drops the dotted line to the close, at Steven's request.

## 1.0.60 (Nov 11, 2026): A paper run starts its first day at zero
Lowering the daily stop no longer wipes out the day a run began.
- [fixed] The daily stops counted the whole ET day, including trades from before a paper run started. A run begun in the afternoon after a losing morning could be stopped the moment it started, and because saving settings re-books the whole log, lowering the daily loss stop could empty that day after the fact. The run's first day now starts from zero.

## 1.0.59 (Nov 11, 2026): Trend in the trade replay
See which way the coin was heading between minute 5 and minute 10, and what came next.
- [new] Every trade replay shows the trend from minute 5 to minute 10: a shaded band, a line fitted to the coin's price in green when it ran with your bet, red when it ran against it, and a dotted line carrying that pace on to the close. The replay reveals it as it plays. (Request 3.)
- [new] A trend card under the replay: whether the move ran with or against the bet, its size, its pace per minute and how steady it was. Once the trade settles it says whether the last five minutes kept to the trend or turned, and how the bet ended.

## 1.0.58 (Nov 11, 2026): Paper runs you can see past and undo
Analytics follows your paper run, with the full history one tap away.
- [new] On Analytics, a This run / All trades switch for the paper account, shown while a run is going. This run is the default, so the daily P&L starts when you reset the paper bank; All trades shows the days before it too.
- [new] A new paper run can be undone: Settings, Paper run, Undo, puts the run back where it started before.
- [new] Start a new paper run from an earlier moment, not only from now: pick the date and time in the same dialog.

## 1.0.55 (Nov 11, 2026): Stops judged as the window opens
A backtest and paper-book fix that makes tight daily stops honest.
- [fixed] All of a window's coins are bought at the same moment, before any of them settles, but the paper book, Labs and the Backtest applied the day's result coin by coin. A daily stop could skip the third coin because the first two had already lost, which the real tracker can never know. Every stop (daily loss, profit target, give-back, bank drawdown, profit protection) now reads the day as it stood when the window opened. Tight stops look noticeably worse than before; the default $250 stop barely changes.

## 1.0.54 (Nov 10, 2026): Protect today's profit
One bad window can no longer take a good day back under the line you set.
- [new] Setting: Protect profit from ($) and Keep (% of the day's high), under Stops. Once the day's high reaches the amount, each window may only stake today's profit less the share of the high you keep. With 0% a window can take the day back to even, never below. The window's coins share that budget, clearest first; a coin that does not fit in full is bought smaller, and one that cannot fit a contract is skipped. Applies to the paper book, Labs and live. Off by default.
- [new] The same two boxes on the Backtest page. At $50 a trade with a $200 target and protection from $100, every playbook finished green on more days; Margin vs volatility and v2 also made more, the plain rule made much less. Try your numbers there before turning it on.
- [improved] Within a window, the clearest coins (furthest past their targets) are now considered first, in paper and live.
- [improved] Trade details say when a trade was skipped or bought smaller to protect the day's profit.

## 1.0.53 (Nov 10, 2026): Push notifications
Your phone is told when positions open and when they settle.
- [new] Push notifications from the home-screen app, set up under Settings, Notifications. One message when a window's positions open (coins, prices, amount committed, when it settles, the playbook) and one when the window settles (how many won and lost, the net, each coin's result, today's total and the bank). One message per 15-minute window, never one per coin.
- [new] Six switches per device: paper and live, each for positions opened, wins and losses. They save as you tap them, and each device keeps its own, so a phone and a laptop can listen for different things. Send a test from the same card.
- [improved] Messages are encrypted end to end between your dashboard and your device, sent straight to Apple's, Google's or Mozilla's push service with no third party in between. On iPhone and iPad, add the dashboard to your Home Screen first; notifications only work from there.

## 1.0.52 (Nov 10, 2026): Playbook colors you can tell apart
Every playbook has its own clearly different color.
- [improved] With fifteen playbooks, several shared near-identical pinks and greens on the Labs chart. Each now has its own hue, the same one on Labs and on the Backtest page, and the set is darkened in the light theme so the yellow and the pale colors stay visible.
- [improved] The Labs chart has room for the longer playbook names at the line ends.

## 1.0.51 (Nov 10, 2026): Exact fill prices
Fill prices show one decimal everywhere.
- [improved] Fill prices were rounded to whole cents, so a 94.6¢ fill and a 95.2¢ one both read 95¢. They now show one decimal on Trades, Home, the live board, the scanner, trade details and the Learning page, so you can tell which side of a 95¢ cap a trade fell on. Kalshi's own quotes stay in whole cents.

## 1.0.50 (Nov 10, 2026): Margin vs volatility, under 95¢
The backtest's best blend of profit and steadiness, as one playbook.
- [new] Playbook: Margin vs volatility, under 95¢. Margin vs volatility plus a 95¢ price cap, selectable in Labs with one tap. Before, you had to build it in Your mix. In the four-month backtest it kept nearly all of Margin vs volatility's profit with a smaller worst drop and no losing month.

## 1.0.49 (Nov 10, 2026): Two moves clear
The steadiest playbook the history supports.
- [new] Playbook: Two moves clear. It only buys when the coin is at least two normal 10-minute moves past its target on both volatility measures, twice the bar Margin vs volatility uses. In the four-month history that meant about 7 trades a day, a 98% win rate and about 9 days in 10 finishing green, for roughly a fifth of Margin vs volatility's profit. It was picked on the first two months and held up on the last two. It still has losing days; no rule in the history avoided them. It is in Labs and on the Backtest page.

## 1.0.48 (Nov 10, 2026): Backtest: did the day reach your target?
See which days got to a profit target, when, and what happened after.
- [new] A fourth view on the Backtest period table, Reached target. Set an amount (it starts at $200). By day it shows whether each playbook's running profit got there and at what time, or the day's high point if it did not. By week and month it counts the days that did. The foot shows how many days reached it, how many reached it and then finished under, and the best high point of any day. Set the daily profit target at the top to the same amount to see what stopping there would have done. The table export includes it.

## 1.0.47 (Nov 10, 2026): Backtest export, and it stops jumping
Save the backtest as a spreadsheet, and read the day table without it resetting.
- [fixed] The Backtest and Release notes pages redrew every few seconds with the live data, which threw the day table back to the top while you were reading it. They now stay put once loaded.
- [new] Two exports on the Backtest page. Export this table saves the month, week or day table for every playbook (net, worst drop, trades, won, days stopped). Export every trade saves each trade in the window with its readings and what each playbook made on it. Both open in Excel or Sheets and use the dollars per trade and stops you have set.

## 1.0.46 (Nov 10, 2026): Backtest drawdown by day, week and month
See how deep each playbook fell inside every period, and where the daily stop cut a day short.
- [new] The Backtest period table has three views: Net profit, Worst drop and Win rate. Worst drop is the deepest fall from a high point inside each day, week or month, per playbook, with the deepest and the typical one at the foot.
- [improved] A marker shows every day (or week, or month) where the daily loss stop ended trading early. The stop was always part of the backtest; now you can see where it bit. Hover a cell for trades, wins, net and worst drop together.

## 1.0.45 (Nov 10, 2026): Backtest by month, week and day
Break the backtest down by period and drill in, playbook by playbook.
- [new] The Backtest page has a period table: switch between Month, Week and Day, with every playbook side by side. Tap a month to open it by week, and a week to open it by day. Each row marks the best playbook, and the foot of the table shows the total, how many periods lost money and the worst one. Hover a cell for the trade count.

## 1.0.44 (Nov 10, 2026): Backtest page
Every playbook run over the full history, side by side.
- [new] Backtest page. Runs every playbook over the same history: each time the plain rule would have traded since these markets opened on Jul 9, 2026 (about 9,700 trades), with real order-book prices, real results, fees, and the Coinbase reading rebuilt for each trade check. Set the dollars per trade, the daily loss stop and the daily profit target and every playbook re-runs at once. Pick the whole history, the last 30, 60 or 90 days, or a single month. Shows profit over time, a results table (trades, win rate, net, per trade, worst drop, worst day, days stopped) and a month-by-month grid.
- [fixed] The second look was not running: it waited on a flag kept in memory that does not survive between minutes. It now goes by the clock, and the Labs page lists its verdict for each coin over the last few windows.

## 1.0.43 (Nov 10, 2026): Second look
A playbook that keeps watching after the 10-minute mark.
- [new] Playbook: Margin vs volatility + second look. Every coin used to get one look, at 10 minutes left, and one that qualified a minute or three later was never considered. This playbook is Margin vs volatility at the mark, plus a check every minute after it until 4 minutes are left: it buys a coin it does not already hold the first time the leader is priced 91¢ to 95¢ and is at least one normal 10-minute move past its target. One entry per market. It runs in Labs for everyone and in your paper book if you choose it. Live still trades at the mark only.
- [improved] Second-look trades are marked in Trades and on the live board, with how many minutes were left when they were bought.
- [fixed] In the home-screen app the header sits a little lower, clear of the clock, and the Settings save bar (with Unlock this device) is no longer half hidden behind the tab bar.

## 1.0.42 (Nov 10, 2026): Volatility readings from a source that answers
The "no volatility reading" and out-of-date readings are traced to Coinbase rate limits and fixed.
- [fixed] Coinbase's exchange service was refusing the tracker's requests (rate limit) or answering from a copy several minutes old. That is what caused "no volatility reading" and readings like 0.000% from the target. Readings now come from Coinbase's Advanced Trade service, which answers and is current. If it is busy, the price is taken from two other Coinbase services in turn, and a reading that still could not get a current price is marked and rebuilt afterwards.
- [improved] The recheck of past readings shares price history between neighboring trades, so it needs about one request per 19 readings and no longer trips the rate limit. It backs off when Coinbase asks it to.

## 1.0.41 (Nov 10, 2026): Pull to refresh
Reload the home-screen app without closing it.
- [new] Pull to refresh. In the app opened from your home screen, pull down from the top of any page and let go to reload it. Before, the only way to reload was to swipe the app away and open it again.

## 1.0.40 (Nov 10, 2026): Past volatility readings rechecked
Readings taken from an out-of-date Coinbase price are rebuilt from its history, and every playbook re-judges those trades.
- [fixed] Coinbase's price list was coming back about 3 minutes behind, so past volatility readings were measured from an old price. The tracker now rechecks every earlier reading against Coinbase's price history, a few each minute, newest and most suspicious first. A reading that was off is replaced, and the volatility playbooks, Beats the market and Learned re-judge that trade, in Labs and in your paper bank. Trades that had no reading at all get one.
- [improved] Older trades gain the 10-minute measure during the recheck, so Margin vs volatility v2 and Learned have a record going back as far as the readings do.
- [improved] The Labs chart caption shows how many readings were corrected and how many are left, and a corrected trade says so in its details.
- [fixed] Live readings stay fresh: the request that returns the current price is kept, and if Coinbase is behind anyway the reading is marked and rechecked instead of dropped.

## 1.0.39 (Nov 10, 2026): No more stale volatility readings
The volatility check now refuses a Coinbase price that is behind, and shows the price it used.
- [fixed] A trade could read exactly 0.000% from its target when Coinbase's candle list came back several minutes behind, so the volatility playbooks and Learned passed on a trade that was well clear. The check now asks for an uncached copy, uses the live ticker when the newest candle is over 2 minutes old, and takes no reading at all if both fail.
- [improved] Trade details show the Coinbase price the volatility check used and how old it was.

## 1.0.38 (Nov 10, 2026): New playbooks show on the Labs chart
A playbook that has judged trades but not taken one yet no longer goes missing.
- [fixed] The Labs chart left out any playbook with fewer than two taken trades, so a new one (Margin vs volatility v2, Beats the market v2, Learned) looked like it was not logging. It now draws from its first judged trade, flat at $0 until it takes one.

## 1.0.37 (Nov 10, 2026): A Labs chart you can read
Every line starts at $0 from the same moment, so the gap between two lines is the real difference.
- [improved] Labs chart redrawn. It now shows profit since one shared start instead of each line's own balance from its own start date, which had the rule sitting hundreds of dollars from playbooks that began later. Lines step at each settled trade, the grid uses round numbers, and each line ends in its name and total. The plain rule is dashed and your paper playbook is the heavy line.
- [new] Range buttons on the Labs chart: Same start, 24h, 7 days and All. Your choice is remembered on that device.

## 1.0.36 (Nov 10, 2026): Release notes page
Every update in one place, with search and filters.
- [new] Release notes page in the sidebar: every release with a title and what changed, tagged new, improved or fixed. Filter by tag, search the notes, jump by date, and see at a glance how much of the work was new features against fixes. Your installed version is marked, and What's new now opens this page instead of GitHub.

## 1.0.35 (Nov 10, 2026): One-tap updates
Update now starts the update itself from any device, and new versions can install on their own.
- [new] One-tap updates. On Connections, save a GitHub token limited to your copy of the repo (Actions: Read and write, nothing else; steps are on the page). After that Update now starts the update itself from any device, with no trip to GitHub, and new versions install on their own within about 30 minutes. The token is stored encrypted in your own Cloudflare account and is never shown again. Without a token, updates work as before.

## 1.0.34 (Nov 10, 2026): Self-learning
A model that refits every morning, a Learning page to watch it, and a Learned playbook in Labs.
- [new] Self-learning. A small model now refits every morning on every settled trade, starting from four months of history (about 7,900 trades with Coinbase readings). It begins from Kalshi's own price and learns only where that price has been wrong. Each trade's win chance is fixed at the trade check, before the result exists, so its record is only ever on trades it had not seen.
- [new] New Learning page: what the model has learned in plain words, whether its calls matched what happened, Learned against the plain rule month by month, and today's calls.
- [new] New playbook in Labs, Learned: buys only when the model's win chance beats the price plus the fee plus 1¢. It never switches itself on. Trade details show the model's reading.

## 1.0.33 (Nov 10, 2026): Margin vs volatility v2
The volatility check measures the 10-minute move directly, so it stops skipping trades that kept winning.
- [new] New playbook, Margin vs volatility v2: the same 1-move bar, but the typical 10-minute move is measured directly from the last 5 hours of 10-minute price changes on Coinbase instead of scaled up from 1-minute moves, which overstated it and skipped trades that kept winning. Trade details and live cards show the new reading.

## 1.0.32 (Nov 10, 2026): Daily profit target
Set an amount and trading stops for the day once you are up that much.
- [new] Daily profit target (request R-2): in Settings under Stops, set an amount and trading stops for the day once today is up that much. Off by default. Applies to paper, labs and live.

## 1.0.31 (Nov 10, 2026): Beats the market v2 and a Labs filter bar
A stricter win chance playbook, and the Labs chart legend now shows or hides each line.
- [new] New playbook, Beats the market v2: like Beats the market, but it uses the larger of the last hour's and the last 15 minutes' volatility, so a swing that just started counts, and it takes half of any slide back toward the target in the last 5 minutes off the margin. Trade details and live cards show its reading.
- [improved] Labs: the chart legend is now a filter bar. Tap to show or hide a line, double-click or press and hold to show only that one against the rule, and All or None. Your choice is remembered on that device.

## 1.0.30 (Nov 10, 2026): Live win chance lines up with the tracker
Live cards use the tracker's own volatility measure and show what the trade looked like at the trade check.
- [fixed] Live win chance now uses the same volatility measure the tracker decides on (an hour of 1-minute Coinbase prices), without the extra safety margin, so it no longer reads well under Kalshi on every card.
- [improved] Each live card shows what the trade looked like at the trade check: moves past the target and the win chance then, against the price paid.

## 1.0.29 (Nov 10, 2026): Beats the market
A playbook that only buys when our win chance beats Kalshi's price, plus a win chance fix.
- [new] New playbook, Beats the market: turns the volatility reading into a win chance and only buys when that beats Kalshi's price plus the fee and a cent. Trade details and live board badges show our win chance against what was needed.
- [fixed] Fix: the Win chance shown on open trades read about 3 points high in the middle of its range.

## 1.0.28 (Nov 10, 2026): Live board badges fit on phones
Badges wrap inside the card instead of running off the edge.
- [fixed] Live board badges wrap inside the card on phones instead of running off the edge.

## 1.0.27 (Nov 10, 2026): In your book or passed
Every open trade on the live board says whether your playbook took it, and why.
- [new] Live board: each open trade says whether it is in your book (green) or was passed by your playbook (amber, dashed card), and why, including the volatility check's numbers.

## 1.0.26 (Nov 10, 2026): Passed trades on Home
Today's line shows what your playbook passed on and how those went.
- [improved] Home's Today line shows what your playbook passed on and how those would have gone, like "2 trades, 2 won, 4 passed (3-1)".

## 1.0.25 (Nov 10, 2026): Volatility check in trade details
Each trade shows how far past the target it was and why a playbook took or skipped it.
- [improved] Each trade's detail now shows its volatility check: how far past the target the coin was, what a normal 10-minute move was at the time, and how many moves clear that is (the check needs 1). So a trade skipped by the volatility playbooks says why.

## 1.0.24 (Nov 10, 2026): Unlock button is back in Settings
A locked device shows Unlock this device again.
- [fixed] Settings on a locked device shows an Unlock this device button again (the redesign had hidden it), and says it is locked. Phones that open the dashboard from the home screen keep their own sign-in, separate from Safari, so they need unlocking once too.

## 1.0.23 (Nov 9, 2026): Header clears the phone's status bar
Opened from the home screen, the header no longer slides under the clock.
- [fixed] Opened from the home screen, the header no longer slides under the phone's clock and battery.

## 1.0.22 (Nov 9, 2026): A proper home-screen icon
Add the dashboard to your home screen and it opens full screen like an app.
- [new] A proper home-screen icon. Add the dashboard to your phone's home screen (Share, then Add to Home Screen on iPhone) and it gets the radar mark and opens full screen like an app, instead of a letter in a box.

## 1.0.21 (Nov 9, 2026): Light theme, every page
Text, charts and buttons all meet a 4.5:1 contrast in light mode.
- [improved] Light theme pass over every page: chart tooltips, secondary text, accent colours and primary buttons all meet a 4.5:1 contrast now. The sign-in and setup screens keep their dark look in both themes.

## 1.0.20 (Nov 9, 2026): Light theme fixes
Analytics tiles, the Cockpit and the Go live button are readable in light mode.
- [fixed] Light theme fixes: the Analytics stat tiles were unreadable, the Cockpit is now always its own dark instrument panel with light text, and the Go live button has proper contrast.

## 1.0.19 (Nov 9, 2026): Bank drawdown stop can recover
The stop's line resets the day after it trips, so the bank can trade its way back.
- [fixed] Bank drawdown stop fix: it measured against the all-time high, so a bank that fell under the line could never trade its way back. The day after it trips, the line now resets to the bank as it stands.

## 1.0.18 (Nov 9, 2026): Requests page
Ask for something the dashboard can't do yet, and track it.
- [new] Requests page. Ask for something the dashboard can't do yet. You get a number to track it, requests are read every day, and the ones that get built ship in the next release. The page also shows what others have asked for and where each one stands.

## 1.0.17 (Nov 9, 2026): Paper runs
Start a fresh paper bank without losing your history.
- [new] Paper runs. Settings has a Start a new paper run button: the bank goes back to the starting bank from that moment and only new trades count toward the bank, win rate, chart and today. Earlier trades stay in Trades and Analytics as the previous run. Count everything again undoes it.

## 1.0.16 (Nov 9, 2026): Settings redesigned
Section cards, a side navigation and a save bar that shows unsaved changes.
- [improved] Settings redesigned: section cards with a side navigation, each setting on one row with its control beside it, How it works panels that stay open, and a save bar that shows when you have unsaved changes with a Discard button. The page no longer refreshes under you while you are editing.

## 1.0.15 (Nov 9, 2026): Settings explained
Every setting has a How it works with a worked example.
- [improved] Settings are grouped (the basics, stops, Your mix, schedule) and every setting has a How it works you can open, with a worked example of what it does.

## 1.0.14 (Nov 9, 2026): Three ways to protect a good day
Give-back stop, bank drawdown stop and ratchet sizing.
- [new] Give-back stop, in Paper settings. Once the day is up by the amount you set (default $25), trading stops for the day if the profit falls to your chosen share of the day's peak. Protects profit already made. Off by default.
- [new] Bank drawdown stop. Stops for the day once the bank is a set % under its all-time high. Off by default.
- [new] Ratchet sizing, a new Your mix sizing choice. The stake steps up only on banked profit while the bank is at a new high, and drops back to base after any loss.
- [improved] All three apply to paper, labs and live. Skipped trades say which stop tripped.

## 1.0.13 (Nov 9, 2026): Settings says what is wrong
A bad value names its box instead of saving nothing.
- [fixed] Settings now says which box has a problem instead of saving nothing. Typing a range like 3-5 into a number box tells you to put the low end in "at least" and the high end in "at most".

## 1.0.12 (Nov 9, 2026): Your mix takes a range of coins
Coins on the same side has an upper limit as well as a lower one.
- [improved] Your mix: coins on the same side now has an upper limit as well as a lower one, so a range like 3 to 5 can be tested. 9 means no upper limit.

## 1.0.11 (Nov 9, 2026): Home page redesign
A status strip, a countdown ring, a scanner board and a live window timeline.
- [improved] Home page redesign. A status strip under the header (paper and live playbooks, daily stop, feed health). Bank and today as the two big numbers, with the other stats in a compact row. Glass cards, a faint grid, mono numerals.
- [new] The next trade check is a countdown ring that fills over the 15 minutes and pulses in the last 30 seconds. Scanner prices flash green or red as they tick.
- [improved] The scanner is now a board sorted by leader price, closest to qualifying first, with a gauge of each coin against its target.
- [new] When nothing is open, the live board shows the current window as a timeline: open, trade check, settle, with a moving cursor and who qualifies right now.
- [new] A ticker of the last settled trades runs under the page. On wide screens the hero and scanner sit side by side.

## 1.0.10 (Nov 9, 2026): Hourly updates
Updates arrive within the hour instead of once a day.
- [improved] Updates now arrive within the hour instead of once a day. New setups get this automatically. If you turned on automatic updates before today, go to Connections and press Make hourly (a one-line change in GitHub).

## 1.0.9 (Nov 9, 2026): Your mix is a builder
Combine any of the filters with any sizing.
- [improved] Your mix is now a builder: combine any of the filters (coins on the same side, price cap, volatility check) with any sizing (fixed, size follows the bank at a % you pick, or quarter Kelly). For example skip 95¢ and up plus size follows the bank: set coins to 1, cap to 95, sizing to % of the bank. All in Paper settings.

## 1.0.8 (Nov 9, 2026): Update from the dashboard
A bar on every page says when a new version is out.
- [new] Updates from the dashboard: when a new version is out, a bar shows on every page with Update now. It opens the updater in your GitHub (one Run workflow tap), then this page watches for the new version and offers a reload. Your GitHub repo name is remembered on that device.

## 1.0.7 (Nov 9, 2026): Your mix, a trading schedule and exact coin counts
Run two filters at once, switch off hours you don't want, and see every same-side count.
- [new] New playbook, Your mix: run two filters at once. Set how many coins must lead the same direction (1 to 9) and a price cap (95 skips 95¢ and up, 100 is no cap) in Paper settings, then pick Your mix as the paper or live playbook.
- [new] Trading schedule: in Paper settings, tap any ET hour to switch it off. Trades that would start in that hour are skipped, paper and live. Each hour shows what the plain rule made in it so far.
- [improved] Analytics, "When several coins line up": exact counts 1 through 9 instead of 4+, plus a table of win rate and net for N or more coins on the same side, with and without the 95¢ cap.

## 1.0.6 (Nov 9, 2026): Win chance shows on phones again
It no longer leaves a dash right after the phone wakes.
- [fixed] Win chance on open trades shows again on phones. Right after the phone wakes, the window only has minute-by-minute prices until the full history loads, and that used to leave a dash. It now works from whatever prices are there and sizes moves correctly for the gaps between them.

## 1.0.5 (Nov 9, 2026): Live charts no longer get stuck on phones
A Coinbase request that never answered can't block the price history any more.
- [fixed] Live board charts no longer get stuck showing only the last minute or two on phones. A Coinbase request that never answered (phone asleep or switching networks) used to block the price history for the rest of the window; now it gives up after 7 seconds, retries, and refreshes when you come back to the page.

## 1.0.4 (Nov 8, 2026): Kelly sizing and a better search
A new sizing lab, and search finds coins, pages and actions.
- [new] New lab, Kelly sizing: sizes each bet by the Kelly criterion from the win rate already seen at that price (a quarter of Kelly, split across the coins in the window, $5 to 5% of the bank) and skips prices with no proven edge. Usable as the paper or live playbook; live stays within $5 to $25.
- [improved] Search finds coins (opens them in the Cockpit), pages and actions like changing a playbook. No more wallet search.

## 1.0.3 (Nov 8, 2026): Phone and wide-screen layout
Text wraps on phones, Home reads better, and mid-size monitors fit without crowding.
- [fixed] Phones: text wraps instead of getting cut off, the top stats sit in a 2x2 grid, Labs stack instead of scrolling sideways, and the Cockpit coin picker wraps into rows.
- [improved] Home on phones: the bank chart sits further back so the balance and stats are easier to read.
- [improved] Wide monitors between laptop and ultrawide: Home stat tiles and scanner fit without crowding.

## 1.0.2 (Nov 8, 2026): One-click automatic updates
Connections has a Turn on button for the updater.
- [new] Connections has a one-click Turn on button for automatic updates (Cloudflare's deploy leaves the updater out).

## 1.0.1 (Nov 8, 2026): Wide screens, trade replay and win chance
The whole screen gets used, trades can be replayed, and open trades show a win chance.
- [improved] Wide monitors use the whole screen: Home splits into two columns, Analytics puts equity, daily results and the calendar side by side.
- [new] Trade replay: play button, speed choice (15, 30 or 60 seconds for the whole window) and a slider to scrub.
- [new] Win chance on open trades and in the Cockpit, next to Kalshi's own price.
- [new] Go live button in the top bar and a clear Paper only / Live mode tile.
- [fixed] Phones: no double-tap zoom, no accidental text highlighting, full price lines on iPhone.
- [improved] Commas in header amounts; deploy settings explained in the README.

## 1.0.0 (Nov 8, 2026): First release
Paper and live trading for Kalshi's 15-minute crypto markets, in your own Cloudflare account.
- [new] First release. Paper and live trading for Kalshi's 15-minute crypto markets, running in your own Cloudflare account.
- [new] Setup screen, passcode sign-in, Connections page for your Kalshi key (tested, encrypted, write-only).
- [new] Home, Cockpit, Analytics (paper and live), Trades with replay, Labs and playbooks, Live account, Settings.
- [new] Win chance on open trades, daily automatic updates from the stable release.
