---
schema_version: 1
id: "iss-2612302136389417"
slug: "a-variant-mark-is-still-dropped-without"
severity: "major"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/parse.ts"
remedy: "Honour the mark in the positions that have one meaning, and refuse to publish a chapter that holds a mark attached to nothing"
resolution: "the parser honours a mark in every position with one meaning, lists the line of every mark it did not take, and a publish or export refuses a chapter that has one"
impact: fix
---

A variant mark is still dropped without a word after a picture and a space, after a div's class word, below a footnote, a heading, a code block or a table, and in near-miss spellings; and a note or egg used only in a removed passage leaves its picture and source behind
