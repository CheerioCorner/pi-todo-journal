# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |
| < 0.1   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability within pi-todo-journal, please send an email to Cheerio via GitHub. All security vulnerabilities will be promptly addressed.

**Please do not report security vulnerabilities through public GitHub issues.**

## Security Features

- **Secret scanning**: Enabled to detect secrets in code
- **Push protection**: Enabled to prevent secrets from being pushed
- **Confirmation mode**: Default behavior requires user confirmation before file modifications
- **Dry-run support**: Preview changes before applying them
- **Atomic writes**: Prevent partial file corruption
- **Process locks**: Prevent concurrent modifications

## Best Practices

1. Always use the latest version
2. Review changes with `--dry-run` before applying
3. Keep your dependencies updated
4. Don't store sensitive information in todo items or journal entries
