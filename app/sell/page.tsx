import type { Metadata } from "next";
import { FeatureNotice } from "@/components/feature-notice";

export const metadata: Metadata = { title: "Sell an item" };

export default function SellPage() {
  return <FeatureNotice eyebrow="Seller tools · Next build step" title="Your listing flow is being prepared." description="The first release will let a signed-in user add real photos, describe an item, set its price and condition, and choose the item's actual county and locality. Profile location and item location will remain separate." />;
}
