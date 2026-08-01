---
okf_version: "0.2"
type: Architecture
title: pi-todo-journal 系統架構
description: session lifecycle、checkpoint、Markdown Todo 與 Journal 的資料流
status: evolving
generated: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
verified: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
tags: [architecture, pi-extension, todo, journal, obsidian]
---

# Architecture Overview

## 目標

`pi-todo-journal` 將 Pi session 的工作狀態保存到 checkpoint，並在明確確認後同步 Obsidian Markdown Todo 和每日 Journal。第一階段不依賴外部服務，也不讓模型自行猜測任務是否完成。

## 目錄與責任

```text
pi-todo-journal/
├── extensions/todo-journal.ts  # Pi extension entrypoint、events、commands
├── src/config.ts               # 預設設定與 workspace 路徑解析
├── src/types.ts                # 設定、task、checkpoint、journal 型別
├── src/file-store.ts           # read、atomic write、process lock
├── src/todo-markdown.ts         # 純函式 Markdown task parser / formatter
├── src/todo-store.ts            # Todo list / complete task 操作
├── src/journal-store.ts         # Journal append 與 idempotency marker
├── tests/                       # 純函式與 store 測試
├── docs/                        # 本 OKF Knowledge Bundle
└── PLAN.md                      # Phase 0–5 計畫與驗收條件
```

## Pi lifecycle 資料流

```text
session_start
  ├─ 讀取設定
  ├─ 檢查上一個 pending checkpoint
  └─ 建立本 session checkpoint
       │
       ▼
agent_settled（每次 agent 完全穩定後）
  └─ 更新 checkpoint：時間、事件、settledCount
       │
       ├─ /session-close（正式、可確認的同步入口）
       │      └─ 追加每日 Journal；不自動完成 Todo
       │
       ▼
session_shutdown
  └─ best-effort 保存 checkpoint + idempotent Journal entry
```

## 核心安全設計

### Checkpoint

Checkpoint 儲存在設定的 workspace 下，預設為 `.pi-todo-journal/checkpoint.json`。它記錄 session ID、session file、cwd、時間、最後事件和 settled 次數，也保存目前 task、active/paused 狀態、session 備註、明確完成項目與工具錯誤。下次 `session_start` 若看見 `pending: true`，會提示使用者有未同步狀態；摘要可協助恢復工作上下文。

### Idempotency

Journal entry 使用 `<!-- pi-todo-journal:<sessionId> -->` marker。重複收到 shutdown 或重跑同步時，先檢查 marker，不會追加第二份相同 session 記錄。

### Atomic write 與 lock

寫檔先寫入同目錄暫存檔，再 rename 到目標檔案。需要跨讀寫流程保護時，使用 `<target>.lock` process lock，避免多個 Pi process 同時修改造成覆寫。

### Todo 完成邊界

Todo store 只接受精確 task title，且只處理尚未完成的 task。完成時從 current Markdown 移除，並追加至 done Markdown；`/task-done` 會在寫入前要求使用者確認。第一階段和第二階段都不透過 LLM 判斷完成，也不會自動掃描所有工作結果來移動任務。

## 設定與路徑

`defaultConfig()` 提供相對於 workspace 的路徑；`resolveConfigPaths()` 將它們轉成絕對路徑。未來應加入全域/專案設定檔，但核心不得寫死 `C:/Cheerio/Obsidian`。

所有檔名中的日曆日期（Journal、done archive、完成日期）使用 `Asia/Taipei`，不可使用 `Date#toISOString().slice(0, 10)`，因為那會以 UTC 日期造成臺北跨日錯誤。

## 已知限制

- 目前 extension 使用環境變數 `PI_TODO_JOURNAL_WORKSPACE` 或 `$HOME/Obsidian`，完整設定檔尚未完成。
- `/todo-sync` 目前只顯示 workspace 與未完成任務數量；任務必須透過 `/task-done` 明確確認後完成。
- Session 摘要目前由 checkpoint metadata 組成，不會自動生成自然語言總結，也不會呼叫外部模型。
- 非正常終止如斷電或 `kill -9` 可能無法執行 shutdown；checkpoint 只保證下次啟動能提示 pending 狀態。
- shutdown 不應呼叫網路服務；Notion adapter 留待後續 phase。

## Related Documents

- [tools.md](./tools.md) — commands 和操作介面
- [dependencies.md](./dependencies.md) — 依賴與執行環境
- [../AGENTS.md](../AGENTS.md) — AI 維運規則
- [../PLAN.md](../PLAN.md) — 階段計畫
