# Emberfall — Phase 3 Art Direction

Status: draft direction note, 2026-08-12. Scope of this document: **direction only** — no
sub-pass production has started. Written per `PC_POLISH_ROADMAP.md` Phase 3's own
recommendation ("a short art-direction note... before mass-producing assets, so #2–#7 don't
drift into inconsistent styles per §76").

This is the reference every later Phase 3 sub-pass (combat feedback → spell effects →
lighting → boss visuals → environment/biome → character readability → UI/typography) gets
checked against. If a later pass wants to deviate from a rule here, that's a conversation to
have explicitly, not something to drift into silently.

Grounded against the actual codebase as of this session: `renderer2d-v14.js` (procedural
Canvas2D drawing — there are no sprite sheets to art-direct, every silhouette is drawn by
code), `reforged.css` (the established battle-action color legend), `styles.css` (enemy-intent
danger coloring), and `game.js` (job/enemy/boss data). Nothing here proposes a rendering
pipeline change — everything is achievable with `drawEnemy`, `burst()`, and the existing
layered-canvas/lighting approach `QUALITY_AUDIT_V15.md` already documents as in place.

## Guardrails (non-negotiable, carried over from the project's original spec)

1. Stay fully 2D. No 3D conversion, ever — no exception "looks more premium" earns.
2. Combat readability outranks aesthetics. Every VFX decision gets checked against "does this
   make it harder to track myself, the enemy, projectiles, or danger during a fight" before
   "does this look good."
3. No placeholder art presented as final. If a template piece here is a stand-in for
   eventual polish, this document says so explicitly.
4. Don't touch working systems while chasing polish — every example below is additive to
   `drawEnemy`/`burst()`, not a rewrite of them.

---

## 1. Palette rules

### 1.1 Two color systems already exist in this game. Phase 3 must not collide with either.

**System A — battle-action UI legend** (`reforged.css` `:root`, wired in the `.battle-actions
[data-action=...]` rules). This is a left-edge color bar on every battle button, and it
already means something specific to a returning player:

| Color | Token | Currently means |
|---|---|---|
| Ember / orange-red `#e46c42` | `--rf-ember` | Offensive action (attack, skill1/2, weapon technique, burst, execute) |
| Blue `#72b8da` | `--rf-blue` | Reactive/defensive action (guard, dodge, parry, position, reaction) |
| Violet `#a88be8` | `--rf-violet` | Party/tactic action (companion, party tactic, inspire) |
| Green `#79c693` | `--rf-green` | Consumable/environment action (potion, bomb, environment) |
| Gold `#f3c86b` | `--rf-gold` | "Recommended" highlight (any category) |

**System B — enemy intent telegraph** (`renderer2d-v14.js` `drawBattle`, the pulsing ellipse
ring around the enemy): `attack`→`#e9a56a` (orange), `ultimate`→`#ff4057` (red),
`hex`→`#b877ff` (purple), `mend`→`#72dc99` (green), `brace`→`#7dc8ff` (blue). Plus
`styles.css`'s standalone `.enemy-intent.danger` red (`#ff9b85`/`#b8463d`) for the text/icon
version of a dangerous telegraph.

**Rule:** neither system is "available" for Phase 3 to repurpose as a general mood palette.
Concretely:

- Never give a player spell or hit-VFX a saturated red bloom as its *signature* color — red at
  that saturation reads as "enemy ultimate incoming" (System B) to a player who's learned the
  game. Reserve red-family accents for actual danger cues (low-HP vignette, ultimate
  telegraphs, hazard terrain).
- Gold glow is reserved for reward/recommendation moments (loot reveal, level-up, the
  `.recommended` action highlight, boss-relic pickup). Don't reuse it as a generic "cast
  flash" color for a spell that isn't a payoff moment.
- Violet is already "party/support" in the UI legend. It's fine for the Arcanist's *personal*
  arcane identity below (that's a job-color decision, System C, see 1.2) but shouldn't leak
  into, say, a generic "buff applied" screen flash — use green (already the
  consumable/support-outcome color) for that instead, to stay consistent with System A.
- Intent-telegraph colors (System B) are reserved for the telegraph ring specifically. A boss's
  *ambient* identity glow (its eyes, its rim light) must read as visually distinct from the
  ring that appears over it a beat before it attacks — they're different signals and must not
  fuse into one blob of color. See the Sewer Tyrant template in §3 for how this plays out
  concretely.

### 1.2 System C — biome palettes (already exists, extend, don't replace)

`renderer2d-v14.js`'s `palettes` object defines `sky/far/ground/path/water/accent/fog` per
biome (15 biomes today, `grass` through `core`). This is the environment-pass foundation for
§44–46 — new decor, lighting, and parallax layers should pull their base hues from the
existing per-biome `accent`/`fog` values rather than inventing a parallel palette per biome.
Two observations to carry into the environment pass:

- The late-campaign biomes (`citadel`, `core`) already shift toward warm red/ember accents
  (`#ff775f`, `#ff884e`) — that's a deliberate "hell/ember" escalation as the campaign
  progresses toward Malachar. Don't undercut it by introducing warm-red accents in early
  biomes for unrelated reasons (that reads as "getting close to the end" prematurely).
- `dungeon` and `glass` both use violet accents (`#a884ff`, `#c9a9ff`) — close enough to
  System A's party-violet that dungeon spell/lighting VFX should lean slightly cooler/bluer
  than pure violet where possible, so a dungeon ambient glow doesn't get misread as a
  party-buff flash mid-fight.

### 1.3 System D — job identity colors (already exists, this is what spell VFX should draw from)

Every job in `JOBS` already has a 4-color array (body/skin/cloth/accent-ish, used for the
hero sprite). These are the *correct* source for that job's spell/weapon VFX color — not
System A, not a new invented palette:

| Job | Colors | Accent read |
|---|---|---|
| Vanguard | `#6a3822 #efb17c #345f9c #65b7e8` | steel blue |
| Arcanist | `#362543 #e5a779 #68458a #b68cff` | arcane violet |
| Ranger | `#704425 #e8aa78 #356b43 #83cf69` | forest green |
| Paladin | `#c6b78c #e8ac7c #526b8f #f0d66d` | holy gold |
| Rogue | `#2d2830 #dda070 #3a3947 #ab76c8` | shadow violet-grey |
| Cleric | `#d8c7a3 #e7aa7d #735d8e #efe6a6` | pale radiant |
| Spellblade | `#433044 #e5a776 #2f6485 #e06d72` | ember-rose |

Rule: a job's skill VFX should read as *that job's* accent color family, so a player glances at
the battle stage and knows who's acting before reading a name. This is what makes the §51
spell-effects pass (14 base skills) tractable as a system instead of 14 independent
inventions — pick the accent read, then vary shape/timing per skill, not color per skill.

---

## 2. Silhouette language (feeds §54, defined here so §54 has rules to apply)

`drawEnemy` already sorts every enemy into one of five body-shape families by name/sprite
substring match: **slime** (blob), **bird** (winged, for ranged/flying), **beast**
(quadruped, low stance), **caster** (robed, tall narrow silhouette), **armored** (blocky,
visor band). This is a real, working taxonomy — Phase 3 should extend it, not replace it.

Today, "basic vs. elite vs. boss" within a family is handled by exactly two things: a uniform
1.18× scale bump and a colored rim-ring outline (`drawEnemy` line ~158) — applied identically
regardless of family. That's a gap: a boss-tier slime and a boss-tier armored guard currently
get the *same* differentiation treatment (bigger + ring) instead of a family-appropriate one,
which under-serves §54's "identifiable without reading text" goal for the highest-stakes
enemies in the game.

**Rule for the boss/elite pass (§55) to follow:** tier differentiation should be
**silhouette-additive**, not just scale-and-glow:

- **Basic** (trash mob): family shape only, family default colors, no rim ring.
- **Elite**: family shape + one silhouette addition appropriate to the family (a spike, a
  banner, a second weapon) + the existing rim ring at reduced opacity (already `.35` per the
  code — keep as-is).
- **Boss**: family shape + a *unique*, boss-specific silhouette addition (not shared with any
  trash mob of the same family) + a signature accent color distinct from the family default +
  the existing rim ring at full opacity (already `.58` — keep as-is).

**Ranged-readability note for later use:** the `bird` family already gets this mostly for
free (wings read as "not melee" instantly). Non-bird ranged enemies, when they're introduced
or revisited, should get an explicit held-weapon/orb silhouette cue (a visible bow curve, a
floating projectile) rather than relying on players to learn "this one shoots from range" by
getting hit once — same "identifiable without reading text" bar §54 sets for melee vs. caster.

---

## 3. Fully-realized template #1 — Sewer Tyrant (boss)

Chosen deliberately: it's the campaign's **first boss** (`game.js`, `sewerTyrant`, Greymoor
Sewers, quest stage 7→8), so it's also the first real test of whether §55's "unique per boss"
goal is being hit, and it's a concrete case of the silhouette gap above — not a hypothetical.

**Current state — corrected 2026-08-12 after tracing the actual match logic (the original
version of this section was wrong; leaving the correction in place rather than quietly editing
it, since this doc is the reference other passes get checked against):** `name: 'Sewer Tyrant'`,
`sprite: 'rat boss'`. Neither string contains the substring `rat` as a *whole token match*
against `isBeast`'s checks — `'sewer tyrant'.includes('rat')` is `false` (the letters are split
across "tyrant"'s `...ant`, not a contiguous `rat`), and `isBeast` never checks `sprite` for
`rat` at all, only `sprite.includes('beast')`. So the Tyrant actually matched **none** of
`isSlime`/`isBird`/`isBeast`/`isCaster`/`isArmored`, fell through to the generic humanoid-torso
`else` branch shared by any unclassified enemy, and used the *default* color pair
(`body:'#6c3a3d', accent:'#ff765f'`, a plain muted red-brown/coral) rather than the beast
tan/grey this section originally claimed. The actual gap was worse than "looks like a reskinned
rat": the game's first boss didn't read as a rat *at all* — it rendered as a generic
unclassified-enemy blob, with only the 1.18× scale and rim ring marking it as a boss.

**Direction for the template:**

- **Palette:** force the Tyrant into the beast family's quadruped silhouette (it's thematically
  a rat and should read as one, even though its actual name/sprite strings don't naturally
  trip `isBeast`), then override *away* from that family's shared tan/grey with a **signature
  bile-green** accent (`#9fd94a`) — distinct from the dungeon biome's own violet accent
  (`#a884ff`, so it doesn't camouflage into ambient lighting) and distinct from every
  intent-telegraph color in System B (so its ambient eye-glow/rim-light never gets confused
  with the ring that appears over it right before it acts). Body darkens to a greasy near-black
  brown (`#241c17`) — filthier and more "boss of a flooded sewer" than a plain rat's soft
  grey-brown, and it makes the green accent pop harder against it.
- **Silhouette addition (boss-unique, not shared with `sewerRat`/`sludge`):** a ragged
  "regal" collar built from scavenged bone and bent metal around the neck/shoulder line —
  reads as crown-like at a glance (boss signal) while staying in-fiction (a sewer-rat warlord
  wearing what it's scavenged, not a fantasy-generic crown). Drawn as an added fan of jagged
  spikes layered on top of the existing beast-body path, gated behind a per-boss identity flag
  so every other `isBeast` enemy's draw is byte-for-byte unaffected — additive, not a rewrite
  (guardrail #4). Silhouette also widens ~15% beyond the existing 1.18× boss scale specifically
  at the shoulder line (not a uniform scale-up) so the collar reads even at the small on-screen
  size bosses render at during their intro beat.
- **VFX timing (feeds the combat-feedback pass, §52):** phase transitions (already confirmed
  working via live playtest per `PC_POLISH_ROADMAP.md` Phase 1) should trigger one `burst()`
  call in the signature bile-green at each threshold, distinct from the existing generic hit
  `burst()` calls — the phase change should visually announce itself in the boss's own color,
  not just via the HP-bar threshold and a generic hit-flash.
- **Implemented and live-verified, 2026-08-12.** `renderer2d-v14.js`'s `BOSS_IDENTITY` table
  (`drawEnemy`) carries the palette/silhouette/widen/collar spec above; `game.js`'s
  `BOSS_SIGNATURE_COLOR` table (`checkBossPhase`) carries the phase-transition burst color.
  See `PC_POLISH_ROADMAP.md`'s Phase 3 §4 for the full verification record (fought the Sewer
  Tyrant live, screenshot-confirmed the new silhouette/color/collar, confirmed the bile-green
  phase-transition burst on a real phase change, zero console errors).

### 3b. Boss #2 — Mire Hydra

Unlike the Tyrant, the Mire Hydra (`game.js`, `mireHydra`, Stormfen Marsh shrine, quest stage
12→13, `sprite: 'beast boss'`) was never a classification miss — `'mire hydra'.includes('hydra')`
is `true`, so it already fell into the beast (quadruped) silhouette family for free, and the
existing per-name color rule already gave any `hydra`-named enemy its own green/teal pair
instead of the generic beast tan/grey. Family shape and base palette were already correct.

The actual gap was narrower but just as real: the boss's own intro line says "Three heads rise
from the drowned shrine," but the beast silhouette draws exactly one head circle — the same one
every other beast-family enemy draws, including `mireToad` and `bogWisp` in the very same zone.
The campaign's second boss didn't read as a hydra at all; it read as an oversized single-headed
beast.

**Silhouette addition (boss-unique, not shared with `mireToad`/`bogWisp` or any other beast):**
two extra, smaller head circles plus thin neck strokes, fanned out from a shoulder attachment
point above the body — one low-left, one higher and more central — positioned so neither overlaps
the existing head circle or each other. Drawn additively after the existing leg strokes and collar
check, gated behind `identity?.heads` so it only ever fires for the Mire Hydra; every other
`isBeast` enemy's draw path (including trash mobs in Stormfen Marsh) is untouched.

**Palette:** the identity entry makes the signature green/teal explicit rather than leaving it to
the generic name-substring fallback — body darkens to a muckier near-black swamp green
(`#16332b`, murkier than the plain hydra fallback's `#2d6652`) so the brighter teal accent
(`#5be9ac`) reads clearly against it, distinct from the family's tan/grey default and from the
Tyrant's bile-green.

**Implemented and live-verified, 2026-08-23.** `renderer2d-v14.js`'s `BOSS_IDENTITY` table
(`drawEnemy`, `heads` flag) carries the palette/silhouette spec above; `game.js`'s
`BOSS_SIGNATURE_COLOR` table (`checkBossPhase`) carries the `#5be9ac` phase-transition burst
color. See `PC_POLISH_ROADMAP.md`'s Phase 3 §4 for the full verification record — fought the
Hydra live to a real victory (canvas pixel-sampled the sprite region and both new head
positions; confirmed both phase-transition bursts fired `{color:'#5be9ac'}` exactly; confirmed
`mireToad`, a beast-family trash mob on the same map, is unaffected; quest stage advanced 12→13
cleanly). One honest caveat carried into that record: a clean full-canvas screenshot of "three
visually separated blobs" wasn't obtainable this session (short-viewport HTML panels covering
most of the canvas, plus the Stormfen Marsh biome's own background already being dark
teal/green) — the verification is pixel-sample/event-interception evidence, solid but less
crisp than the Tyrant's tan-vs-green case.

### 3c. Boss #3 — Forge Guardian

A third, distinct flavor of gap from the first two bosses. The Tyrant (§3) was misclassified
into the wrong silhouette family entirely; the Hydra (§3b) was correctly classified but missing
its defining visual trait. The Forge Guardian (`game.js`, `forgeGuardian`, Royal Star Mines,
quest stage 16→17, `sprite: 'golem boss'`) has neither problem — `'forge guardian'.includes('guard')`
is `true`, so it already fell into the armored (blocky, visor-band) silhouette family correctly.
The actual gap: it also matched the exact same default-color branch every other armored enemy in
the game gets (`name.includes('golem')||name.includes('guard')||name.includes('knight')` →
steel/cyan-blue `body:'#545e68', accent:'#91cfee'`), including `oreGolem`, the trash mob standing
in the very same mine. Correct classification, zero differentiation — the game's third boss
rendered as a slightly bigger version of the mook next to it, exactly the gap §2's boss-tier rule
("a signature accent color distinct from the family default... a *unique*, boss-specific
silhouette addition not shared with any trash mob of the same family") is written for.

**Silhouette addition (boss-unique, not shared with `oreGolem`/`glassSentinel`/`emberGuard`):**
glowing forge-seam cracks running down the blocky torso — jagged lines evoking magma veins in
cooling stone/iron, with small ember-fleck glow dots at the crack tips — drawn additively inside
the existing humanoid/armored `else` branch of `drawEnemy`, after the body fill, head circle, and
visor rect it already draws, gated behind `identity?.seams` so it only ever fires for the Forge
Guardian. The flecks are static silhouette detail (small filled circles with a glow), not a
second particle mechanism — `burst()` remains the only place actual particles spawn, per
guardrail #4.

**Palette:** body darkens to a sooty rust-charcoal (`#2f2118`, cooled/blackened forge metal with
a warm undertone) so the accent reads clearly against it — distinct from the shared armored
family's steel/cyan-blue (`#545e68`/`#91cfee`) and from both prior bosses' near-black body tones
(Tyrant's greasy sewer brown `#241c17`, Hydra's swamp green `#16332b`). Accent is a bright
amber-gold spark color, `#ffcf4a` — "ancient forge guardian, storm of sparks" called for
molten/ember-forge rather than a literal fire red, and red was unavailable anyway (see the
collision check below).

**System B collision check (explicit, per §1.1):** the boss's ambient identity glow (eye-glow,
seam-crack glow, rim ring) must never visually fuse with the intent-telegraph ring that flashes
over it a beat before it acts. Checked `#ffcf4a` against all five telegraph colors:
- `attack` `#e9a56a` (hue ≈28°, muted orange-tan) vs. `#ffcf4a` (hue ≈44°, saturated gold-yellow)
  — close enough in hue family to double-check, but distinguishable: the telegraph orange is a
  dusty mid-tone, the boss accent is a brighter, more saturated yellow-gold. Reads as "molten
  gold spark," not "attack ring," at a glance.
- `ultimate` `#ff4057` (red, hue ≈355°) — far from `#ffcf4a`, no collision.
- `hex` `#b877ff` (purple, hue ≈270°) — far from `#ffcf4a`, no collision.
- `mend` `#72dc99` (green, hue ≈150°) — far from `#ffcf4a`, no collision.
- `brace` `#7dc8ff` (blue, hue ≈205°) — far from `#ffcf4a`, no collision.

The only real judgment call is `attack`'s orange, and the hue gap plus the saturation/lightness
difference (dusty tan vs. bright gold) was judged sufficient — the same kind of family-adjacent-
but-distinguishable call the Tyrant's bile-green (`#9fd94a`, hue ≈83°) already makes against
`mend`'s green (`#72dc99`, hue ≈150°): both pairs share a color family at a distance, not a
literal color match.

**Regression check:** `identity` in `drawEnemy` is only ever non-null when `e.boss` is true *and*
the enemy's name matches a `BOSS_IDENTITY` key by substring — confirmed by reading `bossIdentity()`
and its call site (`const identity=boss?bossIdentity(name):null;`). `oreGolem`, `glassSentinel`,
and `emberGuard` are not `boss:true`, so `identity` is `null` for all three and the new
`identity?.seams` block never executes for them — their draw path is byte-for-byte unaffected.
`prismGolem`, `iceKnight`, and `malachar` *are* `boss:true` and armored-family, but none of their
names match the `'forge guardian'` key in `BOSS_IDENTITY`, so `bossIdentity()` returns `null` for
them too (they're future boss passes, untouched this session, per the roadmap's one-boss-at-a-time
sequencing).

**Implemented and live-verified, 2026-08-23.** `renderer2d-v14.js`'s `BOSS_IDENTITY` table
(`drawEnemy`, `seams` flag) carries the palette/silhouette spec above; `game.js`'s
`BOSS_SIGNATURE_COLOR` table (`checkBossPhase`) carries the `#ffcf4a` phase-transition burst
color. See `PC_POLISH_ROADMAP.md`'s Phase 3 §4 for the full verification record — fought the
Guardian live to a real victory; full-canvas color-histogram sampling showed 0 gold-accent
(`#ffcf4a`) pixels with only `oreGolem`s on screen and 335 such pixels with the Guardian present,
confirming the seam/ember-fleck glow is uniquely the Guardian's; both phase-transition bursts
fired the correct `#ffcf4a` color at the correct HP thresholds; `oreGolem` (including an
`IRONCLAD` elite variant encountered en route) rendered unaffected throughout; quest stage
advanced 16→17 and the `ironSignet` relic dropped correctly; zero console errors. Same honest
caveat as the Hydra: a clean full-canvas *screenshot* of the silhouette itself wasn't obtainable
at this session's viewport size (DOM combat panels cover most of the canvas) — verification
relied on canvas pixel/histogram sampling and event interception rather than an eyeballed
screenshot.

### 3d. Boss #4 — Sun-Eater Wyrm

A fourth, distinct flavor of gap from the first three bosses. The Tyrant (§3) was misclassified
into the wrong silhouette family; the Hydra (§3b) was correctly classified but missing its
defining trait; the Forge Guardian (§3c) was correctly classified *and* colored into a real
family palette but shared that palette with its trash-mob neighbor. The Sun-Eater Wyrm
(`game.js`, `sunWyrm`, Ember Dunes, quest stage 20→21, `sprite: 'beast boss'`) has none of those
three problems — `'sun-eater wyrm'.includes('wyrm')` is `true`, so it already falls into the
beast (quadruped) silhouette family for free, same as the Hydra. The gap is upstream of family
entirely: it's in `drawEnemy`'s default-color cascade, which is checked by `name` substring in a
fixed order — `wolf`/`beast`/`rat` → `wraith`/`mage` → `golem`/`guard`/`knight` → `hydra`. The
literal string `'sun-eater wyrm'` matches none of these: it doesn't contain `'beast'` (that word
only appears in the `sprite` field, which this cascade never checks), it doesn't contain a
contiguous `'rat'` (the letters are split across `...e-a-t-e-r...`, not `r-a-t` in sequence), and
none of the other branches apply either. So the game's fourth boss fell all the way through to
the plain default `body:'#6c3a3d', accent:'#ff765f'` — the exact muted red-brown/coral the Sewer
Tyrant rendered with before its fix (§3), i.e. "generic unclassified enemy," despite being
correctly silhouette-classified the whole time. Confirmed by re-reading the cascade `if` chain in
`drawEnemy` before writing this entry.

**System C consideration (unique to this boss):** the Ember Dunes run the `desert` biome
palette — `sky:'#5e4938', far:'#846345', ground:'#9b774b', path:'#b59469', accent:'#ffd38a',
fog:'#d7b990'`. Every one of those is a warm brown/tan/peach hue; `accent` (`#ffd38a`) computes to
hue ≈37°, a fairly saturated sandy gold-orange, and it's the *brightest, most attention-grabbing*
color already painted across the whole scene (torches aside). A literal bright solar-gold
signature for a boss literally named after the sun would land within ~10-20° of that ambient hue
and of the biome's own warm ground/path tones — exactly the "camouflages into ambient lighting"
failure mode §1.1 warns the Tyrant's write-up already had to design around (there, it was the
dungeon's violet; here it's the desert's own gold). Rather than fight the desert for the warm end
of the wheel, this boss's identity leans **cold**: a near-black "eclipsed" void body with a
blazing indigo-corona accent, evoking the boss "eating" the sun rather than being a sun itself.
Cold-against-warm is the maximum possible contrast the palette wheel offers against a
100%-warm-hued biome, which a same-family "brighter gold" pick could never match.

**Palette:** body `#181322`, a near-black with a cool violet-void undertone — "the light this
thing swallowed." Distinct from the beast family's shared tan/grey default (`#5e584f`/`#e9bd84`)
and from all three prior bosses' own near-black boss bodies, each a different hue family on
purpose: Tyrant's greasy sewer brown (`#241c17`), Hydra's swamp green (`#16332b`), Guardian's
rust-charcoal (`#2f2118`), and now this boss's cool violet-black. Accent is `#6366f1`, an
"eclipse-corona" indigo-violet — hue ≈239°, chosen to sit in the one hue lane not already claimed
by System B's cool colors (`hex` at 270°, `brace` at 205°) while reading as neither. Against the
desert's own `#ffd38a` accent (hue ≈37°) the gap is ≈158° — as far apart as the wheel allows,
warm vs. cold — so the boss's rim-glow/eye-dot never blends into the sand the way a gold accent
would have.

**System B collision check (per §1.1):** checked `#6366f1` against all five telegraph colors:
- `attack` `#e9a56a` (hue ≈28°) — ≈149° apart, and warm vs. cold besides. No collision.
- `ultimate` `#ff4057` (hue ≈355°) — ≈116° apart. No collision.
- `mend` `#72dc99` (hue ≈150°) — ≈89° apart. No collision.
- `hex` `#b877ff` (hue ≈270°) — ≈31° apart, the first real judgment call. `#b877ff` is
  `R184 G119 B255`, a warmer, pinker violet (red channel well above green); `#6366f1` is
  `R99 G102 B241`, a cooler blue-violet (red and green nearly equal, both far below blue). Same
  broad family at a distance, distinguished by undertone the same way the Tyrant's bile-green
  (hue ≈83°) and `mend`'s green (hue ≈150°) share a family without colliding.
- `brace` `#7dc8ff` (hue ≈205°) — ≈34° apart, the second judgment call. `#7dc8ff` is
  `R125 G200 B255`, a cyan-leaning sky blue (green sits close to blue, red trails well behind);
  `#6366f1` keeps red and green close to each other and well below blue, reading as violet-blue
  rather than cyan-blue. Both gaps here (31°/34°) are wider than the Forge Guardian's own
  accepted judgment call against `attack` (16°, §3c), so this is a comfortable margin by that
  precedent, not a marginal one.

**Silhouette addition (boss-unique, not shared with `duneScarab`/`sandWraith` or any other
beast):** a trailing serpent-tail coil swept back from the rear of the torso (opposite the head,
which the existing beast branch already draws at `+x`) — a direct silhouette payoff for the
intro line, "The Sun-Eater Wyrm coils around the buried temple!" Drawn as two chained quadratic
curves stroked with the torso's own body gradient (so it reads as part of the same creature, not
a bolted-on shape) plus a thin accent-colored underglow, gated behind `identity?.coil` so no
other `isBeast` enemy's draw path is touched. Deliberately the *only* silhouette addition for this
boss — the eclipse/solar half of its identity is carried entirely by palette (the void-black body,
the indigo corona accent lighting the existing eye-glow dot and boss rim-ring) rather than by a
second competing shape, so the serpent-coil geometry and the eclipse-color concept each get their
own channel instead of being crammed into one shape the way a "coiling body with corona rays"
combo silhouette would have.

**Regression check:** `identity` in `drawEnemy` is only ever non-null when `e.boss` is true *and*
the enemy's name matches a `BOSS_IDENTITY` key by substring (`bossIdentity()` and its call site,
`const identity=boss?bossIdentity(name):null;`). `duneScarab` (`sprite:'rat'`, not `boss:true`)
and `sandWraith` (`sprite:'wraith'`, not `boss:true`) both get `identity===null` regardless of
their own silhouette classification, so the new `'sun-eater wyrm'` key and the `identity?.coil`
block never execute for them — worth noting `duneScarab` doesn't even match `isBeast` today (its
name has no contiguous `rat`/`wolf`/`wyrm`/`hydra`/`toad`/`crawler` substring and its sprite string
`'rat'` isn't checked by `isBeast`'s `sprite.includes('beast')` test), which is pre-existing
behavior this pass doesn't touch. Every other `isBeast` enemy in the game — wolves, rats, and the
already-shipped Tyrant/Hydra bosses — matches a different `BOSS_IDENTITY` key (or none at all), so
`identity?.coil` is `undefined` for all of them and their draw path is byte-for-byte unaffected.
`prismGolem`, `iceKnight`, `tempestRoc`, and `malachar` are `boss:true` but don't match
`'sun-eater wyrm'` by substring either, so they're untouched — future boss passes, per the
roadmap's one-boss-at-a-time sequencing.

