# Haunted UI — Design

## File Structure

```
index.html   — markup only; no inline styles; no inline scripts beyond a single <script src="...">
styles.css   — all visual rules; references design-system tokens as CSS custom properties
rules.js     — rule engine globals (see rule-engine spec)
app.js       — DOM wiring, ledger functions, rendering
```

Load order in `index.html`:
```html
<link rel="stylesheet" href="styles.css">
...
<script src="rules.js"></script>
<script src="app.js"></script>
```

---

## Page Structure (HTML Outline)

```
<body>
  <header>
    <h1 class="flicker">⚙ Haunted Control Room</h1>
    <p class="subtitle">Deterministic Agent Governance Console</p>
  </header>

  <main>
    <!-- Section 1: Action Judge -->
    <section id="judge-section" aria-labelledby="judge-heading">
      <h2 id="judge-heading">Judge an Action</h2>
      <form id="judge-form">
        <label for="action-label">Action description</label>
        <input id="action-label" type="text" name="label" placeholder="Describe the agent action…" required>

        <label for="action-type">Action type</label>
        <select id="action-type" name="type">
          <!-- options populated from SAMPLE_ACTIONS types by app.js -->
        </select>

        <button type="submit">Judge Action</button>
      </form>
    </section>

    <!-- Section 2: Sample Actions -->
    <section id="samples-section" aria-labelledby="samples-heading">
      <h2 id="samples-heading">Sample Actions</h2>
      <div id="sample-buttons" role="group" aria-label="Sample agent actions">
        <!-- 12 buttons injected by app.js -->
      </div>
    </section>

    <!-- Section 3: Verdict Banner -->
    <section id="verdict-section" aria-labelledby="verdict-heading" aria-live="polite">
      <h2 id="verdict-heading">Verdict</h2>
      <div id="verdict-banner" class="verdict-banner verdict-banner--idle">
        <span class="verdict-icon" aria-hidden="true">—</span>
        <span class="verdict-word">Awaiting first judgement…</span>
        <span class="verdict-rule-id"></span>
        <p class="verdict-reason"></p>
      </div>
    </section>

    <!-- Section 4: Spirit Board -->
    <section id="spirit-board-section" aria-labelledby="spirit-heading">
      <h2 id="spirit-heading">Spirit Board</h2>
      <div id="spirit-board" role="list" aria-label="Recent verdicts">
        <!-- 10 ghost-light divs injected/updated by app.js -->
      </div>
    </section>

    <!-- Section 5: Séance Ledger -->
    <section id="ledger-section" aria-labelledby="ledger-heading">
      <h2 id="ledger-heading">Séance Ledger</h2>
      <div id="ledger-table-wrapper" role="region" aria-label="Séance Ledger" tabindex="0">
        <table id="ledger-table">
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Verdict</th>
              <th scope="col">Rule</th>
              <th scope="col">Action</th>
              <th scope="col">Reason</th>
            </tr>
          </thead>
          <tbody id="ledger-body">
            <!-- rows injected by app.js -->
          </tbody>
        </table>
      </div>
    </section>
  </main>

  <footer>
    <p>All verdicts are deterministic. No network calls. No ML inference.</p>
  </footer>
</body>
```

---

## CSS Design Tokens

Declare at `:root`:

```css
:root {
  --bg-base:          #0d0d0f;
  --bg-surface:       #16151a;
  --bg-raised:        #1e1c24;
  --text-primary:     #e8e0d0;
  --text-muted:       #8a8099;
  --highlight-amber:  #f0a830;
  --accent-violet:    #b18cff;
  --verdict-allow:    #3ecf6e;
  --verdict-escalate: #f0a830;
  --verdict-block:    #e0404a;
}
```

---

## Verdict Banner States

The banner `div#verdict-banner` carries a modifier class reflecting the current verdict:

| Class | Background tint | Border colour |
|---|---|---|
| `.verdict-banner--idle` | `--bg-surface` | `--text-muted` (dashed) |
| `.verdict-banner--allow` | 10% `--verdict-allow` tint | `--verdict-allow` |
| `.verdict-banner--escalate` | 10% `--verdict-escalate` tint | `--verdict-escalate` |
| `.verdict-banner--block` | 10% `--verdict-block` tint | `--verdict-block` |

Background tint implementation: `background-color: rgba(62,207,110,0.10)` etc. (do not use CSS `color-mix` for `file://` compatibility).

The `.verdict-word` and `.verdict-icon` carry the verdict's full colour via a CSS class (`.verdict--allow`, `.verdict--escalate`, `.verdict--block`) as defined in design-system.md.

---

## Spirit Board Ghost-Light Sizing

```css
.ghost-light {
  display: inline-block;
  width:  16px;
  height: 16px;
  border-radius: 50%;
  margin: 4px;
}
.ghost-light--allow    { background-color: var(--verdict-allow); }
.ghost-light--escalate { background-color: var(--verdict-escalate); }
.ghost-light--block    { background-color: var(--verdict-block); }
.ghost-light--empty    { background-color: var(--bg-raised); border: 1px solid var(--text-muted); }
```

---

## app.js Responsibilities (non-ledger)

### On DOMContentLoaded

1. Call `runSelfCheck()` and log to console
2. Populate `#action-type` `<select>` with unique types from `SAMPLE_ACTIONS`
3. Inject 12 sample-action buttons into `#sample-buttons`
4. Call `renderLedger()` to populate the Séance Ledger from `loadLedger()`
5. Call `renderSpiritBoard()` from stored ledger entries
6. Attach `#judge-form` submit handler

### renderVerdict(result, actionLabel)

Updates `#verdict-banner`:
- Removes all `verdict-banner--*` modifier classes, adds the appropriate one
- Sets `.verdict-icon` text (✦ / ⚠ / ✖)
- Sets `.verdict-word` text (ALLOW / ESCALATE / BLOCK)
- Sets `.verdict-rule-id` text (e.g. `HCR-07`)
- Sets `.verdict-reason` text (full reason string)

### renderSpiritBoard(ledger)

Takes the full ledger array; uses the last 10 entries. Clears `#spirit-board` and renders 10 `.ghost-light` divs. Slots beyond available entries get class `.ghost-light--empty`.

### renderLedger()

Calls `loadLedger()`. Clears `#ledger-body`. If empty, inserts a single `<tr>` with a `<td colspan="5">No actions judged yet.</td>`. Otherwise iterates entries (index 0 = oldest, appended in order so the DOM order is oldest-at-top, newest-at-bottom) and inserts one `<tr>` per entry.

Time display: `entry.timestamp.slice(11, 19)` (the `HH:MM:SS` portion of the ISO string).

Reason truncation: if `entry.reason.length > 80`, display `entry.reason.slice(0, 80) + "…"`.

---

## Keyboard and Focus

- Sample action buttons: `Tab` navigates between them; `Enter` or `Space` activates
- Form submit button: standard `Enter` in form or `Tab` + `Enter`
- Ledger table wrapper: `tabindex="0"` so keyboard users can scroll it
- All `:focus-visible` states: `outline: 2px solid var(--accent-violet); outline-offset: 3px;`
