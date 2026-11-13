import { AppShell } from "@/components/shell/app-shell";
import { ProtocolSettings } from "@/components/features/protocol-settings";

export default function SettingsPage() {
  return (
    <AppShell
      title="Backend & Protocol Readiness"
      description="Configure the AG-UI backend endpoint URL, probe reachability, and verify protocol capabilities."
    >
      <ProtocolSettings />
    </AppShell>
  );
}
