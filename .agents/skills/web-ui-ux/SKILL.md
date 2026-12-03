---
name: web-ui-ux
description: Comprehensive guidelines, patterns, and best practices for modern web UI/UX design, visual hierarchy, typography, accessibility (a11y), responsive layouts, and micro-interactions.
---

# Web UI/UX Design & Engineering Guidelines

This skill provides core principles and tactical guidelines for crafting clean, accessible, and intuitive web user interfaces.

## 1. Visual Hierarchy & Layout
- **Scannability First:** Use clear typographic hierarchy (H1 -> H2 -> H3 -> body). Key actions and focal points must be instantly recognizable within 3 seconds.
- **Spacing & Rhythm:** Use standard spacing scales (e.g., Tailwind 4px base units: `4`, `8`, `12`, `16`, `24`, `32`, `48`, `64px`). Maintain generous whitespace around content to reduce cognitive load.
- **Card & Container Architecture:** Group related information into distinct visual containers with subtle borders (`border-line`/neutral borders) or subtle surface elevation changes. Avoid harsh drop shadows.
- **Mobile-First & Responsive Breakpoints:** Design for small viewports first (`< 640px`), then scale progressively to tablet (`md: 768px`) and desktop (`lg: 1024px`, `xl: 1280px`). Touch targets must be at least 44x44px.

## 2. Interaction Design & Feedback
- **State Transparency:** Every interactive element must have distinct, visible states:
  - `Default`, `Hover`, `Focus-visible`, `Active / Pressed`, `Disabled`, and `Loading`.
- **Feedback & Transitions:**
  - Micro-interactions (hover transitions, tab indicators, button presses) should last between `150ms` and `250ms` with ease-out timing.
  - Asynchronous actions must show instant inline feedback (spinners, skeleton placeholders, or disabled buttons with loader text) to prevent double-submissions.
- **Error Prevention & Recovery:** Provide inline field validation messages close to the invalid input, specify clear resolution instructions, and preserve entered user inputs upon failure.

## 3. Accessibility (WCAG 2.1 AA Compliance)
- **Contrast Ratios:** Ensure at least 4.5:1 text-to-background contrast ratio for standard body text and 3:1 for large text/key graphical elements.
- **Keyboard Navigation:** Ensure logical tab order. Never remove outline styles without a clear `:focus-visible` replacement.
- **Screen Reader Semantics:** Use semantic HTML elements (`<header>`, `<main>`, `<nav>`, `<aside>`, `<section>`, `<button>`, `<a>`). Supply descriptive `aria-label` or `aria-labelledby` attributes for icon-only buttons.
- **Accessible Form Controls:** Pair every input with a matching `<label htmlFor="...">`. Include explicit `aria-describedby` links to help texts and error messages.

## 4. Design Consistency Checklist
- [ ] Color tokens align with brand identity (e.g. Ivory / Ink / Forest / Bronze).
- [ ] Typography scale remains strictly constrained to standard font sizing (`text-xs` through `text-5xl`).
- [ ] Destructive actions (delete, unpublish, revoke) use distinct warning indicators and prompt confirmation.
- [ ] Empty and error states contain descriptive recovery guidance (clear buttons, suggested search terms, or support contacts).
