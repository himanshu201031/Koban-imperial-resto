"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/src/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface ReceiptItem {
  id?: string;
  name: string;
  quantity?: number;
  /** Price of one unit in active currency */
  price: number;
  slotIndex?: number;
}

export interface ReceiptPrinterProps {
  store?: string;
  jpBrand?: string;
  address?: string;
  date?: string;
  orderNumber?: string;
  table?: string;
  message?: string;
  items?: ReceiptItem[];
  taxRate?: number;
  tips?: number[];
  defaultTip?: number;
  currency?: "USD" | "JPY" | "INR" | string;
  onCycleCurrency?: () => void;
  /** Slowly roll the bill out line-by-line automatically as each dish is added */
  incrementalFeed?: boolean;
  /** Target slot count for a completed bento bill (shows totals & barcode once full) */
  maxItems?: number;
  onPrint?: (total: number) => void;
  onTear?: () => void;
  onResetOrder?: () => void;
  filledCount?: number;
  isSealed?: boolean;
  onSealLid?: () => void;
  onReopenLid?: () => void;
  onHoverItem?: (slotIndex: number | null) => void;
  onRemoveItem?: (item: ReceiptItem) => void;
  className?: string;
}

const DEFAULT_ITEMS: ReceiptItem[] = [
  { name: "Street Yakisoba", quantity: 1, price: 4.2 },
  { name: "Crispy Karaage", quantity: 1, price: 4.8 },
  { name: "Pan-Fried Gyoza", quantity: 1, price: 3.9 },
  { name: "Iced Uji Matcha", quantity: 1, price: 3.5 },
];

type Phase = "empty" | "live" | "printing" | "printed" | "torn" | "leaving";

