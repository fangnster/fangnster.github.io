---
order: 12
slug: "credit-review-evidence"
group: "notes"
parent: "ai-agents"
art: "tugboats"
status: "Worked example"
headline: "Two suppliers, one parent company. What can a credit reviewer conclude?"
abstract: "A fictional procurement ledger shows how a bank reviewer can trace a concentration claim through a knowledge graph and check which facts still need confirmation."
summary: "When I read “the borrower depends too heavily on one supplier”, I want the draft to tell me what was counted together and why."
published: "2026-12-16"
updated: "2026-12-16"
---

Suppose a borrower bought 100 units of material last year, all at the same unit price. Supplier A delivered 32 and supplier B delivered 28. Four smaller suppliers delivered 10 each. A draft says the largest supplier accounted for 60% of purchases. The largest invoice total I can find is 32%. Where did the other 28% come from?

## Two paths through the documents

I’d start with the purchasing ledger. Group the invoices by the legal entity that issued them and A is the largest supplier at **32%**. Keep the invoice references and the period alongside the calculation.

Now follow the ownership links in a supply chain knowledge graph. A filing says both A and B belong to group G. If that relationship held throughout the year, the group supplied **60%** of purchases. That figure answers a different question.

One date could change the conclusion. Suppose G acquired B in October. A current ownership chart tells me very little about B’s invoices in March. I’d need the acquisition date, the invoice dates and the rule the reviewer is applying before I could aggregate the two suppliers.

## What I’d leave in the draft

“Supplier A accounted for 32% of annual purchases. A and B together accounted for 60%. They currently share a parent. The date on which common ownership began remains unconfirmed.”

That wording gives the reviewer a specific document to request. It also leaves the judgement about excessive dependence with the reviewer. A percentage alone can’t tell us whether the borrower could switch suppliers next week.

This is a fictional example of the evidence trail I look for in a credit review. The [W3C provenance primer](https://www.w3.org/TR/prov-primer/) gives a useful vocabulary for connecting a derived figure to the records and calculation behind it.
