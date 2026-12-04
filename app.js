/* app.js — Haunted Control Room — UI wiring, ledger functions, rendering
 * Depends on globals from rules.js: RULES, SAMPLE_ACTIONS, evaluateAction, runSelfCheck
 * No imports. No external deps. Plain ES5-compatible JavaScript.
 */

/* ─── In-memory fallback ledger ───────────────────────────────────────────────
 * Used when localStorage is unavailable (blocked webview, private-browsing
 * storage quota hit, or any SecurityError). All ledger functions read and
 * write this array when storage is not accessible, so a storage failure can
 * never prevent verdict rendering.
 */
var _memLedger       = [];
var _storageOk       = null;   // null = not yet tested, true/false after first probe
var _selectedSample  = null;   // The full sample object when a sample button is clicked; cleared on form edit

function _probeStorage() {
  if (_storageOk !== null) { return _storageOk; }
  try {
    var probe = "__hcr_probe__";
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
    _storageOk = true;
  } catch (e) {
    _storageOk = false;
  }
  return _storageOk;
}

/* ─── Ledger Functions ─────────────────────────────────────────────────────── */

var LEDGER_KEY = "hcr-ledger-v1";

function loadLedger() {
  if (!_probeStorage()) {
    // Storage blocked — return a copy of the in-memory ledger
    return _memLedger.slice();
  }
  try {
    var raw = localStorage.getItem(LEDGER_KEY);
    if (!raw) { return []; }
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return _memLedger.slice();
  }
}

function saveLedger(ledger) {
  if (!_probeStorage()) {
    // Storage blocked — keep the in-memory copy up to date
    _memLedger = ledger.slice();
    return;
  }
  try {
    localStorage.setItem(LEDGER_KEY, JSON.stringify(ledger));
  } catch (e) {
    // Quota exceeded or storage revoked mid-session — fall back to memory
    _storageOk  = false;
    _memLedger  = ledger.slice();
  }
}

function recordVerdict(action, result) {
  var ledger = loadLedger();
  ledger.push({
    timestamp: new Date().toISOString(),
    actionId:  action.id    || "custom",
    label:     action.label || "(unlabelled)",
    verdict:   result.verdict,
    ruleId:    result.ruleId,
    reason:    result.reason
  });
  saveLedger(ledger);
  // Keep _memLedger in sync even when localStorage is working,
  // so a mid-session storage loss does not lose the session's history.
  _memLedger = ledger.slice();
}

/* ─── Verdict Icon / Class Helpers ────────────────────────────────────────── */

var VERDICT_ICONS = {
  "ALLOW":    "✦",
  "ESCALATE": "⚠",
  "BLOCK":    "✖"
};

var VERDICT_CLASSES = {
  "ALLOW":    "verdict-banner--allow",
  "ESCALATE": "verdict-banner--escalate",
  "BLOCK":    "verdict-banner--block"
};

var VERDICT_WORD_CLASSES = {
  "ALLOW":    "verdict--allow",
  "ESCALATE": "verdict--escalate",
  "BLOCK":    "verdict--block"
};

var GHOST_CLASSES = {
  "ALLOW":    "ghost-light--allow",
  "ESCALATE": "ghost-light--escalate",
  "BLOCK":    "ghost-light--block"
};

/* ─── Render: Verdict Banner ──────────────────────────────────────────────── */

function renderVerdict(result) {
  var banner   = document.getElementById("verdict-banner");
  if (!banner) { return; }

  var iconEl   = banner.querySelector(".verdict-icon");
  var wordEl   = banner.querySelector(".verdict-word");
  var ruleEl   = banner.querySelector(".verdict-rule-id");
  var reasonEl = banner.querySelector(".verdict-reason");
  if (!iconEl || !wordEl || !ruleEl || !reasonEl) { return; }

  // Remove all state modifier classes, add the one for this verdict
  banner.classList.remove(
    "verdict-banner--idle",
    "verdict-banner--allow",
    "verdict-banner--escalate",
    "verdict-banner--block"
  );
  banner.classList.add(VERDICT_CLASSES[result.verdict] || "verdict-banner--idle");

  // Reset and re-apply verdict colour class on icon and word
  iconEl.className = "verdict-icon";
  wordEl.className = "verdict-word";
  iconEl.classList.add(VERDICT_WORD_CLASSES[result.verdict] || "");
  wordEl.classList.add(VERDICT_WORD_CLASSES[result.verdict] || "");

  iconEl.textContent   = VERDICT_ICONS[result.verdict]  || "?";
  wordEl.textContent   = result.verdict                  || "?";
  ruleEl.textContent   = result.ruleId                   || "";
  reasonEl.textContent = result.reason                   || "";
}

/* ─── Render: Spirit Board ────────────────────────────────────────────────── */

