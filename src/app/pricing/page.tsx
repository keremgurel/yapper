import StudioPricingPage from "@/components/billing/studio-pricing-page";
import { marketingMetadata } from "@/lib/marketing-metadata";
import { TRIAL_CREDITS, TRIAL_DAYS } from "@/lib/billing/plans";

export const metadata = marketingMetadata(
  "Studio pricing: one membership, every tool",
  `Make videos with every Yapper Studio tool. Monthly is $24.99 with 1,000 credits. Yearly is $199.99 with 12,000 credits. There is no weekly plan. Try it free for ${TRIAL_DAYS} days with ${TRIAL_CREDITS} credits.`,
  "/pricing",
);
export default function PricingPage() {
  return <StudioPricingPage />;
}
