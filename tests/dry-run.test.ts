import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildDryRun } from "../src/dry-run.ts";

test("dry-run reports changes without modifying Todo files", async () => {
  const directory = await mkdtemp(join(tmpdir(), "pi-todo-journal-"));
  const current = join(directory, "current.md");
  const done = join(directory, "done.md");
  const journal = join(directory, "journal.md");
  const original = "# Tasks\n- [ ] Keep task\n";
  await writeFile(current, original, "utf8");

  const result = await buildDryRun(current, done, journal);
  assert.equal(result.changed, false);
  assert.equal(result.openTaskCount, 1);
  assert.equal(await readFile(current, "utf8"), original);
});
