import { join } from "node:path";
import { readText, writeTextAtomic } from "./file-store.ts";
import type { Checkpoint, JournalEntry } from "./types.js";

export function journalPath(dailyDirectory: string, date: string): string {
  return join(dailyDirectory, `${date}.md`);
}

export function formatJournalEntry(entry: JournalEntry): string {
  const lines = [
    "",
    `<!-- pi-todo-journal:${entry.sessionId} -->`,
    `### Pi session ${entry.sessionId}`,
    `- 狀態：${entry.status}`,
    `- 日期：${entry.date}`,
  ];
  if (entry.completed.length > 0) {
    lines.push("- 完成項目：", ...entry.completed.map((item) => `  - ${item}`));
  }
  if (entry.notes.length > 0) {
    lines.push("- 備註：", ...entry.notes.map((item) => `  - ${item}`));
  }
  lines.push("");
  return `${lines.join("\n")}\n`;
}

export async function appendJournalEntry(
  dailyDirectory: string,
  entry: JournalEntry,
): Promise<boolean> {
  const path = journalPath(dailyDirectory, entry.date);
  const existing = await readText(path);
  const marker = `<!-- pi-todo-journal:${entry.sessionId} -->`;
  if (existing?.includes(marker)) return false;

  const heading = existing ?? `---\ndate: ${entry.date}\ntags: [daily]\n---\n\n# ${entry.date}\n`;
  await writeTextAtomic(path, `${heading}${formatJournalEntry(entry)}`);
  return true;
}

export function journalEntryFromCheckpoint(
  checkpoint: Checkpoint,
  date: string,
  status: JournalEntry["status"],
): JournalEntry {
  const notes = [
    `checkpoint 次數：${checkpoint.settledCount}`,
    `最後事件：${checkpoint.lastEvent}`,
    ...(checkpoint.notes ?? []),
    ...(checkpoint.activeTask
      ? [`目前任務：${checkpoint.activeTask}（${checkpoint.taskStatus ?? "active"}）`]
      : []),
    ...(checkpoint.toolErrors ?? []).map((error) => `工具錯誤（${error.toolName}）：${error.message}`),
  ];
  return {
    sessionId: checkpoint.sessionId,
    date,
    title: `Pi session ${checkpoint.sessionId}`,
    completed: checkpoint.completedTasks ?? [],
    notes,
    status,
  };
}
