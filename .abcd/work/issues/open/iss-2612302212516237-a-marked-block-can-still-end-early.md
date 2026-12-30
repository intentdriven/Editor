---
schema_version: 1
id: "iss-2612302212516237"
slug: "a-marked-block-can-still-end-early"
severity: "minor"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/markdown.ts"
remedy: "Measure a list item's code from the item's own indent, and refuse a marked block holding a comment that starts mid-line and does not end there"
---

A marked block can still end early without a refusal in two rare shapes: list code that opens and closes at different indents before a code example holding :::, and a comment that starts after words and holds both a ::: and an opening fence; the first shape can also refuse a valid chapter with the wrong reason
