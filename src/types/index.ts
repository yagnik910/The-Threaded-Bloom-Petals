export type ProductKind = "candle" | "bouquet" | "combo" | "table-decor";

export type CandleCategory =
  | "All"
  | "Scented"
  | "Soy Wax"
  | "Jar"
  | "Pillar"
  | "Floating"
  | "Gift Sets"
  | "Festive";

export type BouquetCategory =
  | "All"
  | "Roses"
  | "Mixed"
  | "Lilies"
  | "Tulips"
  | "Premium"
  | "Budget"
  | "Wedding";

export type OccasionSlug =
  | "birthdays"
  | "anniversaries"
  | "weddings"
  | "festivals"
  | "corporate-gifting"
  | "just-because";

export interface ProductVariant {
  id: string;
  label: string; // e.g., "100g", "200g", "300g" or "Small", "Medium", "Large"
  scentOrStyle?: string;
  color?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
}

export interface AddonOption {
  id: string;
  name: string;
  price: number;
  emoji?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  kind: ProductKind;
  category: string;
  tags: string[];
  occasions: OccasionSlug[];
  shortDescription: string;
  description: string;
  basePrice: number;
  compareAtPrice?: number;
  images: string[];
  popular?: boolean;
  isNew?: boolean;
  inStock: boolean;
  variants: ProductVariant[];
  scents?: string[];
  colors?: string[];
  flowerTypes?: string[];
  ingredientsOrFlowers: string[];
  burnTimeOrFreshness: string;
  careTips: string[];
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface Review {
  id: string;
  productSlug?: string;
  authorName: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  photoUrl?: string;
  occasion?: string;
  approved: boolean;
  createdAt: string;
}

export interface OccasionItem {
  slug: OccasionSlug;
  title: string;
  subtitle: string;
  startingPrice: number;
  image: string;
  accentColor: string;
  description: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface PincodeZone {
  pincode: string;
  area: string;
  city: string;
  distanceKm: number;
  sameDayEligible: boolean;
  extraFee: number;
  active: boolean;
}

export interface Coupon {
  code: string;
  discountType: "percent" | "flat";
  value: number;
  minOrder: number;
  description: string;
  active: boolean;
}

export interface BlockedDate {
  date: string; // YYYY-MM-DD
  reason: string;
}

export type OrderStatus =
  | "Received"
  | "Preparing"
  | "Out for delivery"
  | "Delivered"
  | "Cancelled";

export interface OrderItem {
  productId: string;
  slug: string;
  kind: ProductKind;
  name: string;
  image: string;
  variantId: string;
  variantLabel: string;
  scentOrStyle?: string;
  quantity: number;
  unitPrice: number;
  addons: AddonOption[];
  messageCard?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  visitorId?: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  pincode: string;
  area?: string;
  deliveryDate: string;
  deliverySlot: string;
  giftMessage?: string;
  hidePriceOnInvoice: boolean;
  sendAsSurprise: boolean;
  paymentMethod: "razorpay" | "cod";
  paymentStatus: "paid" | "pending" | "failed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  couponCode?: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
}

export interface CustomOrderRequest {
  id: string;
  visitorId?: string;
  name: string;
  phone: string;
  occasion: string;
  productType: "Candle" | "Bouquet" | "Candle + Bouquet Combo" | "Table Decor";
  budget: string;
  deliveryDate: string;
  scent?: string;
  color?: string;
  jarStyle?: string;
  labelText?: string;
  flowers?: string;
  guestCount?: string;
  venueType?: string;
  tableTheme?: string;
  referenceImageUrl?: string;
  notes?: string;
  status: "New" | "Quoted" | "Confirmed" | "Completed";
  createdAt: string;
}

export interface InstagramShowcaseItem {
  id: string;
  accountHandle: "thethreadedpetals_" | "thethreadedbloom_";
  accountLabel: string;
  accountUrl: string;
  mediaType: "video" | "image";
  image: string;
  videoUrl?: string;
  embedUrl?: string;
  caption: string;
  likes: string;
  tag: string;
  linkedHref: string;
}

export interface CartItem {
  key: string; // unique composite key: productId + variantId + scent + addons + messageCard
  productId: string;
  slug: string;
  kind: ProductKind;
  name: string;
  image: string;
  variantId: string;
  variantLabel: string;
  scentOrStyle?: string;
  unitPrice: number;
  quantity: number;
  addons: AddonOption[];
  messageCard?: string;
  deliveryDate?: string;
  deliverySlot?: string;
}

export interface VisitorPrivateState {
  cart: CartItem[];
  wishlist: string[];
  appliedCoupon: Coupon | null;
  welcomeSeen: boolean;
  visitCount?: number;
  firstGlowUsed?: boolean;
  updatedAt: string;
}
