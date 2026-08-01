import type { TodoTask } from "./types.js";

const TASK_PATTERN = /^\s*- \[([ xX])\]\s+(.+?)\s*$/;

export function parseTodoMarkdown(markdown: string): TodoTask[] {
  return markdown.split(/\r?\n/).flatMap((raw, lineIndex) => {
    const match = raw.match(TASK_PATTERN);
    if (!match) return [];

    const completed = match[1].toLowerCase() === "x";
    const titleAndMeta = match[2];
    const dueDate = titleAndMeta.match(/📅\s+(\d{4}-\d{2}-\d{2})/)?.[1];
    const tags = [...titleAndMeta.matchAll(/#[\p{L}\p{N}_-]+/gu)].map((item) => item[0]);
    const priority = ["⏫", "🔼", "🔽"].find((value) => titleAndMeta.includes(value));

    return [{
      title: titleAndMeta,
      completed,
      lineIndex,
      raw,
      priority,
      tags,
      dueDate,
    }];
  });
}

export function completeTaskLine(markdown: string, task: TodoTask): string {
  const lines = markdown.split(/\r?\n/);
  lines[task.lineIndex] = task.raw.replace(/- \[[ xX]\]/, "- [x]");
  return lines.join("\n");
}

export function removeTaskLine(markdown: string, task: TodoTask): string {
  const lines = markdown.split(/\r?\n/);
  lines.splice(task.lineIndex, 1);
  return lines.join("\n");
}

export function appendCompletedTask(markdown: string, task: TodoTask, date: string): string {
  const line = `- [x] ${task.title} 📅 ${date}`;
  const trimmed = markdown.trimEnd();
  return `${trimmed}${trimmed ? "\n" : ""}${line}\n`;
}
