"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  EyeOff,
  Gift,
  Lock,
  MessageCircle,
  Tag,
} from "lucide-react";
import {
  BRAND,
  buildOrderWhatsAppMessage,
  buildWhatsAppLink,
  formatINR,
  isSuratPincode,
  redirectToWhatsApp,
} from "@/config/brand";
import { SmartImage } from "@/components/ui/SmartImage";
import { useStore } from "@/context/StoreContext";
import { PincodeCheckerWidget } from "@/components/ui/PincodeCheckerWidget";
import {
  DELIVERY_SLOTS,
  getTodayISOInIST,
  isSameDayAvailableNow,
} from "@/lib/utils";
import type { BlockedDate, OrderRecord } from "@/types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    appliedCoupon,
    couponDiscount,
    setAppliedCoupon,
    clearCart,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("395007");
  const [area, setArea] = useState("Vesu, Surat");
  const [extraZoneFee, setExtraZoneFee] = useState(0);

  const todayISO = getTodayISOInIST();
  const sameDayOpen = isSameDayAvailableNow();
  const [deliveryDate, setDeliveryDate] = useState(todayISO);
  const [deliverySlot, setDeliverySlot] = useState<string>(DELIVERY_SLOTS[1]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);

  const [giftMessage, setGiftMessage] = useState("");
  const [hidePriceOnInvoice, setHidePriceOnInvoice] = useState(false);
  const [sendAsSurprise, setSendAsSurprise] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    fetch("/api/blocked-dates")
      .then((r) => r.json())
      .then((d) => setBlockedDates(d.blockedDates || []))
      .catch(() => {});
  }, []);

  const baseDeliveryFee =
    subtotal >= BRAND.freeDeliveryThreshold ? 0 : BRAND.deliveryFee;
  const totalDeliveryFee = baseDeliveryFee + extraZoneFee;
  const grandTotal = Math.max(0, subtotal - couponDiscount + totalDeliveryFee);

  const blockedMatch = blockedDates.find((b) => b.date === deliveryDate);
  const cutoffBlocked = deliveryDate === todayISO && !sameDayOpen;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput, subtotal }),
    });
    const data = await res.json();
    if (data.valid) setAppliedCoupon(data.coupon);
    setCouponFeedback(data.message);
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const finalizeOrder = async (razorpayIds?: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
  }) => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        phone,
        email,
        address,
        pincode,
        area,
        deliveryDate,
        deliverySlot,
        giftMessage,
        hidePriceOnInvoice,
        sendAsSurprise,
        paymentMethod,
        razorpayOrderId: razorpayIds?.razorpayOrderId,
        razorpayPaymentId: razorpayIds?.razorpayPaymentId,
        couponCode: appliedCoupon?.code,
        subtotal,
        discount: couponDiscount,
        deliveryFee: totalDeliveryFee,
        total: grandTotal,
        items: cart.map((c) => ({
          productId: c.productId,
          slug: c.slug,
          kind: c.kind,
          name: c.name,
          image: c.image,
          variantId: c.variantId,
          variantLabel: c.variantLabel,
          scentOrStyle: c.scentOrStyle,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
          addons: c.addons,
          messageCard: c.messageCard,
        })),
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Order submission failed");
    const savedOrder = data.order as OrderRecord;
    try {
      sessionStorage.setItem("vp_last_order", JSON.stringify(savedOrder));
    } catch {
      // ignore
    }
    setCompletedOrder(savedOrder);
    clearCart();

    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const waBillMsg = buildOrderWhatsAppMessage(savedOrder, origin);
    setTimeout(() => {
      redirectToWhatsApp(waBillMsg);
    }, 550);
  };

  const hasTableDecor = cart.some((c) => c.kind === "table-decor");
  const tableDecorLocationInvalid = hasTableDecor && !isSuratPincode(pincode);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (tableDecorLocationInvalid) {
      setError(
        "On-site Table Decor is available only in Surat (pincodes starting with 394 or 395). Candles & Bouquets deliver across all of India!"
      );
      return;
    }
    if (blockedMatch) {
      setError(`Selected date is unavailable: ${blockedMatch.reason}`);
      return;
    }
    if (cutoffBlocked) {
      setError(
        `Same-day cut-off (${BRAND.sameDayCutoffHourIST}:00 IST) has passed. Pick tomorrow or later.`
      );
      return;
    }

    setPlacing(true);
    setError(null);

    try {
      if (paymentMethod === "cod") {
        await finalizeOrder();
        return;
      }

      // Razorpay flow
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: grandTotal }),
      });
      const rzpInit = await orderRes.json();
      if (!orderRes.ok) throw new Error(rzpInit.error || "Payment init failed");

      if (rzpInit.demoMode) {
        // Graceful instant demo payment verification when Razorpay keys are blank
        await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ demoMode: true }),
        });
        await finalizeOrder({
          razorpayOrderId: rzpInit.orderId,
          razorpayPaymentId: `pay_demo_${Date.now()}`,
        });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay checkout SDK.");
      }

      const rzp = new window.Razorpay({
        key: rzpInit.keyId,
        amount: rzpInit.amount,
        currency: rzpInit.currency,
        name: BRAND.name,
        description: `Handcrafted Candles & Bouquets (${BRAND.shortCity})`,
        order_id: rzpInit.orderId,
        prefill: {
          name: customerName,
          email,
          contact: phone,
        },
        theme: { color: "#C97A7E" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const vData = await verifyRes.json();
          if (vData.verified) {
            await finalizeOrder({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
            });
          } else {
            setError("Payment signature verification failed.");
          }
          setPlacing(false);
        },
      });

      rzp.open();
      return;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setPlacing(false);
    }
  };

  if (completedOrder) {
    const waConfirmMsg = buildOrderWhatsAppMessage(completedOrder);

    return (
      <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-2xl px-4">
          <div className="rounded-3xl border border-sage-400/40 bg-cream-50 p-6 text-center shadow-card sm:p-10">
            <CheckCircle2 className="mx-auto h-14 w-14 text-sage-600" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-sage-700">
              Order Confirmed · Redirecting to WhatsApp (+91 97146 81606)
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
              Thank you, {completedOrder.customerName}!
            </h1>
            <p className="mt-2 text-sm text-charcoal-700">
              Order ID:{" "}
              <strong className="font-mono text-rose-deep">
                {completedOrder.orderNumber}
              </strong>{" "}
              · Delivery:{" "}
              <strong>
                {completedOrder.deliveryDate} ({completedOrder.deliverySlot})
              </strong>
            </p>

            {/* Full Itemized Bill & Images */}
            <div className="mt-6 space-y-3 rounded-2xl border border-charcoal-900/10 bg-cream-100 p-4 text-left text-xs text-charcoal-700">
              <p className="font-semibold uppercase tracking-wider text-charcoal-900">
                Bill &amp; Ordered Items
              </p>
              <ul className="space-y-2.5">
                {completedOrder.items.map((item, idx) => {
                  const addonSum = item.addons.reduce((s, a) => s + a.price, 0);
                  return (
                    <li
                      key={`${item.productId}-${idx}`}
                      className="flex items-center gap-3 border-b border-charcoal-900/10 pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <SmartImage
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-12 shrink-0 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-charcoal-900">
                          {item.quantity} × {item.name} ({item.variantLabel})
                        </p>
                        {item.scentOrStyle && (
                          <p className="text-[11px] text-charcoal-500">
                            {item.scentOrStyle}
                          </p>
                        )}
                        {item.addons.length > 0 && (
                          <p className="text-[11px] text-sage-700">
                            + {item.addons.map((a) => a.name).join(", ")}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-semibold text-charcoal-900">
                        {formatINR((item.unitPrice + addonSum) * item.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="space-y-1 border-t border-charcoal-900/10 pt-2.5">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatINR(completedOrder.subtotal)}</span>
                </div>
                {completedOrder.discount > 0 && (
                  <div className="flex justify-between text-sage-700">
                    <span>Discount</span>
                    <span>-{formatINR(completedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span>
                    {completedOrder.deliveryFee === 0
                      ? "FREE"
                      : formatINR(completedOrder.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-semibold text-charcoal-900">
                  <span>Total Bill</span>
                  <span>{formatINR(completedOrder.total)}</span>
                </div>
              </div>

              <div className="border-t border-charcoal-900/10 pt-2 space-y-0.5 text-[11px]">
                <p>
                  <strong>Address:</strong> {completedOrder.address},{" "}
                  {completedOrder.area} {completedOrder.pincode}
                </p>
                <p>
                  <strong>Payment:</strong>{" "}
                  {completedOrder.paymentMethod === "razorpay"
                    ? "Paid via Razorpay (UPI / Card)"
                    : "Cash on Delivery"}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a
                href={buildWhatsAppLink(waConfirmMsg)}
                className="inline-flex items-center gap-2 rounded-full bg-sage-600 px-6 py-3 text-xs font-medium text-white hover:bg-sage-700"
              >
                <MessageCircle className="h-4 w-4" />
                Send Full Bill on WhatsApp ({BRAND.phoneDisplayPrimary})
              </a>
              <Link
                href={`/orders?q=${completedOrder.orderNumber}`}
                className="rounded-full bg-charcoal-900 px-6 py-3 text-xs font-medium text-cream-50"
              >
                Track My Order
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-cream-100 pb-24 pt-32 text-center">
        <div className="mx-auto max-w-md px-4">
          <h1 className="font-serif text-3xl text-charcoal-900">
            Your bag is empty
          </h1>
          <p className="mt-2 text-sm text-charcoal-500">
            Add candles or bouquets before checking out.
          </p>
          <Link
            href="/candles"
            className="mt-5 inline-block rounded-full bg-charcoal-900 px-6 py-3 text-xs font-medium text-cream-50"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="heading-section text-charcoal-900">Checkout</h1>
        <p className="mt-1 text-sm text-charcoal-700">
          All-India delivery for Candles &amp; Bouquets · On-site Table Decor in{" "}
          {BRAND.tableDecorCity} only.
        </p>

        <form
          onSubmit={handleCheckout}
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left Form */}
          <div className="space-y-6 lg:col-span-7">
            {/* Recipient Details */}
            <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                1. Recipient &amp; Delivery Address
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Recipient full name *"
                  className="rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp number *"
                  className="rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
              </div>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email for order receipt (optional)"
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
              />

              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Flat / House No., Street, Landmark *"
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
              />

              <div>
                <p className="mb-2 text-xs font-medium text-charcoal-700">
                  Confirm Pincode (Current: {area} · {pincode})
                </p>
                <PincodeCheckerWidget
                  variant="light"
                  onVerified={(pin, foundArea, fee) => {
                    setPincode(pin);
                    setArea(foundArea);
                    setExtraZoneFee(fee);
                  }}
                />
                {tableDecorLocationInvalid && (
                  <p className="mt-2 text-xs font-medium text-rose-deep">
                    Table Decor in your bag requires a Surat pincode (394xxx / 395xxx).
                  </p>
                )}
              </div>
            </div>

            {/* Delivery Date & Slot */}
            <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                2. Date &amp; Time Slot
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-charcoal-700">
                    Delivery Date
                  </label>
                  <input
                    type="date"
                    min={todayISO}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-charcoal-700">
                    Time Slot
                  </label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>
              {blockedMatch && (
                <p className="text-xs font-medium text-rose-deep">
                  {blockedMatch.reason}
                </p>
              )}
              {cutoffBlocked && (
                <p className="text-xs font-medium text-rose-deep">
                  Same-day delivery closes at {BRAND.sameDayCutoffHourIST}:00 IST.
                  Please choose tomorrow or a later date.
                </p>
              )}
            </div>

            {/* Gift Options */}
            <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                3. Gift Options &amp; Message
              </h2>
              <textarea
                rows={2}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Complimentary handwritten gift card message..."
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
              />
              <div className="flex flex-wrap gap-4 text-xs text-charcoal-800">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={hidePriceOnInvoice}
                    onChange={(e) => setHidePriceOnInvoice(e.target.checked)}
                    className="accent-rose-deep"
                  />
                  <EyeOff className="h-3.5 w-3.5 text-rose-deep" />
                  Hide price on invoice
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={sendAsSurprise}
                    onChange={(e) => setSendAsSurprise(e.target.checked)}
                    className="accent-rose-deep"
                  />
                  <Gift className="h-3.5 w-3.5 text-rose-deep" />
                  Send as surprise (don&apos;t reveal sender until delivered)
                </label>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                4. Payment Method
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("razorpay")}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === "razorpay"
                      ? "border-charcoal-900 bg-cream-100 shadow-sm"
                      : "border-charcoal-900/10"
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-rose-deep" />
                  <div>
                    <p className="text-sm font-semibold">
                      Razorpay (UPI, Cards, Netbanking)
                    </p>
                    <p className="text-[11px] text-charcoal-500">
                      GPay, PhonePe, Visa, Mastercard
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === "cod"
                      ? "border-charcoal-900 bg-cream-100 shadow-sm"
                      : "border-charcoal-900/10"
                  }`}
                >
                  <Gift className="h-5 w-5 text-sage-700" />
                  <div>
                    <p className="text-sm font-semibold">Cash on Delivery</p>
                    <p className="text-[11px] text-charcoal-500">
                      Pay via cash or UPI at doorstep
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-card space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                Order Summary
              </h2>

              <ul className="max-h-64 space-y-3 overflow-y-auto pr-1 text-xs">
                {cart.map((item) => {
                  const addonSum = item.addons.reduce((s, a) => s + a.price, 0);
                  return (
                    <li key={item.key} className="flex justify-between gap-2">
                      <div>
                        <p className="font-medium text-charcoal-900">
                          {item.quantity} × {item.name}
                        </p>
                        <p className="text-charcoal-500">{item.variantLabel}</p>
                      </div>
                      <span className="font-medium">
                        {formatINR((item.unitPrice + addonSum) * item.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {/* Coupon Box */}
              <div className="flex gap-2 border-t border-charcoal-900/10 pt-4">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal-500" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon (WARM10 / FIRSTGLOW)"
                    className="w-full rounded-full border border-charcoal-900/15 bg-cream-100 py-2 pl-8 pr-3 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-full border border-charcoal-900/20 px-4 py-2 text-xs font-medium"
                >
                  Apply
                </button>
              </div>
              {couponFeedback && (
                <p className="text-xs text-rose-deep">{couponFeedback}</p>
              )}

              <div className="space-y-2 border-t border-charcoal-900/10 pt-4 text-sm">
                <div className="flex justify-between text-charcoal-700">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-sage-700">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>-{formatINR(couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal-700">
                  <span>Local Delivery ({area})</span>
                  <span>
                    {totalDeliveryFee === 0 ? "FREE" : formatINR(totalDeliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-charcoal-900/10 pt-3 font-serif text-2xl font-semibold text-charcoal-900">
                  <span>Total</span>
                  <span>{formatINR(grandTotal)}</span>
                </div>
              </div>

              {error && <p className="text-xs font-medium text-rose-deep">{error}</p>}

              <button
                type="submit"
                disabled={placing}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-charcoal-900 py-4 text-sm font-medium text-cream-50 transition hover:bg-rose-deep disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                {placing
                  ? "Processing..."
                  : paymentMethod === "razorpay"
                  ? `Pay ${formatINR(grandTotal)} Securely`
                  : `Place COD Order · ${formatINR(grandTotal)}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
