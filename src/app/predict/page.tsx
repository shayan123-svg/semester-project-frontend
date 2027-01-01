import { AppShell } from "@/components/shell/app-shell";
import { MlPredictorWorkbench } from "@/components/features/ml-predictor-workbench";

export default function PredictPage() {
  return (
    <AppShell
      title="ML Predictor & Compiled Results"
      description="Pure client-side JavaScript LightGBM & Linear Baseline inference (zero FastAPI backend) plus full REWD-P benchmarks."
    >
      <MlPredictorWorkbench />
    </AppShell>
  );
}
