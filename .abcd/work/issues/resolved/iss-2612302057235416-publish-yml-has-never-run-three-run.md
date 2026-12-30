---
schema_version: 1
id: "iss-2612302057235416"
slug: "publish-yml-has-never-run-three-run"
severity: "minor"
category: "bug"
source: "agent-finding"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: ".github/workflows/publish.yml"
remedy: "quote the three run lines"
resolution: "the three run lines are quoted, and the file parses"
impact: internal
---

publish.yml has never run: three run lines hold a colon and a space outside quotes, so GitHub cannot parse the file and marks every push as failed
