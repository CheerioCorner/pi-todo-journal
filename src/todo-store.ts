import { readText, withProcessLock, writeTextAtomic } from "./file-store.ts";
import { appendCompletedTask, parseTodoMarkdown, removeTaskLine } from "./todo-markdown.ts";
import type { TodoTask } from "./types.ts";

export async function listOpenTasks(currentPath: string): Promise<TodoTask[]> {
  const markdown = await readText(currentPath);
  if (markdown === undefined) return [];
  return parseTodoMarkdown(markdown).filter((task) => !task.completed);
}

export async function findOpenTask(currentPath: string, title: string): Promise<TodoTask | undefined> {
  const markdown = await readText(currentPath);
  if (markdown === undefined) return undefined;
  return parseTodoMarkdown(markdown).find((task) => !task.completed && task.title === title);
}

export async function completeTask(
  currentPath: string,
  donePath: string,
  title: string,
  date: string,
): Promise<boolean> {
  return withProcessLock(currentPath, async () => {
    const current = await readText(currentPath);
    if (current === undefined) return false;

    const task = parseTodoMarkdown(current).find((candidate) =>
      !candidate.completed && candidate.title === title,
    );
    if (!task) return false;

    const done = await readText(donePath) ?? `# ${date} 完成紀錄\n\n## ✅ 已完成\n`;
    await writeTextAtomic(currentPath, removeTaskLine(current, task));
    await writeTextAtomic(donePath, appendCompletedTask(done, task, date));
    return true;
  });
}
