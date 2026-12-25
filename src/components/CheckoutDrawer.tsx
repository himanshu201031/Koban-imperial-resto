import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CurrencyCode,
  DISH_MAP,
  PAIRING_MAP,
  PackedSlot,
  formatMoney,
} from '../data/dishes';

export interface ExtraBagItem {
  id: string;
  name: string;
  jpName: string;
  priceUsd: number;
  priceJpy: number;
  priceInr: number;
  qty: number;
}

interface CheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  slots: PackedSlot[];
  selectedPairingIds: string[];
  extraBagItems: ExtraBagItem[];
  currency: CurrencyCode;
  onCycleCurrency: () => void;
  onUpdateExtraQty: (id: string, delta: number) => void;
  onRemoveExtra: (id: string) => void;
  onRemovePairing: (id: string) => void;
  onCompleteOrder: () => void;
}

export function CheckoutDrawer({
  open,
  onClose,
  slots,
  selectedPairingIds,
  extraBagItems,
  currency,
  onCycleCurrency,
  onUpdateExtraQty,
  onRemoveExtra,
  onRemovePairing,
  onCompleteOrder,
}: CheckoutDrawerProps) {
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);

  const packedDishes = slots
    .filter((s): s is NonNullable<PackedSlot> => s !== null)
    .map((s) => DISH_MAP[s.dishId])
    .filter(Boolean);

  const pairings = selectedPairingIds
    .map((id) => PAIRING_MAP[id])
    .filter(Boolean);

  const subtotalUsd =
    packedDishes.reduce((sum, d) => sum + d.priceUsd, 0) +
    pairings.reduce((sum, p) => sum + p.priceUsd, 0) +
    extraBagItems.reduce((sum, i) => sum + i.priceUsd * i.qty, 0);

  const subtotalJpy =
    packedDishes.reduce((sum, d) => sum + d.priceJpy, 0) +
    pairings.reduce((sum, p) => sum + p.priceJpy, 0) +
    extraBagItems.reduce((sum, i) => sum + i.priceJpy * i.qty, 0);

  const subtotalInr =
    packedDishes.reduce((sum, d) => sum + d.priceInr, 0) +
    pairings.reduce((sum, p) => sum + p.priceInr, 0) +
    extraBagItems.reduce((sum, i) => sum + i.priceInr * i.qty, 0);

  const deliveryUsd = fulfillment === 'delivery' && subtotalUsd > 0 ? 3.5 : 0;
  const deliveryJpy = fulfillment === 'delivery' && subtotalJpy > 0 ? 450 : 0;
  const deliveryInr = fulfillment === 'delivery' && subtotalInr > 0 ? 290 : 0;

  const totalUsd = subtotalUsd + deliveryUsd;
  const totalJpy = subtotalJpy + deliveryJpy;
  const totalInr = subtotalInr + deliveryInr;

  const isEmpty =
    packedDishes.length === 0 &&
    pairings.length === 0 &&
    extraBagItems.length === 0;

  const handleCheckout = () => {
    if (isEmpty) return;
    const slip = `#${Math.floor(1000 + Math.random() * 8999)}`;
    setOrderPlaced(slip);
    onCompleteOrder();
  };

  const handleClose = () => {
    setOrderPlaced(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md h-full bg-[#141210] text-[#F6F1E5] border-l border-[#D4AF37]/40 shadow-[-20px_0_60px_rgba(0,0,0,0.75)] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/12 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#C8281E] border border-[#D4AF37] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-wider uppercase">
                    Your Order Bag
                  </h2>
                  <p className="font-mono text-[10px] text-[#D4AF37] uppercase tracking-widest">
                    金判樓 · Thermal Slip Preview
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onCycleCurrency}
                  className="px-3 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/10 text-[11px] font-mono font-bold text-[#D4AF37] hover:bg-white/20 cursor-pointer"
                >
                  {currency}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close order bag"
                  className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {orderPlaced ? (
                <div className="bg-[#F6F1E5] text-[#1A1715] rounded-xl p-6 text-center space-y-3 border-2 border-[#D4AF37] shadow-[6px_6px_0px_#C8281E]">
                  <div className="w-12 h-12 rounded-full bg-[#123C30] text-[#D4AF37] mx-auto flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#C8281E]">
                    Order {orderPlaced} Confirmed
                  </p>
                  <h3 className="font-display text-2xl font-bold">
                    Itadakimasu!
                  </h3>
                  <p className="text-xs text-[#1A1715]/75 leading-relaxed">
                    Your {fulfillment === 'pickup' ? 'counter pickup' : 'lantern delivery'}{' '}
                    ticket has been sent to the kitchen. Estimated ready time:
                    18 minutes.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-2 px-5 py-2.5 inline-flex items-center justify-center min-h-11 bg-[#181513] text-[#F6F1E5] text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Return to Pavilion
                  </button>
                </div>
              ) : isEmpty ? (
                <div className="py-16 text-center space-y-3">
                  <Sparkles className="w-8 h-8 text-[#D4AF37]/60 mx-auto" />
                  <p className="font-display text-xl text-[#F6F1E5]/90">
                    Your lacquer tray is empty
                  </p>
                  <p className="text-xs text-[#F6F1E5]/55 max-w-xs mx-auto">
                    Add sides in the bento builder or click any dish line from
                    the Imperial menu.
                  </p>
                </div>
              ) : (
                <>
                  {/* Fulfillment Toggle */}
                  <div className="grid grid-cols-2 gap-1.5 bg-[#0E0D0C] p-1 rounded-full border border-white/12">
                    {(['pickup', 'delivery'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFulfillment(mode)}
                        className={`py-2 min-h-11 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                          fulfillment === mode
                            ? 'bg-[#C8281E] text-[#F6F1E5]'
                            : 'text-[#F6F1E5]/65 hover:text-[#F6F1E5]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  {/* Custom Bento Box Summary */}
                  {packedDishes.length > 0 && (
                    <div className="bg-[#1C1917] border border-[#D4AF37]/30 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#D4AF37]">
                        <span>Custom Bento ({packedDishes.length}/6)</span>
                        <span className="tabular-nums">
                          {formatMoney(
                            packedDishes.reduce((s, d) => s + d.priceUsd, 0),
                            packedDishes.reduce((s, d) => s + d.priceJpy, 0),
                            packedDishes.reduce((s, d) => s + d.priceInr, 0),
                            currency
                          )}
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs text-[#F6F1E5]/80">
                        {packedDishes.map((d, i) => (
                          <li
                            key={`${d.id}-${i}`}
                            className="flex items-center justify-between"
                          >
                            <span>
                              0{i + 1} · {d.name}
                            </span>
                            <span className="font-mono text-[#F6F1E5]/60 tabular-nums">
                              {formatMoney(
                                d.priceUsd,
                                d.priceJpy,
                                d.priceInr,
                                currency
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Selected Bento Pairings */}
                  {pairings.length > 0 && (
                    <div className="space-y-2">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
                        Tea &amp; Broth Pairings
                      </p>
                      {pairings.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 bg-[#1A1715] border border-white/10 rounded-xl px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                              {p.name}
                            </p>
                            <p className="font-mono text-[11px] text-[#D4AF37] tabular-nums">
                              {formatMoney(
                                p.priceUsd,
                                p.priceJpy,
                                p.priceInr,
                                currency
                              )}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemovePairing(p.id)}
                            aria-label={`Remove ${p.name}`}
                            className="inline-flex items-center justify-center w-11 h-11 text-white/45 hover:text-[#C8281E] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Extra A-La-Carte Menu Items */}
                  {extraBagItems.length > 0 && (
                    <div className="space-y-2">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
                        Imperial Menu Selections
                      </p>
                      {extraBagItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 bg-[#1A1715] border border-white/10 rounded-xl px-3.5 py-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate">
                              {item.name}
                            </p>
                            <p className="font-mono text-[11px] text-[#D4AF37] tabular-nums">
                              {formatMoney(
                                item.priceUsd * item.qty,
                                item.priceJpy * item.qty,
                                item.priceInr * item.qty,
                                currency
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateExtraQty(item.id, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-xs w-5 text-center tabular-nums">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateExtraQty(item.id, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveExtra(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="ml-0.5 inline-flex items-center justify-center w-11 h-11 text-white/45 hover:text-[#C8281E] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer Totals */}
            {!orderPlaced && !isEmpty && (
              <div className="px-6 py-5 border-t border-white/12 bg-[#0E0D0C] space-y-3">
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-[#F6F1E5]/70">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatMoney(
                        subtotalUsd,
                        subtotalJpy,
                        subtotalInr,
                        currency
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#F6F1E5]/70">
                    <span>
                      {fulfillment === 'pickup' ? 'Counter Pickup' : 'Delivery'}
                    </span>
                    <span className="tabular-nums">
                      {deliveryUsd === 0
                        ? 'FREE'
                        : formatMoney(
                            deliveryUsd,
                            deliveryJpy,
                            deliveryInr,
                            currency
                          )}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-white/15 flex justify-between text-base font-extrabold text-[#D4AF37]">
                    <span>Total</span>
                    <span className="tabular-nums">
                      {formatMoney(totalUsd, totalJpy, totalInr, currency)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 rounded-full bg-[#C8281E] hover:bg-[#B91C1C] text-[#F6F1E5] border border-[#D4AF37]/60 text-xs font-extrabold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  Place Imperial Order
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
