import { join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { clearCheckpoint, readCheckpoint, writeCheckpoint } from "../src/checkpoint.ts";
import { taipeiDate } from "../src/date.ts";
import { defaultConfig, resolveConfigPaths } from "../src/config.ts";
import { buildDryRun } from "../src/dry-run.ts";
import { readText, withProcessLock } from "../src/file-store.ts";
import { appendJournalEntry, journalEntryFromCheckpoint } from "../src/journal-store.ts";
import { completeTask, listOpenTasks } from "../src/todo-store.ts";
import { addCheckpointNote, updateTaskActivity } from "../src/task-activity.ts";
import { formatSessionSummary, summarizeSession } from "../src/session-summary.ts";
import type { Checkpoint, TodoJournalConfig, ToolError } from "../src/types.ts";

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
      const recoveryTasks = await listOpenTasks(config.todo.current);
      const recoverySummary = formatSessionSummary(summarizeSession(existing, recoveryTasks));
      ctx.ui.notify(
        `pi-todo-journal: 發現上一個 session 尚未同步的 checkpoint。\n${recoverySummary}`,
        "warning",
      );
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
      notes: [],
      completedTasks: [],
      toolErrors: [],
    };
    await writeCheckpoint(config.checkpoint, checkpoint);
  });

  pi.on("tool_execution_end", async (event) => {
    if (!config.enabled || !checkpoint || !event.isError || explicitlyClosed) return;
    const content = Array.isArray(event.result?.content) ? event.result.content : [];
    const message = content
      .map((item: { type?: string; text?: string }) => item.type === "text" ? item.text : undefined)
      .filter((item: string | undefined): item is string => Boolean(item))
      .join(" ") || "工具執行失敗。";
    const error: ToolError = {
      toolName: event.toolName,
      message,
      occurredAt: new Date().toISOString(),
    };
    checkpoint = {
      ...checkpoint,
      updatedAt: error.occurredAt,
      toolErrors: [...(checkpoint.toolErrors ?? []), error],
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
      const tasks = await listOpenTasks(config.todo.current);
      const summary = formatSessionSummary(summarizeSession(checkpoint, tasks));
      if (dryRun) {
        const preview = await buildDryRun(
          config.todo.current,
          config.todo.done,
          join(config.journal.daily, `${today()}.md`),
        );
        ctx.ui.notify(`dry-run：不會修改檔案。\n${summary}\nTodo 數量：${preview.openTaskCount}`, "info");
        return;
      }
      if (config.mode === "manual") {
        ctx.ui.notify(`將寫入 journal：${today()}.md（manual 模式，未修改檔案）`, "info");
        return;
      }
      if (config.mode === "confirm") {
        if (!ctx.hasUI) {
          ctx.ui.notify("目前模式沒有互動式 UI；請使用 /session-close --dry-run 或在 TUI 中確認。", "warning");
          return;
        }
        const confirmed = await ctx.ui.confirm(
          "同步 session journal？",
          `${summary}\n\n這會追加摘要，不會自動完成 Todo。`,
        );
        if (!confirmed) {
          ctx.ui.notify("已取消 session journal 同步。", "info");
          return;
        }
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
      if (!ctx.hasUI) {
        ctx.ui.notify("/task-done 需要互動式確認；請在 TUI 中執行。", "warning");
        return;
      }
      const confirmed = await ctx.ui.confirm("完成這個 Todo？", title);
      if (!confirmed) {
        ctx.ui.notify("已取消 Todo 完成。", "info");
        return;
      }
      const completed = await completeTask(
        config.todo.current,
        join(config.todo.done, `${today()}.md`),
        title,
        today(),
      );
      if (completed && checkpoint) {
        checkpoint = {
          ...checkpoint,
          completedTasks: [...(checkpoint.completedTasks ?? []), title],
          updatedAt: new Date().toISOString(),
          pending: true,
        };
        await writeCheckpoint(config.checkpoint, checkpoint);
      }
      ctx.ui.notify(
        completed ? `已完成 Todo：${title}` : `找不到未完成且完全匹配的 Todo：${title}`,
        completed ? "info" : "warning",
      );
    },
  });

  pi.registerCommand("task-start", {
    description: "Start tracking one exact Todo task for this session",
    handler: async (args, ctx) => {
      const title = args.trim();
      if (!title) {
        ctx.ui.notify("請提供完整 Todo task title：/task-start <exact task title>", "warning");
        return;
      }
      const result = await updateTaskActivity(config.checkpoint, config.todo.current, title, "active");
      if (result.ok) checkpoint = result.checkpoint;
      ctx.ui.notify(result.ok ? `已開始任務：${title}` : result.reason, result.ok ? "info" : "warning");
    },
  });

  pi.registerCommand("task-pause", {
    description: "Pause tracking one exact Todo task for this session",
    handler: async (args, ctx) => {
      const title = args.trim() || checkpoint?.activeTask;
      if (!title) {
        ctx.ui.notify("請提供完整 Todo task title：/task-pause <exact task title>", "warning");
        return;
      }
      const result = await updateTaskActivity(config.checkpoint, config.todo.current, title, "paused");
      if (result.ok) checkpoint = result.checkpoint;
      ctx.ui.notify(result.ok ? `已暫停任務：${title}` : result.reason, result.ok ? "info" : "warning");
    },
  });

  pi.registerCommand("task-note", {
    description: "Add a note to the current session checkpoint",
    handler: async (args, ctx) => {
      const result = await addCheckpointNote(config.checkpoint, args);
      if (result.ok) checkpoint = result.checkpoint;
      ctx.ui.notify(result.ok ? "已加入 session 備註。" : result.reason, result.ok ? "info" : "warning");
    },
  });
}
