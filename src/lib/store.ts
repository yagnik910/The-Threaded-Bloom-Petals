import {
  ALL_SEED_PRODUCTS,
  SEED_BLOCKED_DATES,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PINCODES,
  SEED_REVIEWS,
} from "@/data/seed";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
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
  VisitorPrivateState,
} from "@/types";

interface InMemoryStore {
  products: Product[];
  reviews: Review[];
  orders: OrderRecord[];
  customRequests: CustomOrderRequest[];
  coupons: Coupon[];
  pincodes: PincodeZone[];
  blockedDates: BlockedDate[];
  visitorStates: Record<string, VisitorPrivateState>;
}

const globalForStore = globalThis as unknown as {
  __velaPetalStore?: InMemoryStore;
};

function getDemoStore(): InMemoryStore {
  if (!globalForStore.__velaPetalStore) {
    globalForStore.__velaPetalStore = {
      products: structuredClone(ALL_SEED_PRODUCTS),
      reviews: structuredClone(SEED_REVIEWS),
      orders: structuredClone(SEED_ORDERS),
      customRequests: [],
      coupons: structuredClone(SEED_COUPONS),
      pincodes: structuredClone(SEED_PINCODES),
      blockedDates: structuredClone(SEED_BLOCKED_DATES),
      visitorStates: {},
    };
  }
  if (!globalForStore.__velaPetalStore.visitorStates) {
    globalForStore.__velaPetalStore.visitorStates = {};
  }
  return globalForStore.__velaPetalStore;
}

// --- Mapping helpers for Supabase snake_case <-> camelCase ---

function mapProductFromDb(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    kind: row.kind as ProductKind,
    category: String(row.category),
    tags: (row.tags as string[]) || [],
    occasions: (row.occasions as Product["occasions"]) || [],
    shortDescription: String(row.short_description || ""),
    description: String(row.description || ""),
    basePrice: Number(row.base_price),
    compareAtPrice: row.compare_at_price ? Number(row.compare_at_price) : undefined,
    images: (row.images as string[]) || [],
    popular: Boolean(row.popular),
    isNew: Boolean(row.is_new),
    inStock: Boolean(row.in_stock),
    variants: (row.variants as Product["variants"]) || [],
    scents: (row.scents as string[]) || undefined,
    colors: (row.colors as string[]) || undefined,
    flowerTypes: (row.flower_types as string[]) || undefined,
    ingredientsOrFlowers: (row.ingredients_or_flowers as string[]) || [],
    burnTimeOrFreshness: String(row.burn_time_or_freshness || ""),
    careTips: (row.care_tips as string[]) || [],
    rating: Number(row.rating || 4.9),
    reviewCount: Number(row.review_count || 0),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function mapProductToDb(p: Product) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    kind: p.kind,
    category: p.category,
    tags: p.tags,
    occasions: p.occasions,
    short_description: p.shortDescription,
    description: p.description,
    base_price: p.basePrice,
    compare_at_price: p.compareAtPrice ?? null,
    images: p.images,
    popular: Boolean(p.popular),
    is_new: Boolean(p.isNew),
    in_stock: p.inStock,
    variants: p.variants,
    scents: p.scents ?? [],
    colors: p.colors ?? [],
    flower_types: p.flowerTypes ?? [],
    ingredients_or_flowers: p.ingredientsOrFlowers,
    burn_time_or_freshness: p.burnTimeOrFreshness,
    care_tips: p.careTips,
    rating: p.rating,
    review_count: p.reviewCount,
    created_at: p.createdAt,
  };
}

// --- PRODUCTS ---

export async function listProducts(kind?: ProductKind): Promise<Product[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      let query = sb.from("products").select("*").order("created_at", { ascending: true });
      if (kind) query = query.eq("kind", kind);
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((r) => mapProductFromDb(r as Record<string, unknown>));
      }
    }
  }
  const items = getDemoStore().products;
  return kind ? items.filter((p) => p.kind === kind) : items;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const all = await listProducts();
  return all.find((p) => p.slug === slug) || null;
}

