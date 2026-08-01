---
okf_version: "0.2"
type: Reference
title: Markdown storage format
description: pi-todo-journal 使用的 Todo、done 和 Journal Markdown 約定
status: reference
generated: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
verified: { by: human:cheerio, at: 2026-08-01T00:00:00+08:00 }
tags: [reference, markdown, obsidian]
---

# Markdown storage format

> `YYYY-MM-DD` 日曆日期以 `Asia/Taipei` 計算；不可直接取 UTC 日期。

## Todo

Todo task 使用 Obsidian checkbox：

```markdown
- [ ] Task title ⏫ #tag 📅 2026-08-01
- [x] Completed task #tag
```

parser 以 task line 和精確 title 為主要識別方式，並保留 priority、tags、due date metadata。

## Done

完成項目從 current file 移除，追加至 `todos/done/YYYY-MM-DD.md`：

```markdown
- [x] Task title ⏫ #tag 📅 2026-08-01
```

## Journal

每日 Journal 位於 `journal/daily/YYYY-MM-DD.md`。每個 session entry 具有 marker：

```markdown
<!-- pi-todo-journal:<session-id> -->
```

marker 是 idempotency key；同一 session 不應寫入第二次。
