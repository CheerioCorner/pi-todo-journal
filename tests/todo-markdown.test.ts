import test from "node:test";
import assert from "node:assert/strict";
import { appendCompletedTask, parseTodoMarkdown, removeTaskLine } from "../src/todo-markdown.ts";

test("parses open and completed Obsidian tasks", () => {
  const tasks = parseTodoMarkdown("# Tasks\n- [ ] Ship feature ⏫ #pi 📅 2026-08-01\n- [x] Existing task #meta\n");
  assert.equal(tasks.length, 2);
  assert.equal(tasks[0].completed, false);
  assert.deepEqual(tasks[0].tags, ["#pi"]);
  assert.equal(tasks[0].dueDate, "2026-08-01");
  assert.equal(tasks[1].completed, true);
});

test("removes a task and appends it to done format", () => {
  const markdown = "# Tasks\n- [ ] Ship feature\n- [ ] Keep this\n";
  const task = parseTodoMarkdown(markdown)[0];
  assert.equal(removeTaskLine(markdown, task), "# Tasks\n- [ ] Keep this\n");
  assert.equal(appendCompletedTask("# Done\n", task, "2026-08-01"), "# Done\n- [x] Ship feature 📅 2026-08-01\n");
});
