---
schema_version: 1
id: "iss-2612302102248483"
slug: "cargo-audit-finds-14-known"
severity: "major"
category: "security"
source: "agent-finding"
found_during: "manual-capture"
origin: researcher-authored
production_mode: hand-written
found_at: "src-tauri/Cargo.lock"
remedy: "move each package to its first fixed version"
resolution: "each package is at the first version its advisories call fixed"
impact: fix
---

cargo audit finds 14 known vulnerabilities in eight locked Rust packages: cookie, rustls, rustls-webpki, serde_json, url, webpki-roots, zbus and zvariant (RUSTSEC advisories of October to December 2026)
