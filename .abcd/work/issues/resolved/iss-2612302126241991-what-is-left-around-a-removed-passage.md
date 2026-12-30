---
schema_version: 1
id: "iss-2612302126241991"
slug: "what-is-left-around-a-removed-passage"
severity: "minor"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/variant.ts"
remedy: "Drop each with the passage it belongs to, and take the window's title from the filtered chapter"
resolution: "an empty heading, Part or list, an easter egg without its marker and a marked title go with the passage they belong to"
impact: fix
---

What is left around a removed passage still names it: a Part with no headings left, the picture and source of an easter egg whose marker went, the presentation window's title, and an empty heading with an empty contents link
