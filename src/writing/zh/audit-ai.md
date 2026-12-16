---
order: 4
slug: "audit-ai"
group: "projects"
art: "ledger"
title: "AuditAI"
status: "开源项目"
summary: "在 AuditAI 里，每条复核意见都跟着复核人实际读过的那一版草稿走。"
updated: "2026-12-16"
code: "https://github.com/fangnster/audit-ai-platform/tree/codex/auditai-task-http"
proof: "https://github.com/fangnster/audit-ai-platform/actions/runs/41632597700"
---

假设我看过一份审计报告，同意了里面的判断。第二天，系统根据新材料重新生成了报告。哪怕文件名一字没变，我也只看过昨天那一份。

所以我把复核意见和证据都留在对应的版本上。换了草稿，就得重新确认。谁能看哪些材料，也要按审计项目分别检查。

## 有时该重跑，有时不该

我给后台写了两个测试，乍看很像，正确的结果却不一样。

第一个测试里，我提交一次任务，又往队列里[多发了五次](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L81-L93)。后台认出了重复消息，只执行了一次。

第二个测试里，我让[执行任务的进程中途退出](https://github.com/fangnster/audit-ai-platform/blob/codex/auditai-task-http/backend/tests/test_taskflow_celery.py#L104-L112)。等原进程占用任务的时限一到，系统就重新跑了一次。

两次测试，复核人最后都只收到一份草稿。至于草稿里的判断是否成立，还得回到原始材料上一条条看。
