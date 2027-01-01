---
layout: post
title: Recognizing Seated Posture from Radar
short_title: Radar Posture Recognition
permalink: /projects/radar-posture-recognition/
category: Perception & Generalization
discipline: RF & Sensing
card_order: -10
animation: posture
featured: true
year: 2026
period: Spring 2026
project_status: Completed study
description: A five-posture radar classifier that showed why better indoor sensing has to start at detection, before any model.
visitor_summary: Recognizing seated posture from radar, and why the answer starts with detection.
contribution: Worked on the radar pipeline and point-cloud models, and traced their limits back to the detection stage.
question: Can a small radar tell how someone is sitting?
finding: The network and postures stayed the same. Changing the radar data changed the accuracy.
evidence:
  title: "Posture accuracy on people not seen in training"
  max: 100
  bars:
    - { label: "Dense radar, person 1", value: 98.5, display: "98.5%" }
    - { label: "Dense radar, person 2", value: 80.6, display: "80.6%" }
    - { label: "Small radar, average", value: 57, display: "57%", lead: true }
    - { label: "Guessing, 1 in 5", value: 20, display: "20%" }
skills:
  - name: Point-cloud classification
    application: Developing a five-class seated-posture classifier from sparse radar measurements.
  - name: Cross-environment evaluation
    application: Tracing room-dependent behavior to the information that reaches the model.
glance:
  - label: Task
    value: Five seated postures
  - label: Approach
    value: Depth-supervised point clouds
  - label: Insight
    value: Fix detection before the model
main-image: /project-visual.svg
card_visual: /project-visual.svg
terminal_visual: true
visual_width: 960
visual_height: 360
visual_alt: Radar point clouds feed a five-posture classifier, with depth-camera data available as a reference. Evaluation in a different room reveals sensitivity to clutter and multipath, motivating detector research.
visual_caption: The important outcome was a generalization question that motivated the subsequent detector and multipath study.
---

## The task

Can a small radar tell whether someone is sitting straight or leaning forward, back, left or right? Radar keeps working in the dark and does not record a face, which makes it appealing for a desk or a car seat.

## The approach

1. **Capture.** A radar and a depth camera watch the same person. The radar gives a sparse 3D point cloud with speed and signal strength.
2. **Supervise.** Body pose estimated from the depth camera shows where the person is, so radar points can be labeled as body or background without marking them by hand.
3. **Segment.** A PointNet++ network, which learns directly from 3D points, separates the body from the room.
4. **Classify.** One second of body points is combined, centered, and assigned to one of the five postures.

We also recorded a denser four-chip radar alongside the small one, and used a model trained on the dense data to guide the small-radar model.

## The clue

A model trained on the dense radar reached 98.5% and 80.6% on two people held out of training. The same model on the small radar did no better than guessing. Training directly for the small radar helped, but accuracy on unseen people still averaged 57% and varied from person to person.

The network and the postures had not changed. What changed was the data reaching the network, which pointed at the sensing and not the classifier.

## The argument: detection comes first

- **Masking.** Indoors, strong reflections raise the detection threshold around them, so weaker returns from shoulders and arms disappear. The detector has to be sensitive enough to keep them.
- **Doppler collapse.** A seated person barely moves. Finer speed resolution needs more radar pulses per frame, and so more computing. At coarse resolution, the body and the still room share the same speed bin. Any later stage must therefore be cheap, to leave room for those pulses.
- **Ghosts.** A sensitive detector also admits copies of the person bounced off walls, and they change with every room. Removing them needs motion and context, not a higher threshold.

I did not measure how much each effect contributed. Together they set the design: a classifier cannot recover points that were never detected, so keep the weak returns first and clean up afterwards.

## Where it led

That design became my [radar research]({{ '/projects/indoor-sensing-research/' | relative_url }}): sensitive detection, followed by a lightweight learned filter that removes the ghosts.
