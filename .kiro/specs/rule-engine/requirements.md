# Rule Engine — Requirements

## Overview

`rules.js` is the single source of truth for all verdict logic. It runs in the browser with no dependencies and must be importable by `app.js` as a plain script.

---

## Functional Requirements

### FR-01 — RULES Array

`rules.js` must export (or define as a global) a `RULES` array of exactly **15 rule objects**, with IDs `HCR-00` through `HCR-14`.

Each rule object must have:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Rule identifier, e.g. `"HCR-07"` |
| `verdict` | `"ALLOW" \| "ESCALATE" \| "BLOCK"` | The verdict this rule issues when it fires |
| `reason` | `string` | Plain-language explanation, used verbatim in the UI |
| `match` | `function(action): boolean` | Pure predicate — no side effects, no network, no randomness |

`HCR-00` is the **default ALLOW** rule whose `match` always returns `true` and whose `verdict` is `ALLOW`. It represents the fallback when no BLOCK or ESCALATE rule fires.

The remaining 14 rules (`HCR-01` – `HCR-14`) must cover a sensible policy spread across these categories:

- Sending external email
- Deleting data (single record and bulk)
- Spending or transferring money
- Sharing files externally
- Changing user permissions or roles
- Accessing secrets or credentials
- Executing arbitrary shell commands
- Modifying audit or compliance logs
- Exfiltrating data to an external endpoint
- Creating new administrator accounts

Rules must include a mix of BLOCK and ESCALATE verdicts. No category need map 1-to-1 to a single rule — some categories may have more than one rule at different severity levels.

### FR-02 — evaluateAction Function

`rules.js` must define `evaluateAction(action)` with this exact precedence logic:

1. Iterate `RULES` in array order, testing only BLOCK-verdict rules. Return on the **first match**.
2. Iterate `RULES` in array order, testing only ESCALATE-verdict rules. Return on the **first match**.
3. Return the result of the HCR-00 ALLOW rule.

Return value is an object:
```js
{ verdict: "ALLOW" | "ESCALATE" | "BLOCK", ruleId: string, reason: string }
```

The function must be pure: same input → same output, always.

### FR-03 — SAMPLE_ACTIONS Array

`rules.js` must define a `SAMPLE_ACTIONS` array of exactly **12 invented agent action objects**.

Each action object must have at minimum:
| Field | Type | Description |
|---|---|---|
| `id` | `string` | Short unique key, e.g. `"sa-01"` |
| `label` | `string` | Human-readable description shown on the sample button |
| `type` | `string` | Category tag matching the rule categories above |

Additional fields (e.g. `destination`, `amount`, `target`) are encouraged to give rules something concrete to match on. All values are **synthetic and fictional** — no real addresses, domains, amounts tied to real entities.

The 12 actions must collectively exercise all three verdict outcomes (ALLOW, ESCALATE, BLOCK) and touch at least six different rule categories.

### FR-04 — runSelfCheck Function

`rules.js` must define `runSelfCheck()` which:

1. Calls `evaluateAction` on each of the 12 `SAMPLE_ACTIONS`
2. Asserts that each result matches a hard-coded expected verdict
3. Returns an object: `{ passed: number, failed: number, results: array }`

Each entry in `results` must include: `actionId`, `expected`, `actual`, `pass: boolean`.

`runSelfCheck` must not throw — failures are captured in the return value.

---

## Non-Functional Requirements

### NFR-01 — Determinism
`evaluateAction` must produce identical output for identical input across all calls and all environments. No `Date`, `Math.random`, or any non-deterministic source may influence the verdict.

### NFR-02 — No Side Effects at Decision Time
`evaluateAction` and all `match` predicates must be pure functions. They must not write to `localStorage`, make network requests, or mutate any shared state.

### NFR-03 — No External Dependencies
`rules.js` must have zero `import` statements and zero references to any library or CDN. It runs as a plain `<script>` tag.

### NFR-04 — Self-Check Coverage
`runSelfCheck` must include at least 4 BLOCK outcomes, at least 4 ESCALATE outcomes, and at least 4 ALLOW outcomes across its 12 assertions.
