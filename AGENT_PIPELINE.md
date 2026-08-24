# Emberfall Agent Pipeline

A set of project-specific Claude Code skills + subagents for this repo, built 2026-08-12 out of
what Phases 1–2 of `PC_POLISH_ROADMAP.md` actually needed: a way to playtest the *real running
game* instead of reasoning from source, a way to root-cause bugs in a codebase with a five-deep
CSS cascade and load-order-dependent scripts, and a way to keep doing both without re-deriving
the same hard-won lessons (the autosave-clobber race, the CDP input flakiness, the
short-viewport-vs-narrow-viewport breakpoint gap) from scratch each session.

Skills live in `.claude/skills/*/SKILL.md` (routing — no model of their own, they run inline
in whatever model the session is already using). Subagents live in `.claude/agents/*.md` (the
actual worker definitions — this is where `model:` is set, since only agent frontmatter
supports it). A skill's job is deciding *which* agent, and with what prompt; an agent's job is
doing the work.

## The shape

```
                    ┌─────────────────────────────┐
                    │   /emberfall-plan  (opus*)   │   ← the big one. Entry point.
                    │  reads PC_POLISH_ROADMAP.md, │     Reads state, decides what's
                    │  decides what's next, routes │     next, dispatches, then writes
                    │  to a worker, updates the    │     the result back to the roadmap
                    │  roadmap when work returns   │     so the NEXT session is fast.
                    └───────────────┬───────────────┘
                                    │ Agent tool, subagent_type: <name>
          ┌──────────────┬──────────────┬───────────────┬────────────────┬─────────────────┐
          ▼              ▼              ▼               ▼                ▼                 ▼
 emberfall-        emberfall-     emberfall-       emberfall-       emberfall-        emberfall-
 playtester        bugfixer       feature-builder  release-builder art-director      narrative-writer
 (sonnet)          (opus)         (sonnet)         (haiku)         (opus)            (fable)
    │                  │                │                │                │                │
 drives the      root-causes a    adds a well-      cache version,   Phase 3 palette/  dialogue, lore,
 real running    CONFIRMED bug    scoped feature    files-list,      silhouette rules  quest text,
 build via       (5-deep CSS      or setting        electron-        + one reference   flavor copy —
 browser          cascade, load-  following         builder, .exe    example asset —   prose only,
 automation;      order traps —   established       artifact         BEFORE any bulk   no logic/UI
 finds &          see its own     patterns, not      check.          Phase 3 asset      wiring.
 confirms real    file for the    a parallel one.                    production.
 bugs vs.         specific traps                       cannot
 tooling noise    this project                        launch/click
                  has hit)                             the .exe —
                                                        no GUI here

* /emberfall-plan itself has no fixed model — it inherits whatever the session is running.
  Opus is recommended for it (see below) but it's the routing skill, not an agent, so there's
  nothing to pin.
```

Any of the six workers can also be invoked directly — `/emberfall-playtest`,
`/emberfall-bugfix`, `/emberfall-feature`, `/emberfall-release`, `/emberfall-art-direction`,
`/emberfall-content` — when you already know exactly which lane the task is in and don't need
`/emberfall-plan` to route it for you. Each of those thin skills just points at its matching
agent with a one-line reminder of the handoff etiquette (verify before trusting, update the
roadmap after).

## Why each model was picked

These aren't defaults — they're picked from what this project's actual work required this
session:

| Agent | Model | Why |
|---|---|---|
| `emberfall-playtester` | **Sonnet** | Tool-heavy (browser automation, JS injection, screenshot triage) with real but bounded reasoning — distinguishing a genuine repro from tooling flakiness, diagnosing the autosave-clobber race. Sonnet handled all of Phase 1 and Phase 2's playtesting, including finding two real bugs, without needing to escalate. |
| `emberfall-bugfixer` | **Opus** | The two real bugs found this session both needed multi-file reasoning under ambiguity — CSS specificity/source-order tie-breaks across six stylesheets, and (for the pointer-events bug) figuring out *which* of several plausible-looking rules was actually winning before touching anything. That's exactly where the stronger model earns its cost; a fix that "looks right" but targets the wrong layer in this cascade is worse than no fix. |
| `emberfall-feature-builder` | **Sonnet** | Pattern-following, well-scoped work (a new slider, a new IPC call) once the shape of the feature is already decided — this is what built all of Phase 2's settings UI successfully. |
| `emberfall-release-builder` | **Haiku** | A checklist, not a judgment call. Cheap and fast is correct here; if it ever finds something ambiguous it's instructed to stop and hand off rather than improvise. |
| `emberfall-art-director` | **Opus** | Highest blast radius of any wrong call in Phase 3 — every subsequent sub-pass gets checked against whatever direction this sets, so drift here compounds across ~7 sub-passes of asset work. Worth the strongest available judgment. |
| `emberfall-narrative-writer` | **Fable** | Prose/voice work, not engineering — matching an established narrative tone is a different skill than reasoning about CSS cascades, and Fable is the model built for that. |

