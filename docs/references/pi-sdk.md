---
okf_version: "0.2"
type: Reference
title: Pi SDK lifecycle reference
description: pi-todo-journal 使用的 Pi extension lifecycle API 摘要
status: reference
generated: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
verified: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
tags: [reference, pi-sdk, lifecycle]
---

# Pi SDK lifecycle reference

本頁是 `pi-todo-journal` 對 Pi SDK 的最小使用摘要，不取代 Pi 官方文件。

## 使用中的事件

- `session_start`：session 啟動、載入、reload 或 session replacement 後觸發。
- `agent_settled`：agent run 已結束，且沒有 pending retry、compaction retry 或 queued continuation。
- `session_shutdown`：session runtime 被 teardown 前觸發，適合清理和 best-effort 保存狀態。

## 使用中的 API

- `ctx.sessionManager.getSessionFile()`：取得目前 session file。
- `ctx.sessionManager.getSessionId()`：取得 session ID（若版本提供）。
- `ctx.cwd`：目前工作目錄。
- `ctx.ui.notify()`：顯示 checkpoint recovery 或同步結果。
- `ctx.ui.confirm()`：`confirm` mode 中詢問是否寫入 Journal。
- `pi.registerCommand()`：註冊 `/session-close` 和 `/todo-sync`。

## 版本注意

實際 Pi API 以目前 peer dependency 和 Pi 官方 `docs/extensions.md` 為準。若 lifecycle event 或 session manager API 改變，必須同步更新 `src/`、本頁與 `docs/architecture.md`。
