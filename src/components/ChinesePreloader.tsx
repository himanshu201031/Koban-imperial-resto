import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

interface ChinesePreloaderProps {
  onComplete: () => void;
}

const GATE_IMAGE = '/assets/media/image_90e356d5.webp';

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

/**
 * Exact normalized doorway coordinates measured from image_90e356d5.png (1024x1024):
 * - Left door outer edge (beside left red lantern/jamb): x = 307px (~30.0%)
 * - Center seam between left & right wooden doors:     x = 511px (~49.9%)
 * - Right door outer edge (beside right red lantern):    x = 710px (~69.3%)
 * - Top edge beneath carved lintel:                      y = 438px (~42.8%)
 * - Bottom edge above stone threshold:                   y = 904px (~88.3%)
 */
const DOOR_LEFT = 30.0;
const DOOR_SEAM = 49.9;
const DOOR_RIGHT = 69.3;
const DOOR_TOP = 42.8;
const DOOR_BOTTOM = 88.3;

const DOOR_WIDTH = DOOR_RIGHT - DOOR_LEFT; // 39.3%
const DOOR_HEIGHT = DOOR_BOTTOM - DOOR_TOP; // 45.5%

const LEFT_LEAF_PCT_OF_STAGE = DOOR_SEAM - DOOR_LEFT; // 19.9%
const RIGHT_LEAF_PCT_OF_STAGE = DOOR_RIGHT - DOOR_SEAM; // 19.4%

// Slight subpixel overlap so closed doors and arch slices have zero hairline seams
const LEAF_SEAM_OVERLAP = 0.25;
const LEFT_LEAF_W = LEFT_LEAF_PCT_OF_STAGE + LEAF_SEAM_OVERLAP;
const RIGHT_LEAF_W = RIGHT_LEAF_PCT_OF_STAGE + LEAF_SEAM_OVERLAP;

