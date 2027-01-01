import { AppShell } from "@/components/shell/app-shell";
import { MlPredictorWorkbench } from "@/components/features/ml-predictor-workbench";

export default function AgentReplacedPage() {
  return (
    <AppShell
      title="ML Predictor & Live Weather"
      description="Select a Pakistani city card, inspect current live weather via Open-Meteo, configure household features, and run client-side JS predictions."
    >
      <MlPredictorWorkbench />
    </AppShell>
  );
}
