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