**Implemented and live-verified, 2026-08-23.** Fought the Wyrm live via save-edit fast-travel to
a real victory. Canvas pixel-sampling confirmed the head/eye glow reads as near-exact `#6366f1`
(`rgb(99,92,209)` sampled vs. `rgb(99,102,241)` expected) and the coil underglow matches the
hand-computed blend of the accent stroke over the body gradient — the boss reads as a near-black
violet body with an indigo glow and a visible trailing coil, nothing like the old default
red-brown/coral or the desert's own warm palette. Both phase-transition bursts fired
`{color:'#6366f1'}` at exactly the 66%/33% thresholds. A Thorn Wolf (non-boss, `isBeast`)
re-checked afterward still renders with its original gray/amber look, no coil — confirms the
`identity?.coil` gate holds. `questStage` advanced 20→21, the `sunstone` relic dropped correctly,
zero console errors. One environment note worth keeping on record for future boss checks: a
stale, already-open browser tab from earlier in the session showed a false-negative first
reading (the *old* pre-fix silhouette), traced to Chrome suspending `requestAnimationFrame` on a
backgrounded/hidden automation tab rather than any actual bug — closing it and opening a fresh
tab resolved it immediately. Not a game issue, but a real trap for reading this kind of
canvas-only visual evidence in this environment.

