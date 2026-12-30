---
schema_version: 1
id: "iss-2612302141007507"
slug: "a-footnote-that-refers-to-itself-or-two"
severity: "minor"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/render/article.ts"
remedy: "Render a note's own mark without its body while that note is being rendered"
---

A footnote that refers to itself, or two that refer to each other, make the article renderer call itself until it runs out of stack, so the preview and a publish fail
