---
order: 4
slug: "audit-ai"
group: "projects"
art: "agents"
title: "AuditAI"
status: "开源项目"
summary: "将审计发现草稿、原始证据和人工复核决定关联起来。"
updated: "2026-12-15"
code: "https://github.com/fangnster/audit-ai-platform/tree/codex/auditai-task-http"
proof: "https://github.com/fangnster/audit-ai-platform/actions/runs/41632597700"
---

## 研究问题

审计发现发生变化时，复核人员需要知道最新表述依据哪些材料，以及此前批准的是哪个版本。

## 我的工作与方法

我负责异步任务恢复、案例级权限和草稿版本审批记录，通过数据库和后台任务测试检查重试、中断以及跨案例访问。

## 当前进展

在一次[重复投递测试](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L81-L93)中，我通过消息队列把同一任务又发送了五次。系统只执行了一次，生成一份待复核结果。这项测试检验了系统处理重复消息的能力，审计结论是否准确仍需单独评估。