### 3e. Boss #5 — Prism Golem

A fifth boss, but the same gap flavor as the Forge Guardian (§3c), not a new one. The Prism Golem
(`game.js`, `prismGolem`, Temple of Glass, quest stage 24→25, `sprite: 'golem boss'`) was never
misclassified — `'prism golem'.includes('golem')` is `true`, so it already fell into the armored
(blocky, visor-band) silhouette family correctly, same as the Guardian. The actual gap: it also
matched the exact same default-color branch every other armored enemy in the game gets
(`name.includes('golem')||name.includes('guard')||name.includes('knight')` → steel/cyan-blue
`body:'#545e68', accent:'#91cfee'`), including `glassSentinel`, the trash mob standing in the same
Temple of Glass zone. Correct classification, zero differentiation — the game's fifth boss
rendered as a slightly bigger version of the mook next to it, verified by re-reading the cascade
before writing this entry, same conclusion the Guardian's write-up reached for its own zone.

**System C consideration (unique to this boss):** the Temple of Glass runs the `glass` biome
palette — `sky:'#241f37', far:'#3c3450', ground:'#514765', path:'#756784', water:'#34455f',
accent:'#c9a9ff', fog:'#a596bd'`. Every one of those is a violet/lavender-grey hue; `accent`
(`#c9a9ff`) computes to hue ≈262°, sitting almost on top of System B's own `hex` telegraph
(`#b877ff`, hue ≈269°) and close to System A's party-violet (`#a88be8`) besides — exactly the
"dungeon/glass violet is already crowded" warning §1.2 calls out by name. A boss literally named
for a *prism* invites an obvious trap here: reach for violet as "the fanciest end of the rainbow"
and land the signature color right on top of the one hue this biome, and one of System B's own
telegraphs, already owns. Ruled out for exactly that reason — see the palette/collision reasoning
below for what was picked instead and why.

