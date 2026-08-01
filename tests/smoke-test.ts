import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildDryRun } from "../src/dry-run.ts";
import { appendJournalEntry } from "../src/journal-store.ts";
import { completeTask } from "../src/todo-store.ts";
import { clearCheckpoint, readCheckpoint, writeCheckpoint } from "../src/checkpoint.ts";

const date = "2026-08-01";
const workspace = await mkdtemp(join(tmpdir(), "pi-todo-journal-smoke-"));
const current = join(workspace, "todos", "current.md");
const done = join(workspace, "todos", "done", `${date}.md`);
const journal = join(workspace, "journal", "daily");
const checkpoint = join(workspace, ".pi-todo-journal", "checkpoint.json");
await mkdir(join(workspace, "todos"), { recursive: true });
await writeFile(current, "# Tasks\n- [ ] Smoke task #test\n- [ ] Leave open\n", "utf8");

const preview = await buildDryRun(current, done, join(journal, `${date}.md`));
assert.equal(preview.changed, false);
assert.equal(preview.openTaskCount, 2);
assert.equal(await readFile(current, "utf8"), "# Tasks\n- [ ] Smoke task #test\n- [ ] Leave open\n");

assert.equal(await completeTask(current, done, "Smoke task #test", date), true);
assert.match(await readFile(done, "utf8"), /Smoke task #test/);
assert.equal((await readFile(current, "utf8")).includes("Smoke task"), false);

const sessionCheckpoint = {
  sessionId: "smoke-session",
  cwd: workspace,
  startedAt: `${date}T00:00:00.000Z`,
  updatedAt: `${date}T00:01:00.000Z`,
  lastEvent: "agent_settled" as const,
  settledCount: 1,
  pending: true,
};
await writeCheckpoint(checkpoint, sessionCheckpoint);
assert.equal((await readCheckpoint(checkpoint))?.pending, true);

const entry = {
  sessionId: sessionCheckpoint.sessionId,
  date,
  title: "Smoke",
  completed: ["Smoke task #test"],
  notes: [],
  status: "completed" as const,
};
await appendJournalEntry(journal, entry);
assert.equal(await appendJournalEntry(journal, entry), false);
await clearCheckpoint(checkpoint);
assert.equal(await readCheckpoint(checkpoint), undefined);

console.log(`smoke test passed: ${workspace}`);
