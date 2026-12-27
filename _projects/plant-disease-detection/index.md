---
layout: post
title: Plant Disease Detection
permalink: /projects/plant-disease-detection/
category: Applied Computer Vision
card_order: 50
animation: leaf
featured: false
earlier_work: true
discipline: Software & ML
visitor_summary: Classifying plant leaf images across 38 crop-and-disease labels with a custom neural network.
contribution: Built the PyTorch CNN, preprocessing, and training workflow.
year: 2025
github: https://github.com/aryamanjadhav26/plant-disease-cnn
description: Built a five-convolutional-layer PyTorch CNN with HSV leaf masking and training-time augmentation for 87,867 images across 38 crop-and-disease labels.
card_summary: Plant-disease classifier combining leaf masking, augmentation, adaptive tuning, and a five-layer CNN across 38 labels.
visual_alt: Diagram of a plant disease detection pipeline from leaf image through preprocessing and a five-layer CNN to a class label.
glance:
  - label: Dataset
    value: 87,867 images
  - label: Classes
    value: 38 crop-and-disease labels
  - label: Model
    value: Five-layer CNN
skills:
  - name: CNN training and regularization
    application: Training a five-layer PyTorch classifier with batch normalization, dropout, and validation-based tuning.
  - name: Image preprocessing
    application: Applying HSV leaf masking and training-only augmentation to the classification pipeline.
main-image: /project-visual.svg
---

## What it does

A five-layer convolutional network names the crop and disease in a leaf photo, across 38 labels and 87,867 images. A mask keeps only green pixels so the model looks at the leaf, and the learning rate adjusts itself from recent validation accuracy.

## Design trade-offs

- **Depth.** A three-layer network missed subtle patterns, so I went to five and used batch normalization and dropout to keep the larger model from overfitting.
- **Masking.** A green filter removes busy backgrounds cheaply, but disease is often brown or yellow. The mask should follow the leaf's shape, not its color.
- **Starting point.** Building the network from scratch taught me more. For a real tool I would start from a pretrained one, because field photos are scarce.

## What I'd do now

Start from a pretrained network, replace the color rule with a learned leaf outline, and evaluate on photos taken in the field.
