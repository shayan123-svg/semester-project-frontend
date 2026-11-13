"use client";

import { HttpAgent, type AgentSubscriber } from "@ag-ui/client";
import type { ResumeEntry, UserMessage } from "@ag-ui/core";
import type { Operation } from "fast-json-patch";
import { useAguiStore } from "@/store/agui-store";

let activeAgentInstance: HttpAgent | null = null;

function createSubscriber(): AgentSubscriber {
  return {
    onRunStartedEvent: ({ event }) => {
      const store = useAguiStore.getState();
      store.setConnectionStatus("streaming", null);
      store.setActiveRunId(event.runId);
      store.setPendingInterrupt(null);
      store.setStreamingTextBuffer("");
      store.clearToolCalls();
      store.appendEventLog({
        category: "lifecycle",
        eventType: "RUN_STARTED",
        summary: `Run ${event.runId} started on thread ${event.threadId}`,
      });
    },

    onRunFinishedEvent: (params) => {
      const store = useAguiStore.getState();
      store.setActiveRunId(null);
      store.setStreamingTextBuffer("");

      if (params.outcome === "interrupt") {
        store.setConnectionStatus("interrupted", null);
        store.setPendingInterrupt({
          interrupts: params.interrupts,
          receivedAt: new Date().toISOString(),
        });
        store.appendEventLog({
          category: "lifecycle",
          eventType: "RUN_INTERRUPT",
          summary: `Run paused for human approval (${params.interrupts.length} interrupt(s))`,
        });
        return;
      }

      if (params.outcome === "cancelled") {
        store.setConnectionStatus("idle", null);
        store.appendEventLog({
          category: "lifecycle",
          eventType: "RUN_CANCELLED",
          summary: `Run ${params.event.runId} cancelled`,
        });
        return;
      }

      store.setConnectionStatus("idle", null);
      store.appendEventLog({
        category: "lifecycle",
        eventType: "RUN_FINISHED",
        summary: `Run ${params.event.runId} completed`,
      });
    },

    onRunErrorEvent: ({ event }) => {
      const store = useAguiStore.getState();
      store.setActiveRunId(null);
      store.setStreamingTextBuffer("");
      store.setConnectionStatus("error", event.message);
      store.appendEventLog({
        category: "error",
        eventType: "RUN_ERROR",
        summary: event.message || "Agent execution failed",
      });
    },

    onStepStartedEvent: ({ event }) => {
      useAguiStore.getState().appendEventLog({
        category: "activity",
        eventType: "STEP_STARTED",
        summary: `Step started: ${event.stepName}`,
      });
    },

    onStepFinishedEvent: ({ event }) => {
      useAguiStore.getState().appendEventLog({
        category: "activity",
        eventType: "STEP_FINISHED",
        summary: `Step finished: ${event.stepName}`,
      });
    },

    onTextMessageContentEvent: ({ textMessageBuffer }) => {
      useAguiStore.getState().setStreamingTextBuffer(textMessageBuffer);
    },

    onTextMessageEndEvent: () => {
      useAguiStore.getState().setStreamingTextBuffer("");
    },

    onMessagesChanged: ({ messages }) => {
      useAguiStore.getState().setMessages([...messages]);
    },

    onStateSnapshotEvent: ({ event }) => {
      useAguiStore.getState().applyStateSnapshot(event.snapshot, "STATE_SNAPSHOT");
    },

    onStateDeltaEvent: ({ event }) => {
      useAguiStore
        .getState()
        .applyStateDelta(event.delta as Operation[], "STATE_DELTA");
    },

    onToolCallStartEvent: ({ event }) => {
      useAguiStore.getState().upsertToolCall({
        id: event.toolCallId,
        name: event.toolCallName,
        status: "running",
      });
      useAguiStore.getState().appendEventLog({
        category: "tool",
        eventType: "TOOL_CALL_START",
        summary: `Invoking tool: ${event.toolCallName}`,
      });
    },

    onToolCallEndEvent: ({ event, toolCallName, toolCallArgs }) => {
      useAguiStore.getState().upsertToolCall({
        id: event.toolCallId,
        name: toolCallName,
        status: "completed",
        argsPreview: JSON.stringify(toolCallArgs),
      });
      useAguiStore.getState().appendEventLog({
        category: "tool",
        eventType: "TOOL_CALL_END",
        summary: `Completed tool call: ${toolCallName}`,
      });
    },

    onToolCallResultEvent: ({ event }) => {
      useAguiStore.getState().appendEventLog({
        category: "tool",
        eventType: "TOOL_CALL_RESULT",
        summary: `Tool result received for call ${event.toolCallId}`,
      });
    },

    onActivitySnapshotEvent: ({ event }) => {
      useAguiStore.getState().appendEventLog({
        category: "activity",
        eventType: "ACTIVITY_SNAPSHOT",
        summary: `Activity updated (${event.activityType})`,
      });
    },

    onRunFailed: ({ error }) => {
      const store = useAguiStore.getState();
      store.setActiveRunId(null);
      store.setStreamingTextBuffer("");
      store.setConnectionStatus("error", error.message);
      store.appendEventLog({
        category: "error",
        eventType: "CONNECTION_FAILED",
        summary: error.message,
      });
    },
  };
}

