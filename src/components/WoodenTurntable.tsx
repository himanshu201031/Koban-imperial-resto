import { RefObject, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { RotateCw } from 'lucide-react';
import {
  ASSETS,
  CurrencyCode,
  DISHES,
  DishItem,
  formatMoney,
} from '../data/dishes';
import { SNAP_SPRING, TACTILE_SPRING } from '../motion/tokens';
import { DishVisual } from './DishVisual';

interface WoodenTurntableProps {
  onPickDish: (dish: DishItem, sourceEl: HTMLElement | null) => void;
  onStartDragDish?: (
    dish: DishItem,
    clientX: number,
    clientY: number,
    sourceEl: HTMLElement | null,
    pointerId: number
  ) => void;
  trayAngle: number;
  onSpinTray: () => void;
  isSealed: boolean;
  packedCounts: Record<string, number>;
  currency: CurrencyCode;
  plateRefs: RefObject<Record<string, HTMLButtonElement | null>>;
}

const TURNTABLE_COORDS: { xPct: number; yPct: number; sizePx: number }[] = [
  { xPct: 54, yPct: 16, sizePx: 90 },
  { xPct: 75, yPct: 26, sizePx: 94 },
  { xPct: 85, yPct: 48, sizePx: 96 },
  { xPct: 77, yPct: 70, sizePx: 92 },
  { xPct: 54, yPct: 83, sizePx: 88 },
  { xPct: 55, yPct: 40, sizePx: 90 },
  { xPct: 59, yPct: 61, sizePx: 86 },
  { xPct: 37, yPct: 50, sizePx: 86 },
];

export function WoodenTurntable({
  onPickDish,
  onStartDragDish,
  trayAngle,
  onSpinTray,
  isSealed,
  packedCounts,
  currency,
  plateRefs,
}: WoodenTurntableProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredDishId, setHoveredDishId] = useState<string | null>(null);
  const dragStartRef = useRef<{
    dish: DishItem;
    x: number;
    y: number;
    el: HTMLElement | null;
    pointerId: number;
    pointerType: string;
    started: boolean;
  } | null>(null);
  const justDraggedRef = useRef(false);

  // Subtle pointer-driven ±1.5deg tilt with spring settle (zero idle spinning)
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 180, damping: 24, mass: 0.8 });
  const tiltY = useSpring(rawTiltY, { stiffness: 180, damping: 24, mass: 0.8 });

  // Subtle vertical depth parallax on scroll
  const { scrollY } = useScroll();
  const scrollParallaxY = useTransform(scrollY, [0, 500], [0, 18]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawTiltY.set(Math.max(-1.5, Math.min(1.5, normX * 1.5)));
    rawTiltX.set(Math.max(-1.5, Math.min(1.5, -normY * 1.5)));
  };

  const handlePointerLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  const handleDishPointerDown = (
    dish: DishItem,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (isSealed || !onStartDragDish) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragStartRef.current = {
      dish,
      x: e.clientX,
      y: e.clientY,
      el: e.currentTarget,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      started: false,
    };
  };

  const handleDishPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragStartRef.current;
    if (!d || d.pointerId !== e.pointerId || d.started || !onStartDragDish) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const isTouch = d.pointerType !== 'mouse';
    // On mobile touch: horizontal swipe scrolls the dock; upward pull picks up with chopsticks
    const shouldStart = isTouch
      ? dy < -10 && Math.abs(dy) > Math.abs(dx) * 1.1
      : Math.hypot(dx, dy) > 6;

    if (shouldStart) {
      d.started = true;
      justDraggedRef.current = true;
      dragStartRef.current = null;
      onStartDragDish(d.dish, e.clientX, e.clientY, d.el, e.pointerId);
    }
  };

  const handleDishPointerEnd = () => {
    dragStartRef.current = null;
    if (justDraggedRef.current) {
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 120);
    }
  };

  const handleDishClick = (dish: DishItem, el: HTMLElement | null) => {
    if (justDraggedRef.current) {
      justDraggedRef.current = false;
      return;
    }
    onPickDish(dish, el);
  };

  const formatPrice = (dish: DishItem) =>
    formatMoney(dish.priceUsd, dish.priceJpy, dish.priceInr, currency);

  return (
    <>
      {/* Desktop: Anchored circular wooden serving tray with subtle pointer tilt & parallax */}
      <motion.div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          y: scrollParallaxY,
          rotateX: tiltX,
          rotateY: tiltY,
          transformPerspective: 900,
        }}
        className="hidden lg:block relative w-[430px] xl:w-[490px] h-[430px] xl:h-[490px] -ml-44 xl:-ml-40 shrink-0 select-none"
      >
        {/* Ambient contact shadow */}
        <div
          className="absolute inset-2 rounded-full pointer-events-none"
          style={{
            boxShadow:
              '18px 24px 38px rgba(8, 22, 16, 0.55), 6px 8px 0px rgba(17, 19, 18, 0.28)',
          }}
        />

        {/* Circular Photographed Wooden Tray (rotates only on explicit click) */}
        <motion.div
          animate={{ rotate: trayAngle }}
          transition={TACTILE_SPRING}
          className="relative w-full h-full rounded-full overflow-hidden border-[6px] border-[#141615] bg-[#C9965B]"
        >
          <img
            src={ASSETS.woodenTray}
            alt="Japanese circular hinoki wooden serving tray"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover scale-[1.24] pointer-events-none"
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              boxShadow: 'inset 0 0 24px rgba(20, 12, 4, 0.35)',
            }}
          />
        </motion.div>

        {/* Porcelain Dish Plates — physically orbit around the dining tray on every pick/drag */}
        <motion.div
          animate={{ rotate: trayAngle }}
          transition={TACTILE_SPRING}
          className="absolute inset-0 pointer-events-none"
        >
          {DISHES.map((dish, idx) => {
            const coord = TURNTABLE_COORDS[idx];
            const count = packedCounts[dish.id] || 0;
            const isHovered = hoveredDishId === dish.id && !isSealed;

            return (
              <motion.button
                key={dish.id}
                ref={(el) => {
                  if (plateRefs.current) {
                    plateRefs.current[dish.id] = el;
                  }
                }}
                type="button"
                disabled={isSealed}
                onPointerDown={(e) => handleDishPointerDown(dish, e)}
                onPointerMove={handleDishPointerMove}
                onPointerUp={handleDishPointerEnd}
                onPointerCancel={handleDishPointerEnd}
                onClick={(e) => handleDishClick(dish, e.currentTarget)}
                onMouseEnter={() => setHoveredDishId(dish.id)}
                onMouseLeave={() =>
                  setHoveredDishId((curr) => (curr === dish.id ? null : curr))
                }
                animate={
                  isHovered
                    ? {
                        rotate: -trayAngle,
                        scale: 1.08,
                        y: -6,
                        filter: 'drop-shadow(0 14px 20px rgba(0,0,0,0.45))',
                      }
                    : {
                        rotate: -trayAngle,
                        scale: 1,
                        y: 0,
                        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.35))',
                      }
                }
                whileTap={isSealed ? undefined : { scale: 0.94 }}
                transition={{
                  ...TACTILE_SPRING,
                  filter: {
                    type: 'tween',
                    duration: 0.18,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
                aria-label={`Add ${dish.name} (${formatPrice(dish)}) to bento`}
                style={{
                  left: `${coord.xPct}%`,
                  top: `${coord.yPct}%`,
                  width: `${coord.sizePx}px`,
                  height: `${coord.sizePx}px`,
                  zIndex: isHovered ? 35 : 10,
                }}
                className={`group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D4AF37] ${
                  isSealed ? 'cursor-default opacity-80' : 'cursor-pointer'
                }`}
              >
                {/* Porcelain plate rim with crisp vermilion pinstripe */}
                <div
                  className="relative w-full h-full rounded-full p-[5px] bg-[#FAF8F2] border border-[#141615]/40 transition-colors duration-150 group-hover:ring-2 group-hover:ring-[#C8281E]"
                  style={{
                    boxShadow: 'inset 0 0 0 2px rgba(200, 40, 30, 0.38)',
                  }}
                >
                  <div className="relative w-full h-full rounded-full overflow-hidden">
                    <DishVisual
                      dish={dish}
                      variant="plate"
                      className="rounded-full"
                    />
                  </div>
                </div>

                {/* Transparent backgroundless chopstick hand hovering above dish */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.img
                      src={ASSETS.chopstickHand}
                      alt=""
                      referrerPolicy="no-referrer"
                      draggable={false}
                      initial={{ opacity: 0, x: 26, y: -22, rotate: -6, scale: 0.86 }}
                      animate={{ opacity: 1, x: 10, y: -12, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 20, y: -18, rotate: -6, scale: 0.86 }}
                      transition={TACTILE_SPRING}
                      className="pointer-events-none absolute -top-9 -right-11 w-24 h-auto object-contain z-30 select-none"
                      style={{
                        filter: 'drop-shadow(0 10px 14px rgba(0, 0, 0, 0.55))',
                      }}
                    />
                  )}
                </AnimatePresence>

                {/* Count badge when packed */}
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.7 }}
                    animate={{ scale: 1 }}
                    transition={SNAP_SPRING}
                    className="absolute -top-1 -left-1 min-w-[22px] h-[22px] px-1 rounded-full bg-[#C8281E] text-white border-[1.5px] border-[#D4AF37] shadow-[2px_2px_0px_#0E0D0C] font-mono text-[11px] font-bold flex items-center justify-center tabular-nums z-20"
                  >
                    {count}
                  </motion.span>
                )}

                {/* Paper menu tag on hover/focus */}
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute left-1/2 -bottom-8 -translate-x-1/2 whitespace-nowrap bg-[#FAF8F2] text-[#141210] text-[10px] font-extrabold px-2 py-0.5 border border-[#141210] shadow-[2px_2px_0px_#C8281E] z-40">
                  {dish.name.toUpperCase()} ·{' '}
                  <span className="font-mono text-[#C8281E]">
                    {formatPrice(dish)}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Spin Tray button */}
        <motion.button
          type="button"
          onClick={onSpinTray}
          disabled={isSealed}
          whileHover={isSealed ? undefined : { scale: 1.04, rotate: -2 }}
          whileTap={isSealed ? undefined : { scale: 0.95 }}
          transition={SNAP_SPRING}
          title="Rotate wooden tray"
          className="absolute right-3 bottom-6 z-20 flex items-center gap-1.5 px-3 py-1.5 min-h-11 bg-[#FFD02F] text-[#141615] border-[1.5px] border-[#141615] rounded-md shadow-[3px_3px_0px_#141615] text-xs font-extrabold whitespace-nowrap hover:bg-[#FFE066] cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Spin Tray</span>
        </motion.button>
      </motion.div>

      {/* Mobile / Tablet: Horizontal scrollable wooden dish dock */}
      <div className="lg:hidden w-full">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#F6F1E5]">
            Tap or Pull Up with Chopsticks
          </span>
          <span className="text-[11px] font-mono font-bold text-[#D4AF37] whitespace-nowrap">
            8 fresh dishes
          </span>
        </div>
        <div
          className="relative flex items-center gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2.5 px-3 rounded-xl border-2 border-[#D4AF37]/50 shadow-[4px_4px_0px_#0E0D0C] bg-cover bg-center"
          style={{
            backgroundImage: `url(${ASSETS.woodenTray})`,
          }}
        >
          {DISHES.map((dish) => {
            const count = packedCounts[dish.id] || 0;
            return (
              <motion.button
                key={dish.id}
                type="button"
                disabled={isSealed}
                whileTap={{ scale: 0.92 }}
                transition={SNAP_SPRING}
                onPointerDown={(e) => handleDishPointerDown(dish, e)}
                onPointerMove={handleDishPointerMove}
                onPointerUp={handleDishPointerEnd}
                onPointerCancel={handleDishPointerEnd}
                onClick={(e) => handleDishClick(dish, e.currentTarget)}
                className="relative shrink-0 snap-center flex flex-col items-center gap-1.5 min-w-[78px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
              >
                <div className="relative w-16 h-16 rounded-full p-[3px] bg-[#FAF8F2] border border-[#141210] shadow-[2px_3px_0px_#141210]">
                  <div className="relative w-full h-full rounded-full overflow-hidden">
                    <DishVisual
                      dish={dish}
                      variant="plate"
                      className="rounded-full"
                    />
                  </div>
                  {count > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#C8281E] text-white border border-[#D4AF37] text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                      {count}
                    </span>
                  )}
                </div>
                <div className="text-center leading-tight bg-[#181513]/92 px-2 py-0.5 rounded border border-[#D4AF37]/40">
                  <div className="text-[11px] font-extrabold text-[#F6F1E5] whitespace-nowrap">
                    {dish.name.split(' ').slice(-1)[0]}
                  </div>
                  <div className="text-[10px] font-mono font-bold text-[#D4AF37] tabular-nums">
                    {formatPrice(dish)}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </>
  );
}
