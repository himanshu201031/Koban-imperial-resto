import { ArrowUpRight, Flame, Sparkles } from 'lucide-react';
import { ASSETS, TASTING_ADS } from '../data/dishes';

interface TastingAdShowcaseProps {
  onOpenGallery: () => void;
  onOrderNow: () => void;
}

const ACT_LABELS = ['ACT I', 'ACT II', 'ACT III'];

export function TastingAdShowcase({
  onOpenGallery,
  onOrderNow,
}: TastingAdShowcaseProps) {
  return (
    <section
      id="tasting-showcase"
      className="relative w-full bg-[#0E0D0C] text-[#F6F1E5] overflow-hidden border-t border-[#D4AF37]/20"
    >
      {/* Subtle ink-wash atmospheric backdrop connecting the Imperial sections */}
      <img
        src={ASSETS.sumieToriiStory}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        data-parallax="24"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-[1.08] opacity-25 mix-blend-luminosity"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E0D0C] via-[#0E0D0C]/72 to-[#0E0D0C]" />
      <div className="pointer-events-none absolute inset-0 chinese-lattice opacity-15" />

      {/* Chapter Intro Banner */}
      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 pt-24 pb-12 text-center">
        <p
          data-reveal="fade-up"
          className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-[#D4AF37]"
        >
          Seasonal Editorial Campaign
        </p>

        <div className="mt-4 flex flex-col items-center">
          <h2
            data-ink-reveal
            className="font-display text-4xl sm:text-6xl font-bold tracking-[0.06em] text-[#F6F1E5] will-change-[clip-path,opacity,transform]"
          >
            Imperial Tasting Films
          </h2>
          <div
            data-ink-reveal
            aria-hidden="true"
            className="mt-4 h-[2px] w-36 bg-gradient-to-r from-transparent via-[#C8281E] to-transparent"
          />
        </div>

        <p
          data-reveal="fade-up"
          data-reveal-delay="0.14"
          className="mt-4 text-sm sm:text-base text-[#F6F1E5]/70 max-w-2xl mx-auto leading-relaxed"
        >
          Scroll slowly through three sensory chapters of wok heat, crimson
          broth, and late-night silk hospitality.
        </p>
      </div>

      {/* Sequential Advertising Poster Stages with Multi-Plane Parallax & Ink-Wash Reveals */}
      <div className="relative max-w-[1440px] mx-auto">
        {/* Vertical Chapter Progress Rail (desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:flex flex-col items-center justify-between pointer-events-none absolute left-6 top-16 bottom-24 w-10 z-20"
        >
          <div className="relative w-[2px] h-full bg-white/12 rounded-full overflow-hidden">
            <div
              data-ad-progress-fill
              className="w-full h-full bg-gradient-to-b from-[#D4AF37] via-[#C8281E] to-[#D4AF37] origin-top will-change-transform"
            />
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 flex flex-col justify-between py-2">
            {ACT_LABELS.map((label, i) => (
              <div
                key={label}
                className="flex items-center gap-2 -translate-x-[5px]"
              >
                <span className="w-3 h-3 rounded-full bg-[#0E0D0C] border-2 border-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.45)]" />
                <span className="font-mono text-[9px] tracking-[0.22em] text-[#D4AF37]/80 uppercase whitespace-nowrap">
                  0{i + 1}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-16 sm:space-y-24 pb-24">
          {TASTING_ADS.map((ad, idx) => {
            const isEven = idx % 2 === 1;
            return (
              <div
                key={ad.id}
                data-ad-stage
                className="relative min-h-[82vh] sm:min-h-[92vh] px-4 sm:px-8 lg:pl-20 flex items-center"
              >
                {/* Giant Kinetic CJK Background Watermark */}
                <div
                  data-ad-bg-word
                  aria-hidden="true"
                  className={`pointer-events-none select-none absolute top-1/2 -translate-y-1/2 font-serif-cjk text-[clamp(11rem,26vw,23rem)] font-black leading-none text-[#D4AF37] will-change-transform ${
                    isEven ? 'left-4 sm:left-16' : 'right-4 sm:right-12'
                  }`}
                >
                  {ad.sealChar}
                </div>

                <div className="relative w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                  {/* Layered Advertising Poster Frame */}
                  <div
                    style={{ perspective: 1200 }}
                    className={`relative lg:col-span-7 ${
                      isEven ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    {/* Back atmospheric glow */}
                    <div
                      data-ad-glow
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-8 rounded-[2.5rem] opacity-35 blur-3xl will-change-transform"
                      style={{ backgroundColor: ad.accentTone }}
                    />

                    {/* Clip-path Ink-Wash Reveal Poster Container */}
                    <div
                      data-ad-frame
                      className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/50 bg-[#161413] shadow-[0_34px_80px_rgba(0,0,0,0.72)] aspect-[4/5] sm:aspect-[4/4.5] max-h-[78vh] mx-auto will-change-[clip-path,transform]"
                    >
                      <img
                        data-ad-img
                        src={ad.imageSrc}
                        alt={ad.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover will-change-transform"
                        style={{ objectPosition: ad.objectPosition || 'center' }}
                      />

                      {/* Smooth ink-wash mist veil that parts away on scroll */}
                      <div
                        data-ad-ink-veil
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 origin-center will-change-[opacity,transform]"
                        style={{
                          background:
                            'radial-gradient(ellipse at center, rgba(14,13,12,0.18) 0%, rgba(14,13,12,0.88) 72%, rgba(14,13,12,0.96) 100%)',
                        }}
                      />

                      {/* Top & bottom editorial readability vignette */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0D0C]/85 via-transparent to-[#0E0D0C]/30" />

                      {/* Gold corner registration brackets */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#D4AF37]/75"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#D4AF37]/75"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-[#D4AF37]/75"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-[#D4AF37]/75"
                      />

                      {/* Top chapter bar */}
                      <div className="absolute top-5 left-5 right-5 flex items-center justify-between text-[11px] font-mono tracking-[0.18em] text-[#F6F1E5]/95 uppercase">
                        <span className="bg-[#0E0D0C]/78 px-3.5 py-1.5 border border-[#D4AF37]/45 backdrop-blur-md">
                          {ad.chapter}
                        </span>
                        <span className="bg-[#C8281E] text-[#F6F1E5] px-3 py-1.5 font-bold border border-[#D4AF37]/30">
                          0{idx + 1} / 03
                        </span>
                      </div>

                      {/* Subtle bottom caption inside frame */}
                      <div className="absolute bottom-5 left-5 right-24 hidden sm:flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#F6F1E5]/80">
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                        <span className="truncate">{ad.subtitle}</span>
                      </div>

                      {/* Floating Vermilion Hanko Seal Layer */}
                      <div
                        data-ad-seal
                        className="absolute bottom-5 right-5 w-16 h-16 sm:w-20 sm:h-20 bg-[#B91C1C] border-2 border-[#D4AF37] shadow-[0_14px_32px_rgba(0,0,0,0.62)] flex flex-col items-center justify-center will-change-transform"
                      >
                        <span className="font-serif-cjk text-3xl sm:text-4xl font-black text-[#F6F1E5] leading-none">
                          {ad.sealChar}
                        </span>
                        <span className="mt-0.5 font-mono text-[8px] tracking-[0.2em] text-[#D4AF37]">
                          {ACT_LABELS[idx]}
                        </span>
                      </div>
                    </div>

                    {/* Floating Parallax Ingredient Callout Tags */}
                    <div
                      data-ad-note-left
                      className="hidden sm:flex items-center gap-2 absolute top-1/4 -left-4 z-20 bg-[#F6F1E5] text-[#141210] border border-[#141210] shadow-[5px_5px_0px_#C8281E] px-4 py-2 text-xs font-bold tracking-wide uppercase will-change-transform"
                    >
                      <Flame className="w-3.5 h-3.5 text-[#C8281E]" />
                      <span>{ad.noteLeft}</span>
                    </div>
                    <div
                      data-ad-note-right
                      className="hidden sm:flex items-center gap-2 absolute bottom-1/4 -right-4 z-20 bg-[#141210] text-[#D4AF37] border border-[#D4AF37]/80 shadow-[5px_5px_0px_#B91C1C] px-4 py-2 text-xs font-bold tracking-wide uppercase will-change-transform"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8281E]" />
                      <span>{ad.noteRight}</span>
                    </div>
                  </div>

                  {/* Editorial Story Copy Column */}
                  <div
                    data-ad-copy
                    className={`relative z-10 lg:col-span-5 flex flex-col items-start will-change-[transform,opacity,clip-path] ${
                      isEven ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-[1.5px] bg-[#C8281E]" />
                      <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
                        {ad.kicker}
                      </p>
                    </div>

                    <h3 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.06] tracking-wide text-[#F6F1E5]">
                      {ad.title}
                    </h3>

                    <p className="mt-3 font-editorial text-xl sm:text-2xl leading-snug text-[#D4AF37]/95">
                      {ad.subtitle}
                    </p>

                    <p className="mt-5 text-sm sm:text-base text-[#F6F1E5]/78 leading-relaxed max-w-md">
                      {ad.description}
                    </p>

                    {/* Tasting Notes Micro-Grid */}
                    <div className="mt-6 w-full max-w-md grid grid-cols-2 gap-3 text-left">
                      <div className="bg-[#161412]/85 border border-white/10 px-3.5 py-2.5">
                        <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-[#D4AF37]/80">
                          Signature Element
                        </span>
                        <span className="mt-0.5 block text-xs font-semibold text-[#F6F1E5]">
                          {ad.noteLeft}
                        </span>
                      </div>
                      <div className="bg-[#161412]/85 border border-white/10 px-3.5 py-2.5">
                        <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-[#D4AF37]/80">
                          Service Note
                        </span>
                        <span className="mt-0.5 block text-xs font-semibold text-[#F6F1E5]">
                          {ad.noteRight}
                        </span>
                      </div>
                    </div>

                    <div className="mt-7 pt-6 border-t border-white/15 w-full max-w-md flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={onOrderNow}
                        className="px-6 py-3 inline-flex items-center justify-center min-h-11 bg-[#C8281E] text-[#F6F1E5] border border-[#D4AF37]/60 text-xs font-extrabold uppercase tracking-[0.16em] hover:bg-[#B91C1C] transition-colors cursor-pointer whitespace-nowrap shadow-[4px_4px_0px_rgba(212,175,55,0.28)]"
                      >
                        Explore Full Menu
                      </button>
                      <button
                        type="button"
                        onClick={onOpenGallery}
                        className="inline-flex items-center gap-1.5 min-h-11 text-xs font-bold uppercase tracking-[0.16em] text-[#D4AF37] hover:text-[#F6F1E5] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>View Gallery</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
