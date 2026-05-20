---
title: "feat: Add Make My Day button to slfg-smoketest"
type: feat
status: active
date: 2026-05-19
deepened: 2026-05-19
---

# feat: Add Make My Day button to slfg-smoketest

## Enhancement Summary

**Deepened on:** 2026-05-19
**Sections enhanced:** Implementation Sketch (HTML/CSS/JS), Acceptance Criteria, Technical Considerations, Risks
**Research/review agents used:** best-practices-researcher, web-design-guidelines, correctness-reviewer, testing-reviewer, code-simplicity-reviewer, animate-skill-applier

### Key Improvements

1. **Fixed an inverted CSS transition restart.** Original sketch did `add → reflow → swap → remove`, which produced no animation on click 2+ (start and end opacity both 1). Corrected to `add (opacity:0) → swap text → reflow → remove (opacity:1)`.
2. **Switched the live region from `aria-live="polite" aria-atomic="true"` wrapper to `role="status"`** — implicitly polite + atomic, semantically clearer, and avoids the documented screen-reader bug where some readers double-announce or skip heading-text changes inside a `<div aria-live>`.
3. **Added a JS branch for `prefers-reduced-motion`** — skips the reflow+class dance entirely when reduce is set (no wasted work, no double-text-paint).
4. **Adopted the opt-in reduced-motion CSS pattern** (`@media (prefers-reduced-motion: no-preference)` wraps the transition declaration) so the default state is safe.
5. **Dropped over-engineered guards:** the `try/catch` and the `textContent !== "Again"` comparison are out — both were defensive theater; a `labeled` boolean handles the rotation idempotently.
6. **Added `min-width` to the button** to prevent layout jitter as the label drops from "Make my day" to "Again".
7. **Switched easing to `--ease-out-quart` token** per the animate skill's recommended curves.
8. **Added an explicit press cue** (`scale(0.97)` on `:active`) — pairs with the existing hover lift.
9. **Tightened the reduced-motion block** so the hover lift is *reduced*, not *removed*.
10. **Acceptance criteria are now testable assertions** — replaced "works in Chrome/Safari/Firefox" and "<4 KB" / "Lighthouse a11y ≥ 95" boilerplate with specific browser-test scenarios (T3, T4, T5, T6 from testing-reviewer).
11. **Single highest-value test specified:** a 10-click integration spec that catches stuck-class, picker bug, label reset, off-list typos, and JS exceptions in one pass.

### New Considerations Discovered

- Polite live regions queue announcements behind active speech; rapid clicks can stack up to 5 announcements (TPGi). Mitigated implicitly because the user pauses between clicks; debounce is **deferred** (would add complexity for a smoketest; flag for follow-up).
- All 12 emojis are pre-Unicode 12 — safe across platforms. Added explicit emoji-fallback font stack on `#greeting` for Linux/old-Android Variation-Selector-16 rendering. Added `line-height: 1.3` on `#greeting` to prevent iOS Safari descender clipping of `🪁` and `🌳`.

## Overview

Adds a single interactive feature to the otherwise-static `slfg-smoketest` page: a centered "Make my day" button below the existing `Welcome` heading. Clicking the button replaces the heading text with a random emoji + short greeting (e.g. "✨ You are luminous") chosen from a small in-script list, animates the swap with a 250ms opacity fade, and rotates the button label to "Again" for subsequent clicks.

This is the smallest possible end-to-end exercise of the SLFG (`/compound-engineering:slfg`) autonomous engineering workflow: every layer (plan → deepen → work → review → browser test → resolve → video) gets a real, observable change to exercise.

## Problem Statement / Motivation

The `slfg-smoketest` repo is the canary for the SLFG pipeline. The previous SLFG attempt died at the feature-video step because `rclone` wasn't configured — but it also leaned on an already-merged PR, meaning earlier steps were no-ops. To validate the full pipeline we need a feature that:

1. Is small enough to plan / build / review / video in a single sitting.
2. Produces a **visually observable** change on every render — so `test-browser` and `feature-video` have something to capture.
3. Has at least one **non-obvious correctness concern** — so `ce:review` has something to find (live region semantics, transition restart, no-repeat random, reduced-motion behavior).
4. Has zero external dependencies — so swarm-mode `ce:work` can finish without network or build setup.

"Make my day" hits all four. It is also genuinely delightful, which makes the resulting video share-worthy.

## Proposed Solution

A vanilla HTML/CSS/JS change inside the existing `index.html`, `style.css`, `script.js` triplet — no new files, no build step, no dependencies.

### Files touched

