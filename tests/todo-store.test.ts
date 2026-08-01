import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { completeTask, listOpenTasks } from "../src/todo-store.ts";

test("completes an exact open task and writes done record", async () => {
  const directory = await mkdtemp(join(tmpdir(), "pi-todo-journal-"));
  const current = join(directory, "current.md");
  const done = join(directory, "done.md");
  await writeFile(current, "# Tasks\n- [ ] Ship feature #pi\n- [ ] Keep this\n", "utf8");

  assert.equal(await completeTask(current, done, "Ship feature #pi", "2026-08-01"), true);
  assert.equal(await completeTask(current, done, "Ship feature #pi", "2026-08-01"), false);
  assert.equal(await readFile(current, "utf8"), "# Tasks\n- [ ] Keep this\n");
  assert.match(await readFile(done, "utf8"), /- \[x\] Ship feature #pi 📅 2026-08-01/);
});

test("lists only open tasks", async () => {
  const directory = await mkdtemp(join(tmpdir(), "pi-todo-journal-"));
  const current = join(directory, "current.md");
  await writeFile(current, "- [ ] Open\n- [x] Done\n", "utf8");
  assert.deepEqual((await listOpenTasks(current)).map((task) => task.title), ["Open"]);
});
