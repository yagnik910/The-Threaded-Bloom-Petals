"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CalendarOff,
  Check,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { formatINR } from "@/config/brand";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { slugify } from "@/lib/utils";
import type {
  BlockedDate,
  Coupon,
  CustomOrderRequest,
  OrderRecord,
  OrderStatus,
  PincodeZone,
  Product,
  ProductKind,
  Review,
} from "@/types";

type AdminTab =
  | "products"
  | "orders"
  | "custom"
  | "reviews"
  | "coupons"
  | "delivery";

export function AdminDashboardClient({
  initiallyAuthenticated,
}: {
  initiallyAuthenticated: boolean;
}) {
  const [authed, setAuthed] = useState(initiallyAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<AdminTab>("products");

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomOrderRequest[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [pincodes, setPincodes] = useState<PincodeZone[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(false);

  // New / Edit Product form
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState("");
  const [pKind, setPKind] = useState<ProductKind>("candle");
  const [pCategory, setPCategory] = useState("Scented");
  const [pBasePrice, setPBasePrice] = useState("599");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pImage, setPImage] = useState("");
  const [pPopular, setPPopular] = useState(true);
  const [pInStock, setPInStock] = useState(true);
  const [pVariantLabel, setPVariantLabel] = useState("200g");
  const [pVariantPrice, setPVariantPrice] = useState("799");
  const [uploadingImg, setUploadingImg] = useState(false);

  // Coupon form
  const [cCode, setCCode] = useState("");
  const [cType, setCType] = useState<"percent" | "flat">("percent");
  const [cVal, setCVal] = useState("10");
  const [cMin, setCMin] = useState("999");

  // Pincode form
  const [pinCode, setPinCode] = useState("");
  const [pinArea, setPinArea] = useState("");
  const [pinFee, setPinFee] = useState("0");

  // Blocked date form
  const [blkDate, setBlkDate] = useState("");
  const [blkReason, setBlkReason] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [prodR, ordR, custR, revR, coupR, pinR, blkR] = await Promise.all([
        fetch("/api/products").then((r) => r.json()),
        fetch("/api/orders").then((r) => r.json()),
        fetch("/api/custom-orders").then((r) => r.json()),
        fetch("/api/reviews?all=true").then((r) => r.json()),
        fetch("/api/coupons?all=true").then((r) => r.json()),
        fetch("/api/pincodes/check?all=true").then((r) => r.json()),
        fetch("/api/blocked-dates").then((r) => r.json()),
      ]);
      setProducts(prodR.products || []);
      setOrders(ordR.orders || []);
      setCustomRequests(custR.requests || []);
      setReviews(revR.reviews || []);
      setCoupons(coupR.coupons || []);
      setPincodes(pinR.zones || []);
      setBlockedDates(blkR.blockedDates || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) loadAll();
  }, [authed, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthed(true);
    } else {
      const data = await res.json();
      setAuthError(data.error || "Invalid password");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthed(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await uploadToCloudinary(file);
      setPImage(url);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = products.find((p) => p.id === editingProductId);
    const id = editingProductId || `${pKind.slice(0, 3)}-${Date.now()}`;
    const priceNum = Number(pBasePrice) || 499;
    const vPriceNum = Number(pVariantPrice) || priceNum;

    const payload: Partial<Product> = {
      id,
      slug: existing?.slug || slugify(pName),
      name: pName,
      kind: pKind,
      category: pCategory,
      shortDescription: pShortDesc,
      description: existing?.description || pShortDesc,
      basePrice: priceNum,
      images: pImage
        ? [pImage, ...(existing?.images.slice(1) || [])]
        : existing?.images || [
            pKind === "candle"
              ? "/images/candles/real-vanilla.jpg"
              : pKind === "table-decor"
              ? "/images/table-decor/real-candlelit-table.jpg"
              : "/images/bouquets/real-red-roses.jpg",
          ],
      popular: pPopular,
      inStock: pInStock,
      variants: existing?.variants || [
        { id: `${id}-v1`, label: pKind === "candle" ? "100g" : "Small", price: priceNum, stock: 20 },
        { id: `${id}-v2`, label: pVariantLabel, price: vPriceNum, stock: 15 },
      ],
    };

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditingProductId(null);
      setPName("");
      setPShortDesc("");
      setPImage("");
      await loadAll();
    }
  };

  const toggleProductFlag = async (
    product: Product,
    field: "popular" | "inStock"
  ) => {
    const updated = { ...product, [field]: !product[field] };
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
  };

  const handleDeleteProduct = async (id: string) => {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPKind(p.kind);
    setPCategory(p.category);
    setPBasePrice(String(p.basePrice));
    setPShortDesc(p.shortDescription);
    setPImage(p.images[0] || "");
    setPPopular(Boolean(p.popular));
    setPInStock(p.inStock);
  };

  if (!authed) {
    return (
      <div className="flex min-h-[82vh] items-center justify-center bg-cream-100 px-4 pt-24">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-3xl border border-charcoal-900/10 bg-cream-50 p-8 shadow-card"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush-100 text-rose-deep">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-center font-serif text-3xl font-semibold text-charcoal-900">
            Studio Admin
          </h1>
          <p className="mt-1 text-center text-xs text-charcoal-500">
            Enter your studio password to manage products, orders &amp; pincodes.
          </p>

          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="mt-6 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-3 text-sm"
          />
          {authError && (
            <p className="mt-2 text-xs font-medium text-rose-deep">{authError}</p>
          )}
          <button
            type="submit"
            className="mt-4 w-full rounded-full bg-charcoal-900 py-3 text-sm font-medium text-cream-50 hover:bg-rose-deep"
          >
            Unlock Dashboard
          </button>
          <p className="mt-4 text-center text-[11px] text-charcoal-500">
            Configured via <code className="font-mono">ADMIN_PASSWORD</code> env var.
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-charcoal-900/10 pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-rose-deep">
              Studio Operations
            </p>
            <h1 className="font-serif text-4xl font-semibold text-charcoal-900">
              Admin Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-900/15 bg-cream-50 px-4 py-2 text-xs font-medium hover:text-rose-deep"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: "products", label: `Products (${products.length})`, icon: Sparkles },
            { id: "orders", label: `Orders (${orders.length})`, icon: Package },
            { id: "custom", label: `Custom Briefs (${customRequests.length})`, icon: MessageSquare },
            { id: "reviews", label: `Reviews (${reviews.length})`, icon: Check },
            { id: "coupons", label: `Coupons (${coupons.length})`, icon: Tag },
            { id: "delivery", label: "Pincodes & Dates", icon: MapPin },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
                  tab === t.id
                    ? "bg-charcoal-900 text-cream-50"
                    : "border border-charcoal-900/15 bg-cream-50 text-charcoal-800"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading && (
          <p className="mt-4 text-xs text-charcoal-500">Syncing studio data...</p>
        )}

        {/* TAB 1: PRODUCTS */}
        {tab === "products" && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveProduct}
              className="space-y-4 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft lg:col-span-4 h-fit"
            >
              <h2 className="font-serif text-2xl font-semibold">
                {editingProductId ? "Edit Product" : "Add Product"}
              </h2>

              <input
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Product name"
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2 text-sm"
              />

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={pKind}
                  onChange={(e) => setPKind(e.target.value as ProductKind)}
                  className="rounded-xl border border-charcoal-900/15 bg-cream-100 px-3 py-2 text-xs"
                >
                  <option value="candle">Candle</option>
                  <option value="bouquet">Bouquet</option>
                  <option value="combo">Combo</option>
                  <option value="table-decor">Table Decor</option>
                </select>
                <input
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  placeholder="Category (e.g. Scented)"
                  className="rounded-xl border border-charcoal-900/15 bg-cream-100 px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="number"
                  value={pBasePrice}
                  onChange={(e) => setPBasePrice(e.target.value)}
                  placeholder="Base ₹"
                  className="rounded-xl border border-charcoal-900/15 bg-cream-100 px-3 py-2 text-xs"
                />
                <input
                  value={pVariantLabel}
                  onChange={(e) => setPVariantLabel(e.target.value)}
                  placeholder="2nd Variant (e.g. 200g)"
                  className="rounded-xl border border-charcoal-900/15 bg-cream-100 px-3 py-2 text-xs"
                />
              </div>

              <input
                type="number"
                value={pVariantPrice}
                onChange={(e) => setPVariantPrice(e.target.value)}
                placeholder="2nd Variant price ₹"
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3 py-2 text-xs"
              />

              <textarea
                rows={2}
                value={pShortDesc}
                onChange={(e) => setPShortDesc(e.target.value)}
                placeholder="Short editorial description"
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2 text-xs"
              />

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-charcoal-900/20 bg-cream-100 p-3 text-xs">
                <Upload className="h-3.5 w-3.5 text-rose-deep" />
                {uploadingImg
                  ? "Uploading..."
                  : pImage
                  ? "Image ready ✓"
                  : "Upload Image (Cloudinary)"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              <div className="flex gap-4 text-xs">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={pPopular}
                    onChange={(e) => setPPopular(e.target.checked)}
                  />
                  Mark Popular
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={pInStock}
                    onChange={(e) => setPInStock(e.target.checked)}
                  />
                  In Stock
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-charcoal-900 py-2.5 text-xs font-medium text-cream-50 hover:bg-rose-deep"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {editingProductId ? "Update Product" : "Save Product"}
                </button>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={() => setEditingProductId(null)}
                    className="rounded-full border px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3 lg:col-span-8">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-charcoal-900/10 bg-cream-50 p-4"
                >
                  <div>
                    <p className="font-serif text-lg font-semibold">
                      {p.name}{" "}
                      <span className="ml-2 rounded-full bg-cream-200 px-2 py-0.5 font-sans text-[10px] uppercase">
                        {p.kind}
                      </span>
                    </p>
                    <p className="text-xs text-charcoal-500">
                      from {formatINR(p.basePrice)} · {p.variants.length} variants
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleProductFlag(p, "popular")}
                      className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                        p.popular
                          ? "bg-gold-200 text-charcoal-900"
                          : "border border-charcoal-900/15 text-charcoal-500"
                      }`}
                    >
                      {p.popular ? "★ Popular" : "Mark Popular"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleProductFlag(p, "inStock")}
                      className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                        p.inStock
                          ? "bg-sage-100 text-sage-700"
                          : "bg-blush-200 text-rose-deep"
                      }`}
                    >
                      {p.inStock ? "In Stock" : "Out of Stock"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditProduct(p)}
                      className="rounded-full border border-charcoal-900/15 px-3 py-1 text-[11px]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id)}
                      aria-label={`Delete ${p.name}`}
                      className="p-1.5 text-charcoal-400 hover:text-rose-deep"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS */}
        {tab === "orders" && (
          <div className="mt-8 space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-charcoal-900/10 bg-cream-50 p-5"
              >
                <div className="space-y-1">
                  <p className="font-mono text-sm font-semibold text-rose-deep">
                    {ord.orderNumber} · {formatINR(ord.total)}
                  </p>
                  <p className="text-sm font-medium text-charcoal-900">
                    {ord.customerName} ({ord.phone})
                  </p>
                  <p className="text-xs text-charcoal-500">
                    {ord.address}, {ord.pincode} · {ord.deliveryDate} (
                    {ord.deliverySlot})
                  </p>
                  <p className="text-xs text-charcoal-700">
                    {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                  </p>
                </div>

                <select
                  value={ord.status}
                  onChange={async (e) => {
                    const status = e.target.value as OrderStatus;
                    await fetch("/api/orders", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: ord.id, status }),
                    });
                    setOrders((prev) =>
                      prev.map((o) => (o.id === ord.id ? { ...o, status } : o))
                    );
                  }}
                  className="rounded-full border border-charcoal-900/20 bg-cream-100 px-4 py-2 text-xs font-medium"
                >
                  <option value="Received">Received</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Out for delivery">Out for delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: CUSTOM REQUESTS */}
        {tab === "custom" && (
          <div className="mt-8 space-y-4">
            {customRequests.length === 0 ? (
              <p className="rounded-2xl bg-cream-50 p-8 text-center text-sm text-charcoal-500">
                No custom requests submitted yet.
              </p>
            ) : (
              customRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-charcoal-900/10 bg-cream-50 p-5"
                >
                  <div className="space-y-1 text-xs">
                    <p className="font-serif text-lg font-semibold text-charcoal-900">
                      {req.name} · {req.phone}
                    </p>
                    <p className="text-charcoal-700">
                      {req.productType} for <strong>{req.occasion}</strong> · Budget{" "}
                      {req.budget} · Date {req.deliveryDate}
                    </p>
                    <p className="text-charcoal-500">
                      Label: &ldquo;{req.labelText || "None"}&rdquo; · {req.notes}
                    </p>
                  </div>
                  <select
                    value={req.status}
                    onChange={async (e) => {
                      const status = e.target.value as CustomOrderRequest["status"];
                      await fetch("/api/custom-orders", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: req.id, status }),
                      });
                      setCustomRequests((prev) =>
                        prev.map((c) => (c.id === req.id ? { ...c, status } : c))
                      );
                    }}
                    className="rounded-full border border-charcoal-900/20 bg-cream-100 px-3.5 py-2 text-xs"
                  >
                    <option>New</option>
                    <option>Quoted</option>
                    <option>Confirmed</option>
                    <option>Completed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: REVIEWS */}
        {tab === "reviews" && (
          <div className="mt-8 space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-charcoal-900/10 bg-cream-50 p-5"
              >
                <div>
                  <p className="font-serif text-lg font-semibold">
                    {rev.title} ({rev.rating}★)
                  </p>
                  <p className="text-xs text-charcoal-700">{rev.comment}</p>
                  <p className="mt-1 text-[11px] text-charcoal-500">
                    {rev.authorName} · {rev.city}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/reviews/${rev.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ approved: !rev.approved }),
                      });
                      setReviews((prev) =>
                        prev.map((r) =>
                          r.id === rev.id ? { ...r, approved: !r.approved } : r
                        )
                      );
                    }}
                    className={`rounded-full px-3 py-1 text-xs ${
                      rev.approved
                        ? "bg-sage-100 text-sage-700"
                        : "bg-blush-200 text-rose-deep"
                    }`}
                  >
                    {rev.approved ? "Approved" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/reviews/${rev.id}`, { method: "DELETE" });
                      setReviews((prev) => prev.filter((r) => r.id !== rev.id));
                    }}
                    className="p-1.5 text-charcoal-400 hover:text-rose-deep"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: COUPONS */}
        {tab === "coupons" && (
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch("/api/coupons", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    code: cCode,
                    discountType: cType,
                    value: Number(cVal),
                    minOrder: Number(cMin),
                    description: `${cVal}${cType === "percent" ? "%" : "₹"} off`,
                    active: true,
                  }),
                });
                setCCode("");
                loadAll();
              }}
              className="space-y-3 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 md:col-span-4 h-fit"
            >
              <h2 className="font-serif text-2xl font-semibold">Add Coupon</h2>
              <input
                required
                value={cCode}
                onChange={(e) => setCCode(e.target.value.toUpperCase())}
                placeholder="Code (e.g. DIWALI20)"
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2 text-sm"
              />
              <select
                value={cType}
                onChange={(e) => setCType(e.target.value as "percent" | "flat")}
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2 text-xs"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
              <input
                type="number"
                value={cVal}
                onChange={(e) => setCVal(e.target.value)}
                placeholder="Discount value"
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2 text-xs"
              />
              <input
                type="number"
                value={cMin}
                onChange={(e) => setCMin(e.target.value)}
                placeholder="Min order ₹"
                className="w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-charcoal-900 py-2.5 text-xs font-medium text-cream-50"
              >
                Save Coupon
              </button>
            </form>

            <div className="space-y-3 md:col-span-8">
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className="flex items-center justify-between rounded-2xl border border-charcoal-900/10 bg-cream-50 p-4"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-rose-deep">
                      {c.code}
                    </p>
                    <p className="text-xs text-charcoal-700">
                      {c.description} · Min order {formatINR(c.minOrder)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/coupons?code=${c.code}`, {
                        method: "DELETE",
                      });
                      setCoupons((prev) => prev.filter((x) => x.code !== c.code));
                    }}
                    className="p-1.5 text-charcoal-400 hover:text-rose-deep"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: PINCODES & BLOCKED DATES */}
        {tab === "delivery" && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Pincodes */}
            <div className="space-y-4 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6">
              <h2 className="font-serif text-2xl font-semibold">
                Serviceable Pincodes
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch("/api/pincodes/check", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      pincode: pinCode,
                      area: pinArea,
                      extraFee: Number(pinFee || 0),
                    }),
                  });
                  setPinCode("");
                  setPinArea("");
                  loadAll();
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="Pincode"
                  className="w-28 rounded-xl border bg-cream-100 px-3 py-2 text-xs"
                />
                <input
                  required
                  value={pinArea}
                  onChange={(e) => setPinArea(e.target.value)}
                  placeholder="Area name"
                  className="flex-1 rounded-xl border bg-cream-100 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  value={pinFee}
                  onChange={(e) => setPinFee(e.target.value)}
                  placeholder="Extra ₹"
                  className="w-20 rounded-xl border bg-cream-100 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-full bg-charcoal-900 px-4 py-2 text-xs text-cream-50"
                >
                  Add
                </button>
              </form>

              <div className="max-h-72 space-y-2 overflow-y-auto text-xs">
                {pincodes.map((z) => (
                  <div
                    key={z.pincode}
                    className="flex items-center justify-between rounded-xl bg-cream-100 px-3 py-2"
                  >
                    <span>
                      <strong>{z.pincode}</strong> · {z.area} (Extra ₹{z.extraFee})
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/pincodes/check?pincode=${z.pincode}`, {
                          method: "DELETE",
                        });
                        setPincodes((prev) =>
                          prev.filter((p) => p.pincode !== z.pincode)
                        );
                      }}
                      className="text-charcoal-400 hover:text-rose-deep"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Blocked Dates */}
            <div className="space-y-4 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold">
                <CalendarOff className="h-5 w-5 text-rose-deep" />
                Blocked Delivery Dates
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch("/api/blocked-dates", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ date: blkDate, reason: blkReason }),
                  });
                  setBlkDate("");
                  setBlkReason("");
                  loadAll();
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  required
                  type="date"
                  value={blkDate}
                  onChange={(e) => setBlkDate(e.target.value)}
                  className="rounded-xl border bg-cream-100 px-3 py-2 text-xs"
                />
                <input
                  required
                  value={blkReason}
                  onChange={(e) => setBlkReason(e.target.value)}
                  placeholder="Reason (e.g. Holiday / Full)"
                  className="flex-1 rounded-xl border bg-cream-100 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-full bg-charcoal-900 px-4 py-2 text-xs text-cream-50"
                >
                  Block
                </button>
              </form>

              <div className="space-y-2 text-xs">
                {blockedDates.map((b) => (
                  <div
                    key={b.date}
                    className="flex items-center justify-between rounded-xl bg-cream-100 px-3 py-2"
                  >
                    <span>
                      <strong>{b.date}</strong> — {b.reason}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/blocked-dates?date=${b.date}`, {
                          method: "DELETE",
                        });
                        setBlockedDates((prev) =>
                          prev.filter((d) => d.date !== b.date)
                        );
                      }}
                      className="text-charcoal-400 hover:text-rose-deep"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
