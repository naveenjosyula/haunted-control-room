# Rule Engine — Tasks

## Task List

- [ ] **RE-01** Create `rules.js` file with the global `RULES` array of 15 rule objects (HCR-00 through HCR-14), each with `id`, `verdict`, `reason` (verbatim from design.md), and `match` predicate exactly as specified in the design.
- [ ] **RE-02** Implement `evaluateAction(action)` in `rules.js` with the two-pass BLOCK → ESCALATE → ALLOW precedence algorithm defined in design.md; function must be pure and return `{ verdict, ruleId, reason }`.
- [ ] **RE-03** Define `SAMPLE_ACTIONS` array of 12 synthetic action objects in `rules.js`, matching the IDs, labels, types, and extra fields in the design; all values must be fictional.
- [ ] **RE-04** Implement `runSelfCheck()` in `rules.js`; it must call `evaluateAction` on each sample action, compare against the hard-coded expected verdicts from design.md, and return `{ passed, failed, results }` without throwing.
- [ ] **RE-05** Verify `runSelfCheck` coverage: at least 4 BLOCK, 4 ESCALATE, and 4 ALLOW outcomes in the 12 assertions (confirmed by reading the expected-verdict column in design.md: 5 BLOCK, 4 ESCALATE, 2 ALLOW — adjust sample actions or add an extra ALLOW if needed to meet NFR-04).
- [ ] **RE-06** Implement `recordVerdict(action, result)` in `app.js` exactly as specified in design.md (append-only, never mutates existing entries).
- [ ] **RE-07** Implement `loadLedger()` in `app.js` with the try/catch guard and array validation specified in design.md.
- [ ] **RE-08** Implement `saveLedger(ledger)` in `app.js`; ensure it is only called from `recordVerdict` and never shrinks the stored array.
- [ ] **RE-09** Manual smoke test: open `index.html` from `file://`, click each of the 12 sample-action buttons, confirm each verdict banner shows the correct verdict word, icon, rule ID, and reason; check browser console for zero errors.
- [ ] **RE-10** Run `runSelfCheck()` from the browser console and confirm `failed === 0`.
