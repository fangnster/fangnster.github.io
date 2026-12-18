---
order: 7
slug: "agent-rsi-transfer"
group: "notes"
parent: "agent-rsi"
art: "paper-flight"
finding: "transfer"
status: "Simulation study"
headline: "How much of a learning advantage survives a new set of examples?"
abstract: "In 1,536 simulated AgentRSI environments, the estimated advantage of reusing an earlier choice fell to 8.5% of its reference value on fresh teaching inputs. The interval included zero."
summary: "I picked the better of two learning histories after seeing how their successors performed. Then I kept that choice fixed and changed what the next generation learned from."
published: "2026-12-16"
updated: "2026-12-18"
---

## What exactly did I choose?

Imagine two teachers preparing students for the same exam. I can try both teachers, grade their students, then pick one teacher for a second class. How much is that first decision worth if I change the practice problems?

In this part of AgentRSI, I used a simulated facility coverage task. A learner selects two of 16 plans, and the lower cost of the two determines its score. Each of 1,536 environments had two possible learning histories to inherit. I used earlier feedback on their successors to choose one. That gave me the benefit of hindsight. A learner making the decision in advance would have less information.

## A fresh exam in every condition

I compared that fixed choice with the average of inheriting either history at random. In every condition I scored both on fresh, unseen evaluation inputs. What varied was the material used for teaching.

With the original teaching inputs and feedback, the choice saved **0.014435 normalized cost units per million inputs** over random inheritance. I called this advantage 100%. Changing only the noise in the feedback left 44.6% of it. With new teaching examples drawn from the same distribution and refreshed feedback, the estimated saving was 0.001222 units.

That last estimate is **8.5% of the original advantage**, with a simultaneous 95% interval from −5.9% to 23.0%. The interval allows for a small reversal. I would not count on the earlier choice helping with a new batch. A separate sampling check also failed to reproduce the direction of the drop between the last two conditions.

## What if the environment changes too?

When I moved both histories to a different environment and used its local learner, the estimate was −0.4% of the original advantage (−16.6% to 16.2%). Taking the original learner along gave an estimate of 127.8%, with an interval so wide (−250.8% to 507.7%) that I can draw little from it.

I resampled 768 pairs of environments 50,000 times and adjusted the four retention intervals for multiple comparisons. These are simulation results from AgentRSI experiment 283. They leave open whether a coding agent can improve its own learning rule on unfamiliar repositories.

[Experiment 283 on GitHub](https://github.com/fangnster/AgentRSI/tree/main/experiments/283) includes the chart and separate tables for changes to teaching conditions and changes to the environment.

I followed up by [equalizing feedback across teachers](/notes/agent-rsi-teaching/) and [testing the cost of transfer in the original environment](/notes/agent-rsi-tradeoff/).
