---
layout: post
title: Command Layer for a C++ Database
permalink: /projects/database-management-system/
category: Systems Architecture
card_order: 60
animation: database
featured: false
earlier_work: true
discipline: Software & ML
visitor_summary: A design for how a small C++ database finds the right handler for each command.
contribution: Designed a command-processing layer that separates recognizing, parsing, and running a command.
year: 2024
github: https://github.com/aryamanjadhav26/cpp-database-command-layer
description: The command front end of a two-person C++17 course project, built around a chain of handlers on top of a supplied framework.
card_summary: Command handling for a small C++ database, separating recognition, parsing, and execution.
visual_alt: Diagram of a C++ DBMS pipeline from CLI input through tokenizer, command routing, execution, block storage, and table output.
glance:
  - label: Language
    value: C++17
  - label: Pattern
    value: Chain of handlers
  - label: Scope
    value: First project stage
skills:
  - name: C++ interface design
    application: Separating command recognition, parsing, and execution behind one small interface.
main-image: /project-visual.svg
---

## The question

How should a database decide which part of the program handles a command? I worked on this for the first stage of a two-person course project with Kanishka Roy.

## The design

Handlers form a chain. Each one either accepts a command or passes it on. An accepted command becomes a small statement object, which is then run and shown through a view. Adding a command means adding a handler, and parsing can be tested without running anything.

The course supplied the tokenizer, block storage, view base class, and tests. My redesign recognizes the four application commands and builds statements for them. Running them, and the database and table handlers, were outside this part.

## Looking back

A chain is more than this needs. The first keyword already identifies the command, so a table from keyword to handler would be simpler and easier to read. The chain earns its cost when several handlers might claim the same input.