**Thematic reframe instead of a single-color fix:** unlike the first four bosses, "Prism Golem"
names an optical phenomenon (white light splitting into a spectrum) rather than a creature with
one obvious accent hue, so this boss gets a two-channel identity instead of the usual one:

- **Silhouette (the "spectrum" half):** a small crystal shard juts from the shoulder, and a fan of
  six thin rays in literal ROYGBV-family hues (`#ff5f5f #ff9f4d #ffe066 #7ee787 #5ec8ff #b98bff`,
  each drawn at reduced alpha) splits off its tip — the direct silhouette payoff for "steps from
  the temple's shattered heart," and a shape/pattern no trash mob of the same family
  (`glassSentinel`) or the already-shipped armored-family boss (Forge Guardian) shares. This is
  deliberately *not* a single new accent color the way the first four bosses each got one — a
  multi-hue fan is the more thematically honest read of "prism" than picking one winner out of six
  spectral colors and pretending the other five don't exist.
- **Signature (the "one color the rest of the system needs" half):** `BOSS_SIGNATURE_COLOR` and
  the eye-glow/rim-ring in `drawEnemy` only support one color per boss, so a representative accent
  still had to be chosen for those. Rather than pick one of the six literal spectral hues (each of
  which, per the collision check below, sits close to *something* already claimed — red near
  `ultimate`, orange near `attack`, yellow near the Forge Guardian's own gold, green near `mend`,
  blue near `brace`, violet near both `hex` and this biome's own ambient accent), the signature
  uses `#ff5fce`, a saturated magenta-fuchsia — the "wrap-around" point between red and violet that
  doesn't appear in a literal rainbow at all (magenta is a non-spectral, purely additive-mixed
  color). Thematically it reads as "the flare where the spectrum wraps," not as an eighth spectral
  band pretending to be one of the six; practically it's the one hue lane every literal spectral
  color available to this boss would have had to fight over, left open.

**Palette:** body darkens to `#1b1f2b`, a near-black with a cool blue-grey (not violet) undertone —
"shattered obsidian/glass" rather than any of the four prior bosses' own near-black tones (Tyrant's
sewer brown `#241c17`, Hydra's swamp green `#16332b`, Guardian's rust-charcoal `#2f2118`, Wyrm's
violet-black `#181322`) and, deliberately, not violet-leaning itself despite the biome being awash
in violet — a neutral charcoal lets both the magenta signature and the six-color spectrum fan pop
without the body itself adding a seventh competing hue.

**System B collision check (per §1.1), for the signature `#ff5fce` only** (the spectrum fan is
exempt from this check — see the paragraph after):
- hue ≈318°. `attack` `#e9a56a` (hue ≈28°) — ≈70° apart. No collision.
- `ultimate` `#ff4057` (hue ≈353°) — ≈34° apart, the closest of the five and the one real judgment
  call. `#ff4057` is `R255 G64 B87`, a hot red barely past pure red toward pink; `#ff5fce` is
  `R255 G95 B206`, a true magenta with blue nearly matching red — visibly a different color
  (crimson-red vs. hot-pink-magenta), not just a hue-wheel number. A comparable margin to the
  Sun-Eater Wyrm's accepted 31°/34° calls against `hex`/`brace` (§3d).
- `hex` `#b877ff` (hue ≈269°) — ≈50° apart. No real collision, and notably `#ff5fce` sits *further*
  from `hex` than the biome's own ambient accent does (≈7° apart from `hex`), which is the
  comparison that actually matters here — see below.
- `mend` `#72dc99` (hue ≈142°) — ≈176° apart, effectively opposite on the wheel. No collision.
- `brace` `#7dc8ff` (hue ≈205°) — ≈113° apart. No collision.

**Why the spectrum fan doesn't need the same check:** System B's telegraph ring is always *one*
solid pulsing color around the enemy. The fan is six different hues fired simultaneously as short
static rays in a fixed fan shape, not a ring, and not pulsing — there's no single color a player
could point to and confuse for a telegraph, and no shape overlap with the ellipse ring either. The
one hue in the fan that would have been a real problem alone (`#b98bff`, the violet ray, sitting
≈5° from `hex`'s `#b877ff`) is defused by being one-sixth of a multicolor pattern rather than the
boss's ambient identity color; the ambient identity color (the eye-glow, the rim ring, the
phase-transition burst — the parts of the boss that persist and could get confused with a ring) is
the magenta signature, which clears `hex` by ≈50° as shown above.

**Regression check:** `identity` in `drawEnemy` is only ever non-null when `e.boss` is true *and*
the enemy's name matches a `BOSS_IDENTITY` key by substring (`bossIdentity()` and its call site,
`const identity=boss?bossIdentity(name):null;`). `glassSentinel` (`sprite:'golem'`) is not
`boss:true`, so `identity` is `null` for it and the new `identity?.prism` block never executes —
its draw path is byte-for-byte unaffected, same guarantee the Guardian's write-up already
established for `oreGolem`/`emberGuard`. Re-checked those two here as well: neither is `boss:true`,
so they're unaffected by this change too, exactly as before (this pass didn't touch their entries
or the shared cascade, only added a new `BOSS_IDENTITY` key). `iceKnight` and `malachar` are
`boss:true` and armored-family (`sprite:'knight boss'`/`'guard boss'`), but neither name matches
`'prism golem'` by substring, so `bossIdentity()` returns `null` for them too — future boss passes,
untouched this session, per the roadmap's one-boss-at-a-time sequencing. `tempestRoc` is `boss:true`
but bird-family, irrelevant to this armored-only addition regardless.

**Implemented and live-verified, 2026-08-23 (one bug found and fixed during verification).**
Fought the Golem live via save-edit fast-travel to a real victory. Pixel-sampling and a captured
canvas crop confirmed the charcoal body, magenta eye-glow/rim (`#ff5fce`, sampled up to
`rgb(236,96,189)`), and the six-color spectrum fan all render correctly. Both phase-transition
bursts fired `{color:'#ff5fce'}` at exactly the 66%/33% thresholds. A fresh Forge Guardian battle
(the other already-shipped armored-family boss) rendered with only its own bronze body/gold seams
— no shard, no fan, no magenta — confirming the new `prism` block is correctly gated. `questStage`
advanced 24→25 and the `sageLens` relic dropped correctly. Zero console errors throughout.

**Bug found and fixed:** the initial shard anchor (`sx=z*.02, sy=-z*.62`) put every vertex of the
shard triangle within the head circle's radius (`arc(0,-z*.68,z*.20)`, line ~255) — the shard
rendered swallowed by/inside the head silhouette instead of jutting from the shoulder as intended,
confirmed visually in the playtester's captured canvas crop. Fixed by moving the anchor to
`sx=z*.30, sy=-z*.46` (a genuine shoulder position, ≥0.10z clear of the head circle's edge at
every vertex) — a single coordinate change, verified by distance math, not re-playtested live
after the fix (low-severity cosmetic positioning issue, same class of fix this pipeline's own
etiquette treats as safe to apply inline rather than routing to a separate bugfixer pass). Worth a
quick visual glance next time this boss comes up in any capacity, just to confirm the corrected
position reads well in practice and not just in the distance math.

**Informational, not a Prism Golem bug:** the playtester's live pixel-sampling found `glassSentinel`
does *not* actually render steel/cyan-blue as this write-up's gap analysis assumed — it renders the
plain fallback (`#6c3a3d`/`#ff765f`) instead, because `'glass sentinel'` doesn't match `golem`/
`guard`/`knight` by *name* (only its `sprite` field is `'golem'`, which the color cascade doesn't
check) — the same "family classified via `sprite`, colored via `name`" split already flagged as a
likely issue for `malachar`/`crownDevourer` in `PC_POLISH_ROADMAP.md`. Pre-existing, untouched by
this pass, and doesn't change this boss's outcome (charcoal+magenta vs. red/orange trash mob is
still clearly distinct) — noted here for accuracy since it means the Golem/Sentinel contrast is
real but not for the reason originally assumed.

