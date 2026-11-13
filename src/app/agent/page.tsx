import { AppShell } from "@/components/shell/app-shell";
import { AguiWorkbench } from "@/components/features/agui-workbench";

export default function AgentPage() {
  return (
    <AppShell
      title="AG-UI Shared-State Workbench"
      description="Inspect bidirectional shared state, RFC 6902 JSON Patch deltas, tool execution, and real HttpAgent runs against ../backend/."
    >
      <AguiWorkbench />
    </AppShell>
  );
}
