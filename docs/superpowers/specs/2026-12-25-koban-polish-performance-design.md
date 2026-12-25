# KOBAN IMPERIAL — Visual Refinement & Performance Design

**Date:** 2026-12-25
**Status:** Approved in brainstorm (sections 1–3); awaiting spec review before planning
**Scope:** One implementation plan covering visual polish and a light-touch performance pass

---

## 1. Context and current state

The site is a Vite 8 + React 19 + Tailwind v4 single-page app (`src/App.tsx`) for "KOBAN IMPERIAL — Bento Box Builder", styled as an imperial lacquer restaurant: vermilion `#C8281E`, gold `#D4AF37`, parchment `#F6F1E5`, obsidian `#0E0D0C`, matcha `#123C30`, with Cinzel, Cormorant Garamond, Noto Serif SC, Noto Sans JP, JetBrains Mono, and Plus Jakarta Sans.

Already landed in the working tree (not yet committed):

- Typography bug fixed: `font-[var(--font-display)]`-style arbitrary classes compiled to invalid `font-weight`; headings now use generated utilities `font-display`, `font-serif-cjk`, `font-jp` and render Cinzel / Noto Serif SC / Noto Sans JP correctly.
- Google Fonts removed; six subsetted variable fonts self-hosted in `public/fonts/` (~318 KB total) with `@font-face` in `src/index.css` and preloads in `index.html`.
- All raster assets converted to WebP (~21 MB → ~2.0 MB); originals removed; originals backed up outside the repo.

Measured current production build (dist emitted by `bunx vite build`):

| Item | Current |
| --- | --- |
| JS | 724 KB raw / 227 KB gzip in one chunk (`dist/assets/index-*.js`) |
| CSS | 101 KB raw (`dist/assets/index-*.css`) |
| Animation libs in initial bundle | `gsap` + `ScrollTrigger` (~32 KB gzip) and `lenis` (~11 KB gzip) |
| Preloader timeline | 1550 ms progress + 220 ms pause + 1780 ms door/zoom sequence (~3.6 s + mount) |
| Conveyor images | 8 remote WebPs on `cdn.21st.dev`, ~730 KB total, used as CSS `mask` URLs |
| Hero media | `WoodenTurntable` mounted twice in `App.tsx` (desktop wrapper `hidden lg:flex` + mobile wrapper `lg:hidden`), so the hidden copy still requests up to 8 dish images |
| Git | Only `README.md` is committed (`6234ba6 first commit`); everything else is untracked working-tree state |

Git remote `origin` is `https://github.com/himanshu201031/Koban-imperial-resto.git`.

---

## 2. Goals, non-goals, and decisions

**Goal:** Make the existing KOBAN IMPERIAL experience feel more polished and load faster without changing its identity or feature set.

**Decisions taken in the brainstorm:**

1. One combined spec for visual polish + performance.
2. Visual changes **refine within the incumbent identity** — no rebrand, no section reordering, no new art direction.
3. Performance is judged with a **mobile-first measurable budget**: LCP ≤ 2.5 s on an emulated 4G / mid-tier mobile profile, initial JS ≤ 200 KB gzip, below-fold media off the critical path, before/after numbers on a production build.
4. Preloader stays as a **short signature** (~1.6–1.8 s), not a quick fade and not the full-length cinematic.
5. All features and content are preserved; the 8 remote conveyor images are **self-hosted** under `public/assets/media/`.
6. **Approach B (light touch)** for performance: do not lazy-split React components or routes, and do not add prerendering/SSR. Only defer the animation runtime, trim the preloader, and fix media loading.

**Non-goals (out of scope):**

- Approach A (`React.lazy` splits for `HomeBelowFold`, `SubPages`, `CheckoutDrawer`) or Approach C (prerendering / static shell / framework migration).
- New features, copy rewrites, section reordering, palette or typeface changes.
- Committing or pushing the website changes (only this spec and later implementation-plan artifacts are committed, plus implementation commits once the plan says so).
- Changing the Vite `copy-unbundled-src-assets` plugin behaviour (`/src/assets/...` URLs depend on it).

---

## 3. Section A — Visual refinement

Palette, typography pairing, section order, and art direction stay as they are. Each item below addresses a defect observed in the screenshot pass.

### V1. Editorial italic (Cormorant actually used)

**Problem:** `font-display italic` is applied at `src/components/TastingAdShowcase.tsx:240` and `src/components/ImperialMenuSpread.tsx:153`. Cinzel has no italic face, so browsers synthesize an oblique (and `--font-display` stacks Cinzel first, so Cormorant Garamond italic never renders) even though the Cormorant italic font file is already loaded.

**Design:**

