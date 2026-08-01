import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appendJournalEntry } from "../src/journal-store.ts";

test("journal append is idempotent", async () => {
  const directory = await mkdtemp(join(tmpdir(), "pi-todo-journal-"));
  const entry = {
    sessionId: "session-test",
    date: "2026-08-01",
    title: "Test",
    completed: ["A task"],
    notes: [],
    status: "completed" as const,
  };
  assert.equal(await appendJournalEntry(directory, entry), true);
  assert.equal(await appendJournalEntry(directory, entry), false);
  const content = await readFile(join(directory, "2026-08-01.md"), "utf8");
  assert.equal((content.match(/pi-todo-journal:session-test/g) ?? []).length, 1);
});
