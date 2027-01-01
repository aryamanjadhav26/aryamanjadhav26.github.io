---
layout: post
title: Cache and DRAM Performance Modeling
permalink: /projects/cache-dram-performance-modeling/
category: Performance modeling
discipline: Computer Architecture
card_order: -44
period: Fall 2025
featured: true
project_status: Completed coursework
animation: memory-hierarchy
github: https://github.com/aryamanjadhav26/cpu-microarchitecture-performance-modeling
description: A trace-driven C++ memory-system study of DRAM page policy and shared L2 cache partitioning for Georgia Tech ECE 6100.
visitor_summary: A memory-system simulation comparing cache allocation and DRAM policies across single- and dual-core workloads.
contribution: Extended the course simulator with cache and DRAM timing logic and static and utility-based L2 way partitioning.
question: Do fewer cache misses mean a faster finish?
finding: The cache split with the fewest misses took the longest to finish.
evidence:
  title: "Extra run time over the fastest way to split the cache"
  bars:
    - { label: "4 / 12 split", value: 0, display: "fastest" }
    - { label: "Shared", value: 2.8, display: "+2.8%" }
    - { label: "8 / 8 split", value: 5.4, display: "+5.4%" }
    - { label: "12 / 4, fewest misses", value: 10.2, display: "+10.2%", lead: true }
skills:
  - name: Memory hierarchy modeling
    application: Modeled cache hits and misses, dirty writebacks, and DRAM row access timing in C++.
  - name: Multicore performance analysis
    application: Compared aggregate cache misses, per-core instructions per cycle, and time for both workloads to finish.
---

## Modeling the memory hierarchy

I extended a course simulator with private L1 instruction and data caches, a shared L2 cache, and DRAM timing. I compared fixed-latency, closed-page, and open-page DRAM configurations. For dual-core workloads, I compared shared least-recently-used replacement with static and dynamic allocation of the 16 L2 ways. The dynamic policy sampled 32 sets per core to estimate how many misses each possible allocation would save.

## Cache misses and completion time

I ran `bzip2` and `lbm` together for 100 million instructions per core. In the table, each static split lists the number of ways assigned to `bzip2` first. Elapsed cycles measure the time until both workloads finish.

| L2 allocation | L2 read miss rate | Elapsed cycles |
| --- | ---: | ---: |
| Shared LRU | 55.48% | 166,687,531 |
| Static 4 / 12 | 55.78% | 162,113,281 |
| Static 8 / 8 | 53.43% | 170,888,731 |
| Static 12 / 4 | 52.34% | 178,579,771 |

The **12 / 4 split had the lowest L2 read miss rate**, but `lbm` slowed enough that the pair took about **10.2% more simulated cycles** than with the fastest split, 4 / 12.

This is why I'd change what the dynamic policy optimizes. Minimizing total misses is not the same as finishing sooner, so I'd weight each saved miss by the stall time it costs that core.

## DRAM page policy

On the single-core `libq` trace, open-page DRAM reduced average read service time from **100.0 to 79.4 simulated cycles**, while the L2 read miss rate stayed at 100%. On `lbm`, open-page DRAM raised average read service time to **131.3 cycles** and lowered instructions per cycle from 0.642 to 0.620. The same page policy had different effects on the two access patterns even though it left the cache miss rates unchanged.

## Related work

My [CPU pipeline performance modeling study]({{ '/projects/cpu-performance-modeling/' | relative_url }}) covers the instruction mix, forwarding, branch prediction, and scheduling experiments from the same course.
