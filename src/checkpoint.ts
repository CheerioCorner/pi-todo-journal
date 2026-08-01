import { unlink } from "node:fs/promises";
import { readText, writeTextAtomic } from "./file-store.ts";
import type { Checkpoint } from "./types.ts";

export async function readCheckpoint(path: string): Promise<Checkpoint | undefined> {
  const content = await readText(path);
  if (!content) return undefined;

  try {
    const parsed = JSON.parse(content) as Partial<Checkpoint>;
    if (
      typeof parsed.sessionId !== "string" ||
      typeof parsed.cwd !== "string" ||
      typeof parsed.startedAt !== "string" ||
      typeof parsed.updatedAt !== "string" ||
      typeof parsed.lastEvent !== "string" ||
      typeof parsed.settledCount !== "number" ||
      typeof parsed.pending !== "boolean"
    ) {
      return undefined;
    }
    return {
      ...(parsed as Checkpoint),
      notes: Array.isArray(parsed.notes) ? parsed.notes.filter((item): item is string => typeof item === "string") : [],
      completedTasks: Array.isArray(parsed.completedTasks)
        ? parsed.completedTasks.filter((item): item is string => typeof item === "string")
        : [],
      toolErrors: Array.isArray(parsed.toolErrors)
        ? parsed.toolErrors.filter(
            (item): item is NonNullable<Checkpoint["toolErrors"]>[number] =>
              typeof item === "object" &&
              item !== null &&
              typeof item.toolName === "string" &&
              typeof item.message === "string" &&
              typeof item.occurredAt === "string",
          )
        : [],
    };
  } catch {
    return undefined;
  }
}

export async function writeCheckpoint(path: string, checkpoint: Checkpoint): Promise<void> {
  await writeTextAtomic(path, `${JSON.stringify(checkpoint, null, 2)}\n`);
}

export async function clearCheckpoint(path: string): Promise<void> {
  await unlink(path).catch((error: unknown) => {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  });
}
