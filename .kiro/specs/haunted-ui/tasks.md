# Haunted UI — Tasks

## Task List

- [ ] **UI-01** Create `index.html` with the page structure from design.md (header, five `<section>` elements, footer); load `styles.css`, `rules.js`, and `app.js` via relative `<link>` / `<script>` tags; no inline styles, no inline scripts.
- [ ] **UI-02** Create `styles.css`: declare all CSS custom properties from design-system.md at `:root`; set base typography (serif headings, sans body, mono for rule IDs/ledger); set page background to `--bg-base`; apply single-column layout centred at max `680px`; add `1rem` body padding (mobile), `2rem` at `min-width: 600px`.
- [ ] **UI-03** Add lamp-flicker keyframe and `.flicker` class to `styles.css`; wrap the animation rule in `@media (prefers-reduced-motion: no-preference)`; apply `.flicker` to the `<h1>` in `index.html`.
- [ ] **UI-04** Style the verdict banner in `styles.css`: idle, allow, escalate, and block states with correct background tints and border colours from design.md; ensure `.verdict-word` and `.verdict-icon` carry the verdict colour class.
- [ ] **UI-05** Style the Spirit Board ghost-lights in `styles.css` using the `.ghost-light--*` classes from design.md; size 16 × 16 px circles with 4 px margin; empty slots show `--bg-raised` fill with a muted border.
- [ ] **UI-06** Style the Séance Ledger table in `styles.css`: full width, monospace rule-ID column, verdict column using verdict colour classes, truncated reason column; scrollable wrapper with `max-height` and `overflow-y: auto`.
- [ ] **UI-07** Add focus outline rule to `styles.css`: `*:focus-visible { outline: 2px solid var(--accent-violet); outline-offset: 3px; }` and ensure no `outline: none` exists without a compliant replacement.
- [ ] **UI-08** Create `app.js`: implement `loadLedger()`, `saveLedger()`, and `recordVerdict()` exactly per rule-engine design.md spec.
- [ ] **UI-09** In `app.js` `DOMContentLoaded` handler: call `runSelfCheck()` and log the result; populate the `#action-type` select from `SAMPLE_ACTIONS`; inject the 12 sample-action buttons into `#sample-buttons`; call `renderLedger()` and `renderSpiritBoard()`.
- [ ] **UI-10** Implement `renderVerdict(result, actionLabel)` in `app.js` per design.md: swap modifier classes on `#verdict-banner`, set icon, word, rule ID, and reason text.
- [ ] **UI-11** Implement `renderSpiritBoard(ledger)` in `app.js`: read last 10 entries, render 10 ghost-light divs (filled or empty), each with correct `aria-label`.
- [ ] **UI-12** Implement `renderLedger()` in `app.js`: load ledger, clear `#ledger-body`, render one `<tr>` per entry (oldest first), truncate reason at 80 chars, format timestamp as `HH:MM:SS`, show empty-state row when ledger has no entries.
- [ ] **UI-13** Wire the `#judge-form` submit handler in `app.js`: read `label` and `type` from the form, build an action object, call `evaluateAction`, call `recordVerdict`, call `renderVerdict`, `renderSpiritBoard`, and `renderLedger`.
- [ ] **UI-14** Wire each sample-action button's click handler: populate form fields, call `evaluateAction` on the full action object, call `recordVerdict`, `renderVerdict`, `renderSpiritBoard`, `renderLedger`.
- [ ] **UI-15** Cross-browser smoke test: open `index.html` from `file://` in Chrome, Firefox, and (if available) Safari; verify no console errors, all 12 sample buttons produce correct verdicts, the ledger persists after a page reload, and the Spirit Board reflects the last 10 entries.
- [ ] **UI-16** Responsive test: resize viewport to 360 px; verify no horizontal scroll, all buttons and form fields remain usable, the ledger table scrolls within its wrapper rather than overflowing the page.
