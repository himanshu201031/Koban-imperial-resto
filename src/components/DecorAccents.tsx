import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, Trash2 } from 'lucide-react';
import { BENTO_SLOTS, DISH_MAP } from '../data/dishes';
import {
  HERO_ITEM_VARIANTS,
  SNAP_SPRING,
  TACTILE_SPRING,
} from '../motion/tokens';

interface HeroHeaderProps {
  filledCount: number;
  isSealed: boolean;
  onChefPick: () => void;
  onClearAll: () => void;
}

export function HeroHeader({
  filledCount,
  isSealed,
  onChefPick,
  onClearAll,
}: HeroHeaderProps) {
  return (
    <motion.div
      variants={HERO_ITEM_VARIANTS}
      className="relative z-20 w-full flex items-center justify-between gap-3 px-3.5 sm:px-8 pt-20 sm:pt-24"
    >
      {/* Top-Left / Center: Imperial Gold banner with micro-tilt hover */}
      <div className="relative flex flex-col items-start lg:ml-[210px] xl:ml-[240px] min-w-0">
        <motion.div
          initial={{ rotate: -1.5 }}
          whileHover={{ rotate: 0.5, scale: 1.02 }}
          transition={SNAP_SPRING}
          className="relative bg-[#D4AF37] px-3.5 sm:px-9 py-1.5 sm:py-2 border-[1.5px] border-[#141210]/45 cursor-default"
          style={{
            boxShadow: '4px 5px 0px rgba(14,13,12,0.35)',
          }}
        >
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -top-2 left-4 w-8 h-3 bg-[#F6F1E5]/90 -rotate-6 border border-black/15"
          />
          <h1
            className="font-serif-cjk text-[clamp(1.75rem,5vw,4.35rem)] font-black leading-[0.95] tracking-[0.06em] text-[#C8281E] select-none whitespace-nowrap"
            style={{
              textShadow: '2px 2px 0px rgba(246,241,229,0.75)',
            }}
          >
            金判御膳
          </h1>
        </motion.div>
      </div>

      {/* Top-Right: Quick Tray Actions + Vermilion Stamp Box + Peeking Gyoza */}
      <div className="flex items-start gap-2 sm:gap-3 shrink-0">
        {!isSealed && (
          <div className="hidden sm:flex items-center gap-2 mt-2">
            {filledCount < 6 && (
              <motion.button
                type="button"
                onClick={onChefPick}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={SNAP_SPRING}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#D4AF37] text-[#141210] border-[1.5px] border-[#141210] shadow-[3px_3px_0px_#141210] text-xs font-extrabold whitespace-nowrap hover:bg-[#E5C55B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Chef&apos;s Fill</span>
              </motion.button>
            )}
            {filledCount > 0 && (
              <motion.button
                type="button"
                onClick={onClearAll}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={SNAP_SPRING}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F6F1E5] text-[#141210] border-[1.5px] border-[#141210] shadow-[3px_3px_0px_#141210] text-xs font-extrabold whitespace-nowrap hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </motion.button>
            )}
          </div>
        )}

        {/* High-contrast Cinnabar Stamp Box with tactile hover tilt */}
        <motion.div
          initial={{ rotate: 1.5 }}
          whileHover={{ rotate: -1, scale: 1.03 }}
          transition={SNAP_SPRING}
          className="bg-[#C8281E] text-white border-[1.5px] border-[#D4AF37] shadow-[4px_4px_0px_#141210] px-2.5 py-1.5 sm:px-4 sm:py-2 flex flex-col items-center justify-center select-none cursor-default"
          aria-label="Koban Imperial Stamp"
        >
          <span className="font-serif-cjk text-[9px] sm:text-xs font-black tracking-[0.22em] text-[#D4AF37]">
            極上
          </span>
          <span className="font-serif-cjk text-lg sm:text-3xl font-black leading-none tracking-wider mt-0.5">
            弁当
          </span>
        </motion.div>

        {/* Peeking Top-Right Gyoza Food Cutout */}
        <div className="hidden xl:block w-24 h-16 -mt-2 -mr-4 rotate-[8deg] overflow-hidden rounded-bl-xl border-2 border-[#FAF8F2] shadow-[4px_4px_0px_#141615] pointer-events-none select-none">
          <img
            src={DISH_MAP.gyoza.imageSrc}
            alt="Pan-fried gyoza accent"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-125"
          />
        </div>
      </div>
    </motion.div>
  );
}

interface StatusCardProps {
  filledCount: number;
  selectedSlotIndex: number | null;
  isSealed: boolean;
}

export function StatusCard({
  filledCount,
  selectedSlotIndex,
  isSealed,
}: StatusCardProps) {
  const isFull = filledCount === 6 && !isSealed;
  const activeMeta =
    selectedSlotIndex !== null ? BENTO_SLOTS[selectedSlotIndex] : BENTO_SLOTS[0];

  let kicker = `SLOT ${(selectedSlotIndex ?? 0) + 1} OF 6 · ${activeMeta.slotTag}`;
  let title = activeMeta.promptTitle;
  let body = activeMeta.promptBody;

  if (isFull) {
    kicker = 'ALL 6 COMPARTMENTS PACKED';
    title = "ALL SIX IN — LID'S WAITING";
    body = 'Second thoughts? Click any filled slot. Happy? Close the lid.';
  } else if (isSealed) {
    kicker = 'ORDER #0842';
    title = 'SEALED — ITADAKIMASU!';
    body = 'Your custom 6-compartment bento is wrapped and ready.';
  }

  const transitionKey = isSealed
    ? 'sealed'
    : isFull
    ? 'full'
    : `slot-${selectedSlotIndex ?? 0}`;

  return (
    <motion.div
      animate={{ y: 0 }}
      transition={SNAP_SPRING}
      whileHover={{ rotate: 0, scale: 1.015 }}
      className="relative bg-[#D92B22] text-white border-[1.5px] border-[#FAF8F2] shadow-[4px_4px_0px_#141615] px-5 py-3.5 max-w-[300px] sm:max-w-[325px] lg:-rotate-[1.5deg]"
    >
      <span aria-hidden="true" className="absolute top-1.5 left-1.5 w-1 h-1 rounded-full bg-white/75" />
      <span aria-hidden="true" className="absolute top-1.5 right-1.5 w-1 h-1 rounded-full bg-white/75" />
      <span aria-hidden="true" className="absolute bottom-1.5 left-1.5 w-1 h-1 rounded-full bg-white/75" />
      <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 w-1 h-1 rounded-full bg-white/75" />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={transitionKey}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono font-bold text-[#FFD02F] tracking-wider uppercase">
            <span>{kicker}</span>
          </div>
          <h2 className="mt-0.5 text-center text-sm sm:text-base font-extrabold tracking-tight uppercase leading-tight">
            {title}
          </h2>
          <p className="mt-1 text-center text-[11px] sm:text-xs text-white/95 leading-snug">
            {body}
          </p>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

export function BottomStickers() {
  return (
    <motion.div
      variants={HERO_ITEM_VARIANTS}
      className="hidden lg:flex items-end justify-between w-full px-6 pb-0 select-none z-20 overflow-hidden"
    >
      <motion.div
        initial={{ rotate: -2 }}
        whileHover={{ rotate: 0, y: -4 }}
        transition={TACTILE_SPRING}
        className="w-40 h-14 translate-y-2 overflow-hidden rounded-t-lg border-2 border-[#FAF8F2] shadow-[4px_0px_0px_#141615] ml-12 cursor-default"
      >
        <img
          src={DISH_MAP.karaage.imageSrc}
          alt="Freshly fried karaage accent"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-125"
        />
      </motion.div>

      <div className="flex items-end gap-5 pb-3">
        <motion.div
          initial={{ rotate: -2.5 }}
          whileHover={{ rotate: 0.5, scale: 1.05, y: -2 }}
          transition={SNAP_SPRING}
          className="relative bg-[#FAF8F2] text-[#D92B22] border border-[#141615]/30 shadow-[3px_3px_0px_#141615] px-3.5 py-1.5 cursor-default"
        >
          <span
            aria-hidden="true"
            className="absolute -top-2 left-1/2 -translate-x-1/2 w-7 h-2.5 bg-[#FFD02F]/90 border border-black/15"
          />
          <span className="font-jp text-base font-black tracking-tight">
            揚げたて！
          </span>
        </motion.div>

        <motion.div
          initial={{ rotate: 2.5 }}
          whileHover={{ rotate: -0.5, scale: 1.05, y: -2 }}
          transition={SNAP_SPRING}
          className="relative bg-[#FFD02F] text-[#141615] border-[1.5px] border-[#141615] shadow-[3px_3px_0px_#141615] px-3.5 py-1.5 cursor-default"
        >
          <span className="font-jp text-base font-black tracking-tight">
            いただきます
          </span>
        </motion.div>
      </div>

      <motion.div
        initial={{ rotate: 2 }}
        whileHover={{ rotate: 0, y: -4 }}
        transition={TACTILE_SPRING}
        className="w-44 h-16 translate-y-2 overflow-hidden rounded-t-lg border-2 border-[#FAF8F2] shadow-[4px_0px_0px_#141615] mr-8 cursor-default"
      >
        <img
          src={DISH_MAP.tamagoyaki.imageSrc}
          alt="Rolled tamagoyaki accent"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-125"
        />
      </motion.div>
    </motion.div>
  );
}