export async function upsertProduct(product: Product): Promise<Product> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("products").upsert(mapProductToDb(product));
      if (!error) return product;
    }
  }
  const store = getDemoStore();
  const idx = store.products.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    store.products[idx] = product;
  } else {
    store.products.unshift(product);
  }
  return product;
}

export async function deleteProduct(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("products").delete().eq("id", id);
      return;
    }
  }
  const store = getDemoStore();
  store.products = store.products.filter((p) => p.id !== id);
}

// --- REVIEWS ---

export async function listReviews(includeUnapproved = false): Promise<Review[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      let q = sb.from("reviews").select("*").order("created_at", { ascending: false });
      if (!includeUnapproved) q = q.eq("approved", true);
      const { data, error } = await q;
      if (!error && data && data.length > 0) {
        return data.map((r) => ({
          id: String(r.id),
          productSlug: r.product_slug ? String(r.product_slug) : undefined,
          authorName: String(r.author_name),
          city: String(r.city),
          rating: Number(r.rating),
          title: String(r.title),
          comment: String(r.comment),
          photoUrl: r.photo_url ? String(r.photo_url) : undefined,
          occasion: r.occasion ? String(r.occasion) : undefined,
          approved: Boolean(r.approved),
          createdAt: String(r.created_at),
        }));
      }
    }
  }
  const all = getDemoStore().reviews;
  return includeUnapproved ? all : all.filter((r) => r.approved);
}

export async function createReview(review: Review): Promise<Review> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("reviews").insert({
        id: review.id,
        product_slug: review.productSlug ?? null,
        author_name: review.authorName,
        city: review.city,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        photo_url: review.photoUrl ?? null,
        occasion: review.occasion ?? null,
        approved: review.approved,
        created_at: review.createdAt,
      });
      return review;
    }
  }
  getDemoStore().reviews.unshift(review);
  return review;
}

export async function moderateReview(id: string, approved: boolean): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("reviews").update({ approved }).eq("id", id);
      return;
    }
  }
  const target = getDemoStore().reviews.find((r) => r.id === id);
  if (target) target.approved = approved;
}

export async function deleteReview(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("reviews").delete().eq("id", id);
      return;
    }
  }
  const store = getDemoStore();
  store.reviews = store.reviews.filter((r) => r.id !== id);
}

// --- ORDERS ---

export async function listOrders(): Promise<OrderRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        return data.map((o) => ({
          id: String(o.id),
          orderNumber: String(o.order_number),
          visitorId: o.visitor_id ? String(o.visitor_id) : undefined,
          customerName: String(o.customer_name),
          phone: String(o.phone),
          email: o.email ? String(o.email) : undefined,
          address: String(o.address),
          pincode: String(o.pincode),
          area: o.area ? String(o.area) : undefined,
          deliveryDate: String(o.delivery_date),
          deliverySlot: String(o.delivery_slot),
          giftMessage: o.gift_message ? String(o.gift_message) : undefined,
          hidePriceOnInvoice: Boolean(o.hide_price_on_invoice),
          sendAsSurprise: Boolean(o.send_as_surprise),
          paymentMethod: o.payment_method as "razorpay" | "cod",
          paymentStatus: o.payment_status as "paid" | "pending" | "failed",
          razorpayOrderId: o.razorpay_order_id ? String(o.razorpay_order_id) : undefined,
          razorpayPaymentId: o.razorpay_payment_id ? String(o.razorpay_payment_id) : undefined,
          couponCode: o.coupon_code ? String(o.coupon_code) : undefined,
          subtotal: Number(o.subtotal),
          discount: Number(o.discount),
          deliveryFee: Number(o.delivery_fee),
          total: Number(o.total),
          status: o.status as OrderStatus,
          items: (o.items as OrderRecord["items"]) || [],
          createdAt: String(o.created_at),
        }));
      }
    }
  }
  return getDemoStore().orders;
}

export async function findOrdersByVisitorId(
  visitorId: string
): Promise<OrderRecord[]> {
  if (!visitorId) return [];
  const orders = await listOrders();
  return orders.filter((o) => o.visitorId === visitorId);
}

