---
order: 10
slug: "testing-agent-learning"
group: "notes"
parent: "agent-rsi"
art: "paper-flight"
status: "Evaluation design"
headline: "Did the coding agent learn, or did it just get another try?"
abstract: "A proposed AgentRSI test separates changes to a repair routine from changes to the rule that chooses what to learn."
summary: "I’d be reluctant to call a second successful patch evidence of learning. I’d rather give the agent a different repository and see what it does first."
published: "2026-12-16"
updated: "2026-12-18"
---

Imagine a date parser that works all year until the clocks change. An agent spends most of its budget editing the parser. On its last attempt it writes a test that crosses the clock change. The test exposes the bug.

What should the agent carry away from that experience? “Test daylight saving time” is useful for another date parser. “Find the boundary where the behaviour changes” might help with an entirely different problem.

## A second bug in a different repository

For a transfer test, I’d give the agent a pagination bug. A query returns 50 records per page. When there are exactly 50 records, the client requests a second page and crashes on the empty response. A small test with 49, 50 and 51 records would tell us a lot.

These are invented tasks. They illustrate the distinction I want to test in AgentRSI.

## Which comparison would convince me?

I’d start three copies of the same model with the same tools and budget. One follows a fixed repair routine. A second can edit its routine according to a fixed rule for keeping lessons. The third can also revise that rule. I’d charge the time and tokens spent revising the rule to the third group.

Before opening the second repository, I’d freeze the routines and rules, clear each conversation and withhold the grading tests. Each agent can still write its own tests and edit the target code. I’d record the first test it writes, whether the patch passes the hidden checks, and how much of the budget it spends.

If groups two and three both beat group one, the fixed learning rule might explain the whole gain. The comparison I need is **group three against group two** across many previously unseen tasks. A single pagination fix would make a good example and a poor result to generalise from.

For an example of running patches against a repeatable test environment, see the [SWE-bench evaluation guide](https://www.swebench.com/SWE-bench/guides/evaluation/). The comparison above is a proposed protocol. I don’t yet have a result showing an advantage for the third group.

[Read the proposed evaluation protocol on GitHub](https://github.com/fangnster/AgentRSI/tree/main/protocol).
