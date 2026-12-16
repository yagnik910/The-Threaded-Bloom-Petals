"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Lock, Package, Search, Truck } from "lucide-react";
import { formatINR } from "@/config/brand";
import type { OrderRecord, OrderStatus } from "@/types";

const STEPS: OrderStatus[] = [
  "Received",
  "Preparing",
  "Out for delivery",
  "Delivered",
];

export default function OrdersTrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [results, setResults] = useState<OrderRecord[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  // Automatically load only the current visitor's own private orders from this browser session
  useEffect(() => {
    fetch("/api/orders?mine=true")
      .then((r) => r.json())
      .then((d) => setMyOrders(d.orders || []))
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) {
      setOrderNumber(q);
      fetch(`/api/orders?orderNumber=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((d) => {
          setResults(d.orders || []);
          setSearched(true);
        })
        .catch(() => {});
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders?orderNumber=${encodeURIComponent(
          orderNumber.trim()
        )}&phone=${encodeURIComponent(phone.trim())}`
      );
      const data = await res.json();
      setResults(data.orders || []);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const displayedOrders = searched ? results : myOrders;

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            <Lock className="h-3.5 w-3.5" />
            Privacy-Protected Order Tracking
          </p>
          <h1 className="heading-section mt-2 text-charcoal-900">
            Track My Order
          </h1>
          <p className="mt-2 text-sm text-charcoal-700">
            Your orders placed from this device appear automatically below. To look up
            an order from another device, verify both your Order ID and phone number.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid grid-cols-1 gap-2.5 rounded-3xl border border-charcoal-900/15 bg-cream-50 p-3 shadow-soft sm:grid-cols-12"
        >
          <div className="relative sm:col-span-5">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />
            <input
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Order ID (e.g. VP-2026-XXXX)"
              className="w-full rounded-full border border-charcoal-900/10 bg-cream-100 py-2.5 pl-10 pr-4 text-sm focus:outline-none"
            />
          </div>
          <div className="sm:col-span-5">
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number used at checkout"
              className="w-full rounded-full border border-charcoal-900/10 bg-cream-100 px-4 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-2 rounded-full bg-charcoal-900 px-5 py-2.5 text-xs font-medium text-cream-50 hover:bg-rose-deep"
          >
            {loading ? "..." : "Verify"}
          </button>
        </form>

        {searched && results.length === 0 && (
          <div className="mt-8 rounded-3xl border border-dashed border-charcoal-900/20 bg-cream-50 p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-charcoal-300" />
            <p className="mt-3 font-serif text-2xl text-charcoal-900">
              No verified matching order found
            </p>
            <p className="mt-1 text-xs text-charcoal-500">
              For your privacy, both the Order ID and matching phone number must match.
            </p>
          </div>
        )}

        {!searched && myOrders.length === 0 && (
          <div className="mt-8 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-10 text-center shadow-soft">
            <Lock className="mx-auto h-8 w-8 text-rose-dusty" />
            <p className="mt-3 font-serif text-2xl text-charcoal-900">
              Your private order history is empty
            </p>
            <p className="mt-1 text-xs text-charcoal-500">
              Only orders placed from your private session are shown automatically—other
              visitors&apos; details are never visible here.
            </p>
          </div>
        )}

        <div className="mt-8 space-y-6">
          {displayedOrders.map((order) => {
            const activeIdx = STEPS.indexOf(order.status);
            return (
              <div
                key={order.id}
                className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-card sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal-900/10 pb-4">
                  <div>
                    <p className="font-mono text-sm font-semibold text-rose-deep">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-charcoal-500">
                      For {order.customerName} · {order.deliveryDate} (
                      {order.deliverySlot})
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-3.5 py-1 text-xs font-semibold text-sage-700">
                    <Truck className="h-3.5 w-3.5" />
                    {order.status}
                  </span>
                </div>

                {/* 4-Step Progress Bar */}
                <div className="mt-6 grid grid-cols-4 gap-2">
                  {STEPS.map((step, idx) => {
                    const done = idx <= activeIdx;
                    return (
                      <div key={step} className="text-center">
                        <div
                          className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs ${
                            done
                              ? "bg-sage-600 text-white"
                              : "bg-cream-200 text-charcoal-500"
                          }`}
                        >
                          {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                        </div>
                        <p
                          className={`mt-2 text-[11px] ${
                            done ? "font-semibold text-charcoal-900" : "text-charcoal-500"
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 border-t border-charcoal-900/10 pt-4 text-xs text-charcoal-700 space-y-1">
                  <p>
                    <strong>Items:</strong>{" "}
                    {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                  </p>
                  <p>
                    <strong>Total:</strong> {formatINR(order.total)} (
                    {order.paymentMethod.toUpperCase()} · {order.paymentStatus})
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
