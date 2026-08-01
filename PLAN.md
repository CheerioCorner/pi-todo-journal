# pi-todo-journal 計畫

> 狀態：Phase 2 實作完成，待 TUI 驗收
> 建立日期：2026-08-01
> 目標：把 Pi session 的工作狀態、Todo 與每日 Journal 可靠地串起來，先服務 Obsidian Markdown，再逐步抽象成可分享的 Pi package。

## 產品原則

1. 不猜測任務是否完成；只有明確標記的任務才能自動完成。
2. `session_shutdown` 是 best-effort 收尾，不是唯一保存機制。
3. 用 checkpoint 降低非正常關閉造成的資料遺失。
4. 預設採 `confirm`，正式寫入前讓使用者確認。
5. 所有同步操作必須可重跑而不重複寫入（idempotent）。
6. 優先支援本地 Markdown；Git、Notion 和其他後端延後處理。
7. 所有日曆日期以 `Asia/Taipei` 計算，不直接使用 UTC 日期。

## 階段規劃

### Phase 0 — 決策與計畫（本階段）

- [x] 確認 package 名稱：`pi-todo-journal`
- [x] 確認 Pi lifecycle hooks 可用：`session_start`、`agent_settled`、`session_shutdown`
- [x] 確認正式收尾入口：`/session-close`
- [x] 確認預設策略：`confirm`
- [x] 將本計畫保存至專案與知識庫

### Phase 1 — Obsidian Markdown MVP（目前）

目標：在目前的 `C:/Cheerio/Obsidian` 環境中，可靠完成 Todo/Journal 的讀取、checkpoint 和收尾同步。

**目前進度：** Phase 1 已完成：package skeleton、OKF Knowledge Bundle、Todo parser/store、Journal append、checkpoint recovery、commands、atomic write、process lock、dry-run 與測試均已完成。已使用隔離測試 workspace 完成核心 smoke test；實際 Pi TUI 啟動測試仍屬後續發布驗證。

- [x] 建立 package manifest 與 extension entrypoint
- [x] 建立 OKF Knowledge Bundle：`AGENTS.md`、`docs/index.md`、architecture、tools、dependencies、log 與 references
- [x] 將 OKF 維運文件納入 npm package files
- [x] 建立可設定的 workspace / Todo / Journal 路徑
- [x] 日期統一使用 `Asia/Taipei`，避免 UTC 跨日造成紀錄日期錯誤
- [x] 實作 Markdown Todo parser/writer 基礎函式
- [x] 實作每日 Journal append writer
- [x] 實作 session checkpoint 基礎流程
- [x] 完成 pending recovery 與清理策略
- [x] 實作 `/session-close`、`/todo-sync`、`/task-done` 的完整流程
- [x] 接上 `session_start`、`agent_settled`、`session_shutdown`
- [x] 加入 idempotency、atomic write、基本 lock
- [x] 建立基礎單元測試
- [x] 使用隔離測試 workspace 執行 Todo、Journal、checkpoint、dry-run smoke test
- [ ] 實際 Pi TUI 安裝/啟動 smoke test（列入 Phase 4 package 驗證）

**Phase 1 驗收條件：**

- 明確完成的任務能從 `current.md` 移至 `done/YYYY-MM-DD.md`。
- 每日 Journal 會追加一次 session 摘要，不會因重跑而重複。
- `/session-close --dry-run` 不會修改檔案。
- Pi 非正常關閉後，下次啟動能提示 pending checkpoint。
- 不設定 workspace 或檔案不存在時，不會破壞既有資料。

**Phase 1 驗收結果：** 7 個自動化測試與 typecheck 通過；核心檔案操作不會寫入實際 Obsidian workspace。實際 TUI 啟動測試留到 package 安裝驗證，避免開發測試污染現有 Todo。

### Phase 2 — 使用體驗與確認流程

- [x] 做完整的 confirm UI
- [x] 支援 task start/pause/note
- [x] 顯示本次 session 的摘要、工具錯誤與候選完成項
- [x] 增加更完整的恢復與錯誤提示

**Phase 2 實作結果：** checkpoint 現在保存目前任務、active/paused 狀態、session 備註、明確完成的任務與工具錯誤；`/session-close` 會先顯示 session 摘要並在 confirm mode 要求確認；新增 `/task-start`、`/task-pause`、`/task-note`；`/task-done` 在寫入前要求確認；無 UI 模式採安全提示，不會靜默寫入。

### Phase 3 — Adapter 與多使用者設定

- [ ] 抽象 `TaskStore` 與 `JournalStore`
- [ ] 支援不同 Markdown 目錄結構
- [ ] 支援環境變數、全域設定與專案設定
- [ ] 確認多 session lock 與衝突處理

### Phase 4 — 發布 package

- [ ] 補齊 README、CHANGELOG、LICENSE 和 API 文件
- [ ] npm package metadata 與 `pi` manifest
- [ ] CI：typecheck、test、package smoke test
- [ ] 發布 Git tag 與 npm package
- [ ] 以目前 Obsidian workspace 實際安裝驗證

### Phase 5 — 延伸整合（之後再決定）

- [ ] Notion adapter
- [ ] Git commit/push（預設關閉）
- [ ] GitHub Issues / Linear 等外部 TaskStore

## 非目標

- 不在第一版自動呼叫模型判斷任務是否完成。
- 不在 shutdown handler 中執行不可控的網路操作。
- 不把 `C:/Cheerio/Obsidian` 寫死在可發布 package 的核心邏輯。
- 不在第一版同時支援所有 Todo 應用程式。

## Phase 1 完成摘要

- 2026-08-01：完成 Obsidian Markdown MVP、OKF bundle、checkpoint recovery、explicit Todo completion、dry-run、atomic write、process lock。
- 2026-08-01：`npm test` 8 tests passed；`npm run smoke` passed；`npm run typecheck` passed；`npm pack --dry-run` 確認文件與程式碼會進入 tarball。
- 2026-08-01：實際 Pi TUI 啟動測試延後到 Phase 4 package 安裝驗證，避免污染現有 workspace。
- 2026-08-01：修正日期策略，所有日曆日期改由 `Asia/Taipei` 計算。

## 下一階段

Phase 3 將抽象 `TaskStore` / `JournalStore` adapters，並處理不同 Markdown 目錄結構、設定來源、多 session lock 與衝突處理。Phase 2 的實際 Pi TUI 驗收仍需在 Phase 4 package 安裝驗證中完成。

## GitHub Repository

- **Repo**: https://github.com/CheerioCorner/pi-todo-journal
- **Visibility**: Public
- **Branch protection**: 需要 PR 才能 merge（與 pi-plannotator-auto 一致）
- **Settings**:
  - `delete_branch_on_merge: true`
  - `has_issues: true`
  - `has_projects: true`
  - `has_wiki: true`
  - `secret_scanning: enabled`
  - `push_protection: enabled`

## 變更紀錄

- 2026-08-01：建立計畫；決定以 `pi-todo-journal` 作為 package 名稱，先做 Obsidian Markdown MVP。
- 2026-08-01：將 OKF Knowledge Bundle 納入 Phase 1。
- 2026-08-01：完成 Phase 1 驗收，保留實際 TUI 安裝測試至 Phase 4。
- 2026-08-01：Phase 1 推送至 GitHub，建立公開 repo 并設定 branch protection。
- 2026-08-02：Phase 2 完成 session confirm UI、task activity commands、session summary 與 tool error recovery metadata；自動化測試與 typecheck 通過。
