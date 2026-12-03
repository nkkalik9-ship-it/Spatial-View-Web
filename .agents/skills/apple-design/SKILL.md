---
name: apple-design
description: Apple Human Interface Guidelines (HIG) principles adapted for web — clarity, deference, depth, touch ergonomics, motion, SF Pro-style typography, and iOS/macOS-inspired UI patterns. Use when designing interfaces that feel premium, polished, and native-quality on mobile and desktop.
---

# Apple Design Language for Web

A distillation of Apple's Human Interface Guidelines (HIG) adapted to web development with Tailwind CSS, React, and Next.js. Apply these principles to create interfaces that feel immediately familiar, trustworthy, and effortless — especially on iOS Safari and macOS.

---

## 1. The Three Core Principles

### Clarity
> Every pixel must have a purpose. Remove decoration that does not carry meaning.

- Text is **legible at every size**. Minimum body text: `15px` (mobile), `17px` (desktop).
- Icons are **recognizable without labels** when possible — use SF Symbols-inspired strokes (Lucide React is a close match).
- Colour is used **purposefully**: one dominant accent, one semantic error colour, monochrome greys for structure. Never use colour as the sole differentiator.

### Deference
> The UI serves the content. The chrome should recede.

- Backgrounds should be **translucent/blurred** (`backdrop-blur`) where possible, letting the content feel contextual rather than boxed.
- Controls sit **below** the content in visual weight — light strokes, not heavy borders.
- Avoid unnecessary containers/cards around content that is already well-grouped by proximity.

### Depth
> Layers and motion communicate hierarchy.

- Use **layered surfaces**: base → card surface → modal/sheet → popover. Each layer gets +1 elevation (subtle shadow, +1% lighter background).
- Motion **reveals relationships**: elements fly in from their trigger point; sheets slide up from the bottom; dismissals reverse the entry animation.
- Never animate more than **two properties at once** (`transform` + `opacity` are the canonical Apple pair).

---

## 2. Typography

Apple uses **SF Pro** (not available on web). Use `system-ui, -apple-system, BlinkMacSystemFont, 'Inter', sans-serif` to get the system font on Apple devices and Inter as a fallback.

### Type Scale (HIG-aligned)
| Role            | Size  | Weight | Line-height | Tracking    |
|-----------------|-------|--------|-------------|-------------|
| Large Title     | 34px  | 700    | 41px        | `+0.37px`   |
| Title 1         | 28px  | 700    | 34px        | `+0.36px`   |
| Title 2         | 22px  | 700    | 28px        | `+0.35px`   |
| Title 3         | 20px  | 600    | 25px        | `+0.38px`   |
| Headline        | 17px  | 600    | 22px        | `-0.41px`   |
| Body            | 17px  | 400    | 22px        | `-0.41px`   |
| Callout         | 16px  | 400    | 21px        | `-0.32px`   |
| Subheadline     | 15px  | 400    | 20px        | `-0.23px`   |
| Footnote        | 13px  | 400    | 18px        | `-0.08px`   |
| Caption 1       | 12px  | 400    | 16px        | 0           |
| Caption 2       | 11px  | 400    | 13px        | `+0.07px`   |

### Tailwind application
```css
/* globals.css — Apple-inspired font stack */
body {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Inter', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}
```

---

## 3. Colour

### System Palette (iOS 18 / macOS 15)
Adapt these to your brand accent, but keep the semantic roles:

| Token             | Light          | Dark           | Usage                          |
|-------------------|----------------|----------------|--------------------------------|
| `systemBlue`      | `#007AFF`      | `#0A84FF`      | Primary interactive            |
| `systemGreen`     | `#34C759`      | `#30D158`      | Positive / success             |
| `systemRed`       | `#FF3B30`      | `#FF453A`      | Destructive / error            |
| `systemOrange`    | `#FF9500`      | `#FF9F0A`      | Warning                        |
| `label`           | `#000000`      | `#FFFFFF`      | Primary text                   |
| `secondaryLabel`  | `rgba(0,0,0,.6)` | `rgba(255,255,255,.6)` | Secondary text       |
| `tertiaryLabel`   | `rgba(0,0,0,.3)` | `rgba(255,255,255,.3)` | Placeholder text     |
| `systemBackground`| `#FFFFFF`      | `#000000`      | Base surface                   |
| `secondarySystemBackground` | `#F2F2F7` | `#1C1C1E` | Card / sheet surface     |
| `separator`       | `rgba(0,0,0,.12)` | `rgba(255,255,255,.18)` | Dividers          |

**For this project:** Map the Placeview brand to these roles:
- Brand accent `#1DB954` → `systemGreen` role
- `#28282B` → `systemBackground` (dark mode)
- `#F8F9FA` → `systemBackground` (light mode)
- `#E5E7EB` → `separator`

