import type { Metadata } from "next";

import GovernancePage from "@/components/landing/pages/GovernancePage";

export const metadata: Metadata = {
  title: "Governance · ErgonX",
  description: "How ErgonX keeps control: separation of duties, role-scoped access, a complete audit trail, secure sign-in, data protection and resilience.",
};

export default function Page() {
  return <GovernancePage />;
}
