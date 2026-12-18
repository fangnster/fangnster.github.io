---
order: 1
slug: "agent-rsi"
group: "research"
art: "paper-flight"
title: "Recursive Self-Improvement"
status: "Ongoing research"
project: "AgentRSI"
headline: "AgentRSI and recursive self-improvement in coding agents"
abstract: "Ning Fang’s AgentRSI compares three approaches to code repair under equal budgets. Whether a self-revising method transfers to unseen tasks remains open."
summary: "AgentRSI is an evaluation framework I built to study how coding agents improve. It compares ways of fixing bugs and tests whether lessons from one project help on unfamiliar code."
updated: "2026-12-18"
---

Give an agent enough attempts at the same bug and it may eventually find a fix. I’d like to know how it handles the next bug.

Suppose an agent finds the problem by writing a small test that reproduces it. It could make that the first step in its repair routine. A harder question is how to decide which lessons to keep. Letting the agent revise that decision process is the part of recursive self-improvement I study.

[AgentRSI research materials on GitHub](https://github.com/fangnster/AgentRSI) include the simulation studies, the aggregate data behind the figures, and the proposed evaluation for coding agents.

## How can I tell whether a coding agent has improved?

I give all three groups the same budget. What changes is the part of the system each group is allowed to edit.

**Fixed routine.** The agent can edit the code it is trying to repair. Its repair routine stays the same.

**Fixed learning rule.** The agent can update the routine after each task. I specify how it chooses which lessons to keep.

**Recursive self-improvement.** The agent can also change the rule it uses to select those lessons.

The comparison I care about most is between the last two groups. If both outperform the first, that alone tells me very little about the value of letting the agent rewrite its learning rule.

The framework records what changed between versions. I’ve reserved a set of tasks that never enter development. Whether the third approach has an advantage on those tasks is still an open question.

## Can I trust the result of a short trial?

To isolate how an agent chooses which experience to keep, I used simulated facility coverage problems. In one experiment I [set aside some feedback for a trial](/notes/agent-rsi-feedback-budget/). In another I held an earlier choice fixed and [changed the teaching examples](/notes/agent-rsi-transfer/). Both give me reasons to be cautious about picking a winner after a brief trial. Transfer to unfamiliar code still needs its own test.

## Does a better learner make a better teacher?

I let successive generations choose practice problems for the same learner. [With equal feedback budgets](/notes/agent-rsi-teaching/), better individual performance did not consistently translate into better teaching. [Replacing some practice examples](/notes/agent-rsi-tradeoff/) helped the learner in a new environment at a cost in the original one.