- Add a `.font-editorial` utility in `src/index.css` outside `@theme` (a plain class in the utilities layer or unlayered, since Tailwind v4 does not generate a family named via arbitrary variable):

  ```css
  .font-editorial {
    font-family: "Cormorant Garamond", "Cinzel", "Noto Serif SC", serif;
    font-style: italic;
    font-weight: 500;
  }
  ```

- Replace `font-display italic` with `font-editorial` at both sites and bump the size so the italic has presence:
  - `TastingAdShowcase.tsx:240`: `mt-3 font-editorial text-xl sm:text-2xl leading-snug text-[#D4AF37]/95` (currently `font-display italic text-lg sm:text-xl`).
  - `ImperialMenuSpread.tsx:153`: `font-editorial text-lg sm:text-xl text-[#D4AF37]` (currently `font-display italic text-base sm:text-lg`).
- No `data-reveal` attributes are removed or changed.
- Copy on those two lines is unchanged, so the existing subset font covers every glyph. Any future copy change in Cormorant italic requires re-running the font-subsetting script (the glyph subset is built from characters present in `src/` and `index.html`).

### V2. Contact section legibility

**Problem:** `InkWashContactSection` (`src/components/ImperialHomeSections.tsx:586`) lays a wash of `from-[#F6F1E5]/30 via-[#F6F1E5]/55 to-[#F6F1E5]/90` over the dark ink-mountain image. The left column (headline, paragraph at `text-[#1A1715]/80`) sits on the 30–55% zone, and the effective text contrast can fall near/below WCAG AA.

**Design:**

- Replace the single diagonal-wash overlay with breakpoint-aware opacity:
  - Base (mobile/tablet, stacked): `bg-gradient-to-b from-[#F6F1E5]/92 via-[#F6F1E5]/82 to-[#F6F1E5]/72`
  - `lg:` (text left, art right): `lg:bg-gradient-to-r lg:from-[#F6F1E5]/94 lg:via-[#F6F1E5]/76 lg:to-[#F6F1E5]/30`
- Keep the `inkMountain` image, its `alt`, and `data-parallax="24"` untouched; the painting stays readable on the right on desktop and as texture on mobile.
- Keep the form card (`bg-[#F6F1E5]/92 backdrop-blur-md`) as is.
- Acceptance: left-column paragraph (`text-sm text-[#1A1715]/80`) and labels (`text-[11px] text-[#1A1715]/80`) composite to ≥ 4.5:1 against their backdrop across the full width of the text column at 1440 px and 390 px.

### V3. Menu highlights on mobile (`#menu-highlights`)

**Problem:** At 390 px the filter pill bar (`ImperialHomeSections.tsx:138`, `inline-flex flex-wrap ... rounded-full`) wraps into two ragged rows, and the count line (`:168–172`) wraps so the last word is stranded ("BAG" alone on a line).

**Design:**

- **Filter pill bar:** single scrollable row on mobile instead of wrapping.
  - Container: `flex w-full max-w-full sm:w-auto sm:inline-flex items-center gap-1 overflow-x-auto no-scrollbar p-1.5 rounded-full border border-[#D4AF37]/45 bg-[#1C1917] shadow-[...]` (drop `flex-wrap`; the existing `.no-scrollbar` utility is already defined in `src/index.css`).
  - On `sm:` and up, keep the centered wrap layout (`sm:flex-wrap sm:justify-center sm:overflow-visible`).
  - Tab buttons: add `shrink-0` and a mobile-friendly hit height (`min-h-11 sm:min-h-0 sm:py-1.5`, keep `px-4`). Preserve the `layoutId="exclusive-filter-pill"` motion pill.
- **Count / action line:** split into two spans so each sits on a deliberate line on mobile and one line on `sm:`:
  - Count: `Showing N dish(es)` (existing pluralization).
  - Detail: `Pack into Bento or Bag` when `activeTab === 'All'`, otherwise `in {activeTab}`.
  - Markup: block layout on mobile (`flex flex-col items-center gap-0.5 sm:block`), detail span `whitespace-nowrap` (short enough at 390 px: "Pack into Bento or Bag" at 11 px tracked ≈ 220 px) — remove the leading `·` on mobile (use a separate separator span hidden below `sm:`).
- **Consistency (same pattern):** the `SPREAD_TABS` pill strip in `ImperialMenuSpread.tsx:184` uses the same wrap-capable container. Do not change it pre-emptively; if verification at 390 px shows it wrapping into two rows, apply the same single-row scroll treatment (`max-w-full overflow-x-auto no-scrollbar`, `shrink-0` tabs).

### V4. Imperial menu rows on mobile (`#imperial-menu`)

