import type { Metadata } from "next";

import PricingPage from "@/components/landing/pages/PricingPage";

export const metadata: Metadata = {
  title: "Pricing · ErgonX",
  description: "ErgonX plans: Starter, Growth and Enterprise, priced per employee, with monthly or yearly billing.",
};

export default function Page() {
  return <PricingPage />;
}
