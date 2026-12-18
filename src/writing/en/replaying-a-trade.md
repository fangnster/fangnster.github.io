---
order: 11
slug: "replaying-a-trade"
group: "notes"
parent: "polymarket"
art: "lookout"
status: "Simulation example"
headline: "What could a Polymarket follower buy at 47 cents?"
abstract: "A hypothetical Polymarket replay shows how a 20-contract quote can turn into a fictitious 100-contract fill in a backtest."
summary: "The original wallet paid $40 for 100 contracts. A follower sees 47 cents a few seconds later. Before I calculate a return, I want to know how many contracts were available."
published: "2026-12-16"
updated: "2026-12-18"
---

Here’s a made-up order book for a replay. At 14:00:00 a wallet buys 100 contracts at $0.40. At 14:00:03 the follower sees the trade. At 14:00:04 a hypothetical order reaches the market. By then there are 20 contracts offered at $0.47 and another 50 at $0.49. The next offer is above $0.50.

## Two runs with the same snapshot

Assume the displayed offers stay available, ignore fees and cancel any remainder immediately. The follower wants 100 contracts.

With a **$0.47 limit**, only 20 qualify. The simulated cost is 20 × $0.47 = $9.40. The other 80 go unfilled.

With a **$0.49 limit**, 70 qualify. The simulated cost is $9.40 + 50 × $0.49 = $33.90. The average is about 48.43 cents per filled contract. The other 30 go unfilled.

A replay that books 100 at $0.47 creates 80 contracts that were never offered at that price. Even if it predicts the eventual outcome correctly, the size of the position is wrong.

## The number I’d keep beside the price

I’d keep the fill fraction with every simulated trade. Here it’s 20% or 70%, depending on the rule chosen before the replay. If all I have is the last traded price, I’d leave the fill fraction unknown. Even a snapshot can’t guarantee those offers were still there by execution time.

The [Polymarket order book documentation](https://docs.polymarket.com/market-data/prices-order-books) explains the price and size fields. The times and quantities here are fictional, so the arithmetic can be checked without a wallet or a trading account.

The [illustrated example on GitHub](https://github.com/fangnster/Polymarket-Research/tree/main/order-book-example) includes the fictional quotes and the running cost at each price level.
