"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
  Square,
  Trash2,
  Wrench,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "motion/react";
import { REWDP_CITY_BASELINES, type CityId } from "@/data/rewdp-reference";
import {
  abortActiveAguiRun,
  resumeAguiInterrupt,
  runAguiTurn,
} from "@/lib/agui/client";
import type { AggregationGranularity, ModelCandidate } from "@/lib/agui/types";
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
import { SimpleSelect } from "@/components/ui/select";
import { EmptyState, ErrorBanner } from "@/components/ui/state-views";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** AG-UI protocol workbench with real HttpAgent client, HITL approval, and shared-state inspector. */
export function AguiWorkbench() {
  const [prompt, setPrompt] = React.useState("");
  const [approvalNote, setApprovalNote] = React.useState("");

  const endpointUrl = useAguiStore((s) => s.endpointUrl);
  const threadId = useAguiStore((s) => s.threadId);
  const connectionStatus = useAguiStore((s) => s.connectionStatus);
  const sharedState = useAguiStore((s) => s.sharedState);
  const stateRevision = useAguiStore((s) => s.stateRevision);
  const lastDeltaOps = useAguiStore((s) => s.lastDeltaOps);
  const messages = useAguiStore((s) => s.messages);
  const streamingTextBuffer = useAguiStore((s) => s.streamingTextBuffer);
  const activeToolCalls = useAguiStore((s) => s.activeToolCalls);
  const pendingInterrupt = useAguiStore((s) => s.pendingInterrupt);
  const eventLog = useAguiStore((s) => s.eventLog);
  const lastError = useAguiStore((s) => s.lastError);

  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);
  const resetSharedState = useAguiStore((s) => s.resetSharedState);
  const clearEventLog = useAguiStore((s) => s.clearEventLog);

  const isRunning =
    connectionStatus === "connecting" || connectionStatus === "streaming";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed) return;
    if (!endpointUrl.trim()) {
      toast.error("Configure an AG-UI backend endpoint in Protocol Config first.");
      return;
    }

    setPrompt("");
    try {
      await runAguiTurn(trimmed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "AG-UI request failed";
      toast.error(msg);
    }
  };

  const handleInterruptDecision = async (approved: boolean) => {
    if (!pendingInterrupt?.interrupts.length) return;
    const first = pendingInterrupt.interrupts[0];
    const interruptId = first.id ?? "interrupt-0";
    try {
      await resumeAguiInterrupt(interruptId, approved, approvalNote);
      setApprovalNote("");
      toast.success(approved ? "Action approved and resumed" : "Action rejected");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to resume interrupt";
      toast.error(msg);
    }
  };

  const toolCalls = Object.values(activeToolCalls);

  return (
    <div className="flex flex-col gap-5">
      {!endpointUrl ? (
        <ErrorBanner
          tone="warning"
          title="AG-UI Backend Not Connected Yet"
          message="No fake agent responses are simulated here. You can still test shared-state mutations and RFC 6902 JSON Patch diffs on the right, then connect ../backend/ in Protocol Config."
          action={
            <Link href="/settings">
              <Button variant="outline" size="sm">
                Set Endpoint URL
              </Button>
            </Link>
          }
        />
      ) : null}

      {lastError ? (
        <ErrorBanner title="AG-UI Stream Error" message={lastError} />
      ) : null}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Real AG-UI Conversation & Execution Stream */}
        <Card className="xl:col-span-7 flex flex-col">
          <CardHeader className="flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Agent Run Stream (`HttpAgent`)</CardTitle>
              <CardDescription className="font-mono text-[11px]">
                thread: {threadId} · endpoint: {endpointUrl || "unconfigured"}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {isRunning ? (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    abortActiveAguiRun();
                    toast.info("Run stream aborted");
                  }}
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  Abort
                </Button>
              ) : null}
            </div>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col gap-4">
            {/* Pending Human-in-the-Loop Interrupt */}
            {pendingInterrupt && pendingInterrupt.interrupts.length > 0 ? (
              <div className="rounded-2xl border border-status-warning/40 bg-status-warning/10 p-4 backdrop-blur-xl">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ShieldAlert className="h-4 w-4 text-status-warning" aria-hidden="true" />
                  <span>Human Approval Required</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  The backend agent paused execution and requested confirmation before
                  proceeding.
                </p>
                <pre className="mt-2.5 overflow-x-auto glass-inset rounded-xl p-2.5 font-mono text-[11px] text-foreground">
                  {JSON.stringify(pendingInterrupt.interrupts, null, 2)}
                </pre>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={approvalNote}
                    onChange={(e) => setApprovalNote(e.target.value)}
                    placeholder="Optional approval/rejection note..."
                    className="h-9 flex-1 rounded-full border border-white/55 bg-[var(--glass-weak)] px-3.5 text-xs text-foreground placeholder:text-muted-foreground backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/[0.08]"
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleInterruptDecision(true)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleInterruptDecision(false)}
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Reject
                  </Button>
                </div>
              </div>
            ) : null}

            {/* Tool Execution Pills */}
            {toolCalls.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {toolCalls.map((tool) => (
                  <StatusBadge
                    key={tool.id}
                    tone={tool.status === "running" ? "info" : "success"}
                    dot
                  >
                    <Wrench className="h-3 w-3" aria-hidden="true" />
                    {tool.name} ({tool.status})
                  </StatusBadge>
                ))}
              </div>
            ) : null}

            {/* Message Thread */}
            <div className="glass-inset min-h-[300px] flex-1 space-y-3 overflow-y-auto rounded-2xl p-3.5">
              {messages.length === 0 && !streamingTextBuffer ? (
                <EmptyState
                  title="No AG-UI turns yet"
                  description={
                    endpointUrl
                      ? "Send a prompt to start an AG-UI run with the current shared state."
                      : "Connect your ../backend/ AG-UI endpoint in Protocol Config to stream real agent messages, tool calls, and shared-state updates."
                  }
                />
              ) : (
                <>
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className={`rounded-2xl border p-3 text-[13px] leading-relaxed ${
                        msg.role === "user"
                          ? "ml-6 border-primary/25 bg-primary/10 text-foreground"
                          : "mr-6 border-white/55 bg-white/60 text-card-foreground dark:border-white/[0.08] dark:bg-white/[0.06]"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between text-[11px] font-mono uppercase text-muted-foreground">
                        <span>{msg.role}</span>
                        <span>{msg.id}</span>
                      </div>
                      <p className="whitespace-pre-wrap">
                        {typeof msg.content === "string"
                          ? msg.content
                          : JSON.stringify(msg.content)}
                      </p>
                    </motion.div>
                  ))}
                  {streamingTextBuffer ? (
                    <div className="mr-6 rounded-2xl border border-status-info/30 bg-white/60 p-3 text-[13px] leading-relaxed backdrop-blur-xl dark:bg-white/[0.06]">
                      <div className="mb-1 font-mono text-[11px] uppercase text-status-info">
                        assistant · streaming
                      </div>
                      <p className="whitespace-pre-wrap">{streamingTextBuffer}</p>
                    </div>
                  ) : null}
                </>
              )}
            </div>

            {/* Prompt Composer */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isRunning}
                placeholder={
                  endpointUrl
                    ? "Ask the REWD-P backend agent (shared state is sent automatically)..."
                    : "Endpoint unconfigured — set URL in Protocol Config to send runs"
                }
                aria-label="Agent prompt input"
                className="h-9 flex-1 rounded-full border border-white/55 bg-[var(--glass-weak)] px-3.5 text-[13px] text-foreground placeholder:text-muted-foreground backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 dark:border-white/[0.08]"
              />
              <Button
                type="submit"
                isLoading={isRunning}
                disabled={!prompt.trim() || !endpointUrl.trim()}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Run Agent
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right: Shared State Controls, JSON Snapshot & Event Timeline */}
        <Card className="xl:col-span-5">
          <CardHeader className="flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Shared State Inspector</CardTitle>
              <CardDescription>
                Revision r{stateRevision} · RFC 6902 delta ready
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                resetSharedState();
                toast.success("Shared state reset to defaults");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Button>
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="state">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="state">State Controls & JSON</TabsTrigger>
                <TabsTrigger value="events">
                  Event Log ({eventLog.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="state" className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                      City Scope
                    </label>
                    <SimpleSelect
                      ariaLabel="Shared state city scope"
                      className="w-full"
                      value={sharedState.selectedCity}
                      onValueChange={(val) =>
                        updateSharedStateLocal(
                          { selectedCity: val as "all" | CityId },
                          "Workbench inspector"
                        )
                      }
                      options={[
                        { value: "all", label: "All 6 Cities" },
                        ...REWDP_CITY_BASELINES.map((c) => ({
                          value: c.id,
                          label: c.name,
                        })),
                      ]}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                      Granularity
                    </label>
                    <SimpleSelect
                      ariaLabel="Aggregation granularity"
                      className="w-full"
                      value={sharedState.aggregationGranularity}
                      onValueChange={(val) =>
                        updateSharedStateLocal(
                          {
                            aggregationGranularity:
                              val as AggregationGranularity,
                          },
                          "Workbench inspector"
                        )
                      }
                      options={[
                        { value: "hourly", label: "Hourly (kW / kWh)" },
                        { value: "daily", label: "Daily Summary" },
                      ]}
                    />
                  </div>

                  <div className="flex flex-col gap-1 sm:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground">
                      Target Model Candidate
                    </label>
                    <SimpleSelect
                      ariaLabel="Target model candidate"
                      className="w-full"
                      value={sharedState.modelComparisonMode}
                      onValueChange={(val) =>
                        updateSharedStateLocal(
                          { modelComparisonMode: val as ModelCandidate },
                          "Workbench inspector"
                        )
                      }
                      options={[
                        {
                          value: "baseline_ridge",
                          label: "Ridge Regression (Linear Baseline)",
                        },
                        {
                          value: "random_forest",
                          label: "Random Forest Regressor",
                        },
                        {
                          value: "gradient_boosted",
                          label: "Gradient Boosted Trees",
                        },
                      ]}
                    />
                  </div>
                </div>

                <label className="glass-inset flex cursor-pointer items-center justify-between rounded-full px-3.5 py-2 text-xs">
                  <span className="font-medium text-foreground">
                    Exclude flagged sensor spikes (e.g. Karachi 1079 hPa)
                  </span>
                  <input
                    type="checkbox"
                    checked={sharedState.qualityFilter.excludeFlaggedSpikes}
                    onChange={(e) =>
                      updateSharedStateLocal(
                        (prev) => ({
                          ...prev,
                          qualityFilter: {
                            ...prev.qualityFilter,
                            excludeFlaggedSpikes: e.target.checked,
                          },
                        }),
                        "Quality filter toggle"
                      )
                    }
                    className="h-4 w-4 accent-primary"
                  />
                </label>

                <div>
                  <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Current `RewdpSharedState`
                  </p>
                  <pre className="glass-inset max-h-56 overflow-auto rounded-xl p-3 font-mono text-[11px] leading-relaxed text-foreground">
                    {JSON.stringify(sharedState, null, 2)}
                  </pre>
                </div>

                {lastDeltaOps.length > 0 ? (
                  <div>
                    <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Last RFC 6902 Delta
                    </p>
                    <pre className="glass-inset max-h-36 overflow-auto rounded-xl p-2.5 font-mono text-[11px] text-foreground">
                      {JSON.stringify(lastDeltaOps, null, 2)}
                    </pre>
                  </div>
                ) : null}
              </TabsContent>

              <TabsContent value="events" className="space-y-3">
                <div className="flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={eventLog.length === 0}
                    onClick={clearEventLog}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear Log
                  </Button>
                </div>
                {eventLog.length === 0 ? (
                  <EmptyState
                    title="No protocol events recorded"
                    description="Modify any shared-state filter or run an AG-UI turn to observe lifecycle and state events."
                  />
                ) : (
                  <ul className="max-h-96 space-y-2 overflow-y-auto">
                    {eventLog.map((entry, index) => (
                      <motion.li
                        key={entry.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: Math.min(index * 0.04, 0.25),
                          ease: "easeOut",
                        }}
                        className="glass-inset rounded-xl px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-foreground">
                            {entry.eventType}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {entry.timestamp.slice(11, 19)}
                          </span>
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          {entry.summary}
                        </p>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
