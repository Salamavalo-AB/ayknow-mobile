# Project Instructions

Shared project guidance for all coding assistants. Edit this file, not a duplicate in `CLAUDE.md`.

## Session Continuity

Read [HANDOFF.md](HANDOFF.md) and inspect `git status` before continuing work. Use [TODO.md](TODO.md) for project status and planned work. Keep stable rules here, detailed design in project documentation, and session state in the handoff. After meaningful work or before switching assistants, update the handoff with the objective, changed files, verification, blockers, and next steps. Do not infer completion from an old handoff.

Only one assistant writes a given file at a time. For parallel tasks use separate worktrees, or agree on disjoint file ownership and separate task handoffs. Never overwrite another assistant's uncommitted changes.

## Workflow

BMAD is no longer used. Work directly from the project specifications, task tracker, and decision records. Validate changes and leave a concise handoff for the next session.

## Keep docs current

Updating documentation is part of every task, never a separate step to offer. Fix every doc the change makes wrong, stale or redundant (README, handoff, roadmap or tracker, runbooks, `docs/`, skill and agent files, and docs in other repos the change affects) in the same piece of work, then report what you updated. Never ask whether to update docs. Delete or merge redundant docs rather than adding to them; supersede ADRs instead of editing them.
