import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Check, Sparkles, Trash2 } from 'lucide-react';
import {
  ASSETS,
  CurrencyCode,
  DISHES,
  DISH_MAP,
  DishItem,
  INITIAL_SLOTS,
  PAIRING_MAP,
  PackedSlot,
  formatMoney,
} from './data/dishes';
import {
  HERO_CONTAINER_VARIANTS,
  HERO_ITEM_VARIANTS,
  TACTILE_SPRING,
} from './motion/tokens';
import { WoodenTurntable } from './components/WoodenTurntable';
import { BentoTray } from './components/BentoTray';
import {
  BottomStickers,
  HeroHeader,
  StatusCard,
} from './components/DecorAccents';
import { DishVisual } from './components/DishVisual';
import { ChinesePreloader } from './components/ChinesePreloader';
import {
  ChineseCurtainTransition,
  PageRoute,
} from './components/ChineseCurtainTransition';
import { Navbar } from './components/Navbar';
import { TastingAdShowcase } from './components/TastingAdShowcase';
import { ImperialMenuSpread } from './components/ImperialMenuSpread';
import {
  ImperialFilterMenu,
  ImperialFooter,
  InkWashContactSection,
  RadialDishSpotlight,
  TimingAndLocation,
} from './components/ImperialHomeSections';
import {
  GalleryPage,
  MenuPage,
  ReservePage,
  StoryPage,
} from './components/SubPages';
import { CheckoutDrawer, ExtraBagItem } from './components/CheckoutDrawer';
import { ReceiptItem, ReceiptPrinter } from './components/ui/receipt-printer';
import {
  ConveyorDish,
  SUSHI_BELT_DISHES,
  SushiConveyorMenu,
} from './components/ui/sushi-conveyor-menu';
import { useLenisGsap } from './hooks/useLenisGsap';
import { useMediaQuery } from './hooks/useMediaQuery';

interface FlyingDish {
  id: string;
  dish: DishItem;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  size: number;
  showChopsticks?: boolean;
}

