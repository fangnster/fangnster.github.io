---
order: 13
slug: "polymarket-data-quality"
group: "notes"
parent: "polymarket"
art: "ledger"
finding: "coverage"
status: "Data audit"
headline: "How reliable is the data behind a Polymarket backtest?"
abstract: "In 14 daily checks from December 5 to 18, 2026, all eligible maker and taker records mapped to a market and had an event group identifier. The checks measure coverage. Grouping accuracy remains a separate question."
summary: "On December 6, I checked 1,093,323 records. Every one had a market and an event group. Could two contracts on the same game still have ended up in different groups? Yes."
published: "2026-12-18"
updated: "2026-12-18"
---

## What could go missing?

In an [earlier replay](/notes/polymarket-event-overlap/), I found 12 markets tied to just four games. That made me wonder how often I could even get from a token ID in a trade record to the event I wanted to count.

I checked the records on file for each daily window. I included finalized maker and taker observations with a nonempty token ID. The maker supplied an order and the taker traded against it. One trade can leave more than one observation.

## How I checked the mapping

I looked up each token in the market mapping table, then checked for a nonempty event group identifier. I calculated the share of eligible records with a market match separately for makers and takers. Both reached **100% in each of the 14 checks**. I also found **zero missing event group identifiers** among matched tokens.

The December 17 check covered 329,132 observations. The next one covered 365,836. Each window overlaps the previous one, so adding the rows would count some observations twice. The dates tell you when I ran each check in Beijing time.

## What could still be wrong?

A contract on the winner and a contract on the score could each have a valid group ID and still point to different groups for the same game. Both would pass this check. To test the grouping itself, I’d compare a sample of contracts with the underlying fixtures.

A trade missing from my records altogether would also be invisible here. These numbers describe the records I could check. They leave open how much of the market I captured and how a trading strategy would perform.

The [data guide on GitHub](https://github.com/fangnster/Polymarket-Research/tree/main/data-quality) explains how to verify each percentage from the published counts.
