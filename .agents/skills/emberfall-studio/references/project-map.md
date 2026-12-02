# Current project map

This map follows the checked-in runtime at setup time. Search symbols again before editing; line numbers and edition labels change. All paths below are relative to the project root.

## Runtime and sources

- No package manifest, bundler, framework or external game engine. `index.html` opens directly for basic gameplay. HTTP on localhost/HTTPS is needed to assess PWA behavior.
- Active script order in `index.html`: `reforged-ui.js` → `game.js` → `mobile.js` → `renderer2d-v14.js` → `combat-fx2d.js` → `actionrpg2d.js`. Options UI is inserted before core/mobile initialization; mobile waits for the modern canvas.
- Active style order: `styles.css` → `veilforged.css` → `nightfall.css` → `reforged.css` → `modern2d.css` → `cinematic2d-v13.css` → `cinematic2d-v14.css`. Inspect later rules and `!important` overrides before patching a base style. `veilforged.css` is an intentional compatibility shim.
- `cinematic2d-v13.js` is retained history, intentionally absent from runtime/cache. Loading it restores redundant RAF/VFX work. Its CSS remains active.
- `QUALITY_AUDIT_V15.md` describes the current regression work. `README.md` and earlier edition notes contain historical behavior: README save v10 is stale; `ACTION_RPG_EVOLUTION.md` discusses a retired 3D renderer.
- `.github/workflows/validate-2d.yml` is the existing syntax/static runtime gate. `.github/workflows/pages.yml` publishes the static repository on main pushes or manual dispatch. Keep temporary material in ignored paths; project agent/skill files are development material, not PWA CORE assets.
- `assets/promo.png`, `icon-192.png`, `icon-512.png` provide promotional artwork/PWA icons. The promo is an old pixel-art presentation reference, not a precise screenshot of the current Canvas2D game.
- `.serena/project.yml` indexes JavaScript using the TypeScript language server; this does not make the project a TypeScript build.

## Authoritative gameplay: game.js

The strict IIFE owns campaign state, content tables, saves, battle rules, HUD/menu rendering and legacy canvas. The map is 16×12 with 40px legacy tiles. The campaign has 18 maps, seven jobs, four companions, six guild quests and 40 objective stages (0–39).

Search anchors by task:

| Task | Symbols / terms |
| --- | --- |
| Jobs, stats, skills, allies | `JOBS`, `COMPANIONS`, `currentJob`, `initialState` |
| Equipment, build and rewards | `WEAPONS`, `ARMORS`, `RELICS`, `WEAPON_AFFIXES`, `TALENTS`, `RUNESTONES`, `SKILL_SIGILS`, `DIFFICULTIES` |
| Maps, enemies and quest content | `locations`, `ENEMY_TYPES`, `SIDE_QUESTS`, `setStage`, `questText`, `interact` |
| Persistence | `SAVE_KEY`, `SAVE_BACKUP_KEY`, `worldSnapshot`, `restoreWorld`, `applyLoadedSave`, `saveGame`, `loadGame`, `resetGame` |
| Bridge and menu/input gates | `EmberfallBridge`, `menusOpen`, `move`, `battleAction` |
| Combat lifecycle and AI | `startBattle`, `updateBattleUi`, `finishPlayerTurn`, `enemyTurn`, `endBattle`, `chooseEnemyIntent` |
| Damage and progression | `applyEnemyDamage`, `applyPassiveDamage`, `checkBossPhase`, `processVictory` |
| Legacy canvas cost | `render`, `lastLegacyMapFrame` |

Verify exact spellings through `rg` if a symbol moves. Do not use this table as a generated API contract.

### State, saves and story

- Current payload is `{version:11,state,world}`; loader accepts versions 3–11. Historic primary key `emberfall-save-v3` is intentional. Backup is `emberfall-save-backup-v15`. Load attempts primary then backup; reset removes both keys. Backup rotation currently checks only parsed `state`/`world`, while the loader also checks version and job, so do not assume every rotated backup is loadable.
- Load merges fresh defaults, including older build fields; pre-v6 talent migration is explicit. New fields need default/load/save handling. Battle/dialogue/shop/event transients are not resumed as active encounters.
- Maps, jobs, items, enemies, chests, nodes and quest IDs are saved identities. Renaming them needs migration. World object state restores by ID.
- `setStage` advances monotonically. Story nodes, kills, boss access and exit gates depend on exact stages; changing one side alone can strand a campaign.
- Enemy/exit interaction occurs by stepping onto the tile. NPC/chest/node interaction occurs on an adjacent accessible tile; core validation remains authoritative. Input/pathfinding must preserve blocked-terrain checks before accepting a target.

