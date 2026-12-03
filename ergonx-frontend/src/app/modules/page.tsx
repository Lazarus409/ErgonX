import type { Metadata } from "next";

import ModulesPage from "@/components/landing/pages/ModulesPage";

export const metadata: Metadata = {
  title: "Modules · ErgonX",
  description: "Every ErgonX module in detail: HR, leave, attendance, recruitment, performance, payroll, accounting, procurement, self-service, reports and Ask ErgonX.",
};

export default function Page() {
  return <ModulesPage />;
}
