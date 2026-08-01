import { join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { clearCheckpoint, readCheckpoint, writeCheckpoint } from "../src/checkpoint.ts";
import { taipeiDate } from "../src/date.ts";
import { defaultConfig, resolveConfigPaths } from "../src/config.ts";
import { buildDryRun } from "../src/dry-run.ts";
import { readText, withProcessLock } from "../src/file-store.ts";
import { appendJournalEntry, journalEntryFromCheckpoint } from "../src/journal-store.ts";
import { completeTask, listOpenTasks } from "../src/todo-store.ts";
import type { Checkpoint, TodoJournalConfig } from "../src/types.ts";

function today(): string {
  return taipeiDate();
}

function sessionId(ctx: { sessionManager: { getSessionId?: () => string } }): string {
  return ctx.sessionManager.getSessionId?.() ?? `session-${process.pid}`;
}

function getConfig(): TodoJournalConfig {
  const workspace = process.env.PI_TODO_JOURNAL_WORKSPACE ?? defaultConfig().workspace;
  return resolveConfigPaths(defaultConfig(workspace));
}

async function appendJournal(
  config: TodoJournalConfig,
  checkpoint: Checkpoint,
  status: "completed" | "pending" | "aborted",
): Promise<void> {
  await appendJournalEntry(
    config.journal.daily,
    journalEntryFromCheckpoint(checkpoint, today(), status),
  );
}

export default function (pi: ExtensionAPI) {
  let config = getConfig();
  let checkpoint: Checkpoint | undefined;
  let explicitlyClosed = false;

  pi.on("session_start", async (_event, ctx) => {
    config = getConfig();
    explicitlyClosed = false;
    if (!config.enabled) return;

    const existing = await readCheckpoint(config.checkpoint);
    if (existing?.pending) {
      ctx.ui.notify("pi-todo-journal: 發現上一個 session 尚未同步的 checkpoint。", "warning");
    }

    const now = new Date().toISOString();
    checkpoint = {
      sessionId: sessionId(ctx),
      sessionFile: ctx.sessionManager.getSessionFile(),
      cwd: ctx.cwd,
      startedAt: now,
      updatedAt: now,
      lastEvent: "session_start",
      settledCount: 0,
      pending: true,
    };
    await writeCheckpoint(config.checkpoint, checkpoint);
  });

  pi.on("agent_settled", async () => {
    if (!config.enabled || !checkpoint || explicitlyClosed) return;
    checkpoint = {
      ...checkpoint,
      updatedAt: new Date().toISOString(),
      lastEvent: "agent_settled",
      settledCount: checkpoint.settledCount + 1,
      pending: true,
    };
    await writeCheckpoint(config.checkpoint, checkpoint);
  });

  pi.on("session_shutdown", async (event) => {
    if (!config.enabled || !checkpoint || explicitlyClosed) return;
    checkpoint = {
      ...checkpoint,
      updatedAt: new Date().toISOString(),
      lastEvent: "session_shutdown",
      pending: false,
    };
    await withProcessLock(config.checkpoint, async () => {
      await writeCheckpoint(config.checkpoint, checkpoint!);
      await appendJournal(config, checkpoint!, event.reason === "quit" ? "aborted" : "pending");
      await clearCheckpoint(config.checkpoint);
    });
    checkpoint = undefined;
  });

  pi.registerCommand("session-close", {
    description: "Preview or record the current Pi session in the daily journal",
    handler: async (args, ctx) => {
      if (!checkpoint) {
        ctx.ui.notify("目前沒有可同步的 session checkpoint。", "warning");
        return;
      }

      const dryRun = args.trim() === "--dry-run";
      if (dryRun) {
        const preview = await buildDryRun(
          config.todo.current,
          config.todo.done,
          join(config.journal.daily, `${today()}.md`),
        );
        ctx.ui.notify(
          `dry-run：不會修改檔案；目前有 ${preview.openTaskCount} 個未完成 Todo。`,
          "info",
        );
        return;
      }
      if (config.mode === "manual") {
        ctx.ui.notify(`將寫入 journal：${today()}.md（manual 模式，未修改檔案）`, "info");
        return;
      }
      if (config.mode === "confirm") {
        const confirmed = await ctx.ui.confirm(
          "同步 session journal？",
          "這會追加目前 session 的摘要，不會自動完成 Todo。",
        );
        if (!confirmed) return;
      }

      await withProcessLock(config.checkpoint, async () => {
        await appendJournal(config, checkpoint!, "completed");
        await clearCheckpoint(config.checkpoint);
      });
      explicitlyClosed = true;
      checkpoint = undefined;
      ctx.ui.notify("pi-todo-journal：已同步 session journal。", "info");
    },
  });

  pi.registerCommand("todo-sync", {
    description: "Show the configured Todo workspace and open task count",
    handler: async (_args, ctx) => {
      const tasks = await listOpenTasks(config.todo.current);
      ctx.ui.notify(`Todo workspace：${config.workspace}\n未完成任務：${tasks.length}`, "info");
    },
  });

  pi.registerCommand("task-done", {
    description: "Complete one exact Todo task and move it to the daily done file",
    handler: async (args, ctx) => {
      const title = args.trim();
      if (!title) {
        ctx.ui.notify("請提供完整 Todo task title：/task-done <exact task title>", "warning");
        return;
      }
      const completed = await completeTask(
        config.todo.current,
        join(config.todo.done, `${today()}.md`),
        title,
        today(),
      );
      ctx.ui.notify(
        completed ? `已完成 Todo：${title}` : `找不到未完成且完全匹配的 Todo：${title}`,
        completed ? "info" : "warning",
      );
    },
  });
}
