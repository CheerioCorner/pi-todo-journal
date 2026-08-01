---
okf_version: "0.2"
type: Dependency Reference
title: Dependencies
description: pi-todo-journal 的依賴、執行環境與 package 載入方式
status: evolving
generated: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
verified: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
tags: [dependencies, npm, pi-extension, typescript]
---

# Dependencies

## Runtime / Peer Dependencies

| 套件 | 類型 | 版本 | 用途 |
|------|------|------|------|
| `@earendil-works/pi-coding-agent` | peerDependency | `>=0.74.0` | `ExtensionAPI`、lifecycle hooks、UI、session context |

第一階段只使用 Node.js built-ins（`node:fs/promises`、`node:path`、`node:os`），不引入 runtime third-party dependency。

## Development Dependencies

| 套件 | 類型 | 用途 |
|------|------|------|
| `@earendil-works/pi-coding-agent` | devDependency | TypeScript typecheck 與 extension 開發 |
| `@types/node` | devDependency | Node.js API 型別 |
| `typebox` | devDependency | 保留給未來 custom tool schema |
| `typescript` | devDependency | typecheck |
| `tsx` | devDependency | 在 Node 18+ 開發環境執行 TypeScript tests |

## Package 載入

`package.json` 透過以下 manifest 告訴 Pi 載入 extension：

```json
{
  "pi": {
    "extensions": ["./extensions"]
  }
}
```

發佈 package 時，`extensions/`、`src/`、`docs/`、`AGENTS.md`、`PLAN.md` 和 README 必須包含在 tarball 中，讓使用者與 AI 維運者可以取得完整架構資訊。

## Compatibility

- Node.js：`>=18.0.0`
- Pi：`>=0.74.0`
- Module：ESM（`type: "module"`）
- 儲存格式：UTF-8 Markdown / JSON
- 目前設計可在 Windows、macOS、Linux 使用；實際路徑解析由 Node.js `path` 處理。

## 未來依賴策略

- 不把 Obsidian app 當成 runtime dependency；只依賴 Markdown 檔案格式。
- Notion、Git 或其他外部服務採 optional adapter，不進入第一階段核心。
- Pi 核心套件維持 peerDependency，不 bundle 到 package。
- 新增 runtime dependency 時，必須同步更新本文件、`package.json` 與 `docs/log.md`。