interface DraggingDish {
  dish: DishItem;
  x: number;
  y: number;
  pointerId: number;
}

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [curtainActive, setCurtainActive] = useState(false);
  const [curtainTarget, setCurtainTarget] = useState<PageRoute>('home');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [slots, setSlots] = useState<PackedSlot[]>(INITIAL_SLOTS);
  const [selectedPairingIds, setSelectedPairingIds] = useState<string[]>([]);
  const [extraBagItems, setExtraBagItems] = useState<ExtraBagItem[]>([]);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(2);
  const [highlightedSlotIndex, setHighlightedSlotIndex] = useState<
    number | null
  >(null);
  const [dragOverSlotIndex, setDragOverSlotIndex] = useState<number | null>(null);
  const [draggingDish, setDraggingDish] = useState<DraggingDish | null>(null);

  const [trayAngle, setTrayAngle] = useState(0);
  const [lidPhase, setLidPhase] = useState<
    'open' | 'closing' | 'latching' | 'sealed'
  >('open');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [flyingDishes, setFlyingDishes] = useState<FlyingDish[]>([]);

  const builderSectionRef = useRef<HTMLElement | null>(null);
  const plateRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const instanceCounter = useRef(10);
  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const dragOverRef = useRef<number | null>(null);

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { scrollToTop, scrollToSelector } = useLenisGsap(
    currentPage,
    preloaderDone
  );

  const clearChoreographyTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearChoreographyTimers();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearChoreographyTimers]);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const navigateWithCurtain = useCallback(
    (route: PageRoute) => {
      if (route === currentPage) {
        scrollToTop();
        return;
      }
      setCurtainTarget(route);
      setCurtainActive(true);

      const tSwitch = window.setTimeout(() => {
        setCurrentPage(route);
        scrollToTop();
      }, 420);

      const tHide = window.setTimeout(() => {
        setCurtainActive(false);
      }, 940);

      timersRef.current.push(tSwitch, tHide);
    },
    [currentPage, scrollToTop]
  );

  const isSealed = lidPhase !== 'open';
  const filledCount = useMemo(
    () => slots.filter((s) => s !== null).length,
    [slots]
  );

  const packedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const slot of slots) {
      if (slot) {
        counts[slot.dishId] = (counts[slot.dishId] || 0) + 1;
      }
    }
    return counts;
  }, [slots]);

  const extraBagCount = useMemo(
    () => extraBagItems.reduce((sum, item) => sum + item.qty, 0),
    [extraBagItems]
  );

  const cartCount = filledCount + selectedPairingIds.length + extraBagCount;

  // Build live ReceiptItem[] for the interactive ReceiptPrinter
  const receiptItems = useMemo<ReceiptItem[]>(() => {
    const list: ReceiptItem[] = [];
    slots.forEach((slot, idx) => {
      if (!slot) return;
      const d = DISH_MAP[slot.dishId];
      if (!d) return;
      const price =
        currency === 'USD'
          ? d.priceUsd
          : currency === 'JPY'
          ? d.priceJpy
          : d.priceInr;
      list.push({
        id: slot.instanceId,
        name: d.name,
        quantity: 1,
        price,
        slotIndex: idx,
      });
    });
    selectedPairingIds.forEach((pid) => {
      const p = PAIRING_MAP[pid];
      if (!p) return;
      const price =
        currency === 'USD'
          ? p.priceUsd
          : currency === 'JPY'
          ? p.priceJpy
          : p.priceInr;
      list.push({
        id: `pairing-${pid}`,
        name: p.name,
        quantity: 1,
        price,
      });
    });
    return list;
  }, [currency, selectedPairingIds, slots]);

  // Dynamic currency-aware Conveyor Belt dishes & legend
  const conveyorItems = useMemo<ConveyorDish[]>(() => {
    return SUSHI_BELT_DISHES.map((dish) => ({
      ...dish,
      price: formatMoney(
        dish.priceUsd ?? 4.2,
        dish.priceJpy ?? 520,
        dish.priceInr ?? 360,
        currency
      ),
    }));
  }, [currency]);

  const conveyorLegend = useMemo(() => {
    return {
      1: formatMoney(3.2, 390, 270, currency),
      2: formatMoney(4.2, 520, 360, currency),
      3: formatMoney(5.4, 650, 460, currency),
      4: formatMoney(6.8, 820, 580, currency),
      5: formatMoney(8.5, 1020, 720, currency),
    };
  }, [currency]);

  const launchFlight = useCallback(
    (
      dish: DishItem,
      fromEl: HTMLElement | null,
      toEl: HTMLElement | null,
      maxSize = 86,
      showChopsticks = true
    ) => {
      if (!fromEl || !toEl) return;
      const srcRect = fromEl.getBoundingClientRect();
      const dstRect = toEl.getBoundingClientRect();
      if (srcRect.width === 0 || dstRect.width === 0) return;

      const flyId = `fly-${Date.now()}-${Math.random()}`;
      const size = Math.min(dstRect.width, dstRect.height, maxSize);

      setFlyingDishes((prev) => [
        ...prev,
        {
          id: flyId,
          dish,
          fromX: srcRect.left + srcRect.width / 2 - size / 2,
          fromY: srcRect.top + srcRect.height / 2 - size / 2,
          toX: dstRect.left + dstRect.width / 2 - size / 2,
          toY: dstRect.top + dstRect.height / 2 - size / 2,
          size,
          showChopsticks,
        },
      ]);

      const t = window.setTimeout(() => {
        setFlyingDishes((prev) => prev.filter((item) => item.id !== flyId));
      }, 480);
      timersRef.current.push(t);
    },
    []
  );

  const findNextOpenSlot = useCallback(
    (currentSlots: PackedSlot[], preferredIndex: number | null) => {
      if (
        preferredIndex !== null &&
        preferredIndex >= 0 &&
        preferredIndex < 6 &&
        currentSlots[preferredIndex] === null
      ) {
        return preferredIndex;
      }
      const firstEmpty = currentSlots.findIndex((s) => s === null);
      return firstEmpty === -1 ? null : firstEmpty;
    },
    []
  );

  const placeDishInSlot = useCallback(
    (dish: DishItem, targetIndex: number) => {
      instanceCounter.current += 1;
      const newInstanceId = `item-${instanceCounter.current}`;
      // Physically rotate the dining tray on every dish added/dropped
      setTrayAngle((angle) => angle + 45);
      setSlots((prev) => {
        const next = [...prev];
        next[targetIndex] = {
          instanceId: newInstanceId,
          dishId: dish.id,
        };
        const nextOpen = next.findIndex((s) => s === null);
        setSelectedSlotIndex(nextOpen === -1 ? null : nextOpen);
        return next;
      });
    },
    []
  );

  const handlePickDish = useCallback(
    (dish: DishItem, sourceEl: HTMLElement | null) => {
      if (isSealed) return;

      const targetIndex = findNextOpenSlot(slots, selectedSlotIndex);
      if (targetIndex === null) {
        showToast('All 6 bento slots filled — seal lid & print slip!');
        return;
      }

      const targetEl = slotRefs.current[targetIndex];
      launchFlight(dish, sourceEl, targetEl, 86, true);
      placeDishInSlot(dish, targetIndex);
    },
    [findNextOpenSlot, isSealed, launchFlight, placeDishInSlot, selectedSlotIndex, showToast, slots]
  );

  // Live Chopstick Drag-and-Drop Pointer Tracking
  const hitTestSlot = useCallback((clientX: number, clientY: number) => {
    for (let i = 0; i < 6; i++) {
      const el = slotRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left - 8 &&
        clientX <= rect.right + 8 &&
        clientY >= rect.top - 8 &&
        clientY <= rect.bottom + 8
      ) {
        return i;
      }
    }
    return null;
  }, []);

  const handleStartDragDish = useCallback(
    (
      dish: DishItem,
      clientX: number,
      clientY: number,
      _sourceEl: HTMLElement | null,
      pointerId: number
    ) => {
      if (isSealed) return;
      // Rotate the dining tray slightly as chopsticks lift a plate from it
      setTrayAngle((angle) => angle + 30);
      setDraggingDish({ dish, x: clientX, y: clientY, pointerId });
      const hit = hitTestSlot(clientX, clientY);
      dragOverRef.current = hit;
      setDragOverSlotIndex(hit);
    },
    [hitTestSlot, isSealed]
  );

  useEffect(() => {
    if (!draggingDish) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerId !== draggingDish.pointerId) return;
      setDraggingDish((prev) =>
        prev ? { ...prev, x: e.clientX, y: e.clientY } : null
      );
      const hit = hitTestSlot(e.clientX, e.clientY);
      if (hit !== dragOverRef.current) {
        dragOverRef.current = hit;
        setDragOverSlotIndex(hit);
      }
    };

    const handleUp = (e: PointerEvent) => {
      if (e.pointerId !== draggingDish.pointerId) return;
      const hit = dragOverRef.current;
      if (hit !== null) {
        placeDishInSlot(draggingDish.dish, hit);
        showToast(`Placed ${draggingDish.dish.name} in slot 0${hit + 1}`);
      }
      dragOverRef.current = null;
      setDragOverSlotIndex(null);
      setDraggingDish(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [draggingDish, hitTestSlot, placeDishInSlot, showToast]);

  const handleAddToExtraBag = useCallback(
    (item: {
      id: string;
      name: string;
      jpName: string;
      priceUsd: number;
      priceJpy: number;
      priceInr: number;
    }) => {
      setExtraBagItems((prev) => {
        const existing = prev.find((p) => p.id === item.id);
        if (existing) {
          return prev.map((p) =>
            p.id === item.id ? { ...p, qty: p.qty + 1 } : p
          );
        }
        return [...prev, { ...item, qty: 1 }];
      });
      showToast(`Added ${item.name} to order bag`);
    },
    [showToast]
  );

  const handleAddConveyorDish = useCallback(
    (dish: ConveyorDish) => {
      handleAddToExtraBag({
        id: dish.id,
        name: dish.name,
        jpName: dish.jpName ?? '寿司',
        priceUsd: dish.priceUsd ?? 4.2,
        priceJpy: dish.priceJpy ?? 520,
        priceInr: dish.priceInr ?? 360,
      });
    },
    [handleAddToExtraBag]
  );

  const handleAddDishFromMenu = useCallback(
    (dish: DishItem) => {
      if (isSealed) {
        handleAddToExtraBag(dish);
        return;
      }
      const targetIndex = findNextOpenSlot(slots, selectedSlotIndex);
      if (targetIndex === null) {
        handleAddToExtraBag(dish);
        return;
      }
      placeDishInSlot(dish, targetIndex);
      showToast(`Packed ${dish.name} into slot 0${targetIndex + 1}`);
    },
    [
      findNextOpenSlot,
      handleAddToExtraBag,
      isSealed,
      placeDishInSlot,
      selectedSlotIndex,
      showToast,
      slots,
    ]
  );

  const handleSlotClick = useCallback(
    (index: number, slotEl: HTMLElement | null) => {
      if (isSealed) return;

      const current = slots[index];
      if (current !== null) {
        const dish = DISH_MAP[current.dishId];
        const destPlateEl = plateRefs.current[current.dishId] ?? null;
        if (dish) {
          launchFlight(dish, slotEl, destPlateEl, 76, true);
        }

        setSlots((prev) => {
          const next = [...prev];
          next[index] = null;
          return next;
        });
        setSelectedSlotIndex(index);
      } else {
        setSelectedSlotIndex(index);
      }
    },
    [isSealed, launchFlight, slots]
  );

  const handleRemoveSlot = useCallback(
    (index: number) => {
      if (isSealed || slots[index] === null) return;
      const current = slots[index];
      if (current) {
        const dish = DISH_MAP[current.dishId];
        const slotEl = slotRefs.current[index] ?? null;
        const destPlateEl = plateRefs.current[current.dishId] ?? null;
        if (dish) {
          launchFlight(dish, slotEl, destPlateEl, 76, true);
        }
      }

      setSlots((prev) => {
        const next = [...prev];
        next[index] = null;
        return next;
      });
      setSelectedSlotIndex(index);
    },
    [isSealed, launchFlight, slots]
  );

  const handleTogglePairing = useCallback(
    (id: string) => {
      if (isSealed) return;
      setSelectedPairingIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [isSealed]
  );

  const handleRemoveReceiptItem = useCallback(
    (item: ReceiptItem) => {
      if (typeof item.slotIndex === 'number') {
        handleRemoveSlot(item.slotIndex);
      } else if (item.id?.startsWith('pairing-')) {
        handleTogglePairing(item.id.replace('pairing-', ''));
      }
    },
    [handleRemoveSlot, handleTogglePairing]
  );

  const handleChefPick = useCallback(() => {
    if (isSealed) return;
    const chefSequence = [
      'yakisoba',
      'karaage',
      'gyoza',
      'edamame',
      'kimchi',
      'tamagoyaki',
    ];
    setSlots((prev) =>
      prev.map((slot, idx) => {
        if (slot !== null) return slot;
        instanceCounter.current += 1;
        const fallbackDish = chefSequence[idx % chefSequence.length];
        return {
          instanceId: `chef-${instanceCounter.current}`,
          dishId: DISH_MAP[fallbackDish] ? fallbackDish : DISHES[0].id,
        };
      })
    );
    setSelectedSlotIndex(null);
    showToast("Chef's Best 6-slot bento packed!");
  }, [isSealed, showToast]);

  const handleChefBoxOrder = useCallback(() => {
    handleChefPick();
    if (currentPage !== 'home') {
      navigateWithCurtain('home');
    } else {
      scrollToSelector('#builder');
    }
  }, [currentPage, handleChefPick, navigateWithCurtain, scrollToSelector]);

  const handleClearAll = useCallback(() => {
    if (isSealed) return;
    setSlots([null, null, null, null, null, null]);
    setSelectedSlotIndex(0);
  }, [isSealed]);

  const handleCloseLid = useCallback(() => {
    if (filledCount !== 6 || lidPhase !== 'open') return;
    clearChoreographyTimers();
    setLidPhase('closing');

    const t1 = window.setTimeout(() => {
      setLidPhase('latching');
    }, 300);
    const t2 = window.setTimeout(() => {
      setLidPhase('sealed');
    }, 550);

    timersRef.current.push(t1, t2);
  }, [clearChoreographyTimers, filledCount, lidPhase]);

  const handleReopenLid = useCallback(() => {
    clearChoreographyTimers();
    setLidPhase('open');
  }, [clearChoreographyTimers]);

  const handleResetBento = useCallback(() => {
    clearChoreographyTimers();
    setLidPhase('open');
    setSlots([null, null, null, null, null, null]);
    setSelectedPairingIds([]);
    setSelectedSlotIndex(0);
  }, [clearChoreographyTimers]);

  const handleUpdateExtraQty = useCallback((id: string, delta: number) => {
    setExtraBagItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleRemoveExtra = useCallback((id: string) => {
    setExtraBagItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleCompleteOrder = useCallback(() => {
    setSlots([null, null, null, null, null, null]);
    setSelectedPairingIds([]);
    setExtraBagItems([]);
    setLidPhase('open');
    setSelectedSlotIndex(0);
  }, []);

  const cycleCurrency = useCallback(() => {
    setCurrency((c) => (c === 'USD' ? 'JPY' : c === 'JPY' ? 'INR' : 'USD'));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative min-h-screen w-full overflow-x-hidden flex flex-col bg-[#0E0D0C] ${
          draggingDish ? 'select-none touch-none cursor-grabbing' : ''
        }`}
      >
        {/* Chinese Lacquer Folding-Door Preloader */}
        <ChinesePreloader onComplete={handlePreloaderComplete} />

        {/* Chinese Vermilion Screen Page Transition */}
        <ChineseCurtainTransition
          active={curtainActive}
          targetRoute={curtainTarget}
        />

        {/* Floating Dark Capsule Navigation Bar */}
        <Navbar
          currentPage={currentPage}
          onNavigate={navigateWithCurtain}
          cartCount={cartCount}
          onOpenCheckout={() => setCheckoutOpen(true)}
        />

        {/* Slide-Over Combined Order Bag & Checkout Drawer */}
        <CheckoutDrawer
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          slots={slots}
          selectedPairingIds={selectedPairingIds}
          extraBagItems={extraBagItems}
          currency={currency}
          onCycleCurrency={cycleCurrency}
          onUpdateExtraQty={handleUpdateExtraQty}
          onRemoveExtra={handleRemoveExtra}
          onRemovePairing={handleTogglePairing}
          onCompleteOrder={handleCompleteOrder}
        />

        {/* Non-blocking Action Toast Feedback */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] bg-[#181513] text-[#F6F1E5] border border-[#D4AF37]/70 rounded-full px-4 sm:px-5 py-2.5 shadow-[0_14px_32px_rgba(0,0,0,0.55)] flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-wide whitespace-nowrap max-w-[92vw] pointer-events-none"
            >
              <span className="w-5 h-5 rounded-full bg-[#C8281E] flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-[#F6F1E5]" />
              </span>
              <span className="truncate">{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Interactive Chopstick Hand Carrying Dragged Food */}
        {draggingDish && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-[95] will-change-transform"
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${draggingDish.x - 42}px, ${draggingDish.y - 42}px, 0)`,
            }}
          >
            {/* Dish held directly at the tip of the chopsticks */}
            <div className="relative w-[84px] h-[84px] rounded-full p-1 bg-[#FAF8F2] border-2 border-[#D4AF37] shadow-[0_22px_36px_rgba(0,0,0,0.65)]">
              <div className="w-full h-full rounded-full overflow-hidden">
                <DishVisual
                  dish={draggingDish.dish}
                  variant="plate"
                  className="rounded-full"
                />
              </div>
              {/* Transparent Chopstick Hand overlaid gripping the dish */}
              <img
                src={ASSETS.chopstickHand}
                alt=""
                referrerPolicy="no-referrer"
                draggable={false}
                className="pointer-events-none absolute -top-24 -right-24 w-44 max-w-none h-auto object-contain select-none"
                style={{
                  filter: 'drop-shadow(0 16px 22px rgba(0, 0, 0, 0.7))',
                  transform: 'rotate(-8deg)',
                }}
              />
            </div>
          </div>
        )}

        {/* Bi-Directional Chopstick Glide Flight Layer (Tap-to-Drop & Return) */}
        <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
          <AnimatePresence>
            {flyingDishes.map((fly) => (
              <motion.div
                key={fly.id}
                initial={{
                  x: fly.fromX,
                  y: fly.fromY,
                  scale: 1,
                  opacity: 1,
                }}
                animate={{
                  x: fly.toX,
                  y: fly.toY,
                  scale: [1, 1.14, 1],
                  opacity: 0.98,
                }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{
                  ...TACTILE_SPRING,
                  scale: {
                    type: 'tween',
                    duration: 0.4,
                    times: [0, 0.45, 1],
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
                style={{
                  width: `${fly.size}px`,
                  height: `${fly.size}px`,
                }}
                className="absolute top-0 left-0"
              >
                <div className="relative w-full h-full rounded-full p-1 bg-[#FAF8F2] border border-[#D4AF37] shadow-[0_18px_30px_rgba(0,0,0,0.55)] overflow-hidden">
                  <div className="relative w-full h-full rounded-full overflow-hidden">
                    <DishVisual
                      dish={fly.dish}
                      variant="plate"
                      className="rounded-full"
                    />
                  </div>
                </div>
                {fly.showChopsticks && (
                  <img
                    src={ASSETS.chopstickHand}
                    alt=""
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="pointer-events-none absolute -top-20 -right-20 w-36 max-w-none h-auto object-contain select-none"
                    style={{
                      filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.65))',
                    }}
                  />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Route Views */}
        {currentPage === 'home' && (
          <>
            {/* 1. Interactive Bento Box Builder Hero (with Chopstick Drag-Drop & Thermal Receipt Printer) */}
            <motion.section
              id="builder"
              ref={builderSectionRef}
              variants={HERO_CONTAINER_VARIANTS}
              initial="hidden"
              animate="visible"
              className="relative w-full lg:min-h-screen bg-matcha-table flex flex-col justify-between overflow-x-clip pb-8 lg:pb-0"
            >
              <HeroHeader
                filledCount={filledCount}
                isSealed={isSealed}
                onChefPick={handleChefPick}
                onClearAll={handleClearAll}
              />

              <main className="relative z-10 flex-1 w-full max-w-[1520px] mx-auto px-3.5 sm:px-8 flex flex-col lg:flex-row items-center lg:items-start justify-between gap-7 lg:gap-4 pt-3 pb-4 lg:py-4">
                {/* Desktop Left Column: Wooden Turntable + Dynamic Status Card */}
                <motion.div
                  variants={HERO_ITEM_VARIANTS}
                  className="hidden lg:flex relative items-center shrink-0 mt-2"
                >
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
                  <div className="absolute -bottom-5 left-4 z-30">
                    <StatusCard
                      filledCount={filledCount}
                      selectedSlotIndex={selectedSlotIndex}
                      isSealed={isSealed}
                    />
                  </div>
                </motion.div>

                {/* Centerpiece: Glossy Lacquer 6-Compartment Bento Box */}
                <motion.div
                  variants={HERO_ITEM_VARIANTS}
                  className="w-full lg:flex-1 flex flex-col items-center justify-center gap-4 min-w-0 lg:pt-8"
                >
                  <BentoTray
                    slots={slots}
                    selectedSlotIndex={selectedSlotIndex}
                    highlightedSlotIndex={highlightedSlotIndex}
                    dragOverSlotIndex={dragOverSlotIndex}
                    onSlotClick={handleSlotClick}
                    isSealed={isSealed}
                    lidPhase={lidPhase}
                    slotRefs={slotRefs}
                  />

                  <p className="hidden lg:block font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]/85 text-center">
                    Drag any dish with chopsticks onto a tray slot — or click to pack
                  </p>

                  {/* Mobile Status + Controls + Horizontal Dish Dock */}
                  <div className="lg:hidden w-full flex flex-col items-center gap-3.5">
                    <StatusCard
                      filledCount={filledCount}
                      selectedSlotIndex={selectedSlotIndex}
                      isSealed={isSealed}
                    />

                    {!isSealed && (
                      <div className="flex items-center gap-2.5">
                        {filledCount < 6 && (
                          <button
                            type="button"
                            onClick={handleChefPick}
                            className="flex items-center gap-1.5 px-3.5 py-2 min-h-11 bg-[#D4AF37] text-[#141210] border-[1.5px] border-[#141210] shadow-[3px_3px_0px_#0E0D0C] text-xs font-extrabold whitespace-nowrap cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Chef&apos;s Fill</span>
                          </button>
                        )}
                        {filledCount > 0 && (
                          <button
                            type="button"
                            onClick={handleClearAll}
                            className="flex items-center gap-1.5 px-3.5 py-2 min-h-11 bg-[#F6F1E5] text-[#141210] border-[1.5px] border-[#141210] shadow-[3px_3px_0px_#0E0D0C] text-xs font-extrabold whitespace-nowrap cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Clear</span>
                          </button>
                        )}
                      </div>
                    )}

                    {!isDesktop && (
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
                  </div>
                </motion.div>

                {/* Right Side: Interactive Pull-to-Tear Receipt Printer */}
                <motion.div
                  variants={HERO_ITEM_VARIANTS}
                  className="w-full max-w-[340px] lg:w-[320px] xl:w-[336px] shrink-0 mx-auto lg:mx-0 pt-2"
                >
                  <ReceiptPrinter
                    store="KOBAN IMPERIAL"
                    jpBrand="金判樓 · 小判弁当"
                    address="2-14-8 Dogenzaka, Shibuya"
                    date="Daily Lantern Service · Live"
                    orderNumber="0842"
                    table="Counter 06"
                    message="Itadakimasu · Served warm"
                    items={receiptItems}
                    taxRate={0.08}
                    tips={[0, 0.1, 0.15, 0.2]}
                    defaultTip={0.1}
                    currency={currency}
                    onCycleCurrency={cycleCurrency}
                    incrementalFeed={true}
                    maxItems={6}
                    filledCount={filledCount}
                    isSealed={isSealed}
                    onSealLid={handleCloseLid}
                    onReopenLid={handleReopenLid}
                    onHoverItem={setHighlightedSlotIndex}
                    onRemoveItem={handleRemoveReceiptItem}
                    onTear={() => showToast('Slip torn — order ready at counter!')}
                    onResetOrder={handleResetBento}
                  />
                </motion.div>
              </main>

              <BottomStickers />
            </motion.section>

            {/* 2. Interactive Kaiten Sushi Conveyor Belt Menu */}
            <SushiConveyorMenu
              id="conveyor-belt"
              items={conveyorItems}
              legend={conveyorLegend}
              eyebrow="回転寿司 · Live Kaiten Belt"
              heading="Imperial Conveyor Counter"
              caption="Hover to pause the belt, flick horizontally to spin, and tap any plate to inspect or order."
              autoplay={true}
              onAdd={handleAddConveyorDish}
              action={
                <button
                  type="button"
                  onClick={() => navigateWithCurtain('menu')}
                  className="rounded-full min-h-11 inline-flex items-center justify-center bg-[#C8281E] border border-[#D4AF37]/70 px-6 py-2.5 text-xs font-extrabold uppercase tracking-[0.16em] text-[#F6F1E5] shadow-md transition-colors hover:bg-[#B91C1C] cursor-pointer"
                >
                  See Full Menu
                </button>
              }
            />

            {/* 3. Image 1 Inspired Filterable Specialties Menu + Promise Strip */}
            <ImperialFilterMenu
              currency={currency}
              packedCounts={packedCounts}
              onAddToBento={handleAddDishFromMenu}
              onAddToBag={handleAddToExtraBag}
            />

            {/* 4. Image 1 Inspired Radial Dish Spotlight */}
            <RadialDishSpotlight />

            {/* 5. Image 2 Inspired Open-Book Twin Koi Imperial Menu Spread */}
            <ImperialMenuSpread
              currency={currency}
              onAddMenuItem={handleAddToExtraBag}
              onChefBoxOrder={handleChefBoxOrder}
            />

            {/* 6. Three Attached Tasting Advertising Posters (GSAP Scrub Fade-In & Reverse Fade-Out) */}
            <TastingAdShowcase
              onOpenGallery={() => navigateWithCurtain('gallery')}
              onOrderNow={() => navigateWithCurtain('menu')}
            />

            {/* 7. Image 1 Timing & Location with Rotating Dish Ring */}
            <TimingAndLocation
              onReserveClick={() => navigateWithCurtain('reserve')}
            />

            {/* 8. Image 1 Shuimohua Ink-Wash Contact Section */}
            <InkWashContactSection />
          </>
        )}

        {currentPage === 'menu' && (
          <MenuPage
            currency={currency}
            packedCounts={packedCounts}
            onAddToBento={handleAddDishFromMenu}
            onAddMenuItem={handleAddToExtraBag}
            onChefBoxOrder={handleChefBoxOrder}
          />
        )}

        {currentPage === 'gallery' && <GalleryPage />}

        {currentPage === 'story' && (
          <StoryPage
            onReserveClick={() => navigateWithCurtain('reserve')}
            onMenuClick={() => navigateWithCurtain('menu')}
          />
        )}

        {currentPage === 'reserve' && <ReservePage />}

        {/* Image 1 Dark Imperial Footer with Pagoda Medallion */}
        <ImperialFooter onNavigate={navigateWithCurtain} />
      </div>
    </MotionConfig>
  );
}
