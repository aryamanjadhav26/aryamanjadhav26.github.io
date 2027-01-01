---
layout: post
title: ANDOR-9 8-bit Processor Design
permalink: /projects/cse-141l-project/
category: Computer Architecture
card_order: 40
animation: processor
featured: true
earlier_work: true
discipline: Computer Architecture
short_title: ANDOR-9 processor
visitor_summary: An 8-bit processor, a custom instruction set, and an assembler to program it.
contribution: Designed the instruction set and SystemVerilog processor, and built the Python assembler.
question: Can a tiny instruction set do 16-bit math on an 8-bit processor?
finding: Half the instructions in one conversion program were overhead. Only five did addition.
evidence:
  title: "What 209 instructions did in the integer-to-float program"
  bars:
    - { label: "Shift, step, load", value: 105, display: "105", lead: true }
    - { label: "Add", value: 5, display: "5" }
    - { label: "Everything else", value: 99, display: "99" }
year: 2025
github: https://github.com/aryamanjadhav26/andor9-8bit-processor
description: Designed a SystemVerilog load-store processor and assembler around a 9-bit ISA and 8-bit datapath, with multi-byte conversion routines for a custom 16-bit floating representation.
card_summary: Compact SystemVerilog processor and assembler built around a 15-operation ISA, eight registers, and multi-byte arithmetic on an 8-bit datapath.
visual_alt: Diagram of an 8-bit CPU instruction flow showing fetch, decode, execute, writeback, registers, and verification waveforms.
glance:
  - label: ISA
    value: 15 ops
  - label: Datapath
    value: 8-bit CPU
  - label: Challenge
    value: Multi-byte arithmetic
skills:
  - name: RTL design and verification
    application: Building an 8-bit SystemVerilog datapath with block-level and processor-level testbenches.
  - name: Instruction-set design
    application: Fitting arithmetic, memory, and control flow into a 9-bit encoding with 15 operations.
  - name: Assembler development
    application: Implementing instruction encoding, macros, labels, and ROM generation in Python.
main-image: /project-visual.svg
---

## The question

Can a very small, general instruction set handle 16-bit number conversion on an 8-bit processor? Building ANDOR-9 convinced me of the opposite approach: when the workload is fixed, specialize the instruction set.

## The design

I followed the RISC idea of few, simple, regular instructions. Each one is 9 bits: 3 for the operation and 6 for operands. That gives 15 operations, eight registers, and jumps that reach 32 instructions back or 31 forward. A custom Python assembler handles labels, larger constants, and program images.

## What the small instruction set cost

**Most of the program was not doing the math.** In the 209-instruction integer-to-float program, 105 instructions are shifts, increments or constant loads. Five are additions. Building the constant 63 takes 11 instructions.

**The carry was out of reach.** The hardware computes a carry, but no instruction can add with it or branch on it. Every 16-bit operation had to work around that.

**Long programs strained the addressing.** A jump reaches about 32 instructions, while the conversion programs run to 100 and 209. I moved from absolute to relative jumps and gave each program its own memory image.

**Float addition showed what was missing.** While planning it I kept reaching for an OR, direct memory addresses and the carry flag. Those are the instructions this workload wanted.

## What I'd build instead

Every cost above has the same cause: the data is 16 bits wide and no instruction knows it. The workload was known in advance, so the hardware can. `NOP` occupies eight encodings and needs one. The other seven could add, negate and shift a register pair, count its leading zeros, skip on carry, and load a full constant. The 8-bit adder stays, and a pair operation runs it twice.

The processor becomes less general and its control less uniform. In return, programs shrink, jumps come back in range, and the hardest logic moves from hand-written assembly into hardware that is tested once.

## How I'd evaluate the redesign

I'd run the same programs on both versions, compare instruction and cycle counts, then synthesize both to check that the added logic does not slow the clock enough to cancel the gain. The redesign is a proposal; I have not built it.

## Verification

Testbenches cover each block and the full processor, and a saved log shows a test program running to completion. This was submitted as a two-person course project.
