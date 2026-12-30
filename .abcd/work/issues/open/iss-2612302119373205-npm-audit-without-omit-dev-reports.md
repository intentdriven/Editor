---
schema_version: 1
id: "iss-2612302119373205"
slug: "npm-audit-without-omit-dev-reports"
severity: "minor"
category: "security"
source: "review-followup"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "package.json"
remedy: "Update the development tools in a change of their own and run every check"
---

npm audit without --omit=dev reports faults in development tools, two of them critical, Vite among them; none is part of the app
