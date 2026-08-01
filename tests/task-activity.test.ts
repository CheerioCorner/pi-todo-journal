import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addCheckpointNote, updateTaskActivity } from "../src/task-activity.ts";
import { readCheckpoint } from "../src/checkpoint.ts";

test("task activity and notes update the checkpoint", async () => {
  const directory = await mkdtemp(join(tmpdir(), "pi-todo-journal-"));
  const current = join(directory, "current.md");
  const checkpoint = join(directory, "checkpoint.json");
  await writeFile(current, "- [ ] Build feature\n", "utf8");
  await writeFile(checkpoint, `${JSON.stringify({
    sessionId: "session-1",
    cwd: directory,
    startedAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
    lastEvent: "session_start",
    settledCount: 0,
    pending: true,
    notes: [],
    completedTasks: [],
    toolErrors: [],
  })}\n`, "utf8");

  const started = await updateTaskActivity(checkpoint, current, "Build feature", "active");
  assert.equal(started.ok, true);
  const noted = await addCheckpointNote(checkpoint, "Remember API docs");
  assert.equal(noted.ok, true);
  const saved = await readCheckpoint(checkpoint);
  assert.equal(saved?.activeTask, "Build feature");
  assert.equal(saved?.taskStatus, "active");
  assert.deepEqual(saved?.notes, ["Remember API docs"]);
  assert.match(await readFile(checkpoint, "utf8"), /Build feature/);
});