**Problem:** In `renderLine` (`src/components/ImperialMenuSpread.tsx:73–129`) the meta line has the description as `truncate` and the Japanese name as `shrink-0` beside it (`:115–125`). At 390 px the description is cut to a stub while the Japanese name crowds it; the row hierarchy reads backwards. (The filter strip and other menu rows are fine.)

**Design:**

- Re-order the row hierarchy consistently at all breakpoints (simpler than breakpoint forks, and it reads like a printed menu):
  1. **Eyebrow line:** Japanese name (`item.jpName`, `font-serif-cjk text-[11px] text-[#D4AF37]/85 tracking-[0.08em]`) on its own line at the top, with the transient `Added` label right-aligned on the same line when `justAdded`.
  2. **Title line:** unchanged structure — dish name (`uppercase`), optional flame, dotted leader, price, and the circular add/check glyph.
  3. **Detail line:** `item.detail` in `text-[11px] leading-relaxed text-[#F6F1E5]/62 line-clamp-2` (wrap up to two lines, no `truncate`, no `whitespace-nowrap`).
- Keep `data-stagger-item`, the click handler, hover border/background, and `min-h` tap area. Ensure the whole row stays ≥ 44 px tall including on hover states.
- Japanese names are never truncated; they may wrap naturally if long.

### V5. "Book Table" CTA on mobile (`#timing`)

**Problem:** `TimingAndLocation` hides the primary conversion CTA below `sm` (`ImperialHomeSections.tsx:503–509`, `hidden sm:inline-flex`).

**Design:**

- Show the button at every breakpoint. Because the address card is a single row (`flex items-center gap-5` with icon, text, button), restructure the card's content wrapper so the button drops beneath the address on mobile:
  - Card stays `bg-[#181513] … p-5 flex items-start gap-4 sm:items-center sm:gap-5` (icon column unchanged).
  - Text column holds hours/address and, below `sm`, the button; on `sm+` the button sits inline at the end of the row as today.
- Button style: match the site's primary vermilion CTA — `inline-flex items-center justify-center gap-2 min-h-11 w-full sm:w-auto sm:shrink-0 px-4 py-2.5 rounded-md bg-[#C8281E] text-[#F6F1E5] text-xs font-extrabold uppercase tracking-wider hover:bg-[#B91C1C] transition-colors cursor-pointer` plus the global focus ring (V6).
- Keep `onClick={onReserveClick}` wiring unchanged. Keep the card's gold `shadow-[6px_6px_0px_#D4AF37]`.

### V6. States, focus, tap targets, reduced motion

All changes live in `src/index.css` plus targeted class tweaks; existing component-level `focus-visible:ring-*` styles stay (they match the palette).

1. **No faux font styles:** in `@layer base`, `html { font-synthesis: none; }` so browsers never synthesize oblique/bold for Cinzel, Cormorant, or the CJK serif.
2. **Global focus ring:** in `@layer base`:

   ```css
   :where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
     outline: 2px solid var(--color-imperial-gold);
     outline-offset: 2px;
   }
   /* Light parchment sections need the vermilion ring instead of gold */
   #menu-highlights :focus-visible,
   #timing :focus-visible,
   #contact :focus-visible {
     outline-color: var(--color-cinnabar);
   }
   ```

   Components that opt out with `focus-visible:outline-none` must keep their own visible ring (audit: `WoodenTurntable.tsx`, `BentoTray.tsx`, `DecorAccents.tsx`, `sushi-conveyor-menu.tsx`, `receipt-printer.tsx` already pair `outline-none` with `focus-visible:ring-*`; anything found without a replacement ring gets the global ring instead).
3. **Tap targets ≥ 44 px:** audit interactive elements at 390 px and fix the small ones by height/padding or an expanded hit area, without changing visual size where possible. Known candidates: preloader "Enter Now" (V/P2), menu-highlights filter pills (V3), `Book Table` (V5), navbar links/mobile menu button, footer links, icon-only buttons (checkout drawer close, lightbox close, conveyor controls), and form submit/reset buttons. Text buttons use `min-h-11`; icon buttons use `size-11` or an `after:` hit-area expansion.
4. **Selection color:** `::selection { background: var(--color-imperial-gold); color: #141210; }`.
5. **Reduced motion:**
   - Wrap the app in `<MotionConfig reducedMotion="user">` (from `motion/react`) in `src/main.tsx` (`<MotionConfig reducedMotion="user"><App /></MotionConfig>`) so Motion disables transform/layout animations globally while keeping opacity.
   - CSS fallback in `src/index.css`: inside `@media (prefers-reduced-motion: reduce)`, clamp `animation-duration`/`transition-duration` to `0.01ms` for non-essential animations and set `scroll-behavior: auto` (exclude elements where a transition is the only feedback, e.g. keep color changes instant, which is the same effect).
   - GSAP/Lenis are not loaded at all for reduced motion (see P1); preloader is skipped (see P2). Reveal targets are never pre-hidden by CSS, so reduced-motion visitors see all content.
