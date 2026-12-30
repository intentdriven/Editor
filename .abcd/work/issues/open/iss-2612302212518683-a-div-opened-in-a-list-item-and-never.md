---
schema_version: 1
id: "iss-2612302212518683"
slug: "a-div-opened-in-a-list-item-and-never"
severity: "major"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/markdown.ts"
remedy: "End such a div with its list item and go on reading after it"
---

A div opened in a list item and never closed drops the rest of the chapter from every page without a word
