import { readText } from "./file-store.ts";
import { parseTodoMarkdown } from "./todo-markdown.ts";

export interface DryRunResult {
  changed: false;
  currentPath: string;
  donePath: string;
  journalPath: string;
  openTaskCount: number;
}

export async function buildDryRun(
  currentPath: string,
  donePath: string,
  journalPath: string,
): Promise<DryRunResult> {
  const current = await readText(currentPath);
  return {
    changed: false,
    currentPath,
    donePath,
    journalPath,
    openTaskCount: current ? parseTodoMarkdown(current).filter((task) => !task.completed).length : 0,
  };
}
