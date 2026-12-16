---
order: 2
slug: "polymarket"
group: "research"
art: "lookout"
title: "Prediction Markets"
status: "Simulation study"
project: "Polymarket"
summary: "I replay Polymarket wallet activity to test which signals a trader could have seen before deciding to follow a trade."
updated: "2026-12-15"
---

## The question

I study wallet behavior on Polymarket. A wallet that looks successful today may have been difficult to identify a month ago. My research asks which signals a follower could actually have observed at the time.

## My approach

I reconstruct the available history at each decision time. I then simulate how a delay, a different price, or an order that cannot be filled changes the outcome. This keeps later results out of earlier selection decisions.

## Where it stands

I built a replay and paper-trading workflow for comparing wallet signals under execution constraints. This work studies signal reliability. The results describe simulated decisions and do not establish live profitability.
