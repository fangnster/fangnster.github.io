---
order: 3
slug: "applymentor"
group: "projects"
art: "bridge"
title: "ApplyMentor"
status: "Open source"
summary: "I built ApplyMentor for both sides of a job search. A paper or a code change gives a recruiter and an engineer something specific to talk about."
updated: "2026-12-16"
code: "https://github.com/fangnster/applymentor"
proof: "https://fangnster.github.io/applymentor/"
---

“Optimised LLM inference” leaves me with much the same problem on either side of an interview. What did the engineer change, and who noticed the difference?

For the demo, I picked a change to the way an inference server batches requests. Grouping more requests together can increase throughput. I’d want to know what happened to the person who sent a very short request at the busiest time of day.

## If I’m hiring

I can start with a merged GitHub change and see who submitted it, or find the authors of a paper on arXiv. A byline alone won’t tell me who designed the benchmark. I can save the question, the source and a follow-up date under the role. ApplyMentor drafts a first message locally and leaves it to me to send.

[Try the recruiter workspace](https://fangnster.github.io/applymentor/?lang=en#/demo-recruit/role/inference)

## If I’m applying

I can search for inference jobs and tailor my résumé to each opening. For a role where response time matters, I’d explain how I tested peak traffic and what happened to both throughput and wait times for short requests. After applying, I can track the application and practise answering that question in a mock interview.

[Try the job seeker workspace](https://fangnster.github.io/applymentor/?lang=en&case=tech#/demo/discover)

The people and roles in the demo are fictional. Install ApplyMentor locally to search real openings, papers and code. The core features work without a model API key, and your résumé can stay on your computer.
