import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard/admin-dashboard";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { EMPTY_ANALYTICS, getSiteAnalytics } from "@/lib/analytics-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Site admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  let analytics = EMPTY_ANALYTICS;
  if (await isAdminAuthenticated()) {
    try {
      analytics = getSiteAnalytics();
    } catch (error) {
      console.error(
        "[admin] Could not load site analytics:",
        error instanceof Error ? error.message : "unknown error",
      );
    }
  }

  return <AdminDashboard analytics={analytics} />;
}
