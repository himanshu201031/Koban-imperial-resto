# KOBAN IMPERIAL — Visual Refinement & Performance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine the KOBAN IMPERIAL site within its incumbent imperial-lacquer identity and make it measurably faster on mobile using Approach B (light touch), without removing any feature, content, or art direction.

**Architecture:** Keep the single-page Vite 8 + React 19 + Tailwind v4 app intact. Visual tasks (V1–V6) are targeted class/CSS edits. Performance tasks (P1–P4) move GSAP/ScrollTrigger/Lenis behind a cached dynamic-import loader, shorten the preloader to a ~1.7 s signature with a session skip, fix media loading (one `<WoodenTurntable>`, lazy below-fold images, self-hosted conveyor WebPs, observer-gated CSS masks), and clean build/dependency hygiene. No `React.lazy` component splitting, no SSR/prerender, no framework change.

**Tech Stack:** Vite 8.3, React 19.1, TypeScript 7 (`tsc --noEmit`), Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`), GSAP + ScrollTrigger (deferred), Lenis (deferred), Bun 1.4.5, Node 24.12.0, headless Chrome CDP verification on Windows PowerShell.

**Spec (source of truth):** `docs/superpowers/specs/2026-12-25-koban-polish-performance-design.md` (approved, committed in `9028195`). This plan implements every V/P requirement. Evidence-based differences from a literal spec sentence are listed in "Deviations and decisions" at the end.

**Global Constraints:**
- Palette, fonts, section order, copy, and feature set stay untouched. No copy rewrites.
- Do not reintroduce AI/Gemini branding or references anywhere (`src/`, `index.html`, `README.md`).
- No value imports of `gsap`, `gsap/ScrollTrigger`, or `lenis` outside `src/lib/motionRuntime.ts`; `import type` is allowed.
- Never add `loading="lazy"` to the preloader gate images, the hero builder images (`WoodenTurntable` tray/spin controls, `BentoTray`, hero `DishVisual`, `DecorAccents` hero dishes), or first-viewport subpage images (`SubPages.tsx` story hero `:503`, reserve page background `:638`).
- Do not remove or rename `data-reveal`, `data-stagger-group`, `data-stagger-item`, `data-parallax`, `data-ad-*`, `data-ink-reveal`, `data-scroll-progress`; GSAP selects by them.
- Do not change the asset-copy plugin's name or copy destination. The only plugin-logic change is making its copy asynchronous (required on Node 24; see Task 1).
- Do not push. Each task ends with one local commit of only that task's files. Plan/spec artifacts are already committed separately.
- `src/App.tsx` already wraps the app in `<MotionConfig reducedMotion="user">` at `:645`/`:1022`. Do not add a second wrapper in `src/main.tsx`.

**Verification environment (outside the repo):**
- `$TMP = "$env:LOCALAPPDATA\Temp\opencode"` (that is `C:\Users\himan\AppData\Local\Temp\opencode`).
- Helpers already present: `$TMP\cdp-metrics.mjs`, `$TMP\cdp-probe.mjs`, `$TMP\cdp-shot.mjs`; headless Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`.
- Baseline JSON already captured in `$TMP\baseline\{desktop,mobile,mobile-throttled,mobile-reduced}.json`; conveyor backup/test files in `$TMP\cdn-backup\`.
- Measure only the production build served by `vite preview`, never the dev server.

**Captured baseline (before edits):**

| Run | FCP / LCP | LCP element | CLS | TBT | Initial JS | Images | Requests | Gate readyAt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop 1440×900 | 1452 / 1452 ms | gate `img image_90e356d5.webp` | 0.0002 | 902 ms | 221 KB gz | 1894 KB | 48 | 4613 ms |
| Mobile 390×844 | 1644 / 1644 ms | gate `img image_90e356d5.webp` | 0.0041 | 1092 ms | 221 KB gz | 1894 KB | 48 | 4822 ms |
| Mobile throttled (1.6 Mbps / 750 kbps / 150 ms RTT, 4× CPU) | 8572 / 8572 ms | gate `img image_90e356d5.webp` | — | 6726 ms | 221 KB gz | — | — | 11457 ms |
| Mobile reduced motion | 948 / 948 ms | gate | — | — | 221 KB gz | — | — | 2852 ms |

All baseline runs: `imgLazy: 0`, 41 `<img>` elements, 8 conveyor images fetched twice, both turntables' images fetched, 0 console errors, no horizontal overflow. Baseline bundle contains gsap + ScrollTrigger (~32 KB gz) and lenis (~10.7 KB gz).

**Budgets to hit (spec P5):** initial JS ≤ 200 KB gzip; GSAP/Lenis absent from initial waterfall and zero requests under reduced motion; throttled mobile LCP ≤ 2.5 s; CLS ≈ 0; conveyor images local ≤ ~360 KB total and not fetched at startup; no hidden-turntable image requests.

**Commit sequencing note:** the website sources are currently untracked in git (`?? src/`, `?? package.json`, …). Each task's `git add` therefore commits that file in its current + edited state. Never use `git add -A`; stage only the files named in the task.

---

### Task 1: Build prerequisite — make the src-asset copy plugin reliable on Node 24

**Why this is first:** the existing plugin calls synchronous `fs.cpSync` in `closeBundle` (`vite.config.ts:26`). On Node v24.12.0 this crashes the build process with exit `-1073740791` (`0xC0000409`) before copying, so `dist/src/assets/images/*` is never emitted and the 22 `/src/assets/images/*.webp` references in `src/data/dishes.ts` return `index.html` in preview. A probe confirmed `fs.promises.cp` works and the process exits 0. This is an evidence-based deviation from the spec's "plugin unchanged" note.

**Files:**
- Modify: `vite.config.ts`

- [ ] **Step 1: Confirm the failure is still present (optional if baseline already logged it)**

  Run:
  ```powershell
  bun run build; "exit=$LASTEXITCODE"
  Test-Path dist/src/assets/images
  ```
  Expected before the fix: build prints output, process exits with `-1073740791` (or non-zero), and `Test-Path` is `False`.

- [ ] **Step 2: Make the plugin's copy async**

  In `vite.config.ts`, replace:
  ```ts
  closeBundle(error?: Error): void {
    if (error) {
      return;
    }
    const distDir = path.resolve(__dirname, 'dist');
    const srcAssets = path.resolve(__dirname, 'src/assets');
    const distAssets = path.resolve(distDir, 'src/assets');
    if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
      fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
    }
  },
  ```
  with:
  ```ts
  async closeBundle(error?: Error): Promise<void> {
    if (error) {
      return;
    }
    const distDir = path.resolve(__dirname, 'dist');
    const srcAssets = path.resolve(__dirname, 'src/assets');
    const distAssets = path.resolve(distDir, 'src/assets');
    if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
      await fs.promises.cp(srcAssets, distAssets, {recursive: true, force: true});
    }
  },
  ```
  Leave the plugin `name: 'copy-unbundled-src-assets'`, `apply: 'build'`, and the copy source/destination unchanged. (`__dirname` is replaced later in Task 10.)

- [ ] **Step 3: Verify build exit code and copied assets**

  Run:
  ```powershell
  bun run lint
  bun run build; "exit=$LASTEXITCODE"
  (Get-ChildItem dist/src/assets/images -File | Measure-Object).Count
  ```
  Expected: lint exits 0 with no output; build exits 0 (no `-1073740791`); the count is `21`.

- [ ] **Step 4: Verify a `/src/assets/images/` URL resolves in preview**

  Start preview in a background terminal:
  ```powershell
  bunx vite preview --port 4173 --strictPort
  ```
  Then in another terminal:
  ```powershell
  $r = Invoke-WebRequest -Uri "http://localhost:4173/src/assets/images/dish_gyoza_1797065093260.webp" -UseBasicParsing
  "$($r.StatusCode) $($r.Headers['Content-Type']) $($r.RawContentLength)"
  ```
  Expected: `200 image/webp` and a non-zero byte length (not `text/html`). If port 4173 is already held by an old preview process, stop that process first.

- [ ] **Step 5: Commit**

  ```powershell
  git add vite.config.ts
  git commit -m "fix(build): make src asset copy async for Node 24"
  ```

---

### Task 2: V1 + V6 CSS foundation — editorial italic, focus ring, selection, reduced motion

**Files:**
- Modify: `src/index.css`
- Modify: `src/components/TastingAdShowcase.tsx` (V1 line only, line 240)
- Modify: `src/components/ImperialMenuSpread.tsx` (V1 line only, line 153)

- [ ] **Step 1: Add `.font-editorial` in `src/index.css`**

  Add this unlayered class right after the closing `}` of `@layer base` (after current line 97, before the `/* Lenis smooth scroll hygiene */` comment):
  ```css
  /* Editorial italic: uses the self-hosted Cormorant Garamond italic file */
  .font-editorial {
    font-family: "Cormorant Garamond", "Cinzel", "Noto Serif SC", serif;
    font-style: italic;
    font-weight: 500;
  }
  ```

- [ ] **Step 2: Add base accessibility CSS in `src/index.css`**

  Replace the current `@layer base` block (lines 87–97) with:
  ```css
  @layer base {
    html {
      font-synthesis: none;
    }

    html,
    body {
      background-color: #0E0D0C;
      color: #1A1715;
      font-family: var(--font-sans);
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      overflow-x: hidden;
    }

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

    ::selection {
      background: var(--color-imperial-gold);
      color: #141210;
    }
  }
  ```

- [ ] **Step 3: Expand the reduced-motion block in `src/index.css`**

  Replace the existing block (lines 191–195):
  ```css
  @media (prefers-reduced-motion: reduce) {
    .animate-spin-ring {
      animation: none;
    }
  }
  ```
  with:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }

    .animate-spin-ring {
      animation: none;
    }
  }
  ```
  Do not add any CSS that pre-hides `[data-reveal]`, `[data-stagger-item]`, `[data-ink-reveal]`, or `[data-ad-stage]`.

- [ ] **Step 4: Use the editorial italic at both sites**

  In `src/components/TastingAdShowcase.tsx`, replace the `<p>` at line 240:
  ```tsx
  <p className="mt-3 font-display italic text-lg sm:text-xl text-[#D4AF37]/90">
  ```
  with:
  ```tsx
  <p className="mt-3 font-editorial text-xl sm:text-2xl leading-snug text-[#D4AF37]/95">
  ```
  Keep the child `{ad.subtitle}` and all `data-reveal` attributes unchanged.

  In `src/components/ImperialMenuSpread.tsx`, replace the `<p>` at line 153:
  ```tsx
  className="font-display italic text-base sm:text-lg text-[#D4AF37]"
  ```
  with:
  ```tsx
  className="font-editorial text-lg sm:text-xl text-[#D4AF37]"
  ```
  Keep the text `Dive in &amp; Taste the Heritage` and `data-reveal="fade-up"` unchanged.

- [ ] **Step 5: Verify**

  Run:
  ```powershell
  bun run lint
  bun run build
  ```
  Expected: both exit 0. Then check computed styles on preview (`http://localhost:4173/` after restarting preview if needed) with a temp expression file and `cdp-probe.mjs`:
  ```js
  (() => {
    const els = [...document.querySelectorAll('.font-editorial')];
    return els.map((el) => {
      const cs = getComputedStyle(el);
      return { text: el.textContent.trim(), family: cs.fontFamily, style: cs.fontStyle, weight: cs.fontWeight, size: cs.fontSize, synth: getComputedStyle(document.documentElement).fontSynthesis };
    });
  })()
  ```
  Command (write the expression to `$TMP\v1-check.js` first):
  ```powershell
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 1440 900 "$TMP\v1-check.js" --wait=3500
  ```
  Expected: 2 matches; `family` starts with `"Cormorant Garamond"`, `style: "italic"`, `weight: "500"`, sizes `24px` desktop (Tasting) / `20px` desktop (menu spread), `synth: "none"`. No console errors.

- [ ] **Step 6: Commit**

  ```powershell
  git add src/index.css src/components/TastingAdShowcase.tsx src/components/ImperialMenuSpread.tsx
  git commit -m "feat(ui): add editorial italic and accessibility base styles"
  ```

### Task 3: V2 + V3 + V5 + home-section tap targets (`ImperialHomeSections.tsx`)

**Files:**
- Modify: `src/components/ImperialHomeSections.tsx`

- [ ] **Step 1: V2 — contact wash legibility (line 586)**

  Replace:
  ```tsx
  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F6F1E5]/30 via-[#F6F1E5]/55 to-[#F6F1E5]/90" />
  ```
  with:
  ```tsx
  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F6F1E5]/92 via-[#F6F1E5]/82 to-[#F6F1E5]/72 lg:bg-gradient-to-r lg:from-[#F6F1E5]/94 lg:via-[#F6F1E5]/76 lg:to-[#F6F1E5]/30" />
  ```
  Leave the `inkMountain` `<img>` (line 579–585, including `alt` and `data-parallax="24"`) and the form card (`bg-[#F6F1E5]/92 backdrop-blur-md`) untouched.

