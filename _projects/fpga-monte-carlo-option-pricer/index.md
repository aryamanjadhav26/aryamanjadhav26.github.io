---
layout: post
title: Monte Carlo Asian Option Pricer on FPGA
permalink: /projects/fpga-monte-carlo-option-pricer/
category: FPGA Acceleration
card_order: -30
animation: pipeline
featured: true
discipline: Hardware
short_title: FPGA Monte Carlo Option Pricer
visitor_summary: A streaming FPGA accelerator for Monte Carlo option pricing.
contribution: Designed the streaming HLS kernel and optimized the simulation stages.
question: How fast can an FPGA price an option by simulation?
story:
  visual: pipeline
  problem: Each time step depends on the last, so a single price path stalls the pipeline.
  found: The paths are independent, so running many in parallel hides that dependency.
  decided: Interleave 64 paths through a five-stage streaming pipeline, for a calculated 2,950× speedup over my sequential baseline.
finding: The streaming redesign reached a calculated 2,950× speedup over my own sequential baseline.
figure_caption: "Illustration: five stages running at once"
year: 2026
period: Feb–Apr 2026
project_status: Completed build
github: https://github.com/aryamanjadhav26/fpga-monte-carlo-option-pricer
description: Vitis HLS Monte Carlo Asian option pricer that computes price, delta, gamma, and vega in a five-stage streaming pipeline synthesized as one FPGA kernel.
card_summary: Five-stage HLS dataflow design for Asian-option price and Greeks, with a Taylor approximation that shares one exponential across base and volatility-bumped paths.
visual_alt: Diagram of a five-stage HLS dataflow pipeline on FPGA. Seeds stream into a xorshift PRNG, a Box-Muller transform with cosine LUT, GBM path simulation across 64 paths × 64 timesteps, and a payoff-reduction stage that emits price, delta, gamma, and vega.
glance:
  - label: RTL co-simulation
    value: Pass · 1,646 cycles
  - label: Routed timing
    value: Met 3.5 ns constraint
  - label: Pipeline
    value: 5 dataflow stages
skills:
  - name: HLS dataflow design
    application: Building a five-stage C++ streaming kernel with concurrent stages in Vitis HLS.
  - name: Hardware resource optimization
    application: Partitioning arrays, duplicating lookup tables, and sharing exponential computation across simulation paths.
  - name: Hardware performance analysis
    application: Evaluating RTL co-simulation cycles, resource use, and routed timing together.
main-image: /project-visual.svg
---

## Overview

Vitis HLS implementation of a Monte Carlo pricer for Asian options, simulating 64 paths × 64 timesteps under geometric Brownian motion to compute the option price and three Greeks: delta, gamma, and vega. The design synthesizes as one top-level FPGA kernel.

## Architecture

The design is a five-stage `#pragma HLS DATAFLOW` pipeline, with stages running concurrently and communicating through `hls::stream` channels.

- Seed load streams per-path PRNG seeds into the pipeline.
- Xorshift PRNG generates uniform random pairs, eight paths bundled per cycle.
- Box-Muller transform converts uniforms to standard normals; the cosine half is replaced with a 2048-entry LUT, duplicated across lanes to give each unrolled iteration its own read port.
- GBM path simulation propagates each path forward under geometric Brownian motion. To compute vega, the pricer needs paths under base, bumped-up, and bumped-down volatilities. A naive implementation calls `expf` three times per step; this design uses a first-order Taylor expansion around the base drift so a single `expf` covers all three.
- Payoff reduction averages each path, computes the discounted Asian-call payoff under base / S +/- Delta S / sigma +/- Delta sigma shocks, and folds the results into price, delta, gamma, and vega via finite differences.

## Optimizations

- `#pragma HLS DATAFLOW` for inter-kernel concurrency.
- `II=1` pipelining on the critical inner loops; `frp` style on the PRNG and Box-Muller stages.
- Cyclic array partitioning with factor 4-8 for parallel BRAM access.
- Bit-width-minimized loop counters, including `ap_uint<7>` and `ap_uint<10>`, to keep the synthesized control logic tight.
- Cosine LUT duplicated into per-lane ROMs to eliminate read-port contention under unroll.
- Constant folding of all drift and volatility coefficients at compile time.
- First-order Taylor approximation on the vol-bumped paths to share one `expf` across base, up, and down, the single largest cycle saving in the design.

## How the design evolved

| Version | Cycles | Clock after routing | Time |
| --- | ---: | ---: | ---: |
| Sequential baseline | 1,838,622 | 7.788 ns | 14.32 ms |
| Pipelined loop | 135,203 | 9.933 ns | 1.34 ms |
| Streaming, submitted | 1,650 | 2.688 ns | 4.44 µs |
| Streaming, last saved build | 1,646 | 2.949 ns | 4.85 µs |

The baseline is my own unoptimized sequential kernel on the same FPGA, so the calculated 2,950× speedup of the last saved build measures the redesign, not an advantage over a CPU. The last build saves four cycles but runs about 9% slower, because its clock is slower.

These are RTL co-simulation and place-and-route results. The design was not run on a board.

## Looking back

The path stage sets the pace at 1,242 cycles, while the random-number stage finishes in 668 and waits. Doubling its lanes would help most, but the design already uses 284 of 360 DSP blocks. I would move the path update to fixed point first and spend the saved multipliers on more lanes. Sixty-four paths are also too few for a usable price, so I would add variance reduction before adding paths.

## Tech Stack

Vitis HLS, C++, `ap_fixed<32,16>` and `ap_fixed<48,24>` for I/O and accumulators, `hls::stream`, `cmath` (`logf`, `sqrtf`, `expf`), and TCL synthesis flow.
