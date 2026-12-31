---
schema_version: 1
id: "iss-2612302226046015"
slug: "a-variant-mark-that-follows-only-a-stray"
severity: "minor"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/parse.ts"
remedy: "Count a paragraph or a list item as empty when its whole text is a list marker, a run of #, a lone | or an empty task box, and leave table cells and spans as they are"
---

A variant mark that follows only a stray sign, such as an empty task box, a lone | or ## with no space after it, is taken as used, so the passage below it is published to everyone without a refusal