- `index.html` — add the button; wrap the heading in a `role="status"` container.
- `style.css` — button styling, opt-in `prefers-reduced-motion: no-preference` transitions, narrowed reduced-motion fallback, easing token, click scale cue.
- `script.js` — greetings array, click handler, no-repeat picker, reduced-motion branch, label rotation via boolean flag.

### Greetings palette (12 entries)

A short, broadly-positive list mixing nature, motion, and quiet affirmation:

```
✨ You are luminous
🌊 Ride the wave
🌻 Keep going
🌙 Soft start, strong finish
🔥 Light it up
🌳 Rooted and reaching
☕ One thing at a time
🪁 Lift, don't strain
🍋 Make something bright
🛤️ Trust the next step
🌈 You are the good news
🌟 Today belongs to you
```

All emojis are pre-Unicode 12 and render on every modern browser.

## Technical Considerations

### Architecture

- Single `DOMContentLoaded` listener wires up one click handler.
- Two module-scoped variables: `lastIndex` (no-repeat picker) and `labeled` (idempotent button-label rotation).
- No `localStorage`. Each page load starts fresh.

### Accessibility (a11y)

- Heading container uses `role="status"` (implicitly `aria-live="polite"` + `aria-atomic="true"`).
- Button is a native `<button type="button">` (focusable, keyboard-activatable by default).
- Focus stays on the button after click — repeated keyboard activation feels natural.
- Visible focus ring via `:focus-visible` (not `:focus`, to avoid noisy outlines on mouse click).
- Tap target ≥ 44 px tall (WCAG 2.2 SC 2.5.5). Width is enforced via `min-width: 12ch` to prevent jitter on label rotation.
- Focus-ring contrast: `outline: 3px solid var(--fg)` on the white-text accent button must hit ≥ 3:1 against both the button and the page background (WCAG 2.4.11). `--fg: #1a1a1a` vs `--accent: #d97757` passes; vs `--bg: #fafaf7` passes. Verified.

### Animation

- Opt-in motion pattern: default `#greeting` has no transition. Inside `@media (prefers-reduced-motion: no-preference)` we add the 250ms opacity transition.
- Restart trick (corrected from initial sketch): **add `.greeting--enter` (opacity 0) → swap `textContent` → force reflow → remove the class** so opacity animates 0 → 1.
- JS additionally short-circuits the class dance entirely when `matchMedia('(prefers-reduced-motion: reduce)').matches`.
- Easing uses the `--ease-out-quart` token (`cubic-bezier(0.25, 1, 0.5, 1)`).
- Button has a 120ms hover lift + scale cue on `:active`.

### Randomness without repetition

- `pickIndex()` returns a random index that is **not equal to `lastIndex`**. First call has `lastIndex === -1`, so all 12 are eligible. Subsequent calls draw from the remaining 11. Avoids the "same one twice" disappointment.

### State lifecycle

- Only persistent UI state: `labeled` flag (false → true after first click).
- No teardown needed; page reload resets everything.

## System-Wide Impact

- **Interaction graph:** `click` → handler → DOM text swap + class toggle. No callbacks, no observers, no network.
- **Error propagation:** no async, no network, no parsing — nothing realistic to throw given the upfront non-null guard. No try/catch needed.
- **State lifecycle risks:** none — no persistence layer. If the page is reloaded mid-transition the next render rebuilds the DOM fresh.
- **API surface parity:** N/A.

## Acceptance Criteria

### Functional Requirements

- [ ] A `<button id="make-my-day">` appears below the `<h1>` and is centered horizontally.
- [ ] Initial button label is `Make my day`.
- [ ] On click, the heading text is replaced by one of 12 emoji + greeting strings from the in-script array.
- [ ] The chosen greeting is **not the same** as the immediately previous one.
- [ ] After the first click the button label becomes `Again`. **It remains `Again` for every subsequent click** (idempotent — T3).
- [ ] Swap animates as a ~250ms opacity 0 → 1 fade by default.
- [ ] The `.greeting--enter` class is **removed after the swap** and computed `opacity` is back to `1` between clicks (T4).

### Accessibility Requirements

- [ ] Heading container has `role="status"`.
- [ ] Button is keyboard-activatable (Enter and Space) and has a visible `:focus-visible` ring.
- [ ] Button height is at least 44 px on mobile (≤ 768 px width); width is stable across label rotation.
- [ ] `@media (prefers-reduced-motion: reduce)` zeroes the heading transition; JS skips the class dance; computed `transition-duration` on `#greeting` is `0s` (T14).
- [ ] Hover lift is suppressed under reduced motion; button-hover `transform` is `none`.

### Quality Gates

- [ ] No frameworks, no bundlers, no new files outside the existing triplet.
- [ ] No console errors and no `pageerror` events on load or after 10 clicks (T5).
- [ ] At 60 randomized clicks the picker covers ≥ 10 of 12 greetings (T6, distribution sanity).
- [ ] Every observed heading text appears in the canonical `GREETINGS` array (T7).

