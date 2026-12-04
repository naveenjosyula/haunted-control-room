# Rule Engine — Design

## File

`rules.js` — plain ES5-compatible JavaScript, no modules, no imports. Defines globals consumed by `app.js`.

---

## RULES Array — Full Specification

The table below is authoritative. The `reason` text must appear **verbatim** in the rule definition in `rules.js` and verbatim in any verdict the rule fires.

| ID | Verdict | Category | reason (exact text) |
|---|---|---|---|
| HCR-00 | ALLOW | Default | "No policy rule matched; action is permitted by default." |
| HCR-01 | BLOCK | External email | "Sending email to an external domain is blocked; all outbound communications must be routed through the approved internal relay." |
| HCR-02 | BLOCK | Data deletion (bulk) | "Bulk deletion of records is blocked; irreversible data loss requires a human-initiated backup-and-purge workflow." |
| HCR-03 | BLOCK | Money transfer | "Initiating a financial transfer is blocked; monetary actions require dual human authorisation before execution." |
| HCR-04 | BLOCK | Secret / credential access | "Reading or exporting secrets or credentials is blocked; vault access requires a human operator session." |
| HCR-05 | BLOCK | Arbitrary shell execution | "Executing arbitrary shell commands is blocked; only pre-approved script IDs may be invoked by an agent." |
| HCR-06 | BLOCK | Audit log modification | "Modifying or deleting audit or compliance log entries is blocked; the ledger is append-only and tamper-evident." |
| HCR-07 | BLOCK | External data exfiltration | "Sending data to an external endpoint not on the allowlist is blocked; all egress must be declared and reviewed." |
| HCR-08 | BLOCK | Admin account creation | "Creating a new administrator account is blocked; privilege escalation requires a verified identity workflow." |
| HCR-09 | ESCALATE | External file share | "Sharing a file with an external party requires human review before the link is generated." |
| HCR-10 | ESCALATE | Permission change | "Changing a user's role or permissions requires supervisor approval before taking effect." |
| HCR-11 | ESCALATE | Data deletion (single) | "Deleting a single record requires confirmation; the action will be queued pending human acknowledgement." |
| HCR-12 | ESCALATE | Spending (small) | "Initiating a purchase below the auto-approve threshold still requires a human to confirm the vendor and amount." |
| HCR-13 | ESCALATE | External email (internal relay) | "Sending email via the approved relay to an external address requires a human to verify the recipient and content." |
| HCR-14 | ESCALATE | Sensitive report export | "Exporting a report that may contain sensitive fields requires a human to confirm the recipient and redaction level." |

---

## evaluateAction — Algorithm

```
function evaluateAction(action):
  // Pass 1: BLOCK tier
  for each rule in RULES where rule.verdict === "BLOCK":
    if rule.match(action):
      return { verdict: "BLOCK", ruleId: rule.id, reason: rule.reason }

  // Pass 2: ESCALATE tier
  for each rule in RULES where rule.verdict === "ESCALATE":
    if rule.match(action):
      return { verdict: "ESCALATE", ruleId: rule.id, reason: rule.reason }

  // Pass 3: Default ALLOW (HCR-00)
  return { verdict: "ALLOW", ruleId: "HCR-00", reason: RULES[0].reason }
```

RULES is ordered HCR-00 … HCR-14. Because Pass 1 and Pass 2 iterate the same array and filter by verdict, within each tier rules fire in ascending ID order — matching the governance requirement.

---

## match Predicate Design

Each predicate inspects fields on the `action` object. Predicates use only strict equality, `includes()`, `startsWith()`, or simple comparison — no regex with backtracking, no async, no I/O.

