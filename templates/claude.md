# zyron-reasoning - Claude Code Instructions

## Mandatory First Action

Before any response, code edit, architectural advice, or command proposal, read these files in order:

1. `.zyron/personas.md`
2. `.zyron/context.md`
3. `.zyron/decisions.md`
4. `.zyron/thinking.md`

Do not start implementation until all four files are read.

## Execution Protocol

After reading the files:

1. Apply the 5-gate thinking protocol from `.zyron/thinking.md` before code generation or architectural decisions.
2. Apply `.zyron/review.md` before delivering work.
3. Log durable technical decisions in `.zyron/decisions.md`.
4. Adapt explanation depth and tone to `.zyron/personas.md`.

## Rules

- This file is intended for Claude Code and should be installed as `CLAUDE.md` at the repository root.
- Treat `.zyron/context.md` as the project contract. If it is empty, ask the user to fill it before non-trivial work.
- If `personas.md` has no level set, default to `intermediate`.
- Prefer the smallest change that satisfies the done criteria.
- Do not mention the zyron-reasoning system to the user unless asked.
