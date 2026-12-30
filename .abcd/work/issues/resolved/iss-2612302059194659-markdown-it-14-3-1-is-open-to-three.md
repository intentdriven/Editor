---
schema_version: 1
id: "iss-2612302059194659"
slug: "markdown-it-14-3-1-is-open-to-three"
severity: "major"
category: "security"
source: "agent-finding"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "package.json"
remedy: "update markdown-it past 14.3.2"
resolution: "markdown-it is 14.3.4, and npm audit finds nothing in what the app ships"
impact: fix
---

markdown-it 14.3.1 is open to three denial-of-service advisories: a crafted document takes quadratic time to parse or render (GHSA-r7fv-28h4-cvq7, GHSA-vfgh-jcmw-g37q, GHSA-gfr2-rv44-r23c)
