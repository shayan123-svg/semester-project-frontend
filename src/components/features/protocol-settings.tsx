"use client";

import * as React from "react";
import { Check, PlugZap } from "lucide-react";
import { toast } from "sonner";
import { useAguiStore } from "@/store/agui-store";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** Configuration & live reachability check for the upcoming `../backend/` AG-UI server. */
export function ProtocolSettings() {
  const endpointUrl = useAguiStore((s) => s.endpointUrl);
  const setEndpointUrl = useAguiStore((s) => s.setEndpointUrl);
  const connectionStatus = useAguiStore((s) => s.connectionStatus);

  const [draftUrl, setDraftUrl] = React.useState(endpointUrl);
  const [probing, setProbing] = React.useState(false);
  const [probeResult, setProbeResult] = React.useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftUrl.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      toast.error("Endpoint URL must start with http:// or https://");
      return;
    }
    setEndpointUrl(trimmed);
    setProbeResult(null);
    toast.success(
      trimmed
        ? "AG-UI endpoint saved in session store"
        : "AG-UI endpoint cleared"
    );
  };

  const handleProbe = async () => {
    const target = draftUrl.trim();
    if (!target) {
      toast.error("Enter an endpoint URL first.");
      return;
    }
    setProbing(true);
    setProbeResult(null);
    try {
      const response = await fetch(target, { method: "OPTIONS" });
      const msg = `Server responded with HTTP ${response.status} ${response.statusText || ""}`.trim();
      setProbeResult(msg);
      toast.success(msg);
    } catch (err) {
      const msg =
        err instanceof Error
          ? `Probe failed: ${err.message}`
          : "Endpoint unreachable";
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
          <CardTitle>AG-UI Backend Endpoint</CardTitle>
          <CardDescription>
            Configure the HTTP/SSE endpoint exposed by `../backend/` (or set
            `NEXT_PUBLIC_AGUI_ENDPOINT` in `.env.local`).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSave} className="space-y-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="agui-endpoint-input"
                className="text-xs font-medium text-foreground"
              >
                Endpoint URL
              </label>
              <input
                id="agui-endpoint-input"
                type="url"
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                placeholder="http://localhost:8000/agui"
                className="h-9 rounded-full border border-white/55 bg-[var(--glass-weak)] px-3.5 font-mono text-xs text-foreground placeholder:text-muted-foreground backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/[0.08]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" size="sm">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Save Endpoint
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={probing}
                onClick={handleProbe}
                disabled={!draftUrl.trim()}
              >
                <PlugZap className="h-3.5 w-3.5" aria-hidden="true" />
                Probe Reachability
              </Button>
            </div>
          </form>

          <div className="glass-inset rounded-xl p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Current Store Status</span>
              <StatusBadge tone={endpointUrl ? "success" : "warning"}>
                {connectionStatus}
              </StatusBadge>
            </div>
            {probeResult ? (
              <p className="mt-2 font-mono text-[11px] text-foreground">
                {probeResult}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Installed Protocol Capabilities</CardTitle>
          <CardDescription>
            SDK contract ready in `src/lib/agui/` for Phase 5 backend integration.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-[13px] text-muted-foreground">
          <div className="glass-inset rounded-xl p-3 font-mono text-xs text-foreground">
            <p>@ag-ui/core: 1.0.4</p>
            <p>@ag-ui/client: 1.0.4 (HttpAgent)</p>
            <p>fast-json-patch: 3.1.1 (RFC 6902 STATE_DELTA)</p>
          </div>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-foreground">Lifecycle Events:</strong>{" "}
              `RUN_STARTED`, `RUN_FINISHED` (`success`, `interrupt`, `cancelled`),
              `RUN_ERROR`.
            </li>
            <li>
              <strong className="text-foreground">Shared State Sync:</strong>{" "}
              `STATE_SNAPSHOT` full replacement and `STATE_DELTA` RFC 6902 patches
              validated at the boundary.
            </li>
            <li>
              <strong className="text-foreground">Tools & HITL:</strong>{" "}
              `TOOL_CALL_*` streaming status and `resume` interrupt approval/rejection.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