6. **Hidden-until-animated safety:** no CSS rule may leave `[data-reveal]`, `[data-stagger-item]`, `[data-ink-reveal]`, or `[data-ad-stage]` children invisible when scripts fail or the animation runtime never loads.

---

## 4. Section B — Performance (Approach B: light touch)

### P1. Deferred motion runtime (`gsap` + `ScrollTrigger` + `lenis`)

**Files:** new `src/lib/motionRuntime.ts`, rewritten `src/hooks/useLenisGsap.ts`, call site in `src/App.tsx` unchanged (`useLenisGsap(currentPage, preloaderDone)`).

**Design:**

- `motionRuntime.ts` owns a single cached loader:

  ```ts
  export interface MotionRuntime {
    gsap: typeof import('gsap').default;
    ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
    Lenis: typeof import('lenis').default;
  }
  export function prefersReducedMotion(): boolean;
  export function loadMotionRuntime(): Promise<MotionRuntime | null>;
  ```

  - `loadMotionRuntime` returns a memoized promise that runs `Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')])`, registers `ScrollTrigger` once (`gsap.registerPlugin(ScrollTrigger)`), and resolves to `{ gsap, ScrollTrigger, Lenis }`.
  - On failure it resolves `null` and clears the cached promise so a later call can retry.
  - Types only come from `import type` in the rest of the app (`useLenisGsap` uses `import type Lenis from 'lenis'`), so nothing pulls the libraries into the main chunk.
- `useLenisGsap(activePage, ready)` rewritten as two effects plus stable callbacks:
  1. **Mount effect (warm-up):** if `prefersReducedMotion()` is true, do nothing. Otherwise call `loadMotionRuntime()` immediately so the ~43 KB gzip runtime downloads in parallel with the preloader and is ready before `ready` flips to `true`.
  2. **Session effect on `[activePage, ready]`:** if `!ready` or reduced motion, return. Otherwise set `cancelled = false`, `await loadMotionRuntime()`; if cancelled or `null`, return. Then, before building ScrollTriggers:
     - Create Lenis once (`lerp: 0.085`, `smoothWheel: true`, `wheelMultiplier: 0.95`), attach `lenis.on('scroll', ScrollTrigger.update)`, register the ticker function (`lenis.raf(time * 1000)` via `gsap.ticker.add`) and `gsap.ticker.lagSmoothing(0)`. Store in `lenisRef`.
     - Build everything the current effect builds inside one `gsap.context(() => { ... })`: `[data-reveal]` (all existing modes incl. `clip-up`), `[data-stagger-group]`, `[data-parallax]`, `[data-ad-stage]` timelines, `[data-ad-progress-fill]`, `[data-ink-reveal]`, `[data-scroll-progress]`, then `ScrollTrigger.refresh()`. The tween parameters, triggers, and `toggleActions` stay identical to today's code.
     - Cleanup: `cancelled = true`; `ctx.revert()`. Lenis stays alive across route changes.
  3. **Unmount effect (mount-only cleanup):** on unmount, remove the ticker function, destroy Lenis, null the ref.
- **Reduced motion:** no imports, no Lenis, no ScrollTriggers. Native scrolling; content visible.
- **Callbacks:** `scrollToTop` uses `lenisRef.current?.scrollTo(0, { immediate: true })` when available, else `window.scrollTo({ top: 0 })`. `scrollToSelector(selector)` queries the element; uses Lenis (`offset: -76, duration: 1.1`) when available, else native `scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })`. Both remain stable function identities (wrapped in `useCallback` with empty deps) so consumers' effects don't re-run.
- **Pacing/no-flicker:** because warm-up starts at mount, the normal case has the runtime resolved before the preloader finishes, so reveal setup runs in the same commit that flips `ready`. On a slow network where the runtime arrives late, in-view reveals play once from their from-state at that moment; nothing is ever left hidden.
- **Side effect on `App.tsx`:** remove the top-level `import gsap from 'gsap'`-style imports if any other file imports GSAP/Lenis eagerly (audit with grep; `useLenisGsap.ts` is the only current importer).

### P2. Preloader as a short signature (`src/components/ChinesePreloader.tsx`)

**Kept:** gate image `/assets/media/image_90e356d5.webp` (already preloaded with `fetchpriority="high"` in `index.html`), doorway coordinates (`DOOR_LEFT 30.0`, `DOOR_SEAM 49.9`, `DOOR_RIGHT 69.3`, `DOOR_TOP 42.8`, `DOOR_BOTTOM 88.3`), clipped gate slices, swinging double doors with `rotateY ±108`, seam glow, lantern pulses, zoom-through, bottom capsule with 金判樓 / status text / percent / progress bar, `role="status"` and `aria-label="Opening KOBAN Imperial Pavilion Gate"`.

