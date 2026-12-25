import { AnimatePresence, motion } from 'motion/react';

export type PageRoute = 'home' | 'menu' | 'gallery' | 'story' | 'reserve';

export const ROUTE_SEALS: Record<PageRoute, { char: string; label: string }> = {
  home: { char: '宴', label: 'Pavilion Home' },
  menu: { char: '膳', label: 'Imperial Menu' },
  gallery: { char: '影', label: 'Tasting Gallery' },
  story: { char: '道', label: 'Counter Craft' },
  reserve: { char: '禮', label: 'Reservations' },
};

interface ChineseCurtainTransitionProps {
  active: boolean;
  targetRoute: PageRoute;
}

export function ChineseCurtainTransition({
  active,
  targetRoute,
}: ChineseCurtainTransitionProps) {
  const seal = ROUTE_SEALS[targetRoute];

  return (
    <AnimatePresence>
      {active && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[90] flex overflow-hidden pointer-events-none"
        >
          {/* Left Vermilion Lacquer Screen */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.42, ease: [0.76, 0, 0.24, 1] }}
            className="w-1/2 h-full bg-[#7F1D1D] border-r-2 border-[#D4AF37] chinese-lattice"
          />

          {/* Right Vermilion Lacquer Screen */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: [0.76, 0, 0.24, 1] }}
            className="w-1/2 h-full bg-[#7F1D1D] border-l-2 border-[#D4AF37] chinese-lattice"
          />

          {/* Centered Rotating Calligraphic Seal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.72, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.08, rotate: 8 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center"
          >
            <div className="w-24 h-24 bg-[#0E0D0C] border-2 border-[#D4AF37] shadow-[0_12px_40px_rgba(0,0,0,0.55)] flex items-center justify-center">
              <span className="font-serif-cjk text-5xl font-black text-[#D4AF37]">
                {seal.char}
              </span>
            </div>
            <span className="mt-3 font-display text-sm tracking-[0.28em] text-[#F6F1E5] uppercase">
              {seal.label}
            </span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