### 3f. Boss #6 — Icebound Knight

A sixth boss, and a *stacked* gap — two problems in the same entry, not one. The Icebound Knight
(`game.js`, `iceKnight`, Frosthollow Village, `snow` biome, quest stage 28→29, `sprite: 'knight
boss'`) is fought alongside trash mob `frostShade` in the same zone. Note this is a different
place from the separately-named `crystalCavern` map (`iceCave` biome) — that's an optional side
zone with no boss, not this fight.

**Gap 1 — generic color, the by-now-familiar flavor.** `'icebound knight'.includes('knight')` is
`true`, so it was never misclassified: it already fell into the armored (blocky, visor-band)
silhouette family correctly, same as the Forge Guardian and Prism Golem. And it hit the exact same
default color branch every other armored enemy gets (`name.includes('golem')||name.includes('guard')
||name.includes('knight')` → steel/cyan-blue `body:'#545e68', accent:'#91cfee'`) — correctly
classified, zero differentiation, the third boss in a row to land in this specific default bucket.

**Gap 2 — a promised weapon that was never drawn, the Mire Hydra's flavor (§3b), not the
Guardian/Golem's.** This boss's own intro line is explicit: *"The Icebound Knight raises a sword of
black ice!"* Re-read the armored `else` branch in `drawEnemy` before this pass: it draws a
`roundRect` torso, a head arc, and (for `isArmored`) a pale visor rect — and nothing else. No enemy
in this branch, boss or trash, has ever drawn a weapon. So this boss was missing *two* things at
once: its own visual identity, and the specific object its own introduction text promises the player
they're about to see. Confirmed by re-reading `drawEnemy`'s armored branch (`renderer2d-v14.js`,
the `else {` starting the blocky-silhouette family) before writing any code.

**System C / generic-default / System B check — the three-way hue comparison, done properly this
time.** The obvious move for an ice boss is "another shade of icy blue." Before picking anything,
the actual hex values already in orbit around this boss:

| Color | Hex | Hue | Where it's used |
|---|---|---|---|
| `snow` biome ambient `accent` | `#9deaff` | ≈193° | This zone's own environment tint (System C) |
| Generic armored default `accent` | `#91cfee` | ≈200° | Every unclassified golem/guard/knight, incl. this boss until now |
| System B `brace` telegraph | `#7dc8ff` | ≈205° | The pulsing defend-intent ring, any enemy, any zone |

All three fall within a 12° band (193°–205°) — functionally the same hue to a player mid-fight.
Widening the check to the *rest* of System B and the neighboring boss signatures already shipped
makes the trap worse, not better: `hex` (`#b877ff`, ≈269°) and `sunWyrm`'s own indigo signature
(`#6366f1`, ≈239°) sit on the same side of the wheel, so the entire 193°–269° span — cyan through
blue through indigo into violet — is already claimed by *something* a player has learned to read as
meaning a specific thing. The two open-looking gaps inside that span (207°–239°, ~32° wide, and
239°–269°, ~30° wide) are exactly the width of margins the Sun-Eater Wyrm and Prism Golem write-ups
(§3d, §3e) accepted as "far enough," but landing there would still put the *only truly ice-coded*
family of hues in the game entirely off-limits to this boss — a real ice boss would be reaching for
a cyan/blue/indigo tone specifically *because* it's icy, and every such tone is already spoken for.

**The chosen direction: stop competing on hue, compete on saturation instead.** "Black ice" is
itself the better answer than any point on the blue wheel: real black ice reads as *near-black* ice
with a *stark pale glint* where light catches it, not as "a blue thing." So the signature pair
steps off the hue axis these three colors all share and onto the saturation/lightness axis instead:

- **Body — `#10151c`.** A near-black obsidian with a whisper of blue at the bottom of the lightness
  range (hue ≈212°, but at ~9% lightness — computed the same way as the prior four bosses' own
  near-black bodies, e.g. the Prism Golem's blue-grey-black `#1b1f2b`; a faint hue tint at this
  lightness reads as "near-black," not as "blue," the same reasoning that let those four pick
  tinted blacks without it registering as a hue statement).
- **Signature/accent — `#eef0f1`.** R238/G240/B241 — a near-neutral frost-white. Computed
  saturation is ~10% (vs. ~90–100% for all three colors in the table above) and lightness ~94%.
  This isn't "a paler shade of the same blue" the way, say, lightening `#91cfee` toward white would
  be — at this saturation the color has no meaningful hue for a player to clock at all; it reads as
  *white/silver light*, categorically different from "blue" the way `#ffffff` reads as categorically
  different from `#0000ff` regardless of what a hue-wheel angle says either technically has. That's
  the actual fix for the trap: the biome ambient, the generic default, and `brace` are all
  saturated, mid-lightness cyans — nothing this boss does with hue alone gets far enough from that
  cluster to be legible, but nothing in that cluster is anywhere *near* white, so crossing onto the
  saturation axis clears all three at once, cleanly, instead of fighting for a few degrees of arc
  in an already-crowded wedge of the wheel. It also happens to be the most literal possible read of
  "black ice" as a *name*: black body, white glint — no hue decision required at all.
- Checked this against System B's other three colors too for completeness even though none of them
  were ever in the same neighborhood: `attack` `#e9a56a` (≈28°), `ultimate` `#ff4057` (≈353°), and
  `mend` `#72dc99` (≈142°) are all fully-saturated hues nowhere near a ~10%-saturation near-white —
  no collision risk from any of them.

**Silhouette — the raised sword.** A held greatsword-like blade jutting from the shoulder, gated
behind a new `blade` flag on this boss's `BOSS_IDENTITY` entry only (`renderer2d-v14.js`,
`drawEnemy`'s armored `else` branch): a thin tapered polygon from a grip near the torso's side
(`gx=z*.32, gy=-z*.22`) up and outward to a raised tip well above the head (`tx=z*.40, ty=-z*1.00`),
filled with a dark near-black gradient (so the *blade* itself reads as black ice, not just the
body), a glinting accent-colored edge stroke along one side (the frost-white signature doing double
duty as "light catching the ice"), and a short dark crossguard stroke near the grip so the shape
reads as a held weapon rather than a floating shard. This is new silhouette vocabulary — no prior
boss (Tyrant=collar, Hydra=heads, Guardian=seams, Wyrm=coil, Golem=shard+fan) has drawn anything
resembling a weapon — and it's the direct, honest payoff for "raises a sword of black ice."

**Vertex-clearance check against the Prism Golem bug (§3e).** The head circle is
`arc(0,-z*.68,z*.20)`. The Prism Golem's first draft anchored its shard so close to center that
every vertex sat *inside* the head radius — the shape rendered swallowed by the head rather than
jutting from the shoulder, caught only by later playtesting. Checked this shape the same way before
calling it done: rather than eyeballing the two endpoints, computed the closest-approach point of
the blade's inner edge (the segment from `(gx-halfW, gy)` to `(tx, ty)`) to the head's center
directly — parametrizing the segment and solving for the nearest point gives a closest approach of
≈0.34z from center, ≈0.14z outside the 0.20z head radius (a wider margin than the Golem's own
corrected ≥0.10z clearance). The crossguard stroke sits at `gy+z*.03≈-0.19z`, ~0.49z of purely
vertical distance from the head center, trivially clear regardless of its horizontal extent. No
vertex or edge of the new shape enters the head circle.

**Regression check.** `identity` in `drawEnemy` is only non-null when `e.boss` is true *and* the
name matches a `BOSS_IDENTITY` key by substring. `frostShade` (`sprite:'wraith'`) isn't `boss:true`
and, separately, doesn't match `isArmored` at all — its `sprite` string contains `wraith`, which
routes it into the `isCaster` branch entirely, a different code path from the one this pass touched,
so it's unaffected on two independent grounds, not just one. `oreGolem`, `glassSentinel`, and
`emberGuard` are all `isArmored` trash mobs but none is `boss:true`, so `identity` is `null` for all
three and `identity?.blade` never executes for them — same guarantee every prior boss write-up
established for its own zone's mooks. `tempestRoc` and `malachar` are `boss:true` and (per
`sprite:'bird boss'`/`'guard boss'`) one bird-family and one armored-family, but neither name matches
`'icebound knight'` by substring, so `bossIdentity()` returns `null` for both — future boss passes,
untouched this session, per the roadmap's one-boss-at-a-time sequencing.

**Implemented and live-verified, 2026-08-23.** Fought the Knight live via save-edit fast-travel to
a real victory. Screenshot and geometric confirmation both showed the raised sword clearing the
head circle with real margin (closest approach ≈0.32z live vs. ≈0.20z head radius). Pixel-sampled
the eye-glow/blade-edge at `rgb(227,222,223)` and `rgb(131,135,140)` — genuinely balanced/neutral,
not blue-skewed, confirming the near-white read holds at battle scale, not just on paper. A freshly
-fought Ore Golem sampled clearly cyan-blue at the same point for direct contrast. Both
phase-transition bursts fired `{color:'#eef0f1'}` at exactly the 66%/33% thresholds. Ore Golem
(non-boss `isArmored`) re-confirmed unaffected. `questStage` advanced 28→29, the `frostRose` relic
dropped correctly, zero console errors. No bugs found this time — the vertex-clearance check done
up front (rather than caught by playtesting, as happened with the Prism Golem) held.

---

### 3g. Boss #7 — Tempest Roc

A seventh boss, and the same gap flavor as the Sun-Eater Wyrm (§3d), not the three armored bosses'.
The Tempest Roc (`game.js`, `tempestRoc`, Sky Ruins, `sky` biome, quest stage 32→33, `sprite: 'bird
boss'`) is fought alongside trash mob `starHarpy` in the same zone.

