---
order: 4
slug: "audit-ai"
group: "projects"
art: "ledger"
title: "AuditAI"
status: "Open source"
summary: "In AuditAI, a reviewer’s approval stays with the exact draft they read, even if an agent rewrites the report overnight."
updated: "2026-12-16"
code: "https://github.com/fangnster/audit-ai-platform/tree/codex/auditai-task-http"
proof: "https://github.com/fangnster/audit-ai-platform/actions/runs/41632597700"
---

Suppose I approve an audit report on Monday. On Tuesday, a new document comes in and the agent revises one of the findings. My name could easily end up on a conclusion I’ve never seen.

That’s why I tied each review to a specific draft and its supporting evidence. A revised draft needs a fresh decision. Access to those documents is checked separately for each audit case.

## When should a task run twice?

I wrote two tests for the worker that prepares the draft.

In the first, I submitted a task and sent [five more copies of the message](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L81-L93) through the queue. The worker recognised the duplicates and ran the task once.

In the second, I [stopped the worker mid-task](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L104-L112). This time a second attempt was essential. Once the first worker’s claim on the task expired, another worker could take over.

In both tests, the reviewer got one draft. Judging whether its conclusions hold up still requires reading the evidence.