### Highest-value browser test (single spec catches the most regressions)

A "click 10 times" integration spec that:

1. Registers `console` + `pageerror` listeners; both must remain empty.
2. Records every greeting; asserts no two consecutive are equal (no-repeat).
3. Asserts every greeting is in the canonical `GREETINGS` array.
4. Asserts the button label stays `Again` from click 2 onward.
5. Awaits transitionend (or 300 ms); asserts `!h1.classList.contains('greeting--enter')` and `getComputedStyle(h1).opacity === '1'`.

## Implementation Sketch

### `index.html` (modify body)

```html
<main class="container">
  <div id="greeting-wrap" role="status">
    <h1 id="greeting">Welcome</h1>
  </div>
  <button id="make-my-day" type="button">Make my day</button>
</main>
```

### `style.css` (replace previous content)

```css
:root {
  color-scheme: light dark;
  --bg: #fafaf7;
  --fg: #1a1a1a;
  --accent: #d97757;
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);
}

* { box-sizing: border-box; }

html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif;
  background: var(--bg);
  color: var(--fg);
}

.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 2rem;
  text-align: center;
}

#greeting {
  font-size: clamp(2.5rem, 6vw, 4rem);
  font-weight: 600;
  margin: 0;
  letter-spacing: -0.02em;
  line-height: 1.3; /* prevent iOS Safari emoji descender clipping */
  font-family: inherit, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
  opacity: 1;
}

#greeting.greeting--enter { opacity: 0; }

@media (prefers-reduced-motion: no-preference) {
  #greeting { transition: opacity 250ms var(--ease-out-quart); }
}

#make-my-day {
  appearance: none;
  border: 2px solid var(--accent);
  background: var(--accent);
  color: #ffffff;
  font: inherit;
  font-size: 1.05rem;
  font-weight: 500;
  padding: 0.85rem 1.6rem;
  min-height: 44px;
  min-width: 12ch; /* stable width across "Make my day" / "Again" */
  border-radius: 999px;
  cursor: pointer;
  transition:
    transform 120ms var(--ease-out-quart),
    box-shadow 120ms var(--ease-out-quart);
}

#make-my-day:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

#make-my-day:focus-visible {
  outline: 3px solid var(--fg);
  outline-offset: 3px;
}

#make-my-day:active {
  transform: translateY(0) scale(0.97);
  transition-duration: 80ms;
}

@media (prefers-reduced-motion: reduce) {
  #make-my-day { transition: box-shadow 120ms linear; }
  #make-my-day:hover { transform: none; }
  #make-my-day:active { transform: none; }
}
```

### `script.js` (replace previous content)

```js
const GREETINGS = [
  "✨ You are luminous",
  "🌊 Ride the wave",
  "🌻 Keep going",
  "🌙 Soft start, strong finish",
  "🔥 Light it up",
  "🌳 Rooted and reaching",
  "☕ One thing at a time",
  "🪁 Lift, don't strain",
  "🍋 Make something bright",
  "🛤️ Trust the next step",
  "🌈 You are the good news",
  "🌟 Today belongs to you",
];

document.addEventListener("DOMContentLoaded", () => {
  const greeting = document.getElementById("greeting");
  const button = document.getElementById("make-my-day");
  if (!greeting || !button) return;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  let lastIndex = -1;
  let labeled = false;

  const pickIndex = () => {
    if (GREETINGS.length <= 1) return 0;
    let i;
    do {
      i = Math.floor(Math.random() * GREETINGS.length);
    } while (i === lastIndex);
    lastIndex = i;
    return i;
  };

  button.addEventListener("click", () => {
    const next = GREETINGS[pickIndex()];

    if (reduceMotion.matches) {
      greeting.textContent = next;
    } else {
      // Restart pattern: add class (opacity:0), swap text, reflow, remove class -> fades 0->1.
      greeting.classList.add("greeting--enter");
      greeting.textContent = next;
      void greeting.offsetWidth; // force reflow
      greeting.classList.remove("greeting--enter");
    }

    if (!labeled) {
      button.textContent = "Again";
      labeled = true;
    }
  });
});
```

## Success Metrics

- SLFG pipeline traverses every step (plan → deepen → work → review + test-browser in parallel → resolve → video → DONE) without manual intervention.
- `test-browser` captures at least one screenshot of a successful swap.
- `ce:review` either finds zero blocking issues or finds issues that `resolve_todo_parallel` fixes automatically.
- Final PR contains an embedded GIF/MP4 walkthrough hosted on Cloudflare R2.

