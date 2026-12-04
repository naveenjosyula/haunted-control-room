---
inclusion: always
---

# Haunted Control-Room Design System

All UI work in this workspace follows this design system exactly. No external fonts, images, or CDN assets. No exceptions.

---

## Colour Palette

| Token | Value | Usage |
|---|---|---|
| `--bg-base` | `#0d0d0f` | Page and panel backgrounds |
| `--bg-surface` | `#16151a` | Cards, form fields, raised surfaces |
| `--bg-raised` | `#1e1c24` | Hover states, nested panels |
| `--text-primary` | `#e8e0d0` | Body copy, labels |
| `--text-muted` | `#8a8099` | Secondary text, placeholders |
| `--highlight-amber` | `#f0a830` | Candle-amber — primary highlights, borders, focus glow |
| `--accent-violet` | `#b18cff` | Focus outlines, links, accent marks |
| `--verdict-allow` | `#3ecf6e` | ALLOW verdict — green |
| `--verdict-escalate` | `#f0a830` | ESCALATE verdict — amber (shares highlight-amber) |
| `--verdict-block` | `#e0404a` | BLOCK verdict — red |

---

## Verdict Display

Verdicts are **always** shown with both their word and their icon. Colour alone must never be the sole indicator.

| Verdict | Icon | Word |
|---|---|---|
| ALLOW | `✦` | ALLOW |
| ESCALATE | `⚠` | ESCALATE |
| BLOCK | `✖` | BLOCK |

Example markup pattern:
```html
<span class="verdict verdict--allow">✦ ALLOW</span>
<span class="verdict verdict--escalate">⚠ ESCALATE</span>
<span class="verdict verdict--block">✖ BLOCK</span>
```

---

## Typography

### Display Headings
- Font stack: `Georgia, 'Times New Roman', serif`
- Used for: page title, panel headings, verdict banners
- Style: normal weight for atmosphere; letter-spacing `0.04em`; colour `--highlight-amber`

### Body
- Font stack: `'Segoe UI', system-ui, -apple-system, sans-serif`
- Used for: all body copy, labels, table content, reasons
- Base size: `1rem` (16 px); line-height `1.6`

### Monospace
- Font stack: `'Consolas', 'Courier New', monospace`
- Used for: rule IDs, action strings, ledger entries, code

---

## Layout

- **Single-column** — maximum content width `680px`, centred with `margin: 0 auto`
- **Fully usable at 360 px** viewport width — no horizontal scroll, no clipped content
- Padding: `1rem` on mobile, `2rem` on wider viewports (`min-width: 600px`)
- Stack all panels vertically with `1.5rem` gap between sections

---

## Animation

### Lamp-Flicker
A subtle opacity/brightness flicker applied to the page title and candle-amber accent elements to suggest an unstable power source.

```css
@keyframes lamp-flicker {
  0%, 100% { opacity: 1;   filter: brightness(1); }
  18%       { opacity: 0.88; filter: brightness(0.92); }
  22%       { opacity: 1;   filter: brightness(1.04); }
  60%       { opacity: 0.94; filter: brightness(0.96); }
  65%       { opacity: 1;   filter: brightness(1); }
}
```

**Mandatory**: wrap every use of this animation in a `prefers-reduced-motion` media query:

```css
@media (prefers-reduced-motion: no-preference) {
  .flicker {
    animation: lamp-flicker 4s ease-in-out infinite;
  }
}
```

Elements with `.flicker` are **static** (no animation) when the user has requested reduced motion.

---

## Focus & Accessibility

- All interactive elements must have a **visible focus outline**: `2px solid var(--accent-violet)` with `outline-offset: 3px`
- Never use `outline: none` without a custom replacement that meets this spec
- Colour contrast: text on `--bg-base` must meet WCAG AA (4.5 : 1 for body, 3 : 1 for large text)
- Verdict colours must always be paired with text/icon (see Verdict Display above)

---

## Component Vocabulary

| Term | Meaning |
|---|---|
| **Spirit Board** | The panel displaying ghost-lights (small coloured indicators) reflecting recent verdict history |
| **Ghost-light** | A single circular indicator in a Spirit Board, coloured by verdict |
| **Séance Ledger** | The scrollable table of all judged actions, newest last |
| **Verdict Banner** | The prominent display area showing the current verdict word, icon, rule ID, and reason |
| **Control Room** | The collective name for the whole single-page UI |
| **Candle-amber** | Shorthand for `--highlight-amber` (#f0a830) in design discussions |

---

## What Is Forbidden

- No `<link rel="stylesheet" href="https://...">` or `<script src="https://...">` pointing outside the repo
- No `@import url(...)` pointing to Google Fonts or any external service
- No `<img src="https://...">` — all images must be inline SVG or CSS-drawn
- No CSS framework classes (Tailwind, Bootstrap, etc.)
- No JavaScript framework or library imports
