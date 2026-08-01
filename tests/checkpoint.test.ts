import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { clearCheckpoint, readCheckpoint, writeCheckpoint } from "../src/checkpoint.ts";

test("checkpoint can be written, recovered, and cleared", async () => {
  const directory = await mkdtemp(join(tmpdir(), "pi-todo-journal-"));
  const path = join(directory, "checkpoint.json");
  const checkpoint = {
    sessionId: "session-1",
    cwd: directory,
    startedAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:01:00.000Z",
    lastEvent: "agent_settled" as const,
    settledCount: 1,
    pending: true as const,
    notes: ["checkpoint note"],
    completedTasks: ["Done task"],
    toolErrors: [],
  };
  await writeCheckpoint(path, checkpoint);
  assert.deepEqual(await readCheckpoint(path), checkpoint);
  assert.match(await readFile(path, "utf8"), /session-1/);
  await clearCheckpoint(path);
  assert.equal(await readCheckpoint(path), undefined);
});
