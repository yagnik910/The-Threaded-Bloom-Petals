import React from "react";
import { listProducts, listReviews } from "@/lib/store";
import { HeroSection } from "@/components/home/HeroSection";
import { TrustMarquee } from "@/components/home/TrustMarquee";
import { SignatureCandlesSection } from "@/components/home/SignatureCandlesSection";
import { FreshBouquetsSection } from "@/components/home/FreshBouquetsSection";
import { OccasionStorySection } from "@/components/home/OccasionStorySection";
import { GiftCombosSection } from "@/components/home/GiftCombosSection";
import { TableDecorSection } from "@/components/home/TableDecorSection";
import { CustomBuilderSection } from "@/components/home/CustomBuilderSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { InstagramGallerySection } from "@/components/home/InstagramGallerySection";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { DeliveryStoresSection } from "@/components/home/DeliveryStoresSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, reviews] = await Promise.all([
    listProducts(),
    listReviews(false),
  ]);

  const candles = products.filter((p) => p.kind === "candle");
  const bouquets = products.filter((p) => p.kind === "bouquet");
  const combos = products.filter((p) => p.kind === "combo");
  const tableDecor = products.filter((p) => p.kind === "table-decor");

  return (
    <>
      {/* 1. PreloaderIntro is mounted globally in layout.tsx */}
      {/* 2. Hero */}
      <HeroSection />
      {/* 3. Trust Strip Marquee */}
      <TrustMarquee />
      {/* 4. Signature Candles */}
      <SignatureCandlesSection candles={candles} />
      {/* 5. Fresh Bouquets */}
      <FreshBouquetsSection bouquets={bouquets} />
      {/* 6. Shop by Occasion (Sticky storytelling) */}
      <OccasionStorySection />
      {/* 7. Gift Combos */}
      <GiftCombosSection combos={combos} />
      {/* 7b. Table Decor & Styling */}
      <TableDecorSection packages={tableDecor} />
      {/* 8. Create Your Own / Custom Orders */}
      <CustomBuilderSection />
      {/* 9. Why Choose Us */}
      <WhyChooseUsSection />
      {/* 10. Customer Reviews */}
      <ReviewsSection initialReviews={reviews} />
      {/* 11. Instagram Gallery */}
      <InstagramGallerySection />
      {/* 12. Brand Story Preview */}
      <BrandStorySection />
      {/* 13. Delivery and Stores */}
      <DeliveryStoresSection />
      {/* 14. Final CTA */}
      <FinalCtaSection />
      {/* 15. Footer is mounted globally in layout.tsx */}
    </>
  );
}
