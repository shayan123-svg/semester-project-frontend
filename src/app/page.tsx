import { AppShell } from "@/components/shell/app-shell";
import { OverviewDashboard } from "@/components/features/overview-dashboard";
import { OverviewHero } from "@/components/features/overview-hero";

const TITLE = "Grid & Climate Overview";
const DESCRIPTION =
  "Verified REWD-P residential electricity and meteorological baselines across six Pakistani cities, synchronized with the AG-UI shared-state store.";

export default function HomePage() {
  return (
    <AppShell
      title={TITLE}
      description={DESCRIPTION}
      header={<OverviewHero title={TITLE} description={DESCRIPTION} />}
    >
      <OverviewDashboard />
    </AppShell>
  );
}