**Changes:**

1. **Remove the four blurred flank `<img>` copies** (`ChinesePreloader.tsx:168, 182, 196, 210`). Replace each flank panel's image with a CSS-only painted backdrop: dark base `#161413` with warm radial glows positioned to echo the lantern glow and a vignette gradient toward the outer edges. The four panel geometries (left/right/top/bottom outside the square gate, `--gate-half`) and their existing overlay gradients stay unchanged so the layout is identical on desktop and portrait.
2. **Drive progress without per-frame React state.** Keep `progress` out of state: the rAF loop writes the bar fill's `style.width` and the percent label's `textContent` (and the status label switches from "Opening Gate" to "Welcome" at 100) through refs. Only `phase` (`loading | opening | entering | done`) stays in React state. The capsule's show/hide and the doors/zoom stay driven by Motion as today.
3. **Compressed timings** via named constants:
   - `PROGRESS_MS = 650` (smooth ease-out to 100%)
   - `PAUSE_MS = 50` at 100% before unlatching
   - `OPEN_MS = 480` — door swing duration (Motion transition `duration: 0.48`, same cubic-bezier `[0.62, 0.02, 0.24, 1]`), zoom-through starts at ~300 ms into opening
   - `ENTER_MS = 520` — zoom scale 2.55 + overlay fade + unmount; `onComplete` fires at done
   - Total ≈ 1.7 s from mount.
4. **Skip logic:**
   - `shouldSkip()` returns true when `prefers-reduced-motion: reduce` matches or when `sessionStorage.getItem('koban:gate-seen') === '1'`. All `sessionStorage` access is wrapped in `try/catch`; if storage throws (private mode / blocked), treat as not seen and play the short preloader.
   - When `shouldSkip()` is true on mount, call `onCompleteRef.current()` immediately and render `null` (no gate, no timers).
   - When the sequence completes (naturally or via the skip button), write `koban:gate-seen = 1` inside `try/catch`, then call `onComplete` once.
   - Session flag is only set on completion/abort of the gate, never written before the sequence starts.
5. **"Enter Now" button:** present and visibly interactive from the first frame. Bump to `min-h-11 px-4 py-2` inside the capsule, `text-[10px]` mono uppercase, gold text with a gold hairline underline/border, hover to parchment, and the global focus ring. Accessible name "Enter now — skip the opening gate". Clicking it runs the abort path: cancels timers/rAF, jumps to done, sets the flag, calls `onComplete` once, and does not depend on `imageReady`.
6. **No blocking:** the preloader remains an overlay above an already-mounted app (current architecture). Scroll locking stays as today; nothing in the page's hero entrance depends on new preloader internals. Remove the old reduced-motion 380 ms branch (handled by skip) and the unused `imageReady` fade-in if it no longer pays for itself (keep the 0.92 → 1 opacity lift while the image decode settles only if it is free; otherwise drop the state).
7. **Timers/rAF hygiene:** single `clearTimers` + `cancelAnimationFrame` cleanup on unmount; guard against double invocation of `onComplete` via a ref.

### P3. Images and media

