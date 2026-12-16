---
order: 1
slug: "agent-rsi"
group: "research"
art: "paper-flight"
title: "Recursive Self-Improvement"
status: "Ongoing research"
project: "AgentRSI"
summary: "AgentRSI is an evaluation framework I built to study how coding agents improve. It compares ways of fixing bugs and tests whether lessons from one project help on unfamiliar code."
updated: "2026-12-16"
---

Give an agent enough attempts at the same bug and it may eventually find a fix. I’d like to know how it handles the next bug.

Suppose an agent finds the problem by writing a small test that reproduces it. It could make that the first step in its repair routine. A harder question is how to decide which lessons to keep. Letting the agent revise that decision process is the part of recursive self-improvement I study.

I compare three approaches on the same budget. The first keeps the original routine. The second updates it using a method I set in advance. The third can change the update method itself.

The framework records what changed between versions. I’ve reserved a set of tasks that never enter development. Whether the third approach has an advantage on those tasks is still an open question.
