---
order: 2
slug: "polymarket"
group: "research"
art: "lookout"
title: "Prediction Markets"
status: "Simulation study"
project: "Polymarket"
headline: "Polymarket wallet analysis and copy trading simulations"
abstract: "Ning Fang studies how hindsight, execution delays and missed trades affect Polymarket wallet selection. The study uses historical replay and paper trading."
summary: "I built a replay and paper trading system to study copy trading on Polymarket. It tests which wallets a trader could have identified at the time and whether a follower could have obtained a similar price."
updated: "2026-12-18"
---

I’ve put the [research notes, figures and data tables on GitHub](https://github.com/fangnster/Polymarket-Research). The [daily data checks](/notes/polymarket-data-quality/) cover a question I ask before replaying a trade. Can I trace the token in the record back to its market and find an event group for it?

## How does look-ahead bias affect wallet selection?

If I pick the best wallets from this month’s leaderboard and follow them in a simulation from the first of the month, I’ve given myself a month’s worth of advance knowledge. My replay only shows the trading history available at each decision point.

## Could a follower get the same price?

Here’s a hypothetical trade. A wallet buys 100 contracts at 40 cents each. By the time I see the trade, the lowest offer is 47 cents. If all 100 are available there, I’d pay $47 for a position that cost the original buyer $40, before fees.

What if only 20 contracts are available at 47 cents? That quote tells me the cost of buying 20. It tells me nothing about the price of the other 80. A replay that fills the whole order at 47 cents still gives me a price I might never have obtained.

I simulate delays, price changes and unfilled orders to see which signals still hold up. These simulations alone can’t establish whether a strategy would be profitable in live trading.

## What can a market count hide?

In a December 2026 replay, I counted 36 simulated fills with distinct market IDs. Twelve of them referred to just four games. The [event-level comparison](/notes/polymarket-event-overlap/) traces the eight fills that disappeared when I limited each identified game to one fill.
