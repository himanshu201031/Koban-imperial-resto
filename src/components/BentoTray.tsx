import { RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ASSETS, BENTO_SLOTS, DISH_MAP, PackedSlot } from '../data/dishes';
import {
  GLOSS_SWEEP_TRANSITION,
  SNAP_SPRING,
  TACTILE_SPRING,
} from '../motion/tokens';
import { DishVisual } from './DishVisual';

interface BentoTrayProps {
  slots: PackedSlot[];
  selectedSlotIndex: number | null;
  highlightedSlotIndex: number | null;
  dragOverSlotIndex?: number | null;
  onSlotClick: (index: number, sourceEl: HTMLElement | null) => void;
  isSealed: boolean;
  lidPhase: 'open' | 'closing' | 'latching' | 'sealed';
  slotRefs: RefObject<(HTMLButtonElement | null)[]>;
}

function PhotorealChopstickHandPick() {
  return (
    <motion.div
      initial={{ opacity: 0, rotate: -5, y: -12, x: 12 }}
      animate={{ opacity: 1, rotate: 0, y: 0, x: 0 }}
      transition={TACTILE_SPRING}
      className="pointer-events-none relative flex flex-col items-center justify-center p-1"
    >
      <img
        src={ASSETS.chopstickHand}
        alt="Hand holding black and gold chopsticks"
        referrerPolicy="no-referrer"
        draggable={false}
        className="w-20 sm:w-24 h-auto object-contain select-none"
        style={{
          filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.7))',
        }}
      />
      <span className="-mt-1 relative z-10 bg-[#0E0D0C]/95 text-[#D4AF37] border border-[#D4AF37]/80 px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase whitespace-nowrap">
        Click to Remove
      </span>
    </motion.div>
  );
}

