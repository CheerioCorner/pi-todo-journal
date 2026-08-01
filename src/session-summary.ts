import type { Checkpoint, JournalEntry, TodoTask, ToolError } from "./types.ts";

export interface SessionSummary {
  sessionId: string;
  status: JournalEntry["status"];
  activeTask?: string;
  taskStatus?: Checkpoint["taskStatus"];
  completedTasks: string[];
  notes: string[];
  toolErrors: ToolError[];
  openTasks: TodoTask[];
}

export function summarizeSession(checkpoint: Checkpoint, openTasks: TodoTask[]): SessionSummary {
  return {
    sessionId: checkpoint.sessionId,
    status: checkpoint.pending ? "pending" : "completed",
    activeTask: checkpoint.activeTask,
    taskStatus: checkpoint.taskStatus,
    completedTasks: checkpoint.completedTasks ?? [],
    notes: checkpoint.notes ?? [],
    toolErrors: checkpoint.toolErrors ?? [],
    openTasks,
  };
}

export function formatSessionSummary(summary: SessionSummary): string {
  const lines = [
    `Session：${summary.sessionId}`,
    `狀態：${summary.status}`,
    `未完成 Todo：${summary.openTasks.length}`,
  ];
  if (summary.activeTask) lines.push(`目前任務：${summary.activeTask}（${summary.taskStatus ?? "active"}）`);
  if (summary.completedTasks.length > 0) lines.push(`候選完成項：${summary.completedTasks.join("、")}`);
  if (summary.notes.length > 0) lines.push(`備註：${summary.notes.join("；")}`);
  if (summary.toolErrors.length > 0) {
    lines.push(`工具錯誤：${summary.toolErrors.map((error) => `${error.toolName}: ${error.message}`).join("；")}`);
  }
  return lines.join("\n");
}
