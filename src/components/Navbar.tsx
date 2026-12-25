import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { PageRoute } from './ChineseCurtainTransition';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (route: PageRoute) => void;
  cartCount: number;
  onOpenCheckout: () => void;
}

const NAV_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'menu', label: 'Menu' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'story', label: 'Story' },
  { route: 'reserve', label: 'Reserve' },
];

export function Navbar({
  currentPage,
  onNavigate,
  cartCount,
  onOpenCheckout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="fixed top-3 sm:top-4 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
      {/* Scroll progress golden hairline inside capsule wrapper */}
      <div className="max-w-[1280px] mx-auto pointer-events-auto">
        <div className="relative bg-[#141210]/94 backdrop-blur-md text-[#F6F1E5] border border-[#D4AF37]/40 rounded-full px-3 sm:px-5 py-2 shadow-[0_14px_36px_rgba(0,0,0,0.45)] flex items-center justify-between gap-4">
          {/* Thin top scroll progress indicator */}
          <div className="pointer-events-none absolute top-0 left-8 right-8 h-[2px] overflow-hidden rounded-full bg-white/10">
            <div
              data-scroll-progress
              className="w-full h-full bg-[#D4AF37] origin-left"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          {/* Left nav links (desktop) */}
          <nav
            aria-label="Primary Left"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_LINKS.slice(0, 3).map((link) => {
              const active = currentPage === link.route;
              return (
                <button
                  key={link.route}
                  type="button"
                  onClick={() => handleLinkClick(link.route)}
                  className={`relative inline-flex items-center min-h-11 text-xs font-bold uppercase tracking-[0.16em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-[#D4AF37]'
                      : 'text-[#F6F1E5]/80 hover:text-[#F6F1E5]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#D4AF37]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden inline-flex items-center justify-center min-h-11 min-w-11 p-2 rounded-full text-[#F6F1E5] hover:bg-white/10 cursor-pointer shrink-0"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          {/* Centered Circular Heritage Emblem (inspired by Image 1 capsule navbar) */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="group flex items-center gap-2.5 shrink-0 min-h-11 cursor-pointer"
            aria-label="KOBAN Imperial Home"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#B91C1C] border-2 border-[#D4AF37] shadow-[0_0_18px_rgba(200,40,30,0.45)] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <span className="font-serif-cjk text-base sm:text-lg font-black text-[#F6F1E5] leading-none">
                金
              </span>
            </div>
            <span className="font-display text-sm sm:text-base font-bold tracking-[0.2em] text-[#F6F1E5] whitespace-nowrap">
              KOBAN
            </span>
          </button>

          {/* Right nav links + Vermilion Checkout Pill */}
          <div className="flex items-center gap-5 shrink-0">
            <nav
              aria-label="Primary Right"
              className="hidden lg:flex items-center gap-6"
            >
              {NAV_LINKS.slice(3).map((link) => {
                const active = currentPage === link.route;
                return (
                  <button
                    key={link.route}
                    type="button"
                    onClick={() => handleLinkClick(link.route)}
                    className={`relative inline-flex items-center min-h-11 text-xs font-bold uppercase tracking-[0.16em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'text-[#D4AF37]'
                        : 'text-[#F6F1E5]/80 hover:text-[#F6F1E5]'
                    }`}
                  >
                    {link.label}
                    {active && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#D4AF37]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={onOpenCheckout}
              className="flex items-center gap-2 px-4 sm:px-5 min-h-11 rounded-full bg-[#C8281E] text-[#F6F1E5] border border-[#D4AF37]/60 text-xs font-extrabold uppercase tracking-[0.14em] whitespace-nowrap shrink-0 hover:bg-[#B91C1C] transition-colors cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Checkout</span>
              <span>({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden mt-2 bg-[#141210] border border-[#D4AF37]/40 rounded-2xl p-3 shadow-[0_18px_40px_rgba(0,0,0,0.5)] flex flex-col gap-1"
            >
              {NAV_LINKS.map((link) => {
                const active = currentPage === link.route;
                return (
                  <button
                    key={link.route}
                    type="button"
                    onClick={() => handleLinkClick(link.route)}
                    className={`w-full text-left px-4 inline-flex items-center min-h-11 rounded-xl text-xs font-bold uppercase tracking-[0.18em] cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#C8281E] text-[#F6F1E5]'
                        : 'text-[#F6F1E5]/85 hover:bg-white/10'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
