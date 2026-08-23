# Emberfall — PC Release & Graphics Polish Roadmap

Status snapshot as of 2026-08-12. This picks up where `PC - WINDOWS EXECUTABLE + FINAL GRAPHICS & POLISH UPGRADE.md`
(the original 80-point request) left off. It reorganizes the remaining work into ordered,
actionable phases instead of a flat checklist, so each phase can be picked up as its own
session without re-deriving scope.

**Working this roadmap?** See `AGENT_PIPELINE.md` for the project's skill/subagent set —
`/emberfall-plan` is the entry point that reads this file and routes work to the right
specialized agent (playtest, bugfix, feature, release, art-direction, narrative).

## Already done (do not redo)

- Static + live audit pass: fixed an off-screen dialogue/battle-menu softlock on short
  desktop viewports (`styles.css` `.screen-wrap` height clamp), and a legacy render-loop
  crash-on-exception bug (`game.js` `animate()`).
- Live-playtested the core loop end to end: new game → dialogue → movement → GEAR/SHEET
  menus → save → reload → continue → combat → victory. Zero console errors observed.
- Standalone Windows build: Electron wrapper (`electron/main.js`, `electron/preload.js`),
  `package.json` build config, produces a portable `.exe` and an NSIS installer. Both were
  built and launched for real (not just `npm start` dev mode) and confirmed working,
  including save persistence at `%APPDATA%\Emberfall`.
- Desktop shortcut to the portable build.
- **Phase 1 (bug sweep) — done.** Multi-phase boss fight, inventory/equipment stress,
  §73 edge cases, overworld enemy-density stress, and a light memory check all passed live.
  Found + fixed one Medium bug (environment card overlapping the hero name at short window
  heights). Two items still need a hands-on pass in the built `.exe` (see "What's left" below).
  Full detail and evidence: Phase 1 section.
- **Phase 2 (settings & key rebinding) — done.** Options screen gained Display & Performance
  controls (window mode, resolution, FPS cap, UI scale, brightness, shake/effects intensity)
  and a full key-rebinding UI (`keybinds.js` + `game.js` keydown refactor), all verified live.
  Also found + fixed a pre-existing **Critical** bug outside Phase 2's own scope: mouse clicks
  on every battle action button were being silently swallowed by an invisible FX overlay
  (`modern2d.css` pointer-events layering) — keyboard shortcuts masked it, which is likely why
  it shipped unnoticed. Full detail and evidence: Phase 2 section.
- Phase 1 + Phase 2 changes are committed (`e320a37`).
- **Phase 3 — in progress.** Art-direction note written and committed
  (`PHASE3_ART_DIRECTION.md`: palette rules, silhouette language, two fully-realized templates —
  the Sewer Tyrant boss and the Arcanist's Arc Bolt). Combat feedback pass (§52), spell effects
  pass (§51, all 14 base-kit skills), lighting pass (§47/§49), and the first six bosses of the
  boss visual pass (§55, Sewer Tyrant, Mire Hydra, Forge Guardian, Sun-Eater Wyrm, Prism Golem,
  Icebound Knight, Tempest Roc — 2 more remain) all implemented, live-verified, and (aside from
  the Tempest Roc pass, done this session and still uncommitted) committed
  (real battles across 5 jobs, boss phase transitions, Moonmere Village +
  Frosthollow Village exploration, zero console errors throughout). Full detail: Phase 3 section
  below.

## Guiding rules carried over from the original spec

1. Stay fully 2D — no 3D conversion, ever.
2. Fix root causes, not symptoms; don't touch working systems while chasing polish.
3. Critical/High severity gameplay bugs outrank cosmetic work.
4. Don't leave placeholder art in a state presented as final.
5. Graphics changes must never make combat harder to read.
6. Test the real built `.exe`, not just the editor/dev window, before calling anything done.

---

## Phase 1 — Finish the bug sweep (§71–74)

Goal: stop finding bugs by playing, not by guessing. This phase is cheap relative to the
graphics phases and should run first since Phase 3 art changes are much more expensive to
redo if they land on top of a still-buggy interaction.

- [x] Full boss fight: at least one multi-phase boss end to end (phase transitions, forced
      ultimates, death sequence, victory/loot screen at the same short-viewport size that
      exposed the dialogue bug — confirm the fix holds under real boss UI, not just trash mobs).
      **Done 2026-08-12.** Fought the Sewer Tyrant (Vanguard, level 6→8) via browser automation
      against the live `game.js`/`renderer2d-v14.js` build. Phase 1→2→3 transitions fired
      correctly on HP thresholds, the timed-strike minigame resolved correctly, victory/loot/EXP
      awarded correctly, and a forced death (HP driven to 1, then killed) respawned cleanly with
      the correct gold penalty and no stuck state. **Found a real bug — see Findings below.**
- [x] Inventory/equipment stress: fill inventory to capacity, swap equipment mid-battle,
      confirm no item loss/duplication.
      **Done.** Granted the full owned set (6 weapons / 4 armors / 4 relics) via a save-file
      edit, opened GEAR — renders correctly via internal scroll, no overlap, no dupes
      (verified array uniqueness). Equip-swap in the overworld works and updates stats/log
      correctly. Mid-battle, GEAR/SHEET/BUILD/CAMP all correctly refuse to open
      (`state.inBattle` guard in each `open*()` function) — equipment swapping is entirely
      blocked during combat by design, so the "no loss/duplication mid-battle" case is
      structurally impossible, not just untested.
- [x] Edge-case pass from §73: spam attack/dodge input, open menus during combat, die during
      an interaction and during a boss phase transition, save at unusual times, rapid scene
      transitions, zero-resource skill use, out-of-range interact.
      **Done, all passed.** Mashing attack/dodge/confirm during the locked timing-attack window
      no-ops safely (`battleAction()` bails on `battleLocked`/`timingActive`); menus verified
      blocked during battle; forced death mid-battle resolved cleanly (see above); zero-MP skill
      use is guarded in `spendMp()` (log message, beep, no state corruption — confirmed MP
      floor at low values); rapid exit-crossing between Greymoor City ↔ Sewers correctly
      triggered and resolved a random road event without desync.
- [x] Large-combat stress test (§74): multiple enemies + full VFX on screen at once — watch
      for FPS drop, particle overload, AI freeze, collision instability.
      **Note:** battles in this codebase are strictly 1-vs-1 (`state.battleEnemy` is a single
      object, no multi-enemy battle state exists), so "large combat" doesn't apply to the
      battle screen itself. Tested the closest real equivalent — the Greymoor Sewers overworld
      tile, which has 8 enemies + decor + particle bursts rendered simultaneously — with no
      console errors, no hang, and DOM/heap stayed flat afterward.
- [x] Alt-tab / focus loss during battle and during a timed-strike window specifically (the
      timing minigame is the most likely place for a stuck state after regaining focus).
      **Partially verified — code review only, not empirically reproduced.** The automation
      environment can't force a real OS-level background/blur on the driven tab, so this was
      static analysis instead of a live repro: **`game.js` has no `blur`/`visibilitychange`
      listeners at all.** The timing minigame (`startTimingAttack()`) drives its cursor purely
      from `requestAnimationFrame` + `performance.now() - timingStartedAt`. Chrome pauses rAF in
      backgrounded tabs, so on refocus `elapsed` will jump far past `timingDuration` and the very
      next frame auto-resolves via `confirmTimingAttack(true)` — i.e. it should read as an
      auto-miss, not a softlock. This is a reasonable-looking safety net but it was never
      purpose-built for this case; **recommend a manual real-alt-tab check in the actual `.exe`**
      before fully closing this item out.
- [x] Resolution/window-size sweep inside the Electron shell: 1280×720, 1600×900, 1920×1080,
      2560×1440, plus at least one ultrawide and one very short window — re-verify the
      dialogue/battle-menu fix and check GEAR/SHEET/BUILD/CAMP overlays at each size.
      **Partially done — environment-limited.** The browser-automation harness used for this
      session couldn't be resized past ~1254×568 CSS px regardless of requested size (host
      display limitation, not a game issue), so the full resolution matrix above was **not**
      exercised against the real Electron window. What *was* confirmed at ~1254×568 (a valid
      "short window" case) is the bug below. **Recommend re-running the full resolution matrix
      by hand in the built `.exe`**, since that's the one thing this pass couldn't cover.
