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
updated: "2026-12-16"
---

Give an agent enough attempts at the same bug and it may eventually find a fix. I’d like to know how it handles the next bug.

Suppose an agent finds the problem by writing a small test that reproduces it. It could make that the first step in its repair routine. A harder question is how to decide which lessons to keep. Letting the agent revise that decision process is the part of recursive self-improvement I study.

## How can I tell whether a coding agent has improved?

I give all three groups the same budget. What changes is the part of the system each group is allowed to edit.

**Fixed routine.** The agent can edit the code it is trying to repair. Its repair routine stays the same.

**Fixed learning rule.** The agent can update the routine after each task. I specify how it chooses which lessons to keep.

**Recursive self-improvement.** The agent can also change the rule it uses to select those lessons.

The comparison I care about most is between the last two groups. If both outperform the first, that alone tells me very little about the value of letting the agent rewrite its learning rule.

The framework records what changed between versions. I’ve reserved a set of tasks that never enter development. Whether the third approach has an advantage on those tasks is still an open question.
