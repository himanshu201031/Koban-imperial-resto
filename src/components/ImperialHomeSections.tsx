import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Check,
  Clock,
  Flame,
  Leaf,
  MapPin,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ASSETS,
  BRANCHES,
  CurrencyCode,
  DISHES,
  DishItem,
  formatMoney,
} from '../data/dishes';

interface ImperialFilterMenuProps {
  currency: CurrencyCode;
  packedCounts: Record<string, number>;
  onAddToBento: (dish: DishItem) => void;
  onAddToBag: (dish: DishItem) => void;
}

const FILTER_TABS: ('All' | DishItem['menuGroup'])[] = [
  'All',
  'Signature',
  'Bento Sides',
  'Teppan',
  'Pickles',
  'Rice',
];

export function ImperialFilterMenu({
  currency,
  packedCounts,
  onAddToBento,
  onAddToBag,
}: ImperialFilterMenuProps) {
  const [activeTab, setActiveTab] = useState<'All' | DishItem['menuGroup']>(
    'All'
  );
  const [recentBentoId, setRecentBentoId] = useState<string | null>(null);
  const [recentBagId, setRecentBagId] = useState<string | null>(null);
  const bentoTimerRef = useRef<number | null>(null);
  const bagTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bentoTimerRef.current) window.clearTimeout(bentoTimerRef.current);
      if (bagTimerRef.current) window.clearTimeout(bagTimerRef.current);
    };
  }, []);

  const visibleDishes =
    activeTab === 'All'
      ? DISHES.slice(0, 6)
      : DISHES.filter((d) => d.menuGroup === activeTab);

  const handleBentoClick = (dish: DishItem) => {
    onAddToBento(dish);
    setRecentBentoId(dish.id);
    if (bentoTimerRef.current) window.clearTimeout(bentoTimerRef.current);
    bentoTimerRef.current = window.setTimeout(() => setRecentBentoId(null), 950);
  };

  const handleBagClick = (dish: DishItem) => {
    onAddToBag(dish);
    setRecentBagId(dish.id);
    if (bagTimerRef.current) window.clearTimeout(bagTimerRef.current);
    bagTimerRef.current = window.setTimeout(() => setRecentBagId(null), 950);
  };

  return (
    <section
      id="menu-highlights"
      className="relative w-full bg-parchment text-[#1A1715] py-20 sm:py-28 overflow-hidden"
    >
      {/* Japanese Sumi-e Cherry Blossom Ink-Wash Background */}
      <img
        src={ASSETS.sumieSakuraMenu}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        data-parallax="22"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-[1.07] opacity-85"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#F6F1E5]/30" />

      {/* Decorative soft vermilion corner aura */}
      <div
        aria-hidden="true"
        data-parallax="36"
        className="pointer-events-none absolute -top-12 -right-20 w-72 h-72 rounded-full bg-[#C8281E]/14 blur-3xl"
      />

      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Centered Heritage Title Header with Ink-Brush Reveal */}
        <div className="text-center mb-10">
          <p
            data-reveal="fade-up"
            className="font-mono text-xs font-bold uppercase tracking-[0.26em] text-[#C8281E]"
          >
            Exclusive Rolls &amp; Handcrafted Sides
          </p>
          <div className="mt-2 flex items-center justify-center gap-4">
            <span className="hidden sm:block w-16 h-[1.5px] bg-[#1A1715]/30" />
            <h2
              data-ink-reveal
              className="font-serif-cjk text-5xl sm:text-6xl font-black text-[#C8281E] tracking-[0.12em] will-change-[clip-path,opacity,transform]"
            >
              御膳房
            </h2>
            <span className="hidden sm:block w-16 h-[1.5px] bg-[#1A1715]/30" />
          </div>
          <p
            data-reveal="fade-up"
            data-reveal-delay="0.08"
            className="mt-2 font-display text-lg sm:text-xl font-bold tracking-[0.18em] text-[#1A1715] uppercase"
          >
            Curated House Specialties
          </p>
        </div>

        {/* Dark Capsule Category Filter Bar with Shared-Element Pill */}
        <div
          data-reveal="fade-up"
          className="flex flex-col items-center gap-3 mb-14"
        >
          <div className="flex w-full max-w-full sm:w-auto sm:inline-flex items-center gap-1 overflow-x-auto no-scrollbar p-1.5 rounded-full border border-[#D4AF37]/45 bg-[#1C1917] shadow-[0_14px_30px_rgba(20,18,16,0.22)] sm:flex-wrap sm:justify-center sm:overflow-visible">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative inline-flex items-center justify-center shrink-0 min-h-11 sm:min-h-0 px-4 sm:py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#1A1715]'
                      : 'text-[#F6F1E5]/78 hover:text-[#D4AF37]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="exclusive-filter-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 520,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[#F6F1E5] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1A1715]/65 flex flex-col items-center gap-0.5 sm:block">
            <span>
              Showing {visibleDishes.length}{' '}
              {visibleDishes.length === 1 ? 'dish' : 'dishes'}
            </span>
            <span className="hidden sm:inline"> · </span>
            <span className="whitespace-nowrap">
              {activeTab !== 'All' ? `in ${activeTab}` : 'Pack into Bento or Bag'}
            </span>
          </span>
        </div>

        {/* 3-Column Dark Rounded Cards with Peeking Plates + Dual-Action Dock */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-16 pt-8"
        >
          <AnimatePresence mode="popLayout">
            {visibleDishes.map((dish) => {
              const count = packedCounts[dish.id] || 0;
              const bentoAdded = recentBentoId === dish.id;
              const bagAdded = recentBagId === dish.id;
              return (
                <motion.article
                  key={dish.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.94 }}
                  transition={{
                    type: 'spring',
                    stiffness: 340,
                    damping: 26,
                  }}
                  className="group relative bg-[#1D1A18] text-[#F6F1E5] rounded-2xl border border-[#D4AF37]/35 shadow-[0_22px_40px_rgba(20,18,16,0.2)] pt-20 pb-5 px-5 flex flex-col items-center text-center transition-shadow duration-300 hover:shadow-[0_28px_52px_rgba(20,18,16,0.3)] hover:border-[#D4AF37]/70"
                >
                  {/* Subtle top gold rim sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-[#D4AF37]/80 to-transparent"
                  />

                  {/* Peeking Double-Ring Porcelain Plate Cutout */}
                  <div className="absolute -top-13 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full p-1 bg-[#FAF8F2] border-2 border-[#1D1A18] ring-2 ring-[#D4AF37]/45 shadow-[0_16px_28px_rgba(0,0,0,0.4)] overflow-hidden transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-6 group-hover:scale-105">
                    <img
                      src={dish.imageSrc}
                      alt={`${dish.name} (${dish.jpName})`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>

                  {/* Dietary / Feature Micro-Badge (top-left) */}
                  <div className="absolute top-3.5 left-3.5">
                    {dish.spicy ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C8281E]/22 border border-[#C8281E]/60 text-[9px] font-mono font-bold uppercase tracking-wider text-[#F6F1E5]">
                        <Flame className="w-2.5 h-2.5 text-[#FF6B57]" />
                        Spicy
                      </span>
                    ) : dish.vegetarian ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#123C30]/75 border border-[#D4AF37]/45 text-[9px] font-mono font-bold uppercase tracking-wider text-[#F6F1E5]">
                        <Leaf className="w-2.5 h-2.5 text-[#8EE4B5]" />
                        Veg
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[9px] font-mono font-bold uppercase tracking-wider text-[#D4AF37]">
                        <Sparkles className="w-2.5 h-2.5" />
                        Pick
                      </span>
                    )}
                  </div>

                  {/* Packed Count Pill (top-right) */}
                  {count > 0 && (
                    <span className="absolute top-3.5 right-3.5 px-2 py-0.5 rounded-full bg-[#D4AF37] text-[#141210] font-mono text-[10px] font-black tracking-wide shadow-sm">
                      ×{count} in box
                    </span>
                  )}

                  <span className="font-serif-cjk text-xs text-[#D4AF37] tracking-[0.22em]">
                    {dish.jpName}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold tracking-wide text-[#F6F1E5]">
                    {dish.name}
                  </h3>
                  <p className="mt-2 text-xs text-[#F6F1E5]/72 leading-relaxed min-h-[38px]">
                    {dish.description}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-[11px] font-mono text-[#F6F1E5]/55">
                    <span>{dish.category}</span>
                    <span className="text-[#D4AF37]/50">•</span>
                    <span>{dish.kcal} kcal</span>
                  </div>

                  {/* Dual-Action Bottom Dock: Bento Price CTA + Quick Bag Button */}
                  <div className="mt-5 w-full flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleBentoClick(dish)}
                      className={`flex-1 min-h-11 py-2.5 px-4 rounded-sm font-mono text-sm font-extrabold tracking-wider tabular-nums shadow-[0_6px_14px_rgba(200,40,30,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        bentoAdded
                          ? 'bg-[#123C30] text-[#D4AF37] border border-[#D4AF37]/60'
                          : 'bg-[#C8281E] hover:bg-[#B91C1C] text-[#F6F1E5]'
                      }`}
                    >
                      {bentoAdded ? (
                        <>
                          <Check className="w-4 h-4 stroke-[2.5]" />
                          <span>Packed</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>
                            {formatMoney(
                              dish.priceUsd,
                              dish.priceJpy,
                              dish.priceInr,
                              currency
                            )}
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleBagClick(dish)}
                      title={`Add ${dish.name} to order bag`}
                      aria-label={`Add ${dish.name} to order bag`}
                      className={`w-11 h-11 rounded-sm border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        bagAdded
                          ? 'bg-[#D4AF37] text-[#141210] border-[#D4AF37]'
                          : 'bg-[#282421] text-[#D4AF37] border-[#D4AF37]/45 hover:bg-[#D4AF37] hover:text-[#141210]'
                      }`}
                    >
                      {bagAdded ? (
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      ) : (
                        <ShoppingBag className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* 5-Icon Promise / Trust Strip with Hover Gold Glow & Dividers */}
        <div
          data-reveal="fade-up"
          className="mt-20 bg-[#181513] text-[#F6F1E5] rounded-2xl border border-[#D4AF37]/40 shadow-[0_20px_42px_rgba(0,0,0,0.24)] px-6 py-6"
        >
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 text-center items-center sm:divide-x sm:divide-[#D4AF37]/15">
            {[
              { icon: ShieldCheck, label: 'Quality Guarantee' },
              { icon: Flame, label: 'Wok-Fired Hot' },
              { icon: UtensilsCrossed, label: 'Handcrafted Daily' },
              { icon: Sparkles, label: 'Imperial Service' },
              { icon: Award, label: 'Chef Curated' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="group flex flex-col items-center gap-2 px-2"
              >
                <div className="w-11 h-11 rounded-full bg-[#C8281E]/18 border border-[#D4AF37]/45 flex items-center justify-center text-[#D4AF37] transition-all duration-300 group-hover:scale-110 group-hover:border-[#D4AF37] group-hover:shadow-[0_0_20px_rgba(212,175,55,0.35)]">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F6F1E5]/85 group-hover:text-[#D4AF37] transition-colors">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function RadialDishSpotlight() {
  return (
    <section className="relative w-full bg-parchment text-[#1A1715] py-20 sm:py-24 overflow-hidden border-t border-[#1A1715]/10">
      {/* Japanese Sumi-e Crane & Misty Waves Ink-Wash Background */}
      <img
        src={ASSETS.sumieCraneWave}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        data-parallax="-20"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-[1.05] opacity-88"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#F6F1E5]/35" />

      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-8">
        <div data-reveal="fade-up" className="text-center mb-12">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.24em] text-[#C8281E]">
            Anatomy of Flavor
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-wide text-[#1A1715]">
            Layers of Heat, Crunch &amp; Umami
          </h2>
        </div>

        {/* Image 1 Flanking Text Columns + Floating Stacked Culinary Centerpiece */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Callouts */}
          <div
            data-reveal="fade-left"
            className="lg:col-span-4 space-y-8 text-center lg:text-right"
          >
            <div>
              <h3 className="font-display text-xl font-bold text-[#C8281E]">
                Chili Oil Dumplings
              </h3>
              <p className="mt-1.5 text-sm text-[#1A1715]/75 leading-relaxed">
                Lacy pan-seared pork and nira dumplings drenched in roasted
                garlic chili crisp and aged black vinegar.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#1A1715]">
                Double-Fried Karaage
              </h3>
              <p className="mt-1.5 text-sm text-[#1A1715]/75 leading-relaxed">
                Marinated overnight in young ginger and shoyu, fried twice for a
                shattering golden crust.
              </p>
            </div>
          </div>

          {/* Center Stacked Culinary Photography */}
          <div className="lg:col-span-4 flex justify-center">
            <div
              data-parallax="-28"
              className="relative w-full max-w-[380px] aspect-square rounded-2xl overflow-hidden border border-[#1A1715]/10 shadow-[0_24px_48px_rgba(20,18,16,0.14)] bg-[#F6F1E5]"
            >
              <img
                src={ASSETS.layerDishStack}
                alt="Floating stack of chili dumplings, karaage, salmon nigiri, and noodles"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Callouts */}
          <div
            data-reveal="fade-right"
            className="lg:col-span-4 space-y-8 text-center lg:text-left"
          >
            <div>
              <h3 className="font-display text-xl font-bold text-[#C8281E]">
                Torch-Seared Salmon
              </h3>
              <p className="mt-1.5 text-sm text-[#1A1715]/75 leading-relaxed">
                Silky Atlantic belly kissed by binchotan flame with sweet miso
                glaze and micro shiso greens.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#1A1715]">
                Wok-Tossed Noodles
              </h3>
              <p className="mt-1.5 text-sm text-[#1A1715]/75 leading-relaxed">
                Chewy wheat noodles layered over toasted sesame, crushed
                peanuts, crisp cabbage, and red ginger.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface TimingAndLocationProps {
  onReserveClick: () => void;
}

export function TimingAndLocation({ onReserveClick }: TimingAndLocationProps) {
  const ringDishes = DISHES.slice(0, 6);

  return (
    <section
      id="timing"
      className="relative w-full bg-parchment text-[#1A1715] py-20 sm:py-24 border-t border-[#1A1715]/12 overflow-hidden"
    >
      {/* Japanese Sumi-e Bamboo & Vermilion Sun Ink-Wash Background */}
      <img
        src={ASSETS.sumieBambooTiming}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        data-parallax="24"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-[1.05] opacity-90"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#F6F1E5]/28" />

      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left: Image 1 Timing & Visit Stacked Cards */}
        <div data-reveal="fade-left" className="lg:col-span-6 space-y-6">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#C8281E]">
              Hours &amp; Pavilions
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#1A1715]">
              Timing &amp; Location
            </h2>
          </div>

          <div className="space-y-4">
            <div className="bg-[#181513] text-[#F6F1E5] rounded-2xl border border-[#D4AF37]/40 p-5 flex items-center gap-5 shadow-[6px_6px_0px_#C8281E]">
              <div className="w-14 h-14 rounded-full bg-[#F6F1E5] text-[#181513] flex items-center justify-center shrink-0 border-2 border-[#D4AF37]">
                <Clock className="w-6 h-6 text-[#C8281E]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold tracking-wider uppercase text-[#D4AF37]">
                  Opening Hours
                </h3>
                <p className="mt-0.5 text-sm text-[#F6F1E5]/85">
                  Lunch Counter: 11:00 – 15:00 · Evening Lantern Service: 17:00 – 23:00
                </p>
              </div>
            </div>

            <div className="bg-[#181513] text-[#F6F1E5] rounded-2xl border border-[#D4AF37]/40 p-5 flex items-start gap-4 sm:items-center sm:gap-5 shadow-[6px_6px_0px_#D4AF37]">
              <div className="w-14 h-14 rounded-full bg-[#F6F1E5] text-[#181513] flex items-center justify-center shrink-0 border-2 border-[#C8281E]">
                <MapPin className="w-6 h-6 text-[#C8281E]" />
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold tracking-wider uppercase text-[#D4AF37]">
                    Visit Our Flagship
                  </h3>
                  <p className="mt-0.5 text-sm text-[#F6F1E5]/85">
                    {BRANCHES[0].address}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onReserveClick}
                  className="inline-flex items-center justify-center gap-2 min-h-11 w-full sm:w-auto sm:shrink-0 px-4 py-2.5 rounded-md bg-[#C8281E] text-[#F6F1E5] text-xs font-extrabold uppercase tracking-wider hover:bg-[#B91C1C] transition-colors cursor-pointer"
                >
                  Book Table
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Image 1 Rotating Circular Plate Ring */}
        <div
          data-reveal="scale"
          className="lg:col-span-6 flex items-center justify-center py-6"
        >
          <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
            {/* Dashed outer ring + orbiting dish plates */}
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#C8281E]/55 animate-spin-ring">
              {ringDishes.map((dish, idx) => {
                const angleDeg = idx * 60;
                const rad = (angleDeg * Math.PI) / 180;
                const r = 46; // percent radius
                const left = 50 + r * Math.cos(rad);
                const top = 50 + r * Math.sin(rad);
                return (
                  <div
                    key={dish.id}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 rounded-full p-1 bg-[#FAF8F2] border-2 border-[#181513] shadow-[0_8px_18px_rgba(0,0,0,0.22)] overflow-hidden"
                  >
                    <img
                      src={dish.imageSrc}
                      alt={dish.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                );
              })}
            </div>

            {/* Center stationary heritage seal */}
            <div className="relative z-10 w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-[#181513] border-2 border-[#D4AF37] shadow-[0_14px_30px_rgba(0,0,0,0.3)] flex flex-col items-center justify-center text-center p-3">
              <span className="font-serif-cjk text-3xl sm:text-4xl font-black text-[#C8281E]">
                宴
              </span>
              <span className="mt-1 font-mono text-[9px] tracking-[0.2em] text-[#D4AF37] uppercase">
                OPEN DAILY
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function InkWashContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="relative w-full py-20 sm:py-28 border-t border-[#1A1715]/15 overflow-hidden bg-[#F6F1E5]"
    >
      {/* Full-bleed traditional Chinese shuimohua mountain background */}
      <img
        src={ASSETS.inkMountain}
        alt="Traditional ink-wash misty mountains and plum blossom branch"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        data-parallax="24"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-85"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F6F1E5]/92 via-[#F6F1E5]/82 to-[#F6F1E5]/72 lg:bg-gradient-to-r lg:from-[#F6F1E5]/94 lg:via-[#F6F1E5]/76 lg:to-[#F6F1E5]/30" />

      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div data-reveal="fade-left" className="lg:col-span-6">
          <span className="font-serif-cjk text-5xl sm:text-6xl font-black text-[#C8281E] block">
            佳餚有約
          </span>
          <p className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#1A1715] max-w-md">
            Private Dining, Catering &amp; Evening Inquiries
          </p>
          <p className="mt-3 text-sm text-[#1A1715]/80 max-w-md leading-relaxed">
            Planning an intimate lantern dinner or bespoke bento boxes for your
            studio team? Send a note to our hospitality desk.
          </p>
        </div>

        <div
          data-reveal="fade-right"
          className="lg:col-span-6 bg-[#F6F1E5]/92 backdrop-blur-md border-2 border-[#181513] rounded-2xl p-6 sm:p-8 shadow-[8px_8px_0px_#C8281E]"
        >
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#123C30] text-[#D4AF37] mx-auto flex items-center justify-center">
                <Check className="w-6 h-6 stroke-[2.5]" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#1A1715]">
                Message Received
              </h3>
              <p className="text-sm text-[#1A1715]/75">
                Thank you, {name}. Our Shibuya concierge will reply to {email}{' '}
                shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setNote('');
                }}
                className="mt-2 px-5 min-h-11 inline-flex items-center justify-center bg-[#181513] text-[#F6F1E5] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="font-display text-2xl font-bold tracking-wider text-[#C8281E] uppercase">
                Contact Us
              </h3>
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1715]/80 mb-1"
                >
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full min-h-11 px-4 py-2.5 bg-white border border-[#1A1715]/25 rounded-lg text-sm text-[#1A1715] focus:outline-none focus:ring-2 focus:ring-[#C8281E]"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1715]/80 mb-1"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-11 px-4 py-2.5 bg-white border border-[#1A1715]/25 rounded-lg text-sm text-[#1A1715] focus:outline-none focus:ring-2 focus:ring-[#C8281E]"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-note"
                  className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1715]/80 mb-1"
                >
                  Inquiry
                </label>
                <textarea
                  id="contact-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Group size, date, or custom bento request"
                  className="w-full min-h-11 px-4 py-2.5 bg-white border border-[#1A1715]/25 rounded-lg text-sm text-[#1A1715] focus:outline-none focus:ring-2 focus:ring-[#C8281E]"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-11 py-3 bg-[#C8281E] hover:bg-[#B91C1C] text-[#F6F1E5] rounded-lg text-xs font-extrabold uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

interface ImperialFooterProps {
  onNavigate: (route: 'home' | 'menu' | 'gallery' | 'story' | 'reserve') => void;
}

export function ImperialFooter({ onNavigate }: ImperialFooterProps) {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail('');
  };

  return (
    <footer className="relative w-full bg-[#121110] text-[#F6F1E5] pt-16 pb-24 lg:pb-12 border-t border-[#D4AF37]/30 overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
        {/* Left Brand & Nav Links */}
        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#B91C1C] border border-[#D4AF37] flex items-center justify-center">
              <span className="font-serif-cjk text-lg font-black text-[#F6F1E5]">
                金
              </span>
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-[0.18em]">
                KOBAN IMPERIAL
              </div>
              <div className="text-[11px] font-mono text-[#D4AF37]">
                金判樓 · 小判弁当
              </div>
            </div>
          </div>
          <p className="text-xs text-[#F6F1E5]/65 leading-relaxed max-w-xs">
            2-14-8 Dogenzaka, Shibuya-ku, Tokyo. Handcrafted bento trays,
            Sichuan chili broth, and lantern-lit hospitality.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#F6F1E5]/80">
            {(['home', 'menu', 'gallery', 'story', 'reserve'] as const).map(
              (r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onNavigate(r)}
                  className="inline-flex items-center min-h-11 px-1 uppercase tracking-wider hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  {r}
                </button>
              )
            )}
          </div>
        </div>

        {/* Center: Image 1 Circular Pagoda & Plum Blossom Medallion */}
        <div className="md:col-span-4 flex flex-col items-center justify-center">
          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border-2 border-[#D4AF37]/60 shadow-[0_0_40px_rgba(200,40,30,0.22)]">
            <img
              src={ASSETS.pagodaMedallion}
              alt="Pagoda and crimson plum blossom ink painting"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right: Newsletter Signup */}
        <div className="md:col-span-4 space-y-3">
          <h3 className="font-display text-base font-bold uppercase tracking-[0.16em] text-[#D4AF37]">
            Subscribe to Seasonal Notes
          </h3>
          <p className="text-xs text-[#F6F1E5]/65">
            First invitations to rare tea tastings and limited bento editions.
          </p>
          {joined ? (
            <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] py-2">
              <Check className="w-4 h-4" />
              <span>Subscribed — welcome to the pavilion.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex items-center gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 min-w-0 min-h-11 px-3.5 py-2.5 rounded-full bg-[#1F1C1A] border border-white/20 text-xs text-[#F6F1E5] placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="w-11 h-11 rounded-full bg-[#C8281E] hover:bg-[#B91C1C] text-[#F6F1E5] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#F6F1E5]/45 font-mono">
        <span>© 2026 KOBAN IMPERIAL PAVILION</span>
        <span>SHIBUYA · GINZA · KYOTO</span>
      </div>
    </footer>
  );
}
