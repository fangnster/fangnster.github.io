---
order: 0
slug: "ai-agents"
group: "research"
art: "tugboats"
title: "AI Agents"
status: "Applied research"
headline: "Banking AI agents for credit review and customer service"
abstract: "Ning Fang led the design of a credit review agent that uses a supply chain knowledge graph. A separate WWW Companion 2025 paper reports results for banking service tickets."
summary: "My work in banking AI covers two tasks. A credit review agent helps reviewers draft reports and check the evidence. A separate system turns customer conversations into service tickets."
updated: "2026-12-16"
---

## How can a bank reviewer check an AI-generated credit report?

Take a line like “The borrower relies too heavily on a handful of suppliers.”

I’d want to know which suppliers, where the figures came from and what the bank’s lending policy says about that degree of concentration.

I led the design of the credit review system. In the version we put into production, the agent drafts the report. A reviewer can follow the links in a supply chain knowledge graph back to the companies and documents behind a claim, then weigh the evidence against lending policy and expert opinion.

## What happens after the customer hangs up?

In a separate project with a remote banking centre, my colleagues and I worked on service tickets. What a customer asks about at the start of a call can be quite different from what they need by the end.

Our model, MHG-Predictor, used a four-layer heterogeneous graph to connect the conversation to the bank’s business processes and predict the next activity. In this service ticket study, accuracy rose from about 75% to 80%. We published the details in [WWW Companion 2025](https://doi.org/10.1145/3701716.3715248).