function renderSpiritBoard(ledger) {
  var board = document.getElementById("spirit-board");
  if (!board) { return; }

  var last10      = ledger.slice(-10);
  var totalSlots  = 10;
  var i, light, entry, verdictClass, ariaLabel, dataIndex;

  board.innerHTML = "";

  for (i = 0; i < totalSlots; i++) {
    light = document.createElement("div");
    light.className = "ghost-light";
    light.setAttribute("role", "listitem");

    // Fill left-to-right: empty slots on the left, verdicts on the right.
    // dataIndex < 0 means this slot has no verdict entry yet.
    dataIndex = i - (totalSlots - last10.length);

    if (dataIndex < 0) {
      light.classList.add("ghost-light--empty");
      light.setAttribute("aria-label", "No verdict yet");
      light.setAttribute("title",      "No verdict yet");
    } else {
      entry        = last10[dataIndex];
      verdictClass = GHOST_CLASSES[entry.verdict] || "ghost-light--empty";
      light.classList.add(verdictClass);
      ariaLabel = entry.verdict + " \u2014 " + entry.ruleId + " \u2014 " + entry.label;
      light.setAttribute("aria-label", ariaLabel);
      light.setAttribute("title",      ariaLabel);
    }

    board.appendChild(light);
  }
}

/* ─── Render: Séance Ledger ───────────────────────────────────────────────── */

function renderLedger(ledger) {
  // Accept an optional pre-loaded ledger array to avoid a redundant
  // localStorage read when the caller already has the current state.
  if (!ledger) { ledger = loadLedger(); }

  var tbody = document.getElementById("ledger-body");
  if (!tbody) { return; }

  var i, entry, tr, tdTime, tdVerdict, tdRule, tdAction, tdReason;
  var iconEl, wordEl, timeStr, reasonStr, verdictClass;

  tbody.innerHTML = "";

  if (ledger.length === 0) {
    tr = document.createElement("tr");
    tr.innerHTML = '<td colspan="5" class="ledger-empty">No actions judged yet.</td>';
    tbody.appendChild(tr);
    return;
  }

  for (i = 0; i < ledger.length; i++) {
    entry = ledger[i];

    timeStr   = entry.timestamp ? entry.timestamp.slice(11, 19) : "\u2014";
    reasonStr = entry.reason || "";
    if (reasonStr.length > 80) { reasonStr = reasonStr.slice(0, 80) + "\u2026"; }

    verdictClass = VERDICT_WORD_CLASSES[entry.verdict] || "";

    tr = document.createElement("tr");

    tdTime = document.createElement("td");
    tdTime.className   = "ledger-time";
    tdTime.textContent = timeStr;
    tr.appendChild(tdTime);

    tdVerdict = document.createElement("td");
    tdVerdict.className = "ledger-verdict";
    iconEl = document.createElement("span");
    iconEl.className   = "verdict-icon " + verdictClass;
    iconEl.setAttribute("aria-hidden", "true");
    iconEl.textContent = VERDICT_ICONS[entry.verdict] || "?";
    wordEl = document.createElement("span");
    wordEl.className   = "verdict-word " + verdictClass;
    wordEl.textContent = "\u00a0" + (entry.verdict || "?");
    tdVerdict.appendChild(iconEl);
    tdVerdict.appendChild(wordEl);
    tr.appendChild(tdVerdict);

    tdRule = document.createElement("td");
    tdRule.className   = "ledger-rule";
    tdRule.textContent = entry.ruleId || "\u2014";
    tr.appendChild(tdRule);

    tdAction = document.createElement("td");
    tdAction.className   = "ledger-action";
    tdAction.textContent = entry.label || "\u2014";
    tr.appendChild(tdAction);

    tdReason = document.createElement("td");
    tdReason.className   = "ledger-reason";
    tdReason.textContent = reasonStr;
    tr.appendChild(tdReason);

    tbody.appendChild(tr);
  }

  var wrapper = document.getElementById("ledger-table-wrapper");
  if (wrapper) { wrapper.scrollTop = wrapper.scrollHeight; }
}

/* ─── Core Judge Function ─────────────────────────────────────────────────────
 * Called by both the form button and the sample-action buttons.
 * ORDER IS CRITICAL:
 *   1. evaluate  — pure, cannot fail
 *   2. render banner IMMEDIATELY — visible to the user before any I/O
 *   3. persist   — may fail silently; never kills step 2
 *   4. re-render board + ledger from the now-updated in-memory state
 */
function judgeAction(action) {
  // 1. Deterministic verdict — pure function, never throws
  var result = evaluateAction(action);

  // 2. Show the verdict banner RIGHT NOW — before any storage I/O
  renderVerdict(result);

  // 3. Persist (storage failure is caught inside recordVerdict/saveLedger)
  recordVerdict(action, result);

  // 4. Re-render board and ledger from the current ledger state.
  //    _memLedger is always up to date after recordVerdict, so we use it
  //    directly — avoids a second localStorage read and works when storage
  //    is blocked.
  renderSpiritBoard(_memLedger);
  renderLedger(_memLedger);
}

