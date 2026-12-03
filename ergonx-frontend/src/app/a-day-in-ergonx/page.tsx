import type { Metadata } from "next";

import DayPage from "@/components/landing/pages/DayPage";

export const metadata: Metadata = {
  title: "A day in ErgonX · ErgonX",
  description: "Follow one working day through ErgonX, from the first clock-in to payroll posted, and see who does what and what runs on its own.",
};

export default function Page() {
  return <DayPage />;
}
