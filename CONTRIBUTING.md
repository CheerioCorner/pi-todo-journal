# Contributing to pi-todo-journal

Thank you for your interest in contributing to pi-todo-journal! This document provides guidelines and information for contributors.

## Getting Started

1. Fork the repository
2. Clone your fork
3. Install dependencies: `npm install`
4. Create a feature branch: `git checkout -b feature/amazing-feature`

## Development

### Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Run type checking
npm run typecheck

# Run tests
npm test

# Run smoke tests
npm run smoke
```

### Code Style

- Use TypeScript
- Follow the existing code style
- Add JSDoc comments for public APIs
- Keep functions small and focused

### Testing

- Write unit tests for new functionality
- Ensure all tests pass before submitting a PR
- Add integration tests for complex features

## Submitting Changes

1. Commit your changes with a clear commit message
2. Push to your fork
3. Create a Pull Request
4. Fill out the PR template
5. Wait for review

## Commit Messages

Use conventional commits format:

```
feat: add new feature
fix: bug fix
docs: documentation changes
style: code style changes
refactor: code refactoring
test: adding tests
chore: maintenance tasks
```

## Code of Conduct

Please be respectful and inclusive in all interactions. We follow the [Contributor Covenant](https://www.contributor-covenant.org/).

## Questions?

If you have questions, feel free to open an issue or reach out to the maintainers.
