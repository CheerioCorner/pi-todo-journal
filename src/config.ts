import { homedir } from "node:os";
import { join, resolve } from "node:path";
import type { TodoJournalConfig } from "./types.ts";

const DEFAULT_WORKSPACE = join(homedir(), "Obsidian");

export function defaultConfig(workspace = DEFAULT_WORKSPACE): TodoJournalConfig {
  return {
    enabled: true,
    mode: "confirm",
    workspace,
    todo: {
      current: "todos/current.md",
      backlog: "todos/backlog.md",
      done: "todos/done",
    },
    journal: {
      daily: "journal/daily",
    },
    checkpoint: ".pi-todo-journal/checkpoint.json",
    autoCompleteOnlyExplicitlyMarked: true,
  };
}

export function resolveConfigPaths(config: TodoJournalConfig): TodoJournalConfig {
  return {
    ...config,
    todo: {
      ...config.todo,
      current: resolve(config.workspace, config.todo.current),
      backlog: resolve(config.workspace, config.todo.backlog),
      done: resolve(config.workspace, config.todo.done),
    },
    journal: {
      daily: resolve(config.workspace, config.journal.daily),
    },
    checkpoint: resolve(config.workspace, config.checkpoint),
  };
}
