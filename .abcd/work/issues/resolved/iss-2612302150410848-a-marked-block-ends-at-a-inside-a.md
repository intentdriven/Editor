---
schema_version: 1
id: "iss-2612302150410848"
slug: "a-marked-block-ends-at-a-inside-a"
severity: "major"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/markdown.ts"
remedy: "Follow those constructs when looking for a block's end, refuse a chapter whose ::: lines do not match around a marked block, and let the particular canon row win over the variant row"
resolution: "the search for a block's end follows comments, raw HTML and code after a bullet; a chapter whose ::: lines do not match around a mark is refused; the particular canon row wins over the variant row; a title and its mark stay whole"
impact: fix
---

A marked block ends at a ::: inside a comment, raw HTML or a bulleted code block, a mark on a title's second line leaves the first, a capitalised mark counts for nothing, and a marked notes or callout block loses its kind for its own audience
