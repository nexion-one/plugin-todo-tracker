# TODO Tracker

Plugin for [Nexion](https://nexion.one) that scans the project for TODO, FIXME, HACK, and NOTE comments, displaying results in a sidebar panel grouped by priority.

## Features

- **Supported tags**: `TODO`, `FIXME`, `HACK`, `NOTE`
- **Multi-language scanning** — supports 20+ file extensions
- **Efficient grep** — uses `grep -rn` with regex patterns for optimal performance
- **Sidebar panel** — grouped results with indicator icons
- **File:line references** — clickable links to source code locations
- **Truncation** — long lines capped at 80 characters with ellipsis
- **Auto-refresh** — automatically updates on project open

## Tag Icons

| Tag | Icon | Meaning |
|-----|------|---------|
| FIXME | ❗ | Bug or issue to fix urgently |
| HACK | ⚠️ | Temporary workaround to improve |
| TODO | ✏️ | Feature or improvement to implement |
| NOTE | 💡 | Informational note for developers |

## Commands

| Command | Description |
|---------|-------------|
| `todo.refresh` | Rescan the project |
| `todo.summary` | Show count per tag type |

## Supported File Extensions

`.swift`, `.js`, `.ts`, `.tsx`, `.py`, `.rb`, `.go`, `.rs`, `.java`, `.kt`, `.c`, `.cpp`, `.h`, `.m`, `.mm`, `.sh`, `.css`, `.scss`, `.html`

## Requirements

- `grep` with recursive and regex support

## Permissions

- `process.spawn` — to run grep
- `filesystem.read` — to access project files
