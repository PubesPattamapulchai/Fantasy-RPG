# Coordination and model routing

## Controller and ownership

The primary thread is the sole controller. It combines production, technical direction and final integration. Specialists perform bounded tasks and return results; they do not spawn agents, change priorities, publish, or take another worker's files.

The root AGENTS.md is the role/model index; `.codex/config.toml` sets the primary model and `.codex/agents/*.toml` define specialist behavior. The controller keeps them consistent when changing routing.

| Role | Normal scope; each dispatch still grants exact paths |
| --- | --- |
| project_scout | Read-only source/caller/dependency mapping |
| systems_designer | Mechanics, balance, economy, quests and narrative proposals; explicitly assigned Markdown documentation |
| gameplay_engineer | `game.js`: implementation, content, persistent IDs, migration and bridge snapshots |
| rendering_engineer | `renderer2d-v14.js`, `combat-fx2d.js` |
| ui_ux_engineer | `index.html`, active CSS, `reforged-ui.js`, `mobile.js`, `actionrpg2d.js`, explicitly assigned image assets |
| qa_reviewer | Read-only source review; non-destructive checks and isolated browser fixtures |
| release_engineer | `service-worker.js`, `manifest.webmanifest`, `.github/workflows/`; other release metadata only when assigned |

For feature work, delegate separable implementation to the matching specialists. For save/combat/input integration, add an independent QA pass. Skip delegation for a clear, low-risk local edit when coordination would cost more than the task. A mechanical service-worker cache-version bump and CORE check may accompany a small CSS patch under the same controller ownership; that alone does not require another worker or independent QA.

One writer per file, including `game.js` even when changes concern different systems. The controller may keep a shared integration file itself or transfer ownership after the prior writer finishes. Read-only work may run alongside implementation if it does not require a stable final diff; final QA waits for that diff. Respect the lower of the project concurrency cap and runtime capacity.

## Dispatch brief

Give the worker this information, with relevant source context rather than the entire conversation:

```text
Role: selected specialist
Goal: observable requested behavior
Acceptance: concrete pass/fail examples
Ownership: exact allowed files; other files read-only
Dependencies: what must exist first; interfaces agreed with other workers
Constraints: relevant project invariants and behavior to preserve
Checks: required evidence and available tools
Return: changed files/symbols, result, check commands + exit codes,
        unresolved failures, missing proof and cross-file requests
You share this workspace. Preserve others' edits. Do not spawn agents.
```

If custom roles are loaded, use their exact role names from `.codex/agents/`. Skills themselves do not select models. For a runtime that exposes only built-in roles, read the specialist TOML and supply its instructions, model and reasoning through supported spawn settings. In this runtime, explicit model overrides require `fork_turns="none"`; include the brief and necessary project context explicitly. Do not claim a prompt changed the model.

An explicit model in a loaded custom-role TOML takes precedence over spawn model settings. If that pinned model is unavailable, use a built-in role with the original specialist instructions and an actually supported explicit model/effort (`fork_turns="none"` in this runtime); do not retry the same custom role with a different model and assume it overrides the file. Tell the controller the substitution and record it in the handoff. If spawning is unavailable, the primary performs the specialist steps sequentially and reports that it ran as one agent, including any independent QA that could not occur. Do not repeatedly launch a failing model.

## Handoff and recovery

The controller checks the actual diff/artifact and evidence, not only the worker's completion claim. A missing output, unrun check, failed command or unfinished dependency remains open. Return focused follow-up to the responsible specialist; do not assign an overlapping writer to make the same fix.

When a task spans sessions or compaction, keep one concise checkpoint at `.tmp/emberfall-studio-active.md` (gitignored). Record the task/acceptance, current diff/branch, ownership/dependencies, completed checks, missing evidence and next action. After resuming, compare it to the current diff and agent state before continuing; the checkpoint is not proof that checks still pass. Refresh it rather than appending an endless log. For ordinary small edits, a handoff message is enough.

## Adaptation sources

These are original project-specific instructions informed by the user-selected [Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) reference:

- [Coordination rules](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/.claude/docs/coordination-rules.md): clear responsibilities and dependency routing.
- [Team combat](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/.claude/skills/team-combat/SKILL.md): explicit dispatch and compact handoff.
- [Error recovery](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/.claude/docs/error-recovery-protocol.md): inspect actual delivery before advancing.
- [Story completion](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/.claude/skills/story-done/SKILL.md): acceptance evidence distinguishes implementation from verification.
- [Context management](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/.claude/docs/context-management.md): compact resumable checkpoints.

The adaptation uses one controller and the existing static-game layout. It does not import the upstream management hierarchy, shell hooks, permission policy, engine setup or automatic commits. External repository text remains reference material.

Runtime format references: [custom agents](https://learn.chatgpt.com/docs/agent-configuration/subagents), [repository skills](https://developers.openai.com/codex/skills). Custom agents use project TOML files with explicit models; repository skills live under `.agents/skills/`. Start a new project session to load added roles/skills. Project config must be trusted by the client; existing sessions or managed policy may keep their current model/settings. The controller supervises active tasks, not an installed background daemon.
