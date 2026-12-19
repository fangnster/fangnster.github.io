---
order: 0
slug: "ai-agents"
group: "research"
art: "tugboats"
title: "AI Agents"
status: "Applied research"
headline: "How to check an AI-drafted credit report"
abstract: "Ning Fang describes the architecture and human review workflow for a credit review agent."
summary: "I designed the architecture and review workflow for a credit review agent. Here’s how a reviewer could check a claim about supplier concentration against the underlying records."
updated: "2026-12-16"
---

## How can a bank reviewer check an AI-generated credit report?

Take a line like “The borrower relies too heavily on a handful of suppliers.”

I’d want to know which suppliers, where the figures came from and what the bank’s lending policy says about that degree of concentration.

In the workflow I designed, the agent drafts a report. A reviewer follows the links between the buyer and its suppliers in a knowledge graph, checks the source records and decides whether the claim holds. If the records cover only one quarter, the report should say so.
