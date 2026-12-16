"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { BRAND } from "@/config/brand";
import type { AddonOption, CartItem, Coupon, Product } from "@/types";

interface FlyingPayload {
  id: number;
  image: string;
  x: number;
  y: number;
}

interface PetalBurstPayload {
  id: number;
  x: number;
  y: number;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  freeDeliveryProgress: number;
  amountToFreeDelivery: number;
  wishlist: string[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  appliedCoupon: Coupon | null;
  couponDiscount: number;
  setAppliedCoupon: (coupon: Coupon | null) => void;
  isFirstTimeVisitor: boolean;
  visitorLoaded: boolean;
  addToCart: (
    item: Omit<CartItem, "key">,
    options?: {
      openDrawer?: boolean;
      sourceEl?: HTMLElement | null;
      triggerPetalBurst?: boolean;
    }
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  flyingItems: FlyingPayload[];
  petalBursts: PetalBurstPayload[];
  cartBounceKey: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

interface VisitorStatePayload {
  isFirstTimeVisitor?: boolean;
  isNewVisitor?: boolean;
  clientScope?: string;
  state?: {
    cart?: CartItem[];
    wishlist?: string[];
    appliedCoupon?: Coupon | null;
  } | null;
}

declare global {
  interface Window {
    __vpDocumentVisitPromise?: Promise<VisitorStatePayload | null>;
  }
}

const LEGACY_CART_KEY = "vp_cart_v1";
const LEGACY_WISHLIST_KEY = "vp_wishlist_v1";
const LEGACY_COUPON_KEY = "vp_coupon_v1";

function getOncePerDocumentVisit(): Promise<VisitorStatePayload | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!window.__vpDocumentVisitPromise) {
    window.__vpDocumentVisitPromise = fetch("/api/visitor/state?visit=1", {
      cache: "no-store",
    })
      .then((res) => (res.ok ? (res.json() as Promise<VisitorStatePayload>) : null))
      .catch(() => null);
  }
  return window.__vpDocumentVisitPromise;
}

function scopedKey(base: string, scope: string): string {
  return `${base}_${scope}`;
}

function buildCartKey(
  productId: string,
  variantId: string,
  scentOrStyle?: string,
  addons?: AddonOption[],
  messageCard?: string
): string {
  const addonIds = (addons || [])
    .map((a) => a.id)
    .sort()
    .join(",");
  return `${productId}__${variantId}__${scentOrStyle || ""}__${addonIds}__${(messageCard || "").slice(0, 24)}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [visitorScope, setVisitorScope] = useState<string | null>(null);
  const [isFirstTimeVisitor, setIsFirstTimeVisitor] = useState(false);
  const [visitorLoaded, setVisitorLoaded] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingPayload[]>([]);
  const [petalBursts, setPetalBursts] = useState<PetalBurstPayload[]>([]);
  const [cartBounceKey, setCartBounceKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadPrivateVisitorState() {
      let scope = "guest";
      let isNewVisitor = true;
      let firstTime = false;
      let serverState: {
        cart?: CartItem[];
        wishlist?: string[];
        appliedCoupon?: Coupon | null;
      } | null = null;

      const data = await getOncePerDocumentVisit();
      if (data) {
        if (data.clientScope) scope = String(data.clientScope);
        isNewVisitor = Boolean(data.isNewVisitor);
        firstTime = Boolean(data.isFirstTimeVisitor);
        serverState = data.state || null;
      }

      if (!active) return;

      let nextCart: CartItem[] = [];
      let nextWishlist: string[] = [];
      let nextCoupon: Coupon | null = null;

      try {
        const cKey = scopedKey("vp_cart_v2", scope);
        const wKey = scopedKey("vp_wishlist_v2", scope);
        const cpKey = scopedKey("vp_coupon_v2", scope);

        const rawCart = localStorage.getItem(cKey);
        const rawWish = localStorage.getItem(wKey);
        const rawCoupon = localStorage.getItem(cpKey);

        if (rawCart) {
          nextCart = JSON.parse(rawCart);
        } else if (serverState?.cart?.length) {
          nextCart = serverState.cart;
        } else if (!isNewVisitor) {
          const legacyCart = localStorage.getItem(LEGACY_CART_KEY);
          if (legacyCart) nextCart = JSON.parse(legacyCart);
        }

        if (rawWish) {
          nextWishlist = JSON.parse(rawWish);
        } else if (serverState?.wishlist?.length) {
          nextWishlist = serverState.wishlist;
        } else if (!isNewVisitor) {
          const legacyWish = localStorage.getItem(LEGACY_WISHLIST_KEY);
          if (legacyWish) nextWishlist = JSON.parse(legacyWish);
        }

        if (rawCoupon) {
          nextCoupon = JSON.parse(rawCoupon);
        } else if (serverState?.appliedCoupon) {
          nextCoupon = serverState.appliedCoupon;
        } else if (!isNewVisitor) {
          const legacyCoupon = localStorage.getItem(LEGACY_COUPON_KEY);
          if (legacyCoupon) nextCoupon = JSON.parse(legacyCoupon);
        }

        // First-time coupon FIRSTGLOW is automatically stripped on repeat visits / reloads
        if (!firstTime && nextCoupon?.code === "FIRSTGLOW") {
          nextCoupon = null;
          localStorage.removeItem(cpKey);
        }

        localStorage.removeItem(LEGACY_CART_KEY);
        localStorage.removeItem(LEGACY_WISHLIST_KEY);
        localStorage.removeItem(LEGACY_COUPON_KEY);
      } catch {
        // Ignore malformed storage
      }

      if (!active) return;

      setCart((prev) => {
        if (prev.length === 0) return nextCart;
        const map = new Map<string, CartItem>();
        for (const item of nextCart) map.set(item.key, item);
        for (const item of prev) {
          const existing = map.get(item.key);
          map.set(
            item.key,
            existing ? { ...existing, quantity: existing.quantity + item.quantity } : item
          );
        }
        return Array.from(map.values());
      });

      setWishlist((prev) => Array.from(new Set([...nextWishlist, ...prev])));
      setAppliedCoupon((prev) => {
        const chosen = prev ?? nextCoupon;
        if (!firstTime && chosen?.code === "FIRSTGLOW") return null;
        return chosen;
      });
      setIsFirstTimeVisitor(firstTime);
      setVisitorScope(scope);
      setVisitorLoaded(true);
      setHydrated(true);
    }

    loadPrivateVisitorState();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !visitorScope) return;
    try {
      localStorage.setItem(scopedKey("vp_cart_v2", visitorScope), JSON.stringify(cart));
      localStorage.setItem(
        scopedKey("vp_wishlist_v2", visitorScope),
        JSON.stringify(wishlist)
      );
      if (appliedCoupon) {
        localStorage.setItem(
          scopedKey("vp_coupon_v2", visitorScope),
          JSON.stringify(appliedCoupon)
        );
      } else {
        localStorage.removeItem(scopedKey("vp_coupon_v2", visitorScope));
      }
    } catch {
      // Ignore quota errors
    }

    const timer = setTimeout(() => {
      fetch("/api/visitor/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart, wishlist, appliedCoupon }),
      }).catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [cart, wishlist, appliedCoupon, hydrated, visitorScope]);

  const addToCart = useCallback(
    (
      item: Omit<CartItem, "key">,
      options?: {
        openDrawer?: boolean;
        sourceEl?: HTMLElement | null;
        triggerPetalBurst?: boolean;
      }
    ) => {
      const key = buildCartKey(
        item.productId,
        item.variantId,
        item.scentOrStyle,
        item.addons,
        item.messageCard
      );

      setCart((prev) => {
        const existing = prev.find((c) => c.key === key);
        if (existing) {
          return prev.map((c) =>
            c.key === key ? { ...c, quantity: c.quantity + item.quantity } : c
          );
        }
        return [...prev, { ...item, key }];
      });

      if (options?.sourceEl) {
        const rect = options.sourceEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const flyId = Date.now() + Math.random();
        setFlyingItems((prev) => [...prev, { id: flyId, image: item.image, x: cx, y: cy }]);
        setTimeout(() => {
          setFlyingItems((prev) => prev.filter((f) => f.id !== flyId));
          setCartBounceKey((k) => k + 1);
        }, 720);

        if (options.triggerPetalBurst) {
          const burstId = Date.now() + Math.random();
          setPetalBursts((prev) => [...prev, { id: burstId, x: cx, y: cy }]);
          setTimeout(() => {
            setPetalBursts((prev) => prev.filter((b) => b.id !== burstId));
          }, 950);
        }
      } else {
        setCartBounceKey((k) => k + 1);
      }

      if (options?.openDrawer) {
        setTimeout(() => setIsCartOpen(true), 220);
      }
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((c) => c.key !== key);
      return prev.map((c) => (c.key === key ? { ...c, quantity } : c));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const addonTotal = item.addons.reduce((aSum, a) => aSum + a.price, 0);
        return sum + (item.unitPrice + addonTotal) * item.quantity;
      }, 0),
    [cart]
  );

  const freeDeliveryProgress = Math.min(
    100,
    Math.round((subtotal / BRAND.freeDeliveryThreshold) * 100)
  );

  const amountToFreeDelivery = Math.max(0, BRAND.freeDeliveryThreshold - subtotal);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon || subtotal < appliedCoupon.minOrder) return 0;
    const raw =
      appliedCoupon.discountType === "percent"
        ? Math.round((subtotal * appliedCoupon.value) / 100)
        : appliedCoupon.value;
    return Math.min(raw, subtotal);
  }, [appliedCoupon, subtotal]);

  const value: StoreContextValue = {
    cart,
    cartCount,
    subtotal,
    freeDeliveryProgress,
    amountToFreeDelivery,
    wishlist,
    isCartOpen,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    quickViewProduct,
    openQuickView: (p) => setQuickViewProduct(p),
    closeQuickView: () => setQuickViewProduct(null),
    appliedCoupon,
    couponDiscount,
    setAppliedCoupon,
    isFirstTimeVisitor,
    visitorLoaded,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    flyingItems,
    petalBursts,
    cartBounceKey,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