**The gap — color, not silhouette, and not unique to the boss this time.**
`'tempest roc'.includes('roc')` is `true`, so `isBird` classification was never the problem — it
already fell into the wing-chevron silhouette family correctly. But `'tempest roc'` matches none of
`drawEnemy`'s color-cascade substrings (`beast`/`wolf`/contiguous `rat`/`wraith`/`mage`/`golem`/
`guard`/`knight`/`hydra`), so it fell all the way through to the plain unclassified-enemy default
(`body:'#6c3a3d', accent:'#ff765f'`) — the same generic red-brown/coral the Sewer Tyrant and
Sun-Eater Wyrm used to render with before their own fixes. Worth flagging explicitly: `starHarpy`
(`'star harpy'` also matches none of those substrings) falls through to that *exact same* default,
for the identical reason — right now the boss and its own zone's trash mob are accidentally
identical, the same way the Wyrm and its neighbors briefly were. This pass only touches the boss's
own `BOSS_IDENTITY` entry, per the roadmap's one-boss-at-a-time sequencing; `starHarpy` is untouched
and stays on the shared default (not a regression — it was already there).

**System C / generic-default / System B / prior-signature check — the full multi-way hue
comparison, done before reaching for "stormy blue."** "Tempest" and "blots out the stars" both
gesture at sky/storm blue, which is exactly the trap the Icebound Knight's write-up (§3f) already
hit once for ice. Before picking anything, the actual hex values already in orbit around this boss:

| Color | Hex | Hue | Where it's used |
|---|---|---|---|
| `sky` biome ambient `accent` | `#bee4ff` | ≈205° | This zone's own environment tint (System C) |
| `snow` biome ambient `accent` | `#9deaff` | ≈193° | Neighboring biome's ambient (already flagged in §3f) |
| Generic armored default `accent` | `#91cfee` | ≈200° | Every unclassified golem/guard/knight |
| System B `brace` telegraph | `#7dc8ff` | ≈205° | The pulsing defend-intent ring, any enemy, any zone |
| Sun-Eater Wyrm signature (shipped, §3d) | `#6366f1` | ≈239° | This boss's own indigo, already spoken for |

The sky biome's own ambient accent lands at ≈205° — inside the exact same 193°–205° cyan/blue band
the Icebound Knight write-up already identified as crowded, and dead-on the same hue as System B's
`brace` ring to within rounding. Reaching for "stormy blue" here would repeat the Knight's original
mistake, not solve a new problem, and it would still be color-adjacent to the already-shipped
Wyrm's indigo signature (239°) besides.

**The chosen direction: unlike the Knight, this isn't a case where the "honest" color is trapped in
the crowded band — storm/tempest doesn't have one single hue the way ice does, so the fix is to
pick a different point on the wheel entirely, not to abandon hue for saturation.** Thunderhead
purple — the bruised, violet-grey cast real storm clouds take on before a strike — is genre-standard
for "tempest" without being a compromise away from some blue the boss was owed. Landing point:

- **Signature/accent — corrected to `#a86bb4` after a real miss was caught before this reached
  playtesting.** The first draft picked `#a855f7` (hue ≈271°, ≈91% saturation) and checked it
  against the sky/snow ambients, the generic armored default, `brace`, the Sun-Eater Wyrm's
  indigo, `attack`, `ultimate`, and `mend` — but never against `hex` (`#b877ff`, hue ≈269°, 100%
  saturation), the one System B color this pick actually landed on top of: **2° of hue apart and
  both fully-saturated violets**, functionally the same color to a player, on the exact telegraph
  ring §1.1 explicitly says a boss's ambient identity glow must never be confused with. This is
  precisely the class of mistake the doc's own rule exists to prevent, caught by re-deriving every
  System B distance directly (including `hex`, which the first draft's table omitted entirely)
  before this boss was live-verified or committed, not after. Corrected to `#a86bb4`: R168/G107/
  B180, hue ≈290°, saturation ≈33%. This clears `hex` two ways at once rather than relying on hue
  alone — 21° of hue *and* a categorical saturation drop (33% vs. `hex`'s 100%, a muted "thunderhead"
  dusty violet-orchid instead of a vivid one), the same "differ in vividness, not just hue" strategy
  the Forge Guardian's write-up (§3c) used against `attack`, applied here to a tighter starting gap.
  Re-checked the full distance table with the corrected color: sky ambient (205°) ≈85° apart, snow
  ambient (193°) ≈97°, generic armored default (200°) ≈90°, `brace` (205°) ≈85°, Sun-Eater Wyrm's
  indigo (239°) ≈51°, Prism Golem's magenta (`#ff5fce`, ≈318°) ≈28°, `attack` (`#e9a56a`, ≈28°)
  ≈98°, `ultimate` (`#ff4057`, ≈353°) ≈63°, `mend` (`#72dc99`, ≈142°) ≈148° — every margin
  comfortable, the tightest (`hex` at 21°/33%-sat, Golem at 28°) still wider or better-differentiated
  than the Forge Guardian's own accepted 16° minimum.
- **Body — `#1b1e24`.** A near-neutral storm-cloud charcoal (R27/G30/B36, hue ≈220° but only ~14%
  saturation) — deliberately *grey*, not hue-tinted, unlike the Sun-Eater Wyrm's own near-black body
  (`#181322`, a desaturated purple-black very close in the dark to this boss's violet accent). Storm
  clouds read as grey even when the lightning inside them is colored; keeping the body neutral avoids
  the accent's violet bleeding into the base silhouette and reads more "vast dark shape" than "another
  dark-purple body," which also keeps this boss visually distinct from the Wyrm at the silhouette's
  base tone, not just at the signature dot.

**Silhouette — widened wingspan + lightning-crackle.** Two additive changes, gated behind two new
flags (`wingspan`, `crackle`) on this boss's `BOSS_IDENTITY` entry only, both inside the existing
`isBird` branch (`renderer2d-v14.js`, `drawEnemy`) — no restructuring of the branch itself:
- `wingspan` multiplies only the two outermost wing-chevron vertices (the wingtip x-coordinates,
  `±z*.56`) by `1.28`, leaving every other vertex — the notch, the shoulder points, the head circle —
  untouched. This is the `isBird` equivalent of the beast family's own `widen` idiom (Sewer Tyrant,
  §3): "boss is bigger in one specific dimension," not uniformly rescaled. For a `wf=1` default
  (no `wingspan` flag, i.e. every non-Tempest-Roc bird enemy) the multiplication is a no-op —
  `z*.56*1 === z*.56` — so the polygon is numerically identical to the pre-existing code for
  anyone who isn't this boss.
- `crackle` adds jagged lightning-bolt strokes off both (possibly widened) wingtips, reusing the
  Forge Guardian's `seams` technique verbatim (accent-colored stroke, `globalCompositeOperation=
  'screen'`, `shadowBlur`/`shadowColor=accent`) rather than inventing a second glowing-line
  mechanism — this is the direct silhouette payoff for "Tempest," the same way `seams` paid off
  "forge" and `blade` paid off "sword of black ice." Each bolt is a 5-point zigzag anchored at the
  wingtip and swept further outward and upward (away from the head, never back toward center),
  mirrored for the opposite wing.

**Vertex-clearance check against the bird family's actual head geometry.** The bird family's head
circle is `arc(0,-z*.50,z*.13,0,TAU)` — a different position and radius from the beast/armored
families' own head circles (checked the actual `isBird` branch rather than assuming the numbers
carried over from §3e/§3f). Worst-case wingtip position is at `pulse=0` (least y-offset, so closest
to center vertically) with `wingspan` applied: wingtip at `(±z*.7168, -z*.22)` — already `.769z`
from the head center (`√(.7168²+.28²)`), nearly 6× the `.13z` head radius. The crackle zigzag's
five points only move *further* from center (larger `|x|`, larger `|y|`) at every step; the
single point that comes closest to the head's own y-coordinate is the final point of the `pulse=1`
case, `(z*.8568, -z*.50)`, still `.8568z` from center on the x-axis alone — over 6.5× the head
radius. No vertex of either the widened wing polygon or the crackle bolts comes anywhere near the
head circle; this isn't a tight-margin case like the Prism Golem's or Icebound Knight's, since the
wingtip anchor point was already far from center before any addition.

**Regression check.** `identity` in `drawEnemy` is only non-null when `e.boss` is `true` *and* the
name matches a `BOSS_IDENTITY` key by substring. `starHarpy` and `caveBat` (both `sprite:'bird'`,
neither `boss:true`) always get `identity=null`, so `identity?.wingspan` and `identity?.crackle`
never evaluate truthy for either — same guarantee every prior boss write-up established for its own
zone's mooks, on the same structural grounds. Even hypothetically, neither name contains the
substring `'tempest roc'`, so `bossIdentity()` would return `null` for both regardless. `malachar`
and `crownDevourer` are `boss:true` but `sprite:'guard boss'`/`'wraith boss'` respectively — armored
and caster family, never `isBird` — and neither name matches `'tempest roc'` either, so they're
unaffected on two independent grounds, consistent with §3f's own double-check.

**Implemented and live-verified, 2026-08-23.** Fought the Roc live via save-edit fast-travel to a
real victory. A canvas histogram scan (DOM overlay hidden to expose the raw battle canvas) found
390 pixels matching the corrected accent `#a86bb4`, and confirmed the collision fix actually landed
live, not just in source: **0** pixels matched the rejected `#a855f7` and **0** matched System B's
`hex` (`#b877ff`) anywhere on screen. A direct screenshot showed the widened dark silhouette with a
violet/mauve wingtip glow and lightning-style strokes. A freshly-fought `starHarpy` (same zone,
non-boss) showed 0 accent-violet pixels and rendered with the plain fallback palette instead,
confirming `wingspan`/`crackle` didn't leak. Both phase-transition bursts fired
`{color:'#a86bb4'}` at the 66%/33% thresholds (monkey-patched `spawnFx`). `questStage` advanced
32→33 and the `skyFeather` relic dropped correctly (`state.player.relics`). Zero console errors.

### 3h. Boss #8 — Malachar

An eighth boss, the campaign's main antagonist, fought immediately before the true final boss
(`crownDevourer`, explicitly out of scope for this pass — its own future session). Malachar
(`game.js`, `malachar`, Ashen Citadel, `citadel` biome, quest stage 36→37, `sprite: 'guard
boss'`) is fought alongside trash mobs `emberGuard` (`name.includes('guard')` → armored) and
`ashMage` (caster) in the same throne hall.

**The gap — a fifth flavor, reached via a route no prior boss hit.** `drawEnemy`'s `isArmored`
check reads `name.includes('golem')||name.includes('guard')||name.includes('knight')||
name.includes('sentinel')||sprite.includes('golem')||sprite.includes('knight')||
sprite.includes('guard')` — it checks **both** `name` and `sprite`. `'malachar, lord of
ash'.includes('guard')` is `false`, but `sprite:'guard boss'` does contain `guard`, so
`isArmored` evaluates `true` via the `sprite` branch alone — Malachar was never misclassified,
same as the Guardian/Golem/Knight before him. The actual gap is one line away: the separate
default-color cascade (`if(name.includes('golem')||name.includes('guard')||
name.includes('knight')){body='#545e68';accent='#91cfee';}`) only ever checks `name`, never
`sprite`. Since `'malachar, lord of ash'` contains none of `golem`/`guard`/`knight`/`wolf`/
`beast`/a contiguous `rat`/`wraith`/`mage`/`hydra` either, none of the cascade's branches fire,
and he fell all the way through to the plain unclassified default (`body:'#6c3a3d',
accent:'#ff765f'`) — the same generic red-brown/coral the pre-fix Tyrant, Sun-Eater Wyrm, and
Tempest Roc all rendered with, just reached through the `sprite`-vs-`name` split rather than a
missing cascade entry. Confirmed by re-reading both the `isArmored` check and the color cascade
directly before writing any code — this is the exact split the Prism Golem's write-up (§3e)
already flagged as "likely" for `malachar`/`crownDevourer` without confirming it; this pass
confirms it directly for Malachar.

Worth stating plainly, since it's the highest-stakes miss of the eight bosses so far
narratively: his own trash-mob neighbor `emberGuard` (`name: 'Ember Guard'`, whose `name`
*does* contain `guard`) actually gets the correct steel/cyan-blue color. Before this fix, the
game's primary antagonist rendered as a plainer, less-distinguished silhouette than the mooks
guarding his own hall.

**System C / generic-default / System B check — computed exactly, all five System B colors,
per §3g's own postmortem (its first draft's omission of `hex` from the check table is exactly
the mistake this pass was told not to repeat).** The obvious move for "Lord of Ash" plus a
throne hall literally on fire is a bright ember-orange signature. Before picking anything, the
actual hex values already in orbit, computed as real HSL (hue/saturation/lightness), not just
eyeballed:

