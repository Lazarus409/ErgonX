"use client";

import { useAuth } from "@/components/guards/AuthProvider";
import WorkspaceHome from "@/components/home/WorkspaceHome";
import LandingPage from "@/components/landing/LandingPage";
import AppShell from "@/components/layout/AppShell";
import LoadingState from "@/components/ui/LoadingState";

/**
 * "/" is two pages: signed-out visitors get the public landing page; signed-in
 * people get the canonical Home (personal, permission-aware, separate from the
 * Executive Dashboard). Other app routes still send anonymous visitors to sign in.
 */
export default function HomePage() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingState variant="splash" />;
  if (!isAuthenticated) return <LandingPage />;
  return (
    <AppShell>
      <WorkspaceHome areaLabel="Home" showGreeting />
    </AppShell>
  );
}
