import { AppShell } from "@/components/shell/app-shell";
import { OverviewDashboard } from "@/components/features/overview-dashboard";

export default function HomePage() {
  return (
    <AppShell
      title="Grid & Climate Overview"
      description="Verified REWD-P residential electricity and meteorological baselines across six Pakistani cities, synchronized with the AG-UI shared-state store."
    >
      <OverviewDashboard />
    </AppShell>
  );
}
