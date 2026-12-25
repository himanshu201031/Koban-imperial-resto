export const TACTILE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 24,
  mass: 0.9,
};

export const SNAP_SPRING = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 30,
  mass: 0.7,
};

export const PAPER_ROLL_EASE = {
  duration: 0.36,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const GLOSS_SWEEP_TRANSITION = {
  duration: 0.75,
  ease: [0.4, 0, 0.2, 1] as const,
};

export const HERO_CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const HERO_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: TACTILE_SPRING,
  },
};
