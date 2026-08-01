# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Phase 2 session summary and confirmation flow
- `/task-start`, `/task-pause`, and `/task-note` commands
- Checkpoint tracking for active task, notes, explicit completions, and tool errors
- Initial project structure
- Package skeleton with extension entrypoint
- OKF Knowledge Bundle (AGENTS.md, docs, architecture)
- Todo parser/store with Markdown support
- Journal append writer
- Session checkpoint with recovery
- Commands: /session-close, /todo-sync, /task-done
- Atomic write, process lock, dry-run support
- 8 unit tests passed, smoke test passed, typecheck passed
- GitHub repository: https://github.com/CheerioCorner/pi-todo-journal
- GitHub configuration files (CI, issue templates, PR template)
- CONTRIBUTING.md for contributor guidelines
- Branch protection rules (PR required for merge)

### Changed
- Phase 1 completed: Obsidian Markdown MVP
- Phase 2 implementation completed; TUI installation validation remains for Phase 4

### Deprecated
- Nothing yet

### Removed
- Nothing yet

### Fixed
- Nothing yet

### Security
- Secret scanning enabled
- Push protection enabled

## [0.1.0] - 2026-08-01

### Added
- Initial release
- Phase 1: Obsidian Markdown MVP
