---
order: 9
slug: "polymarket-event-overlap"
group: "notes"
parent: "polymarket"
art: "lookout"
finding: "events"
status: "Historical replay"
headline: "On Polymarket, 12 different markets came down to four games"
abstract: "In a December 2026 Polymarket replay, limiting simulated fills to one per identified game reduced the count from 36 to 28. The eight removed fills clustered in four games."
summary: "I counted 36 simulated fills across 36 market IDs. Then I grouped the markets by the games they referred to. Twelve of those fills came from just four games."
published: "2026-12-16"
updated: "2026-12-18"
---

## A market ID answers only one question

A contract on who wins a game and a contract on the exact score can have different IDs. I’d still want to see them together when reviewing exposure to that game. That example illustrates the distinction. The counts here come from a historical replay of wallet following on Polymarket.

I used the December 1–14, 2026 window as defined by the Beijing calendar, with a cutoff at 21:15 on December 14. The baseline had 32 sports fills and four crypto fills. The four games with repeat fills accounted for **four, three, three and two** sports fills respectively.

## What disappeared when I grouped by game?

I reran the comparison with one fill allowed per identified game. The first eligible order reserved that game. If it expired unfilled, another order could take its place. Once an order filled, later orders on that game were blocked.

I matched the two lists by market. All 28 fills that remained were present in the baseline. The four games accounted for four of those fills, down from 12. The other 24 stayed in both lists. The eight removed fills amount to **22.2% of the original 36**. With the UTC calendar the count went from 35 to 27, and the same eight markets dropped out. Those are two views of overlapping data.

## What I’d put beside a trade count

I’d show how many markets point to the same underlying event, then inspect the directions and sizes of the positions. Two positions on the same game can reinforce each other or partly offset each other.

This was a retrospective simulation over a short window. A 22.2% drop in fill count says nothing by itself about the size of a potential loss, and the replay does not establish live profitability. It does show why I’d group trades by event before describing a portfolio as diversified.

The [event study on GitHub](https://github.com/fangnster/Polymarket-Research/tree/main/event-overlap) includes a chart, the four game counts and a comparison of the Beijing and UTC calendars.
