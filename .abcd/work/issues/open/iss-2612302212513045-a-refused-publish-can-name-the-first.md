---
schema_version: 1
id: "iss-2612302212513045"
slug: "a-refused-publish-can-name-the-first"
severity: "minor"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/parse.ts"
remedy: "Count the source lines of a run from the source and not from its tokens"
---

A refused publish can name the first line of the paragraph, or a line too early, where the mark sits in an inline note or a caption, or after a code span that wraps
