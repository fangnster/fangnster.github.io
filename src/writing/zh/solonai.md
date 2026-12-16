---
order: 5
slug: "solonai"
group: "projects"
art: "abacus"
title: "SolonAI"
status: "开源贡献"
summary: "为 Solana 上的多智能体金融助手处理钱包数据与报价。"
updated: "2026-12-15"
code: "https://github.com/fangnster/SolonAI"
proof: "https://github.com/fangnster/SolonAI/commit/1ea3b85b1b465291664dcd73ddc37792060a5715"
---

## 研究问题

在 SolonAI 中，投研智能体负责比较质押与借贷，策略智能体根据预算和期限给出备选方案，风控智能体提示无限额授权等风险。我关注的是，钱包里的资产数量传到报价环节后，数值是否仍然准确？

## 我的工作与方法

我在团队项目中参与了 DeFi 数据接入与联调。在自己的分支里，我改进了原始整数数量的精确保留，并检查报价是否对应请求的资产和金额。

## 当前进展

我的公开分支包含精度和报价一致性回归检查。这些检查使用测试场景验证软件行为，无需真实兑换。
