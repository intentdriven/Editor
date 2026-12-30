---
schema_version: 1
id: "iss-2612302126240882"
slug: "a-variant-mark-is-ignored-on-a-table"
severity: "major"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/parse.ts"
remedy: "Read the mark on every node the parser builds, keep what a caption and a source list came from, and filter them with the rest"
resolution: "the parser reads the mark on every node, nested runs included, and the one filter covers captions, cells, items and video sources"
impact: fix
---

A variant mark is ignored on a table caption, inside a picture's caption or an inline note, on a heading, picture or other block, on a list item or table cell, and inside a video block, so the text or file reaches another audience's published page
