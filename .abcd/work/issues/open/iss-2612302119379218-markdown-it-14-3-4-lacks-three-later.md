---
schema_version: 1
id: "iss-2612302119379218"
slug: "markdown-it-14-3-4-lacks-three-later"
severity: "minor"
category: "security"
source: "review-followup"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "package.json"
remedy: "Move to 14.5.0 or later once the release has aged, and compare the rendered output of the local documents before and after"
---

markdown-it 14.3.4 lacks three later upstream fixes for slow parsing of crafted Markdown (14.4.0, 14.4.1 and 14.5.0); no published advisory names 14.3.4