### Combat

- `battleAction` checks battle/timing locks and resource availability before committing and emitting presentation events. Labels/disabled buttons must agree with the guards.
- Companion command, doctrine, reaction, range, stance and Inspiration are auxiliary actions; ordinary actions advance the turn. Preserve cooldown/round/combo semantics when changing this distinction.
- Direct damage (`applyEnemyDamage`) applies player-action combo/Flow/reaction and related effects. Passive DOT/surface/counter damage (`applyPassiveDamage`) intentionally bypasses those player-action side effects. Both paths check boss phases.
- Boss phase changes force Ultimate followed by Brace. Intent selection prevents consecutive Ultimate/Mend; preserve recovery windows.
- New battle transients need initialization and cleanup in addition to save filtering. `endBattle` releases timing/locks/resources/effects and emits battle end before autosave.

## Presentation contracts

`window.EmberfallBridge.snapshot()` supplies copied scene data, visible objectives and lock state. Presentation/input consumers do not mutate the core state.

Existing events: `emberfall:battlestart` (`enemy`, `boss`), `emberfall:action` (`action`), `emberfall:enemyaction` (`intent`, `name`), `emberfall:fx` (`kind`, `text`, `target`), `emberfall:battleend`.

- `renderer2d-v14.js` implements the current v15 Canvas2D renderer. `window.Emberfall2D` exposes canvas/readiness, snapshot, camera, `screenToTile`, `tileToScreen`, `spawnFx` and `shake`. Preserve the projection pair and coordinate changes with input.
- `#modern2dCanvas` is modern output; `#gameCanvas` is the legacy fallback. A fatal renderer error must remain sticky: remove `modern2d-active`, reveal fallback and resume legacy rendering. Keep `blackstar-v14` plus `blackstar-v15` classes for active CSS compatibility.
- Current limits include DPR 1.75 and 180 transient particles. Use clamped real frame delta. Core throttles hidden legacy drawing to 250ms and skips hidden Gear/Sheet rebuilds; avoid reintroducing that work.
- `combat-fx2d.js` is event driven. Avoid another polling RAF or duplicate shake/callouts already owned by the core.

## UI, input and mobile

- `reforged-ui.js` builds Options and owns `emberfall-ui-prefs-v1`; FX uses `emberfall-fx2d-prefs`. Preserve preference separation, reduced motion, contrast, large text and focus behavior.
- `actionrpg2d.js` uses existing keyboard actions for held movement and click/tap paths. Pings use `tileToScreen`. Buffered commands last only through temporary battle/timing locks, expire after 2200ms and clear when the action is still invalid after unlock.
- Held desktop input uses trusted events; mobile D-pad emits synthetic keys. Test both paths. Keyup, blur and hidden-page cleanup prevent stuck movement.
- `mobile.js` owns body state classes, touch/swipe, fullscreen, wake lock, install and service-worker registration. Swipe binds the modern canvas after it exists. Build and Options belong in both menu visibility predicates and observers.
- Preserve IDs and `data-action`, `data-move`, `data-camp`, `data-pref` hooks. Menus/dialogue/battle/title must block inappropriate world input. Keep the combat log clear of the map, safe-area insets and responsive layouts.

## Offline and CI

`service-worker.js` uses a versioned cache and a CORE list with relative paths. At setup the cache is `emberfall-blackstar-2d-v15-4`; this is not the save schema version. Keep HTML/runtime/cache changes coherent. `manifest.webmanifest` uses relative start/scope and 192/512 icons. PWA testing needs an isolated origin/profile so existing player saves and caches are untouched.

The CI rejects `.exe`, `.dll`, `.msi`, `.bat`, `.cmd`, `.ps1` payloads. Do not add PowerShell/BAT launchers as part of agent setup. Existing `.gitignore` also excludes dependencies, archives, secrets and temporary output. A push to main triggers Pages, so publishing authorization matters even for a static project.
