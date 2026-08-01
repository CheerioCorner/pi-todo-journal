# @cheeriocorner/pi-todo-journal

Pi extension for reliable Todo and daily journal synchronization.

> Phase 2 complete: the Obsidian Markdown MVP now includes confirmed session summaries, task activity commands, explicit Todo completion confirmation, checkpoint recovery metadata, and tool-error tracking. The public API and configuration may change before the first stable release.

## Planned behavior

- Checkpoint session progress while Pi is working.
- Recover pending work after an abnormal shutdown.
- Provide an explicit `/session-close` flow before changing Todo files.
- Keep task completion explicit instead of guessing from model output.
- Write to configurable Markdown Todo and daily journal stores.
- Include an OKF Knowledge Bundle and `AGENTS.md` so AI maintainers can understand the architecture safely.
- `/session-close --dry-run` previews without changing files.
- `/task-start <exact task title>` and `/task-pause [exact task title]` track task activity.
- `/task-note <note>` records a session note in the checkpoint.
- `/task-done <exact task title>` explicitly confirms and moves one task to the dated done file.

## Installation (future)

```bash
pi install npm:@cheeriocorner/pi-todo-journal
```

For local development:

```bash
pi -e ./extensions/todo-journal.ts
```

## Safety defaults

The extension will default to confirmation mode. It will not automatically mark a task complete solely because the model says that work appears finished. Git commit and push integration are intentionally disabled by default.

See [PLAN.md](./PLAN.md) for the staged implementation plan.
