"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, CloudSun, Cpu, PlugZap } from "lucide-react";
import { toast } from "sonner";
import { COMPILED_ML_RESULTS } from "@/data/compiled-results";
import { fetchLiveCityWeather } from "@/lib/weather/open-meteo";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** Client-side ML engine & Open-Meteo Weather API status panel (no FastAPI backend). */
export function ProtocolSettings() {
  const [probing, setProbing] = React.useState(false);
  const [probeResult, setProbeResult] = React.useState<string | null>(null);
  const { audit } = COMPILED_ML_RESULTS;

  const handleProbeWeather = async () => {
    setProbing(true);
    setProbeResult(null);
    try {
      const wx = await fetchLiveCityWeather("islamabad");
      const msg = `Open-Meteo OK — Islamabad live: ${wx.temperature.toFixed(1)}°C, ${wx.humidity}% RH (${wx.weatherLabel})`;
      setProbeResult(msg);
      toast.success(msg);
    } catch (err) {
      const msg =
        err instanceof Error ? `Weather API error: ${err.message}` : "Weather API unreachable";
      setProbeResult(msg);
      toast.error(msg);
    } finally {
      setProbing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-primary" aria-hidden="true" />
            Client-Side JS Inference Engine
          </CardTitle>
          <CardDescription>
            Predictions execute 100% locally in your browser using compiled LightGBM trees and Ridge weights exported from `Ml-part`.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="glass-inset space-y-2 rounded-xl p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Inference Runtime</span>
              <StatusBadge tone="success">
                <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                Browser JS (Zero Backend)
              </StatusBadge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Track A Model (User House)</span>
              <span className="font-mono text-foreground">/models/user_house_track_a_lgbm.json (R² 0.641)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Track B Model (User House)</span>
              <span className="font-mono text-foreground">/models/user_house_track_b_lgbm.json</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Cleaned Dataset</span>
              <span className="font-mono text-foreground">
                {audit.cleaned_hourly_rows.toLocaleString()} rows · {audit.metadata_audit.houses} houses
              </span>
            </div>
          </div>

          <Link href="/predict" className="inline-block">
            <Button variant="primary" size="sm">
              Open ML Predictor
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CloudSun className="h-4 w-4 text-amber-500" aria-hidden="true" />
            Live Weather API (Open-Meteo)
          </CardTitle>
          <CardDescription>
            Free, zero-key meteorological endpoint feeding real-time city weather into the predictor.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="glass-inset space-y-2 rounded-xl p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Provider</span>
              <span className="font-mono text-foreground">api.open-meteo.com/v1/forecast</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Timezone</span>
              <span className="font-mono text-foreground">Asia/Karachi (PKT)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Supported Cities</span>
              <span className="font-mono text-foreground">6 Pakistani cities</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={probing}
            onClick={handleProbeWeather}
          >
            <PlugZap className="h-3.5 w-3.5" aria-hidden="true" />
            Test Live Weather API
          </Button>

          {probeResult ? (
            <p className="glass-inset rounded-xl px-3 py-2 font-mono text-xs text-foreground">
              {probeResult}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
