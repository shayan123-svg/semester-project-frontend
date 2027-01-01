import { AppShell } from "@/components/shell/app-shell";
import { ProtocolSettings } from "@/components/features/protocol-settings";

export default function SettingsPage() {
  return (
    <AppShell
      title="System & Weather API Status"
      description="Inspect compiled client-side JavaScript ML models, dataset cleaning audit metrics, and Open-Meteo live weather connectivity."
    >
      <ProtocolSettings />
    </AppShell>
  );
}
