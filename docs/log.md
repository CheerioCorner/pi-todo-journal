---
okf_version: "0.2"
type: Log
title: pi-todo-journal 變更歷史
description: pi-todo-journal 的 append-only 文件與架構變更紀錄
status: evolving
generated: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
verified: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
tags: [log, history, changes]
---

# 變更歷史

## 2026-08-02

### Phase 2

- **Added**：checkpoint session metadata，包含 active/paused task、備註、明確完成項目與工具錯誤。
- **Added**：`/task-start`、`/task-pause`、`/task-note` commands。
- **Changed**：`/session-close` 顯示摘要並在 confirm mode 要求確認；`/task-done` 寫入前要求確認。
- **Safety**：無 UI 模式不會靜默寫入；工具錯誤保留至 recovery 摘要。
- **Tests**：新增 session summary 與 task activity 測試，總計 10 tests 通過。

## 2026-08-01

### Date and Time

- **Fix**：發現工作紀錄誤以 UTC 日期標記，改以系統本地時間作為所有日曆日期與 timestamp 的時區。
- **Tests**：新增 `date.test.ts`，覆蓋 UTC 與臺北跨日邊界。

## 2026-08-01

### Planning

- **Decision**：將 OKF Knowledge Bundle 納入 Phase 1，讓未來 AI 維運者能依固定入口理解 package。
- **Decision**：新增 `AGENTS.md` 作為 AI 工作規則，`docs/index.md` 作為 OKF 導覽入口。

### Documentation

- **Creation**：建立 `docs/index.md`、`architecture.md`、`tools.md`、`dependencies.md` 和本 `log.md`。
- **Update**：package manifest 的 `files` 納入 `docs/`、`AGENTS.md`，避免 npm tarball 缺少維運文件。
- **Update**：文件明確標示 Phase 1 尚未完成的功能，避免 AI 把 stub 誤認為完整 API。

### Implementation Context

- **Context**：Phase 1 已有 package skeleton、Markdown parser、Journal writer、checkpoint、atomic write、lock 和 lifecycle hooks。
- **Update**：完成 `/task-done`、checkpoint read/write/clear、pending recovery 提示與 dry-run 核心流程。
- **Tests**：新增 checkpoint、dry-run 與 Todo command 核心 store 測試；目前 7 tests 全部通過。
- **Next**：執行目前 Obsidian workspace 的 manual smoke test，並確認新 session 可以恢復 pending checkpoint。
