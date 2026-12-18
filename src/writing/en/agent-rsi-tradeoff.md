---
order: 15
slug: "agent-rsi-tradeoff"
group: "notes"
parent: "agent-rsi"
art: "paper-flight"
finding: "tradeoff"
status: "Simulation study"
headline: "When better transfer comes at a cost at home"
abstract: "In AgentRSI experiment 296, Ning Fang replayed two simulation batches. Replacing some examples improved transfer and hurt matched performance under both recursive and fixed selection."
summary: "I wanted to know whether a teacher trained recursively could help a learner adapt to a new environment. The learner still benefited when I went back to a fixed selection rule."
published: "2026-12-18"
updated: "2026-12-18"
---

## Compare the same teacher before and after a swap

After [equalizing feedback](/notes/agent-rsi-teaching/), I kept the amount of practice constant and replaced some examples with ones picked by a baseline rule. I then tested the same learner under both conditions.

Experiment 296 revisited two batches of facility coverage simulations, with 6,912 matched cases and 2,304 transfer cases. I held the learner and feedback budget fixed within each comparison and included cases where no replacement took place. Each value in the chart is the score with replacement minus the score without it.

For teachers that updated their selection rule recursively, transfer scores rose by **0.051512 in batch A and 0.047400 in B**. In the original environment, scores fell by **0.003806 and 0.004216** respectively. The tradeoff appeared in both batches.

## How much credit goes to recursion?

I let a second group of teachers keep learning while holding their selection rule fixed. They also gained on transfer. Their gain of 0.055690 in A exceeded the recursive group’s gain. In B they gained 0.045103, a little less than the recursive group. In both batches the adjusted interval for the difference in gains included zero.

I would expect a decision based only on the transfer score to miss the cost at home. I cannot attribute the improvement to recursion alone.

I already knew the historical scores, and the opportunities for replacement came from an earlier procedure. An independent blind test is still needed. Follow-up simulations 300–302 examined inherited task order, case-by-case decisions and the use of a teacher’s own history. They yielded no consistent advantage unique to inheritance. These tests used simulated tasks throughout.

[Chart and aggregate data on GitHub](https://github.com/fangnster/AgentRSI/tree/main/experiments/296)
