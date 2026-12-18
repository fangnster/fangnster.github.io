---
order: 8
slug: "agent-rsi-feedback-budget"
group: "notes"
parent: "agent-rsi"
art: "paper-flight"
finding: "budget"
status: "Simulation study"
headline: "How much feedback should an agent spend choosing what to learn?"
abstract: "In 1,536 simulated AgentRSI environments, spending a third of a fixed feedback budget on trials yielded a mean score of 0.10634. Keeping the previous winner and training with the full budget scored 0.30516."
summary: "I gave an agent two ways to start its next round of learning. It could try both briefly, or pick one immediately and spend every remaining example on learning. I wanted to know what the trial bought."
published: "2026-12-16"
updated: "2026-12-18"
---

## The cost of a second opinion

In this simulation, a learner had to choose between two histories from the previous generation. It could trust the previous winner, flip a coin, or try learning from each history before choosing. In each case the total budget was 46,080 pieces of feedback per environment. Each unit reveals what one plan costs on one input.

The trial used 7,680 units for each history, leaving 30,720 for the real run. Only the choice carried over. The temporary weights and examples were discarded, and formal learning started with fresh inputs.

## The comparison I found most useful

Across 1,536 new simulated facility coverage environments, the trial group scored **0.10634**. The previous winner with the full budget scored **0.30516**. The mean difference was −0.19882, with a simultaneous 95% interval of −0.22457 to −0.17409. Even choosing at random and using the full budget scored 0.30491.

That comparison changes two things at once. The agent gets to see trial results, and it gives up a third of its formal learning budget.

So I ran a control that paid for the same trials, ignored their results and kept the previous winner. It scored **0.10465**. Using the trial information added an estimated 0.00169 points, with an interval from −0.00036 to 0.00456. I could not establish a reliable benefit from the choice itself.

## What the score measures

The score measures normalized cost saved per million inputs against a common starting point. It includes cases where the previous generation stayed in place. I used paired resampling and corrected the 95% intervals within each family of comparisons.

I’d next test a trial whose examples can be reused. Throwing them away was a deliberate restriction in AgentRSI experiment 282. These results apply to that design. The budget counts simulated feedback, so it tells me nothing directly about model API bills or how long training would take.

[Experiment 282 on GitHub](https://github.com/fangnster/AgentRSI/tree/main/experiments/282) includes the four group means and the two paired differences with their intervals.
