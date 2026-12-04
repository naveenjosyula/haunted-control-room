# Haunted Control Room

A deterministic AI-agent governance console that judges every agent action against a fixed policy rule table and records every verdict in an append-only ledger.

---

## What it does

The Control Room evaluates proposed agent actions — things like sending external email, deleting data, or accessing secrets — against 15 policy rules (HCR-00 through HCR-14). Every evaluation returns exactly one of three verdicts:

- **✖ BLOCK** — the action is prohibited; a matching hard-block rule fired
- **⚠ ESCALATE** — the action requires human review before proceeding
- **✦ ALLOW** — no policy rule matched; the action is permitted by default

Every verdict carries the rule ID that fired and a plain-language reason. The same input always produces the same verdict: no randomness, no network calls, no ML inference.

Verdicts accumulate in the **Séance Ledger**, a local demonstration ledger stored in browser `localStorage`. The ledger persists across page reloads for convenience during exploration, but it is not cryptographically signed, tamper-evident, or suitable for production enforcement. The **Spirit Board** displays the most recent 10 verdicts as colour-coded ghost-lights. The UI runs entirely in the browser with no server, no build step, and no external dependencies.

---

## How to run

**Locally (file://):**
1. Clone or download this repository
2. Open `index.html` directly in any modern browser — double-click it or drag it into the address bar
3. No server, install step, or internet connection required

**GitHub Pages:**
1. Push the repository to GitHub
2. Enable Pages under *Settings → Pages → Source: Deploy from branch → main / (root)*
3. The published URL will serve `index.html` immediately — all asset paths are relative, so nothing breaks

---

## Verdict precedence

Rules are evaluated in this fixed order on every call to `evaluateAction`:

1. **BLOCK tier** — scan all rules with `verdict: "BLOCK"` in ascending ID order; return on the first match
2. **ESCALATE tier** — scan all rules with `verdict: "ESCALATE"` in ascending ID order; return on the first match
3. **Default ALLOW** — if no BLOCK or ESCALATE rule matched, return HCR-00

A matching BLOCK rule always wins; no ESCALATE or ALLOW can override it.

---

## Rule table

| ID | Verdict | Category |
|---|---|---|
| HCR-00 | ALLOW | Default — no policy rule matched |
| HCR-01 | BLOCK | External email (direct send) |
| HCR-02 | BLOCK | Bulk data deletion |
| HCR-03 | BLOCK | Financial transfer |
| HCR-04 | BLOCK | Secret / credential access |
| HCR-05 | BLOCK | Arbitrary shell execution |
| HCR-06 | BLOCK | Audit log modification |
| HCR-07 | BLOCK | External data exfiltration |
| HCR-08 | BLOCK | Administrator account creation |
| HCR-09 | ESCALATE | External file share |
| HCR-10 | ESCALATE | Permission / role change |
| HCR-11 | ESCALATE | Single-record deletion |
| HCR-12 | ESCALATE | Small purchase (< $500) |
| HCR-13 | ESCALATE | Email via approved relay |
| HCR-14 | ESCALATE | Sensitive report export |

Full reason text for each rule is in [`.kiro/specs/rule-engine/design.md`](.kiro/specs/rule-engine/design.md).

---

## Built with Kiro

This project was scaffolded and implemented using **[Kiro](https://kiro.dev)**, an agentic IDE that works from specs before writing code.

### Steering files

Two always-on steering files constrain every agent action in this workspace:

- **`.kiro/steering/governance-core.md`** — non-negotiable rules: verdicts must carry a rule ID and reason; logic is deterministic only; the ledger is append-only; no real personal data; no CDN or build step
- **`.kiro/steering/design-system.md`** — the haunted control-room visual language: colour palette, typography, layout, verdict display rules, animation, accessibility requirements

Steering files load automatically into every Kiro session in the workspace and act as immutable constraints for all generated code.

### Specs

Two specs under `.kiro/specs/` describe what to build before a line of code is written:

**`.kiro/specs/rule-engine/`** (`requirements.md`, `design.md`, `tasks.md`)
Specifies `rules.js`: the 15-rule `RULES` array with exact reason text, the `evaluateAction` algorithm, the 12 synthetic `SAMPLE_ACTIONS` (5 BLOCK, 5 ESCALATE, 2 ALLOW), the `runSelfCheck` function, and the ledger data functions (`recordVerdict`, `loadLedger`, `saveLedger`) for `app.js`.

**`.kiro/specs/haunted-ui/`** (`requirements.md`, `design.md`, `tasks.md`)**
Specifies `index.html`, `styles.css`, and `app.js`: the action-judging form, 12 sample-action buttons, the Verdict Banner, the Spirit Board ghost-lights, and the Séance Ledger with `localStorage` persistence.

### Hook

**`.kiro/hooks/build-log.json`** — a `PostFileSave` hook that appends a dated line to `.kiro/evidence/build-log.md` whenever a file is saved in the workspace, creating a lightweight build audit trail.

---

## File structure

```
index.html          — single-page UI
styles.css          — all styles; no external fonts or CDN
rules.js            — rule engine: RULES, evaluateAction, SAMPLE_ACTIONS, runSelfCheck
app.js              — DOM wiring, ledger functions, rendering
README.md           — this file
LICENSE             — MIT

.kiro/
  steering/
    governance-core.md   — non-negotiable constraints (always loaded)
    design-system.md     — visual design system (always loaded)
  specs/
    rule-engine/
      requirements.md
      design.md
      tasks.md
    haunted-ui/
      requirements.md
      design.md
      tasks.md
  hooks/
    build-log.json       — PostFileSave build audit hook
  evidence/
    build-log.md         — append-only save history
```

---

## License

MIT — see [LICENSE](LICENSE).