const TEAR = 70;
const HOLD = 0.24;
const REST = { y: 22, r: -1.8 };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const TEETH_DOWN = "conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg)";
const TEETH_UP = "conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg)";

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function ReceiptPrinter({
  store = "KOBAN IMPERIAL",
  jpBrand = "金判樓 · 小判弁当",
  address = "2-14-8 Dogenzaka, Shibuya",
  date = "Daily Lantern Service · Live",
  orderNumber = "0842",
  table = "Counter 06",
  message = "Itadakimasu · Served warm",
  items = DEFAULT_ITEMS,
  taxRate = 0.08,
  tips = [0, 0.1, 0.15, 0.2],
  defaultTip = 0.1,
  currency = "USD",
  onCycleCurrency,
  incrementalFeed = true,
  maxItems = 6,
  onPrint,
  onTear,
  onResetOrder,
  filledCount,
  isSealed = false,
  onSealLid,
  onReopenLid,
  onHoverItem,
  onRemoveItem,
  className,
}: ReceiptPrinterProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>(items.length > 0 ? "live" : "empty");
  const now = useRef<Phase>(items.length > 0 ? "live" : "empty");
  const [tip, setTip] = useState(defaultTip);
  const [isMotorActive, setIsMotorActive] = useState(false);
  const motorTimer = useRef<number | null>(null);
  const prevCountRef = useRef<number>(items.length);

  const go = useCallback((p: Phase) => {
    now.current = p;
    setPhase(p);
  }, []);

  const zeroDecimal = currency === "JPY" || currency === "INR";
  const money = useCallback(
    (v: number) =>
      new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
        style: "currency",
        currency,
        minimumFractionDigits: zeroDecimal ? 0 : 2,
        maximumFractionDigits: zeroDecimal ? 0 : 2,
      }).format(v),
    [currency, zeroDecimal]
  );
  const plain = (v: number) => (zeroDecimal ? Math.round(v).toLocaleString() : v.toFixed(2));
  const seed = [...orderNumber].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);

  const subtotal = useMemo(
    () => items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0),
    [items]
  );
  const tax = zeroDecimal ? Math.round(subtotal * taxRate) : Math.round(subtotal * taxRate * 100) / 100;
  const tipValue = zeroDecimal ? Math.round(subtotal * tip) : Math.round(subtotal * tip * 100) / 100;
  const total = subtotal + tax + tipValue;

  const amount = useMotionValue(total);
  const amountText = useTransform(amount, (v) => money(v));
  useEffect(() => {
    if (reduce) {
      amount.set(total);
      return;
    }
    const a = animate(amount, total, { duration: 0.36, ease: [0.23, 1, 0.32, 1] });
    return () => a.stop();
  }, [total, amount, reduce]);

  /* ---- Drag / Tear Motion Values ---- */
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue(0);
  const fade = useMotionValue(1);
  const grip = useMotionValue(0);
  const paper = useTransform(
    [x, y, r],
    ([dx, dy, deg]: number[]) => `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${deg.toFixed(2)}deg)`
  );

  // Brief thermal printer motor vibration whenever a new food item feeds out onto the slip
  const triggerMotorPulse = useCallback((ms = 720) => {
    setIsMotorActive(true);
    if (motorTimer.current !== null) {
      window.clearTimeout(motorTimer.current);
    }
    motorTimer.current = window.setTimeout(() => {
      setIsMotorActive(false);
      motorTimer.current = null;
    }, ms);
  }, []);

  useEffect(() => {
    return () => {
      if (motorTimer.current !== null) window.clearTimeout(motorTimer.current);
    };
  }, []);

  // Incremental feed reaction: every time a food item is dropped/removed, gently feed the slip out or back!
  useEffect(() => {
    const prev = prevCountRef.current;
    prevCountRef.current = items.length;

    if (phase === "torn" || phase === "leaving") return;

    if (items.length === 0) {
      go("empty");
      return;
    }

    if (incrementalFeed && items.length !== prev) {
      if (items.length > prev) {
        triggerMotorPulse(780);
      }
      if (typeof filledCount === "number" && filledCount >= maxItems) {
        go("printed");
      } else {
        go("live");
      }
    } else if (phase === "empty" && items.length > 0) {
      go(typeof filledCount === "number" && filledCount >= maxItems ? "printed" : "live");
    }
  }, [filledCount, go, incrementalFeed, items.length, maxItems, phase, triggerMotorPulse]);

  const showFullSummary =
    phase === "printed" ||
    phase === "torn" ||
    phase === "leaving" ||
    (typeof filledCount === "number" && filledCount >= maxItems) ||
    !incrementalFeed;

  const printFullSlip = useCallback(() => {
    if (items.length === 0) return;
    onPrint?.(total);
    if (typeof filledCount === "number" && filledCount >= maxItems && !isSealed && onSealLid) {
      onSealLid();
    }
    if (reduce) {
      go("printed");
      return;
    }
    go("printing");
    triggerMotorPulse(950);
    window.setTimeout(() => {
      go("printed");
    }, 620);
  }, [filledCount, go, isSealed, items.length, maxItems, onPrint, onSealLid, reduce, total, triggerMotorPulse]);

  const settle = (vx = 0, vy = 0) => {
    const s = reduce ? { duration: 0 } : { type: "spring" as const, duration: 0.55, bounce: 0.24 };
    animate(y, REST.y, { ...s, velocity: vy });
    animate(x, 0, { ...s, velocity: vx });
    animate(r, REST.r, s);
  };

  const tear = () => {
    go("torn");
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.([8, 14, 12]);
    }
    onTear?.();
  };

  const next = () => {
    go("leaving");
    const out = { duration: reduce ? 0.12 : 0.26, ease: [0.4, 0, 0.8, 0.6] as [number, number, number, number] };
    if (!reduce) animate(y, REST.y + 88, out);
    animate(fade, 0, {
      ...out,
      onComplete: () => {
        x.set(0);
        y.set(0);
        r.set(0);
        fade.set(1);
        go("empty");
        onResetOrder?.();
      },
    });
  };

  /* ---- Pull to Tear ---- */
  const drag = useRef<{ id: number; sx: number; sy: number; bx: number; by: number; dx: number; dy: number; free: boolean; held: number } | null>(null);
  const follow = () => {
    const d = drag.current;
    if (!d) return;
    if (!d.free) {
      const pull = d.dy < 0 ? d.dy * 0.06 : d.dy * HOLD;
      y.set(pull);
      x.set(d.dx * 0.03);
      r.set(clamp(-d.dx * 0.014 * clamp(d.dy / TEAR, 0, 1), -2.4, 2.4));
    } else {
      const g = grip.get();
      y.set(d.by + d.dy - g * d.held);
      x.set(d.bx + d.dx * (1 - g * 0.97));
      r.set(clamp(d.dx * 0.035, -9, 9) * (1 - g) + r.get() * g);
    }
  };
  useMotionValueEvent(grip, "change", follow);

  const canPullTear = phase === "printed" || phase === "torn";
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!canPullTear || drag.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    [x, y, r].forEach((m) => m.stop());
    grip.stop();
    grip.set(0);
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: x.get(), by: phase === "torn" ? y.get() : 0, dx: 0, dy: 0, free: phase === "torn", held: 0 };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.sx;
    d.dy = e.clientY - d.sy;
    if (!d.free && d.dy > TEAR) {
      d.held = d.dy * (1 - HOLD);
      d.free = true;
      grip.set(1);
      if (reduce) grip.set(0);
      else animate(grip, 0, { type: "spring", duration: 0.32, bounce: 0.2 });
      tear();
    }
    follow();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    grip.stop();
    if (d.free) return settle(x.getVelocity(), y.getVelocity());
    const s = { type: "spring" as const, duration: 0.4, bounce: 0.3 };
    animate(y, 0, s);
    animate(x, 0, s);
    animate(r, 0, s);
  };

  const actionLabel =
    phase === "empty"
      ? "Pick dishes first"
      : phase === "printing"
      ? "Printing slip..."
      : phase === "printed"
      ? isSealed
        ? "Tear off receipt"
        : typeof filledCount === "number" && filledCount >= maxItems && onSealLid
        ? "Seal lid & tear"
        : "Tear off receipt"
      : phase === "torn"
      ? "New bento order"
      : phase === "leaving"
      ? "Resetting..."
      : "Print full slip";

  const press = () => {
    if (phase === "empty") return;
    if (phase === "live") {
      printFullSlip();
    } else if (phase === "printed") {
      if (typeof filledCount === "number" && filledCount >= maxItems && !isSealed && onSealLid) {
        onSealLid();
      }
      tear();
      settle(0, 200);
    } else if (phase === "torn") {
      next();
    }
  };

  const statusText =
    isMotorActive || phase === "printing"
      ? "Feeding..."
      : phase === "empty"
      ? "Ready"
      : phase === "live"
      ? `${items.length}/${maxItems} feeding`
      : phase === "printed"
      ? "Pull to tear"
      : phase === "torn"
      ? "Thank you"
      : "Ready";

  const cut = phase === "torn" || phase === "leaving";
  const rule = "my-2 border-t border-dashed border-[#2a2926]/35";
  const line = "flex justify-between items-center gap-2";

  const barcodeWidths = useMemo(
    () => Array.from({ length: 44 }, (_, i) => [1.5, 3, 1.5, 3.5, 0, 2.2][(i * 13 + seed + ((i * i) % 7)) % 6]),
    [seed]
  );

  return (
    <div ref={root} className={cn("relative w-full max-w-[334px] mx-auto select-none pb-8", className)}>
      {/* ------------------------------ Imperial Lacquer Printer Chassis ------------------------------ */}
      <motion.div
        className="relative z-10 rounded-[28px] bg-[linear-gradient(180deg,#25201D,#181513_48%,#0E0D0C)] p-3.5 sm:p-4 pb-8 text-[#F6F1E5] border border-[#D4AF37]/45 shadow-[inset_0_1.5px_0_rgba(212,175,55,0.42),inset_0_-3px_8px_rgba(0,0,0,0.65),0_26px_44px_-18px_rgba(0,0,0,0.82)]"
        animate={{ y: (isMotorActive || phase === "printing") && !reduce ? [0, 0.9, -0.3, 0.6, 0] : 0 }}
        transition={isMotorActive || phase === "printing" ? { duration: 0.22, repeat: Infinity, ease: "linear" } : { duration: 0.1 }}
      >
        {/* Top brass header badge */}
        <div className="mb-2.5 px-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37]/90">
          <span>{jpBrand}</span>
          {onCycleCurrency ? (
            <button
              type="button"
              onClick={onCycleCurrency}
              data-hit-expanded="true"
              className="px-2 py-0.5 rounded-full bg-[#0A0908] border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#C8281E] hover:text-[#F6F1E5] hover:border-[#C8281E] transition-colors cursor-pointer relative after:absolute after:left-1/2 after:top-1/2 after:h-11 after:w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']"
            >
              {currency}
            </button>
          ) : (
            <span>{currency}</span>
          )}
        </div>

        {/* Obsidian LCD Display */}
        <div className="flex h-[68px] items-center justify-between rounded-[16px] bg-[#090807] border border-[#D4AF37]/25 px-3.5 shadow-[inset_0_3px_10px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.08)]">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#B8AD9B]">
              Live Total{typeof filledCount === "number" ? ` · ${filledCount}/${maxItems}` : ""}
            </p>
            <motion.p className="text-[24px] font-bold leading-8 tracking-[-0.03em] tabular-nums text-[#F5D76E] [text-shadow:0_0_12px_rgba(212,175,55,0.35)]">
              {amountText}
            </motion.p>
          </div>
          <p role="status" className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#D4AF37]/95 whitespace-nowrap">
            <span>{statusText}</span>
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-full transition-[background-color,box-shadow] duration-200",
                isMotorActive || phase === "printing"
                  ? "animate-pulse bg-[#FFD02F] shadow-[0_0_10px_#FFD02F]"
                  : phase === "torn"
                  ? "bg-[#56A888] shadow-[0_0_8px_#56A888]"
                  : "bg-[#C8281E] shadow-[0_0_8px_#C8281E]"
              )}
            />
          </p>
        </div>

        {/* Tip Selector */}
        <div className="mt-2.5 flex items-center gap-1.5" role="radiogroup" aria-label="Tip">
          {tips.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={tip === t}
              aria-label={t ? `${Math.round(t * 100)}% tip` : "No tip"}
              disabled={phase === "torn" || phase === "leaving"}
              onClick={() => setTip(t)}
              className={cn(
                "h-11 flex-1 rounded-[10px] text-[12px] font-mono font-bold tabular-nums outline-none transition-[background-color,color,transform,box-shadow,opacity] duration-100 focus-visible:ring-2 focus-visible:ring-[#D4AF37] enabled:cursor-pointer enabled:active:translate-y-[1.5px]",
                tip === t
                  ? "translate-y-[1px] bg-[#C8281E] text-[#F6F1E5] border border-[#D4AF37]/80 shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)]"
                  : "bg-[#2A2521] text-[#F6F1E5]/85 border border-white/10 shadow-[0_2px_0_#0A0908] hover:text-[#D4AF37]",
                (phase === "torn" || phase === "leaving") && tip !== t && "opacity-50"
              )}
            >
              {t ? `${Math.round(t * 100)}%` : "None"}
            </button>
          ))}
        </div>

        {/* Main Tactile Action Button */}
        <button
          type="button"
          onClick={press}
          disabled={phase === "empty" || phase === "printing" || phase === "leaving"}
          className={cn(
            "relative mt-2.5 h-[44px] w-full overflow-hidden rounded-[13px] bg-[linear-gradient(180deg,#E6C75E,#D4AF37)] text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#141210] shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_3px_0_#6B5310,0_10px_18px_-6px_rgba(0,0,0,0.55)] outline-none transition-[transform,box-shadow,opacity] duration-100 cursor-pointer active:translate-y-[2px] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_1px_0_#6B5310] focus-visible:ring-2 focus-visible:ring-white disabled:opacity-45 disabled:cursor-not-allowed"
          )}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={actionLabel}
              className="absolute inset-0 flex items-center justify-center gap-1.5"
              initial={{ opacity: 0, y: reduce ? 0 : 8, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: reduce ? 0 : -8, filter: "blur(2px)" }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            >
              {typeof filledCount === "number" && filledCount >= maxItems && !isSealed && (phase === "printed" || phase === "live") && (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {actionLabel}
            </motion.span>
          </AnimatePresence>
        </button>

        {/* Secondary Reopen button when sealed */}
        {isSealed && onReopenLid && (
          <button
            type="button"
            onClick={onReopenLid}
            className="mt-2 min-h-11 w-full flex items-center justify-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-[#D4AF37]/85 hover:text-[#F6F1E5] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reopen bento lid</span>
          </button>
        )}

        {/* Thermal Paper Slot with cutter stub */}
        <div aria-hidden className="absolute inset-x-5 bottom-[12px] h-[11px] rounded-full bg-[#050403] shadow-[inset_0_2px_5px_#000,0_1px_0_rgba(212,175,55,0.28)]">
          {cut && (
            <span
              className="absolute inset-x-[14px] top-[5px] h-[8px] bg-[#E8E0CC]"
              style={{ mask: `${TEETH_DOWN} 50%/9px 100%`, WebkitMask: `${TEETH_DOWN} 50%/9px 100%` }}
            />
          )}
        </div>
      </motion.div>

      {/* ------------------------------- Incrementally Emerging Thermal Paper ------------------------------- */}
      <div className="relative z-0 -mt-[19px] px-[24px] sm:px-[28px] overflow-visible">
        <AnimatePresence initial={false}>
          {items.length > 0 && (
            <motion.div
              key="thermal-slip"
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: -28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -22 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                role="group"
                aria-label={`Live receipt from ${store}`}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                style={{ transform: paper, opacity: fade, transformOrigin: "50% 0%" }}
                className={cn(
                  "will-change-transform",
                  canPullTear && "cursor-grab active:cursor-grabbing",
                  phase === "printed" ? "touch-none" : "touch-pan-y"
                )}
              >
                <div className="[filter:drop-shadow(0_2px_2px_rgba(0,0,0,0.28))_drop-shadow(0_16px_22px_rgba(0,0,0,0.48))]">
                  {!cut && <span aria-hidden className="absolute inset-x-0 -top-8 h-[33px] bg-[#EFE9DA]" />}
                  <motion.div
                    layout
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="relative bg-[linear-gradient(180deg,#EDE6D6,#FAF8F2_38%,#F2ECE0)] px-4 sm:px-5 pb-6 pt-5 font-mono text-[11.5px] leading-[19px] text-[#221F1C]"
                    style={
                      cut
                        ? { mask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x`, WebkitMask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x` }
                        : { mask: `${TEETH_DOWN} 50%/9px 100%`, WebkitMask: `${TEETH_DOWN} 50%/9px 100%` }
                    }
                  >
                    {/* Header always visible right below slot once dish #1 lands */}
                    <p className="text-center font-display text-[16px] font-bold leading-5 tracking-[0.06em] text-[#C8281E]">
                      {store}
                    </p>
                    <p className="mt-0.5 text-center text-[9.5px] text-[#5C5347]">{address}</p>
                    <div className={rule} />
                    <p className={cn(line, "text-[10.5px] text-[#4A433A]")}>
                      <span>Order #{orderNumber}</span>
                      <span>{table}</span>
                    </p>
                    <div className={rule} />

                    {/* Line-by-line feeding items (each added dish rolls slowly down out of the slot!) */}
                    <div className="space-y-0.5">
                      <AnimatePresence initial={false}>
                        {items.map((item, idx) => (
                          <motion.div
                            key={item.id ?? `${item.name}-${idx}`}
                            layout
                            initial={reduce ? { opacity: 1 } : { opacity: 0, height: 0, y: -10 }}
                            animate={{ opacity: 1, height: "auto", y: 0 }}
                            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, y: -8 }}
                            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                            onMouseEnter={() => typeof item.slotIndex === "number" && onHoverItem?.(item.slotIndex)}
                            onMouseLeave={() => onHoverItem?.(null)}
                            className="overflow-hidden"
                          >
                            <div className={cn(line, "group py-0.5 hover:text-[#C8281E] transition-colors")}>
                              <span className="truncate font-semibold">
                                {typeof item.slotIndex === "number" ? `0${item.slotIndex + 1} · ` : `${item.quantity ?? 1}× `}
                                {item.name}
                              </span>
                              <span className="flex items-center gap-1.5 shrink-0 tabular-nums font-bold">
                                <span>{plain(item.price * (item.quantity ?? 1))}</span>
                                {onRemoveItem && phase !== "torn" && phase !== "leaving" && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onRemoveItem(item);
                                    }}
                                    aria-label={`Remove ${item.name}`}
                                    data-hit-expanded="true"
                                    className="relative inline-flex items-center justify-center after:absolute after:left-1/2 after:top-1/2 after:h-11 after:w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] text-[#8C8070] hover:text-[#C8281E] cursor-pointer text-xs leading-none"
                                  >
                                    ×
                                  </button>
                                )}
                              </span>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>

                    {/* Progressive partial subtotal footer while still packing */}
                    {!showFullSummary && (
                      <div className="mt-2 pt-2 border-t border-dashed border-[#2a2926]/30 space-y-1">
                        <p className={cn(line, "text-[11px] font-bold text-[#221F1C]")}>
                          <span>Running ({items.length}/{maxItems})</span>
                          <span className="tabular-nums text-[#C8281E]">{money(subtotal)}</span>
                        </p>
                        <p className="text-center text-[9.5px] text-[#6E6458] tracking-wide">
                          {maxItems - items.length === 1
                            ? "Add 1 more dish to print full bill"
                            : `Add ${maxItems - items.length} more dishes — bill feeds live`}
                        </p>
                      </div>
                    )}

                    {/* Full Bill Summary, Barcode & Tear Prompt once full or Print pressed */}
                    <AnimatePresence initial={false}>
                      {showFullSummary && (
                        <motion.div
                          key="bill-summary"
                          initial={reduce ? { opacity: 1 } : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className={rule} />
                          <p className={line}>
                            <span>Subtotal</span>
                            <span className="tabular-nums">{plain(subtotal)}</span>
                          </p>
                          <p className={line}>
                            <span>Tax {+(taxRate * 100).toFixed(2)}%</span>
                            <span className="tabular-nums">{plain(tax)}</span>
                          </p>
                          {tip > 0 && (
                            <p className={line}>
                              <span>Tip {Math.round(tip * 100)}%</span>
                              <span className="tabular-nums">{plain(tipValue)}</span>
                            </p>
                          )}
                          <p className={cn(line, "mt-1.5 pt-1 border-t border-[#221F1C]/20 text-[15.5px] font-extrabold leading-6 text-[#181513]")}>
                            <span>TOTAL</span>
                            <span className="tabular-nums tracking-[-0.02em] text-[#C8281E]">{money(total)}</span>
                          </p>

                          <div className="mt-3 h-[28px] w-full flex items-stretch justify-between" aria-hidden>
                            {barcodeWidths.map((w, idx) => (
                              <span
                                key={idx}
                                className="h-full bg-[#221F1C]"
                                style={{ width: `${w}px`, opacity: w === 0 ? 0 : 1 }}
                              />
                            ))}
                          </div>
                          <p className="mt-2 text-center text-[10px] tracking-wide text-[#5C5347]">
                            {phase === "printed" ? "↓ Drag down to tear slip ↓" : message}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle slot mouth shadow while paper feeds out */}
        {items.length > 0 && !cut && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-[24px] sm:inset-x-[28px] top-0 h-[14px] bg-[linear-gradient(180deg,rgba(0,0,0,0.45),transparent)]"
          />
        )}
      </div>
    </div>
  );
}

export default ReceiptPrinter;
