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

const CART_STORAGE_KEY = "vp_cart_v1";
const WISHLIST_STORAGE_KEY = "vp_wishlist_v1";
const COUPON_STORAGE_KEY = "vp_coupon_v1";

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
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingPayload[]>([]);
  const [petalBursts, setPetalBursts] = useState<PetalBurstPayload[]>([]);
  const [cartBounceKey, setCartBounceKey] = useState(0);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (savedCoupon) setAppliedCoupon(JSON.parse(savedCoupon));
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore quota errors
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore quota errors
    }
  }, [appliedCoupon, hydrated]);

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
