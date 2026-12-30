---
schema_version: 1
id: "iss-2612302126240089"
slug: "the-command-palette-opened-from-the"
severity: "minor"
category: "bug"
source: "impl-review"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/command-palette.ts"
remedy: "Return the keyboard to the pane that opened the palette, and move it to the text when the tree it was in is hidden"
resolution: "the overlay's own return of the keyboard stands, and hiding the sidebar hands the keyboard to the text whichever way it was asked"
impact: fix
---

The command palette opened from the sidebar sends the keyboard to the text on C-g, and leaves it in the hidden tree when the command run hides the sidebar