/**
 * Send a real AG-UI run request to the configured `../backend/` endpoint.
 * Throws cleanly if no endpoint URL is configured so the UI never fakes backend activity.
 */
export async function runAguiTurn(prompt: string): Promise<void> {
  const store = useAguiStore.getState();
  const endpointUrl = store.endpointUrl.trim();
  if (!endpointUrl) {
    throw new Error(
      "AG-UI backend endpoint is not configured yet. Set NEXT_PUBLIC_AGUI_ENDPOINT or configure an endpoint once ../backend/ is running."
    );
  }

  const userMessage: UserMessage = {
    id: `msg-${Date.now()}`,
    role: "user",
    content: prompt,
  };

  const nextMessages = [...store.messages, userMessage];
  store.setMessages(nextMessages);
  store.setConnectionStatus("connecting", null);

  const agent = new HttpAgent({
    url: endpointUrl,
    threadId: store.threadId,
    initialMessages: nextMessages,
    initialState: store.sharedState,
  });

  activeAgentInstance = agent;

  try {
    await agent.runAgent(
      {
        runId: `run-${Date.now()}`,
      },
      createSubscriber()
    );
  } finally {
    if (activeAgentInstance === agent) {
      activeAgentInstance = null;
    }
  }
}

/**
 * Resume an AG-UI interrupt (Human-in-the-Loop approval/rejection).
 */
export async function resumeAguiInterrupt(
  interruptId: string,
  approved: boolean,
  note?: string
): Promise<void> {
  const store = useAguiStore.getState();
  const endpointUrl = store.endpointUrl.trim();
  if (!endpointUrl) {
    throw new Error("AG-UI backend endpoint is not configured.");
  }

  const resumeEntry: ResumeEntry = {
    interruptId,
    status: approved ? "resolved" : "cancelled",
    payload: {
      approved,
      note: note ?? "",
    },
  };

  store.setConnectionStatus("connecting", null);

  const agent = new HttpAgent({
    url: endpointUrl,
    threadId: store.threadId,
    initialMessages: store.messages,
    initialState: store.sharedState,
  });

  activeAgentInstance = agent;

  try {
    await agent.runAgent(
      {
        runId: `run-${Date.now()}`,
        resume: [resumeEntry],
      },
      createSubscriber()
    );
  } finally {
    if (activeAgentInstance === agent) {
      activeAgentInstance = null;
    }
  }
}

/** Abort any in-flight AG-UI HTTP stream. */
export function abortActiveAguiRun(): void {
  if (activeAgentInstance) {
    activeAgentInstance.abortRun();
    activeAgentInstance = null;
    const store = useAguiStore.getState();
    store.setActiveRunId(null);
    store.setStreamingTextBuffer("");
    store.setConnectionStatus(store.endpointUrl ? "idle" : "unconfigured", null);
    store.appendEventLog({
      category: "lifecycle",
      eventType: "RUN_ABORTED",
      summary: "Active run aborted by user",
    });
  }
}
