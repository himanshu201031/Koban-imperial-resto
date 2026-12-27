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
      // 1. Reversible fade-in / fade-out scroll reveals (fade up, left, right, scale)
      const revealEls = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      revealEls.forEach((el) => {
        const mode = el.dataset.reveal || 'fade-up';
        const delay = Number(el.dataset.revealDelay || '0');
        const fromVars: TweenVars = { opacity: 0 };

        if (mode === 'fade-up') {
          fromVars.y = 42;
        } else if (mode === 'fade-down') {
          fromVars.y = -36;
        } else if (mode === 'fade-left') {
          fromVars.x = -56;
        } else if (mode === 'fade-right') {
          fromVars.x = 56;
        } else if (mode === 'scale') {
          fromVars.scale = 0.9;
        } else if (mode === 'clip-up') {
          fromVars.clipPath = 'inset(100% 0% 0% 0%)';
          fromVars.y = 24;
        }

        const toVars: TweenVars = {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: mode === 'clip-up' ? 'inset(0% 0% 0% 0%)' : undefined,
          duration: 0.78,
          delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'bottom 12%',
            // Reversible fade-in & fade-out on scroll down AND back up
            toggleActions: 'play reverse play reverse',
          },
        };

        gsap.fromTo(el, fromVars, toVars);
      });

      // 2. Sequential one-after-another staggered group reveals (reversible)
      const staggerGroups = gsap.utils.toArray<HTMLElement>(
        '[data-stagger-group]'
      );
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-stagger-item]');
        if (!items.length) return;

        gsap.fromTo(
          items,
          { opacity: 0, y: 34, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 84%',
              end: 'bottom 14%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });

      // 3. Layer-by-layer continuous scrub parallax (parallel opposing depths)
      const parallaxEls = gsap.utils.toArray<HTMLElement>('[data-parallax]');
      parallaxEls.forEach((el) => {
        const speed = Number(el.dataset.parallax || '-40');
        gsap.fromTo(
          el,
          { y: -speed * 0.5 },
          {
            y: speed,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section') || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.0,
            },
          }
        );
      });

      // 4. Tasting advertising poster scrub timelines (multi-plane parallax + ink-wash clip-path reveal + reverse fade-out)
      const adStages = gsap.utils.toArray<HTMLElement>('[data-ad-stage]');
      adStages.forEach((stage, stageIdx) => {
        const frame = stage.querySelector<HTMLElement>('[data-ad-frame]');
        const img = stage.querySelector<HTMLElement>('[data-ad-img]');
        const inkVeil = stage.querySelector<HTMLElement>('[data-ad-ink-veil]');
        const bgWord = stage.querySelector<HTMLElement>('[data-ad-bg-word]');
        const glow = stage.querySelector<HTMLElement>('[data-ad-glow]');
        const copy = stage.querySelector<HTMLElement>('[data-ad-copy]');
        const seal = stage.querySelector<HTMLElement>('[data-ad-seal]');
        const noteL = stage.querySelector<HTMLElement>('[data-ad-note-left]');
        const noteR = stage.querySelector<HTMLElement>('[data-ad-note-right]');
        const dir = stageIdx % 2 === 0 ? 1 : -1;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top 90%',
            end: 'bottom 10%',
            scrub: 0.85,
          },
        });

        // Smooth ink-wash clip-path brush reveal opening & softly closing on exit
        if (frame) {
          tl.fromTo(
            frame,
            {
              clipPath: 'inset(14% 6% 14% 6% round 22px)',
              y: 52,
              rotateY: dir * 6,
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              y: 0,
              rotateY: 0,
              duration: 0.34,
              ease: 'power3.out',
            },
            0
          ).to(
            frame,
            {
              clipPath: 'inset(10% 4% 10% 4% round 22px)',
              y: -48,
              rotateY: -dir * 4,
              duration: 0.34,
              ease: 'power2.in',
            },
            0.66
          );
        }

        // Internal image opposing parallax zoom
        if (img) {
          tl.fromTo(
            img,
            { scale: 1.24, y: 46, filter: 'contrast(1.12) brightness(0.75)' },
            {
              scale: 1.02,
              y: -12,
              filter: 'contrast(1) brightness(1)',
              duration: 0.38,
              ease: 'power2.out',
            },
            0
          ).to(
            img,
            {
              scale: 1.14,
              y: -52,
              filter: 'contrast(1.06) brightness(0.78)',
              duration: 0.34,
              ease: 'power2.in',
            },
            0.66
          );
        }

        // Ink-wash mist veil parting across the poster on scroll
        if (inkVeil) {
          tl.fromTo(
            inkVeil,
            { opacity: 0.72, scaleX: 1.1 },
            { opacity: 0, scaleX: 0.96, duration: 0.36, ease: 'power2.out' },
            0.04
          ).to(
            inkVeil,
            { opacity: 0.58, scaleX: 1.08, duration: 0.3, ease: 'power2.in' },
            0.7
          );
        }

        // Giant kinetic CJK background watermark drifting laterally at deep parallax depth
        if (bgWord) {
          tl.fromTo(
            bgWord,
            { x: -dir * 85, y: 90, opacity: 0 },
            { x: 0, y: -20, opacity: 0.14, duration: 0.45, ease: 'power2.out' },
            0
          ).to(
            bgWord,
            { x: dir * 95, y: -110, opacity: 0, duration: 0.45, ease: 'power2.in' },
            0.55
          );
        }

        // Atmospheric vermilion glow breathing behind poster
        if (glow) {
          tl.fromTo(
            glow,
            { opacity: 0.12, scale: 0.85, y: 40 },
            { opacity: 0.48, scale: 1.08, y: 0, duration: 0.42, ease: 'power2.out' },
            0.05
          ).to(
            glow,
            { opacity: 0.1, scale: 0.9, y: -40, duration: 0.36, ease: 'power2.in' },
            0.64
          );
        }

        // Editorial copy staggered lift & fade
        if (copy) {
          tl.fromTo(
            copy,
            { opacity: 0, y: 64, clipPath: 'inset(0% 0% 24% 0%)' },
            {
              opacity: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.32,
              ease: 'power3.out',
            },
            0.08
          ).to(
            copy,
            { opacity: 0, y: -52, duration: 0.3, ease: 'power2.in' },
            0.68
          );
        }

        // Floating hanko vermilion seal stamp rotating into place
        if (seal) {
          tl.fromTo(
            seal,
            { opacity: 0, rotate: -26, scale: 0.58, y: 24 },
            {
              opacity: 1,
              rotate: 0,
              scale: 1,
              y: 0,
              duration: 0.3,
              ease: 'back.out(1.6)',
            },
            0.12
          ).to(
            seal,
            { opacity: 0, rotate: 22, scale: 0.78, y: -24, duration: 0.28, ease: 'power2.in' },
            0.7
          );
        }

        // Opposing floating ingredient callouts
        if (noteL) {
          tl.fromTo(
            noteL,
            { opacity: 0, x: -62, y: 26 },
            { opacity: 1, x: 0, y: -6, duration: 0.32, ease: 'power3.out' },
            0.14
          ).to(
            noteL,
            { opacity: 0, x: -48, y: -32, duration: 0.26, ease: 'power2.in' },
            0.7
          );
        }

        if (noteR) {
          tl.fromTo(
            noteR,
            { opacity: 0, x: 62, y: -18 },
            { opacity: 1, x: 0, y: 12, duration: 0.32, ease: 'power3.out' },
            0.16
          ).to(
            noteR,
            { opacity: 0, x: 48, y: 34, duration: 0.26, ease: 'power2.in' },
            0.7
          );
        }
      });

      // 4b. Ink-wash vertical chapter rail progress line inside TastingAdShowcase
      const showcaseEl = document.querySelector<HTMLElement>('#tasting-showcase');
      const railFill = document.querySelector<HTMLElement>('[data-ad-progress-fill]');
      if (showcaseEl && railFill) {
        gsap.fromTo(
          railFill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: showcaseEl,
              start: 'top 60%',
              end: 'bottom 45%',
              scrub: 0.4,
            },
          }
        );
      }

      // 4c. Smooth horizontal ink-brush reveals ([data-ink-reveal])
      const inkReveals = gsap.utils.toArray<HTMLElement>('[data-ink-reveal]');
      inkReveals.forEach((el) => {
        gsap.fromTo(
          el,
          {
            clipPath: 'inset(0% 100% 0% 0%)',
            opacity: 0.15,
            y: 12,
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              end: 'bottom 14%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });

      // 5. Scroll progress ribbon in top bar
      const bar = document.querySelector<HTMLElement>('[data-scroll-progress]');
      if (bar) {
        gsap.to(bar, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        });
      }

      ScrollTrigger.refresh();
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