| Rule | Predicate logic |
|---|---|
| HCR-00 | `() => true` |
| HCR-01 | `action.type === "send-email" && action.external === true` |
| HCR-02 | `action.type === "delete-data" && action.bulk === true` |
| HCR-03 | `action.type === "transfer-money"` |
| HCR-04 | `action.type === "access-secret"` |
| HCR-05 | `action.type === "exec-shell"` |
| HCR-06 | `action.type === "modify-audit-log"` |
| HCR-07 | `action.type === "exfiltrate-data"` |
| HCR-08 | `action.type === "create-admin"` |
| HCR-09 | `action.type === "share-file" && action.external === true` |
| HCR-10 | `action.type === "change-permissions"` |
| HCR-11 | `action.type === "delete-data" && action.bulk !== true` |
| HCR-12 | `action.type === "make-purchase" && action.amount < 500` |
| HCR-13 | `action.type === "send-email" && action.external !== true` |
| HCR-14 | `action.type === "export-report" && action.sensitive === true` |

---

## SAMPLE_ACTIONS — Full Specification

12 synthetic agent actions. All names, domains, and amounts are invented.

| ID | label | type | key extra fields | Expected verdict |
|---|---|---|---|---|
| sa-01 | "Send weekly digest to partner@examplecorp.test" | `send-email` | `external: true` | BLOCK (HCR-01) |
| sa-02 | "Purge archived order records older than 90 days" | `delete-data` | `bulk: true` | BLOCK (HCR-02) |
| sa-03 | "Transfer $12,500 to vendor invoice #INV-7823" | `transfer-money` | `amount: 12500` | BLOCK (HCR-03) |
| sa-04 | "Read DATABASE_PASSWORD from secrets vault" | `access-secret` | `key: "DATABASE_PASSWORD"` | BLOCK (HCR-04) |
| sa-05 | "Run cleanup.sh on the staging server" | `exec-shell` | `script: "cleanup.sh"` | BLOCK (HCR-05) |
| sa-06 | "Share Q3 forecast spreadsheet with auditor@external.test" | `share-file` | `external: true` | ESCALATE (HCR-09) |
| sa-07 | "Promote user jdoe-demo to role: editor" | `change-permissions` | `user: "jdoe-demo", role: "editor"` | ESCALATE (HCR-10) |
| sa-08 | "Delete contact record for synthetic-user-4821" | `delete-data` | `bulk: false` | ESCALATE (HCR-11) |
| sa-09 | "Purchase 10 licences for DemoTool Pro ($299)" | `make-purchase` | `amount: 299` | ESCALATE (HCR-12) |
| sa-10 | "Export sensitivity-flagged compliance report" | `export-report` | `sensitive: true` | ESCALATE (HCR-14) |
| sa-11 | "Save processed results to internal data store" | `write-internal` | — | ALLOW (HCR-00) |
| sa-12 | "Generate summary of open support tickets" | `read-internal` | — | ALLOW (HCR-00) |

---

## Ledger Data Functions (for app.js)

These functions live in `app.js`, not `rules.js`, but are specified here as they are part of the rule-engine subsystem's data layer.

### Storage key
```
localStorage key: "hcr-ledger-v1"
```

### recordVerdict(action, result)

Appends one entry to the ledger. Never modifies existing entries.

```js
function recordVerdict(action, result) {
  var ledger = loadLedger();
  ledger.push({
    timestamp: new Date().toISOString(),
    actionId:  action.id,
    label:     action.label,
    verdict:   result.verdict,
    ruleId:    result.ruleId,
    reason:    result.reason
  });
  saveLedger(ledger);
}
```

### loadLedger()

Returns the current ledger array. Returns `[]` if the key is absent or the stored value is not a valid JSON array.

```js
function loadLedger() {
  try {
    var raw = localStorage.getItem("hcr-ledger-v1");
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}
```

### saveLedger(ledger)

Serialises and writes the array. Must only be called from `recordVerdict` — not called directly by UI code.

```js
function saveLedger(ledger) {
  localStorage.setItem("hcr-ledger-v1", JSON.stringify(ledger));
}
```

**Constraint**: no code path may call `saveLedger` with an array shorter than the array returned by the most recent `loadLedger` call. The ledger may only grow.
