---
order: 2
slug: "polymarket"
group: "research"
art: "lookout"
title: "Prediction Markets"
status: "Simulation study"
project: "Polymarket"
summary: "I built a replay and paper trading system to study copy trading on Polymarket. It tests which wallets a trader could have identified at the time and whether a follower could have obtained a similar price."
updated: "2026-12-16"
---

If I pick the best wallets from this month’s leaderboard and follow them in a simulation from the first of the month, I’ve given myself a month’s worth of advance knowledge. My replay only shows the trading history available at each decision point.

Even if I pick the right wallet, I might miss the price. Say a wallet buys a contract at 40 cents. By the time I see the trade, the lowest offer is 47 cents. Sometimes there’s no seller at all.

I simulate delays, price changes and unfilled orders to see which signals still hold up. These simulations alone can’t establish whether a strategy would be profitable in live trading.
