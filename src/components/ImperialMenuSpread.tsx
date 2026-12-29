import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Flame, Plus, Sparkles } from 'lucide-react';
import {
  ASSETS,
  CurrencyCode,
  IMPERIAL_MENU_LEFT,
  IMPERIAL_MENU_RIGHT,
  ImperialMenuLine,
  PAIRINGS,
  formatMoney,
} from '../data/dishes';

interface ImperialMenuSpreadProps {
  currency: CurrencyCode;
  onAddMenuItem: (item: {
    id: string;
    name: string;
    jpName: string;
    priceUsd: number;
    priceJpy: number;
    priceInr: number;
    dishId?: string;
  }) => void;
  onChefBoxOrder: () => void;
}

type SpreadTab = 'all' | 'specials' | 'sides' | 'drinks';

const SPREAD_TABS: { id: SpreadTab; label: string }[] = [
  { id: 'all', label: 'All Courses' },
  { id: 'specials', label: 'Kitchen Specials' },
  { id: 'sides', label: 'Sides & Rice' },
  { id: 'drinks', label: 'Drinks & Chef' },
];

export function ImperialMenuSpread({
  currency,
  onAddMenuItem,
  onChefBoxOrder,
}: ImperialMenuSpreadProps) {
  const [activeTab, setActiveTab] = useState<SpreadTab>('all');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleQuickAdd = (item: {
    id: string;
    name: string;
    jpName: string;
    priceUsd: number;
    priceJpy: number;
    priceInr: number;
    dishId?: string;
  }) => {
    onAddMenuItem(item);
    setRecentlyAddedId(item.id);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setRecentlyAddedId(null);
    }, 1100);
  };

  const dimSpecials = activeTab !== 'all' && activeTab !== 'specials';
  const dimSides = activeTab !== 'all' && activeTab !== 'sides';
  const dimDrinks = activeTab !== 'all' && activeTab !== 'drinks';

  const renderLine = (item: ImperialMenuLine) => {
    const justAdded = recentlyAddedId === item.id;
    return (
      <button
        key={item.id}
        type="button"
        data-stagger-item
        onClick={() => handleQuickAdd(item)}
        className={`group w-full text-left min-h-11 py-2.5 px-2.5 -mx-2.5 rounded-sm border-b transition-all cursor-pointer ${
          justAdded
            ? 'bg-[#C8281E]/18 border-[#D4AF37]'
            : 'border-white/10 hover:bg-white/[0.04] hover:border-[#D4AF37]/65'
        }`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="font-serif-cjk text-[11px] text-[#D4AF37]/85 tracking-[0.08em]">
            {item.jpName}
          </span>
          {justAdded && (
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] shrink-0">
              Added
            </span>
          )}
        </span>
        <span className="mt-0.5 flex items-baseline gap-2">
          <span className="text-xs sm:text-sm font-bold tracking-wide text-[#F6F1E5] group-hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
            <span className="uppercase">{item.name}</span>
            {item.spicy && (
              <Flame
                aria-label="Spicy"
                className="w-3.5 h-3.5 text-[#C8281E] shrink-0"
              />
            )}
          </span>
          <span className="flex-1 border-b border-dotted border-white/25 group-hover:border-[#D4AF37]/45 min-w-[16px] transition-colors" />
          <span className="font-mono text-xs sm:text-sm font-bold text-[#F6F1E5] tabular-nums shrink-0">
            {formatMoney(item.priceUsd, item.priceJpy, item.priceInr, currency)}
          </span>
          <span
            className={`inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0 transition-all ${
              justAdded
                ? 'bg-[#123C30] text-[#D4AF37] scale-100'
                : 'bg-[#C8281E]/0 group-hover:bg-[#C8281E] text-[#D4AF37] group-hover:text-[#F6F1E5] opacity-0 group-hover:opacity-100'
            }`}
          >
            {justAdded ? (
              <Check className="w-3 h-3 stroke-[3]" />
            ) : (
              <Plus className="w-3 h-3 stroke-[2.5]" />
            )}
          </span>
        </span>
        <span className="mt-0.5 block text-[11px] leading-relaxed text-[#F6F1E5]/62 line-clamp-2">
          {item.detail}
        </span>
      </button>
    );
  };

  return (
    <section
      id="imperial-menu"
      className="relative w-full bg-[#0E0D0C] text-[#F6F1E5] py-20 sm:py-28 border-t border-b border-[#D4AF37]/25 overflow-hidden"
    >
      {/* Moody obsidian Japanese sumi-e torii gate & maple leaves background */}
      <img
        src={ASSETS.sumieToriiStory}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        data-parallax="26"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-[1.08] opacity-55"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#0E0D0C]/45" />
      <div className="pointer-events-none absolute inset-0 chinese-lattice opacity-25" />

      <div className="relative max-w-[1400px] mx-auto px-4 sm:px-8">
        {/* Top Spread Header */}
        <div className="text-center mb-8 sm:mb-10">
          <p
            data-reveal="fade-up"
            className="font-editorial text-lg sm:text-xl text-[#D4AF37]"
          >
            Dive in &amp; Taste the Heritage
          </p>
          <div className="mt-2 flex flex-col items-center">
            <h2
              data-ink-reveal
              className="font-display text-4xl sm:text-6xl font-black tracking-[0.12em] text-[#C8281E] uppercase will-change-[clip-path,opacity,transform]"
            >
              TASTE IMPERIAL
            </h2>
            <div
              data-ink-reveal
              aria-hidden="true"
              className="mt-3 h-[1.5px] w-44 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
            />
          </div>
          <p
            data-reveal="fade-up"
            data-reveal-delay="0.08"
            className="mt-3 font-mono text-xs uppercase tracking-[0.22em] text-[#F6F1E5]/65"
          >
            Click any dish line to add directly to your order bag
          </p>
        </div>

        {/* Interactive Focus Filter Strip with Shared-Element Highlight */}
        <div
          data-reveal="fade-up"
          className="flex justify-center mb-10 sm:mb-12"
        >
          <div className="flex w-full max-w-full sm:w-auto sm:inline-flex items-center gap-1 overflow-x-auto no-scrollbar p-1.5 rounded-full border border-[#D4AF37]/35 bg-[#161412]/90 backdrop-blur-sm shadow-[0_14px_30px_rgba(0,0,0,0.45)] sm:flex-wrap sm:justify-center sm:overflow-visible">
            {SPREAD_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex items-center justify-center shrink-0 min-h-11 sm:min-h-0 px-4 sm:py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-[#141210]'
                      : 'text-[#F6F1E5]/75 hover:text-[#D4AF37]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="imperial-spread-tab"
                      transition={{
                        type: 'spring',
                        stiffness: 520,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[#D4AF37]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Twin-Page Open-Book Spread */}
        <div className="relative bg-[#131210] border border-[#D4AF37]/40 shadow-[0_36px_90px_rgba(0,0,0,0.82)] rounded-sm p-6 sm:p-10 lg:p-12 overflow-hidden">
          {/* Subtle inner gold book-frame rule */}
          <div className="pointer-events-none absolute inset-2.5 border border-[#D4AF37]/22" />

          {/* Four delicate gold corner filigree brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-[#D4AF37]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-[#D4AF37]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 border-[#D4AF37]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-[#D4AF37]/75"
          />

          {/* Center book spine crease shadow (desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-14 bg-gradient-to-r from-transparent via-black/55 to-transparent"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Page: Kitchen Specials */}
            <div
              data-stagger-group
              className={`lg:col-span-4 space-y-1 transition-opacity duration-300 ${
                dimSpecials ? 'opacity-30' : 'opacity-100'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/40 mb-3">
                <h3 className="font-display text-lg font-bold tracking-[0.18em] text-[#C8281E] uppercase">
                  Kitchen Specials
                </h3>
                <span className="font-serif-cjk text-xs text-[#D4AF37]/80">
                  逸品料理
                </span>
              </div>
              {IMPERIAL_MENU_LEFT.map(renderLine)}
            </div>

            {/* Center Fold: Twin Koi Fish over Vermilion Sun Emblem */}
            <div
              data-reveal="scale"
              className="lg:col-span-4 flex flex-col items-center justify-center py-4 lg:px-4"
            >
              <div className="relative flex items-center justify-center">
                {/* Gently breathing vermilion sun halo */}
                <motion.div
                  aria-hidden="true"
                  animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.58, 0.35] }}
                  transition={{
                    type: 'tween',
                    duration: 5.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute -inset-4 rounded-full bg-[#C8281E]/40 blur-2xl"
                />

                <div
                  data-parallax="-20"
                  className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden border-2 border-[#D4AF37]/50 shadow-[0_0_64px_rgba(200,40,30,0.34)]"
                >
                  <img
                    src={ASSETS.imperialKoi}
                    alt="Twin koi fish emblem over vermilion red sun"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover scale-105"
                  />
                </div>
              </div>

              <div className="mt-6 text-center">
                <p className="font-serif-cjk text-xl font-bold tracking-[0.32em] text-[#D4AF37]">
                  双鯉呈祥
                </p>
                <p className="mt-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#F6F1E5]/60">
                  Kyoto Bento · Sichuan Flame
                </p>
              </div>
            </div>

            {/* Right Page: Sides & Rice */}
            <div
              data-stagger-group
              className={`lg:col-span-4 space-y-1 transition-opacity duration-300 ${
                dimSides ? 'opacity-30' : 'opacity-100'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/40 mb-3">
                <h3 className="font-display text-lg font-bold tracking-[0.18em] text-[#C8281E] uppercase">
                  Sides &amp; Rice
                </h3>
                <span className="font-serif-cjk text-xs text-[#D4AF37]/80">
                  小菜飯物
                </span>
              </div>
              {IMPERIAL_MENU_RIGHT.map(renderLine)}
            </div>
          </div>

          {/* Bottom Spread Row: Chef's Best Framed Plaque + Drinks List */}
          <div
            className={`relative mt-12 pt-10 border-t border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch transition-opacity duration-300 ${
              dimDrinks ? 'opacity-30' : 'opacity-100'
            }`}
          >
            {/* Chef's Best Feature Plaque */}
            <div
              data-reveal="fade-left"
              className="group relative lg:col-span-6 bg-[#1B1816] border border-[#D4AF37]/55 p-6 sm:p-7 flex flex-col sm:flex-row items-center gap-6"
            >
              {/* Inner gold frame accent */}
              <div className="pointer-events-none absolute inset-1.5 border border-[#D4AF37]/20" />

              <div className="relative w-full sm:w-44 aspect-[4/3] rounded-sm overflow-hidden border border-[#D4AF37]/35 shrink-0">
                <img
                  src={ASSETS.diningCounter}
                  alt="Chef's tasting bento selection"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-2 left-2 bg-[#0E0D0C]/85 border border-[#D4AF37]/50 text-[#D4AF37] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider">
                  6-Slot Box
                </span>
              </div>

              <div className="relative flex-1 flex flex-col justify-between text-center sm:text-left">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.22em] text-[#D4AF37] uppercase">
                    <Sparkles className="w-3 h-3" />
                    <span>Signature Lacquer Set</span>
                  </span>
                  <h4 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-wider text-[#C8281E] uppercase">
                    Chef&apos;s Best
                  </h4>
                  <p className="mt-2 text-xs text-[#F6F1E5]/75 leading-relaxed">
                    Six curated compartments of karaage, yakisoba, gyoza,
                    edamame, kimchi, and rolled tamagoyaki sealed warm.
                  </p>
                </div>
                <div className="mt-5 flex flex-col sm:flex-row items-center gap-3.5">
                  <span className="font-mono text-2xl font-extrabold text-[#F6F1E5] tabular-nums">
                    {formatMoney(21.7, 2670, 1860, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={onChefBoxOrder}
                    className="min-h-11 inline-flex items-center justify-center px-5 py-2.5 bg-[#C8281E] text-[#F6F1E5] border border-[#D4AF37]/55 text-xs font-extrabold uppercase tracking-[0.14em] hover:bg-[#B91C1C] transition-colors cursor-pointer whitespace-nowrap shadow-[3px_3px_0px_rgba(212,175,55,0.28)]"
                  >
                    Fill Bento Now
                  </button>
                </div>
              </div>
            </div>

            {/* Imperial Drinks List */}
            <div
              data-reveal="fade-right"
              className="lg:col-span-6 flex flex-col justify-center bg-[#151311] border border-[#D4AF37]/25 p-6 sm:p-7"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/15 mb-3">
                <h4 className="font-display text-xl font-bold tracking-[0.18em] text-[#D4AF37] uppercase">
                  Tea, Spritz &amp; Broth
                </h4>
                <span className="font-serif-cjk text-xs text-[#D4AF37]/75">
                  茶飲汁物
                </span>
              </div>
              <div className="space-y-1">
                {PAIRINGS.map((p) => {
                  const justAdded = recentlyAddedId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        handleQuickAdd({
                          id: p.id,
                          name: p.name,
                          jpName: p.jpName,
                          priceUsd: p.priceUsd,
                          priceJpy: p.priceJpy,
                          priceInr: p.priceInr,
                        })
                      }
                      className={`group w-full text-left py-2.5 px-2.5 -mx-2.5 rounded-sm border-b transition-all cursor-pointer ${
                        justAdded
                          ? 'bg-[#C8281E]/18 border-[#D4AF37]'
                          : 'border-white/10 hover:bg-white/[0.04] hover:border-[#D4AF37]/55'
                      }`}
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-bold text-[#F6F1E5] group-hover:text-[#D4AF37] uppercase transition-colors">
                          {p.name}
                        </span>
                        <span className="flex-1 border-b border-dotted border-white/25 min-w-[12px]" />
                        <span className="font-mono text-sm font-bold text-[#F6F1E5] tabular-nums shrink-0">
                          {formatMoney(
                            p.priceUsd,
                            p.priceJpy,
                            p.priceInr,
                            currency
                          )}
                        </span>
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0 transition-all ${
                            justAdded
                              ? 'bg-[#123C30] text-[#D4AF37]'
                              : 'group-hover:bg-[#C8281E] text-[#D4AF37] group-hover:text-[#F6F1E5] opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {justAdded ? (
                            <Check className="w-3 h-3 stroke-[3]" />
                          ) : (
                            <Plus className="w-3 h-3 stroke-[2.5]" />
                          )}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="text-[11px] text-[#F6F1E5]/58">
                          {p.note}
                        </p>
                        {justAdded && (
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] shrink-0">
                            Added
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
