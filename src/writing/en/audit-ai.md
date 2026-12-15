---
order: 4
slug: "audit-ai"
group: "projects"
art: "agents"
title: "AuditAI"
status: "Open source"
summary: "An audit workspace that links draft findings to source evidence and review decisions."
updated: "2026-12-15"
code: "https://github.com/fangnster/audit-ai-platform/tree/codex/auditai-task-http"
proof: "https://github.com/fangnster/audit-ai-platform/actions/runs/41632597700"
---

## The question

When an audit finding changes, a reviewer needs to know which evidence supports the latest wording and which version was approved.

## My approach

I worked on task recovery, case-level permissions, and approval records tied to a specific draft. I used database and worker tests to examine retries, interruptions, and access across cases.

## Where it stands

In a [duplicate delivery test](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L81-L93), I sent the same task five more times through the queue. The system recorded one execution attempt and saved one output for review. This test checks how the system handles repeat deliveries. The accuracy of an audit finding needs its own evaluation.
