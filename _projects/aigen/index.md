---
layout: post
title: Generating Logic Circuits with Discrete Flow Matching
short_title: 'AIGen: Circuit Generation'
permalink: /projects/aigen/
category: Generative ML & Digital Design
discipline: Software & ML
card_order: -25
animation: circuit
featured: true
year: 2026
period: Oct–Dec 2026
project_status: Completed
github: https://github.com/aryamanjadhav26/aigen-circuit-generation
report: /assets/reports/aigen-paper.pdf
report_label: Project paper (PDF)
description: A generative model that drafts a logic circuit from its truth table, followed by classical steps that make it exact and small. Three-person team project.
visitor_summary: Generating small, functionally correct logic circuits from their truth tables.
contribution: Ran a parallel study, in my own implementation, of what the generator can learn and what must be computed exactly.
question: Can a model draft a smaller circuit from its truth table?
story:
  visual: circuit
  problem: A circuit only works if every part of it is right.
  found: Edits that helped alone cancelled out together.
  decided: Generate smaller subcircuits and reuse the correct ones.
finding: Our team's pipeline needed fewer gates than the standard tool alone, and the gap grew with circuit size.
figure_caption: "Illustration: refining a circuit toward its target"
skills:
  - name: Generative model development
    application: Building a discrete flow-matching model in PyTorch that revises a whole circuit at once.
  - name: Controlled ML experiments
    application: Withholding feedback, freezing parts of circuits, and comparing against search to see what the model learned.
glance:
  - label: Input
    value: Boolean truth table
  - label: Six-input circuits
    value: 27.69 gates vs. 28.55
  - label: Trade-off
    value: Fewer gates, slightly deeper
main-image: /project-visual.svg
card_visual: /project-visual.svg
terminal_visual: true
visual_width: 960
visual_height: 360
visual_alt: A target truth table conditions the parallel refinement of an And-Inverter Graph. Exact simulation compares the circuit output with the target and supplies functional feedback.
visual_caption: Conceptual view of refining a circuit toward a target function.
---

## The question

Chip design tools shrink circuits with local rewriting rules, so they can miss better designs. Can a generative model propose a whole circuit from its truth table and give those tools a better starting point?

## How it works

1. **Draft.** The model starts from a random circuit and revises every connection over 25 steps, repairing one wire after each step.
2. **Complete.** A classical decomposition reuses the correct parts of the draft and fills in the rest, so the final circuit is always exact.
3. **Shrink.** ABC, a standard logic-synthesis tool, optimizes the result.

## Team results

Average number of AND gates over 1,000 test functions per size:

| Inputs | Our pipeline | Same ABC script alone |
| --- | ---: | ---: |
| 6 | **27.69** | 28.55 |
| 7 | **53.59** | 61.29 |
| 8 | **100.53** | 129.81 |

Our circuits were smaller than those from every standard ABC flow we tested, at the cost of slightly more depth. With up to an hour per circuit, ABC's deep search still did better on six inputs: 26.29 gates against our 27.48 on that comparison.

The model itself deserves only part of the credit. Starting the same pipeline from random circuits gave 28.12, so the learned draft closed about 35% of the gap to the best reference.

## My part

I ran a parallel study in a separate implementation to find out what the model was really learning.

- **It fills in well-defined gaps.** With the rest of the circuit fixed, it restored the two layers nearest the output in 82.5% of cases, against 6.5% for a simple wire search. For the two layers nearest the inputs, both got 0%.
- **It depends on exact feedback.** Given simulated feedback on its current circuit, it matched about 68–70% of truth-table rows. Without it, accuracy fell to about 50%, the same as guessing.
- **Good changes do not add up.** Changes that would fix 6.33 rows one at a time fixed only 0.12 when applied together.

These findings line up with the team's design: change one wire at a time, check it exactly, and leave guaranteed correctness to a classical step.

## Where I'd take it next

Working at the level of individual wires, my model levelled off at about 75% of truth-table rows on functions it had not seen. Good circuits share small, highly optimized pieces, but a model that only sees wires has to rediscover them every time.

My last experiments point to a better unit. Building circuits by splitting the function and reusing sub-circuits is always exact, and searching over how to split saved 11–14% of the gates compared with a fixed rule.

The next step is to bring that into the generator: **let the diffusion model place optimized sub-circuits as single building blocks.** Showing it circuits made from such blocks is not enough, because it tends to memorize them. Instead, the model would choose where a block goes and what it should compute, and a verified library would supply the gates. The model then learns decisions that can carry over to new functions, while correctness inside each block is guaranteed.

The trade-off is flexibility. A fixed library can miss unusual circuits, so I'd keep single gates available and compare against plain search, to check that the learning earns its cost.

Gate count and depth are proxies here. We did not measure silicon area or timing.
