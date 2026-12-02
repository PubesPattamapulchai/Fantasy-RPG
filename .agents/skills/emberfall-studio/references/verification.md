# Verification by changed behavior

Run checks from the repository root. Choose checks proportional to the task. Preserve failed output and report unavailable tools as `not run`; a historical build note is not evidence for a new diff.

## Existing automated gate

The source of truth is `.github/workflows/validate-2d.yml`:

1. Run its seven `node --check` commands for the active JavaScript files. For a local one-file edit, first check that file, then use the existing full gate when integration is affected.
2. Run the workflow's `Manifest and 2D runtime audit` Python block unchanged. On Windows, extract the heredoc body and run it with available Python in UTF-8 mode (`python -X utf8` or `py -3.11 -X utf8`). The workflow runs on Linux; its Bash wrapper is not a PowerShell command.
3. Perform its executable safety scan using available filesystem tools. Confirm local runtime references and service-worker CORE entries exist; parse the manifest and confirm declared icon sizes if assets changed.

Do not introduce npm scripts when there is no package.json. A localhost static server can be started with available Python, for example `python -m http.server 8000 --bind 127.0.0.1`; stop a server you started when testing ends. Use a separate test origin/profile for fixtures.

The gate currently includes string assertions about save v11, no-3D/no-v13-JS, modern/legacy fallback, projection, particles, truthful combat controls and mobile overlays. A valid implementation change can require updating an outdated assertion; replace it with evidence of the same invariant rather than deleting protection to make a check green.

## Browser cases

For a UI/behavior change, drive a real browser and capture the input, expected/actual result, relevant screenshot and console/network failures. Test desktop and mobile, such as 1366×768 and 390×844; include landscape/coarse-pointer behavior when controls/layout change. Trusted-key branches require actual browser input, not only synthetic `dispatchEvent`.

| Change | Required focused behavior evidence |
| --- | --- |
| Startup/HTML/load order | Title → job → companion → world; options initialization; Continue where applicable; no missing active assets/DOM hooks |
| Combat availability/timing | Accepted action consumes the intended resource/turn exactly once; invalid action consumes neither and emits no success FX; unlock and cleanup recover |
| Skills/consumables | Relevant insufficient MP, cleric full-HP heal, empty/full-HP potion, empty bomb, Inspiration, Stamina/cooldown, Momentum, execution, spent environment/reaction or companion recharge cases |
| Combat systems/AI | Exercise changed direct/passive paths, boss phase/recovery and turn transitions; use the affected job and a contrasting job when behavior is shared |
| Campaign/content | Reach changed stage, interact, receive reward once, unlock intended exit/boss and continue after save/load; preserve stable IDs |
| Pathfinding/projection | Walls stay invalid; NPC/chest/node use adjacent interaction; enemies/exits use their tile; marker agrees after scaling/DPR/camera movement |
| Input/mobile | Held movement, keyup/blur cleanup, D-pad hold, tap/swipe, temporary action buffer expiry and action availability after unlock |
| Menus/layout/preferences | Gear/Sheet/Camp/Build/Options block underlying world controls; readable combat log; focus; safe areas; reduced motion and high contrast |
| Renderer/VFX | World and battle draw; forced render failure stays on usable legacy fallback; no duplicate effects/loops; real delta and particle bounds |
| Persistence | Fresh save/load, representative old schema paths, malformed primary + valid backup, malformed both, storage write failure, reset clearing both keys |
| PWA/runtime assets | First HTTP load installs/cache warms, reload uses coherent assets, offline reload works, new cache activates cleanly, relative paths work under a Pages-like subpath |

Load/save/fixture manipulation must use disposable browser storage. Never erase a player's live keys to run recovery/reset tests. If no fixture or browser is available, name the missing cases; source inspection alone cannot establish save compatibility or successful offline play.

## Agent and skill changes

For AGENTS/skill/model configuration edits, validate these artifacts instead of making unrelated runtime changes:

- Parse every added TOML/YAML file. Check custom roles have nonempty `name`, `description`, `developer_instructions`, explicit `model` and `model_reasoning_effort`.
- Validate the skill with the installed skill-creator `scripts/quick_validate.py`, using Python UTF-8 mode. Check relative reference links and the `$emberfall-studio` prompt.
- Check configured model/effort pairs against the active runtime/catalog. A bundled catalog confirms known IDs, not account entitlement or a successful live run.
- Validate configuration with the installed client's supported command, such as `codex app-server --strict-config --print-startup-config`. Confirm role/skill discovery separately if the client offers a preview; parsing alone does not prove discovery or model execution.
- Walk realistic dispatch scenarios: a small CSS edit, a save + gameplay change, a projection + input + cache change, and an unavailable specialist. Each should retain one controller, one writer per file and an honest evidence/fallback path.
- An independent reviewer should evaluate substantial workflow changes against these scenarios. Report whether this was source-based review or an actual spawned custom-role run.

Only the controller declares final acceptance. Its report identifies what passed, what failed or was not run, and any remaining user-visible risk.