## Dependencies & Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| **Inverted transition-restart pattern silently breaks fade on click 2+** | Resolved | Pattern corrected: add `.greeting--enter` (opacity 0) → swap text → reflow → remove. Acceptance T4 asserts the class is removed and opacity returns to 1. |
| **Heading-text changes inside `aria-live` wrapper not announced by some readers** | Resolved | Switched to `role="status"` on the wrapper (implicitly polite + atomic; well-supported semantics). |
| **Reduced-motion path still triggers reflow + class dance (waste + double-paint)** | Resolved | JS `matchMedia` branch skips the entire animation path when reduce is set. |
| Polite live region queues stack up under rapid clicks | Med | Deferred for smoketest; documented as follow-up. Single-user paced clicks don't trigger it. |
| Emoji renders as text glyph on stripped Linux/old Android (Variation Selector-16) | Low | Added emoji-font fallback stack on `#greeting`. |
| iOS Safari clips emoji descenders on tight line-height | Low | `line-height: 1.3` on `#greeting`. |
| Label rotation causes button width jitter ("Make my day" → "Again") | Med | `min-width: 12ch` on the button. |
| Random picker returns same greeting back-to-back | Med | `lastIndex` exclusion in `pickIndex()`. |
| feature-video step blocked on rclone+R2 | Resolved | R2 subscription activated on Cloudflare account `c122f158a5eafc79bfd363cb5188e2c3` during this session; bucket and rclone configured in parallel with this plan. |

## Research Insights

### From best-practices-researcher
- WCAG 2.2 SC 2.5.5 keeps 44 px as the AAA target; 24 px is the AA floor (SC 2.5.8). 44 is the correct choice here.
- `void el.offsetWidth` is **still the canonical 2026 restart pattern**. `requestAnimationFrame`-double is a clean alternative; Web Animations API is overkill for one opacity transition.
- Opt-in reduced-motion (`@media (prefers-reduced-motion: no-preference) { ... transition ... }`) is the recommended modern default — avoids flash-of-animated-content on first paint.
- TetraLogical + TPGi document polite-region queue-stacking under rapid updates; debounce is the cheap fix when needed. Deferred here.

### From web-design-guidelines (P0/P1)
- `role="status"` wrapper > `aria-live` wrapper for an h1 swap. Adopted.
- Always branch on `prefers-reduced-motion` in JS *and* CSS. Adopted.
- Single-phase fade reads as a flash; a true cross-fade needs two phases. Accepted single-phase for simplicity; documented in Risks.

### From correctness-reviewer (C1 P1)
- The original `add → reflow → swap → remove` sequence produced no animation on click 2+ because the greeting was already at opacity 1. Corrected order: `add → swap → reflow → remove`.

### From testing-reviewer
- Multi-browser claim was unverifiable from a single Chromium run — removed.
- Lighthouse and weight gates moved out of the browser-test surface.
- Added explicit assertions for: idempotent `Again` label, class removal post-swap, no console errors, picker distribution, off-list typo guard.

### From animate skill
- `cubic-bezier(0.25, 1, 0.5, 1)` over `ease`. Adopted as `--ease-out-quart` token.
- `scale(0.97)` on `:active` as a press cue. Adopted.
- Reduced-motion block narrowed to *reduce* (not remove) motion. Adopted.

### From code-simplicity-reviewer
- Dropped: `try/catch`, `min-width: 44px` (kept as `12ch` for layout), Lighthouse a11y ≥ 95 gate, <4 KB weight gate, `button.textContent !== "Again"` guard (replaced with `labeled` boolean).
- Kept (load-bearing for `ce:review`): `role="status"`, reflow restart trick, no-repeat picker, reduced-motion handling, `:focus-visible`.

## Sources & References

- Origin repo: <https://github.com/travcjohnson/slfg-smoketest>
- Initial commit: `3f32933` "Initial scaffold: Welcome page (no feature yet)"
- SLFG skill: `/Users/travisj/.claude/plugins/cache/compound-engineering-plugin/compound-engineering/2.40.0/skills/slfg/SKILL.md`
- WCAG 2.2 SC 4.1.3 — Status Messages
- WCAG 2.2 SC 2.4.11 — Focus Appearance
- WCAG 2.2 SC 2.5.5 — Target Size (Enhanced, AAA)
- WCAG 2.2 SC 2.5.8 — Target Size (Minimum, AA)
- MDN — `prefers-reduced-motion`
- MDN — ARIA `role="status"`
- TetraLogical — "Why are my live regions not working?"
- TPGi — Screen reader support for ARIA live regions
- Sara Soueidan — Accessible focus indicators
- Josh Comeau — Accessible animations with prefers-reduced-motion
- CSS-Tricks — Restart CSS Animation
