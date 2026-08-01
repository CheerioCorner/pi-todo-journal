import { readCheckpoint } from "./checkpoint.ts";
import { taipeiNow } from "./date.ts";
import { readText, withProcessLock, writeTextAtomic } from "./file-store.ts";
import { parseTodoMarkdown } from "./todo-markdown.ts";
import type { Checkpoint, TaskActivityStatus } from "./types.ts";

export async function updateTaskActivity(
  checkpointPath: string,
  currentPath: string,
  title: string,
  status: TaskActivityStatus,
): Promise<{ ok: true; checkpoint: Checkpoint } | { ok: false; reason: string }> {
  return withProcessLock(checkpointPath, async () => {
    const markdown = await readText(currentPath);
    if (markdown === undefined) return { ok: false, reason: "Todo 檔案不存在。" };
    const task = parseTodoMarkdown(markdown).find((item) => !item.completed && item.title === title);
    if (!task) return { ok: false, reason: "找不到未完成且完全匹配的 Todo。" };

    const checkpoint = await readCheckpoint(checkpointPath);
    if (!checkpoint) return { ok: false, reason: "目前沒有 active session checkpoint。" };
    const updated: Checkpoint = {
      ...checkpoint,
      activeTask: title,
      taskStatus: status,
      updatedAt: new Date().toISOString(),
      pending: true,
    };
    await writeTextAtomic(checkpointPath, `${JSON.stringify(updated, null, 2)}\n`);
    return { ok: true, checkpoint: updated };
  });
}

export async function addCheckpointNote(
  checkpointPath: string,
  note: string,
): Promise<{ ok: true; checkpoint: Checkpoint } | { ok: false; reason: string }> {
  const trimmed = note.trim();
  if (!trimmed) return { ok: false, reason: "備註不可為空白。" };
  return withProcessLock(checkpointPath, async () => {
    const checkpoint = await readCheckpoint(checkpointPath);
    if (!checkpoint) return { ok: false, reason: "目前沒有 active session checkpoint。" };
    const updated: Checkpoint = {
      ...checkpoint,
      notes: [...(checkpoint.notes ?? []), trimmed],
      updatedAt: taipeiNow(),
      pending: true,
    };
    await writeTextAtomic(checkpointPath, `${JSON.stringify(updated, null, 2)}\n`);
    return { ok: true, checkpoint: updated };
  });
}
