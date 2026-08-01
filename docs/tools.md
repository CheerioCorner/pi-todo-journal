---
okf_version: "0.2"
type: Tool Reference
title: Tools & Commands
description: pi-todo-journal 的 lifecycle hooks、commands 和核心操作
status: evolving
generated: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
verified: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
tags: [tools, commands, lifecycle, pi-extension]
---

# Tools & Commands

> 日曆日期統一使用 `Asia/Taipei`；ISO timestamp 仍以 UTC 保存，方便跨時區排序。

## Lifecycle Hooks

### `session_start`

- 載入 workspace 設定。
- 檢查 checkpoint 是否存在且仍為 pending。
- 發現 pending 時，以 warning 通知使用者。
- 建立目前 session 的 checkpoint。

### `agent_settled`

- 在 agent run 完全 settled 後更新 checkpoint。
- 增加 `settledCount`，記錄最後事件與時間。
- 不直接寫正式 Journal，避免同一 session 產生大量重複紀錄。

### `session_shutdown`

- 將最後 checkpoint 寫回磁碟。
- 在 lock 保護下追加 idempotent Journal entry。
- `quit` 目前記為 `aborted`，其他 session replacement/reload 流程記為 `pending`。
- 這是 best-effort fallback，不取代 `/session-close`。

## Registered Commands

### `/session-close`

用途：在 session 結束前，預覽或確認寫入當日 Journal。

```text
/session-close
/session-close --dry-run
```

目前行為：

- `--dry-run`：顯示 session 摘要、目前任務、工具錯誤與 Todo 數量，明確保證不修改檔案。
- `confirm` mode：先顯示摘要，再詢問使用者是否追加 Journal；沒有 UI 時安全停止。
- `manual` mode：只顯示預覽。
- `auto` mode：直接追加 Journal。
- 成功同步後清除 checkpoint，避免下一個 session 重複恢復。
- 不會僅因 session 看起來完成，就自動移動 Todo。

### `/todo-sync`

用途：顯示目前設定的 Todo workspace 和未完成任務數量。

目前不會自動完成任務；使用者可用 `/task-done` 明確指定並確認要完成的 task。

### `/task-start`、`/task-pause`

用途：以精確 task title 記錄目前正在處理或暫停的 Todo。`/task-pause` 不帶參數時會暫停目前 active task。

```text
/task-start <exact task title>
/task-pause [exact task title]
```

### `/task-note`

用途：將 session 備註寫入 checkpoint，之後會出現在 `/session-close` 摘要與 Journal。

```text
/task-note <note>
```

### `/task-done`

用途：由使用者明確指定 task title，在互動式確認後將單一未完成任務由 current 移到 done。完成後會追加完成日期，並記入本次 session 的明確完成項目。

預計介面：

```text
/task-done <exact task title>
```

## Core functions

| 函式 | 用途 |
|------|------|
| `parseTodoMarkdown` | 解析 Obsidian checkbox task、priority、tags、due date |
| `listOpenTasks` | 列出未完成 task |
| `completeTask` | 精確匹配 task，從 current 移除並寫入 done |
| `appendJournalEntry` | 追加每日 Journal，使用 session marker 防重複 |
| `writeTextAtomic` | 暫存檔 + rename 的安全寫入 |
| `withProcessLock` | 保護跨檔案讀寫流程 |

## Error boundaries

- Workspace 或檔案不存在時，操作應回傳可理解的狀態，不可破壞既有資料。
- lock 無法取得時，應停止寫入，而不是冒險覆蓋其他 process 的變更。
- Todo title 不精確匹配時，不應猜測或模糊完成其他 task。
- 非 TUI/無 UI 模式下，不呼叫互動式 confirm；`/session-close` 與 `/task-done` 會採安全提示並停止寫入。
- 工具執行錯誤會保存到 checkpoint，並在下一次摘要中顯示，避免 recovery 時遺失上下文。
