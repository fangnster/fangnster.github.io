---
order: 4
slug: "audit-ai"
group: "projects"
art: "ledger"
title: "AuditAI"
status: "开源项目"
headline: "AuditAI 审计证据管理与人工复核"
abstract: "AuditAI 帮助审计人员核对原始证据、提取事实、起草底稿，并将复核意见关联到当时审阅的版本。最终审计判断由人作出。"
summary: "AuditAI 是给审计团队用的 AI 工作台。它帮助审计人员整理证据、提取事实、起草审计底稿和报告，复核时可以从草稿查回原始材料。"
updated: "2026-12-16"
code: "https://github.com/fangnster/audit-ai-platform/tree/codex/auditai-task-http"
proof: "https://github.com/fangnster/audit-ai-platform/actions/runs/41632597700"
---

做一次审计，同一件事往往分散在好几份文件里。等报告写到第三稿，复核人还得弄清楚每个判断依据哪份材料，上次提的意见改了没有。

在 AuditAI 里，审计人员按项目归集文件，让 AI 先把有关的事实逐条列出来。遇到有疑问的地方，可以直接更正，也可以写下异议，让 AI 带着这个问题重新读原文。核对后，再把多份材料里的事实合起来起草底稿。

我把每次复核意见都留在当时那一版草稿上。后来如果补了证据、改了结论，新稿就要重新复核。最终的审计意见由审计人员作出。

## 同一个任务收到两遍，会出两份底稿吗？

我在[重复投递测试](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L81-L93)里把同一条任务消息多发了五次，后台只执行了一次。另一次[中断恢复测试](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L104-L112)里，我让执行任务的进程中途退出，系统重新执行了一次。两次测试最终都只生成了一份待复核的草稿。