---

## 4. Spacing & Geometry

### Grid
- Base unit: **8px** (`2` in Tailwind's 4px scale = `0.5rem`). All spacing should be multiples of 4 (preferably 8).
- Safe-area insets on iOS: always apply `padding: env(safe-area-inset-*)` for elements near screen edges (bottom bars, floating buttons).

```css
/* Respect iOS notch / home-indicator */
.bottom-bar {
  padding-bottom: calc(1rem + env(safe-area-inset-bottom));
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}
```

### Corner Radius Scale
| Component                      | Radius  | Tailwind       |
|-------------------------------|---------|----------------|
| Small chips / badges           | 6px     | `rounded`      |
| Buttons, inputs                | 10px    | `rounded-[10px]` |
| Cards                         | 12px    | `rounded-xl`   |
| Modals / sheets               | 16px    | `rounded-2xl`  |
| App icon (not applicable)     | 22px    | —              |
| Full pill                     | 9999px  | `rounded-full` |

> **Rule:** Nested rounded elements should have a **smaller** radius than their parent. `inner-radius = outer-radius - padding`.

### Touch Targets
- Minimum touch target: **44 × 44px** — even if the visible element is smaller, pad it.
- Preferred for primary CTA buttons: **50px tall**, full-width on mobile.
- Use `min-h-[44px] min-w-[44px]` to enforce minimum tap area while keeping visual size smaller.

---

## 5. Motion & Animation

Apple's animations feel **physical** — they use spring physics, not pure ease-in-out curves.

### Principles
1. **Purposeful** — only animate to show a relationship or state change, never decoration.
2. **Responsive** — animations must start instantly (< 16ms), not on a delay.
3. **Interruptible** — a user's new gesture should immediately supersede any in-progress animation.
4. **Canonical pair** — always animate `opacity` + `transform` together (GPU-composited, no layout thrash).

### Duration reference
| Interaction              | Duration  | Easing                     |
|--------------------------|-----------|----------------------------|
| Hover / focus indicator  | 100–150ms | `ease-out`                 |
| Button press             | 100ms     | `ease-in`                  |
| Sheet slide up           | 350ms     | `cubic-bezier(.32,0,.67,0)`|
| Sheet dismiss            | 280ms     | `cubic-bezier(.33,1,.68,1)`|
| Modal appear             | 250ms     | `ease-out`                 |
| Page transition          | 300ms     | `ease-in-out`              |
| Skeleton shimmer         | 1.5s      | `ease-in-out` infinite     |

### Tailwind implementation
```css
/* globals.css */
@keyframes sheet-up {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
@keyframes fade-scale-in {
  from { transform: scale(0.95); opacity: 0; }
  to   { transform: scale(1);    opacity: 1; }
}
.animate-sheet-up   { animation: sheet-up 350ms cubic-bezier(.32,0,.67,0) forwards; }
.animate-fade-scale { animation: fade-scale-in 250ms ease-out forwards; }
```

### `active:scale-95` — Apple's signature press feedback
Every tappable element should scale slightly on press:
```tsx
<button className="transition-transform duration-100 active:scale-[0.97]">
```

---

## 6. iOS-Native Component Patterns

### Bottom Sheet (Modal)
```tsx
// Anatomy: overlay → sheet panel → drag handle → content
<div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={onClose}>
  <div
    className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-white dark:bg-[#1C1C1E] animate-sheet-up"
    onClick={e => e.stopPropagation()}
  >
    {/* Drag handle */}
    <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-black/20 dark:bg-white/30" />
    <div className="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      {children}
    </div>
  </div>
</div>
```

### Segmented Control (like UISegmentedControl)
```tsx
<div className="flex rounded-[10px] bg-[#E5E7EB] dark:bg-[#3A3A3C] p-0.5">
  {options.map(opt => (
    <button
      key={opt.value}
      className={cn(
        "flex-1 rounded-[8px] py-1.5 text-sm font-semibold transition-all duration-150",
        active === opt.value
          ? "bg-white shadow-sm text-black dark:bg-[#636366] dark:text-white"
          : "text-[#6B7280] hover:text-black dark:hover:text-white"
      )}
      onClick={() => setActive(opt.value)}
    >
      {opt.label}
    </button>
  ))}
</div>
```

### List Row (like UITableViewCell)
```tsx
<div className="flex items-center gap-3 px-4 py-3 border-b border-black/5 dark:border-white/10">
  <div className="h-10 w-10 rounded-xl bg-[#1DB954] flex items-center justify-center">
    <Icon size={20} className="text-white" />
  </div>
  <div className="flex-1 min-w-0">
    <p className="text-[15px] font-semibold truncate">{title}</p>
    <p className="text-[13px] text-[#6B7280] truncate">{subtitle}</p>
  </div>
  <ChevronRight size={16} className="text-[#C7C7CC] flex-shrink-0" />
</div>
```

### Floating Tab Bar
```tsx
<nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50
  flex gap-1 rounded-2xl bg-white/80 dark:bg-[#1C1C1E]/80
  backdrop-blur-xl border border-black/10 dark:border-white/10
  px-2 py-2 shadow-xl"
  style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))' }}
>
  {tabs.map(tab => (
    <button key={tab.id}
      className="flex flex-col items-center gap-0.5 px-5 py-2 rounded-xl
        text-[10px] font-semibold tracking-wide transition-colors
        text-[#6B7280] aria-[current=page]:text-[#1DB954]"
    >
      <tab.Icon size={22} />
      {tab.label}
    </button>
  ))}
</nav>
```

---

## 7. Glassmorphism (Apple's frosted glass)

Used in Control Center, Notification Centre, menus, and contextual menus.

```tsx
// Standard glass card
<div className="
  rounded-2xl
  bg-white/60 dark:bg-[#1C1C1E]/70
  backdrop-blur-xl
  border border-white/40 dark:border-white/10
  shadow-[0_8px_32px_rgba(0,0,0,0.12)]
">
```

> **Rule:** Glass only works when there is rich content behind it. On solid-colour backgrounds it looks flat. Use glass for overlays (sheets, tooltips, notifications) not for standalone page cards.

---

## 8. Scroll & Swipe Ergonomics

- **Momentum scrolling:** Add `-webkit-overflow-scrolling: touch` (or Tailwind's `overflow-y-auto`) — required for natural iOS feel.
- **Snap scrolling** for carousels: `scroll-snap-type: x mandatory` on container; `scroll-snap-align: start` on each item.
- **Swipe to dismiss:** Use `touchstart` / `touchmove` / `touchend` with a threshold of `>50px` drag delta + velocity check.
- **Rubber-band scroll prevention:** `overscroll-behavior-y: contain` on modals/sheets to prevent the page behind from scrolling.

```tsx
// Swipeable carousel
<div className="flex overflow-x-auto snap-x snap-mandatory gap-4 px-4
  scrollbar-none [-webkit-overflow-scrolling:touch]">
  {items.map(item => (
    <div key={item.id} className="snap-start flex-none w-[80vw]">
      {/* card */}
    </div>
  ))}
</div>
```

---

## 9. Accessibility (Apple's AX Standards)

- **Dynamic Type:** Use `rem`-based sizes so the user's OS font-size preference is respected. Never use `px` for body/label text if you can avoid it.
- **Reduce Motion:** Respect `prefers-reduced-motion`. Wrap all non-trivial animations:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, ::before, ::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
  ```
- **Focus rings:** iOS Safari hides outlines. Provide explicit `:focus-visible` rings matching the brand accent.
- **Touch target expansion:** Use `::after` pseudo-element or `p-3 -m-3` padding trick to expand tap area without affecting layout.

---

## 10. Dark Mode

Apple users expect seamless dark mode. Implement with Tailwind's `dark:` variant + `prefers-color-scheme`.

```ts
// tailwind.config.ts
export default {
  darkMode: 'media', // or 'class' if you offer a manual toggle
}
```

| Surface             | Light           | Dark            |
|---------------------|-----------------|-----------------|
| Page background     | `#FFFFFF`       | `#000000`       |
| Card / panel        | `#F2F2F7`       | `#1C1C1E`       |
| Elevated card       | `#FFFFFF`       | `#2C2C2E`       |
| Primary text        | `#000000`       | `#FFFFFF`       |
| Secondary text      | `#3C3C43/60`    | `#EBEBF5/60`    |
| Separator           | `#3C3C43/30`    | `#54545899/60`  |
| Brand accent        | `#1DB954`       | `#30D158` (green shifted slightly for dark) |

---

## 11. Quick Checklist Before Shipping

- [ ] All touch targets ≥ 44 × 44px
- [ ] Safe-area insets applied to fixed bottom elements
- [ ] `active:scale-[0.97]` on every tappable card/button
- [ ] No `overflow-hidden` on containers wrapping `<iframe>` (breaks iOS touch events)
- [ ] Momentum scroll on all carousels (`-webkit-overflow-scrolling: touch`)
- [ ] `prefers-reduced-motion` guard on animations
- [ ] `:focus-visible` ring on all interactive elements
- [ ] `backdrop-blur` glass only where there is layered content behind it
- [ ] Nested border radii: inner radius < outer radius – padding
- [ ] `env(safe-area-inset-bottom)` on all fixed bottom bars and floating buttons
- [ ] Font stack includes `-apple-system, BlinkMacSystemFont` before Inter
- [ ] `text-rendering: optimizeLegibility` and `-webkit-font-smoothing: antialiased` on body