1. **Hero / LCP priority.**
   - First visit: the gate image is already preloaded in `index.html` with `fetchpriority="high"`; keep that.
   - Hero after the gate: identify the LCP element per breakpoint from the baseline trace (expected: the hero dish/tray imagery in `BentoTray`/`WoodenTurntable`, or the hero heading text). Add `fetchpriority="high"` to the single hero image that is the LCP candidate (desktop tray image if it wins; otherwise `BentoTray`'s primary image). Do not mark more than two images `fetchpriority="high"` site-wide.
2. **Below-fold lazy loading.** Add `loading="lazy" decoding="async"` to every `<img>` that is not in the first viewport, including decorative section backgrounds used with `data-parallax`. Known targets (verify each file while editing):
   - `ImperialHomeSections.tsx`: menu-highlights background (`:89`), dish card plate images (`:207`), spotlight image (`:350`), pairing images (`:403` and neighbours), timing background (`:455`), ring dish images (`:534`), contact background (`:580`), footer pagoda image (`:~759`).
   - `ImperialMenuSpread.tsx`: torii background (`:138`), koi (`:288`), dining counter (`:341`).
   - `TastingAdShowcase.tsx`: torii background (`:22`), poster images (`:135`).
   - `SubPages.tsx`: gallery images (`:~415+`), any other subpage images.
   - `ui/sushi-conveyor-menu.tsx`: torii background and any `<img>` inside the belt section / inspector modal.
   - `CheckoutDrawer.tsx`: any dish thumbnails inside the drawer.
   - `WoodenTurntable.tsx`: mobile dish dock images only if they sit below the fold on mobile hero (the dock is part of the hero; keep it eager if it is visible there).
   - Never add `loading="lazy"` to the preloader gate image, the hero builder images, or images inside the first viewport.
   - Do not remove or rename any `data-parallax`, `data-reveal`, or `data-ad-*` attributes; GSAP selects by them.
3. **Reserved space to avoid layout shift.** Lazy images that can change layout get explicit dimensions or are wrapped in a fixed-aspect/absolutely-positioned container (most are already `absolute inset-0` or fixed-size plates; audit dish cards, spotlight, pairings, gallery, and modal imagery). Background parallax images are already absolutely positioned.
4. **One turntable, not two (`src/App.tsx:818–839` and `:894–903`).**
   - Add `src/hooks/useMediaQuery.ts`: synchronous initial value from `window.matchMedia(query).matches` (with a `typeof window` guard), subscribes to `change`, returns boolean. For this use, query `(min-width: 1024px)` matching Tailwind's `lg`.
   - In `App.tsx`, compute `isDesktop = useMediaQuery('(min-width: 1024px)')` and render `<WoodenTurntable … />` only inside the desktop column when `isDesktop` is true, and only inside the mobile column when false. The desktop wrapper stays `hidden lg:flex` and the mobile wrapper stays `lg:hidden` so no flash occurs between first paint and hydration; only one instance ever exists, so only one set of dish images is requested.
   - Props stay identical to today's two call sites; the component's internal layout is untouched apart from lazy attributes where applicable.
5. **Self-hosted conveyor images.**
   - Download the 8 `cdn.21st.dev` WebPs (`SUSHI_BELT_DISHES` in `src/components/ui/sushi-conveyor-menu.tsx:101–192`) into `C:\Users\himan\AppData\Local\Temp\opencode\cdn-backup\` first (do not commit the originals), then convert/resize to the largest rendered plate size × 2 for DPR (measure the plate/bowl diameters in the component; expected ~128–192 px). Save as `public/assets/media/conveyor-01.webp` … `conveyor-08.webp` at quality ≈ 78, target 25–45 KB each (≤ ~360 KB total, down from ~730 KB).
   - Replace the eight `image` URLs in `SUSHI_BELT_DISHES` with `/assets/media/conveyor-0N.webp`. No `cdn.21st.dev` strings remain in `src/`.
   - Each plate is currently rendered with both an `<img src={item.image}>` (`:988–995`, no `loading` attribute) and an inline CSS mask `mask: url(item.image)` on the shade overlay (`:962`, `:997`). Both trigger fetches at startup even though the belt is far below the fold. Changes:
     - Add `loading="lazy" decoding="async"` to the plate `<img>` elements and to the inspector preview images.
     - Gate the shade overlay's mask behind an `armed` state set by an `IntersectionObserver` on the section (`rootMargin: '600px 0px'`, disarm after first hit): pass `undefined` for `WebkitMask`/`mask` until armed, then the real URL. Until the image arrives, the existing flat placeholder plate (`data-placeholder`, `:984–986`) shows underneath, so nothing looks broken. If `IntersectionObserver` is unavailable, arm on mount.
     - Keep the existing `failed` (error fallback) handling and the component's reduced-motion logic untouched.
   - The inspector modal, add-to-order, and price-tier legend behaviour must be unchanged.

### P4. Build and dependency hygiene

- `package.json`:
  - Remove dependencies: `express`, `dotenv`.
  - Remove devDependencies: `tsx`, `esbuild`, `@types/express`, `autoprefixer` (Tailwind v4 via `@tailwindcss/vite` does not use PostCSS autoprefixer).
  - Keep `clsx`, `tailwind-merge` only if still imported after the audit; remove if unreferenced.
  - Rename `name` from `react-example` to `koban-imperial-bento-builder`; keep `private: true` and `version: 0.0.0` (add `"private": true` if missing).
  - Change `clean` to a cross-platform command: `node -e "require('fs').rmSync('dist',{recursive:true,force:true})"`.
  - Keep scripts `dev`, `build`, `preview`, `lint` as they are (they are the documented workflow).
- `vite.config.ts`: replace `__dirname` with `import.meta.dirname` in all four places (`distDir`, `srcAssets`, `distAssets`, `alias`) and keep the plugin logic and name unchanged. This clears Vite's `configLoader: 'native'` warning.
- Run `bun install` after editing `package.json` so `bun.lock` matches; confirm `bun run lint` and a production build still succeed.
- No `manualChunks` or other Rollup chunk tuning in this pass (Approach B keeps the component graph intact; gzip savings come from removing gsap/lenis from the entry graph).

### P5. Budgets

| Metric | Target | How measured |
| --- | --- | --- |
| First-load JS (all scripts + modulepreloads fetched before `load`) | ≤ 200 KB gzip, expected ≈ 184–190 KB gzip | production `dist` served by `vite preview`, CDP network/response sizes |
| GSAP / ScrollTrigger / Lenis in initial waterfall | absent; fetched after mount as separate chunks | network log: no `ScrollTrigger`/`lenis` bytes before mount warm-up; zero requests under reduced motion |
| Mobile LCP (emulated 4G: 1.6 Mbps down, 750 kbps up, 150 ms RTT; 4× CPU) | ≤ 2.5 s | CDP throttled run on 390×844 |
| CLS (desktop + mobile) | ≈ 0 (no forced reflow from our images) | CDP layout shift events |
| Conveyor images | local, ≤ ~360 KB total, not fetched before the belt nears viewport | network log + file sizes |
| Hidden-turntable image requests | none (only one variant's images in the log) | network log at 390×844 and 1440×900 |

If a metric misses, report the measured value and the likely cause to the user before doing any follow-up work; do not silently widen scope.

---

## 5. Verification plan

### 5.1 Production baseline (before any code edit)

1. Run `bun run lint` and `bunx vite build`. Note the Vite 8 / Rolldown Windows teardown quirk: the process can exit with code `-1073740791` after printing `✓ built`; accept the build when `dist/index.html` and hashed assets exist and are non-empty, and record whether the quirk still occurs.
2. Serve `dist` with `bunx vite preview --port 4173` (keep the dev server on `:3000` for development; measure only `vite preview`).
3. Extend the existing headless-Chrome CDP helper in `C:\Users\himan\AppData\Local\Temp\opencode\` (currently `cdp-shot.mjs`) or add a `cdp-metrics.mjs` that records: FCP, LCP (element + time), DOMContentLoaded, load, transferred bytes by resource type, JS bytes raw + gzip, image bytes, request count, CLS, and the initial JS file list. Run at 1440×900 (unthrottled desktop) and 390×844 (mobile profile + unthrottled, plus throttled slow-4G/4× CPU).
4. Save the numbers in `C:\Users\himan\AppData\Local\Temp\opencode\perf-baseline.json` for the before/after table.

### 5.2 After implementation

- Re-run the same measurement script on the new `vite preview` build and fill the budget table above; capture full-page section screenshots at 1440×900 and 390×844 (`--sections`) and review them against the earlier pass.
- **Preloader checks:** first visit in a fresh profile plays ≈ 1.7 s; reload in the same tab skips; a new tab in the same session skips; with `prefers-reduced-motion: reduce` emulated it skips and content is visible; clicking "Enter Now" at ~200 ms completes cleanly and locks/unlocks scroll correctly; blocking `sessionStorage` (init script overriding it to throw) still plays the short preloader without errors.
- **Motion runtime checks:** with reduced motion there are zero requests for GSAP/Lenis chunks; on a throttled profile the reveals play once the runtime resolves and nothing stays invisible if the request is blocked (block the chunk URL via CDP and confirm content stays visible + native scrolling works); navigating between Home/Menu/Gallery/Story/Reserve produces no duplicate ScrollTriggers and no console errors.
- **Functional matrix (manual in browser):** bento builder slot select → dish pick → seal lid → reopen; "Chef's Fill" and "Clear"; currency cycle on the receipt and price re-formatting; checkout drawer open → quantity/remove → close; receipt tear; menu-highlights tab filter and quick add to bento/bag; imperial-menu tab filter and quick add; conveyor belt add-to-order, inspector open/close, pause-on-hover, horizontal flick; gallery lightbox open/close; reserve form; contact form submit/reset; anchor navigation from the navbar and footer; mobile menu open/close.
- **Layout checks:** no horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`) at 390×844 and 1440×900 on Home and every subpage; "Book Table" visible and ≥ 44 px tall at 390 px; menu-highlights filter bar single row and count text free of orphan words at 390 px; imperial-menu rows show full Japanese names and non-truncated two-line descriptions at 390 px.
- **Contrast & focus checks:** sample computed text/background composite for the contact left column (≥ 4.5:1), new editorial italic lines (decorative subtitle ≥ 3:1 is acceptable as large text at ≥ 24 px/18.66 px bold; verify visually), and run a keyboard-only pass (Tab through nav, hero builder, sections, forms, drawer, lightbox) confirming a visible ring on every focusable element.
- **Static checks:** `bun run lint` passes; `bun run build` produces `dist`; grep confirms no `cdn.21st.dev`, no `.jpg`/`.png` image references in `src`/`index.html` (comments excepted), no `AI`/`Gemini` whole-word branding strings, no value imports (`import … from`) of `gsap`, `gsap/ScrollTrigger`, or `lenis` outside `src/lib/motionRuntime.ts` (`import type` is allowed); run `C:\Users\himan\.config\opencode\skills\impeccable\scripts\impeccable.cmd detect --json <changed files>` once at the end and address findings.
- **Build hygiene check:** `bun run build` after dependency removal; confirm `dist/src/assets` still copied by the plugin and `/src/assets/images/*.webp` URLs resolve in the preview.

