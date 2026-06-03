# Catalog

Index of every file in the zyron-reasoning repository.

---

## Core Reasoning Files (`.zyron/`)

| File | Layer | Read by | When | Modifies behavior |
|------|-------|---------|------|--------------------|
| `personas.md` | 0.5 | Model | Before all other `.zyron/` files | Tone, depth, warnings, response length, review verbosity |
| `context.md` | 1 | Model | Before any generation | Constrains stack, patterns, prohibitions |
| `thinking.md` | 2 | Model | Before any code generation or architectural decision | Enforces 5-gate preflight protocol |
| `review.md` | 3 | Model | After generation, before delivery | Quality checklist on own output |
| `decisions.md` | 4 | Model | Before any modification | Prevents contradicting or repeating past decisions |
| `START_HERE.md` | — | User | Once, after install | Onboarding: guides user through setup |

---

## IDE Adapters (`templates/`)

| File | Target IDE | Installed to | Purpose |
|------|-----------|-------------|---------|
| `claude.md` | Claude Code | `.claude/zyron-reasoning.md` | Entry point: tells model to read `.zyron/` files |
| `cursor.md` | Cursor | `.cursor/rules/zyron-reasoning.mdc` | Entry point: tells model to read `.zyron/` files |
| `windsurf.md` | Windsurf | `.windsurf/rules/zyron-reasoning.md` | Entry point: tells model to read `.zyron/` files |
| `antigravity.md` | Antigravity | `.agent/zyron-reasoning.md` | Entry point: tells model to read `.zyron/` files |

---

## Tooling

| File | Purpose |
|------|---------|
| `tools/install.js` | CLI installer. Detects IDE, copies `.zyron/` + adapter. Run via `npx zyron-reasoning`. |
| `package.json` | npm package config. Zero dependencies. Enables `npx` execution. |
| `tests/install.test.js` | Zero-dependency install tests for CLI help, full install, selected IDE install, and non-interactive failure mode. |

---

## Documentation

| File | Purpose |
|------|---------|
| `README.md` | Project overview, install instructions, philosophy, quick start. |
| `CONTRIBUTING.md` | Guidelines for proposing layers, adapters, and improvements. |
| `CATALOG.md` | This file. Index of all files and their purpose. |
| `CHANGELOG.md` | Release history and unreleased maintenance notes. |
| `SECURITY.md` | Security reporting policy and package security scope. |
| `LICENSE` | MIT license. |
| `.gitignore` | Git ignore rules (node_modules, OS files, logs). |
| `.gitattributes` | Normalizes line endings for cleaner cross-platform diffs. |

---

## GitHub workflow files

| File | Purpose |
|------|---------|
| `.github/ISSUE_TEMPLATE/bug_report.md` | Structured bug reports with reproduction and blast radius. |
| `.github/ISSUE_TEMPLATE/feature_request.md` | Feature proposals using the 5-gate protocol. |
| `.github/PULL_REQUEST_TEMPLATE.md` | PR template requiring 5-gate answers, changes, and testing. |
| `.github/workflows/ci.yml` | GitHub Actions workflow for Node 18, 20, and 22 install tests plus npm package dry-run. |