| Color | Hex | Hue | Sat | Light | Where it's used |
|---|---|---|---|---|---|
| `citadel` biome ambient `accent` | `#ff775f` | 9.0° | 100% | 68.6% | This zone's own environment tint (System C) |
| Generic unclassified-enemy default `accent` | `#ff765f` | 8.6° | 100% | 68.6% | Every enemy (including Malachar, pre-fix) that matches nothing in the color cascade |
| System B `attack` | `#e9a56a` | 27.9° | 74.3% | 66.5% | Attack-intent telegraph ring, any enemy |
| System B `ultimate` | `#ff4057` | 352.8° | 100% | 62.5% | Ultimate-intent telegraph ring, any enemy |
| System B `hex` | `#b877ff` | 268.7° | 100% | 73.3% | Hex-intent telegraph ring, any enemy |
| System B `mend` | `#72dc99` | 142.1° | 60.2% | 65.5% | Mend-intent telegraph ring, any enemy |
| System B `brace` | `#7dc8ff` | 205.4° | 100% | 74.5% | Brace-intent telegraph ring, any enemy |

Per §1.2, `citadel`/`core` are *deliberately* warm ember accents as the late-campaign
escalation — unlike every prior boss, "avoid warm because the biome owns it" is the wrong
lesson to draw here; warm is the correct, intentional register for both the biome and a boss
described via a burning throne hall and an "Ember Crown." The actual, narrower problem: the
citadel's own ambient accent (hue 9.0°) sits only **16.2° from `ultimate`** (352.8°) and
**18.9° from `attack`** (27.9°) — a boss whose signature ambient glow (eye, rim ring,
phase-burst) sat in that same neighborhood would risk exactly the failure §1.1 warns hardest
against: a boss's ambient identity fusing visually with the telegraph ring that appears over it
a beat before it acts. And the generic default accent (`#ff765f`, hue 8.6°) that Malachar
currently renders with is a near-duplicate of the citadel's own ambient hue, all but confirming
this warm-red corridor is fully occupied territory already, not open for a new signature to
move into.

**The chosen direction: lean into "Lord of *Ash*" as a legitimate, honest alternative register
to "Ember," rather than fighting for the last few degrees of an already-crowded warm-red
band.** Ash is what's left *after* the fire — dead where the environment is still burning,
which reads as a real narrative point (his own throne hall's fire has become the thing he
presides over, not the thing that still moves him) as well as giving strong silhouette contrast
against the citadel's own warm ambient, the same "step off the crowded axis" strategy the
Icebound Knight used against the crowded ice-blue band (§3f) and the Sun-Eater Wyrm used
against the desert's own warm gold (§3d) — except here the fix isn't a hue swap (there's
nowhere obviously safe on the hue wheel left for a *saturated* warm color to sit — computed
below) but a **saturation drop**, the same axis-change the Icebound Knight's frost-white used,
applied to a warm hue instead of a cool one:

- **Signature/accent — `#a89e93`.** R168/G158/B147, hue 31.4°, saturation 10.8%, lightness
  61.8% — a muted warm ash-grey. Distance to the citadel/default warm-red corridor by hue alone
  is unremarkable (22–23°), but the real defense is saturation: 10.8% against a corridor that's
  either 100% saturated (`citadel`/`default`/`ultimate`/`hex`/`brace`) or a still-vivid 60–75%
  (`attack`/`mend`) — a muted stone-and-ember-ash color reads as categorically different from
  any of those vivid hues regardless of how close the raw hue angle lands, the identical
  "differ in vividness, not hue" argument the Forge Guardian (§3c) and Icebound Knight (§3f)
  already used, just with a starker saturation gap than either of them needed. The closest call
  by hue is `attack` at only **3.5°** apart — the tightest hue gap of any boss signature check
  so far, tighter than the Forge Guardian's own 16° minimum — but the saturation gap there is
  74.3% → 10.8%, roughly a 63-point drop, comfortably the largest vividness-only separation any
  boss in this pass has relied on. Every other System B color clears by a wide hue margin on top
  of the saturation gap: `ultimate` 38.6°, `mend` 110.7°, `hex` 122.7°, `brace` 174.0° — `hex`
  specifically re-checked and cleared explicitly, per §3g's postmortem about not omitting it.
  Against the citadel ambient (22.4° hue distance, saturation 100% vs 10.8%) and the plain
  default fallback (22.8° hue distance, same saturation gap) the same categorical argument
  holds — a dusty ash-grey next to a vivid ember-coral is trivially distinguishable at a glance,
  same conclusion, wider margin.