export async function findOrderSecure(
  orderNumber: string,
  phone: string,
  visitorId?: string | null
): Promise<OrderRecord[]> {
  const normOrder = orderNumber.trim().toLowerCase().replace(/\s+/g, "");
  const normPhone = phone.replace(/\D/g, "").slice(-10);
  if (!normOrder) return [];

  const orders = await listOrders();
  return orders.filter((o) => {
    const orderMatch = o.orderNumber.toLowerCase() === normOrder;
    if (!orderMatch) return false;
    // Allow owner session automatically; otherwise require exact 10-digit phone match
    if (visitorId && o.visitorId === visitorId) return true;
    const storedPhone = o.phone.replace(/\D/g, "").slice(-10);
    return Boolean(normPhone.length === 10 && storedPhone === normPhone);
  });
}

export function sanitizeOrderForViewer(
  order: OrderRecord,
  isFullOwnerOrAdmin: boolean
): OrderRecord {
  // Never leak internal visitor session ID to clients
  const publicOrder: OrderRecord = { ...order };
  delete publicOrder.visitorId;
  if (isFullOwnerOrAdmin) {
    return publicOrder;
  }
  const last4 = publicOrder.phone.replace(/\D/g, "").slice(-4);
  return {
    ...publicOrder,
    phone: last4 ? `••••••${last4}` : "Protected",
    email: undefined,
    address: publicOrder.area
      ? `Protected · ${publicOrder.area}`
      : `Protected · Pincode ${publicOrder.pincode}`,
    giftMessage: undefined,
  };
}

export async function createOrder(order: OrderRecord): Promise<OrderRecord> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("orders").insert({
        id: order.id,
        order_number: order.orderNumber,
        visitor_id: order.visitorId ?? null,
        customer_name: order.customerName,
        phone: order.phone,
        email: order.email ?? null,
        address: order.address,
        pincode: order.pincode,
        area: order.area ?? null,
        delivery_date: order.deliveryDate,
        delivery_slot: order.deliverySlot,
        gift_message: order.giftMessage ?? null,
        hide_price_on_invoice: order.hidePriceOnInvoice,
        send_as_surprise: order.sendAsSurprise,
        payment_method: order.paymentMethod,
        payment_status: order.paymentStatus,
        razorpay_order_id: order.razorpayOrderId ?? null,
        razorpay_payment_id: order.razorpayPaymentId ?? null,
        coupon_code: order.couponCode ?? null,
        subtotal: order.subtotal,
        discount: order.discount,
        delivery_fee: order.deliveryFee,
        total: order.total,
        status: order.status,
        items: order.items,
        created_at: order.createdAt,
      });
      return order;
    }
  }
  getDemoStore().orders.unshift(order);
  return order;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("orders").update({ status }).eq("id", id);
      return;
    }
  }
  const target = getDemoStore().orders.find((o) => o.id === id);
  if (target) target.status = status;
}

// --- CUSTOM REQUESTS ---

export async function listCustomRequests(): Promise<CustomOrderRequest[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("custom_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        return data.map((c) => ({
          id: String(c.id),
          name: String(c.name),
          phone: String(c.phone),
          occasion: String(c.occasion),
          productType: c.product_type as CustomOrderRequest["productType"],
          budget: String(c.budget),
          deliveryDate: String(c.delivery_date),
          scent: c.scent ? String(c.scent) : undefined,
          color: c.color ? String(c.color) : undefined,
          jarStyle: c.jar_style ? String(c.jar_style) : undefined,
          labelText: c.label_text ? String(c.label_text) : undefined,
          flowers: c.flowers ? String(c.flowers) : undefined,
          referenceImageUrl: c.reference_image_url ? String(c.reference_image_url) : undefined,
          notes: c.notes ? String(c.notes) : undefined,
          status: c.status as CustomOrderRequest["status"],
          createdAt: String(c.created_at),
        }));
      }
    }
  }
  return getDemoStore().customRequests;
}

