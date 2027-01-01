---
layout: post
title: 'STORM: Disaster Updates Without the Internet'
short_title: 'STORM: Offline Disaster Updates'
permalink: /projects/offline-disaster-information/
category: Real-Time Systems & Communications
discipline: Real-Time Systems
card_order: -20
animation: broadcast
featured: false
year: 2026
period: Fall 2026
project_status: Completed prototype
description: A simulated system that broadcasts tiny, trusted updates over a slow radio link, so shelters and fire stations can answer questions offline.
visitor_summary: Keeping disaster updates correct and current over a slow, unreliable link.
contribution: Set the problem, safety rules, and evaluation, and directed AI agents that wrote most of the code.
question: Can shelters get correct updates without the internet?
finding: Smarter scheduling got 98% of critical updates through in time, up from 79%.
evidence:
  title: "Simulated critical updates on time at the two hardest-to-reach sites"
  max: 100
  bars:
    - { label: "Simple repeats", value: 79, display: "79%" }
    - { label: "STORM", value: 98, display: "98%", lead: true }
skills:
  - name: Systems requirements analysis
    application: Reviewing AI-proposed lifecycle rules to distinguish stale, withdrawn, and confirmed information.
  - name: Simulation evaluation design
    application: Setting airtime constraints, comparison baselines, and receiver-state metrics for AI-assisted experiments.
glance:
  - label: Critical updates within 15 min
    value: 98% vs. 79%
  - label: Record size
    value: 95% fit in 24 bytes
  - label: Setting
    value: Simulation, two events
main-image: /project-visual.svg
card_visual: /project-visual.svg
terminal_visual: true
visual_width: 960
visual_height: 360
visual_alt: Official updates enter a gateway, are encoded and scheduled across a scarce broadcast link, and reach offline receivers with different packet reception. Receiver stores distinguish current, stale, and withdrawn information.
visual_caption: System concept evaluated in simulation. The contribution is update scheduling and offline information handling, not a new radio or a field-deployed disaster service.
github: https://github.com/aryamanjadhav26/storm-offline-disaster-updates
slides: /assets/slides/STORM-presentation.pptx
video: https://docs.google.com/videos/d/1CCu7SEBRKw_5_NFajD1vTobwQbe2hiQjVVpsxj-o0yg/play
---

## The problem

When a hurricane takes out phone service, people still go to shelters and fire stations and ask the same things. Is the shelter open? Is my road closed? Is the evacuation still on?

STORM puts a kiosk at each site. One connected gateway broadcasts tiny updates over a slow radio link, and each kiosk answers from what it managed to receive.

## How it works

1. **Read.** Code parses official feeds. A language model reads free-text posts at the gateway only.
2. **Pack.** Each update becomes a small typed record with a source, a time, and an expiry.
3. **Schedule.** Kiosks cannot reply, so the scheduler estimates what each one is showing and sends whatever repairs the most harm.
4. **Answer.** Code decides whether a record is current, stale, or withdrawn. Fixed sentences give the answer with its source and time.

Two rules mattered most. An expired warning is never an all-clear, and withdrawing "road closed" never means "road open".

## What I found

**Delivery worked.** In a replay of Hurricane Florence, 98% of critical updates reached the two hardest-to-reach kiosks within 15 minutes, against 79% for simply repeating messages.

**Better scheduling means better answers.** When the kiosk interprets the question correctly, 71.6% of questions at those two kiosks showed the correct update, against 59.5% with a simpler scheduler.

**That moves the design question to the screen.** I expected the radio to be the bottleneck. With delivery working well, the limit is matching the many ways people phrase a question to the ones the kiosk supports.

## Trade-offs

- **Fixed sentences instead of a chatbot.** Two small language models answered 37 and 36 of 100 questions correctly even with the right facts in hand. Templates got all 100, at the cost of sounding stiff.
- **Decline instead of guess.** The kiosk would rather say it does not know than give a wrong answer about safety, which makes it less helpful in everyday use.
- **Speed instead of certainty.** Residents' posts go out quickly and are marked unconfirmed, so early reports arrive before anyone can verify them.

## What I'd do next

Replace typing with choosing. A touch menu of topic and place would avoid the weakest step, and the scheduler's gains would finally reach the person at the screen. After that, the radio model needs a field test: everything here is simulated.