- [ ] **Step 2: V3 — filter pill bar on mobile**

  Replace the filter container at line 138:
  ```tsx
  <div className="inline-flex flex-wrap items-center justify-center gap-1 bg-[#1C1917] p-1.5 rounded-full border border-[#D4AF37]/45 shadow-[0_14px_30px_rgba(20,18,16,0.22)]">
  ```
  with:
  ```tsx
  <div className="flex w-full max-w-full sm:w-auto sm:inline-flex items-center gap-1 overflow-x-auto no-scrollbar p-1.5 rounded-full border border-[#D4AF37]/45 bg-[#1C1917] shadow-[0_14px_30px_rgba(20,18,16,0.22)] sm:flex-wrap sm:justify-center sm:overflow-visible">
  ```
  Replace the tab button class at line 146:
  ```tsx
  className={`relative px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap ${
  ```
  with:
  ```tsx
  className={`relative inline-flex items-center justify-center shrink-0 min-h-11 sm:min-h-0 px-4 sm:py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap ${
  ```
  Keep the `motion.span` with `layoutId="exclusive-filter-pill"` unchanged.

- [ ] **Step 3: V3 — count/action line (lines 168–172)**

  Replace the single count `<span>` with:
  ```tsx
  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1A1715]/65 flex flex-col items-center gap-0.5 sm:block">
    <span>
      Showing {visibleDishes.length}{' '}
      {visibleDishes.length === 1 ? 'dish' : 'dishes'}
    </span>
    <span className="hidden sm:inline"> · </span>
    <span className="whitespace-nowrap">
      {activeTab !== 'All' ? `in ${activeTab}` : 'Pack into Bento or Bag'}
    </span>
  </span>
  ```

- [ ] **Step 4: Tap-target fixes in the same file**

  Apply these exact class changes:
  - Menu-highlight bento CTA (line 263): add `min-h-11` after `flex-1` → `flex-1 min-h-11 py-2.5 px-4 ...`.
  - Menu-highlight bag button (line 294): `w-11 h-[40px]` → `w-11 h-11`.
  - Contact "Send Another Note" (line 626): replace `mt-2 px-5 py-2 bg-[#181513] ...` with `mt-2 px-5 min-h-11 inline-flex items-center justify-center bg-[#181513] ...` (keep remaining classes).
  - Contact inputs/textarea (lines 650, 667, 683): add `min-h-11` to each className (keep `py-2.5` and focus styles). For the textarea keep `rows={2}` as well.
  - Contact submit (line 688): replace `w-full py-3 ...` with `w-full min-h-11 py-3 ...` (keep remaining classes).
  - Footer nav buttons (line 746): add `inline-flex items-center min-h-11 px-1` to the class list (keep `uppercase tracking-wider hover:text-[#D4AF37] transition-colors cursor-pointer`).
  - Footer subscribe button (line 793): `w-10 h-10` → `w-11 h-11`.

- [ ] **Step 5: V5 — Book Table button visible on mobile (lines 491–510)**

  Replace the entire address card block (lines 491–510) with:
  ```tsx
  <div className="bg-[#181513] text-[#F6F1E5] rounded-2xl border border-[#D4AF37]/40 p-5 flex items-start gap-4 sm:items-center sm:gap-5 shadow-[6px_6px_0px_#D4AF37]">
    <div className="w-14 h-14 rounded-full bg-[#F6F1E5] text-[#181513] flex items-center justify-center shrink-0 border-2 border-[#C8281E]">
      <MapPin className="w-6 h-6 text-[#C8281E]" />
    </div>
    <div className="flex-1 min-w-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
      <div className="min-w-0">
        <h3 className="font-display text-lg font-bold tracking-wider uppercase text-[#D4AF37]">
          Visit Our Flagship
        </h3>
        <p className="mt-0.5 text-sm text-[#F6F1E5]/85">
          {BRANCHES[0].address}
        </p>
      </div>
      <button
        type="button"
        onClick={onReserveClick}
        className="inline-flex items-center justify-center gap-2 min-h-11 w-full sm:w-auto sm:shrink-0 px-4 py-2.5 rounded-md bg-[#C8281E] text-[#F6F1E5] text-xs font-extrabold uppercase tracking-wider hover:bg-[#B91C1C] transition-colors cursor-pointer"
      >
        Book Table
      </button>
    </div>
  </div>
  ```
  Keep the hours card above it, the `onClick={onReserveClick}` wiring, and the gold `shadow-[6px_6px_0px_#D4AF37]` exactly.

- [ ] **Step 6: Verify layout, contrast, and mobile counts**

  Rebuild and let preview pick up the new build (restart preview after every build):
  ```powershell
  bun run lint
  bun run build
  ```
  Probe at 390×844 and 1440×900 using `cdp-probe.mjs` after `--wait=3500` (so the preloader has finished). Use this expression (save as `$TMP\v3-v5-check.js`):
  ```js
  (() => {
    const bar = document.querySelector('#menu-highlights [data-reveal] > div');
    const buttons = [...bar.querySelectorAll('button')];
    const rows = new Set(buttons.map((b) => Math.round(b.getBoundingClientRect().top))).size;
    const barOverflow = bar.scrollWidth > bar.clientWidth + 1;
    const count = document.querySelector('#menu-highlights [data-reveal].flex.flex-col span.font-mono') || [...document.querySelectorAll('#menu-highlights span')].find((s) => s.textContent.includes('Showing'));
    const book = [...document.querySelectorAll('#timing button')].find((b) => b.textContent.trim() === 'Book Table');
    const br = book?.getBoundingClientRect();
    return {
      filterRows: rows,
      filterScrollable: barOverflow,
      filterBarHeight: Math.round(bar.getBoundingClientRect().height),
      tabsMinHeight: Math.min(...buttons.map((b) => Math.round(b.getBoundingClientRect().height))),
      countLines: count ? Math.round(count.getBoundingClientRect().height / 16) : null,
      countText: count?.innerText.replace(/\s+/g, ' ').trim(),
      bookVisible: !!br && br.width > 0 && br.height >= 44,
      bookHeight: br ? Math.round(br.height) : 0,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    };
  })()
  ```
  Expected at 390: `filterRows: 1`, `tabsMinHeight: 44`, `countLines: 2`, `bookVisible: true`, `bookHeight: 44`, `overflowX: false`; the count text reads `Showing 6 dishes Pack into Bento or Bag` (no orphan word, no leading dot). Click another tab in a manual pass or probe and confirm detail becomes `in {tab}`. Expected at 1440: `filterRows: 1`, `bookVisible: true`, count renders on one line.

  Contrast check for the contact left column: at each viewport sample the paragraph `.text-sm.text-\\[\\#1A1715\\]\\/80` inside `#contact`. Composite its color over the actual backdrop (`#0E0D0C` worst case under the parchment overlay at the column's x-position) and confirm WCAG AA ≥ 4.5:1. With the base/lg overlay values above the left column sits under ≥ 82% parchment on mobile and ≥ 76%→94% on desktop; confirm by screenshot review plus the contrast calculation in Task 11. If the measured ratio is below 4.5 at 1440 over a mid-column dark painting area, raise the desktop middle stop to `lg:via-[#F6F1E5]/82` and record the measured value.

- [ ] **Step 7: Commit**

  ```powershell
  git add src/components/ImperialHomeSections.tsx
  git commit -m "feat(ui): polish mobile menu filters, contact wash and Book Table CTA"
  ```

---

### Task 4: V4 — menu row hierarchy + spread filter strip at 390 px

**Files:**
- Modify: `src/components/ImperialMenuSpread.tsx`

- [ ] **Step 1: V4 — replace `renderLine` (lines 73–129)**

  Replace the whole `renderLine` function with:
  ```tsx
  const renderLine = (item: ImperialMenuLine) => {
    const justAdded = recentlyAddedId === item.id;
    return (
      <button
        key={item.id}
        type="button"
        data-stagger-item
        onClick={() => handleQuickAdd(item)}
        className={`group w-full text-left min-h-11 py-2.5 px-2.5 -mx-2.5 rounded-sm border-b transition-all cursor-pointer ${
          justAdded
            ? 'bg-[#C8281E]/18 border-[#D4AF37]'
            : 'border-white/10 hover:bg-white/[0.04] hover:border-[#D4AF37]/65'
        }`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="font-serif-cjk text-[11px] text-[#D4AF37]/85 tracking-[0.08em]">
            {item.jpName}
          </span>
          {justAdded && (
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] shrink-0">
              Added
            </span>
          )}
        </span>
        <span className="mt-0.5 flex items-baseline gap-2">
          <span className="text-xs sm:text-sm font-bold tracking-wide text-[#F6F1E5] group-hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
            <span className="uppercase">{item.name}</span>
            {item.spicy && (
              <Flame
                aria-label="Spicy"
                className="w-3.5 h-3.5 text-[#C8281E] shrink-0"
              />
            )}
          </span>
          <span className="flex-1 border-b border-dotted border-white/25 group-hover:border-[#D4AF37]/45 min-w-[16px] transition-colors" />
          <span className="font-mono text-xs sm:text-sm font-bold text-[#F6F1E5] tabular-nums shrink-0">
            {formatMoney(item.priceUsd, item.priceJpy, item.priceInr, currency)}
          </span>
          <span
            className={`inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0 transition-all ${
              justAdded
                ? 'bg-[#123C30] text-[#D4AF37] scale-100'
                : 'bg-[#C8281E]/0 group-hover:bg-[#C8281E] text-[#D4AF37] group-hover:text-[#F6F1E5] opacity-0 group-hover:opacity-100'
            }`}
          >
            {justAdded ? (
              <Check className="w-3 h-3 stroke-[3]" />
            ) : (
              <Plus className="w-3 h-3 stroke-[2.5]" />
            )}
          </span>
        </span>
        <span className="mt-0.5 block text-[11px] leading-relaxed text-[#F6F1E5]/62 line-clamp-2">
          {item.detail}
        </span>
      </button>
    );
  };
  ```
  Requirements preserved: `data-stagger-item`, `onClick`, hover border/background, `min-h-11` row height ≥ 44 px, full `item.jpName` never truncated, `Added` transient right-aligned on the eyebrow line, detail wrapping to at most two lines with no `truncate`/`whitespace-nowrap`. Leave the drinks `PAIRINGS` rows (lines 397–453) structurally unchanged.

- [ ] **Step 2: Add tap height to the Chef's Best CTA (line 372)**

  In the `Fill Bento Now` button className, add `min-h-11 inline-flex items-center justify-center` (keep `px-5 py-2.5 bg-[#C8281E] ...` unchanged).

- [ ] **Step 3: Measure the `SPREAD_TABS` strip at 390 px before changing it**

  Use `cdp-probe.mjs` with:
  ```js
  (() => {
    const section = document.querySelector('#imperial-menu');
    const strip = [...section.querySelectorAll('div')].find((d) => d.querySelectorAll(':scope > button').length === 4);
    const btns = [...strip.querySelectorAll(':scope > button')];
    const rows = new Set(btns.map((b) => Math.round(b.getBoundingClientRect().top))).size;
    const row = [...document.querySelectorAll('#imperial-menu [data-stagger-item]')].find((b) => b.textContent.includes('Wagyu') || b.querySelector('.font-serif-cjk'));
    const jp = row?.querySelector('.font-serif-cjk');
    const detail = row?.querySelector('span.block');
    return {
      stripRows: rows,
      stripHeight: Math.round(strip.getBoundingClientRect().height),
      sampleRowHeight: row ? Math.round(row.getBoundingClientRect().height) : null,
      jpText: jp?.textContent,
      jpClipped: jp ? jp.scrollWidth > jp.clientWidth + 1 : null,
      jpOverflow: jp ? getComputedStyle(jp).textOverflow : null,
      detailLineClamp: detail ? getComputedStyle(detail).webkitLineClamp : null,
      detailOverflow: detail ? getComputedStyle(detail).textOverflow : null,
      detailWhiteSpace: detail ? getComputedStyle(detail).whiteSpace : null,
    };
  })()
  ```
  Expected before the strip fix: `stripRows: 2` at 390 px (four uppercase tracked pills exceed the mobile width). If `stripRows` is 2, the next step is required; if it is 1, skip the next step and note it.

- [ ] **Step 4: Apply the same single-row scroll treatment to `SPREAD_TABS` (when Step 3 reports 2 rows)**

  At line 184, replace:
  ```tsx
  <div className="inline-flex flex-wrap items-center justify-center gap-1 bg-[#161412]/90 backdrop-blur-sm p-1.5 rounded-full border border-[#D4AF37]/35 shadow-[0_14px_30px_rgba(0,0,0,0.45)]">
  ```
  with:
  ```tsx
  <div className="flex w-full max-w-full sm:w-auto sm:inline-flex items-center gap-1 overflow-x-auto no-scrollbar p-1.5 rounded-full border border-[#D4AF37]/35 bg-[#161412]/90 backdrop-blur-sm shadow-[0_14px_30px_rgba(0,0,0,0.45)] sm:flex-wrap sm:justify-center sm:overflow-visible">
  ```
  At line 192, replace:
  ```tsx
  className={`relative px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
  ```
  with:
  ```tsx
  className={`relative inline-flex items-center justify-center shrink-0 min-h-11 sm:min-h-0 px-4 sm:py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
  ```
  Keep `layoutId="imperial-spread-tab"` and the tab `onClick` unchanged.

- [ ] **Step 5: Verify V4 and the strip at 390 px and 1440 px**

  Run `bun run lint`, `bun run build`, then repeat the Step 3 probe at 390×844 for the strip. Save the row probe below as `$TMP\imperial-rows.js` and run it at 390×844 and 1440×900 (it also reports `stripRows`):
  ```js
  (() => {
    const rows = [...document.querySelectorAll('#imperial-menu [data-stagger-item]')].filter((b) => b.querySelector('.font-serif-cjk'));
    const worst = rows.map((b) => {
      const jp = b.querySelector('.font-serif-cjk');
      const detail = b.querySelector('span.block');
      const title = b.querySelector('.mt-0\\.5');
      return {
        h: Math.round(b.getBoundingClientRect().height),
        jp: jp.textContent,
        jpClip: jp.scrollWidth > jp.clientWidth + 1 || getComputedStyle(jp).textOverflow === 'ellipsis',
        detail: detail.textContent,
        detailLines: Math.round(detail.getBoundingClientRect().height / parseFloat(getComputedStyle(detail).lineHeight)),
        detailClip: getComputedStyle(detail).textOverflow === 'ellipsis' || getComputedStyle(detail).whiteSpace === 'nowrap',
        titleBeforeDetail: title ? title.compareDocumentPosition(detail) & Node.DOCUMENT_POSITION_FOLLOWING : false,
      };
    });
    return { count: worst.length, minHeight: Math.min(...worst.map((w) => w.h)), clippedJp: worst.filter((w) => w.jpClip).map((w) => w.jp), clippedDetail: worst.filter((w) => w.detailClip).length, maxDetailLines: Math.max(...worst.map((w) => w.detailLines)), allTitlesBeforeDetail: worst.every((w) => w.titleBeforeDetail), stripRows: (() => { const s = [...document.querySelectorAll('#imperial-menu div')].find((d) => d.querySelectorAll(':scope > button').length === 4); return new Set([...s.querySelectorAll(':scope > button')].map((b) => Math.round(b.getBoundingClientRect().top))).size; })() };
  })()
  ```
  Expected: `clippedJp: 0`, `clippedDetail: 0`, `minHeight >= 44`, `maxDetailLines <= 2`, `allTitlesBeforeDetail: true`, `stripRows: 1`, no horizontal page overflow.

- [ ] **Step 6: Commit**

  ```powershell
  git add src/components/ImperialMenuSpread.tsx
  git commit -m "feat(ui): reorder imperial menu rows and make spread tabs scroll on mobile"
  ```

### Task 5: V6 — tap targets across remaining controls

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/Navbar.tsx`
- Modify: `src/components/TastingAdShowcase.tsx`
- Modify: `src/components/ui/sushi-conveyor-menu.tsx`
- Modify: `src/components/ui/receipt-printer.tsx`
- Modify: `src/components/CheckoutDrawer.tsx`
- Modify: `src/components/SubPages.tsx`
- Modify: `src/components/WoodenTurntable.tsx`

- [ ] **Step 1: `src/App.tsx` mobile action buttons**

  - Mobile `Chef's Fill` button (line 875) and `Clear` button (line 885): add `min-h-11` to their classNames (keep all other classes).
  - Conveyor action `See Full Menu` button (line 957): add `min-h-11 inline-flex items-center justify-center` after `rounded-full` (keep colors/spacing).
  - Do not add `loading="lazy"` to the drag-ghost chopstick images at lines 722/781; they mount only during interaction.

- [ ] **Step 2: `src/components/Navbar.tsx`**

  - Desktop nav link buttons (lines 60 and 122): replace `py-1` with `inline-flex items-center min-h-11` in both classNames (keep `relative`, typography, colors).
  - Mobile menu trigger (line 83): replace `lg:hidden p-2 rounded-full ...` with `lg:hidden inline-flex items-center justify-center min-h-11 min-w-11 p-2 rounded-full ...`.
  - Logo button (line 96): add `min-h-11` to `group flex items-center gap-2.5 shrink-0 cursor-pointer`.
  - Checkout pill (line 143): replace `py-2` with `min-h-11` (it already has `flex items-center`).
  - Mobile drawer link buttons (line 169): replace `px-4 py-2.5` with `inline-flex items-center px-4 min-h-11` (keep `w-full text-left rounded-xl ...`).

- [ ] **Step 3: `src/components/TastingAdShowcase.tsx`**

  - `Explore Full Menu` (line 272): add `inline-flex items-center justify-center min-h-11` (currently `px-6 py-3 ...`).
  - `View Gallery` (line 279): add `min-h-11` to `inline-flex items-center gap-1.5 ...`.

- [ ] **Step 4: `src/components/ui/sushi-conveyor-menu.tsx`**

  - `control` constant (line 832): change `inline-flex size-9 items-center justify-center` to `inline-flex size-11 items-center justify-center`. This covers previous/pause/next controls.
  - `DishDialog` close button (line 1184): add `min-h-11` to the template class (keep `inline-flex items-center gap-1.5 ...`).
  - `DishDialog` add button (line 1218): add `min-h-11` to the class.
  - Plate buttons are 70–150 px wide/tall and already pass; the inspector buttons now pass too. Do not change the conveyor's reduced-motion or failed-image logic here.

- [ ] **Step 5: `src/components/ui/receipt-printer.tsx`**

  - Currency chip button (line 381): add `relative data-hit-expanded="true" after:absolute after:left-1/2 after:top-1/2 after:h-11 after:w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']` to its className so the visual chip stays compact while the hit area is 44×44.
  - Tip buttons (line 428): replace `h-9` with `h-11` in the `cn(...)` base classes.
  - Reopen button (line 471): add `min-h-11` to the class (`mt-2 w-full flex items-center justify-center gap-1.5 ...`).
  - Receipt line-item remove `×` button (line 568): add `relative inline-flex items-center justify-center data-hit-expanded="true" after:absolute after:left-1/2 after:top-1/2 after:h-11 after:w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']` to its className.
  - Main action button is already `h-[44px]`.

- [ ] **Step 6: `src/components/CheckoutDrawer.tsx`**

  - Currency cycle chip (line 149): replace `px-2.5 py-1` with `px-3 min-h-11 inline-flex items-center justify-center`.
  - Close bag button (line 157): replace `w-9 h-9` with `w-11 h-11`.
  - "Return to Pavilion" button (line 185): add `inline-flex items-center justify-center min-h-11`.
  - Fulfillment toggle buttons (line 210): add `min-h-11` (keep `py-2`).
  - Remove-pairing icon button (line 286): replace `p-1.5` with `inline-flex items-center justify-center w-11 h-11`.
  - Extra-item controls wrapper (line 319): change `gap-1.5` to `gap-0.5`.
  - Extra-item minus and plus buttons (lines 324 and 335): replace `w-6 h-6` with `w-11 h-11` in both.
  - Extra-item remove button (line 343): replace `ml-1 p-1` with `ml-0.5 inline-flex items-center justify-center w-11 h-11`.
  - `Place Imperial Order` already exceeds 44 px; leave it.

- [ ] **Step 7: `src/components/SubPages.tsx`**

  - Menu page search input (line 115): add `min-h-11`.
  - `Reset Filters` button (line 189): add `inline-flex items-center justify-center min-h-11` (keep `mt-4 px-5 py-2.5 bg-[#C8281E] ...`).
  - Diet pills (line 133): add `min-h-11` to the template class (already `inline-flex items-center`).
  - Category pills (line 159): replace `px-4 py-1.5` with `inline-flex items-center justify-center min-h-11 px-4 py-1.5`.
  - Dish-card `To Bento` and `Add Bag` buttons (lines 264 and 281): add `min-h-11` to both classNames.
  - Gallery lightbox close button (line 460): `w-10 h-10` → `w-11 h-11`.
  - Story page `Reserve Counter Seat` and `Explore Full Menu` buttons (lines 596 and 603): add `inline-flex items-center justify-center min-h-11` to both (keep `px-7 py-3 ...`).
  - Reserve page: add `min-h-11` to the date/time/guests inputs/selects (lines 773, 783, 801), to the seating buttons (line 835 base template), and to the guest-name/email inputs (lines 858, 871). Add `inline-flex items-center justify-center min-h-11` to `Make Another Booking` (line 747). Submit button already has `py-3.5`; branch cards are large.
  - Do not change the eager hero images in `StoryPage` (`:503`) or `ReservePage` (`:638`) in this task.

- [ ] **Step 8: `src/components/WoodenTurntable.tsx`**

  - `Spin Tray` button (line 333): add `min-h-11` to its class (already `flex items-center`). Plate buttons and mobile dock dish buttons are already ≥ 44 px in both dimensions.

- [ ] **Step 9: Audit at 390×844 across Home and subpages**

  Save as `$TMP\tap-audit.js`:
  ```js
  (async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const audit = () => {
      const out = [];
      const els = document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="radio"]');
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none') continue;
        if (el.hasAttribute('data-hit-expanded')) continue;
        if (r.height < 44 || r.width < 44) {
          out.push({
            tag: el.tagName,
            label: (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 36),
            w: Math.round(r.width),
            h: Math.round(r.height),
          });
        }
      }
      return out;
    };
    const go = async (label) => {
      const toggle = document.querySelector('button[aria-label="Toggle navigation menu"]');
      toggle.click(); await wait(320);
      const btn = [...document.querySelectorAll('header nav button')].find((b) => b.textContent.trim().toLowerCase() === label.toLowerCase());
      btn.click(); await wait(1450);
    };
    const report = {};
    await wait(2200);
    const bagBtn = document.querySelector('#menu-highlights button[aria-label^="Add"][aria-label$="to order bag"]');
    bagBtn?.click(); await wait(150);
    report.home = audit();
    const menuToggle = document.querySelector('button[aria-label="Toggle navigation menu"]');
    menuToggle.click(); await wait(320); report.mobileMenu = audit(); menuToggle.click(); await wait(300);
    const checkout = [...document.querySelectorAll('header button')].find((b) => /\(\d+\)/.test(b.textContent) && b.className.includes('bg-[#C8281E]'));
    checkout.click(); await wait(450); report.checkout = audit();
    document.querySelector('button[aria-label="Close order bag"]')?.click(); await wait(450);
    for (const route of ['menu', 'gallery', 'story', 'reserve']) {
      await go(route);
      report[route] = audit();
      if (route === 'gallery') {
        document.querySelector('[data-stagger-item]')?.click(); await wait(450);
        report.galleryLightbox = audit();
        document.querySelector('button[aria-label="Close lightbox"]')?.click(); await wait(350);
      }
    }
    await go('home');
    report.overflowX = document.documentElement.scrollWidth > window.innerWidth;
    return report;
  })()
  ```
  Run:
  ```powershell
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\tap-audit.js" --wait=0
  ```
  Expected: every bucket is `[]` and `overflowX: false`, with no console errors. The probe waits 2.2 s for the preloader itself. If a route fails to navigate because the drawer animation timing differs, increase the waits rather than skipping the page. Fix any remaining small target using the same patterns (`min-h-11`/`size-11` for layout buttons, `data-hit-expanded` + `after:` pseudo-element for compact text chips), then re-run the audit and keep the fix in this task's commit.

- [ ] **Step 10: Keyboard focus spot-check**

  With the same preview, confirm in a manual tab pass (or a probe that focuses each control and checks computed `outlineStyle`/`outlineWidth`) that controls that use `focus-visible:outline-none` (`WoodenTurntable` plates/spin, `BentoTray`, `sushi-conveyor-menu` controls, `receipt-printer` buttons, contact inputs, subpage inputs) still show a ring/outline via their `focus-visible:ring-*` or the global rule. Anything with `outline-none` and no visible replacement gets its `outline-none` removed so the global focus rule applies.

- [ ] **Step 11: Verify lint/build and commit**

  ```powershell
  bun run lint
  bun run build
  git add src/App.tsx src/components/Navbar.tsx src/components/TastingAdShowcase.tsx src/components/ui/sushi-conveyor-menu.tsx src/components/ui/receipt-printer.tsx src/components/CheckoutDrawer.tsx src/components/SubPages.tsx src/components/WoodenTurntable.tsx
  git commit -m "feat(a11y): enlarge mobile tap targets across controls"
  ```

### Task 6: P1 — defer GSAP / ScrollTrigger / Lenis behind a cached motion runtime

**Files:**
- Create: `src/lib/motionRuntime.ts`
- Modify: `src/hooks/useLenisGsap.ts` (full rewrite around the deferred runtime)

- [ ] **Step 1: Create `src/lib/motionRuntime.ts`**

  Write this exact file:
  ```ts
  export interface MotionRuntime {
    gsap: typeof import('gsap').default;
    ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
    Lenis: typeof import('lenis').default;
  }

  let runtimePromise: Promise<MotionRuntime | null> | null = null;

  export function prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  export function loadMotionRuntime(): Promise<MotionRuntime | null> {
    if (!runtimePromise) {
      runtimePromise = Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('lenis'),
      ])
        .then(([gsapMod, stMod, lenisMod]) => {
          const gsap = gsapMod.default;
          const ScrollTrigger = stMod.ScrollTrigger;
          const Lenis = lenisMod.default;
          gsap.registerPlugin(ScrollTrigger);
          return { gsap, ScrollTrigger, Lenis } satisfies MotionRuntime;
        })
        .catch((error: unknown) => {
          runtimePromise = null;
          if (import.meta.env.DEV) {
            console.warn('Motion runtime failed to load; native scroll stays active.', error);
          }
          return null;
        });
    }
    return runtimePromise;
  }
  ```

- [ ] **Step 2: Rewrite the top of `src/hooks/useLenisGsap.ts`**

  Replace current lines 1–50 (from `import { useEffect, useRef } from 'react';` through `if (prefersReduced) return;`) with:
  ```ts
  import { useCallback, useEffect, useRef } from 'react';
  import type Lenis from 'lenis';
  import { loadMotionRuntime, prefersReducedMotion } from '../lib/motionRuntime';

  type TweenVars = gsap.TweenVars;

  export function useLenisGsap(activePage: string, ready: boolean) {
    const lenisRef = useRef<Lenis | null>(null);
    const tickerFnRef = useRef<((time: number) => void) | null>(null);

    // Mount warm-up: start fetching GSAP + ScrollTrigger + Lenis in parallel with the preloader.
    useEffect(() => {
      if (prefersReducedMotion()) return;
      void loadMotionRuntime();
    }, []);

    // Session effect: create Lenis once, then rebuild a single reversible GSAP context per route.
    useEffect(() => {
      if (!ready || prefersReducedMotion()) return;

      let cancelled = false;
      let revertCtx: (() => void) | null = null;

      void loadMotionRuntime().then((runtime) => {
        if (cancelled || !runtime) return;
        const { gsap, ScrollTrigger, Lenis } = runtime;

        if (!lenisRef.current) {
          const lenis = new Lenis({
            lerp: 0.085,
            smoothWheel: true,
            wheelMultiplier: 0.95,
          });
          lenisRef.current = lenis;
          lenis.on('scroll', ScrollTrigger.update);
          const tickerFn = (time: number) => {
            lenis.raf(time * 1000);
          };
          tickerFnRef.current = tickerFn;
          gsap.ticker.add(tickerFn);
          gsap.ticker.lagSmoothing(0);
        }

        const ctx = gsap.context(() => {
  ```

- [ ] **Step 3: Preserve the existing tween body inside the context**

  Keep current lines 52–394 (`// 1. Reversible fade-in ...` through `ScrollTrigger.refresh();`) **verbatim** inside the new `gsap.context(() => { ... })` callback, with exactly two edits:
  - line 57: `const fromVars: gsap.TweenVars = { opacity: 0 };` → `const fromVars: TweenVars = { opacity: 0 };`
  - line 74: `const toVars: gsap.TweenVars = {` → `const toVars: TweenVars = {`

  Do not change any tween mode, duration, delay, trigger, start/end, `toggleActions`, `stagger`, `scrub`, `ease`, or the `ScrollTrigger.refresh()` call. (The `gsap` and `ScrollTrigger` identifiers inside this block now resolve to the destructured runtime values in scope.)

- [ ] **Step 4: Replace the old context close, cleanup, and callbacks (current lines 395–421)**

  Replace from the old `});` (line 395) through the final `}` (line 421) with:
  ```ts
        });

        revertCtx = () => ctx.revert();
      });

      return () => {
        cancelled = true;
        revertCtx?.();
      };
    }, [activePage, ready]);

    // Unmount only: remove the GSAP ticker and destroy Lenis.
    useEffect(() => {
      return () => {
        const lenis = lenisRef.current;
        const tickerFn = tickerFnRef.current;
        lenisRef.current = null;
        tickerFnRef.current = null;
        if (!lenis) return;
        void loadMotionRuntime().then((runtime) => {
          if (!runtime) return;
          if (tickerFn) runtime.gsap.ticker.remove(tickerFn);
          lenis.destroy();
        });
      };
    }, []);

    const scrollToTop = useCallback(() => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0 });
      }
    }, []);

    const scrollToSelector = useCallback((selector: string) => {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: -76, duration: 1.1 });
      } else {
        el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    }, []);

    return { scrollToTop, scrollToSelector };
  }
  ```
  The old `gsap.registerPlugin(ScrollTrigger);` module-level call is deleted (registration now happens once inside `loadMotionRuntime`). No other file imports GSAP or Lenis eagerly.

- [ ] **Step 5: Verify types, chunks, and gzip sizes**

  Run:
  ```powershell
  bun run lint
  bun run build
  node -e "const fs=require('fs'),z=require('zlib'),p='dist/assets';for(const f of fs.readdirSync(p).filter(f=>f.endsWith('.js'))){const b=fs.readFileSync(p+'/'+f);console.log(f,(b.length/1024).toFixed(1)+'KB raw',(z.gzipSync(b).length/1024).toFixed(1)+'KB gz');}"
  Get-Content dist\index.html -Raw
  ```
  Expected: lint/build exit 0; the entry `index-*.js` gzip is ≈ 184–190 KB (≤ 200 KB); separate lazy chunk(s) exist for the motion runtime whose names include `gsap`/`ScrollTrigger` and/or `lenis` (record the exact chunk file names and sizes — Task 11 needs them for `--block=` flags); `dist/index.html` references only the entry script (no `modulepreload` for the motion chunks). Also run:
  ```powershell
  rg -n "gsap|lenis" src
  ```
  Expected: the only matches are `src/lib/motionRuntime.ts` (type annotations plus the three dynamic `import(...)` calls) and `src/hooks/useLenisGsap.ts` (`import type Lenis from 'lenis';` and `type TweenVars = gsap.TweenVars;`). There are no static value imports (`import gsap from ...`, `import { ScrollTrigger } from ...`, `import Lenis from 'lenis'`) anywhere in `src`.

- [ ] **Step 6: Verify runtime behavior in preview**

  Restart preview after the build (`bunx vite preview --port 4173 --strictPort`; stop any stale preview process first). Then run:
  ```powershell
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 390 844 "$TMP\after\p1-mobile.json" --settle=2500
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 390 844 "$TMP\after\p1-reduced.json" --reduced --settle=2500
  node -e "for (const n of ['p1-mobile','p1-reduced']) { const j = require(process.env.TEMP + '/opencode/after/' + n + '.json'); console.log(n, { scripts: j.scripts.map(s => s.file + ' ' + s.kb + 'KB@' + s.start), lenis: j.page.lenis, reveals: j.page.gsapReveals, errs: j.consoleErrors }); }"
  ```
  Expected:
  - `p1-mobile`: entry script starts first; motion chunk(s) (`gsap`/`ScrollTrigger`, `lenis`) are separate requests; `lenis: true`; `errs: []`; `reveals` > 0.
  - `p1-reduced`: **zero** scripts whose filename matches `gsap|ScrollTrigger|lenis`; `lenis: false`; `errs: []`.

  **Measurement note (write this into the final report):** `cdp-metrics.mjs` splits "initial" vs "deferred" at `readyAt` (gate gone). Because P1 intentionally warms the runtime while the gate is still up, the motion chunk starts before `readyAt` and the helper's `initialJsKB` will include it. The P5 budget is "all scripts + modulepreloads fetched before `load`"; report **entry JS** = all non-motion scripts starting no later than `readyAt` (≤ 200 KB, expected ≈ 184–190 KB gzip) separately from **total pre-`load` JS** = sum of all scripts with `start <= load` (which includes the separate motion chunks if warm-up starts before `load`, ≈ +43 KB). This is a reporting clarification only; never hide the chunk or change P1's warm-up timing.

  Next, test chunk failure and route changes. Look up the two motion chunk filenames from `dist/assets` (e.g. `ScrollTrigger-*.js` and `lenis-*.js`) and run `cdp-probe.mjs` with both blocked. Save as `$TMP\p1-blocked.js`:
  ```js
  (async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const firstReveal = document.querySelector('[data-reveal]');
    const footer = document.querySelector('footer')?.textContent?.trim().slice(0, 40) || '';
    window.scrollTo(0, 600);
    await wait(250);
    return {
      firstRevealOpacity: firstReveal ? getComputedStyle(firstReveal).opacity : null,
      scrolled: Math.round(window.scrollY),
      lenis: document.documentElement.classList.contains('lenis'),
      footer,
      navLinks: document.querySelectorAll('header nav button').length,
    };
  })()
  ```
  Run (replace `<motion-chunk-glob>` with the substrings of both chunk names, e.g. `ScrollTrigger` and `lenis`):
  ```powershell
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\p1-blocked.js" --block=<motion-chunk-glob> --wait=400
  ```
  Expected: `firstRevealOpacity: "1"`, `scrolled: 600`, `lenis: false`, `navLinks` > 0, footer text present, no uncaught exceptions. Also navigate Menu → Gallery → Story → Reserve → Home via the mobile menu in the browser (or a probe) and confirm no console errors and no stacked reveals. (The visible smoke check is repeated in Task 11.)

- [ ] **Step 7: Commit**

  ```powershell
  git add src/lib/motionRuntime.ts src/hooks/useLenisGsap.ts
  git commit -m "perf(motion): defer gsap, ScrollTrigger and lenis behind cached loader"
  ```

---

### Task 7: P2 — shorten the preloader gate and add session/reduced-motion skip

**Files:**
- Modify: `src/components/ChinesePreloader.tsx`

Keep all gate visual structure (square gate slices, swinging doors, lantern pulses, seam glow, capsule, `role="status"`, `aria-label="Opening KOBAN Imperial Pavilion Gate"`), `--gate-half` panel geometry, and all door coordinates/constants. Line numbers in this task refer to the file before Task 7's edits; match edits by the quoted text, not by line number.

- [ ] **Step 1: Add timing/storage constants and helpers**

  At the top of `ChinesePreloader.tsx` after `const GATE_IMAGE = ...`, add:
  ```ts
  const GATE_STORAGE_KEY = 'koban:gate-seen';

  // Compressed signature gate: 650 + 50 + (300ms into opening → +520ms zoom) + remaining swing to 1000ms = 1.70 s.
  const PROGRESS_MS = 650;
  const PAUSE_MS = 50;
  const OPEN_MS = 480;
  const ENTER_START_MS = 300;
  const ENTER_MS = 520;

  function shouldSkipGate(): boolean {
    if (typeof window === 'undefined') return false;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return true;
    }
    try {
      return window.sessionStorage.getItem(GATE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function markGateSeen() {
    try {
      window.sessionStorage.setItem(GATE_STORAGE_KEY, '1');
    } catch {
      // Storage blocked (private mode / test): gate simply plays again next visit.
    }
  }
  ```

- [ ] **Step 2: Replace component state, refs, and timers/sequence logic (current lines 37–126)**

  Replace everything from `export function ChinesePreloader...` through the end of the current progress `useEffect` (line 126, before `if (phase === 'done') return null;`) with:
  ```tsx
  export function ChinesePreloader({ onComplete }: ChinesePreloaderProps) {
    const [skipOnMount] = useState(shouldSkipGate);
    const [phase, setPhase] = useState<PreloaderPhase>(skipOnMount ? 'done' : 'loading');

    const timersRef = useRef<number[]>([]);
    const rafRef = useRef(0);
    const sequenceStartedRef = useRef(false);
    const completedRef = useRef(false);
    const barRef = useRef<HTMLDivElement | null>(null);
    const percentRef = useRef<HTMLSpanElement | null>(null);
    const statusRef = useRef<HTMLSpanElement | null>(null);
    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    const clearTimers = useCallback(() => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    }, []);

    const completeOnce = useCallback(() => {
      if (completedRef.current) return;
      completedRef.current = true;
      onCompleteRef.current();
    }, []);

    const finishGate = useCallback(() => {
      markGateSeen();
      setPhase('done');
      completeOnce();
    }, [completeOnce]);

    const triggerOpenSequence = useCallback(() => {
      if (sequenceStartedRef.current || completedRef.current) return;
      sequenceStartedRef.current = true;
      setPhase('opening');
      const tEnter = window.setTimeout(() => setPhase('entering'), ENTER_START_MS);
      const tDone = window.setTimeout(() => finishGate(), OPEN_MS + ENTER_MS);
      timersRef.current.push(tEnter, tDone);
    }, [finishGate]);

    const abortGate = useCallback(() => {
      if (completedRef.current) return;
      sequenceStartedRef.current = true;
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      clearTimers();
      finishGate();
    }, [clearTimers, finishGate]);

    useEffect(() => {
      if (skipOnMount) {
        completeOnce();
        return;
      }

      let cancelled = false;
      const start = performance.now();

      const tick = (now: number) => {
        if (cancelled || completedRef.current) return;
        const t = Math.min(1, (now - start) / PROGRESS_MS);
        const eased = 1 - Math.pow(1 - t, 2.8);
        const pct = Math.round(eased * 100);
        if (barRef.current) barRef.current.style.width = `${pct}%`;
        if (percentRef.current) percentRef.current.textContent = `${pct}%`;
        if (statusRef.current) {
          statusRef.current.textContent = pct < 100 ? 'Opening Gate' : 'Welcome';
        }

        if (t < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          const tPause = window.setTimeout(() => triggerOpenSequence(), PAUSE_MS);
          timersRef.current.push(tPause);
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);

      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
        clearTimers();
      };
    }, [clearTimers, completeOnce, skipOnMount, triggerOpenSequence]);

    if (phase === 'done') return null;
  ```
  Delete the old `progress` state, `imageReady` state, `new Image()` preload effect, old reduced-motion 380 ms branch (`phase === 'entering'` timeout branch no longer exists; skip is handled by `shouldSkipGate`), and the old `triggerOpenSequence` door/enter timings. The timeline is now: 650 ms progress → 50 ms pause → `'opening'` (doors 480 ms) → `'entering'` at 300 ms into opening (zoom 520 ms) → `'done'` + `onComplete` at 1000 ms after opening starts (≈1.70 s from mount). If `skipOnMount` is true, `phase` starts as `'done'`, the component renders `null` immediately and calls `onComplete` once with no timers or requests; note `markGateSeen` is not called on the skip path.

- [ ] **Step 3: Remove the square stage's `imageReady` opacity animation (lines 221–226)**

  Replace the opening tag:
  ```tsx
  <motion.div
    className="relative shrink-0 aspect-square select-none"
    style={{ width: gateSizeCss, height: gateSizeCss }}
    initial={{ opacity: 0.92 }}
    animate={{ opacity: imageReady ? 1 : 0.92 }}
    transition={{ duration: 0.3 }}
  >
  ```
  with:
  ```tsx
  <motion.div
    className="relative shrink-0 aspect-square select-none"
    style={{ width: gateSizeCss, height: gateSizeCss }}
  >
  ```

- [ ] **Step 4: Replace the four blurred flank `<img>` copies with CSS-only painted backdrops**

  In the outer courtyard panels (current lines 164–217):
  - Left flank: change the panel class from `bg-[#1D1B1A]` to `bg-[#161413]` and replace its `<img ... />` with:
    ```tsx
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(60% 42% at 82% 50%, rgba(255, 120, 60, 0.28) 0%, rgba(200, 40, 30, 0.16) 38%, rgba(22, 20, 19, 0) 72%), linear-gradient(90deg, #0E0D0C 0%, #161413 58%, #1D1A17 100%)',
      }}
    />
    ```
    Keep the existing overlay `<div className="absolute inset-0 bg-gradient-to-l ...">` unchanged.
  - Right flank: change panel `bg-[#1D1B1A]` → `bg-[#161413]`, replace `<img>` with:
    ```tsx
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(60% 42% at 18% 50%, rgba(255, 120, 60, 0.28) 0%, rgba(200, 40, 30, 0.16) 38%, rgba(22, 20, 19, 0) 72%), linear-gradient(270deg, #0E0D0C 0%, #161413 58%, #1D1A17 100%)',
      }}
    />
    ```
    Keep the overlay unchanged.
  - Top flank: `bg-[#1D1B1A]` → `bg-[#161413]`, replace `<img>` with:
    ```tsx
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(52% 62% at 50% 88%, rgba(255, 120, 60, 0.24) 0%, rgba(200, 40, 30, 0.14) 40%, rgba(22, 20, 19, 0) 74%), linear-gradient(180deg, #0E0D0C 0%, #161413 62%, #1D1A17 100%)',
      }}
    />
    ```
    Keep the overlay unchanged.
  - Bottom flank: `bg-[#1D1B1A]` → `bg-[#161413]`, replace `<img>` with:
    ```tsx
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(52% 62% at 50% 12%, rgba(255, 120, 60, 0.24) 0%, rgba(200, 40, 30, 0.14) 40%, rgba(22, 20, 19, 0) 74%), linear-gradient(0deg, #0E0D0C 0%, #161413 62%, #1D1A17 100%)',
      }}
    />
    ```
    Keep the overlay unchanged. Do **not** lazy-load any of the remaining 6 gate image slices/leaves (roof, threshold, left pillar, right pillar, two door leaves).

- [ ] **Step 5: Update motion durations and the capsule UI**

  - Overlay `motion.div` transition (line 146): `duration: 0.72` → `duration: ENTER_MS / 1000` (keep easing).
  - Zoom `motion.div` transition (line 154): `duration: 0.85` → `duration: ENTER_MS / 1000` (keep easing).
  - Both door leaf transitions (lines 316 and 354): `duration: 0.96` → `duration: OPEN_MS / 1000` (keep easing `[0.62, 0.02, 0.24, 1]`). Keep `rotateY ±108` and filters.
  - Keep the doorway rim shadow, lantern seam glow, and the two lantern pulse divs unchanged.
  - In the bottom capsule (lines 420–445):
    - Status span: `<span ref={statusRef} className="text-[#F6F1E5]/70">Opening Gate</span>` (no `{progress < 100 ? ...}`).
    - Percent span: `<span ref={percentRef} className="font-bold text-[#F6F1E5] tabular-nums min-w-[36px] text-right">0%</span>`.
    - Bar fill: remove the `transition-[width] duration-75` classes, add `ref={barRef}`, and set initial `style={{ width: '0%' }}`:
      ```tsx
      <div
        ref={barRef}
        className="h-full rounded-full bg-gradient-to-r from-[#C8281E] via-[#D4AF37] to-[#F6E2A1]"
        style={{ width: '0%' }}
      />
      ```
    - Replace the button with:
      ```tsx
      <button
        type="button"
        onClick={abortGate}
        aria-label="Enter now — skip the opening gate"
        className="inline-flex items-center justify-center min-h-11 px-4 py-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[#D4AF37] border border-[#D4AF37]/45 rounded-full hover:text-[#F6F1E5] hover:border-[#F6F1E5]/70 transition-colors cursor-pointer"
      >
        Enter Now
      </button>
      ```
  - Leave `isDoorsOpen`, `isEntering`, `gateSizeCss`, `role="status"`, `aria-label="Opening KOBAN Imperial Pavilion Gate"`, and the `useEffect` cleanup structure otherwise intact. `abortGate` is wired only to the Enter Now button; natural timers call `finishGate`.

- [ ] **Step 6: Verify build, timing, skip, abort, and storage failure in preview**

  Run `bun run lint`, `bun run build`, restart preview, then:

  1. **Fresh visit timing / visuals**:
     ```powershell
     node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 390 844 "$TMP\after\p2-first.json" --settle=1000
     ```
     Expected: `consoleErrors: []`; `readyAt` is ≥ 1.4 s lower than the 4822 ms baseline (gate completes ≈ 1.7 s after mount plus page load/poll slop); no duplicate-flank image requests (gate image requested once in the initial wave, plus the gate slices reuse the cached/preloaded file). Save a probe screenshot at ~600 ms with `cdp-probe.mjs` if needed to confirm the capsule and Enter Now are visible.

  2. **Reload skip in same tab** (`sessionStorage` persists). Save `$TMP\gate-repeat.js`:
     ```js
     (() => {
       let flag = null;
       try { flag = sessionStorage.getItem('koban:gate-seen'); } catch {}
       return {
         gate: !!document.querySelector('[aria-label*="Opening KOBAN"]'),
         flag,
       };
     })()
     ```
     Run:
     ```powershell
     node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\gate-repeat.js" --repeat=2 --nowait
     ```
     Expected: results `[{ gate: true, flag: null }, { gate: false, flag: "1" }]`, `consoleErrors: []`.

  3. **Reduced motion skip**. Save `$TMP\gate-reduced.js`:
     ```js
     (() => {
       let flag = null;
       try { flag = sessionStorage.getItem('koban:gate-seen'); } catch {}
       return {
         gate: !!document.querySelector('[aria-label*="Opening KOBAN"]'),
         flag,
         lenis: document.documentElement.classList.contains('lenis'),
       };
     })()
     ```
     Run:
     ```powershell
     node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\gate-reduced.js" --reduced --nowait
     ```
     Expected: `[{ gate: false, flag: null, lenis: false }]`, `consoleErrors: []`.

  4. **Enter Now abort at ~200 ms**. Save `$TMP\gate-abort.js`:
     ```js
     (async () => {
       const wait = (ms) => new Promise((r) => setTimeout(r, ms));
       const t0 = performance.now();
       await wait(200);
       const btn = document.querySelector('button[aria-label="Enter now — skip the opening gate"]');
       if (!btn) return { error: 'no skip button', at: Math.round(performance.now() - t0) };
       btn.click();
       let goneAt = null;
       for (let i = 0; i < 100; i++) {
         if (!document.querySelector('[aria-label*="Opening KOBAN"]')) {
           goneAt = Math.round(performance.now() - t0);
           break;
         }
         await wait(20);
       }
       await wait(500);
       window.scrollTo(0, 300);
       await wait(250);
       return {
         goneAt,
         flag: sessionStorage.getItem('koban:gate-seen'),
         scrolled: Math.round(window.scrollY),
         bodyOverflow: getComputedStyle(document.body).overflow,
       };
     })()
     ```
     Run:
     ```powershell
     node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\gate-abort.js" --nowait
     ```
     Expected: `goneAt` between 200 and 450 ms; `flag: "1"`; `scrolled > 0`; `bodyOverflow` not `"hidden"`; no uncaught errors.

  5. **Blocked `sessionStorage` still plays the gate**. Save `$TMP\gate-storage.js`:
     ```js
     (() => {
       let blocked = false;
       try { sessionStorage.getItem('koban:gate-seen'); } catch { blocked = true; }
       return {
         gateGone: !document.querySelector('[aria-label*="Opening KOBAN"]'),
         storageBlocked: blocked,
       };
     })()
     ```
     Run (default wait loop waits for the gate to finish naturally):
     ```powershell
     node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\gate-storage.js" --block-storage --wait=200
     ```
     Expected: `[{ gateGone: true, storageBlocked: true }]`, `consoleErrors: []`.

  6. **New tab same session** (manual): in a real browser, complete the gate, then open the same URL in a new tab from that tab; the gate should not show.

  7. **Double `onComplete` guard** (code review + probe): `completeOnce` is the only caller of `onCompleteRef.current` and both natural completion and abort go through `finishGate`/`completeOnce`. Confirm clicking Enter Now then letting timers fire cannot call it twice because timers are cleared and `completedRef` is set synchronously.

- [ ] **Step 7: Commit**

  ```powershell
  git add src/components/ChinesePreloader.tsx
  git commit -m "perf(preloader): compress gate to 1.7s with session and reduced-motion skip"
  ```

### Task 8: P3a — one turntable, lazy below-fold images, evidence-based LCP priority

**Files:**
- Create: `src/hooks/useMediaQuery.ts`
- Modify: `src/App.tsx`
- Modify: `src/components/ImperialHomeSections.tsx`
- Modify: `src/components/ImperialMenuSpread.tsx`
- Modify: `src/components/TastingAdShowcase.tsx`
- Modify: `src/components/SubPages.tsx`
- Modify: `src/components/ui/sushi-conveyor-menu.tsx`
- Modify only if the Step 5 LCP trace requires it: `src/components/WoodenTurntable.tsx` or `src/components/BentoTray.tsx`

- [ ] **Step 1: Add a `--seen` switch to the temporary metrics helper (outside the repo)**

  In `C:\Users\himan\AppData\Local\Temp\opencode\cdp-metrics.mjs`, immediately after the line
  ```js
  if (blocks.length) await S('Network.setBlockedURLs', { urls: blocks.map((b) => `*${b}*`) });
  ```
  add:
  ```js
  if (flags.includes('--seen')) await S('Page.addScriptToEvaluateOnNewDocument', { source: "try { sessionStorage.setItem('koban:gate-seen', '1'); } catch {}" });
  ```
  This lets us measure LCP with the preloader skipped (repeat-visit behaviour) without touching the app. Do not commit this file; it lives in the temp directory.

- [ ] **Step 2: Create `src/hooks/useMediaQuery.ts`**

  ```ts
  import { useEffect, useState } from 'react';

  export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState<boolean>(() => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return false;
      }
      return window.matchMedia(query).matches;
    });

    useEffect(() => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return;
      }
      const media = window.matchMedia(query);
      const update = () => setMatches(media.matches);
      update();
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }, [query]);

    return matches;
  }
  ```
  The lazy `useState` initializer is synchronous, so the first render already knows the correct layout and only the matching column receives a `<WoodenTurntable>`.

- [ ] **Step 3: Render a single `<WoodenTurntable>` in `src/App.tsx`**

  1. After `import { useLenisGsap } from './hooks/useLenisGsap';` add:
     ```ts
     import { useMediaQuery } from './hooks/useMediaQuery';
     ```
  2. Immediately before the `const { scrollToTop, scrollToSelector } = useLenisGsap(` call add:
     ```ts
     const isDesktop = useMediaQuery('(min-width: 1024px)');
     ```
  3. In the desktop left column (`hidden lg:flex relative items-center shrink-0 mt-2`, lines 818–839), wrap only the turntable in the conditional, keeping `StatusCard` always mounted:
     ```tsx
     {isDesktop && (
       <WoodenTurntable
         onPickDish={handlePickDish}
         onStartDragDish={handleStartDragDish}
         trayAngle={trayAngle}
         onSpinTray={() => setTrayAngle((a) => a + 45)}
         isSealed={isSealed}
         packedCounts={packedCounts}
         currency={currency}
         plateRefs={plateRefs}
       />
     )}
     ```
  4. In the mobile column (`lg:hidden w-full ...`, lines 862–904), wrap the existing turntable at lines 894–903 with `{!isDesktop && ( ... )}`, keeping the exact same props as above.
  Nothing else changes: wrappers stay `hidden lg:flex` and `lg:hidden`, `StatusCard`, Chef's Fill/Clear buttons, and both call-site prop sets stay identical. `useLenisGsap(currentPage, preloaderDone)` and `<MotionConfig reducedMotion="user">` are untouched. Do **not** add a second `MotionConfig` in `src/main.tsx`.

- [ ] **Step 4: Add lazy/async loading to every below-fold image**

  Add both attributes `loading="lazy"` and `decoding="async"` to each of these `<img>` elements (place them next to `referrerPolicy`):

  | File | Elements (current lines) |
  | --- | --- |
  | `src/components/ImperialHomeSections.tsx` | menu-highlights bg `:88`; dish card plate `:207`; spotlight bg `:349`; pairing stack `:402`; timing bg `:454`; radial dish `:534`; contact mountain `:579`; footer pagoda `:758` |
  | `src/components/ImperialMenuSpread.tsx` | torii bg `:137`; koi emblem `:287`; dining counter `:340` |
  | `src/components/TastingAdShowcase.tsx` | torii bg `:21`; poster images `:134` |
  | `src/components/SubPages.tsx` | menu dish cards `:208`; gallery grid `:415`; lightbox image `:465`; story craft-pillars background `:528` |
  | `src/components/ui/sushi-conveyor-menu.tsx` | torii background `:1025`; plate `<img>` `:988`; inspector preview `:1195` |

  Do **not** add `loading="lazy"` to: any `<img>` in `ChinesePreloader.tsx` (6 gate slices/leaves), `WoodenTurntable.tsx` (tray `:182`, hover hand `:282`), `BentoTray.tsx` (`:30`), `DecorAccents.tsx` (3), `DishVisual.tsx` (`:24`), `App.tsx` drag/flight ghosts (`:722`, `:781`), or `SubPages.tsx` first-viewport images `:503` (story hero) and `:638` (reserve background). Do not lazy-load the preloader gate or any hero builder image.

  Reserved-space audit: every image above already sits in a fixed-size or aspect-ratio wrapper (`aspect-[4/3]`, `aspect-square`, `aspect-[4/5]`, fixed `w-28 h-28`/`w-16 h-16`, `max-h-[72vh]` for the click-only lightbox, or `absolute inset-0`). No new width/height attributes are needed; verify CLS stays ≈ 0 in Step 6.

- [ ] **Step 5: Measure the real hero LCP before adding any `fetchpriority`**

  Build, restart preview, and run warm-session (gate skipped) metrics first:
  ```powershell
  bun run lint
  bun run build
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 390 844 "$TMP\after\lcp-warm-mobile.json" --seen --throttle --cpu=4 --settle=2500
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 1440 900 "$TMP\after\lcp-warm-desktop.json" --seen --settle=2500
  node -e "for (const n of ['lcp-warm-mobile','lcp-warm-desktop']) { const j = require(process.env.TEMP + '/opencode/after/' + n + '.json'); console.log(n, { lcp: j.lcp, lcpEl: j.lcpEl, size: j.lcpSize, cls: j.cls }); }"
  ```
  Read the winning `lcpEl`. Decision rule (record the measured `lcpEl` values in the final report):
  - If the mobile or desktop winner is the tray `<img src={ASSETS.woodenTray}>` in `src/components/WoodenTurntable.tsx:182–188` (src ends in the wooden tray asset and it is inside the desktop hero), add `fetchPriority="high"` as a prop on that single `<img>` (after `referrerPolicy="no-referrer"`).
  - Else if the winner is the lone chopstick-hand `<img>` in `src/components/BentoTray.tsx:30–39`, add `fetchPriority="high"` on that single `<img>`.
  - Otherwise (LCP is the hero heading/text, a CSS background, a `DishVisual` plate image, or anything shared by multiple elements) add **no** `fetchPriority`: `DishVisual` is reused across many plates/cards, so flagging it would mark many images high-priority and break the two-image site-wide cap (the gate preload in `index.html` is already one `fetchpriority="high"` image). Report the evidence instead; no `index.html` change.

  Rebuild and rerun the two warm commands after any optional edit, then verify the final chosen run has exactly one hero `fetchpriority="high"` (or zero, with the reason recorded).

- [ ] **Step 6: Verify single-instance requests, lazy attributes, CLS, and LCP in preview**

  Run:
  ```powershell
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 390 844 "$TMP\after\p3a-mobile.json" --settle=2500
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 1440 900 "$TMP\after\p3a-desktop.json" --settle=2500
  node -e "for (const n of ['p3a-mobile','p3a-desktop']) { const j = require(process.env.TEMP + '/opencode/after/' + n + '.json'); const counts = {}; for (const x of j.images) { const f = x.split(' ')[0]; counts[f] = (counts[f] || 0) + 1; } console.log(n, { reqs: j.requests, imgs: j.images.length, lazy: j.page.imgLazy, cls: j.cls, lcp: j.lcp, lcpEl: j.lcpEl, dupImages: Object.entries(counts).filter(([, c]) => c > 1), errs: j.consoleErrors }); }"
  ```
  Expected:
  - Both runs: `consoleErrors: []`; `imgLazy` ≥ 20; `cls` ≤ 0.01; fewer unique turntable dish/tray requests than baseline (baseline mounted two `<WoodenTurntable>` instances, so every turntable asset was requested by both); `lcpEl` matches the Step 5 decision; `overflowX` false. Note: the single `<WoodenTurntable>` still contains both its desktop (`hidden lg:block`) and mobile (`lg:hidden`) CSS subtrees internally, so Chrome may still request the same dish/tray URLs from the CSS-hidden subtree; record the measured `dupImages` list as-is (unique URLs should halve versus baseline; if the hidden subtree repeats a URL, report it as a known limit of keeping the component internals untouched per spec P3.4).
  - Request counts drop from the 48 baseline (fewer hidden-turntable image requests and fewer eager below-fold images). Conveyor CDN images may still be requested at this point until Task 9; they must be gone after Task 9.

- [ ] **Step 7: Commit**

  ```powershell
  git add src/App.tsx src/hooks/useMediaQuery.ts src/components/ImperialHomeSections.tsx src/components/ImperialMenuSpread.tsx src/components/TastingAdShowcase.tsx src/components/SubPages.tsx src/components/ui/sushi-conveyor-menu.tsx
  # include the hero file only if fetchPriority was added:
  # git add src/components/WoodenTurntable.tsx   (or src/components/BentoTray.tsx)
  git commit -m "perf(media): single turntable, lazy below-fold images and measured LCP priority"
  ```

---

### Task 9: P3b — self-host conveyor images and gate mask loading behind viewport arming

**Files:**
- Create: `public/assets/media/conveyor-01.webp` … `conveyor-08.webp`
- Modify: `src/components/ui/sushi-conveyor-menu.tsx`

- [ ] **Step 1: Copy the already-resized 400 px WebPs into `public/assets/media/`**

  The originals and the 400 px q78 conversions are already in the temp backup directory (`test-400-01.webp` … `test-400-08.webp`, created in array order from `SUSHI_BELT_DISHES`). The belt's rendered plate diameter is capped by `makeGeo` at 70–150 px (`cap = wide ? 150 : clamp(size.section * 0.16, 72, 140)`), so 400 px covers ≥ 2.6× DPR. Run:
  ```powershell
  $src = Join-Path $env:LOCALAPPDATA 'Temp\opencode\cdn-backup'
  New-Item -ItemType Directory -Force -Path 'public\assets\media' | Out-Null
  1..8 | ForEach-Object {
    $n = '{0:D2}' -f $_
    Copy-Item (Join-Path $src "test-400-$n.webp") (Join-Path 'public\assets\media' "conveyor-$n.webp") -Force
  }
  $files = Get-ChildItem 'public\assets\media\conveyor-*.webp'
  $files | Select-Object Name, Length
  $total = ($files | Measure-Object Length -Sum).Sum
  '{0:N0} bytes ({1:N0} KB)' -f $total, ($total / 1KB)
  ```
  Expected: 8 files, each ≈ 23–35 KB, total ≈ 223 KB (≤ 360 KB budget). If any temp file is missing, re-fetch the corresponding URL from the current `SUSHI_BELT_DISHES` entry into `$src` as `conveyor-0N-src.webp` and re-encode at 400 px q78 before copying; do not commit the originals.

- [ ] **Step 2: Replace the 8 CDN URLs with local paths**

  In `src/components/ui/sushi-conveyor-menu.tsx` `SUSHI_BELT_DISHES` (lines 101, 114, 127, 140, 153, 166, 179, 192) map:
  ```
  belt-salmon-nigiri    → "/assets/media/conveyor-01.webp"
  belt-tuna-nigiri      → "/assets/media/conveyor-02.webp"
  belt-ebi-nigiri       → "/assets/media/conveyor-03.webp"
  belt-california-roll  → "/assets/media/conveyor-04.webp"
  belt-dragon-roll      → "/assets/media/conveyor-05.webp"
  belt-tamago           → "/assets/media/conveyor-06.webp"
  belt-edamame          → "/assets/media/conveyor-07.webp"
  belt-mochi            → "/assets/media/conveyor-08.webp"
  ```
  No `cdn.21st.dev` string may remain anywhere in `src/`.

- [ ] **Step 3: Add an `armed` state and viewport arming effect**

  After the `failed` state (line 378) add:
  ```ts
  const [armed, setArmed] = React.useState(false);
  ```
  Right after the visibility `IntersectionObserver` effect (currently ends at line 692) add:
  ```ts
  React.useEffect(() => {
    if (armed) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver !== "function") {
      setArmed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setArmed(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [armed]);
  ```
  This arms once when the section comes within 600 px of the viewport (or immediately when `IntersectionObserver` is unavailable), and disconnects after the first hit.

- [ ] **Step 4: Gate the mask URL and add lazy/async attributes**

  - In the stage JSX (currently line 962; line numbers shift after Step 3, match by text), change:
    ```ts
    const mask = `url("${item.image}") 0 0 / 100% 100% no-repeat`;
    ```
    to:
    ```ts
    const mask = armed ? `url("${item.image}") 0 0 / 100% 100% no-repeat` : undefined;
    ```
    The shade span (currently line 997, inside the same component and therefore in scope of `armed`) already applies `{ opacity: 0, WebkitMask: mask, mask }`; `undefined` disables the mask/image fetch until armed. Because `stage` at line 888 is a plain JSX expression (not memoized), the re-render caused by `setArmed(true)` recomputes `mask` and applies it. Keep the `failed` error fallback, placeholder span, and all reduced-motion logic unchanged.
  - In Task 8 you already added `loading="lazy" decoding="async"` to the plate `<img>` (currently lines 988–995), torii background (lines 1025–1031), and inspector `<img>` (line 1195). Confirm all three have both attributes now.

- [ ] **Step 5: Verify local assets, load gating, and inspector behaviour**

  Run `bun run lint`, `bun run build`, restart preview, then:
  ```powershell
  rg -n "cdn\.21st\.dev" src
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 390 844 "$TMP\after\p3b-mobile.json" --settle=2500
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 1440 900 "$TMP\after\p3b-desktop.json" --settle=2500
  node -e "for (const n of ['p3b-mobile','p3b-desktop']) { const j = require(process.env.TEMP + '/opencode/after/' + n + '.json'); console.log(n, { conveyorImgs: j.images.filter((x) => x.includes('conveyor-')), allImgs: j.images.length, errs: j.consoleErrors }); }"
  ```
  Expected: `rg` prints nothing; `consoleErrors: []`. At 390×844 startup, `conveyorImgs` is `[]` (the belt is far below the fold and neither lazy `<img>` nor the mask loads). At 1440×900, the belt sits just below the hero; it may arm inside the 600 px margin and request the local `conveyor-0N.webp` files only — never any CDN URL. Record whichever behaviour is measured.

  Then verify the belt works when scrolled into view. Save `$TMP\p3b-belt.js`:
  ```js
  (async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const section = document.querySelector('[data-slot="sushi-conveyor-menu"]');
    section.scrollIntoView({ behavior: 'instant', block: 'center' });
    await wait(1800);
    const imgs = [...section.querySelectorAll('button[data-dish] img')];
    const list = imgs.map((img) => ({
      src: img.getAttribute('src'),
      ok: img.complete && img.naturalWidth > 0,
      w: img.naturalWidth,
    }));
    const first = section.querySelector('button[data-dish]');
    first.click();
    await wait(500);
    const dialog = document.querySelector('[data-dish-dialog]');
    const dImg = dialog?.querySelector('img');
    const addBtn = dialog?.querySelector('[data-add]');
    const out = {
      count: imgs.length,
      allLocal: list.every((x) => x.src.startsWith('/assets/media/conveyor-')),
      allLoaded: list.every((x) => x.ok),
      widths: [...new Set(list.map((x) => x.w))],
      dialogOpen: !!dialog,
      dialogImgLocal: dImg ? (dImg.getAttribute('src') || '').startsWith('/assets/media/conveyor-') : null,
      dialogImgLoaded: dImg ? dImg.complete && dImg.naturalWidth > 0 : null,
      hasAddButton: !!addBtn,
    };
    addBtn?.click();
    await wait(650);
    return out;
  })()
  ```
  Run:
  ```powershell
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\p3b-belt.js" --wait=300
  ```
  Expected: `count: 8`, `allLocal: true`, `allLoaded: true`, `widths: [400]`, `dialogOpen: true`, `dialogImgLocal: true`, `dialogImgLoaded: true`, `hasAddButton: true`, `consoleErrors: []`. Then add the 8 unique local file sizes to the final report.

- [ ] **Step 6: Commit**

  ```powershell
  git add public/assets/media/conveyor-0*.webp src/components/ui/sushi-conveyor-menu.tsx
  git commit -m "perf(conveyor): self-host resized belt images and gate mask until near viewport"
  ```

### Task 10: P4 — dependency and build hygiene

**Files:**
- Modify: `package.json`
- Modify: `vite.config.ts`
- Regenerate: `bun.lock` (via `bun install`)

- [ ] **Step 1: Audit unused dependencies and confirm the keep list**

  Run:
  ```powershell
  rg -n "express|dotenv|autoprefixer|tsx|esbuild|clsx|tailwind-merge" src vite.config.ts index.html
  Get-ChildItem -Force -Name | Where-Object { $_ -match "postcss|tailwind" }
  ```
  Expected: `express`, `dotenv`, `tsx`, `esbuild`, `autoprefixer` have **no** matches; `clsx` and `tailwind-merge` match only `src/lib/utils.ts` (imported by `src/components/ui/receipt-printer.tsx` through `@/src/lib/utils`), so both stay. No PostCSS/Tailwind JS config files exist. `gsap`, `lenis`, `motion`, `lucide-react`, `react`, `react-dom`, `@tailwindcss/vite`, `@vitejs/plugin-react`, `vite`, `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss`, `typescript` are all in use (or required for `vite build`/`tsc --noEmit`).

- [ ] **Step 2: Rewrite `package.json`**

  Replace the entire file with:
  ```json
  {
    "name": "koban-imperial-bento-builder",
    "private": true,
    "version": "0.0.0",
    "type": "module",
    "scripts": {
      "dev": "vite --port=3000 --host=0.0.0.0",
      "build": "vite build",
      "preview": "vite preview",
      "clean": "node -e \"require('fs').rmSync('dist',{recursive:true,force:true})\"",
      "lint": "tsc --noEmit"
    },
    "dependencies": {
      "@tailwindcss/vite": "^4.3.3",
      "@vitejs/plugin-react": "^6.1.1",
      "clsx": "^2.1.1",
      "gsap": "^3.15.1",
      "lenis": "^1.3.32",
      "lucide-react": "^0.546.0",
      "motion": "^12.23.24",
      "react": "^19.0.1",
      "react-dom": "^19.0.1",
      "tailwind-merge": "^3.7.3",
      "vite": "^8.3.0"
    },
    "devDependencies": {
      "@types/node": "^22.14.0",
      "@types/react": "^19.3.0",
      "@types/react-dom": "^19.3.0",
      "tailwindcss": "^4.3.3",
      "typescript": "^7.0.2"
    }
  }
  ```

- [ ] **Step 3: Replace `__dirname` with `import.meta.dirname` in `vite.config.ts`**

  Keep the plugin name `'copy-unbundled-src-assets'`, the `apply: 'build'`, the async `closeBundle(error?: Error): Promise<void>` body with `await fs.promises.cp(...)` from Task 1, and all other config untouched. The resulting file must read:
  ```ts
  import tailwindcss from '@tailwindcss/vite';
  import react from '@vitejs/plugin-react';
  import fs from 'fs';
  import path from 'path';
  import {defineConfig} from 'vite';

  export default defineConfig(() => {
    return {
      plugins: [
        react(),
        tailwindcss(),
        // Copies src/assets into dist/ so root-relative URLs like
        // "/src/assets/images/..." still resolve in production builds.
        // Do not remove.
        {
          name: 'copy-unbundled-src-assets',
          apply: 'build',
          async closeBundle(error?: Error): Promise<void> {
            if (error) {
              return;
            }
            const distDir = path.resolve(import.meta.dirname, 'dist');
            const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
            const distAssets = path.resolve(distDir, 'src/assets');
            if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
              await fs.promises.cp(srcAssets, distAssets, {recursive: true, force: true});
            }
          },
        },
      ],
      resolve: {
        alias: {
          '@': path.resolve(import.meta.dirname, '.'),
        },
      },
      server: {
        hmr: true,
      },
    };
  });
  ```

- [ ] **Step 4: Reinstall, clean, lint, and build**

  Run:
  ```powershell
  bun install
  bun run lint
  bun run clean
  Test-Path dist
  bun run build
  ```
  Expected:
  - `bun install` exits 0 and updates `bun.lock` (no express/dotenv/tsx/esbuild/autoprefixer entries).
  - `bun run lint` exits 0 (`import.meta.dirname` typechecks under the existing tsconfig; no tsconfig change needed).
  - `bun run clean` prints `False` for `Test-Path dist` (the cross-platform `node -e` command works under `"type": "module"`).
  - `bun run build` exits 0 with `✓ built` and **no** Vite `configLoader` warning and **no** `-1073740791` crash; `dist/index.html` is non-empty.
  - `dist/src/assets` has the same 21 files as `src/assets`:
    ```powershell
    (Get-ChildItem -Recurse -File dist\src\assets | Measure-Object).Count
    ```
    Expected: `21`.

- [ ] **Step 5: Confirm the lockfile no longer references the removed packages**

  Run:
  ```powershell
  rg -n '"(express|dotenv|tsx|esbuild|autoprefixer|@types/express)"' bun.lock package.json
  rg -n '"name": "koban-imperial-bento-builder"|"private": true|node -e' package.json
  ```
  Expected: the first `rg` prints nothing; the second prints the renamed package, `"private": true`, and the cross-platform `clean` script. `git status --short` shows `package.json`, `bun.lock`, and `vite.config.ts` as the only files this task touched (plus the already-committed task files from Tasks 1–9).

- [ ] **Step 6: Commit**

  ```powershell
  git add package.json bun.lock vite.config.ts
  git commit -m "chore(build): prune unused dependencies and modernize vite config paths"
  ```

---

### Task 11: Final verification, evidence, and report

**Files:** no source edits unless a check fails; if a check fails, fix it in the task that owns the file and re-run that task's verification. Delete temporary probes only from `C:\Users\himan\AppData\Local\Temp\opencode\` — never commit temp files.

- [ ] **Step 1: Static gates and bundle inspection**

  ```powershell
  bun run lint
  bun run build
  node -e "const fs=require('fs'),z=require('zlib'),p='dist/assets';for(const f of fs.readdirSync(p).filter(f=>f.endsWith('.js'))){const b=fs.readFileSync(p+'/'+f);console.log(f,(b.length/1024).toFixed(1)+'KB raw',(z.gzipSync(b).length/1024).toFixed(1)+'KB gz');}"
  Get-Content dist\index.html -Raw
  ```
  Then the static greps (run from the repo root):
  ```powershell
  rg -n "cdn\.21st\.dev" src index.html
  rg -n '\.(jpg|jpeg|png)' src index.html -g '!*.css'
  rg -n -i '\b(ai|gemini)\b' src index.html -g '!*.css'
  rg -n "gsap|lenis" src
  rg -n "fetchpriority|fetchPriority" index.html src
  ```
  Expected:
  - `bun run lint` and `bun run build` exit 0; entry `index-*.js` gzip ≤ 200 KB; motion chunks are separate JS files not referenced by `dist/index.html`.
  - No `cdn.21st.dev` match. The only `.jpg`/`.jpeg`/`.png` match in `src`/`index.html` is the coordinate comment in `src/components/ChinesePreloader.tsx` (`image_90e356d5.png (1024x1024)`); no actual raster asset references — `Get-ChildItem -Recurse src\assets,public -Include *.jpg,*.jpeg,*.png -File` returns nothing. No whole-word `AI`/`Gemini` match. Only type-only `import type Lenis from 'lenis'` in `src/hooks/useLenisGsap.ts`; no value imports of `gsap`, `gsap/ScrollTrigger`, or `lenis` outside `src/lib/motionRuntime.ts`. Exactly one `fetchpriority` in `index.html` (the gate preload) plus at most one hero `fetchPriority` (only if Task 8 Step 5 required it).

- [ ] **Step 2: Restart preview and capture the four final metric runs**

  Stop any existing preview process, start a fresh one from the repo root in the background:
  ```powershell
  bunx vite preview --port 4173 --strictPort
  ```
  Wait until `http://localhost:4173/` responds, then run the same four profiles as the baseline:
  ```powershell
  $U = 'http://localhost:4173/'
  node "$TMP\cdp-metrics.mjs" $U 1440 900 "$TMP\after\desktop.json" --settle=2500
  node "$TMP\cdp-metrics.mjs" $U 390 844 "$TMP\after\mobile.json" --settle=2500
  node "$TMP\cdp-metrics.mjs" $U 390 844 "$TMP\after\mobile-throttled.json" --throttle --cpu=4 --settle=2500
  node "$TMP\cdp-metrics.mjs" $U 390 844 "$TMP\after\mobile-reduced.json" --reduced --settle=2500
  ```
  Then print the before/after comparison, including the budget accounting note from Task 6 (initial = entry + non-motion pre-`readyAt` scripts; also total scripts started before `load`):
  ```powershell
  node -e "const path=require('path'),T=process.env.TEMP+'/opencode';const names=['desktop','mobile','mobile-throttled','mobile-reduced'];const isMotion=f=>/gsap|ScrollTrigger|lenis/i.test(f);for(const n of names){const b=require(path.join(T,'baseline',n+'.json')),a=require(path.join(T,'after',n+'.json'));const entry=a.scripts.filter(s=>!isMotion(s.file)&&s.start<=a.readyAt).reduce((s,x)=>s+x.kb,0);const motion=a.scripts.filter(s=>isMotion(s.file));const preLoad=a.scripts.filter(s=>s.start<=a.load).reduce((s,x)=>s+x.kb,0);console.log(n,{fcp:[b.fcp,a.fcp],lcp:[b.lcp,a.lcp],lcpEl:a.lcpEl,cls:[b.cls,a.cls],tbt:[b.tbt,a.tbt],readyAt:[b.readyAt,a.readyAt],initialJsKB:[b.initialJsKB,a.initialJsKB],entryJsKB:+entry.toFixed(1),preLoadAllJsKB:+preLoad.toFixed(1),motionChunks:motion.map(m=>m.file+' '+m.kb+'KB@'+m.start),totalJsKB:a.totalJsKB,imgCount:[b.page.imgCount,a.page.imgCount],imgLazy:a.page.imgLazy,imgKB:[b.imgKB,a.imgKB],requests:[b.requests,a.requests],overflowX:a.page.overflowX,blocked:a.blocked,errs:a.consoleErrors});}"
  ```
  Expected targets (record actuals in the report; if any misses, report the measured value and likely cause rather than widening scope):
  - Desktop + mobile unthrottled: LCP ≤ baseline, CLS ≤ 0.01 (`≈ 0`), TBT and `readyAt` lower than baseline, `entryJsKB` (all non-motion scripts starting no later than `readyAt`) ≤ 200 KB, motion chunks present as separate requests after the entry, zero console errors, `imgLazy` ≥ 20, `blocked: []`, `overflowX: false`.
  - Throttled mobile (`1.6 Mbps / 750 kbps / 150 ms RTT / 4× CPU`): LCP ≤ 2.5 s (baseline 8.57 s). Record the measured `lcpEl` — on a fresh visit it may legitimately still be the gate image (it is the largest paint); Task 8 Step 5's `--seen` warm runs are the source of truth for the hero LCP element.
  - Reduced motion: zero scripts matching `gsap|ScrollTrigger|lenis`; LCP ≈ 0.9–1.2 s (gate skipped, content painted immediately); no console errors.
  - Also report the `page` fields (`imgCount`, `imgLazy`, `overflowX: false`, `lenis`), `blocked`, and the full `a.images` list check for conveyor files: at 390 startup none; at 1440 startup only local `/assets/media/conveyor-0N.webp` if the belt armed within the 600 px margin, never CDN URLs.

- [ ] **Step 3: Screenshot and review the refined visuals**

  In the same preview, capture full-page section shots at both widths (fresh profile each run so the gate plays, then waits for it to clear):
  ```powershell
  node "$TMP\cdp-shot.mjs" http://localhost:4173/ 1440 900 "$TMP\after\shots\desktop" --sections
  node "$TMP\cdp-shot.mjs" http://localhost:4173/ 390 844 "$TMP\after\shots\mobile" --sections
  ```
  Open the section screenshots and confirm each visual refinement against the baseline defects: V1 italic line renders in Cormorant italic (not synthetic serif) on the Tasting heading and Imperial menu header; V2 contact left column paragraphs are comfortably legible over the mountain painting at both widths; V3 menu-highlights filter bar is a single row, count reads `Showing 6 dishes` / `Pack into Bento or Bag` on two clean lines with no orphan word, and the count updates when another tab is clicked; V4 menu rows show the Japanese name as an eyebrow, title + price on the next line with dotted leader, two-line detail below, no clipped characters; V5 gold `Book Table` button with `min-h-11` is visible below hours on mobile; V6 states/focus rings appear when tabbing. Keep the screenshots as evidence (they live in temp, not in git).

- [ ] **Step 4: Preloader + runtime behavior checks on the final build**

  Re-run the consolidated probes from Tasks 7 and 8 against the final build:
  ```powershell
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\gate-repeat.js" --repeat=2 --nowait
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\gate-reduced.js" --reduced --nowait
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\gate-abort.js" --nowait
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\gate-storage.js" --block-storage --wait=200
  ```
  Expected results are those recorded in Task 7 Step 6 (skip on repeat, skip under reduced motion with no Lenis, abort < 450 ms with flag `"1"` and scrolling restored, blocked storage still completes the gate once). Add the fresh-visit timing check:
  ```powershell
  node "$TMP\cdp-metrics.mjs" http://localhost:4173/ 390 844 "$TMP\after\gate-fresh.json" --settle=1000
  node -e "const j=require(process.env.TEMP+'/opencode/after/gate-fresh.json');console.log({readyAt:j.readyAt,errs:j.consoleErrors});"
  ```
  Expected `readyAt` ≈ 1.7–2.6 s on unthrottled mobile (vs 4822 ms baseline) and `errs: []`. For new-tab skip, run a manual browser check: complete the gate, then duplicate the tab with the same URL and confirm the gate does not appear.

  Runtime fallback + route tour. Save `$TMP\final-tour.js`:
  ```js
  (async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const results = [];
    const measure = (label) => {
      const sample = [...document.querySelectorAll('[data-reveal]')].slice(0, 4).map((el) => getComputedStyle(el).opacity);
      results.push({
        label,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        pinSpacers: document.querySelectorAll('.pin-spacer').length,
        revealSample: sample,
        lenis: document.documentElement.classList.contains('lenis'),
      });
    };
    const isMobile = window.innerWidth < 1024;
    measure('Home');
    for (const route of ['Menu', 'Gallery', 'Story', 'Reserve', 'Home']) {
      if (isMobile) {
        document.querySelector('button[aria-label="Toggle navigation menu"]')?.click();
        await wait(280);
      }
      const target = [...document.querySelectorAll('header nav button')].find(
        (el) => el.offsetParent !== null && el.textContent.trim().toLowerCase() === route.toLowerCase()
      );
      target?.click();
      await wait(1600);
      window.scrollTo(0, 0);
      await wait(150);
      measure(route);
    }
    return results;
  })()
  ```
  Run at 390 and 1440, plus a run with the motion chunks blocked (find exact chunk substrings from `dist/assets`, pass both `--block=` flags):
  ```powershell
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\final-tour.js" --wait=300
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 1440 900 "$TMP\final-tour.js" --wait=300
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\final-tour.js" --reduced --wait=300
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\p1-blocked.js" --block=<gsap-chunk> --block=<lenis-chunk> --wait=400
  ```
  Expected: the three tours return 6 route entries each with `overflow: false` on every route and `consoleErrors: []`; the reduced-motion tour has `lenis: false` on every route (and the metrics runs show zero motion-chunk requests); `pinSpacers` does not grow across repeat visits to the same route (0 stays 0; a pinned route keeps a stable count), and `revealSample` values are `"1"` after the runtime runs (at most mid-animation on the first frame). With the motion chunks blocked: content visible (`firstRevealOpacity: "1"`), `scrolled: 600`, `lenis: false`, `navLinks > 0`, no uncaught errors.

- [ ] **Step 5: Functional matrix (manual browser pass at 390×844 and 1440×900)**

  Use `vite preview` in a real browser tab (fresh profile first for the gate). For each row, perform the action and confirm the expected result; check the console stays error-free:

  | Area | Action | Expected |
  | --- | --- | --- |
  | Bento builder | Click an empty slot → pick a dish from the picker → click the lid to seal → click lid again to reopen | Dish lands in the slot; seal lids the tray with no scroll jump; reopen restores editing |
  | Bento builder | Click `Chef's Fill`, then `Clear` | All 4 slots fill with distinct dishes; Clear empties them; mobile buttons ≥ 44 px |
  | Currency | Click the receipt currency chip through `$ → ¥ → ₹ → $` | Receipt lines, totals, dish cards and picker prices re-format; chip hit area ≥ 44 px |
  | Checkout drawer | Open `Checkout`, change quantity with +/−, remove an item, remove a pairing, close | Totals update; remove controls are 44×44; drawer closes cleanly |
  | Receipt | Trigger receipt tear (main receipt action), then reopen it | Paper tears/prints without error; Reopen button works and is ≥ 44 px |
  | Menu highlights | Click each filter tab (`All`, `Signature`, `Bento Sides`, `Teppan`, `Pickles`, `Rice`) and a quick-add bag button | Grid filters; count text `Showing N dishes` / `Pack into Bento or Bag` (or `in {tab}` when filtered); quick add increments bag and shows feedback |
  | Imperial menu | Click each spread tab and quick-add a row; click `Fill Bento Now` | Rows filter; `Added` feedback shows; tabs stay one row; Chef's Best button ≥ 44 px |
  | Conveyor belt | Scroll to belt; click a plate; in inspector click Add; close; click pause control; flick/swipe horizontally on track | Inspector opens with local image; add increments cart; pause toggles `aria-pressed`; horizontal flick moves belt; prev/next controls are 44×44; images load only after belt nears viewport |
  | Gallery | Click a gallery tile, then close | Lightbox opens with caption; close button 44×44; Esc/backdrop click closes |
  | Reserve | Submit the booking form (fill name/email/date/time/guests), then `Make Another Booking` | Confirmation renders; reset returns the form |
  | Contact | Fill and submit the contact form, then reset | Confirmation message shows; form resets (no network error) |
  | Navigation | Click header links (desktop) / mobile menu links and footer anchor links | Route curtain transition completes; anchor links scroll to sections (`#menu-highlights`, `#imperial-menu`, `#contact`, etc.) |
  | Mobile menu | Open/close mobile menu | Drawer animates; links ≥ 44 px; closes on selection |

  Record any deviation and fix in the owning task before continuing.

- [ ] **Step 6: Layout, V6, and contrast checks at 390 and 1440**

  Run the earlier task probes against the final build and paste the final outputs into the report:
  ```powershell
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 1440 900 "$TMP\v1-check.js" --wait=3500
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\v3-v5-check.js" --wait=3500
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 1440 900 "$TMP\v3-v5-check.js" --wait=3500
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\imperial-rows.js" --wait=3500
  node "$TMP\cdp-probe.mjs" http://localhost:4173/ 390 844 "$TMP\tap-audit.js" --wait=3500
  ```
  (`imperial-rows.js` is the Task 4 Step 5 probe; `tap-audit.js` is the Task 5 Step 9 probe; `v1-check.js` is the Task 2 Step 5 probe.) Expected: `v1-check` shows the 2 `.font-editorial` elements in Cormorant italic 500 with `synth: "none"`; `filterRows: 1`, `countLines: 2` (390), `bookVisible: true` with `bookHeight >= 44`, `clippedJp: []`, `clippedDetail: 0`, `minHeight >= 44`, `maxDetailLines <= 2`, `stripRows: 1`, and every `tap-audit.js` bucket empty with `overflowX: false`; 1440 has `filterRows: 1`, count on one line, `bookVisible: true`, no overflow.

  Contact contrast: run the numeric composite check used to choose the V2 stops (parchment overlay over `#0E0D0C` worst case, text `#1A1715` at 80%):
  ```powershell
  node -e "function lin(c){c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)} function lum(r){return 0.2126*lin(r[0])+0.7152*lin(r[1])+0.0722*lin(r[2])} function blend(f,a,b){return f.map((v,i)=>Math.round(v*a+b[i]*(1-a)))} function cr(a,b){const x=lum(a),y=lum(b);return +((Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)).toFixed(2)} const img=[14,13,12],paper=[246,241,229],text=[26,23,21]; for(const a of [0.94,0.82,0.76,0.72]){const bg=blend(paper,a,img),fg=blend(text,0.8,bg);console.log(a,'bg',bg,'ratio',cr(bg,fg));}"
  ```
  Expected ratios: 0.94 → 8.06, 0.82 → 6.74, 0.76 → 6.02, 0.72 → 5.62 — all ≥ 4.5:1, matching the `from-[#F6F1E5]/94 via-.../76 to-.../0` desktop wash and base mobile values set in Task 3. Also confirm in the screenshot that the editorial subtitle lines (V1) are legible at ≥ 3:1 visual contrast (gold/parchment on dark).

- [ ] **Step 7: Keyboard focus pass**

  In a real browser tab, press Tab from the top of the page and traverse: header nav, emblem, checkout, preloader skip button (fresh profile), bento slots, tray, Chef's Fill/Clear, currency chip, dish cards, conveyor controls/plates, menu tabs/rows, contact inputs, footer links, checkout drawer controls, lightbox close. Expected: every focusable element shows a visible ring/outline (global `focus-visible` rule or component `focus-visible:ring-*`); no control uses `outline-none` without a visible replacement. If any control shows no ring, remove its bare `outline-none` and rely on the global rule.

- [ ] **Step 8: Impeccable detector on changed files**

  Run once at the end (from the repo root):
  ```powershell
  & 'C:\Users\himan\.config\opencode\skills\impeccable\scripts\impeccable.cmd' detect --json src/App.tsx src/index.css src/lib/motionRuntime.ts src/hooks/useLenisGsap.ts src/hooks/useMediaQuery.ts src/components/ChinesePreloader.tsx src/components/ImperialHomeSections.tsx src/components/ImperialMenuSpread.tsx src/components/TastingAdShowcase.tsx src/components/Navbar.tsx src/components/SubPages.tsx src/components/CheckoutDrawer.tsx src/components/WoodenTurntable.tsx src/components/BentoTray.tsx src/components/ui/sushi-conveyor-menu.tsx src/components/ui/receipt-printer.tsx
  ```
  Address any real findings inside the relevant task's file and commit; ignore detector complaints about intentional brand styling patterns that the spec requires (e.g. gold accents), noting them in the report if not changed.

- [ ] **Step 9: Final report and git state**

  Confirm `git status --short` shows only the files changed by Tasks 1–10 (each committed locally by its task) plus the pre-existing spec/plan docs; nothing is pushed, and `git add -A` was never used. Report:
  - before/after metrics table for the four profiles (FCP, LCP, LCP element, CLS, TBT, ready time, initial entry JS KB, total pre-load JS KB, image bytes, request count);
  - conveyor image list with file sizes and total (≤ 360 KB);
  - confirmation per visual refinement V1–V6 with screenshot references;
  - checks run and their results (static, build, preloader, runtime fallback, routes, tap audit, contrast, focus, detector);
  - changed-file list and current git state (committed tasks vs uncommitted working-tree files).

---

## Deviations and decisions

These differ from the approved spec's wording and are deliberate; each was verified against the codebase during planning.

1. **Build crash fix (spec §5.1 / §7 "asset-copy plugin unchanged").** The spec assumed the Vite 8 teardown crash (`-1073740791`) was a harmless quirk. The baseline probe showed the current plugin's synchronous `fs.cpSync` in `closeBundle` is the crash: the process aborts before copying and `dist/src/assets` is missing. Task 1 therefore fixes the plugin body to use async `fs.promises.cp` in an `async closeBundle` (same plugin name and destination) and moves the plugin into the committed build prerequisite; the rest of the plugin logic is unchanged. After Task 1, `bun run build` exits 0 and copies all 21 asset files.
2. **`MotionConfig reducedMotion="user"` already exists.** The spec's file list says to add it in `src/main.tsx`; the installed app already wraps its tree in `<MotionConfig reducedMotion="user">` in `src/App.tsx` (line 645 and closing line 1022). No wrapper is added to `src/main.tsx`; `src/main.tsx` stays unchanged (5 lines). Reduced motion is handled by the existing wrapper, the CSS rules in Task 2, the preloader skip in Task 7, and the `prefersReducedMotion()` gate in Tasks 6/7.
3. **Hero `fetchpriority` is evidence-based, not pre-assigned.** The baseline LCP element at both viewports is the preloader gate image (`image_90e356d5.webp`, the single `fetchpriority="high"` preload already in `index.html`). Task 8 Step 5 measures LCP again after P1/P2 with the gate skipped (`--seen`) and only adds `fetchPriority="high"` to the tray or chopstick-hand `<img>` if that exact image is the measured winner. Otherwise no second high-priority image is added, preserving the spec's two-image cap (`index.html:16` stays the only high-priority preload).
4. **Motion budget vs. mount warm-up accounting (P1 vs. P5).** P1 requires the mount warm-up effect to call `loadMotionRuntime()` immediately so the runtime is fetched in parallel with the preloader and ready before `ready` flips, yet P5 defines first-load JS as "all scripts + modulepreloads fetched before `load`" ≤ 200 KB. If the browser's `load` event fires after the warm-up starts (likely while the gate and hero images are still loading), the motion chunks are part of the pre-`load` waterfall. Tasks 6 and 11 therefore report two numbers: **entry JS** (all non-motion scripts starting no later than `readyAt`, ≤ 200 KB, expected ≈ 184–190 KB gzip) and **total pre-`load` JS** (sum of all scripts with `start <= load`; includes the two separate motion chunks when they start before `load`, ≈ +43 KB). Under reduced motion the motion chunks are never requested. No hidden merging of the chunks is done; this tension is reported openly in the final report.
5. **Preloader label.** The existing accessible name is `"Opening KOBAN Imperial Pavilion Gate"`; the spec shortens it in prose. The plan keeps the existing exact string and `role="status"` markup.
6. **No scroll lock added.** Neither the current preloader nor the spec adds a body scroll lock; the gate is a fixed `z-[100]` overlay and the page behind it is already inert to wheel input while covered. Task 7 preserves that behavior and the abort path simply unmounts the overlay (verified by `scrolled > 0` and `bodyOverflow != "hidden"` in the abort probe). If a real scroll lock is wanted, that is a follow-up outside this plan.
7. **Conveyor test assets reuse.** The 400 px q78 WebP conversions (`test-400-01..08.webp`, created from the eight originals) are copied to `public/assets/media/conveyor-01..08.webp`; the full-size CDN originals are not added to the repo. The local files total ≈ 223 KB, comfortably under the ≈ 360 KB budget, and are displayed at ≤ 150 px CSS diameter.
8. **`clsx` and `tailwind-merge` retained.** Both are imported by `src/lib/utils.ts` (`cn()`), which `src/components/ui/receipt-printer.tsx` imports via `@/src/lib/utils`, so the spec's conditional keep rule retains them.
9. **`Motion` imports vs. deferred runtime.** The existing `motion/react` animations remain in the entry bundle (they are used across the hero, bento tray, drawer, preloader, and subpages) and are not split in Approach B; only `gsap`, `gsap/ScrollTrigger`, and `lenis` are deferred. `MotionConfig reducedMotion="user"` continues to disable them for users who prefer reduced motion.
10. **Preloader image preload untouched.** `index.html` still preloads `/assets/media/image_90e356d5.webp` with `fetchpriority="high"`; the gate slices and leaves reuse that same asset and the gate stays in the initial render, so it is not skipped or lazy-loaded. No second preload was needed.
11. **One turntable instance, two internal CSS layouts.** Spec P3.4 keeps `WoodenTurntable`'s internal layout untouched, so the single mounted instance still contains its desktop (`hidden lg:block`) and mobile (`lg:hidden`) subtrees; CSS hides the inactive one. Conditional mounting removes the duplicate component instance and its duplicate hooks/controls/plates; if Chrome still issues duplicate requests for identical dish/tray URLs from the CSS-hidden subtree, Task 8 Step 6 records the measured `dupImages` honestly rather than editing the component internals.

## Self-review

Checked the complete plan against `docs/superpowers/specs/2026-12-25-koban-polish-performance-design.md`:

- **V1–V6 coverage:** V1 `.font-editorial` + two italic replacements (Task 2); V2 contact wash (Task 3); V3 filter bar/tabs/count (Task 3); V4 `renderLine` + `SPREAD_TABS` single-row scroll + Chef's Best tap height (Task 4); V5 Book Table CTA (Task 3); V6 CSS focus/reduced-motion foundation (Task 2), tap targets across App/Navbar/TastingAd/sushi-conveyor/receipt-printer/CheckoutDrawer/SubPages/WoodenTurntable (Task 5), closed-loop audit (Task 11 Step 6). No copy, section order, palette, font family, or feature is removed.
- **P1–P5 coverage:** P1 `motionRuntime.ts` + rewritten `useLenisGsap.ts` with verbatim tween body, warm-up, failure fallback, stable `useCallback` scroll helpers, ticker/Lenis teardown (Task 6); P2 compressed 1.70 s gate, session/reduced skip, CSS-only flanks, rAF/ref progress, Enter Now abort with once-guard, storage failure handling (Task 7); P3a single `WoodenTurntable` via `useMediaQuery`, lazy below-fold images, evidence-based LCP `fetchpriority` (Task 8); P3b local 400 px conveyor assets, viewport-gated `armed` mask, lazy belt/torii/inspector images (Task 9); P4 dependency pruning, package rename, cross-platform clean, `import.meta.dirname` (Task 10); P5 budgets measured in Task 11 with the accounting clarification recorded above. No `React.lazy` component splits, no prerender/SSR, no `manualChunks`.
- **Exactness:** every edit step quotes the current code or the exact replacement, the exact imports for `motionRuntime` (default import for gsap and lenis, named `ScrollTrigger` for `gsap/ScrollTrigger`) match the installed d.ts files, the cross-env probe commands use paths under `C:\Users\himan\AppData\Local\Temp\opencode`, and no unfinished draft markers remain in this plan. Probe JSON field names match `cdp-metrics.mjs` (`fcp/lcp/lcpEl/cls/tbt/readyAt/load/scripts[].{file,kb,start}/images/requests/blocked/page/consoleErrors`) and `cdp-probe.mjs` (`{ results, consoleErrors }`).
- **Commit hygiene:** every task commits only named files; website sources remain uncommitted/untracked until execution; spec and plan are committed separately on top of `9028195`. The only doc commit after this plan is the plan file itself.

No open blockers.