If a `emberfall-playtester` run can't find the root cause of something after a couple of
genuine attempts, that's the signal to hand off to `emberfall-bugfixer` (opus) rather than
grinding — the routing table above already encodes this, but it's worth remembering the
*reason*: cost-effective triage first, strong reasoning only once triage says it's needed.

## Local tools available on this machine (found 2026-08-24)

Two local generative tools live outside Claude entirely, discovered while auditing what's
installed. Neither is wired into an agent's tool access — this is deliberate, see "Decided:
manual-in-loop, not agent-automatic" below — so this section is the plan-of-record for how a
human hands off each tool's output to the right agent.

| Tool | What | Endpoint | Status |
|---|---|---|---|
| **Ollama** | Local text LLM, `qwen3:14b` (9.3GB) | `http://localhost:11434` | Installed, service running |
| **Fooocus** | Local SDXL image gen (`juggernautXL_v8Rundiffusion` checkpoint) | `http://127.0.0.1:7865` | Installed, running via `python launch.py` in `C:\Users\patta\OneDrive\Desktop\Fooocus` (separate from this repo) |

**Where each fits in the pipeline, and where it doesn't:**

- **Fooocus → `emberfall-art-director`**: generate concept-art/mood-board references (palette,
  lighting, silhouette exploration) *before* committing the art-direction note's one
  fully-realized template, and per-boss concept refs ahead of each Phase 3 boss visual pass.
  Since the game has no sprite sheets at all — every silhouette is procedural Canvas2D
  (`drawEnemy`, `burst()` in `renderer2d-v14.js`, per `PHASE3_ART_DIRECTION.md`) — Fooocus
  output is never imported as an asset; it only *informs* the palette/lighting/silhouette
  choices `emberfall-art-director` then encodes as `drawEnemy`/`burst()` parameters. That
  means prompting should play to what `juggernautXL_v8Rundiffusion` (a photoreal/painterly
  SDXL checkpoint) is actually good at, not fight it toward pixel art it renders badly:
  - **Use:** `dark fantasy digital painting`, `dramatic rim lighting`, `painterly concept art`,
    `high-contrast silhouette`, `muted palette with single accent color`, `moody atmospheric
    lighting` — these produce clean palette/lighting/silhouette signal fast.
  - **Avoid:** `pixel art`, `16-bit`, `retro game sprite`, `sprite sheet` — this checkpoint
    renders those as mushy fake-pixelation, not a clean grid, and since the output is never
    the final asset anyway there's no reason to chase a pixel look at the reference stage.
  GPU is an RTX 4060 Laptop at 8GB VRAM (offload-VRAM mode), so treat generation as
  minutes-per-image, not instant — don't put it on a critical path that blocks other agents.
- **Ollama → bulk/first-draft text only**: high-volume draft variation (loot-description
  filler, NPC name lists, road-event copy candidates) that `emberfall-narrative-writer`
  (Fable) then rewrites to match established voice. Never a substitute for
  `emberfall-narrative-writer` on load-bearing lines (named characters, quest-stage dialogue,
  lore-tablet text) — 14B doesn't reliably hold this game's terse dark-fantasy register, and
  Fable is already the model picked for that job. Also not for code — `emberfall-bugfixer`
  and `emberfall-feature-builder` stay on Claude; a 14B model's code reasoning isn't trusted
  against this codebase's load-order/CSS-cascade traps.

**Decided (2026-08-24): manual-in-loop, not agent-automatic — two real attempts at automating
this both hit hard blockers, recorded here so a future session doesn't retry them cold:**

1. **Adding `Bash` to `emberfall-art-director`'s tool list, to let it shell out to a Fooocus
   call itself** — blocked by Claude Code's own permission classifier (tool-list changes to a
   subagent are treated as a capability/blast-radius escalation and refused outright, not just
   flagged for confirmation). This needs a human explicitly editing the agent's frontmatter (or
   approving the edit live in an interactive, non-background session) — it's not something a
   session can push through on its own judgment, by design.
