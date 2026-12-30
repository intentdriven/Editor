---
schema_version: 1
id: "iss-2612302202485414"
slug: "a-div-that-opens-after-a-bullet-on-a"
severity: "minor"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/markdown.ts"
remedy: "Give the div the lines of its list item, whose indent the footnote plugin counts differently on its first line"
---

A div that opens after a bullet on a footnote's first line loses its text, on every page and without a word
