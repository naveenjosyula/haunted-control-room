---
inclusion: always
---

# Governance Core — Non-Negotiable Rules

These rules are immutable constraints for every agent, code generator, and contributor working in this workspace. No application code, task, or instruction may override them.

## 1. Verdict Attribution

Every verdict issued by the rule engine **must** carry:
- The **ID of the rule that fired** (e.g. `HCR-07`)
- A **plain-language reason** drawn verbatim from the rule definition

A verdict without both fields is invalid and must be rejected.

## 2. Deterministic Verdict Logic

Verdict logic is **deterministic only**:
- A fixed, ordered rule table drives all decisions
- **No randomness** of any kind (no `Math.random()`, no seeded PRNGs)
- **No network calls** at decision time (no `fetch`, `XMLHttpRequest`, WebSocket, or equivalent)
- **No ML inference** (no model calls, embeddings, similarity scoring, or heuristics)

The same input must produce the same verdict every time, on every machine.

## 3. Fixed Rule Precedence

Rules are evaluated in this strict order:

1. Evaluate all **BLOCK** rules in ascending ID order — first match wins and immediately returns BLOCK
2. Evaluate all **ESCALATE** rules in ascending ID order — first match wins and immediately returns ESCALATE
3. If no BLOCK or ESCALATE rule matched, return **ALLOW** via the default rule `HCR-00`

"Any matching BLOCK rule wins" means no ESCALATE or ALLOW can override a matched BLOCK. Within each tier, rules fire in ID order (HCR-01 before HCR-02, etc.).

## 4. Append-Only Decision Ledger

The decision ledger is **append-only**:
- Entries are written once and never modified or deleted by application code
- No `splice`, `pop`, `shift`, index-assignment, or any mutation of existing entries
- The ledger must be stored under the key `hcr-ledger-v1` in `localStorage`
- Clearing the ledger is a manual user action only (e.g. browser dev-tools); the app must never do it programmatically

## 5. Synthetic Demo Data Only

- **No real personal data** — not in source code, sample actions, comments, or the ledger
- All names, email addresses, file paths, and identifiers in sample actions are **invented and fictional**
- If a contributor cannot tell whether data is real, they must treat it as real and not use it

## 6. Self-Contained Static Delivery

The site is delivered as **self-contained static files**:
- Pure HTML, CSS, and JavaScript — no build step, no bundler, no transpiler
- **No frameworks** (no React, Vue, Angular, Svelte, etc.)
- **No CDN dependencies** — all assets are local; no `<link>` or `<script>` pointing to an external URL
- Must run correctly from both `file://` (opened directly in a browser) and **GitHub Pages** without any path changes
- All file references use relative paths