- [x] Long-session memory check: leave the game running through several battles/zone changes,
      watch for climbing memory (particle pooling, damage-number pooling already exist per
      `QUALITY_AUDIT_V15.md` — confirm they're still effective, not regressed).
      **Lightly checked, not a full long-session run.** Across the boss fight + several trash
      fights + death/respawn + a road event, `performance.memory.usedJSHeapSize` stayed at
      5–6 MB (no climb), and no orphaned battle-fx DOM nodes were left behind after combat ended.
      This is a good sign but was a ~10-minute session, not the extended real-time soak the
      checklist item asks for — recommend a genuine long soak (leave it running through a full
      campaign act) before marking this fully closed.

### Findings

1. **Bug — environment/battlefield card overlaps the hero name in the battle screen at short
   window heights. FIXED 2026-08-12.** Reproduced at a ~1254×568 CSS-px viewport (fresh window,
   no manual zoom). `.screen-wrap` is clamped via `max-height: calc(100vh - 230px)` with
   `aspect-ratio: 4/3` (`styles.css`), so under ~830px of viewport height the whole battle
   stage — including the 3-column `hero-column` / `battle-center` / `enemy-wrap` flex row —
   shrinks well below the size its content was designed for. The `#environmentCard`
   ("Crumbling Pillar" etc.) then rendered on top of the hero's name label (`.fighter-name`)
   instead of in its own space, and the card's own description text was clipped ("...mage and
   massive" instead of the full sentence). Root cause: the codebase already had a proven
   compaction rule for this exact overflow (`.battle-center{min-width:0}` etc.) but it was
   gated on `@media(max-width:760px)` only — a *narrow-width* breakpoint — while this bug is
   driven by the viewport being *short*, which shrinks `.screen-wrap`'s width indirectly via
   its height-locked aspect-ratio without ever tripping a width breakpoint (the outer browser
   viewport was 1254px wide, well above 760px, even though the game box itself was only
   ~451px wide). Fix: OR'd `(max-height:900px)` onto that existing media query so the same
   proven compaction applies in both cases, plus a small height-specific rule
   (`.battle-scene{min-height:0;align-items:center}`) removing the `align-items:end` bottom
   -anchor that was pushing tall content up past the visible top edge. Verified post-fix at a
   695px-tall viewport (still under the 900px breakpoint): hero name, environment card, and
   enemy name/HP bar all render with zero pairwise overlap and the card's description text is
   no longer clipped (confirmed both visually and via `getBoundingClientRect()` overlap
   checks). Changed file: `styles.css` (near the existing narrow-width battle breakpoints).
2. **Testing-methodology note, not a game bug:** synthetic CDP mouse clicks and key events
   intermittently stopped reaching this page's listeners partway through the session (real
   `element.click()` / `document.dispatchEvent(...)` from in-page JS always worked). Likely an
   artifact of the automation harness losing OS-level input focus on the driven tab, not
   anything in `game.js`. Flagging so a future session doesn't mistake it for an input bug.

