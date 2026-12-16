---
order: 1
slug: "agent-rsi"
group: "research"
art: "paper-flight"
title: "Recursive Self-Improvement"
status: "Ongoing research"
project: "AgentRSI"
summary: "Can a coding agent get better at fixing bugs in code it’s never seen? I built AgentRSI to find out what carries over from one repair to the next."
updated: "2026-12-16"
---

A test fails. The agent reads the error, edits the patch and tries again. This time the test passes. What, if anything, has the agent learned?

Suppose it found the bug by writing a small test that reproduced the failure. It could add that step to its usual repair routine. The part that interests me is one level up. Can it improve the way it decides which lessons to keep?

In AgentRSI I give three setups the same budget. The first sticks to the original repair routine. The second can revise that routine using a method I fix in advance. The third can revise the method itself.

I’ve built the evaluation framework and can trace the changes from one version to the next. I keep a separate set of tasks out of development. Whether the third approach has an advantage on those unfamiliar tasks is still an open question.