type PreloaderPhase = 'loading' | 'opening' | 'entering' | 'done';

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

  const isDoorsOpen = phase === 'opening' || phase === 'entering';
  const isEntering = phase === 'entering';

  // Responsive square gate coordinate size (fits whole roof & urns on desktop,
  // fills mobile nicely while keeping doorway & pillars framed)
  const gateSizeCss = 'min(100dvh, 100vw)';

  return (
    <motion.div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden ${
        isEntering ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
      role="status"
      aria-label="Opening KOBAN Imperial Pavilion Gate"
      initial={{ opacity: 1 }}
      animate={{ opacity: isEntering ? 0 : 1 }}
      transition={{ duration: ENTER_MS / 1000, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Entire Gate World Zooms Forward Past the Camera as You Enter */}
      <motion.div
        className="relative w-full h-full flex items-center justify-center will-change-transform"
        style={{ transformOrigin: '50% 65%' }}
        initial={{ scale: 1 }}
        animate={{ scale: isEntering ? 2.55 : 1 }}
        transition={{ duration: ENTER_MS / 1000, ease: [0.55, 0, 0.2, 1] }}
      >
        {/* Atmospheric Outer Courtyard Flanks (left/right/top/bottom OUTSIDE the square gate)
            Built as four outer panels so the center doorway stays 100% transparent to the live Home Page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ ['--gate-half' as string]: `calc(${gateSizeCss} / 2)` }}
        >
          {/* Left flank */}
          <div
            className="absolute top-0 bottom-0 left-0 overflow-hidden bg-[#161413]"
            style={{ width: 'max(0px, calc(50% - var(--gate-half) + 2px))' }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(60% 42% at 82% 50%, rgba(255, 120, 60, 0.28) 0%, rgba(200, 40, 30, 0.16) 38%, rgba(22, 20, 19, 0) 72%), linear-gradient(90deg, #0E0D0C 0%, #161413 58%, #1D1A17 100%)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#121110]/35 via-[#121110]/55 to-[#0E0D0C]/85" />
          </div>

          {/* Right flank */}
          <div
            className="absolute top-0 bottom-0 right-0 overflow-hidden bg-[#161413]"
            style={{ width: 'max(0px, calc(50% - var(--gate-half) + 2px))' }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(60% 42% at 18% 50%, rgba(255, 120, 60, 0.28) 0%, rgba(200, 40, 30, 0.16) 38%, rgba(22, 20, 19, 0) 72%), linear-gradient(270deg, #0E0D0C 0%, #161413 58%, #1D1A17 100%)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#121110]/35 via-[#121110]/55 to-[#0E0D0C]/85" />
          </div>

          {/* Top flank (portrait screens) */}
          <div
            className="absolute top-0 left-0 right-0 overflow-hidden bg-[#161413]"
            style={{ height: 'max(0px, calc(50% - var(--gate-half) + 2px))' }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(52% 62% at 50% 88%, rgba(255, 120, 60, 0.24) 0%, rgba(200, 40, 30, 0.14) 40%, rgba(22, 20, 19, 0) 74%), linear-gradient(180deg, #0E0D0C 0%, #161413 62%, #1D1A17 100%)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0E0D0C]/85 to-[#121110]/30" />
          </div>

          {/* Bottom flank (portrait screens) */}
          <div
            className="absolute bottom-0 left-0 right-0 overflow-hidden bg-[#161413]"
            style={{ height: 'max(0px, calc(50% - var(--gate-half) + 2px))' }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(52% 62% at 50% 12%, rgba(255, 120, 60, 0.24) 0%, rgba(200, 40, 30, 0.14) 40%, rgba(22, 20, 19, 0) 74%), linear-gradient(0deg, #0E0D0C 0%, #161413 62%, #1D1A17 100%)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0D0C]/90 to-[#121110]/30" />
          </div>
        </div>

        {/* Exact Square Gate Coordinate Stage (1:1 alignment with 1024x1024 illustration) */}
        <motion.div
          className="relative shrink-0 aspect-square select-none"
          style={{ width: gateSizeCss, height: gateSizeCss }}
        >
          {/* Outer Stationary Gate Frame with True Transparent Doorway Cutout
              Four overlapping inset() slices prevent hairline seams and work in all browsers */}
          {/* 1. Top Roof, Plaque & Lintel */}
          <img
            src={GATE_IMAGE}
            alt="Koban Imperial traditional wooden gate"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-fill"
            style={{
              clipPath: `inset(0% 0% ${100 - DOOR_TOP - 0.2}% 0%)`,
            }}
          />
          {/* 2. Bottom Stone Threshold & Flagstones */}
          <img
            src={GATE_IMAGE}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-fill"
            style={{
              clipPath: `inset(${DOOR_BOTTOM - 0.2}% 0% 0% 0%)`,
            }}
          />
          {/* 3. Left Crimson Pillar, Scroll, Lantern & Urn */}
          <img
            src={GATE_IMAGE}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-fill"
            style={{
              clipPath: `inset(${DOOR_TOP - 0.2}% ${100 - DOOR_LEFT - 0.2}% ${100 - DOOR_BOTTOM - 0.2}% 0%)`,
            }}
          />
          {/* 4. Right Crimson Pillar, Scroll, Lantern & Urn */}
          <img
            src={GATE_IMAGE}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-fill"
            style={{
              clipPath: `inset(${DOOR_TOP - 0.2}% 0% ${100 - DOOR_BOTTOM - 0.2}% ${DOOR_RIGHT - 0.2}%)`,
            }}
          />

          {/* Subtle Inner Doorway Rim Shadow (only visible while opening, grounds the home page view inside) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute transition-opacity duration-500"
            style={{
              left: `${DOOR_LEFT}%`,
              top: `${DOOR_TOP}%`,
              width: `${DOOR_WIDTH}%`,
              height: `${DOOR_HEIGHT}%`,
              boxShadow: isDoorsOpen
                ? 'inset 0 18px 28px rgba(0,0,0,0.48), inset 14px 0 22px rgba(0,0,0,0.4), inset -14px 0 22px rgba(0,0,0,0.4)'
                : 'none',
              opacity: isDoorsOpen ? 1 : 0,
            }}
          />

          {/* 3D Perspective Doorway with Real Swinging Double Wooden Doors */}
          <div
            className="absolute"
            style={{
              left: `${DOOR_LEFT}%`,
              top: `${DOOR_TOP}%`,
              width: `${DOOR_WIDTH}%`,
              height: `${DOOR_HEIGHT}%`,
              perspective: '1300px',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Left Wooden Door Leaf */}
            <motion.div
              className="absolute top-0 bottom-0 left-0 overflow-hidden will-change-transform"
              style={{
                width: `${(LEFT_LEAF_W / DOOR_WIDTH) * 100}%`,
                transformOrigin: 'left center',
                backfaceVisibility: 'hidden',
              }}
              initial={{ rotateY: 0, filter: 'brightness(1)' }}
              animate={{
                rotateY: isDoorsOpen ? -108 : 0,
                filter: isDoorsOpen ? 'brightness(0.72)' : 'brightness(1)',
              }}
              transition={{
                duration: OPEN_MS / 1000,
                ease: [0.62, 0.02, 0.24, 1],
              }}
            >
              <img
                src={GATE_IMAGE}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute max-w-none select-none"
                style={{
                  width: `${(100 / LEFT_LEAF_W) * 100}%`,
                  height: `${(100 / DOOR_HEIGHT) * 100}%`,
                  left: `${(-DOOR_LEFT / LEFT_LEAF_W) * 100}%`,
                  top: `${(-DOOR_TOP / DOOR_HEIGHT) * 100}%`,
                }}
              />
              {/* Subtle vertical bevel shade along inner meeting edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-black/45 to-transparent"
              />
            </motion.div>

            {/* Right Wooden Door Leaf */}
            <motion.div
              className="absolute top-0 bottom-0 right-0 overflow-hidden will-change-transform"
              style={{
                width: `${(RIGHT_LEAF_W / DOOR_WIDTH) * 100}%`,
                transformOrigin: 'right center',
                backfaceVisibility: 'hidden',
              }}
              initial={{ rotateY: 0, filter: 'brightness(1)' }}
              animate={{
                rotateY: isDoorsOpen ? 108 : 0,
                filter: isDoorsOpen ? 'brightness(0.72)' : 'brightness(1)',
              }}
              transition={{
                duration: OPEN_MS / 1000,
                ease: [0.62, 0.02, 0.24, 1],
              }}
            >
              <img
                src={GATE_IMAGE}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute max-w-none select-none"
                style={{
                  width: `${(100 / RIGHT_LEAF_W) * 100}%`,
                  height: `${(100 / DOOR_HEIGHT) * 100}%`,
                  left: `${(-(DOOR_SEAM - LEAF_SEAM_OVERLAP) / RIGHT_LEAF_W) * 100}%`,
                  top: `${(-DOOR_TOP / DOOR_HEIGHT) * 100}%`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 to-transparent"
              />
            </motion.div>

            {/* Warm Lantern Seam Glow Flash as Doors Unlatch at 100% */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 w-6 -translate-x-1/2 blur-md"
              style={{
                left: `${((DOOR_SEAM - DOOR_LEFT) / DOOR_WIDTH) * 100}%`,
                background:
                  'linear-gradient(180deg, rgba(212,175,55,0) 0%, rgba(255,214,130,0.92) 48%, rgba(200,40,30,0.75) 72%, rgba(212,175,55,0) 100%)',
              }}
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={
                isDoorsOpen
                  ? { opacity: [0, 0.95, 0], scaleX: [0.3, 2.2, 4] }
                  : { opacity: 0, scaleX: 0.3 }
              }
              transition={{ type: 'tween', duration: 0.65, ease: 'easeOut' }}
            />
          </div>

          {/* Subtle Warm Lantern Pulse Over the Two Hanging Red Lanterns */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[7%] h-[11%] rounded-full bg-[#FF6E40]/30 blur-xl animate-pulse"
            style={{ left: '24.6%', top: '46.5%' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[7%] h-[11%] rounded-full bg-[#FF6E40]/30 blur-xl animate-pulse"
            style={{ left: '68.6%', top: '46.5%' }}
          />
        </motion.div>

        {/* Minimal Loading Progress Strip Anchored on the Bottom Courtyard Edge
            (keeps the painted wooden doors completely unobstructed) */}
        <motion.div
          className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#141210]/82 backdrop-blur-md border border-[#D4AF37]/50 shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
          initial={{ opacity: 1, y: 0 }}
          animate={{
            opacity: isDoorsOpen ? 0 : 1,
            y: isDoorsOpen ? 20 : 0,
          }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.22em]">
            <span className="font-serif-cjk text-sm font-black text-[#D4AF37] tracking-[0.16em]">
              金判樓
            </span>
            <span ref={statusRef} className="text-[#F6F1E5]/70">Opening Gate</span>
            <span ref={percentRef} className="font-bold text-[#F6F1E5] tabular-nums min-w-[36px] text-right">0%</span>
          </div>

          <div className="w-48 sm:w-64 h-[3px] rounded-full bg-[#F6F1E5]/15 overflow-hidden">
            <div
              ref={barRef}
              className="h-full rounded-full bg-gradient-to-r from-[#C8281E] via-[#D4AF37] to-[#F6E2A1]"
              style={{ width: '0%' }}
            />
          </div>

          <button
            type="button"
            onClick={abortGate}
            aria-label="Enter now — skip the opening gate"
            className="inline-flex items-center justify-center min-h-11 px-4 py-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[#D4AF37] border border-[#D4AF37]/45 rounded-full hover:text-[#F6F1E5] hover:border-[#F6F1E5]/70 transition-colors cursor-pointer"
          >
            Enter Now
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
