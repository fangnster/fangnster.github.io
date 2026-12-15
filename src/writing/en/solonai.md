---
order: 5
slug: "solonai"
group: "projects"
art: "agents"
title: "SolonAI"
status: "Contributor"
summary: "Wallet data and quote handling for a multi-agent financial assistant on Solana."
updated: "2026-12-15"
code: "https://github.com/fangnster/SolonAI"
proof: "https://github.com/fangnster/SolonAI/commit/1ea3b85b1b465291664dcd73ddc37792060a5715"
---

## The question

SolonAI uses three agents. One compares staking and lending, another suggests options for a budget and time horizon, and a third flags risks such as unlimited token approvals. I focused on what happens when tools exchange data. Does the quantity in a quote match the amount in the wallet?

## My approach

I contributed to DeFi data access and integration in the shared project. In my fork, I worked on retaining exact integer quantities and checking that the quote corresponds to the requested asset and amount.

## Where it stands

My public fork includes regression checks for precision and quote consistency. These checks exercise software behavior without requiring a live exchange.
