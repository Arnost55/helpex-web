import type { Metadata } from "next";
import { UserDashboardMock } from "@/components/user-dashboard/user-dashboard-mock";

export const metadata: Metadata = {
  title: "Dashboard (mockup)",
  description: "Mockup preview of the HelpeX signed-in user dashboard with a Clerk-shaped mock user.",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return <UserDashboardMock />;
}
