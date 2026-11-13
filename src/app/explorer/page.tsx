import { AppShell } from "@/components/shell/app-shell";
import { DatasetExplorer } from "@/components/features/dataset-explorer";

export default function ExplorerPage() {
  return (
    <AppShell
      title="REWD-P Dataset & Quality Audit"
      description="Inspect city-level weather statistics, household ranges, and verified data-quality findings before live backend integration."
    >
      <DatasetExplorer />
    </AppShell>
  );
}
