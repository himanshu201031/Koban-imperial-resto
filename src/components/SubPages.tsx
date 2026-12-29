import { FormEvent, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  Clock,
  Flame,
  Leaf,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  ASSETS,
  BRANCHES,
  CurrencyCode,
  DISHES,
  DishItem,
  TASTING_ADS,
  formatMoney,
} from '../data/dishes';
import { ImperialMenuSpread } from './ImperialMenuSpread';

interface MenuPageProps {
  currency: CurrencyCode;
  packedCounts: Record<string, number>;
  onAddToBento: (dish: DishItem) => void;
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

export function MenuPage({
  currency,
  packedCounts,
  onAddToBento,
  onAddMenuItem,
  onChefBoxOrder,
}: MenuPageProps) {
  const [query, setQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<'all' | 'spicy' | 'vegetarian'>(
    'all'
  );
  const [groupFilter, setGroupFilter] = useState<'All' | DishItem['menuGroup']>(
    'All'
  );

  const filteredDishes = useMemo(() => {
    return DISHES.filter((d) => {
      if (groupFilter !== 'All' && d.menuGroup !== groupFilter) return false;
      if (dietFilter === 'spicy' && !d.spicy) return false;
      if (dietFilter === 'vegetarian' && !d.vegetarian) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          d.name.toLowerCase().includes(q) ||
          d.jpName.includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [dietFilter, groupFilter, query]);

  return (
    <div className="min-h-screen w-full bg-[#0E0D0C] text-[#F6F1E5] pt-24 sm:pt-28">
      {/* Editorial Menu Header */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8 pb-12 text-center">
        <p
          data-reveal="fade-up"
          className="font-mono text-xs font-bold uppercase tracking-[0.26em] text-[#D4AF37]"
        >
          御膳菜單 · Full House Menu
        </p>
        <h1
          data-reveal="fade-up"
          data-reveal-delay="0.06"
          className="mt-3 font-display text-4xl sm:text-6xl font-bold tracking-[0.06em] text-[#F6F1E5]"
        >
          Bento, Wok &amp; Imperial Sides
        </h1>
        <p
          data-reveal="fade-up"
          data-reveal-delay="0.12"
          className="mt-3 text-sm sm:text-base text-[#F6F1E5]/70 max-w-2xl mx-auto"
        >
          Search by ingredient, filter by spice or plant-based plates, and pack
          straight into your 6-slot lacquer box or order bag.
        </p>

        {/* Search + Filter Controls */}
        <div
          data-reveal="fade-up"
          data-reveal-delay="0.16"
          className="mt-8 bg-[#181513] border border-[#D4AF37]/35 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center gap-4"
        >
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes, ingredients, or Japanese names..."
              className="w-full min-h-11 pl-10 pr-4 py-2.5 rounded-xl bg-[#0E0D0C] border border-white/15 text-sm text-[#F6F1E5] placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Plates' },
                { id: 'spicy', label: 'Spicy' },
                { id: 'vegetarian', label: 'Vegetarian' },
              ] as const
            ).map((opt) => {
              const active = dietFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDietFilter(opt.id)}
                  className={`inline-flex items-center gap-1.5 min-h-11 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#C8281E] text-[#F6F1E5] border border-[#D4AF37]/70'
                      : 'bg-[#0E0D0C] text-[#F6F1E5]/75 border border-white/15 hover:text-[#D4AF37]'
                  }`}
                >
                  {opt.id === 'spicy' && <Flame className="w-3.5 h-3.5" />}
                  {opt.id === 'vegetarian' && <Leaf className="w-3.5 h-3.5" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {(
            ['All', 'Signature', 'Bento Sides', 'Teppan', 'Pickles', 'Rice'] as const
          ).map((grp) => {
            const active = groupFilter === grp;
            return (
              <button
                key={grp}
                type="button"
                onClick={() => setGroupFilter(grp)}
                className={`inline-flex items-center justify-center min-h-11 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#F6F1E5] text-[#141210]'
                    : 'bg-white/5 text-[#F6F1E5]/70 hover:text-[#D4AF37] border border-white/10'
                }`}
              >
                {grp}
              </button>
            );
          })}
        </div>
      </section>

      {/* Filtered Card Grid */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8 pb-20">
        {filteredDishes.length === 0 ? (
          <div className="py-16 text-center bg-[#161412] border border-white/10 rounded-2xl">
            <p className="font-display text-2xl text-[#D4AF37]">
              No matching dishes found
            </p>
            <p className="mt-2 text-sm text-[#F6F1E5]/65">
              Try clearing your search or switching dietary filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDietFilter('all');
                setGroupFilter('All');
              }}
              className="mt-4 px-5 py-2.5 inline-flex items-center justify-center min-h-11 bg-[#C8281E] text-[#F6F1E5] text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            data-stagger-group
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {filteredDishes.map((dish) => {
              const count = packedCounts[dish.id] || 0;
              return (
                <article
                  key={dish.id}
                  data-stagger-item
                  className="group bg-[#181513] border border-[#D4AF37]/25 rounded-2xl overflow-hidden flex flex-col hover:border-[#D4AF37]/65 transition-colors"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#12100F]">
                    <img
                      src={dish.imageSrc}
                      alt={dish.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {dish.spicy && (
                        <span className="bg-[#C8281E] text-[#F6F1E5] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <Flame className="w-3 h-3" />
                          Spicy
                        </span>
                      )}
                      {dish.vegetarian && (
                        <span className="bg-[#123C30] text-[#F6F1E5] border border-[#D4AF37]/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <Leaf className="w-3 h-3" />
                          Veg
                        </span>
                      )}
                    </div>
                    {count > 0 && (
                      <span className="absolute top-3 right-3 bg-[#D4AF37] text-[#141210] px-2 py-0.5 text-[10px] font-mono font-extrabold">
                        {count} IN BOX
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-serif-cjk text-xs text-[#D4AF37]">
                          {dish.jpName}
                        </span>
                        <h3 className="font-display text-lg font-bold leading-tight">
                          {dish.name}
                        </h3>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-[#D4AF37] tabular-nums shrink-0">
                        {formatMoney(
                          dish.priceUsd,
                          dish.priceJpy,
                          dish.priceInr,
                          currency
                        )}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#F6F1E5]/70 leading-relaxed flex-1">
                      {dish.description}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-[#F6F1E5]/45 uppercase tracking-wider">
                      {dish.flavorNote} · {dish.kcal} kcal
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onAddToBento(dish)}
                        className="py-2 min-h-12 bg-[#F6F1E5] text-[#141210] text-[11px] font-extrabold uppercase tracking-wider hover:bg-[#D4AF37] transition-colors cursor-pointer"
                      >
                        To Bento
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAddMenuItem({
                            id: dish.id,
                            name: dish.name,
                            jpName: dish.jpName,
                            priceUsd: dish.priceUsd,
                            priceJpy: dish.priceJpy,
                            priceInr: dish.priceInr,
                            dishId: dish.id,
                          })
                        }
                        className="py-2 min-h-12 bg-[#C8281E] text-[#F6F1E5] text-[11px] font-extrabold uppercase tracking-wider hover:bg-[#B91C1C] transition-colors cursor-pointer"
                      >
                        Add Bag
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Open-Book Imperial Spread */}
      <ImperialMenuSpread
        currency={currency}
        onAddMenuItem={onAddMenuItem}
        onChefBoxOrder={onChefBoxOrder}
      />
    </div>
  );
}

interface GalleryItem {
  id: string;
  title: string;
  jpLabel: string;
  caption: string;
  src: string;
  span?: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-ad-1',
    title: 'Hand-Pulled Ribbon Heat',
    jpLabel: '拉麵飛泉',
    caption: 'Imperial Tasting Campaign Act I — glossy chili-oil noodles over emerald silk.',
    src: TASTING_ADS[0].imageSrc,
    span: 'lg:col-span-4 aspect-[4/5]',
  },
  {
    id: 'gal-ad-2',
    title: 'The Crimson Broth Ritual',
    jpLabel: '紅油沸鼎',
    caption: 'Imperial Tasting Campaign Act II — heirloom lotus, enoki, and mala broth.',
    src: TASTING_ADS[1].imageSrc,
    span: 'lg:col-span-4 aspect-[4/5]',
  },
  {
    id: 'gal-ad-3',
    title: 'Late-Night Pavilion Feast',
    jpLabel: '夜宴金扇',
    caption: 'Imperial Tasting Campaign Act III — golden silk fan evening dining.',
    src: TASTING_ADS[2].imageSrc,
    span: 'lg:col-span-4 aspect-[4/5]',
  },
  {
    id: 'gal-pavilion',
    title: 'Shibuya Lantern Courtyard',
    jpLabel: '紅燈樓閣',
    caption: 'Warm vermilion lanterns framing our timber dining hall after dusk.',
    src: ASSETS.lanternPavilion,
    span: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    id: 'gal-counter',
    title: 'Eight-Seat Bento Counter',
    jpLabel: '割烹カウンター',
    caption: 'Hand-lacquered trays assembled to order beside chilled sake and tea.',
    src: ASSETS.diningCounter,
    span: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    id: 'gal-stack',
    title: 'Anatomy of Umami',
    jpLabel: '層味極致',
    caption: 'Floating composition of gyoza, double-fried karaage, salmon, and noodles.',
    src: ASSETS.layerDishStack,
    span: 'lg:col-span-6 aspect-[4/3]',
  },
  {
    id: 'gal-pairings',
    title: 'Ceremonial Tea & Spritz Bar',
    jpLabel: '茶寮ペアリング',
    caption: 'Stone-ground Uji matcha, Kochi yuzu spritz, and red miso consommé.',
    src: ASSETS.diningPairings,
    span: 'lg:col-span-6 aspect-[4/3]',
  },
];

export function GalleryPage() {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  return (
    <div className="min-h-screen w-full bg-[#0E0D0C] text-[#F6F1E5] pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="text-center mb-14">
          <p
            data-reveal="fade-up"
            className="font-mono text-xs font-bold uppercase tracking-[0.26em] text-[#D4AF37]"
          >
            影集 · Visual Archive
          </p>
          <h1
            data-reveal="fade-up"
            data-reveal-delay="0.06"
            className="mt-3 font-display text-4xl sm:text-6xl font-bold tracking-[0.06em]"
          >
            Lanterns, Steam &amp; Lacquer
          </h1>
          <p
            data-reveal="fade-up"
            data-reveal-delay="0.12"
            className="mt-3 text-sm sm:text-base text-[#F6F1E5]/70 max-w-2xl mx-auto"
          >
            Select any frame to open the full-resolution editorial plate.
          </p>
        </div>

        <div
          data-stagger-group
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6"
        >
          {GALLERY_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              data-stagger-item
              onClick={() => setSelected(item)}
              className={`group relative overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#161412] text-left cursor-pointer ${
                item.span || 'lg:col-span-4 aspect-[4/3]'
              }`}
            >
              <img
                src={item.src}
                alt={item.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0D0C]/90 via-[#0E0D0C]/20 to-transparent opacity-85 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-0 inset-x-0 p-5">
                <span className="font-serif-cjk text-xs text-[#D4AF37] tracking-[0.2em]">
                  {item.jpLabel}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-[#F6F1E5]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-[#F6F1E5]/70 line-clamp-2">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-[#161412] border border-[#D4AF37]/50 rounded-2xl overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-[#0E0D0C]/80 border border-[#D4AF37]/50 text-[#F6F1E5] flex items-center justify-center hover:bg-[#C8281E] cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="max-h-[72vh] overflow-hidden bg-black flex items-center justify-center">
                <img
                  src={selected.src}
                  alt={selected.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="max-h-[72vh] w-auto object-contain"
                />
              </div>
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10">
                <div>
                  <span className="font-serif-cjk text-xs text-[#D4AF37] tracking-[0.22em]">
                    {selected.jpLabel}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#F6F1E5]">
                    {selected.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#F6F1E5]/70">
                    {selected.caption}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface StoryPageProps {
  onReserveClick: () => void;
  onMenuClick: () => void;
}

export function StoryPage({ onReserveClick, onMenuClick }: StoryPageProps) {
  return (
    <div className="min-h-screen w-full bg-[#0E0D0C] text-[#F6F1E5] pt-20 sm:pt-24">
      {/* Full-Bleed Pavilion Hero */}
      <section className="relative min-h-[70vh] flex items-end overflow-hidden">
        <img
          src={ASSETS.lanternPavilion}
          alt="Koban Imperial lantern-lit dining pavilion"
          referrerPolicy="no-referrer"
          data-parallax="36"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0D0C] via-[#0E0D0C]/45 to-transparent" />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-8 pb-16 pt-28 w-full">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-[#D4AF37]">
            道 · Pavilion Heritage
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-wide max-w-3xl leading-[1.04]">
            Kyoto Precision. Sichuan Flame.
          </h1>
          <p className="mt-4 text-sm sm:text-lg text-[#F6F1E5]/80 max-w-2xl leading-relaxed">
            Born between Shibuya&apos;s midnight noodle alleys and Kyoto&apos;s
            wooden bento counters, Koban Imperial pairs disciplined six-slot
            lacquer craft with bold, aromatic wok fire.
          </p>
        </div>
      </section>

      {/* Three Craft Pillars */}
      <section className="relative bg-parchment text-[#1A1715] py-20 sm:py-24 overflow-hidden">
        <img
          src={ASSETS.sumieCraneWave}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          data-parallax="-18"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-[1.05] opacity-85"
        />
        <div className="pointer-events-none absolute inset-0 bg-[#F6F1E5]/30" />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-8">
          <div data-reveal="fade-up" className="text-center mb-14">
            <span className="font-serif-cjk text-4xl font-black text-[#C8281E]">
              三味一体
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold">
              Our Three Kitchen Pillars
            </h2>
          </div>

          <div
            data-stagger-group
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              {
                num: '01',
                title: '24-Hour Chili & Dashi',
                jp: '秘伝紅油',
                body: 'Toasted Sichuan peppercorns and roasted garlic rest overnight in cold-pressed rapeseed oil, balanced alongside bright Hokkaido kombu dashi.',
              },
              {
                num: '02',
                title: 'Six-Slot Temperature Balance',
                jp: '六区漆盒',
                body: 'Every compartment inside our glossy lacquer tray isolates steam from crunch—keeping double-fried karaage shattering beside chilled pickles.',
              },
              {
                num: '03',
                title: 'Ceremonial Tea Pairing',
                jp: '宇治茶道',
                body: 'Each evening service begins with warm red miso broth and ends beside stone-ground Uji matcha or sparkling Kochi yuzu citrus.',
              },
            ].map((pillar) => (
              <div
                key={pillar.num}
                data-stagger-item
                className="bg-[#181513] text-[#F6F1E5] rounded-2xl border border-[#D4AF37]/40 p-7 shadow-[6px_6px_0px_#C8281E]"
              >
                <div className="flex items-center justify-between font-mono text-xs text-[#D4AF37]">
                  <span>CHAPTER {pillar.num}</span>
                  <span className="font-serif-cjk text-base">
                    {pillar.jp}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm text-[#F6F1E5]/75 leading-relaxed">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={onReserveClick}
              className="px-7 py-3 inline-flex items-center justify-center min-h-11 bg-[#C8281E] text-[#F6F1E5] text-xs font-extrabold uppercase tracking-[0.18em] hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              Reserve Counter Seat
            </button>
            <button
              type="button"
              onClick={onMenuClick}
              className="px-7 py-3 inline-flex items-center justify-center min-h-11 bg-[#181513] text-[#D4AF37] border border-[#D4AF37]/50 text-xs font-extrabold uppercase tracking-[0.18em] hover:bg-black transition-colors cursor-pointer"
            >
              Explore Full Menu
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ReservePage() {
  const [branchId, setBranchId] = useState(BRANCHES[0].id);
  const [date, setDate] = useState('2026-12-26');
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState('2 Guests');
  const [seating, setSeating] = useState<'counter' | 'hall' | 'private'>(
    'counter'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  const selectedBranch =
    BRANCHES.find((b) => b.id === branchId) || BRANCHES[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const code = `KB-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedCode(code);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0E0D0C] text-[#F6F1E5] pt-24 sm:pt-28 pb-20 overflow-hidden">
      <img
        src={ASSETS.sumieToriiStory}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-[1.08] opacity-55"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E0D0C]/55 via-[#0E0D0C]/35 to-[#0E0D0C]/85" />
      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="text-center mb-12">
          <p
            data-reveal="fade-up"
            className="font-mono text-xs font-bold uppercase tracking-[0.26em] text-[#D4AF37]"
          >
            禮 · Table Reservations
          </p>
          <h1
            data-reveal="fade-up"
            data-reveal-delay="0.06"
            className="mt-3 font-display text-4xl sm:text-6xl font-bold"
          >
            Reserve Your Pavilion Table
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Branch Selector Column */}
          <div data-stagger-group className="lg:col-span-5 space-y-4">
            {BRANCHES.map((branch) => {
              const active = branch.id === branchId;
              return (
                <button
                  key={branch.id}
                  type="button"
                  data-stagger-item
                  onClick={() => setBranchId(branch.id)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1D1917] border-[#D4AF37] shadow-[6px_6px_0px_#C8281E]'
                      : 'bg-[#151311] border-white/12 hover:border-[#D4AF37]/45'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-serif-cjk text-xs text-[#D4AF37]">
                        {branch.jpName}
                      </span>
                      <h3 className="font-display text-xl font-bold">
                        {branch.name}
                      </h3>
                    </div>
                    {active && (
                      <span className="w-6 h-6 rounded-full bg-[#C8281E] text-[#F6F1E5] flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs text-[#F6F1E5]/70">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {branch.address}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {branch.hours}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {branch.phone}
                    </p>
                  </div>
                  <p className="mt-3 pt-2.5 border-t border-white/10 font-mono text-[10px] uppercase tracking-wider text-[#D4AF37]/85">
                    {branch.seating}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Booking Form / Confirmation Card */}
          <div className="lg:col-span-7 bg-[#F6F1E5] text-[#1A1715] rounded-2xl border-2 border-[#D4AF37] p-6 sm:p-8 shadow-[10px_10px_0px_#C8281E]">
            {confirmedCode ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#123C30] text-[#D4AF37] mx-auto flex items-center justify-center border-2 border-[#D4AF37]">
                  <Sparkles className="w-7 h-7" />
                </div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.24em] text-[#C8281E]">
                  Reservation Confirmed · {confirmedCode}
                </p>
                <h2 className="font-display text-3xl font-bold">
                  We Await You, {name}
                </h2>
                <div className="max-w-md mx-auto bg-white border border-[#1A1715]/15 rounded-xl p-4 text-left space-y-1.5 text-sm font-mono">
                  <p>
                    <strong>Pavilion:</strong> {selectedBranch.name}
                  </p>
                  <p>
                    <strong>Date &amp; Time:</strong> {date} at {time}
                  </p>
                  <p>
                    <strong>Party:</strong> {guests} ({seating})
                  </p>
                  <p>
                    <strong>Confirmation sent:</strong> {email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmedCode(null)}
                  className="mt-2 px-6 py-2.5 inline-flex items-center justify-center min-h-11 bg-[#181513] text-[#F6F1E5] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Make Another Booking
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="pb-3 border-b border-[#1A1715]/15">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#C8281E]">
                    Selected Pavilion
                  </span>
                  <h2 className="font-display text-2xl font-bold">
                    {selectedBranch.name}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider mb-1">
                      <Calendar className="w-3.5 h-3.5 text-[#C8281E]" /> Date
                    </span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="w-full min-h-11 px-3 py-2.5 bg-white border border-[#1A1715]/25 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C8281E]"
                    />
                  </label>
                  <label className="block">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider mb-1">
                      <Clock className="w-3.5 h-3.5 text-[#C8281E]" /> Time
                    </span>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full min-h-11 px-3 py-2.5 bg-white border border-[#1A1715]/25 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C8281E]"
                    >
                      {['12:00', '13:30', '17:30', '18:30', '19:30', '21:00'].map(
                        (t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        )
                      )}
                    </select>
                  </label>
                  <label className="block">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider mb-1">
                      <Users className="w-3.5 h-3.5 text-[#C8281E]" /> Guests
                    </span>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full min-h-11 px-3 py-2.5 bg-white border border-[#1A1715]/25 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C8281E]"
                    >
                      {[
                        '1 Guest',
                        '2 Guests',
                        '3 Guests',
                        '4 Guests',
                        '6 Guests',
                        '8 Guests',
                      ].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div>
                  <span className="block font-mono text-[11px] font-bold uppercase tracking-wider mb-2">
                    Seating Preference
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'counter', label: 'Chef Counter' },
                        { id: 'hall', label: 'Lantern Hall' },
                        { id: 'private', label: 'Private Suite' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSeating(opt.id)}
                        className={`py-2.5 px-2 min-h-11 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          seating === opt.id
                            ? 'bg-[#181513] text-[#D4AF37] border-[#181513]'
                            : 'bg-white text-[#1A1715] border-[#1A1715]/20 hover:border-[#C8281E]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block font-mono text-[11px] font-bold uppercase tracking-wider mb-1">
                      Guest Name
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full min-h-11 px-3.5 py-2.5 bg-white border border-[#1A1715]/25 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C8281E]"
                    />
                  </label>
                  <label className="block">
                    <span className="block font-mono text-[11px] font-bold uppercase tracking-wider mb-1">
                      Email Address
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-11 px-3.5 py-2.5 bg-white border border-[#1A1715]/25 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C8281E]"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#C8281E] hover:bg-[#B91C1C] text-[#F6F1E5] rounded-lg text-xs font-extrabold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  Confirm Table Reservation
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