Exit criterion: no reproducible Critical/High bug found in a full campaign-start-to-first-boss
playthrough at three different window sizes. **Status: one Medium-severity visual bug found
(#1 above, not Critical/High — doesn't block play, just overlaps text); the window-size matrix
and the real alt-tab case still need a hands-on pass in the built `.exe` to fully close this
phase.**

---

## Phase 2 — In-game PC settings & controls (§35, §36, §38–40)

**Status: done 2026-08-12**, verified live via browser automation against the real
`game.js`/`reforged-ui.js` build (Electron-only pieces verified by code path + IPC contract,
not a live Electron window — see note at the bottom).

- [x] **Settings screen additions**, extending the existing Options overlay in
      `reforged-ui.js` (no second overlay built):
  - [x] Windowed / Borderless-fullscreen / Fullscreen selector. `electron/main.js` gained
        `emberfall:set-window-mode` (validated against a `['windowed','borderless','fullscreen']`
        allow-list) using `win.setFullScreen`/`win.setSimpleFullScreen` exactly as scoped.
  - [x] Resolution presets (1280×720 up to 2560×1440), applied via a new narrow
        `contextBridge` API in `electron/preload.js` (`window.emberfallDesktop`) calling
        `emberfall:set-resolution` in the main process, which clamps to sane bounds and
        switches to windowed mode first (Electron ignores `setSize` while fullscreen).
  - [x] Frame-rate cap (Uncapped/30/60/120). Implemented as a small `makeFrameLimiter()`
        factory on the new `window.EmberfallPrefs` bridge; `game.js`'s legacy `animate()` loop
        and `renderer2d-v14.js`'s canvas `frame()` loop each get their **own** limiter instance
        (they're independent rAF chains — sharing one clock would desync one loop's delta-time
        math whenever the other one throttled).
  - [x] UI scale slider (85–125%). Uses `document.body.style.zoom`, not `transform: scale` —
        `zoom` is a real layout-level zoom so `getBoundingClientRect()` and pointer/click
        coordinates stay consistent after scaling (this is what the §37 mouse re-check below
        was checking for).
  - [x] Brightness slider (70–130%) via `filter: brightness()` on `.screen-wrap`, so it covers
        the canvas and every overlay uniformly.
  - [x] Screen-shake intensity and effects-intensity sliders (0–150% each), wired at the
        existing single choke points rather than at every call site: `shakeBattle()` in
        `game.js` (already the sole trigger for both DOM and canvas shake per its own comment)
        multiplies by the shake pref; `burst()` in `renderer2d-v14.js` (the sole particle
        spawner) multiplies its count by the effects pref.
  - All of the above persist in the existing `emberfall-ui-prefs-v1` localStorage key
        alongside the original accessibility toggles, and re-apply on load (including
        re-issuing the Electron window-mode/resolution IPC calls on launch).
- [x] **Key rebinding UI** — new `keybinds.js` (loaded first, before `reforged-ui.js` and
      `game.js`) owns the action→key model:
  1. 25 actions (movement, interact/sound, 4 menu opens, 15 battle actions) default to the
     exact literal keys `game.js` used to hardcode. Arrow keys and Enter stay on permanently
     as fixed aliases alongside whatever the primary key is rebound to, so a rebind can never
     strand a player without a way to move or confirm; Escape is reserved and can't be
     rebound or assigned.
  2. `game.js`'s `keydown` listener now resolves every keypress through
     `window.EmberfallKeybinds.resolve(key)` instead of matching literal strings (with a
     small hardcoded `LEGACY_KEYMAP` fallback if keybinds.js somehow fails to load, so input
     never goes fully dead).
  3. The rebind UI (in `reforged-ui.js`, inside the same Options overlay) does
     listen-for-next-keypress per row. Conflicts auto-swap the two actions' keys rather than
     blocking (a toast confirms the swap) — no extra confirmation step, and an action is never
     left with no key. The capture listener runs in the **capture phase**
     (`stopImmediatePropagation`), which pre-empts every bubble-phase listener including
     `game.js`'s regardless of script load order, so pressing "1" to rebind Attack doesn't also
     swing Attack.
  - Verified live: rebound Dodge to a new key and confirmed both the UI and
    `EmberfallKeybinds.get()` updated; forced a conflict (Parry → an Execution key) and
    confirmed the auto-swap + toast; ran a full fresh playthrough afterward (movement, GEAR/
    SHEET open+close via Escape, a real battle with Attack→timing-minigame→confirm) to check
    for regressions from the refactor — all identical to pre-refactor behavior.
- [x] Re-verified §37 mouse items. UI-scale change confirmed not to desync click coordinates
      (see zoom note above) — but this check surfaced a real, **pre-existing, unrelated**
      bug, fixed alongside this work since it's Critical-severity and cheap to fix. See
      Findings below.

### Findings

1. **Bug (Critical, pre-existing, not introduced by Phase 1 or 2) — mouse clicks on every
   battle action button were silently swallowed. FIXED 2026-08-12.** `modern2d.css` has
   `.battle{pointer-events:none}` / `.battle>*{pointer-events:auto}` to let clicks pass through
   the battle overlay's empty space while keeping its children clickable. But `.battle`'s
   direct children include four purely decorative, `aria-hidden="true"` full-screen layers
   (`.battle-sky`, `.battle-flash`, `.battle-fx`, `.nightfall-lens`) that `styles.css` gives
   `pointer-events:none` — and the `.battle>*` rule (same specificity, later in cascade order)
   overrides that back to `auto`. `#battleFx` in particular sits at `z-index:9`, `inset:0`
   (covering the *entire* battle screen including the button grid), with no click handler — so
   `document.elementFromPoint()` at any battle button's coordinates returned `.battle-fx`, and
   a dispatched click there never reached the button underneath. Confirmed with a real
   `MouseEvent` dispatch at a button's exact center before and after the fix (reached `.battle-
   fx` before, reached the actual `pixel-button` — and the game state changed — after).
   Likely went unnoticed because keyboard shortcuts (1–9, 0, e/q/p/x/t) fully cover battle
   actions and are the faster way to play, so mouse-only battle input may never have been
   specifically exercised. Fix: `modern2d.css` gained one rule restoring `pointer-events:none`
   on exactly those four decorative layers (same specificity as `.battle>*`, placed after it,
   so it wins on source order — no `!important` needed, no change to any interactive element).
2. **Electron-specific pieces (window mode, resolution presets) were verified by code
   review + a manual IPC contract check, not a live Electron window.** This session's browser
   automation can only drive a Chrome tab, not the packaged/`npm start` Electron app,  and
   this environment's window resize tool couldn't be used to validate the real OS-level
   window at various sizes either (see Phase 1 notes on the same limitation). Recommend
   running `npm start` and clicking through Windowed/Borderless/Fullscreen and each resolution
   preset by hand before calling this fully closed — the renderer-side code (prefs, IPC calls,
   UI) is exercised and correct; the main-process window-mode transitions themselves are not
   yet confirmed on a real window.

Exit criterion: every setting in §38 exists in the Options screen, persists across restarts
(existing `localStorage` prefs pattern, extended), and none of them break layout at the
resolutions tested in Phase 1 — confirmed at the short-viewport case Phase 1 already exercises
(the Options window now scrolls internally by design, same fix pattern as the Phase 1 battle
overlap bug, so it doesn't overflow now that it holds far more controls). Full-resolution-matrix
and real-Electron-window confirmation still pending a hands-on pass per the note above.

---

## Phase 3 — Graphics & visual overhaul (§42–58)

This is the bulk of the original document and is a fundamentally different kind of work from
Phases 1–2: it is mostly **new art/VFX assets**, not bug fixes. Code changes alone cannot
deliver "premium 2D dark-fantasy" — the renderer (`renderer2d-v14.js`) already supports
layered rendering, dynamic lighting, and particles per `QUALITY_AUDIT_V15.md`; what's missing
is higher-fidelity *content* to feed it. Sequence this as its own multi-session arc, ordered
by what's most visible to the player first:

1. **Combat feedback pass (§52)** — hit flash, weapon trails, stagger/hit-stop, damage
   numbers, camera shake tuning. Highest player-visible impact per unit of effort, and it's
   mostly VFX/timing code rather than new sprites, so it's the natural bridge from Phase 2.
   **In progress, 2026-08-12.** Hit flash, damage numbers, and camera shake already existed
   (Phase 2 made shake tunable) and needed no new work. Added the two genuinely missing
   pieces:
   - **Weapon trails.** `drawWeaponTrail()` in `renderer2d-v14.js`, called from `drawHumanoid`
     for the hero only, on attack/skill/execute/burst actions: fans 3 fading "ghost" strokes
     behind the current swing angle (no position history needed — derived from the same
     `pulse` swing-progress value the weapon stroke itself already uses), colored with the
     job's own accent (`colors[3]`, per `PHASE3_ART_DIRECTION.md`'s System D), gated on the
     `effectsIntensity` pref and off under `pref-reduced-motion`.
   - **Hit-stop.** New `hitStop(ms)` choke point in `game.js` (same idiom as `shakeBattle()`),
     triggered wherever `applyEnemyDamage` already sets `options.flash` (crits, perfect
     parries, executions, boss/skill hits — the moments already curated as "this hit matters").
     Pauses the hero/enemy sprite's CSS animations via `Element.getAnimations({subtree:true})`
     and freezes canvas pose motion via a new `window.Emberfall2D.hitStop()` (a `gameNow()`
     clock in the renderer that briefly stops advancing for pose timing only — ambient/particle
     motion keeps running so the whole screen doesn't appear to stall). Gated on the existing
     `shakeIntensity` pref (0% = off) and off under reduced-motion.
   - Caught and fixed one bug via code review before this ever ran live: the weapon-trail fade
     math was initially inverted (older ghost strokes drew *more* opaque than the newest one).
     Fixed to fade correctly (newest/closest-to-current-pose = most visible).
   - **Live-verified 2026-08-12** (Chrome extension reconnected this session). Drove ~10 real
     skill casts, 3 kills, and a boss phase transition via `EmberfallBridge`/save-edit
     fast-travel into live Greymoor Sewers battles. Zero console errors across all of it, no
     stuck sprites/animations after any hit-stop window (every subsequent battle action still
     landed normally), and battle UI/HP bars stayed intact through a boss phase change — the
     Phase 1 short-viewport overlap fix still holds. Weapon trail and hit-stop are canvas/CSS
     visual effects with no external signal to poll, so confirmed by absence-of-breakage (no
     errors, no stuck input, clean victory/phase transitions) rather than a pixel-level check.
     Stagger already existed as a gameplay mechanic (the BROKEN-state system) before this pass;
     a dedicated stagger *visual* treatment beyond hit-stop was not attempted here.
2. **Spell effects (§51)** — every job's two starting skills need a distinct cast/travel/
   impact identity. Start with the 7 jobs' base kit (14 skills) before touching Ultimates.
   **In progress, 2026-08-12.** Covered all 14 base-kit skills across three identity layers
   (per `PHASE3_ART_DIRECTION.md`'s System D + the tiering rule):
   - **Impact identity, systemic fix (all 14 skills).** Found that the particle-burst color for
     a landed hit was almost always defaulting to generic physical-orange — `spawnFx('number',
     '-42', ...)` was being color-classified by sniffing the fx *text* for element keywords, but
     a bare damage number never contains "fire"/"poison"/etc. Fixed by threading the real
     `damageType` (already computed in `applyEnemyDamage`, used for affinity/resist) straight
     through to the burst-color lookup instead of guessing from text. Every skill's impact now
     reliably reads as its actual element.
   - **Travel identity, new projectile system (5 skills).** New `spawnProjectile()`/`drawCastFx()`
     in `renderer2d-v14.js`: a `bolt` (glowing comet, magic) or `arrow` (physical/poison) crosses
     from caster to target over a tuned duration, then hands off into the existing impact burst.
     Wired to Arc Bolt, Starfall (1.6x scale per the cost-tiering rule), Twin Shot (fires twice,
     90ms apart), Venom Arrow, and Light Spear.
   - **Cast identity, new self-aura (3 skills).** New `spawnAura()`: an expanding ring on the
     caster in their job's own accent color (System D), for skills that buff rather than throw
     something — War Cry, Sanctuary, Smoke Veil.
   - **Melee skills (5: Power Strike, Backstab, Radiant Smite, Flame Arc, Mana Edge)** —
     intentionally left to the existing weapon-trail (job color) + the now-fixed elemental
     impact burst, no new projectile. They're weapon techniques per their job descriptions, not
     ranged spells, so a thrown-projectile visual would misrepresent them.
   - **Greater Heal** — left as-is; already has its own distinct heal-flash/floatText treatment
     from before this pass, no changes needed.
   - **Live-verified 2026-08-12.** Instrumented the page with independent listeners on
     `emberfall:cast`/`emberfall:fx` (separate from the game's own listeners, so this observed
     the real dispatched event shape end-to-end) and drove real casts as Vanguard, Arcanist,
     Ranger, and Paladin via save-edit fast-travel into live Greymoor Sewers battles:
     - Arc Bolt → `{shape:'bolt', element:'arcane', duration:170, scale:1}`; Starfall →
       `{shape:'bolt', element:'fire', duration:260, scale:1.6}` — confirms the cost-tiering
       scale actually differs at runtime, not just in source.
     - Twin Shot → two `{shape:'arrow', element:'physical'}` cast events, confirmed ~90ms apart
       (the second one landed *after* the enemy was already dead from the first hit's damage —
       no error, no stuck state, harmless as designed).
     - Venom Arrow → `{shape:'arrow', element:'poison', scale:1.4}`.
     - War Cry → `{shape:'aura', color:'#65b7e8', target:'hero'}` (Vanguard's own accent);
       Sanctuary → `{shape:'aura', color:'#f0d66d', target:'hero'}` (Paladin's own accent) —
       confirms each job's aura actually pulls that job's real color, not a shared default.
     - Radiant Smite (a melee skill, deliberately *not* wired to a projectile) still produced a
       damage-number fx carrying `element:'radiant'` — confirms the systemic impact-color fix
       reaches melee skills too, not just the 5 skills that got new projectiles.
     - Zero console errors across all of the above, including through a boss phase transition
       (Sewer Tyrant) and three battle victories.
     Light Spear and Smoke Veil weren't separately driven — same `bolt`/`aura` code paths already
     confirmed twice each with different elements/colors, so this is considered covered by the
     above rather than a real gap.
3. **Lighting pass (§47, §49)** — dynamic light sources (torches, spell glow, moonlight),
   contact shadows. The renderer already has a lighting layer per the audit notes; this is
   about populating it with more light sources and tuning falloff/color.
   **Done, 2026-08-12, live-verified.** Found the existing "lighting layer" was really just
   self-glow (`shadowBlur` on the object itself, e.g. the brazier flame shape) — nothing around
   a light source actually read as lit. Added the missing piece:
   - **New `drawLightPool()`** in `renderer2d-v14.js` — a soft screen-blended radial wash on the
     ground/nearby area, separate from and drawn under each object's existing self-glow.
   - **Torches** — wired to the existing brazier/campfire/forge branch (warm flicker) and the
     crystal/obelisk branch (steady biome-accent glow) in `drawProp`.
   - **Fixed a real gap**: decor type `'lamp'` (present in Moonmere Village and Greymoor City)
     had *no* dedicated branch at all — it fell through to a plain flat grey circle with zero
     glow, despite being a lamp. Added a proper lamp-post draw (post + lantern head) with its
     own warm light pool.
   - **Shrine** (`drawShrine2d`) — same treatment, blue glow now lights its surroundings, not
     just the crystal shape itself.
   - **Spell glow** — `drawCastFx`'s `bolt`-shape projectiles (magic skills, not arrows) now
     carry a light pool that travels with them, so a cast bolt actually lights the ground as it
     crosses the screen instead of only glowing in place.
   - **Moonlight** — honestly scoped: this renderer has no day/night cycle to hang a real
     celestial light on, so this is a per-biome cool ambient tint (extending `drawAtmosphere`'s
     existing warm ember-biome tint with a matching cool one) for outdoor/high biomes coded as
     night (`starCity`, `sky`, `snow`, `glass`, `iceCave`), plus a soft downward wash standing in
     for moon/starlight. Documented as an atmosphere-tint approximation, not a literal light
     source, so it doesn't overclaim.
   - **Contact shadows** — already existed pre-pass (the `shadow()` function, a ground-anchored
     AO ellipse under every character/prop); confirmed unaffected by the new light pools (no
     interaction between the two, by design — light pools draw with `screen` blending, shadows
     don't). No new work needed here; not overclaiming a "shadows react to light color" feature
     that wasn't built.
   - All new glow gated the same way existing motion-sensitive effects are: flicker disabled
     (steady light instead) under `pref-reduced-motion`, light pools themselves stay on since
     they're static/ambient, not motion.
   - **Live-verified**: reached Moonmere Village (lamp + shrine both visibly lit their
     surroundings, not just themselves — screenshot-confirmed), Frosthollow Village (`snow`
     biome — braziers' warm glow read correctly against the cool palette, no visual corruption),
     and cast Arc Bolt as Arcanist (spell-glow projectile). Zero console errors across all of it.
4. **Boss visual pass (§55)** — unique silhouette/intro/phase-change/death per boss, done one
   boss at a time, playtested immediately after each (ties back into Phase 1's boss-fight
   testing). **First seven bosses done — Sewer Tyrant (2026-08-12), Mire Hydra, Forge Guardian,
   Sun-Eater Wyrm, Prism Golem, Icebound Knight, Tempest Roc (all 2026-08-23), all live-verified.**
   2 more bosses remain — `malachar` (has a `BOSS_RELICS` entry) plus `crownDevourer` ("The Crown
   Devourer", `crownCore` location, quest stage 38→39, no `BOSS_RELICS` entry) — the true final
   boss, fought *after* Malachar; missed on the first pass through this list since `BOSS_RELICS`
   doesn't cover it and it's easy to assume Malachar is the last one. `README.md`'s "Nine boss
   encounters" count is what caught the miscount — worth cross-checking `game.js`'s `ENEMIES`
   table directly (`boss:true` entries) rather than trusting `BOSS_RELICS` as the boss list next
   time. Each of these 2 remaining bosses gets its own future session per the roadmap's own "one
   at a time" sequencing.
   - **Four distinct gap flavors identified so far, worth checking for on each remaining boss**:
     (a) misclassified into the wrong silhouette family entirely (Sewer Tyrant — fell through to
     the generic unclassified blob), (b) correctly classified but missing its own defining visual
     trait (Mire Hydra — single head despite being a three-headed hydra by lore), (c) correctly
     classified *and* correctly colored by the generic per-name rule, but sharing that generic
     color/silhouette with zero differentiation from its own zone's trash mobs (Forge Guardian,
     Prism Golem — both identical to their own zone's armored trash mob), (d) correctly classified
     into its silhouette family but matched by *none* of the default per-name color rules at all,
     rendering in the plain fallback red-brown/coral identical to an unclassified generic enemy
     (Sun-Eater Wyrm — `'sun-eater wyrm'` contains none of the cascade's substrings). Don't assume
     a boss has any one gap just because that was the last one found; check each boss's actual
     `drawEnemy` match logic before designing its fix. **Now independently confirmed, not just
     hypothesized**: the Prism Golem playtest found `glassSentinel` (its own trash-mob "neighbor")
     doesn't actually render steel/cyan-blue as assumed — it renders the plain fallback too,
     because it matches its silhouette family via `sprite` (`'golem'`) but the color cascade only
     ever checks `name`, and `'glass sentinel'` doesn't contain `golem`/`guard`/`knight`. The same
     `sprite`-vs-`name` split likely applies to `malachar` (`sprite:'guard boss'`) and
     `crownDevourer` (`sprite:'wraith boss'`) — check this by direct trace when each of those
     bosses' turn comes up rather than re-deriving it that session.
   - **Process lesson from the Tempest Roc pass, worth carrying into the last two bosses:** the
     first draft of that boss's signature color checked distance against `attack`/`ultimate`/
     `mend`/`brace`, the biome ambients, and prior boss signatures — but the table it built simply
     omitted `hex` (`#b877ff`), and the color it landed on (`#a855f7`) turned out to be only 2° of
     hue apart from `hex` at near-identical saturation, i.e. the two would have read as the same
     color on the boss's own ambient glow — exactly what §1.1's collision rule exists to prevent.
     Caught by explicitly re-deriving *all five* System B distances before playtesting, not
     assuming a partial table was complete. **When Malachar and Crown Devourer each get their
     signature colors, explicitly compute and list all five System B distances (`attack`,
     `ultimate`, `hex`, `mend`, `brace`) — not just "the ones that seemed relevant" — before
     calling a color choice done.**
   - **Corrected a factual error** made in `PHASE3_ART_DIRECTION.md` while planning this pass:
     that doc originally claimed the Sewer Tyrant matched `drawEnemy`'s `isBeast` silhouette
     branch and shared its tan/grey color with common sewer rats. Tracing the actual match logic
     showed neither was true — `'sewer tyrant'.includes('rat')` is `false` (the letters split
     across "tyr-**ant**", not a contiguous `rat`), and `isBeast` never checks `sprite` for
     `rat` at all. The Tyrant actually matched *none* of the five silhouette categories and fell
     through to the generic unclassified-enemy humanoid blob, in the *default* red-brown/coral
     color pair — a worse gap than originally described (the campaign's first boss didn't read
     as a rat at all, just as an unclassified enemy that happened to be bigger). Corrected in
     place in the art-direction doc rather than silently fixed, since that doc is the reference
     other passes get checked against.
   - **Implementation** (`renderer2d-v14.js`'s `drawEnemy`, `game.js`'s `checkBossPhase`): a new
     `BOSS_IDENTITY` table forces the Tyrant into the beast family's quadruped silhouette (it's
     thematically a rat and should read as one), then overrides the family's shared tan/grey
     with a signature bile-green accent (`#9fd94a`) on a darkened near-black body (`#241c17`),
     adds a boss-unique jagged bone/metal "collar" silhouette no trash mob of the same family
     has, and widens the torso ~15% at the shoulder. A matching `BOSS_SIGNATURE_COLOR` table in
     `game.js` gives phase transitions a bile-green burst instead of the generic hit-flash
     color. Both tables are keyed and structured to extend cleanly as the remaining 8 bosses
     each get their own pass — no other enemy's rendering is touched (every addition is gated
     behind the per-boss identity lookup, `null` for anything not in the table).
   - **Live-verified**: fought the Tyrant live via save-edit fast-travel. Canvas pixel-sampled
     the enemy sprite region directly (screenshot tooling in this environment was too flaky to
     rely on alone) — confirmed green-dominant pixels where the default red-brown/coral used to
     render. Monkey-patched `window.Emberfall2D.spawnFx` to intercept the exact phase-transition
     call and confirmed it fires `{color:'#9fd94a', target:'enemy', type:'phase'}` on a real
     phase-1→2 transition, alongside the game's existing (unrelated, unaffected) blood-splash
     call. Zero console errors across two full battle setups.
   - **Second boss, 2026-08-23 — Mire Hydra.** Unlike the Tyrant, this boss's silhouette *family*
     and *base color* were already correct — `'mire hydra'.includes('hydra')` is `true`, so
     `isBeast` already classified it, and the existing per-name color rule already gave it its
     own green/teal pair instead of the generic beast tan/grey. The actual gap: the boss's own
     intro line ("Three heads rise from the drowned shrine!") wasn't reflected in the silhouette
     at all — it drew the exact same single-head beast shape as `mireToad`/`bogWisp`, the trash
     mobs in the same zone. **Implementation**: a new `'mire hydra'` entry in `BOSS_IDENTITY`
     (`renderer2d-v14.js`) with a `heads:true` flag that draws two extra, smaller head circles +
     neck strokes branching off the shoulder (positioned clear of the existing head and each
     other), gated so it only ever fires for this one boss — every other beast-family enemy's
     draw path is untouched. Made the signature palette explicit rather than relying on the
     generic fallback: a muckier near-black swamp body (`#16332b`) under a brighter teal accent
     (`#5be9ac`), distinct from both the family default and the Tyrant's bile-green. A matching
     `BOSS_SIGNATURE_COLOR.mireHydra` entry in `game.js` gives its phase transitions a teal burst.
     Corrected `PHASE3_ART_DIRECTION.md` with a short write-up (§3b) documenting this, matching
     the Tyrant's doc-hygiene precedent.
     **Live-verified**: fought the Hydra live via save-edit fast-travel to a real victory (level
     15, `hp:212` — confirms boss HP scaling applies). Canvas pixel-sampled the sprite region and
     both new head positions — main head read a bright green-teal (`rgb(68,147,112)`) distinct
     from a same-session Mire Toad sample (`rgb(61,38,44)`, warm red), and both new head points
     read as filled sprite rather than background. Monkey-patched `spawnFx` and confirmed both
     phase-transition bursts fired `{color:'#5be9ac', target:'enemy', type:'phase'}` at the
     66%/33% thresholds. Confirmed a same-zone Mire Toad still renders with the plain default
     palette (no leak). `questStage` advanced 12→13 cleanly, boss relic (`marshCharm`) dropped
     correctly, zero console errors across the full session. **One honest gap**: a clean
     full-canvas screenshot of "three visually separated blobs" wasn't obtainable this session —
     short-viewport HTML panels cover most of the canvas at this environment's sustainable
     viewport size, and the Stormfen Marsh biome's own background is itself dark teal/green,
     which limits how cleanly color-sampling alone can separate sprite from background here (a
     narrower margin than the Tyrant's more contrasting tan-vs-green case). The pixel/event
     evidence above is solid but not as crisp as the Tyrant's verification; worth a real
     screenshot check if a future session has a taller usable viewport.
   - **Third boss, 2026-08-23 — Forge Guardian.** A third distinct gap flavor: this boss was
     neither misclassified (Tyrant) nor missing a defining trait (Hydra) — it correctly matched
     `isArmored` and the generic golem/guard/knight color rule, but that's the *exact same*
     silhouette and steel/cyan-blue color its own trash-mob neighbor `oreGolem` gets in the same
     Royal Star Mines zone. Zero differentiation. **Implementation**: a new `'forge guardian'`
     entry in `BOSS_IDENTITY` with a `seams:true` flag drawing three glowing jagged crack-line
     strokes (screen-blended, glowing) down the blocky torso plus small ember-fleck dots at the
     tips — additive to the existing armored-branch drawing, gated to this boss only. Signature
     palette: sooty rust-charcoal body (`#2f2118`) under a bright amber-gold accent (`#ffcf4a`),
     explicitly checked against all five System B intent-telegraph colors (closest is `attack`'s
     `#e9a56a`, judged distinguishable by hue gap + saturation/lightness — dusty tan telegraph vs.
     bright saturated gold ambient glow). Matching `BOSS_SIGNATURE_COLOR.forgeGuardian` entry for
     its phase-transition burst. Write-up in `PHASE3_ART_DIRECTION.md` §3c.
     **Live-verified**: fought the Guardian live via save-edit fast-travel to a real victory.
     Full-canvas color-histogram sampling (more reliable here than screenshots) found 0 pixels of
     the `#ffcf4a` accent color with only `oreGolem`s on screen, and 335 such pixels once the
     Guardian was in battle — direct confirmation the seam glow is uniquely the Guardian's, not
     leaking onto its trash-mob neighbor. Monkey-patched `spawnFx` and confirmed both
     phase-transition bursts fired `{color:'#ffcf4a'}` at exactly the 66%/33% HP thresholds
     (verified via `snapshot().battleEnemy` HP tracking through a controlled-damage fight). An
     `oreGolem` and an `IRONCLAD oreGolem` elite variant encountered en route both rendered with
     their original steel/cyan look, no seam glow. `questStage` advanced 16→17, `ironSignet`
     relic dropped correctly, zero console errors across the full session (multiple fresh-reload
     checks). Same honest gap as the Hydra: no clean full-canvas screenshot of the silhouette
     itself was obtainable at this session's viewport size (DOM battle panels cover most of the
     canvas) — this session's `resize_window` calls didn't actually change the rendered layout
     past ~700px tall, consistent with the environment limitation already on record.
   - **Fourth boss, 2026-08-23 — Sun-Eater Wyrm.** A fourth distinct gap flavor: this boss was
     correctly silhouette-classified (`'sun-eater wyrm'.includes('wyrm')` → `isBeast`) but matched
     *none* of `drawEnemy`'s default per-name color-cascade substrings, so it fell all the way
     through to the plain unclassified-enemy fallback (`#6c3a3d`/`#ff765f`) — the same colors the
     Sewer Tyrant used to render with pre-fix, despite this boss never having a classification
     problem. **Implementation**: a new `'sun-eater wyrm'` entry in `BOSS_IDENTITY` with a
     `coil:true` flag drawing a trailing serpent-tail coil (two chained curve strokes using the
     body's own gradient plus a thin accent underglow) off the torso's rear — a direct payoff for
     the intro line "coils around the buried temple." Palette chose deliberate cold-vs-warm
     contrast against the Ember Dunes' own uniformly warm `desert` biome palette (`accent:
     '#ffd38a'`, hue ≈37°): a near-black violet-void body (`#181322`) under a blazing indigo
     "eclipse-corona" accent (`#6366f1`, hue ≈239°, ≈158° away from the biome's own accent — the
     widest contrast the color wheel allows), explicitly checked against all five System B
     telegraph colors (closest calls: `hex` ≈31° apart and `brace` ≈34° apart, both wider margins
     than the Forge Guardian's own accepted 16° gap). Write-up in `PHASE3_ART_DIRECTION.md` §3d.
     **Live-verified**: fought the Wyrm live via save-edit fast-travel to a real victory. Canvas
     pixel-sampling confirmed the head/eye glow reads as near-exact `#6366f1` and the coil
     underglow matches the expected accent-over-gradient blend — nothing like the old default
     red-brown or the desert's warm ambient palette. Both phase-transition bursts fired
     `{color:'#6366f1'}` at exactly the 66%/33% thresholds. A Thorn Wolf (non-boss `isBeast`)
     re-checked afterward renders unaffected, confirming the `coil` gate holds. `questStage`
     advanced 20→21, the `sunstone` relic dropped correctly, zero console errors. **Environment
     note worth keeping for future boss checks**: a stale, already-open browser tab gave a
     false-negative first reading (showed the *old* pre-fix silhouette) — traced to Chrome
     suspending `requestAnimationFrame` on a backgrounded/hidden automation tab, not a real bug.
     Closing it and opening a fresh tab resolved it immediately; worth remembering this trap
     before trusting a canvas-only visual read in this environment.
   - **Fifth boss, 2026-08-23 — Prism Golem.** Same gap flavor as the Forge Guardian (§3c), not a
     new one: correctly classified into `isArmored` (`'prism golem'.includes('golem')`) and
     correctly colored by the generic golem/guard/knight rule, but sharing that exact color and
     silhouette with `glassSentinel`, the trash mob in the same Temple of Glass zone.
     **Implementation**: unlike the first four bosses (each got one signature accent), "Prism
     Golem" got a two-channel identity — a boss-unique crystal shard + six-ray ROYGBV spectrum fan
     off the shoulder (the silhouette payoff for "steps from the temple's shattered heart"), plus a
     single representative signature color for the parts of the system that only support one color
     per boss (eye-glow, rim-ring, phase-burst): a magenta `#ff5fce`, deliberately off-spectrum
     from the six fan colors since every literal spectral hue was already claimed by something
     (red/`ultimate`, orange/`attack`, yellow/Forge Guardian's gold, green/`mend`, blue/`brace`,
     violet/`hex` and the glass biome's own ambient violet). Body `#1b1f2b`, neutral charcoal
     deliberately *not* violet-leaning despite the biome's violet backdrop. Write-up in
     `PHASE3_ART_DIRECTION.md` §3e, including why the spectrum fan itself is exempt from the
     System B collision check (six simultaneous static hues in a fixed fan, never one pulsing
     color — can't be mistaken for a telegraph ring the way a single ambient color could).
     **Live-verified**: fought the Golem live to a real victory. Pixel-sampling and a captured
     canvas crop confirmed the charcoal body, magenta glow, and spectrum fan all render; both
     phase-transition bursts fired `{color:'#ff5fce'}` at the correct thresholds; a fresh Forge
     Guardian battle confirmed the new `prism` flag doesn't leak onto the other armored-family
     boss. `questStage` advanced 24→25, `sageLens` relic dropped correctly, zero console errors.
     **One real bug found during verification, fixed inline (low-severity, single coordinate
     change):** the shard's initial anchor point placed every vertex within the head circle's
     radius, so it rendered swallowed by the head instead of jutting from the shoulder as intended
     — confirmed visually in the playtester's captured canvas crop. Fixed by moving the anchor to
     a genuine shoulder position (`sx=z*.30, sy=-z*.46`, ≥0.10z clear of the head circle at every
     vertex); not re-playtested live after the fix, since this is the same class of small,
     well-understood, single-value fix this pipeline's own etiquette treats as safe to apply
     inline rather than routing to a separate bugfixer pass. Worth a quick visual glance next time
     this boss comes up in any capacity.
   - **Sixth boss, 2026-08-23 — Icebound Knight.** Correctly classified into `isArmored`
     (`'icebound knight'.includes('knight')`) and correctly colored by the generic
     golem/guard/knight rule, but that generic color is `#91cfee` — a cyan-blue that's also the
     snow biome's own ambient accent and close to System B's `brace` telegraph hue, so the boss
     didn't read as distinct from its own environment. **Implementation**: a single-accent
     identity (`BOSS_IDENTITY['icebound knight']`, `renderer2d-v14.js:228`) — near-black obsidian
     body (`#10151c`) under a near-white/silver accent (`#eef0f1`), deliberately picked *off* the
     blue hue family entirely (rather than yet another blue) since the snow biome ambient, the
     generic armored default, and the `brace` telegraph were all already clustered there. Also a
     new boss-unique silhouette trait via a `blade:true` flag: a raised sword drawn from a grip
     point near the shoulder up past the head (dark blade fill, near-white glinting edge stroke,
     small crossguard), gated so it only fires for this boss and doesn't leak onto other armored
     enemies. Matching `BOSS_SIGNATURE_COLOR.iceKnight:'#eef0f1'` (`game.js:90`) gives phase
     transitions a near-white burst instead of the generic hit-flash color.
     **Live-verified**: fought the Knight live via save-edit fast-travel to a real victory.
     Screenshot of the canvas (DOM overlay hidden to see the sprite underneath) confirmed the
     raised-blade silhouette clears the head circle with real margin — also confirmed
     geometrically from the actual coordinates (blade segment's closest approach to the head
     center is ~0.32z clear, versus the 0.20z head radius, matching the Prism Golem shard's
     original bug class but not repeating it here). `getImageData` pixel-sampling gave RGB
     (227,222,223) at the eye-glow and (131,135,140) at the blade edge — channels within a few
     points of each other, genuine near-white/neutral, not blue-skewed — versus a freshly-fought
     Ore Golem (a non-boss `isArmored` regression check) reading clearly cyan-blue at the same
     sample point, confirming the new accent is a real, distinct departure and the `blade`/color
     override doesn't leak onto other armored enemies. Both phase-transition bursts fired
     `{color:'#eef0f1'}` at the 66%/33% thresholds (monkey-patched `spawnFx`). `questStage`
     advanced 28→29, `frostRose` relic dropped correctly (battle log: "Boss relic found: Frost
     Rose Brooch"), zero console errors across fresh reloads at every check. No bugs found; no
     fix needed. **Environment note**: the automated tab reported `document.hidden === true`
     throughout, which suspends `requestAnimationFrame` and freezes the canvas between paints —
     worked around by forcing a compositor frame (a `computer` screenshot) immediately before
     each pixel sample; not a game bug, and `snapshot()`/DOM state (HP bars, battle log) updated
     normally throughout regardless.
   - **Seventh boss, 2026-08-23 — Tempest Roc.** Same gap flavor as the Sun-Eater Wyrm (§3d):
     `'tempest roc'.includes('roc')` correctly matches `isBird`, so silhouette family was never
     the problem, but the name matches none of `drawEnemy`'s color-cascade substrings, so it fell
     through to the plain unclassified default — and this zone's own trash mob `starHarpy` falls
     through to that same default for the identical reason, so boss and mook were accidentally
     identical. **Implementation**: a `wingspan:true` flag widens only the wing-chevron's two
     outermost wingtip vertices (1.28×, the `isBird` equivalent of the beast family's `widen`
     idiom), and a `crackle:true` flag draws lightning-bolt zigzags off both wingtips (reusing the
     Forge Guardian's `seams` glowing-line technique) — the direct silhouette payoff for "blots
     out the stars with its wings" and "Tempest." Body: a neutral storm-charcoal (`#1b1e24`).
     **A real color-collision bug was caught and fixed before this reached playtesting**: the
     first-draft accent (`#a855f7`) checked distance against the biome ambients, the generic
     armored default, `brace`, and three of System B's five colors — but the comparison table
     omitted `hex` (`#b877ff`) entirely, and the two colors turned out to be only 2° of hue apart
     at near-identical saturation, i.e. functionally the same color on the boss's own ambient
     glow as the hex-debuff telegraph ring, exactly the confusion §1.1's collision rule exists to
     prevent. Caught by re-deriving *all five* System B distances explicitly rather than trusting
     a partial table. Corrected to `#a86bb4` (hue ≈290°, ≈33% saturation — a muted "thunderhead"
     violet, categorically less saturated than `hex`'s vivid one, not just a few degrees off in
     hue) — full corrected distance table in `PHASE3_ART_DIRECTION.md` §3g. **Live-verified**:
     fought the Roc live to a real victory. A canvas histogram scan confirmed the fix landed live,
     not just in source — 390 pixels matched the corrected `#a86bb4`, and **zero** pixels matched
     either the rejected `#a855f7` or `hex`'s `#b877ff` anywhere on screen. A freshly-fought
     `starHarpy` showed zero accent-violet pixels, confirming no leak. Both phase-transition
     bursts fired `{color:'#a86bb4'}` at the correct thresholds. `questStage` advanced 32→33, the
     `skyFeather` relic dropped correctly, zero console errors. **Process lesson for the last two
     bosses (Malachar, Crown Devourer)**: always list and check the distance to all five System B
     colors explicitly when picking a signature — not just the ones that seem relevant at a
     glance — since this is exactly how the near-miss above slipped past a first attempt that
     otherwise looked rigorous.
5. **Environment/biome pass (§44, §45, §46)** — architectural detail, decor density,
   parallax layers per biome. Do the biomes in campaign order so early-game first impressions
   improve first.
6. **Character/enemy readability pass (§54)** — silhouette and color-coding so
   basic/ranged/tank/caster/elite/boss are identifiable without reading text.
7. **UI/typography/icon pass (§42 UI bullet, §58)** — last, once the gameplay-visible pieces
   above are stable, since UI chrome is what "premium vs. prototype" gets judged on last but
   changes the most files.

Each of the above needs actual art direction decisions (palette, silhouette language) made
once and then applied consistently — this happened: `PHASE3_ART_DIRECTION.md` (mood references,
color rules per §77, one example enemy/spell fully realized as a template) was written before
any of #1–#4 above started, and each of those four was explicitly checked against it (System D
job colors driving spell/trail identity, the Sewer Tyrant template driving the boss visual
pass) rather than improvising a palette per pass — the drift §76 warns about. Keep checking
new work against that note as #5–#7 get picked up.

---

## Phase 4 — Performance (§59–63)

Do this *after* Phase 3 adds real content to profile against — profiling against the current
lightweight art doesn't predict where the new particle/lighting work will actually cost.

- [ ] Profile actual gameplay (enemy spawn, large fights, boss abilities, particle systems,
      inventory open, map change, save, GC pauses) with the new Phase 3 content in place.
- [ ] Re-check object pooling still covers everything Phase 3 adds (new particle types, new
      light sources, new damage-number variants).
- [ ] Texture/asset optimization pass on whatever new art Phase 3 produced (atlas packing,
      duplicate-asset check, compression without visible quality loss).
- [ ] Re-run the Phase 1 large-combat stress test with Phase 3 content active.

---

## Phase 5 — Final QA & release checklist (§75, §78–80)

- [ ] Full visual-consistency pass across every area touched in Phase 3 (§75, §76): flag any
      area that still looks like old 8-bit-era art next to the new work.
- [ ] Readability pass under combat load specifically (§78): can the player still track
      themselves, enemies, projectiles, dangerous AoE, and loot when everything from Phase 3
      is on screen at once.
- [ ] Re-run the entire §80 checklist against the built `.exe` (not dev mode) one more time,
      end to end, including a full campaign playthrough if time allows rather than spot
      checks.
- [ ] Rebuild the installer + portable `.exe` as the final artifact once the above is clean.

---

## What's left

Everything below is what remains as of 2026-08-23, now that Phase 1, Phase 2, and four of
Phase 3's seven sub-passes (art-direction note plus combat feedback, spell effects, and
lighting) are done, plus 7 of 9 bosses in the fifth sub-pass (boss visuals).

**Housekeeping — uncommitted.** Phase 1 + Phase 2 changes are committed (`e320a37`); the
2026-08-12 Phase 3 work (art-direction note, combat feedback, spell effects, lighting, Sewer
Tyrant boss visual) is committed, as are Mire Hydra, Forge Guardian, Sun-Eater Wyrm, Prism Golem,
and Icebound Knight (all 2026-08-23) — see `git log` for the commit-by-commit trail. **The
Tempest Roc boss visual pass (this session, 2026-08-23) is implemented and live-verified but not
yet committed** (`renderer2d-v14.js`, `game.js`, `PHASE3_ART_DIRECTION.md`) — ask before
committing, per this pipeline's own etiquette.

**Phase 3 — Graphics & visual overhaul. In progress, roughly two-thirds through the 7-part
sequence.**
- Done and live-verified: art-direction note (`PHASE3_ART_DIRECTION.md`), combat feedback pass
  (§52), spell effects pass (§51, all 14 base-kit skills), lighting pass (§47/§49), and boss
  visual pass (§55) — 7 of 9 bosses done (Sewer Tyrant, Mire Hydra, Forge Guardian, Sun-Eater
  Wyrm, Prism Golem, Icebound Knight, Tempest Roc), 2 remaining (see the Phase 3 §4 note above —
  `crownDevourer` doesn't have a `BOSS_RELICS` entry, so it's easy to undercount this list if you
  only check that table).
- **Immediate next step, same sub-pass:** the remaining 2 bosses for §55, one at a time per the
  roadmap's own sequencing — `malachar` and `crownDevourer` (the true final boss, fought after
  Malachar). Each needs its own `BOSS_IDENTITY` entry in `renderer2d-v14.js` and
  `BOSS_SIGNATURE_COLOR` entry in `game.js` (the pattern is now established and reusable across
  the different kinds of gap seen so far — misclassified silhouette (Tyrant), missing
  defining-trait silhouette (Hydra), correctly classified/colored but zero differentiation from
  trash mobs (Forge Guardian, Prism Golem), correctly classified but uncolored by any default
  rule (Sun-Eater Wyrm, Tempest Roc), correctly classified/colored but colliding with the biome's
  own ambient/telegraph hues (Icebound Knight) — and a now independently-confirmed wrinkle (found
  live via `glassSentinel` during the Prism Golem pass, not just hypothesized): `malachar`/
  `crownDevourer` likely match their silhouette family via `sprite` (`'guard boss'`/`'wraith
  boss'`), not `name`, while the color cascade only ever checks `name`, so they may render fully
  uncolored the same way the Wyrm/Roc did. Check each remaining boss's actual `drawEnemy` match
  logic and lore/intro text before assuming which kind of gap it has, and — per the Tempest Roc
  near-miss above — explicitly check the chosen signature color against **all five** System B
  colors, not a partial list, before calling a color choice done. Live playtest each before being
  called done — don't batch multiple bosses into one unverified pass.
- **Not started:** environment/biome pass (§44–46), character/enemy readability pass (§54),
  UI/typography/icon pass (§42 UI bullet, §58) — per the roadmap's own ordering (biome →
  readability → UI, UI deliberately last).
- Phases 4 (Performance) and 5 (Final QA) still can't start — both explicitly depend on all of
  Phase 3 landing first, per the roadmap's own ordering rationale.

**Hands-on `.exe`/real-OS-window pass (cheap, but genuinely needs a packaged/`npm start`
Electron window — a connected browser tab, which is what got this session's Chrome-driven
verification unblocked, still isn't the same thing):**
- Alt-tab away during a live timed-strike window and confirm it auto-resolves as a miss
  instead of sticking (Phase 1 finding #1 — code review says it should be fine, never
  empirically reproduced).
- Full resolution sweep — 1280×720, 1600×900, 1920×1080, 2560×1440, one ultrawide, one very
  short window — re-checking the Phase 1 battle-overlap fix, the Phase 2 Options screen, and
  now all of Phase 3's new VFX (weapon trails, projectiles, light pools, the Sewer Tyrant's new
  silhouette) at each size. The browser-automation viewport has stayed capped around 1254×568
  across every session so far, so only the "short window" end of that matrix has actually been
  seen — this has been true since Phase 1 and is still unresolved.
- Click through Options → Window Mode (Windowed/Borderless/Fullscreen) and each Resolution
  preset. The renderer-side code and IPC contract are verified; the actual main-process window
  transitions on a real OS window are not.
- A genuine long-session soak (leave the game running through a full campaign act, not just
  ~10 minutes) to properly close out the Phase 1 memory-check item — now more relevant than
  when it was first flagged, since Phase 3 has since added new persistent-ish state
  (`state.castFx`/`state.particles` arrays in the renderer) worth watching for unbounded growth
  over a real long session, not just the ~10-minute sessions this project's live-verification
  passes have used so far.
