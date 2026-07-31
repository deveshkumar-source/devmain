# For Toshi — PROJECT PROGRESS

## Status: Refinement & Polish Pass Complete ✅

---

## Fixes (Polish Pass — 2026-07-30)

### Critical Bugs Resolved

#### `useAudioPlayer.ts` — Stale closure in `'ended'` listener
- **Problem**: The `playNext` callback captured `state.currentIndex` from the initial render. When a track ended after switching tracks, the player tried to advance from track 0, not the actual current track.
- **Fix**: Added `currentIndexRef`, `isShuffleRef`, `isPlayingRef` refs that stay in sync with state. The `'ended'` listener now calls `playNextImmediate()` which reads from refs, never stale. Added silent `error` event handler for missing/corrupt mp3 files.

#### `useLoveTimer.ts` — Wrong elapsed time values
- **Problem**: `hours`, `minutes`, `seconds` were computed as `now.getHours()` etc. — raw wall-clock values, not elapsed duration since the love date. If it's 3pm, hours showed 15, not the actual elapsed hours.
- **Fix**: Computed elapsed time correctly from `totalMs % (86400 * 1000)`, giving true elapsed hours/minutes/seconds. Added future-date guard returning zeros if `LOVE_DATE` is in the future.

#### `SmoothScroll.tsx` — RAF loop leak on unmount
- **Problem**: Lenis's animation loop used `requestAnimationFrame` without storing the ID, so the cleanup `lenis.destroy()` call left the loop running indefinitely, calling `lenis.raf()` on a destroyed instance.
- **Fix**: RAF ID stored in `let rafId`, cancelled in cleanup before `lenis.destroy()`.
- **New**: Added `prefers-reduced-motion` check — Lenis is skipped entirely when set.
- **New**: Added `'lenis-scroll-to'` CustomEvent listener so child components can trigger smooth scroll without a shared store.

#### `EndingSection.tsx` — Stale heart particle targets on resize
- **Problem**: Heart targets were computed once using initial `canvas.width/height`. On resize, the canvas dimensions updated but targets stayed at old coords — the heart shape would be off-center/wrong-size.
- **Fix**: Extracted `buildHeartTargets(w, h)` as a pure function called both on init and inside the `resize` handler. `seqStartedRef` guard ensures the sequence triggers exactly once.
- **New**: Added `touchmove` listener for mobile drag interaction on the particle heart.

### Memory Leak Fixes

#### `FlipDigit` (LoveTimerSection) — setTimeout leak on unmount
- **Problem**: `useEffect` set a 360ms timeout for the flip animation but didn't clean it up on unmount, causing React state-update-on-unmounted-component warnings.
- **Fix**: Timer ID stored in `timerRef.current`, cleared in the effect cleanup function.

#### `WaveformViz` (VinylPlayer) — Canvas never resized
- **Problem**: Canvas width/height was set once via `offsetWidth` on mount and never updated if the player panel reflowed or the window resized.
- **Fix**: `ResizeObserver` attached to the canvas element, calling `setSize()` whenever the canvas dimensions change.

### Responsive / Mobile Fixes

#### `VinylPlayer.tsx` — Width overflow on mobile
- **Problem**: Player panel hardcoded to `360px` — on 360px-wide phones, this overflowed the viewport.
- **Fix**: Changed to `min(360px, calc(100vw - 48px))` so it always fits.

#### `VinylPlayer.tsx` — Missing safe-area insets
- **Problem**: Fixed button and panel positioned without `env(safe-area-inset-bottom)` — overlapped home indicator on notched phones.
- **Fix**: Both the trigger button and panel bottom use `env(safe-area-inset-bottom, 0px)`.

#### `globals.css` — Horizontal scroll prevention, touch targets, fluid type
- Added `max-width: 100vw` to `body` to eliminate any residual horizontal scroll.
- Added `min-height: 44px; min-width: 44px` to `.btn-brush` and controls for touch accessibility.
- Added fluid `clamp()` headline utilities: `.headline-xl`, `.headline-lg`, `.headline-md`, `.body-fluid`.
- Added `prefers-reduced-motion` CSS kill-switch disabling all transitions/animations at OS level.
- Added mobile blur reduction on `.glass` and `.glass-light` for GPU relief.
- Added `scrollbar-none` utility class.
- Added `safe-bottom` inset utility.

### New Features

#### `PaperAirplaneSection.tsx` — Full Journey Checkpoint Upgrade
- **Checkpoint rail**: 7-dot vertical progress indicator on the left side of the viewport, glows and scales at the active checkpoint, clickable to smooth-scroll to that checkpoint.
- **Memory cards**: Surface automatically when crossing each checkpoint (with `playChime()` sound), auto-dismiss after 4s, dismissible by ✕ button, clickable from dots too.
- **Single progress value**: Car, pins, clouds, and particles all keyed off one scroll-progress value via a `journey-progress` CustomEvent — nothing desyncs.
- **Mobile performance mode**: Fewer particles (100 vs 300), fewer trees (6 vs 14), no spotlights, no shadows, no clouds, lower pixel ratio, lower-res terrain geometry.
- **`orientationchange`** listener alongside `resize` — Three.js camera/renderer refit on rotate.
- **Checkpoint markers**: Small sphere markers along the road at each checkpoint (desktop only).

#### `config.ts` — `JOURNEY_CHECKPOINTS` array
- 7 data-driven stops (Delhi → Lucknow) with `p`, `km`, `city`, `title`, `description`, `emoji`. All component text pulled from here, nothing hardcoded in the section.

#### `sound.ts` — New sound effects
- `playPaperRustle()`: Filtered pink noise shaped to a soft paper crinkle. Used on the letter seal click.
- `playChime()`: Single bell-like tone with inharmonic overtone shimmer. Used at journey checkpoints and achievement unlocks. Lighter than `playUnlock()`.

#### `LoveLetterSection.tsx` — Paper rustle on seal
- Letter seal click now triggers `playPaperRustle()` + delayed `playChime()` instead of the generic unlock cascade.

#### `CustomCursor.tsx` — Touch fallback & reduced-motion
- Touch devices get `touchstart` delegation → `playPop()` for audio feedback on interactive elements.
- Cursor animation loop skipped entirely if `prefers-reduced-motion` or `hover: none` detected.

#### `useScrollProgress.ts` — New exports
- All scroll handlers now RAF-throttled via `createThrottledScrollHandler()`.
- New `usePrefersReducedMotion()` hook — lazy-initialised from `matchMedia`, listens for live changes.

---

## Architecture Notes

- **Lenis external scroll**: `SmoothScroll.tsx` listens for `window.CustomEvent('lenis-scroll-to', { detail: { target, offset, immediate } })`. Dispatch from any component to trigger smooth scroll. No store needed.
- **Three.js progress**: `PaperAirplaneSection` dispatches `journey-progress` CustomEvent on each scroll tick, received by the Three.js rAF loop via `window.addEventListener('journey-progress', ...)`. This decouples the React scroll state from the render loop without `useEffect` chains.
