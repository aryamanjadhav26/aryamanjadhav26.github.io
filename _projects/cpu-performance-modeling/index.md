---
layout: post
title: CPU Pipeline Performance Modeling
permalink: /projects/cpu-performance-modeling/
category: Performance modeling
discipline: Computer Architecture
card_order: -45
period: Fall 2025
featured: true
project_status: Completed coursework
animation: processor
github: https://github.com/aryamanjadhav26/cpu-microarchitecture-performance-modeling
description: Trace-driven C++ models of instruction mix, in-order pipelines, branch prediction, and out-of-order scheduling for Georgia Tech ECE 6100.
visitor_summary: A trace-driven CPU study of when forwarding, branch prediction, and out-of-order scheduling improve performance.
contribution: Extended the course simulators with pipeline hazard handling, a Gshare predictor, and out-of-order execution logic.
question: When does smarter instruction scheduling pay off?
home_title: Processor and memory modeling
story:
  visual: processor
  problem: One average CPI (cycles per instruction) hides how differently workloads behave.
  found: Out-of-order execution cut CPI on a workload stalled by dependencies, and left one already at peak throughput unchanged.
  decided: Evaluate each design by CPI per workload, not by one average.
finding: Out-of-order scheduling cut one program's simulated run time by 41% and left another unchanged.
figure_caption: "Illustration: instructions moving through a pipeline"
glance:
  - label: Out-of-order scheduling on mcf
    value: 41.3% fewer simulated cycles
  - label: Gshare on bzip2
    value: 43.16% to 2.03% branch mispredictions
skills:
  - name: Trace-driven performance modeling
    application: Implemented pipeline behavior in C++ and used benchmark traces to compare cycles per instruction.
  - name: Microarchitecture experimentation
    application: Varied forwarding, predictor policy, issue width, and load latency to isolate their effects.
---

## From instruction mix to pipeline timing

I started by profiling instruction traces and estimating cycles per instruction (CPI) from fixed costs for different instruction types. The pipeline model let me study what that estimate leaves out, including stalls from dependencies and the benefit of passing results directly between stages through forwarding.

On the two-wide in-order model with perfect branch prediction, enabling execute and memory forwarding lowered `mcf` CPI from **1.018 to 0.658**. I kept forwarding on for the branch prediction comparison. Replacing always-taken prediction with Gshare, which combines the branch address with 12 bits of global branch history, lowered `bzip2` mispredictions from **43.16% to 2.03%** and CPI from **0.621 to 0.515**. Both predictors recorded zero mispredictions on `libq`.

## When out-of-order scheduling helps

The out-of-order model used register renaming, operand wakeup, and a reorder buffer. Ready instructions could execute while older instructions waited on dependencies. Retirement still followed program order.

I held pipeline width at two and load latency at four cycles, then changed only the scheduling policy. Each benchmark retired 10 million instructions per run.

| Benchmark | In-order CPI | Out-of-order CPI |
| --- | ---: | ---: |
| `mcf` | 1.053 | 0.618 |
| `gcc` | 0.518 | 0.500 |
| `bzip2` | 0.511 | 0.501 |
| `libq` | 0.500 | 0.500 |

`mcf` went from **10,530,617 to 6,181,386 simulated cycles**, a **41.3% reduction**. In the same comparison, `gcc` and `bzip2` improved by a few percent, and `libq` was already at the model's two-wide throughput limit to the reported precision. The gains describe these traces and settings in simulation.

The repository has the full design and results. The course does not allow the simulator code to be published.

## Related work

I also examined how [cache allocation and DRAM policies]({{ '/projects/cache-dram-performance-modeling/' | relative_url }}) affected single- and dual-core workloads in ECE 6100.
