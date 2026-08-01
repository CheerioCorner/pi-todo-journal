import test from "node:test";
import assert from "node:assert/strict";
import { formatSessionSummary, summarizeSession } from "../src/session-summary.ts";

test("session summary includes task activity and tool errors", () => {
  const summary = summarizeSession({
    sessionId: "session-1",
    cwd: "/tmp",
    startedAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:01:00.000Z",
    lastEvent: "agent_settled",
    settledCount: 1,
    pending: true,
    activeTask: "Build feature",
    taskStatus: "paused",
    notes: ["API docs"],
    completedTasks: ["Prepare design"],
    toolErrors: [{ toolName: "bash", message: "failed", occurredAt: "now" }],
  }, []);
  const text = formatSessionSummary(summary);
  assert.match(text, /Build feature/);
  assert.match(text, /Prepare design/);
  assert.match(text, /bash: failed/);
});
