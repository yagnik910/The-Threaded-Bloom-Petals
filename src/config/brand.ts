export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "The Threaded Bloom & Petals",
  shortName: "The Threaded",
  tagline: "Handmade Candles & Heartfelt Blooms",
  logo: "/images/brand-logo.png",
  logos: {
    bloom: "/images/instagram/bloom-avatar.jpg",
    petals: "/images/instagram/petals-avatar.jpg",
  },
  city: process.env.NEXT_PUBLIC_BRAND_CITY || "Surat, India",
  shortCity: "Surat",
  tableDecorCity: "Surat",
  allIndiaDeliveryLabel: "All-India Delivery for Candles & Bouquets",
  instagramHandle: "thethreadedpetals_",
  instagramUrl:
    "https://www.instagram.com/thethreadedpetals_?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==",
  instagramAccounts: [
    {
      handle: "thethreadedpetals_" as const,
      label: "The Threaded Petals",
      role: "Table Styling, Candlelit Setups & Threaded Floral Accents",
      url: "https://www.instagram.com/thethreadedpetals_?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==",
    },
    {
      handle: "thethreadedbloom_" as const,
      label: "The Threaded Bloom",
      role: "Artisanal Blooms, Keepsake Bouquets & Handcrafted Florals",
      url: "https://www.instagram.com/thethreadedbloom_?utm_source=ig_web_button_share_sheet&bqrl=ZDNlZDc0MzIxNw==",
    },
  ],
  hashtag: "#TheThreadedPetals",
  email: "hello@thethreadedpetals.in",
  whatsappPrimary: process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY || "919714681606",
  phoneDisplayPrimary: "+91 97146 81606",
  deliveryRadiusKm: 20,
  sameDayCutoffHourIST: 16, // 4:00 PM IST for Surat same-day
  freeDeliveryThreshold: 1299,
  deliveryFee: 99,
  rating: 4.9,
  happyCustomersCount: 4800,
  designsCount: 140,
  foundedYear: 2021,
  founderName: "Ananya Desai",
  stores: [
    {
      id: "surat",
      name: "Surat Atelier & Studio",
      address: "VIP Road, Vesu, Surat, Gujarat 395007",
      hours: "10:00 AM – 8:30 PM (Open all 7 days)",
      phone: "+91 97146 81606",
      whatsapp: "919714681606",
      mapEmbedUrl:
        "https://www.google.com/maps?q=Vesu+Surat+Gujarat&output=embed",
      lat: 21.1418,
      lng: 72.7709,
    },
  ],
} as const;

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${BRAND.whatsappPrimary}?text=${encodeURIComponent(message)}`;
}

export function toAbsoluteAssetUrl(pathOrUrl: string, origin?: string): string {
  if (!pathOrUrl) return "";
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  if (pathOrUrl.startsWith("data:")) {
    return "(Uploaded custom photo attached in Studio Admin)";
  }
  const base =
    origin ||
    (typeof window !== "undefined" ? window.location.origin : "") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "";
  return base ? `${base}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}` : pathOrUrl;
}

export function buildOrderWhatsAppMessage(
  order: {
    orderNumber: string;
    customerName: string;
    phone: string;
    email?: string;
    address: string;
    area?: string;
    pincode: string;
    deliveryDate: string;
    deliverySlot: string;
    giftMessage?: string;
    hidePriceOnInvoice?: boolean;
    sendAsSurprise?: boolean;
    paymentMethod: "razorpay" | "cod";
    paymentStatus: string;
    razorpayPaymentId?: string;
    couponCode?: string;
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    items: {
      name: string;
      variantLabel: string;
      scentOrStyle?: string;
      quantity: number;
      unitPrice: number;
      image: string;
      addons: { name: string; price: number }[];
      messageCard?: string;
    }[];
  },
  origin?: string
): string {
  const itemLines = order.items
    .map((item, idx) => {
      const addonSum = item.addons.reduce((s, a) => s + a.price, 0);
      const lineTotal = (item.unitPrice + addonSum) * item.quantity;
      const details = [item.variantLabel, item.scentOrStyle]
        .filter(Boolean)
        .join(" · ");
      const addonsText =
        item.addons.length > 0
          ? `\n   Add-ons: ${item.addons
              .map((a) => `${a.name} (+${formatINR(a.price)})`)
              .join(", ")}`
          : "";
      const cardText = item.messageCard
        ? `\n   Card Note: "${item.messageCard}"`
        : "";
      const imgUrl = toAbsoluteAssetUrl(item.image, origin);

      return `${idx + 1}. *${item.name}* (${details}) × ${item.quantity} — *${formatINR(
        lineTotal
      )}*${addonsText}${cardText}\n   Image: ${imgUrl}`;
    })
    .join("\n\n");

  const billLines = [
    `Subtotal: ${formatINR(order.subtotal)}`,
    order.discount > 0
      ? `Discount${order.couponCode ? ` (${order.couponCode})` : ""}: -${formatINR(
          order.discount
        )}`
      : null,
    `Delivery Fee: ${
      order.deliveryFee === 0 ? "FREE" : formatINR(order.deliveryFee)
    }`,
    `*TOTAL BILL: ${formatINR(order.total)}*`,
  ]
    .filter(Boolean)
    .join("\n");

  const giftLines = [
    order.giftMessage ? `Gift Message: "${order.giftMessage}"` : null,
    `Hide Price on Invoice: ${order.hidePriceOnInvoice ? "Yes" : "No"}`,
    `Send as Surprise: ${order.sendAsSurprise ? "Yes" : "No"}`,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    `*NEW ORDER — ${BRAND.name}*`,
    `Order ID: *${order.orderNumber}*`,
    ``,
    `*CUSTOMER & DELIVERY*`,
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    order.email ? `Email: ${order.email}` : null,
    `Address: ${order.address}${order.area ? `, ${order.area}` : ""} - ${order.pincode}`,
    `Delivery: ${order.deliveryDate} | ${order.deliverySlot}`,
    ``,
    `*ORDERED ITEMS*`,
    itemLines,
    ``,
    `*BILL SUMMARY*`,
    billLines,
    `Payment: ${
      order.paymentMethod === "razorpay"
        ? `Paid via Razorpay${
            order.razorpayPaymentId ? ` (${order.razorpayPaymentId})` : ""
          }`
        : "Cash on Delivery (Pending)"
    }`,
    ``,
    `*GIFT OPTIONS*`,
    giftLines,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function redirectToWhatsApp(message: string): void {
  if (typeof window === "undefined") return;
  const url = buildWhatsAppLink(message);
  window.location.assign(url);
}

export function isSuratPincode(pincode: string): boolean {
  const clean = pincode.replace(/\D/g, "");
  return clean.length === 6 && (clean.startsWith("394") || clean.startsWith("395"));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