export function BentoTray({
  slots,
  selectedSlotIndex,
  highlightedSlotIndex,
  dragOverSlotIndex = null,
  onSlotClick,
  isSealed,
  lidPhase,
  slotRefs,
}: BentoTrayProps) {
  const renderCompartment = (
    slotIndex: number,
    isPorcelainCup = false
  ) => {
    const packed = slots[slotIndex];
    const dish = packed ? DISH_MAP[packed.dishId] : null;
    const meta = BENTO_SLOTS[slotIndex];
    const isTarget = selectedSlotIndex === slotIndex && !dish && !isSealed;
    const isHighlighted = highlightedSlotIndex === slotIndex;
    const isDragOver = dragOverSlotIndex === slotIndex && !isSealed;

    return (
      <button
        key={meta.index}
        ref={(el) => {
          if (slotRefs.current) {
            slotRefs.current[slotIndex] = el;
          }
        }}
        type="button"
        disabled={isSealed}
        onClick={(e) => onSlotClick(slotIndex, e.currentTarget)}
        aria-label={
          dish
            ? `${meta.label}: ${dish.name}. Click to return to tray`
            : `${meta.label}: Empty slot. Click to target`
        }
        className={`group relative w-full h-full min-w-0 min-h-0 overflow-hidden rounded-xl transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD02F] ${
          isSealed ? 'cursor-default' : 'cursor-pointer'
        } ${
          isPorcelainCup && !dish
            ? 'bg-[#F4F1EA]'
            : isTarget
            ? 'bg-[#25221E]'
            : 'bg-[#161716]'
        }`}
        style={{
          boxShadow: isPorcelainCup
            ? 'inset 0 4px 10px rgba(0, 0, 0, 0.28), 0 0 0 2px #111312'
            : 'inset 0 6px 14px rgba(0, 0, 0, 0.92), inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Empty compartment breathing dashed affordance */}
        {!dish && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-1.5 text-center select-none">
            <motion.div
              animate={
                isTarget
                  ? { opacity: [0.65, 1, 0.65] }
                  : { opacity: 0.4 }
              }
              transition={
                isTarget
                  ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                  : undefined
              }
              className={`inset-1.5 absolute rounded-lg border border-dashed pointer-events-none ${
                isTarget
                  ? 'border-[#FFD02F]'
                  : isPorcelainCup
                  ? 'border-[#141615]/25 group-hover:border-[#D92B22]/60'
                  : 'border-white/20 group-hover:border-[#FFD02F]/60'
              }`}
            />
            <span
              className={`relative z-10 font-mono text-[10px] sm:text-[11px] font-bold tracking-wider transition-colors ${
                isTarget
                  ? isPorcelainCup
                    ? 'text-[#D92B22]'
                    : 'text-[#FFD02F]'
                  : isPorcelainCup
                  ? 'text-[#141615]/55 group-hover:text-[#141615]/85'
                  : 'text-white/45 group-hover:text-white/80'
              }`}
            >
              {meta.slotTag}
            </span>
            <span
              className={`relative z-10 mt-0.5 text-[9px] sm:text-[10px] font-semibold transition-colors whitespace-nowrap ${
                isTarget
                  ? isPorcelainCup
                    ? 'text-[#141615]'
                    : 'text-white'
                  : isPorcelainCup
                  ? 'text-[#141615]/40 group-hover:text-[#141615]/75'
                  : 'text-white/30 group-hover:text-white/65'
              }`}
            >
              {isTarget ? 'Next Slot' : '+ Pick side'}
            </span>
          </div>
        )}

        {/* Shared layoutId highlight frame snapping between active target slots */}
        {isTarget && (
          <motion.div
            layoutId="active-slot-frame"
            transition={SNAP_SPRING}
            className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-inset ring-[#FFD02F] z-20"
            style={{
              boxShadow: 'inset 0 0 18px rgba(255, 208, 47, 0.28)',
            }}
          />
        )}

        {/* Receipt-hover compartment highlight */}
        {isHighlighted && (
          <div className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-inset ring-[#D4AF37] z-20" />
        )}

        {/* Live Chopstick Drag-Over Drop Zone Highlight */}
        {isDragOver && (
          <div
            className="pointer-events-none absolute inset-0 rounded-xl ring-[3px] ring-inset ring-[#FFD02F] bg-[#D4AF37]/25 z-30 flex items-center justify-center"
            style={{
              boxShadow: 'inset 0 0 26px rgba(255, 208, 47, 0.5)',
            }}
          >
            <span className="bg-[#0E0D0C]/92 text-[#FFD02F] border border-[#FFD02F] px-2 py-0.5 rounded font-mono text-[10px] font-extrabold uppercase tracking-wider shadow-lg">
              Drop Here
            </span>
          </div>
        )}

        {/* Packed Food Cutout locked strictly to compartment bounds with squash-and-stretch settle */}
        <AnimatePresence>
          {dish && packed && (
            <motion.div
              key={packed.instanceId}
              initial={{
                scaleX: 1.12,
                scaleY: 1.12,
                opacity: 0,
                y: -10,
              }}
              animate={{
                scaleX: [1.05, 0.97, 1],
                scaleY: [0.95, 1.03, 1],
                opacity: 1,
                y: 0,
              }}
              exit={{
                scaleX: 1.06,
                scaleY: 1.06,
                opacity: 0,
                y: -6,
                transition: { duration: 0.14 },
              }}
              transition={{
                ...TACTILE_SPRING,
                scaleX: {
                  type: 'tween',
                  duration: 0.34,
                  times: [0, 0.5, 1],
                  ease: [0.22, 1, 0.36, 1],
                },
                scaleY: {
                  type: 'tween',
                  duration: 0.34,
                  times: [0, 0.5, 1],
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              className="absolute inset-0 overflow-hidden"
            >
              <DishVisual dish={dish} variant="compartment" />

              {/* Grounded inner shadow inside black compartment */}
              <div
                className="pointer-events-none absolute inset-0 rounded-xl"
                style={{
                  boxShadow:
                    'inset 0 9px 18px rgba(0,0,0,0.72), inset 0 -5px 12px rgba(0,0,0,0.52)',
                }}
              />

              {/* Subtle Japanese dish label */}
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 bg-[#141615]/85 text-white px-1.5 py-0.5 rounded text-[10px] font-bold tracking-tight border border-white/20">
                {dish.jpName}
              </span>

              {/* Real Photo Gloved Hand & Chopsticks Hover Overlay */}
              {!isSealed && (
                <div className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute inset-0 bg-black/45 flex items-center justify-center">
                  <PhotorealChopstickHandPick />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    );
  };

  // Latch click micro-shake at 300ms-600ms
  const isLatching = lidPhase === 'latching';

  return (
    <div className="relative flex items-center justify-center w-full max-w-[540px] mx-auto">
      <motion.div
        animate={{
          rotate: isSealed ? 0 : -2,
          scale: isSealed ? 0.99 : 1,
          x: isLatching ? [0, -2, 2, -1, 1, 0] : 0,
        }}
        transition={
          isLatching
            ? { duration: 0.28, ease: 'easeOut' }
            : TACTILE_SPRING
        }
        className="relative w-full aspect-[1.34/1] p-2.5 sm:p-3.5 rounded-[24px] bg-[#121413] border-2 border-[#2E3230] overflow-visible"
        style={{
          boxShadow:
            '0 28px 42px -8px rgba(7, 24, 17, 0.65), 8px 10px 0px rgba(17, 19, 18, 0.28), inset 0 2px 3px rgba(255, 255, 255, 0.18)',
        }}
      >
        {/* Gold lacquer inner rim accent + subtle gloss sweep */}
        <div className="pointer-events-none absolute inset-1.5 rounded-[19px] border border-[#D4B475]/40 overflow-hidden">
          {lidPhase === 'open' && (
            <motion.div
              initial={{ x: '-140%' }}
              animate={{ x: '240%' }}
              transition={{
                ...GLOSS_SWEEP_TRANSITION,
                repeat: Infinity,
                repeatDelay: 5.5,
              }}
              className="absolute inset-y-0 w-1/3 -skew-x-20 bg-gradient-to-r from-transparent via-white/10 to-transparent"
            />
          )}
        </div>

        {/* 6-Compartment Interior Grid with strict minmax(0, 1fr) sizing */}
        <div className="relative w-full h-full grid grid-cols-12 gap-2 sm:gap-2.5">
          {/* Left Column: 2 large main compartments (01 BED, 02 FRY) */}
          <div className="col-span-6 grid grid-rows-2 gap-2 sm:gap-2.5 h-full min-w-0 min-h-0">
            {renderCompartment(0)}
            {renderCompartment(1)}
          </div>

          {/* Right Column: 03 SIZZLE + 04 FRESH (ceramic) + 05 SOUR + 06 TOPPER */}
          <div className="col-span-6 grid grid-rows-12 gap-2 sm:gap-2.5 h-full min-w-0 min-h-0">
            <div className="row-span-4 h-full min-w-0 min-h-0">
              {renderCompartment(2)}
            </div>

            <div className="row-span-4 grid grid-cols-2 gap-2 sm:gap-2.5 h-full min-w-0 min-h-0">
              {renderCompartment(3, true)}
              {renderCompartment(4)}
            </div>

            <div className="row-span-4 h-full min-w-0 min-h-0">
              {renderCompartment(5)}
            </div>
          </div>
        </div>

        {/* Stage 1 (0ms-350ms): Translucent Plastic Bento Lid Glide + Specular Sweep */}
        <AnimatePresence>
          {lidPhase !== 'open' && (
            <motion.div
              key="bento-lid"
              initial={{ x: -24, y: -110, skewX: -4, rotate: -3, opacity: 0 }}
              animate={{ x: 0, y: 0, skewX: 0, rotate: 0, opacity: 1 }}
              exit={{ y: -90, opacity: 0, transition: { duration: 0.22 } }}
              transition={TACTILE_SPRING}
              className="pointer-events-none absolute -inset-1 rounded-[26px] overflow-hidden border-2 border-white/75 z-20"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.06) 45%, rgba(255,255,255,0.18) 100%)',
                boxShadow:
                  'inset 0 0 20px rgba(255,255,255,0.38), 0 12px 24px rgba(0,0,0,0.34)',
                backdropFilter: 'blur(0.5px)',
              }}
            >
              <div className="absolute inset-3 rounded-[18px] border border-white/40" />
              <div className="absolute inset-x-7 top-2.5 h-1 rounded-full bg-white/45" />
              <div className="absolute inset-x-7 bottom-2.5 h-1 rounded-full bg-white/25" />

              {/* Diagonal Specular Light Streak */}
              <motion.div
                initial={{ x: '-130%' }}
                animate={{ x: '230%' }}
                transition={{ ...GLOSS_SWEEP_TRANSITION, delay: 0.08 }}
                className="absolute inset-y-0 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/60 to-transparent"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage 3 (550ms-900ms): Printed Belly-Band Wrapper (Obi) Snap */}
        <AnimatePresence>
          {lidPhase === 'sealed' && (
            <motion.div
              key="bento-obi"
              initial={{ scaleY: 0.15, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              exit={{ scaleY: 0.15, opacity: 0, transition: { duration: 0.18 } }}
              transition={SNAP_SPRING}
              className="pointer-events-none absolute inset-y-[-6px] left-1/2 -translate-x-1/2 w-[132px] sm:w-[162px] z-30 origin-center bg-[#C8281E] border-2 border-[#D4AF37] flex flex-col items-center justify-between py-3 px-2"
              style={{
                boxShadow: '6px 6px 0px #0E0D0C',
              }}
            >
              <span className="text-[10px] font-mono font-bold tracking-widest text-[#D4AF37] uppercase">
                TOKYO · FRESH
              </span>

              <div className="flex flex-col items-center text-center my-auto">
                <span className="font-serif-cjk text-2xl sm:text-3xl font-black text-[#F6F1E5] leading-none tracking-tight">
                  金判御膳
                </span>
                <div className="mt-2 px-2.5 py-0.5 bg-[#D4AF37] text-[#141210] border border-[#141210] rounded-sm font-mono text-[10px] sm:text-[11px] font-extrabold tracking-wider">
                  KOBAN SEALED
                </div>
              </div>

              <span className="text-[10px] font-mono text-[#F6F1E5]/90 tracking-wider">
                SLIP #0842
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
