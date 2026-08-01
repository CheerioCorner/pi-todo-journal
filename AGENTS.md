# pi-todo-journal 開發規則

## 文件閱讀指南

### 第一次接觸專案

1. 閱讀 `README.md`，了解用途與目前狀態。
2. 閱讀本文件，了解維運規則。
3. 閱讀 `docs/index.md`，取得 OKF Knowledge Bundle 導覽。
4. 閱讀 `docs/architecture.md`，理解模組與事件流程。

### 修改程式碼

1. 修改 extension 或 lifecycle hook：先讀 `docs/architecture.md` 和 `docs/tools.md`。
2. 修改 Todo/Journal 儲存邏輯：先讀 `docs/architecture.md` 和 `docs/dependencies.md`。
3. 修改 package 依賴：同步更新 `docs/dependencies.md` 和 `package.json`。
4. 每次行為變更：更新 `docs/log.md`，必要時更新 `PLAN.md`。

## 維運規則

1. 不把使用者的 workspace 路徑寫死在核心邏輯中。
2. 不根據模型自然語言猜測任務完成；只有明確確認或 command 才能移動 Todo。
3. `session_shutdown` 是 best-effort flush，不是唯一保存機制；checkpoint 和 pending recovery 必須維持。
4. Todo/Journal 寫入必須保持 idempotent，並使用 atomic write；涉及同一 workspace 時要使用 lock。
5. 預設模式是 `confirm`。不要在未經確認的情況下修改使用者任務。
6. 不在 shutdown handler 中執行不可控的網路操作。
7. Git commit/push 預設關閉，不能把使用者資料上傳到外部服務。
8. 所有 `YYYY-MM-DD` 日曆日期使用 `Asia/Taipei`；ISO timestamp 可用 UTC 保存。
9. `raw/` 知識庫資料永遠只讀；知識文件寫入 `wiki/`。

## 驗證流程

```bash
npm test
npm run typecheck
```

完成 Phase 1 前，還必須在測試 workspace 執行 manual smoke test，確認：

- `current.md` 任務可以精確移至 `done/YYYY-MM-DD.md`。
- Journal session marker 不會重複寫入。
- dry-run 不會修改檔案。
- pending checkpoint 能在下一次 `session_start` 被發現。

## 文件同步規則

程式架構、工具/command、依賴或重要決策變更時，同步更新：

- `docs/index.md`：入口與導覽
- 對應的 `docs/*.md`：詳細說明
- `docs/log.md`：append-only 變更紀錄
- `PLAN.md`：階段狀態與驗收條件（若適用）