### 5.3 Deliverable summary

A final report to the user containing: the before/after metrics table, the list of changed files, the conveyor-image size reduction, confirmation of each visual refinement with screenshot evidence, the checks run, and the git state (working-tree changes left uncommitted unless the user asks; spec + plan committed separately).

---

## 6. Edge cases and failure handling

| Situation | Behaviour |
| --- | --- |
| Motion runtime chunk slow or blocked | Page renders, all content visible, native scrolling works, `scrollToTop`/`scrollToSelector` use native fallbacks; failed load resolves `null` and can retry on the next route change |
| Reduced motion enabled | No GSAP/Lenis requests, preloader skipped immediately, MotionConfig strips transform/layout motion, CSS animations clamped, reveals never hide content |
| `sessionStorage` throws / unavailable | Gate plays once (short) and completion still calls `onComplete` |
| User aborts gate with "Enter Now" | Timers/rAF cleared, phase jumps to done, flag set, `onComplete` called exactly once |
| Route change while runtime is loading | Cancellation flag prevents stale GSAP context; next effect run initializes against the new page's DOM |
| Route change after runtime is loaded | Old context reverted (`ctx.revert()`), new context built on existing Lenis instance, `ScrollTrigger.refresh()` |
| Breakpoint change across 1024 px | `useMediaQuery` re-renders App; turntable unmounts from one column and mounts in the other with identical props; no duplicate instance at any time |
| Conveyor observer unsupported | If `IntersectionObserver` is undefined, set mask URLs immediately on mount (current behaviour) |
| Image fails to load | Existing `alt` text remains; layout boxes keep their reserved dimensions |
| Fonts | Self-hosted subsets already cover all current copy; new characters require re-running the subsetting script before UI copy changes |

