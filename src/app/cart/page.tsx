"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { BRAND, buildOrderWhatsAppMessage, buildWhatsAppLink, formatINR } from "@/config/brand";
import { useStore } from "@/context/StoreContext";
import { SmartImage } from "@/components/ui/SmartImage";

export default function CartPage() {
  const {
    cart,
    subtotal,
    couponDiscount,
    amountToFreeDelivery,
    freeDeliveryProgress,
    updateQuantity,
    removeFromCart,
  } = useStore();

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="heading-section text-charcoal-900">Your Gift Bag</h1>

        {cart.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-14 text-center shadow-soft">
            <ShoppingBag className="mx-auto h-12 w-12 text-rose-dusty" />
            <h2 className="mt-4 font-serif text-3xl text-charcoal-900">
              Your gift bag is empty
            </h2>
            <p className="mt-2 text-sm text-charcoal-500">
              Add a hand-poured candle or fresh bouquet to begin.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/candles"
                className="rounded-full bg-charcoal-900 px-6 py-3 text-xs font-medium text-cream-50"
              >
                Shop Candles
              </Link>
              <Link
                href="/bouquets"
                className="rounded-full border border-charcoal-900/20 px-6 py-3 text-xs font-medium text-charcoal-900"
              >
                Shop Bouquets
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="rounded-2xl border border-charcoal-900/10 bg-cream-50 p-4">
                <div className="flex items-center gap-2 text-xs text-charcoal-800">
                  <Truck className="h-4 w-4 text-sage-700" />
                  {amountToFreeDelivery > 0 ? (
                    <span>
                      Add <strong>{formatINR(amountToFreeDelivery)}</strong> more for free
                      local delivery.
                    </span>
                  ) : (
                    <span className="font-medium text-sage-700">
                      Unlocked FREE local studio delivery!
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
                  <div
                    style={{ width: `${freeDeliveryProgress}%` }}
                    className="h-full bg-sage-600 transition-all"
                  />
                </div>
              </div>

              {cart.map((item) => {
                const addonSum = item.addons.reduce((s, a) => s + a.price, 0);
                return (
                  <div
                    key={item.key}
                    className="flex flex-col gap-4 rounded-2xl border border-charcoal-900/10 bg-cream-50 p-4 sm:flex-row sm:items-center"
                  >
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      className="h-28 w-24 shrink-0 rounded-xl"
                    />
                    <div className="flex-1">
                      <h2 className="font-serif text-xl font-semibold text-charcoal-900">
                        {item.name}
                      </h2>
                      <p className="text-xs text-charcoal-500">
                        {item.variantLabel}
                        {item.scentOrStyle ? ` · ${item.scentOrStyle}` : ""}
                      </p>
                      {item.addons.length > 0 && (
                        <p className="mt-1 text-xs text-sage-700">
                          Add-ons: {item.addons.map((a) => a.name).join(", ")}
                        </p>
                      )}
                      {item.messageCard && (
                        <p className="mt-1 text-xs italic text-rose-deep">
                          Card note: &ldquo;{item.messageCard}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:justify-end">
                      <div className="flex items-center rounded-full border border-charcoal-900/15 bg-cream-100 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="p-1"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="p-1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="font-serif text-lg font-semibold text-charcoal-900">
                        {formatINR((item.unitPrice + addonSum) * item.quantity)}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label="Remove item"
                        className="text-charcoal-400 hover:text-rose-deep"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-card">
                <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                  Order Summary
                </h2>
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between text-charcoal-700">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-sage-700">
                      <span>Coupon Discount</span>
                      <span>-{formatINR(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-charcoal-900/10 pt-3 font-serif text-xl font-semibold">
                    <span>Total</span>
                    <span>{formatINR(Math.max(0, subtotal - couponDiscount))}</span>
                  </div>
                </div>
                <Link
                  href="/checkout"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-charcoal-900 py-3.5 text-sm font-medium text-cream-50 transition hover:bg-rose-deep"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={buildWhatsAppLink(
                    buildOrderWhatsAppMessage({
                      orderNumber: "CART-INQUIRY",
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
                  className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full border border-sage-600 bg-sage-100/70 py-3 text-xs font-medium text-sage-700 transition hover:bg-sage-200"
                >
                  <MessageCircle className="h-4 w-4" />
                  Order Bag on WhatsApp ({BRAND.phoneDisplayPrimary})
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
