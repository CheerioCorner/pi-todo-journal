---
okf_version: "0.2"
title: pi-todo-journal Knowledge Bundle
description: OKF knowledge bundle for the pi-todo-journal Pi package
---

# pi-todo-journal Knowledge Bundle

本 Knowledge Bundle 使用 OKF（Open Knowledge Format）記錄 `pi-todo-journal` 的架構、Pi lifecycle hooks、commands、依賴與維運規則，讓人類與 AI 都能快速理解並安全修改 package。

## Quick Start

### 第一次接觸

1. 閱讀 [README.md](../README.md)，了解目標和目前狀態。
2. 閱讀 [AGENTS.md](../AGENTS.md)，了解維運規則。
3. 閱讀 [architecture.md](./architecture.md)，了解 session、checkpoint、Todo 和 Journal 的資料流。

### 要修改程式碼

1. 修改事件流程：閱讀 [architecture.md](./architecture.md)。
2. 修改 commands 或工具：閱讀 [tools.md](./tools.md)。
3. 修改依賴或 package manifest：閱讀 [dependencies.md](./dependencies.md)。
4. 修改後執行 `npm test` 和 `npm run typecheck`。
5. 將重要變更追加到 [log.md](./log.md)。

## Documents

| 文件 | 類型 | 說明 |
|------|------|------|
| [architecture.md](./architecture.md) | Architecture | 模組、事件、資料流和安全邊界 |
| [tools.md](./tools.md) | Tool / Command Reference | 已有與規劃中的 commands 和操作 |
| [dependencies.md](./dependencies.md) | Dependency Reference | runtime、peer、dev dependencies 與版本策略 |
| [log.md](./log.md) | Log | append-only 變更歷史 |

## Source of Truth

- 產品與階段計畫：[`../PLAN.md`](../PLAN.md)
- Pi extension entrypoint：[`../extensions/todo-journal.ts`](../extensions/todo-journal.ts)
- 純函式核心：[`../src/`](../src/)
- 測試：[`../tests/`](../tests/)

## OKF 維護原則

- Frontmatter 使用 `okf_version: "0.2"`。
- 文件以繁體中文為主，程式名稱和 API 保留原文。
- `log.md` 只追加，不刪除歷史紀錄。
- 架構或 API 改變時，先更新對應文件，再更新 log。
- 文件描述必須與實際程式碼一致；尚未實作的功能要明確標記為「規劃中」。

## 時區規則

所有日曆日期使用 `Asia/Taipei`；UTC 僅用於保存帶時間的 ISO timestamp。這可避免臺北時間跨日後，Journal、done 檔案或 Todo 日期被寫成前一天。

## Phase 2 驗證

- `npm test`：10 tests passed。
- `npm run smoke`：使用隔離 temporary workspace 通過 Todo、Journal、checkpoint、dry-run 流程。
- `npm run typecheck`：通過。
- `npm pack --dry-run`：確認 OKF 文件與 runtime source 都會被打包。

*Last updated: 2026-08-02*
