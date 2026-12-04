# Haunted UI — Requirements

## Overview

A single-page browser console — the **Control Room** — rendered by `index.html`, `styles.css`, and `app.js`. It lets a user judge agent actions through the rule engine and inspect the history. No server, no build step; runs from `file://` and GitHub Pages identically.

---

## Functional Requirements

### FR-01 — Action-Judging Form

The page must include a form with:
- A text input (or `<textarea>`) for a free-form action description, labelled "Action"
- A `type` selector (dropdown or radio group) listing every `type` value used in `SAMPLE_ACTIONS`
- A "Judge Action" submit button
- On submit: call `evaluateAction` with the form values, call `recordVerdict`, update the Verdict Banner, update the Spirit Board, re-render the Séance Ledger

### FR-02 — Sample Action Buttons

Below the form, render one button per entry in `SAMPLE_ACTIONS` (12 buttons). Clicking a button:
1. Populates the form fields with that action's `label` and `type`
2. Immediately calls `evaluateAction` on the full action object
3. Calls `recordVerdict`
4. Updates the Verdict Banner, Spirit Board, and Séance Ledger

Buttons are labelled with `action.label`.

### FR-03 — Verdict Banner

A prominent display area that shows, after every judgement:
- The verdict word (`ALLOW`, `ESCALATE`, or `BLOCK`)
- The verdict icon (`✦`, `⚠`, or `✖`)
- The rule ID that fired (e.g. `HCR-07`)
- The full plain-language reason

The banner background colour must reflect the verdict using the palette tokens from design-system.md. The verdict word and icon are always shown together — colour alone is never the sole indicator.

Before any action has been judged, the banner displays a neutral placeholder ("Awaiting first judgement…").

### FR-04 — Spirit Board Panel

A panel labelled "Spirit Board" showing the most recent **10** verdicts as ghost-lights (small filled circles, ~16 px diameter). Each ghost-light is coloured by its verdict:
- ALLOW → `--verdict-allow`
- ESCALATE → `--verdict-escalate`
- BLOCK → `--verdict-block`

Ghost-lights are ordered left-to-right, oldest to newest. Each ghost-light has an accessible `title` or `aria-label` with the verdict word and rule ID.

When fewer than 10 verdicts exist, the remaining slots are shown as dim empty circles (colour `--bg-raised`, no tooltip).

### FR-05 — Séance Ledger

A scrollable section labelled "Séance Ledger" that renders every entry in the ledger (loaded via `loadLedger()`), **newest entry at the bottom**. Each row shows:

| Column | Content |
|---|---|
| Timestamp | ISO timestamp, truncated to `HH:MM:SS` for display |
| Verdict | Verdict word + icon (colour-coded) |
| Rule | Rule ID in monospace |
| Action | `label` field of the action |
| Reason | Full reason text, truncated to ~80 characters with ellipsis if needed |

The ledger is re-rendered on every judgement and on page load. If the ledger is empty, display "No actions judged yet."

### FR-06 — Persistence Across Reloads

On page load, `app.js` calls `loadLedger()` and immediately renders the Séance Ledger with all stored entries. The Spirit Board is populated from the most recent 10 stored entries. The Verdict Banner shows its neutral placeholder until the user judges a new action in the current session.

### FR-07 — Self-Check on Load (Dev Aid)

On page load, `app.js` calls `runSelfCheck()` and logs the result to `console.info`. If `failed > 0`, it logs a `console.error` with the failing cases. No UI change is made — this is a development aid only.

---

## Non-Functional Requirements

### NFR-01 — Design System Compliance
All colours, typography, layout, animation, and component vocabulary must follow `design-system.md` exactly. No external fonts, images, or CDN assets.

### NFR-02 — Accessibility
- All interactive elements have visible focus outlines (`2px solid var(--accent-violet)`, `outline-offset: 3px`)
- Verdict displays always pair icon + word (never colour alone)
- Ghost-lights have `aria-label` or `title` attributes
- Form inputs have associated `<label>` elements

### NFR-03 — Responsive Layout
Fully usable at 360 px viewport width. No horizontal scroll. Single-column layout per design-system.md.

### NFR-04 — No Build Step / No Framework
`index.html` loads `styles.css` and `rules.js` and `app.js` via relative paths only. No bundler, no transpiler, no npm, no CDN links.

### NFR-05 — file:// Compatibility
All asset paths are relative. No absolute `/` paths. The page must open and function when double-clicked from a file manager.
