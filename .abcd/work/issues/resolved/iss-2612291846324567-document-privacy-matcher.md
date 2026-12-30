---
schema_version: 1
id: "iss-2612291846324567"
slug: "document-privacy-matcher"
severity: "minor"
category: "bug"
source: "agent-finding"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src/local-documents.test.ts"
remedy: "Match a complete account or host name using the existing escaped pattern, retain independent path checks and report only the result."
resolution: "The privacy check matches escaped names as complete tokens and tests paths separately. Failures report only a Boolean result."
impact: internal
---

The local document privacy check treats short account names inside ordinary words and the standard viewport declaration as a leak, then prints an entire document on failure.