---

## 7. Files expected to change

| File | Change |
| --- | --- |
| `src/index.css` | `.font-editorial`, `font-synthesis: none`, focus-visible rules, selection color, reduced-motion rules |
| `src/components/TastingAdShowcase.tsx` | V1 italic line, lazy/async images |
| `src/components/ImperialMenuSpread.tsx` | V1 italic line, V4 row hierarchy, lazy/async images |
| `src/components/ImperialHomeSections.tsx` | V2 contact wash, V3 filter bar + count line, V5 Book Table, lazy/async images, footer pagination image attrs |
| `src/components/ChinesePreloader.tsx` | P2 rewrite (CSS flanks, refs-driven progress, compressed timings, skip logic, Enter Now) |
| `src/lib/motionRuntime.ts` | New — cached lazy loader for gsap/ScrollTrigger/lenis |
| `src/hooks/useLenisGsap.ts` | P1 rewrite around the deferred runtime |
| `src/hooks/useMediaQuery.ts` | New — matchMedia hook for the single turntable |
| `src/App.tsx` | Single conditional `WoodenTurntable`, any eager gsap/lenis import cleanup |
| `src/main.tsx` | `MotionConfig reducedMotion="user"` wrapper |
| `src/components/ui/sushi-conveyor-menu.tsx` | Local conveyor image paths + viewport-gated masks + lazy inspector images |
| `src/components/WoodenTurntable.tsx`, `BentoTray.tsx`, `SubPages.tsx`, `CheckoutDrawer.tsx`, `Navbar.tsx`, etc. | Image attributes, LCP `fetchpriority`, tap-target/focus tweaks found during the V6 audit |
| `public/assets/media/conveyor-0{1..8}.webp` | New self-hosted conveyor images |
| `package.json`, `bun.lock` | Dependency cleanup, package rename, cross-platform `clean` |
| `vite.config.ts` | `import.meta.dirname` |

Files explicitly unchanged: `public/fonts/*`, `index.html` preloads (already final unless the LCP trace requires a second preload; only add one if the baseline shows a late-discovered LCP image), `src/data/dishes.ts` WebP paths, the asset-copy Vite plugin.

---

## 8. Open questions

None — all decisions were resolved during the brainstorm (scope, ambition, performance target, preloader treatment, feature/asset scope, and Approach B).
