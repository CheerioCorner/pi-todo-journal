export type SyncMode = "manual" | "confirm" | "auto";
export type TaskActivityStatus = "active" | "paused";

export interface ToolError {
  toolName: string;
  message: string;
  occurredAt: string;
}

export interface TodoJournalConfig {
  enabled: boolean;
  mode: SyncMode;
  workspace: string;
  todo: {
    current: string;
    backlog: string;
    done: string;
  };
  journal: {
    daily: string;
  };
  checkpoint: string;
  autoCompleteOnlyExplicitlyMarked: boolean;
}

export interface TodoTask {
  title: string;
  completed: boolean;
  lineIndex: number;
  raw: string;
  priority?: string;
  tags: string[];
  dueDate?: string;
}

export interface Checkpoint {
  sessionId: string;
  sessionFile?: string;
  cwd: string;
  startedAt: string;
  updatedAt: string;
  lastEvent: "session_start" | "agent_settled" | "session_shutdown";
  settledCount: number;
  pending: boolean;
  activeTask?: string;
  taskStatus?: TaskActivityStatus;
  notes?: string[];
  completedTasks?: string[];
  toolErrors?: ToolError[];
}

export interface JournalEntry {
  sessionId: string;
  date: string;
  title: string;
  completed: string[];
  notes: string[];
  status: "completed" | "pending" | "aborted";
}