export async function createCustomRequest(req: CustomOrderRequest): Promise<CustomOrderRequest> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("custom_requests").insert({
        id: req.id,
        name: req.name,
        phone: req.phone,
        occasion: req.occasion,
        product_type: req.productType,
        budget: req.budget,
        delivery_date: req.deliveryDate,
        scent: req.scent ?? null,
        color: req.color ?? null,
        jar_style: req.jarStyle ?? null,
        label_text: req.labelText ?? null,
        flowers: req.flowers ?? null,
        reference_image_url: req.referenceImageUrl ?? null,
        notes: req.notes ?? null,
        status: req.status,
        created_at: req.createdAt,
      });
      return req;
    }
  }
  getDemoStore().customRequests.unshift(req);
  return req;
}

export async function updateCustomRequestStatus(
  id: string,
  status: CustomOrderRequest["status"]
): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("custom_requests").update({ status }).eq("id", id);
      return;
    }
  }
  const target = getDemoStore().customRequests.find((c) => c.id === id);
  if (target) target.status = status;
}

// --- PINCODES ---

export async function listPincodes(includeInactive = false): Promise<PincodeZone[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      let q = sb.from("pincodes").select("*");
      if (!includeInactive) q = q.eq("active", true);
      const { data, error } = await q;
      if (!error && data && data.length > 0) {
        return data.map((p) => ({
          pincode: String(p.pincode),
          area: String(p.area),
          city: String(p.city),
          distanceKm: Number(p.distance_km),
          sameDayEligible: Boolean(p.same_day_eligible),
          extraFee: Number(p.extra_fee),
          active: Boolean(p.active),
        }));
      }
    }
  }
  const all = getDemoStore().pincodes;
  return includeInactive ? all : all.filter((p) => p.active);
}

export async function upsertPincode(zone: PincodeZone): Promise<PincodeZone> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("pincodes").upsert({
        pincode: zone.pincode,
        area: zone.area,
        city: zone.city,
        distance_km: zone.distanceKm,
        same_day_eligible: zone.sameDayEligible,
        extra_fee: zone.extraFee,
        active: zone.active,
      });
      return zone;
    }
  }
  const store = getDemoStore();
  const idx = store.pincodes.findIndex((p) => p.pincode === zone.pincode);
  if (idx >= 0) store.pincodes[idx] = zone;
  else store.pincodes.push(zone);
  return zone;
}

export async function deletePincode(pincode: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("pincodes").delete().eq("pincode", pincode);
      return;
    }
  }
  const store = getDemoStore();
  store.pincodes = store.pincodes.filter((p) => p.pincode !== pincode);
}

// --- COUPONS ---

export async function listCoupons(includeInactive = false): Promise<Coupon[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      let q = sb.from("coupons").select("*");
      if (!includeInactive) q = q.eq("active", true);
      const { data, error } = await q;
      if (!error && data && data.length > 0) {
        return data.map((c) => ({
          code: String(c.code),
          discountType: c.discount_type as "percent" | "flat",
          value: Number(c.value),
          minOrder: Number(c.min_order),
          description: String(c.description),
          active: Boolean(c.active),
        }));
      }
    }
  }
  const all = getDemoStore().coupons;
  return includeInactive ? all : all.filter((c) => c.active);
}

export async function upsertCoupon(coupon: Coupon): Promise<Coupon> {
  const normalized = { ...coupon, code: coupon.code.trim().toUpperCase() };
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("coupons").upsert({
        code: normalized.code,
        discount_type: normalized.discountType,
        value: normalized.value,
        min_order: normalized.minOrder,
        description: normalized.description,
        active: normalized.active,
      });
      return normalized;
    }
  }
  const store = getDemoStore();
  const idx = store.coupons.findIndex((c) => c.code === normalized.code);
  if (idx >= 0) store.coupons[idx] = normalized;
  else store.coupons.push(normalized);
  return normalized;
}

export async function deleteCoupon(code: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("coupons").delete().eq("code", code);
      return;
    }
  }
  const store = getDemoStore();
  store.coupons = store.coupons.filter((c) => c.code !== code);
}

