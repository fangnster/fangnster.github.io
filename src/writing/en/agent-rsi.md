---
order: 1
slug: "agent-rsi"
group: "research"
art: "paper-flight"
title: "Recursive Self-Improvement"
status: "Ongoing research"
project: "AgentRSI"
summary: "In AgentRSI, I test whether a coding agent can improve its own repair process and apply what it learns to new tasks."
updated: "2026-12-15"
---

## The question

In AgentRSI, I study a second layer of learning. A coding agent can revise a proposed fix after a test fails. Can it also improve the procedure that decides what to try next?

## My approach

I compare a fixed baseline, a fixed improvement procedure, and a procedure that can revise itself. Each gets the same budget. I separate the tasks used to develop a method from the tasks used to judge it.

## Where it stands

I built a code-repair evaluation framework that records how each version changes. The question still under study is whether improvements transfer to fresh tasks. A higher score on previously seen examples cannot settle that question.
