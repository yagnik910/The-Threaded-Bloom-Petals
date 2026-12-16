"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  BRAND,
  buildOrderWhatsAppMessage,
  buildWhatsAppLink,
  formatINR,
} from "@/config/brand";
import { useStore } from "@/context/StoreContext";
import { SmartImage } from "@/components/ui/SmartImage";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    subtotal,
    freeDeliveryProgress,
    amountToFreeDelivery,
    updateQuantity,
    removeFromCart,
    appliedCoupon,
    couponDiscount,
    setAppliedCoupon,
  } = useStore();

  const [couponCode, setCouponCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplying(true);
    setCouponMsg(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        setAppliedCoupon(data.coupon);
      }
      setCouponMsg(data.message);
    } catch {
      setCouponMsg("Could not validate coupon right now.");
    } finally {
      setApplying(false);
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[90] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-charcoal-900/45 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: "0%" }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream-100 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-charcoal-900/10 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-rose-deep" />
                <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                  Your Gift Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-900/10 bg-cream-50 text-charcoal-700 hover:text-charcoal-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Delivery Progress Bar */}
            <div className="border-b border-charcoal-900/10 bg-cream-200/50 px-6 py-3">
              <div className="flex items-center gap-2 text-xs text-charcoal-800">
                <Truck className="h-4 w-4 text-sage-700" />
                {amountToFreeDelivery > 0 ? (
                  <span>
                    Add <strong>{formatINR(amountToFreeDelivery)}</strong> more for{" "}
                    <strong>FREE</strong> local delivery
                  </span>
                ) : (
                  <span className="font-medium text-sage-700">
                    ✨ Unlocked! Free studio hand-delivery on this order.
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-cream-300">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${freeDeliveryProgress}%` }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-rose-dusty to-sage-600"
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blush-100 text-rose-deep">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="font-serif text-2xl text-charcoal-900">
                    Your bag is waiting for warmth
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-charcoal-500">
                    Explore our small-batch soy candles and fresh morning bouquets.
                  </p>
                  <div className="mt-6 flex gap-3">
                    <Link
                      href="/candles"
                      onClick={closeCart}
                      className="rounded-full bg-charcoal-900 px-5 py-2.5 text-xs font-medium text-cream-50"
                    >
                      Shop Candles
                    </Link>
                    <Link
                      href="/bouquets"
                      onClick={closeCart}
                      className="rounded-full border border-charcoal-900/20 px-5 py-2.5 text-xs font-medium text-charcoal-900"
                    >
                      Shop Bouquets
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item, idx) => {
                    const addonSum = item.addons.reduce((s, a) => s + a.price, 0);
                    const linePrice = (item.unitPrice + addonSum) * item.quantity;

                    return (
                      <motion.li
                        key={item.key}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.35 }}
                        className="flex gap-3.5 rounded-2xl border border-charcoal-900/10 bg-cream-50 p-3 shadow-sm"
                      >
                        <SmartImage
                          src={item.image}
                          alt={item.name}
                          className="h-24 w-20 shrink-0 rounded-xl"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-serif text-lg font-semibold leading-tight text-charcoal-900">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.key)}
                                aria-label={`Remove ${item.name}`}
                                className="text-charcoal-300 transition hover:text-rose-deep"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs text-charcoal-500">
                              {item.variantLabel}
                              {item.scentOrStyle ? ` · ${item.scentOrStyle}` : ""}
                            </p>
                            {item.addons.length > 0 && (
                              <p className="mt-1 text-[11px] text-sage-700">
                                + {item.addons.map((a) => a.name).join(", ")}
                              </p>
                            )}
                            {item.messageCard && (
                              <p className="mt-1 italic text-[11px] text-rose-deep line-clamp-1">
                                Note: &ldquo;{item.messageCard}&rdquo;
                              </p>
                            )}
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center rounded-full border border-charcoal-900/15 bg-cream-100 px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                aria-label="Decrease"
                                className="p-1 text-charcoal-700"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-6 text-center text-xs font-medium">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                aria-label="Increase"
                                className="p-1 text-charcoal-700"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="font-serif text-base font-semibold text-charcoal-900">
                              {formatINR(linePrice)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="border-t border-charcoal-900/10 bg-cream-50 px-6 py-4 space-y-3">
                {/* Coupon form */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal-500" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Coupon (try WARM10)"
                      className="w-full rounded-full border border-charcoal-900/15 bg-cream-100 py-2 pl-8 pr-3 text-xs uppercase tracking-wider focus:border-rose-dusty focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={applying}
                    className="rounded-full border border-charcoal-900/20 px-4 py-2 text-xs font-medium text-charcoal-900 hover:bg-cream-200"
                  >
                    {applying ? "..." : "Apply"}
                  </button>
                </form>
                {couponMsg && (
                  <p className="text-[11px] text-rose-deep">{couponMsg}</p>
                )}

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-charcoal-700">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {appliedCoupon && couponDiscount > 0 && (
                    <div className="flex justify-between text-sage-700">
                      <span>
                        Coupon ({appliedCoupon.code}){" "}
                        <button
                          type="button"
                          onClick={() => setAppliedCoupon(null)}
                          className="ml-1 underline text-[11px]"
                        >
                          remove
                        </button>
                      </span>
                      <span>-{formatINR(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-charcoal-900/10 pt-2 font-serif text-lg font-semibold text-charcoal-900">
                    <span>Estimated Total</span>
                    <span>{formatINR(Math.max(0, subtotal - couponDiscount))}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="flex items-center justify-center rounded-full border border-charcoal-900/20 py-3 text-xs font-medium text-charcoal-900 transition hover:bg-cream-200"
                  >
                    View Full Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-charcoal-900 py-3 text-xs font-medium text-cream-50 transition hover:bg-rose-deep"
                  >
                    Checkout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <a
                  href={buildWhatsAppLink(
                    buildOrderWhatsAppMessage({
                      orderNumber: "BAG-ORDER",
                      customerName: "Customer",
                      phone: "Via WhatsApp",
                      address: "To be shared on WhatsApp",
                      pincode: "India",
                      deliveryDate: "Preferred date",
                      deliverySlot: "Flexible",
                      paymentMethod: "cod",
                      paymentStatus: "pending",
                      subtotal,
                      discount: couponDiscount,
                      deliveryFee:
                        subtotal >= BRAND.freeDeliveryThreshold ? 0 : BRAND.deliveryFee,
                      total:
                        Math.max(0, subtotal - couponDiscount) +
                        (subtotal >= BRAND.freeDeliveryThreshold ? 0 : BRAND.deliveryFee),
                      items: cart,
                    })
                  )}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-sage-600 bg-sage-100/70 py-2.5 text-xs font-medium text-sage-700 transition hover:bg-sage-200"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Order on WhatsApp ({BRAND.phoneDisplayPrimary})
                </a>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
