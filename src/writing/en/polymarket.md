---
order: 2
slug: "polymarket"
group: "research"
art: "lookout"
title: "Prediction Markets"
status: "Simulation study"
project: "Polymarket"
summary: "It’s easy to pick winning wallets on Polymarket with a month of hindsight. I rewind the trading history to see which ones I’d have picked at the start of that month."
updated: "2026-12-16"
---

There are two places where I can give myself an unfair advantage in a simulation.

The first is the shortlist. If I pick wallets from this month’s leaderboard and start following them in a simulation on the first of the month, I’ve given myself a month’s worth of advance knowledge.

The second is the price. Say a wallet buys a contract at 40 cents. By the time I see the trade, the lowest offer is 47 cents. Copying the original price into my simulation saves me seven cents I couldn’t have saved in the market. Sometimes there’s no seller at all.

I built a replay and paper trading system that lets me choose wallets using only the history available at each decision point. I can then vary the delay, change the price or let an order go unfilled.

I’m interested in which signals survive those two checks. It would take live trading to establish whether any of them are profitable in practice.
