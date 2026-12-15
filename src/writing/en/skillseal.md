---
order: 6
slug: "skillseal"
group: "projects"
art: "agents"
title: "SkillSeal"
status: "Open source"
summary: "I use AI skill purchases to explore how decentralized accounts could let agents keep their purchase history across platforms."
updated: "2026-12-15"
code: "https://github.com/fangnster/skillseal"
---

## The question

An AI agent might organize sources on a laptop and then write a research brief in the cloud. When it moves, how can it prove it already paid for a particular version of a skill?

## My approach

I built SkillSeal to explore using a Solana wallet as a decentralized account for an agent. The wallet address is independent of the platform running the agent. SkillSeal links that address to a specific skill version, so a buyer can sign with the same wallet on another device and recover the purchase. A single transaction records the license and pays collaborators their agreed shares.

## Where it stands

I verified purchases, a 70/30 split, recovery and timeout refunds for unsettled orders on Solana Devnet. Users currently sign purchases. My next research question is how users could authorize agents to buy skills across platforms within a budget and for a specific purpose.
