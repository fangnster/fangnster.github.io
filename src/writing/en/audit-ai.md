---
order: 4
slug: "audit-ai"
group: "projects"
art: "ledger"
title: "AuditAI"
status: "Open source"
headline: "AuditAI for audit evidence and human review"
abstract: "AuditAI helps audit teams check facts against source documents, draft working papers and keep review decisions attached to the version examined."
summary: "AuditAI is a workspace for audit teams. It helps auditors organise evidence, extract facts and draft working papers and reports. Reviewers can trace a finding back to its sources."
updated: "2026-12-16"
code: "https://github.com/fangnster/audit-ai-platform/tree/codex/auditai-task-http"
proof: "https://github.com/fangnster/audit-ai-platform/actions/runs/41632597700"
---

Evidence for a single finding can be spread across several files. By the third draft, a reviewer also needs to know which comments the team has addressed and what changed along the way.

Auditors group documents by engagement and ask the AI to list the relevant facts. They can correct an item directly or flag a concern and ask the AI to reread the source with that question in mind. They can then draw on facts from several documents to draft a working paper.

I tied each review to the version the reviewer actually read. If new evidence changes a conclusion, the revised draft needs a fresh review. The auditor makes the final judgement.

## What happens if the same task arrives twice?

In a [queue test](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L81-L93), I sent five extra copies of a task. The worker ran it once. In a [second test](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L104-L112), I stopped the worker halfway through. That task needed a second attempt. Both tests produced a single draft for review.
