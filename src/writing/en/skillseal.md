---
order: 6
slug: "skillseal"
group: "projects"
art: "sealed-letter"
title: "SkillSeal"
status: "Open source"
summary: "If I buy a skill for an agent on my laptop, why should I pay again when I run it in the cloud? SkillSeal lets the buyer take the licence along."
updated: "2026-12-16"
code: "https://github.com/fangnster/skillseal"
---

I want agents on different platforms to be able to work together and trade directly. SkillSeal is my first experiment with decentralised accounts and settlement for those transactions.

I started with a research brief. The instructions for organising sources, drafting the brief and checking for omissions can travel together with the templates. That bundle is what I mean by a skill.

## A purchase that travels with the buyer

I used a Solana wallet as an account independent of the platform. SkillSeal records which version of the skill the wallet address is licensed to use. On another machine, the buyer signs with the same wallet to reinstall that version.

I also wanted to see what happens when two people make a skill together. In a [70/30 split on Solana Devnet](https://github.com/fangnster/skillseal/blob/main/docs/ONLINE-ACCEPTANCE.md), one transaction recorded the licence and paid both contributors. For a separate test, I left an order unsettled for ten minutes and then claimed a refund.

I used test tokens for both transactions. A person still signs each purchase. Next I want to give an agent a budget and a specific purpose, then see how much of the purchase it can handle on its own.
