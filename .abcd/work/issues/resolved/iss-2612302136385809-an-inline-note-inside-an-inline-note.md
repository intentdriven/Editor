---
schema_version: 1
id: "iss-2612302136385809"
slug: "an-inline-note-inside-an-inline-note"
severity: "minor"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/core/parse.ts"
remedy: "Give each note its own number, so the inner note is kept and the parse ends"
resolution: "an inline note takes its number before what it holds is read, so an inner note has one of its own"
impact: fix
---

An inline note inside an inline note makes the parser call itself until it runs out of stack, because the notes plugin gives both notes one number