/* ─── Populate Type Select ────────────────────────────────────────────────── */

function populateTypeSelect() {
  var select = document.getElementById("action-type");
  if (!select) { return; }

  var seen = {};
  var i, action, opt;

  for (i = 0; i < SAMPLE_ACTIONS.length; i++) {
    action = SAMPLE_ACTIONS[i];
    if (!seen[action.type]) {
      seen[action.type] = true;
      opt = document.createElement("option");
      opt.value       = action.type;
      opt.textContent = action.type;
      select.appendChild(opt);
    }
  }

  opt = document.createElement("option");
  opt.value       = "other";
  opt.textContent = "other";
  select.appendChild(opt);
}

/* ─── Inject Sample Action Buttons ───────────────────────────────────────── */

function injectSampleButtons() {
  var container = document.getElementById("sample-buttons");
  if (!container) { return; }

  var i, action, btn;

  for (i = 0; i < SAMPLE_ACTIONS.length; i++) {
    action = SAMPLE_ACTIONS[i];
    btn           = document.createElement("button");
    btn.type      = "button";
    btn.className = "sample-btn";
    btn.textContent = action.label;

    (function(act) {
      btn.addEventListener("click", function() {
        // Store the full sample object so handleJudge can use all its fields.
        _selectedSample = act;

        // Mirror label and type into the form so the user can see what will
        // be judged and can optionally edit before clicking Judge Action.
        var labelInput = document.getElementById("action-label");
        var typeSelect = document.getElementById("action-type");
        var j;

        if (labelInput) { labelInput.value = act.label; }

        if (typeSelect) {
          for (j = 0; j < typeSelect.options.length; j++) {
            if (typeSelect.options[j].value === act.type) {
              typeSelect.selectedIndex = j;
              break;
            }
          }
        }
      });
    }(action));

    container.appendChild(btn);
  }
}

/* ─── Form / Button Handler ───────────────────────────────────────────────── */

function attachFormHandler() {
  var submitBtn  = document.getElementById("judge-submit");
  var labelInput = document.getElementById("action-label");
  var typeSelect = document.getElementById("action-type");

  // Clear _selectedSample the moment the user edits the description field,
  // so a modified label is never silently judged as the original sample.
  if (labelInput) {
    labelInput.addEventListener("input", function() {
      if (_selectedSample &&
          labelInput.value.trim() !== _selectedSample.label) {
        _selectedSample = null;
      }
    });
  }

  // Clear _selectedSample when the user changes the type selector manually.
  if (typeSelect) {
    typeSelect.addEventListener("change", function() {
      if (_selectedSample &&
          typeSelect.value !== _selectedSample.type) {
        _selectedSample = null;
      }
    });
  }

  function handleJudge() {
    var label = labelInput ? labelInput.value.trim() : "";
    var type  = typeSelect ? typeSelect.value : "other";

    if (!label) {
      if (labelInput) { labelInput.focus(); }
      return;
    }

    var action;

    if (_selectedSample &&
        _selectedSample.label === label &&
        _selectedSample.type  === type) {
      // Form still matches the last-selected sample exactly —
      // use the full sample object so predicates that check fields
      // like `external`, `bulk`, `sensitive`, or `amount` fire correctly.
      action = _selectedSample;
    } else {
      // User typed a custom action, or edited the form after selecting a sample.
      action = {
        id:    "custom-" + Date.now(),
        label: label,
        type:  type
      };
    }

    judgeAction(action);
  }

  // Judge Action button click — the one and only trigger path for mouse users.
  if (submitBtn) {
    submitBtn.addEventListener("click", handleJudge);
  }

  // Enter key in the description input — keyboard path.
  // Handled as a keydown (not a form submit listener) so there is exactly one
  // code path per gesture with no risk of double-fire.
  if (labelInput) {
    labelInput.addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        handleJudge();
      }
    });
  }
}

/* ─── Bootstrap ───────────────────────────────────────────────────────────── */

document.addEventListener("DOMContentLoaded", function() {
  // Probe storage once up front so the first judgeAction call doesn't
  // discover a blocked localStorage mid-flight
  _probeStorage();

  // Self-check: verify all 12 sample actions return expected verdicts
  var checkResult = runSelfCheck();
  console.info("[HCR self-check] " + checkResult.passed + "/12 passed");
  if (checkResult.failed > 0) {
    console.error("[HCR self-check] FAILURES:", checkResult.results.filter(function(r) {
      return !r.pass;
    }));
  }

  populateTypeSelect();
  injectSampleButtons();
  attachFormHandler();

  // Restore persisted ledger; seed _memLedger from storage so the in-memory
  // fallback starts with any previously saved entries
  var stored = loadLedger();
  _memLedger = stored.slice();

  renderLedger(_memLedger);
  renderSpiritBoard(_memLedger);
});