export async function findCustomRequestsByVisitorId(
  visitorId: string
): Promise<CustomOrderRequest[]> {
  if (!visitorId) return [];
  const all = await listCustomRequests();
  return all
    .filter((r) => r.visitorId === visitorId)
    .map((r) => {
      const clean: CustomOrderRequest = { ...r };
      delete clean.visitorId;
      return clean;
    });
}

// --- PRIVATE PER-VISITOR BAG / WISHLIST / COUPON STATE ---

export async function getVisitorPrivateState(
  visitorId: string
): Promise<VisitorPrivateState | null> {
  if (!visitorId) return null;
  if (isSupabaseConfigured()) {
    try {
      const sb = getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from("visitor_states")
          .select("*")
          .eq("visitor_id", visitorId)
          .maybeSingle();
        if (!error && data) {
          return {
            cart: Array.isArray(data.cart) ? (data.cart as VisitorPrivateState["cart"]) : [],
            wishlist: Array.isArray(data.wishlist) ? (data.wishlist as string[]) : [],
            appliedCoupon: (data.applied_coupon as Coupon | null) ?? null,
            welcomeSeen: Boolean(data.welcome_seen),
            visitCount: Number(data.visit_count || 1),
            firstGlowUsed: Boolean(data.first_glow_used),
            updatedAt: String(data.updated_at || new Date().toISOString()),
          };
        }
      }
    } catch {
      // Optional table; fall back to memory store cleanly
    }
  }
  return getDemoStore().visitorStates[visitorId] ?? null;
}

export async function saveVisitorPrivateState(
  visitorId: string,
  patch: Partial<Omit<VisitorPrivateState, "updatedAt">>
): Promise<VisitorPrivateState> {
  const existing = await getVisitorPrivateState(visitorId);
  const next: VisitorPrivateState = {
    cart: patch.cart ?? existing?.cart ?? [],
    wishlist: patch.wishlist ?? existing?.wishlist ?? [],
    appliedCoupon:
      patch.appliedCoupon !== undefined
        ? patch.appliedCoupon
        : existing?.appliedCoupon ?? null,
    welcomeSeen:
      patch.welcomeSeen !== undefined
        ? patch.welcomeSeen
        : existing?.welcomeSeen ?? false,
    visitCount: patch.visitCount ?? existing?.visitCount ?? 1,
    firstGlowUsed:
      patch.firstGlowUsed !== undefined
        ? patch.firstGlowUsed
        : existing?.firstGlowUsed ?? false,
    updatedAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    try {
      const sb = getSupabaseAdmin();
      if (sb) {
        await sb.from("visitor_states").upsert({
          visitor_id: visitorId,
          cart: next.cart,
          wishlist: next.wishlist,
          applied_coupon: next.appliedCoupon,
          welcome_seen: next.welcomeSeen,
          visit_count: next.visitCount ?? 1,
          first_glow_used: next.firstGlowUsed ?? false,
          updated_at: next.updatedAt,
        });
      }
    } catch {
      // Graceful fallback
    }
  }

  getDemoStore().visitorStates[visitorId] = next;
  return next;
}

// --- BLOCKED DATES ---

export async function listBlockedDates(): Promise<BlockedDate[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("blocked_dates").select("*");
      if (!error && data) {
        return data.map((d) => ({
          date: String(d.date),
          reason: String(d.reason),
        }));
      }
    }
  }
  return getDemoStore().blockedDates;
}

export async function addBlockedDate(entry: BlockedDate): Promise<BlockedDate> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("blocked_dates").upsert(entry);
      return entry;
    }
  }
  const store = getDemoStore();
  const idx = store.blockedDates.findIndex((b) => b.date === entry.date);
  if (idx >= 0) store.blockedDates[idx] = entry;
  else store.blockedDates.push(entry);
  return entry;
}

export async function removeBlockedDate(date: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("blocked_dates").delete().eq("date", date);
      return;
    }
  }
  const store = getDemoStore();
  store.blockedDates = store.blockedDates.filter((b) => b.date !== date);
}