2. **Even with Bash, there's no clean target to call.** Fooocus (this build) ships no REST API —
   the Generate button is wired to an internal Gradio event chain: an unnamed endpoint taking
   **152 positional, unnamed parameters** (confirmed via `gradio_client.view_api()` against the
   running instance — no default values exposed, several params are dynamically-sized lists
   built from local config, e.g. LoRA slots), feeding a second chained endpoint via server-side
   `gr.State`. This is genuinely why the community built a separate "Fooocus-API" fork instead
   of scripting the base UI's bindings directly — reverse-engineering it here would mean
   hardcoding ~152 guessed values with no verification, i.e. shipping automation that can fail
   silently (wrong model, wrong aspect ratio, garbage image) rather than loudly.
3. **Browser-driving the real UI instead of the API** (`claude-in-chrome`, which sidesteps both
   problems above) was the fallback, but the extension isn't connected in a background session
   — it needs a live interactive session with Chrome + the extension running.

**So: stays manual-in-loop.** A human (or the main session, in an interactive run with Chrome
connected) generates via the Fooocus/Ollama UI directly and hands the result to the agent —
same as the "Where each fits" guidance above already assumes. Revisit automation only if (a)
someone wants to install/point at the separate Fooocus-API fork instead of this base UI, or
(b) a session running interactively (not backgrounded) wants to drive the real UI via
`claude-in-chrome` and gets the tool-list change approved live.

## Known gap: these agents may not be dispatchable in every session

Hit this hard the session that ran Phase 3's combat feedback / spell effects / lighting / first
boss visual pass: every `Agent` tool call with `subagent_type` set to `emberfall-art-director`,
`emberfall-playtester`, or `emberfall-feature-builder` failed with `Agent type '...' not found`
— even though the matching `.claude/agents/*.md` file existed on disk with correct frontmatter
(`name:` matching exactly what was passed). The harness's own available-agent listing that
session only ever named the six built-ins (`claude`, `claude-code-guide`, `Explore`,
`general-purpose`, `Plan`, `statusline-setup`); none of this project's custom agents appeared in
it, in any order, at any point in the session. Retrying didn't help — it's not a race with the
file being written, the file was already committed and present before the session started.

**Workaround that worked:** read the target agent's `.claude/agents/*.md` file directly with
Read, then carry out its instructions inline in the main conversation instead of dispatching —
same research steps, same guardrails, same "verify live before calling it done" discipline the
agent file itself describes, just without the actual subagent sandboxing/context isolation. All
of that session's Phase 3 work (art-direction note, combat feedback pass, spell effects pass,
lighting pass, Sewer Tyrant boss visual) was done this way and is recorded as such in
`PC_POLISH_ROADMAP.md`'s commit messages, not attributed to an agent dispatch that didn't
actually happen.

**If this recurs:** don't burn more than one or two retries on the `Agent` call before falling
back to reading the `.md` directly — the failure mode above showed no signs of being transient
within that session. Worth checking early in a fresh session whether custom agents resolve at
all (try dispatching to any one of them) before planning work that assumes they will.

## How this maps onto `PC_POLISH_ROADMAP.md`

- **Phase 1 (bug sweep)** and **Phase 2 (settings/rebinding)**: already done, using exactly
  this playtester → (bugfixer | inline fix) → roadmap-update loop, before this pipeline existed
  as reusable files. It's now written down so the next phase doesn't rebuild the same
  know-how from scratch.
- **Phase 3 (graphics/visual overhaul)**: start with `/emberfall-art-direction`, then
  `/emberfall-feature` for the renderer/CSS hooks each sub-pass needs, `/emberfall-content` for
  any accompanying text, and `/emberfall-playtest` after each sub-pass lands (the roadmap
  already sequences Phase 3 so each piece gets playtested immediately, e.g. boss visuals tying
  back into Phase 1's boss-fight testing).
- **Phase 4 (performance)**: `/emberfall-playtest` for the profiling pass itself (it already
  knows how to drive the real build), `/emberfall-bugfix` for whatever the profile turns up.
- **Phase 5 (final QA/release)**: `/emberfall-playtest` for the full-checklist re-run,
  `/emberfall-release` for the final artifact build.

## The one habit that makes this work across sessions

**Every dispatch ends with `PC_POLISH_ROADMAP.md` getting updated** — what was tried, what was
found, what's now `[x]` vs. still `[ ]`, and any new Finding. Agents don't carry memory between
sessions; the roadmap file is the only thing that does. `/emberfall-plan`'s Step 3 exists
specifically to enforce this — don't skip it because the chat output already says what
happened. The chat output disappears; the file doesn't.