- Checked against all seven prior boss signatures too: `forgeGuardian`'s gold (`#ffcf4a`,
  hue 44.1°) is the closest at 12.7° of hue, cleared the same way (its saturation is 100% vs
  this boss's 10.8%) — a bright saturated gold-spark vs. a muted ash-grey. Every other prior
  signature (`sewerTyrant` 52.9°, `mireHydra` 122.8°, `sunWyrm` 152.7°, `prismGolem` 73.0°,
  `iceKnight` 168.6°, `tempestRoc` 101.3°) clears by a wide hue margin regardless. `iceKnight`'s
  own near-white (`#eef0f1`, hue 200°, saturation 9.7%, lightness 93.9%) is the one signature
  built on the same "low-saturation" idea — differentiated by lightness (61.8% vs 93.9%, a
  visibly darker mid-tone ash-grey rather than a near-white glint) and by hue family (warm 31°
  vs cool 200°, opposite sides of the wheel) — the two near-neutral signatures read as "warm
  ash" and "cold frost" respectively, not as the same color twice.
- **Body — `#262320`.** R38/G35/B32, hue 30.0°, saturation 8.6%, lightness 13.7% — a
  warm-neutral near-black, deliberately built to echo the signature's own hue (both ≈30°) so
  the boss reads as one coherent "ash, dark to light" family rather than an unrelated body/accent
  pair. Checked against every other near-black boss body: Tyrant's sewer brown (`#241c17`),
  Hydra's swamp green (`#16332b`), Guardian's rust-charcoal (`#2f2118`, hue 23.5° but
  saturation 32.4% — a real warm-brown, not neutral), Wyrm's violet-black (`#181322`), Golem's
  blue-grey-black (`#1b1f2b`), Knight's blue-black (`#10151c`), and Roc's storm-grey
  (`#1b1e24`, hue 220° but saturation 14.3% — a *cool*-neutral). Malachar's body sits closest in
  hue to Guardian's (7.9°) but is far lower-saturation (8.6% vs 32.4%) — a true neutral ash vs a
  visibly warm rust-metal — and closest in "near-neutral" character to Roc's, but on the
  opposite side of the hue wheel (30° warm vs 220° cool, 171° apart) — the same warm/cool split
  their signature accents also take, a deliberate echo: two low-saturation near-black boss
  bodies in the game, one warm-neutral (ash, after fire) and one cool-neutral (storm, before
  it).

**Silhouette — the Broken Ember Crown.** A jagged, asymmetric crown sitting above the head,
drawn filled with the torso's own body gradient (so it reads as part of the boss, the same idiom
the Sun-Eater Wyrm's coil used, §3d) with a glowing accent-colored trace along the jagged top
edge and a small ember-fleck glow at each point (reusing the Forge Guardian's seams / Tempest
Roc's crackle screen-blend glow technique verbatim rather than inventing a new mechanism) — the
direct, honest payoff for "Malachar lifts the broken Ember Crown," a shape no prior boss (or any
other enemy in the game) has ever drawn. The middle of the crown's five points is deliberately
shorter and offset rather than a fifth matching spike — a snapped, crooked point, the literal
"broken" read, not just a generic crown silhouette. Gated behind a new `crown` flag on this
boss's `BOSS_IDENTITY` entry only, inside the existing armored `else` branch alongside
`seams`/`prism`/`blade` — additive, no restructuring of the branch.

**Vertex-clearance check against the armored branch's head circle.** Re-confirmed from the
actual code (not assumed to carry over from a different family): the armored branch's head
circle is `arc(0,-z*.68,z*.20)`, radius `z*.20`. The crown's band is a rect spanning `y=-z*1.03`
(top) to `y=-z*1.00` (bottom, since `roundRect`'s `y+h` extends downward toward the body/head).
The closest point of the entire crown shape to the head's center is the band's bottom edge at
`x=0` (directly above center, and within the band's `x∈[-.28,.28]` span) — distance
`|-1.00-(-.68)| = .32z` from the head center, `.12z` clear of the `.20z` radius. Every prong tip
sits at a more negative `y` (further from center) than the band, so once the band is confirmed
clear, the whole shape is — the same discipline the Prism Golem's corrected shard (§3e, `.10z`
clearance) and the Icebound Knight's blade (§3f, `.14z` clearance) both used, checked up front
this time rather than caught by playtesting.

**Regression check.** `identity` in `drawEnemy` is only ever non-null when `e.boss` is `true`
*and* the enemy's name matches a `BOSS_IDENTITY` key by substring (`bossIdentity()` and its call
site, `const identity=boss?bossIdentity(name):null;`) — unchanged this pass. `emberGuard`
(`name: 'Ember Guard'`, `sprite: 'guard'`) and `ashMage` (`sprite: 'mage'`, routed to `isCaster`
entirely, a different branch this pass never touches) are both relevant trash mobs in the same
zone but neither is `boss:true`, so `identity` is `null` for both and `identity?.crown` never
executes for them — their draw path is byte-for-byte unaffected. `oreGolem`, `glassSentinel`,
and `frostShade` (checked again here for completeness, same as every prior boss write-up did
for its own zone) are likewise not `boss:true`, unaffected on the same grounds. `crownDevourer`
is `boss:true` but `sprite: 'wraith boss'` → `isCaster`, never `isArmored`, and `'the crown
devourer'` doesn't match the substring `'malachar'` either — untouched on two independent
grounds, explicitly out of scope for this pass per the roadmap's own instruction. Grepped the
full enemy table for any other occurrence of the substring `malachar` and found exactly one
enemy entry (`malachar` itself) — no accidental cross-match risk from the new `BOSS_IDENTITY`
key.

**Implemented and live-verified, 2026-08-23.** Fought Malachar live via save-edit fast-travel to
a real victory (at the standard Electron battle-canvas size, `state.w=491,h=368` — the game's own
`minWidth:1024/minHeight:640` window floor guarantees this size or larger). Instrumented the
actual canvas draw calls (monkey-patched `translate`/`scale`/`moveTo`/`lineTo`/`arc`) and
cross-checked against `getImageData()` pixel sampling: the tallest crown prong lands ~2.9% down
from the canvas top with clear margin — zero clipping at production size — and the crown/eye-glow
sampled as a muted warm ash-grey/off-white (consistent with `#a89e93`), the torso as the `#262320`
body gradient, neither matching the old red-orange fallback (`#ff765f`) nor the generic
steel-cyan (`#91cfee`). The phase-transition burst fired `{color:'#a89e93'}` exactly at the 66%
threshold (the 33% threshold landed inside the same killing blow under test-buffed stats, so a
second isolated burst wasn't observed separately — not a code path this diff touches).
`questStage` advanced 36→37, the `emberShard` relic (Ember Crown Shard) equipped correctly, zero
console errors. `emberGuard` re-confirmed rendering its own correct steel-cyan, unaffected.

**Two findings surfaced during verification, neither a regression from this pass, both worth
carrying into the backlog rather than fixing here:**
1. **Low-severity, this pass's own edge case:** `renderer2d-v14.js`'s battle canvas has a hard
   floor (`state.w=Math.max(320,...)`, `state.h=Math.max(240,...)`) below the Electron window's
   own enforced minimum (`electron/main.js`'s `minWidth:1024, minHeight:640`). At that
   unreachable-in-the-shipped-build floor, the crown's math (confirmed via the same instrumented
   coordinates) puts every prong at negative canvas y — fully off the top, invisible. Not
   reachable through the packaged desktop build's own window-size guard, but worth knowing if
   `index.html` is ever served outside Electron (a bare browser tab, a future PWA) at a very
   small size — this is now the tallest boss-unique addition and the only one with a
   theoretical clip path.
2. **Pre-existing, unrelated to this diff:** `ashMage` ("Ashen Magus," same Ashen Citadel zone)
   renders with the plain unclassified red-orange fallback instead of its intended purple caster
   palette. Root cause: the color cascade's `wraith`/`mage` branch checks `name.includes('mage')`,
   but the enemy's display name is "Ashen **Magus**," not "mage" — the substring doesn't match —
   while the separate *silhouette*-selection logic (`isCaster`) correctly falls back to checking
   `sprite` (`'mage'`) and does draw the right robed shape. This is the exact same `name`-vs-
   `sprite` split this very pass fixed for Malachar himself, just hitting a different enemy;
   `renderer2d-v14.js`'s fallback cascade line wasn't touched by this diff. Confirmed live
   (pixel-sampled: 171 fallback-orange pixels, 0 purple). Not part of §55's boss list — flagged
   here as a real, live-confirmed trash-mob bug worth its own small follow-up pass, not urgent
   enough to block anything.

---

## 4. Fully-realized template #2 — Arc Bolt (Arcanist base skill)

Chosen deliberately: it's the first skill of the first spellcasting job players unlock
(`JOBS.arcanist.skills[0]`, cost 4 MP, "reliable magic damage"), meaning it's also the
**highest-frequency** spell VFX in the game once an Arcanist is in the party — cast constantly,
every battle. That frequency is itself a design constraint the template needs to demonstrate:
a spammable base skill needs to be *fast and cheap-reading*, not a showpiece. Save the
showpiece treatment for `Starfall` (the Arcanist's second, expensive skill) — see the tiering
rule at the end of this section.

**Color:** System D's Arcanist accent, `#b68cff` (arcane violet), core-bright to near-white at
the leading edge. This is intentionally a different visual register from the dungeon biome's
own violet (`#a884ff`, §1.2) — the spell reads as *warmer/brighter* violet against a *cooler*
ambient background, so it doesn't disappear into a dungeon backdrop specifically (the one
biome where this job is statistically most likely to be fighting, being magic-vs-corrupted
content).

**Cast (≈150ms):** a small rotating glyph-ring forms at the staff tip, flaring from dim violet
to near-white. Short and skippable-feeling on purpose — this is not the moment to make the
player wait.

**Travel (≈120–180ms):** compact comet/teardrop shape, not a long beam — violet core, white-hot
leading point, thin trail using the existing `burst()` particle system (sparse count, short
`life`, reusing the Arcanist accent as the burst `color` argument — no new particle system
needed, this is a parameter choice on the existing call).

**Impact:** one tight, fast-decaying `burst()` (roughly 14–18 particles, per the existing
`burst()` signature) plus a single-frame small flash ring at the impact point. Explicitly
**no** full-screen flash and **no** screen shake for this skill — per guardrail #2, a
constantly-repeating base attack must never compete with reading the enemy's HP bar or its
next telegraph. Screen-level feedback (shake, full-frame flash) is reserved for the *next*
tier up.

**The tiering rule this template establishes for the rest of §51:** VFX weight should scale
with a skill's MP cost / role, not be uniform across a job's kit:

- **Base/spam skills** (cost ≤ ~5, e.g. Arc Bolt, Power Strike, Twin Shot): fast cast, compact
  travel, localized impact only — this template.
- **Signature/expensive skills** (cost ~7–9, e.g. Starfall, War Cry, Venom Arrow): earn a
  bigger silhouette (wider spread, longer travel, a brief screen-level accent like the
  existing boss vignette treatment in `drawBattle`) — sequenced later in §51, not attempted in
  this note.
- **Ultimates:** the biggest treatment in the game, reserved for genuinely rare moments.

This mirrors what the codebase already does for enemy intents (`ultimate` gets the thickest,
fastest-pulsing ring in System B) — Phase 3 should apply the same "rarity earns spectacle"
logic to the player's own kit instead of treating every skill as equally flashy.

---

## 5. What this note does *not* decide

Per the roadmap's own sequencing, this is direction only. Not yet decided, and each is its own
future session:

- Actual canvas implementation of either template (both are specs, not code).
- Which of Phase 3's 7 sub-passes to attempt next, or in what combination — that's a separate
  go/no-go conversation per the roadmap.
- Lighting-pass specifics (§47/§49) beyond "don't introduce a palette that fights System A–D
  above" — needs its own pass once combat-feedback (§52) establishes VFX timing conventions
  this note only started (Arc Bolt) rather than completed.
- UI/typography (§58) — deliberately out of scope until the gameplay-visible passes are stable,
  per the roadmap's own ordering rationale.
