// Optional routes, encounters and post-campaign trials. Game rules live in game.js.
window.EmberfallExpansion = {
  locations: {
    thornwatch: {
      name: "Thornwatch Outpost",
      short: "Thornwatch Outpost",
      subtitle: "Follow lost signal fires through a ranger fort half-swallowed by briars.",
      biome: "forest",
      frontierEvent: "thornwatch-signal",
      start: { x: 8, y: 10 },
      map: [
        "TTTTTTTTPTTTTTTT",
        "TGGGGGGGPGGGGGGT",
        "TGGTTTGGPGTTTGGT",
        "TGGGGGGPPPGGGGGT",
        "TGTBBGGGPGGBBTGT",
        "TGTBBGGGPGGBBTGT",
        "TPPPPPPPPPPPPPPT",
        "TGGGGGTGPGGGGGGT",
        "TGGTTTGGPGTTTGGT",
        "TGGGGGGGPGGGGGGT",
        "TGGGGGGGPGGGGGGT",
        "TTTTTTTTPTTTTTTT"
      ],
      npcs: [],
      nodes: [
        { id: "thornwatch-signal", x: 3, y: 9, type: "encounter" },
        { id: "thornwatch-cage", x: 12, y: 7, type: "encounter" },
        {
          id: "thornwatch-journal",
          x: 5,
          y: 1,
          type: "lore",
          text: "Watch journal: A green fire means the paths are clear. An amber fire means someone is imitating us."
        }
      ],
      chests: [
        {
          id: "thornwatch-cache",
          x: 13,
          y: 1,
          text: "A dry beacon chest contains 39 gold and two restorative draughts.",
          reward: { gold: 39, potions: 2 }
        }
      ],
      enemies: [
        { id: "thornwatch-foe-1", type: "expBriarHound", x: 4, y: 7 },
        { id: "thornwatch-foe-2", type: "thornWolf", x: 11, y: 9 },
        { id: "thornwatch-foe-3", type: "expBriarHound", x: 7, y: 8 },
        { id: "thornwatch-foe-4", type: "thornWolf", x: 6, y: 3 },
        { id: "thornwatch-foe-5", type: "expBriarHound", x: 10, y: 3 },
        { id: "thornwatch-foe-6", type: "expAmberWatcher", x: 8, y: 2 }
      ],
      decor: [
        { type: "lamp", x: 8, y: 9 },
        { type: "bench", x: 3, y: 9 },
        { type: "sign", x: 8, y: 1 },
        { type: "lamp", x: 5, y: 5 },
        { type: "cart", x: 12, y: 7 }
      ],
      shrine: { x: 8, y: 6 },
      exits: [
        { x: 8, y: 11, target: "whisperwood", targetPos: { x: 8, y: 1 }, label: "Whisperwood" },
        {
          x: 8,
          y: 0,
          target: "briarHeart",
          targetPos: { x: 8, y: 10 },
          label: "Briarheart Hollow",
          requires: "thornwatch-signal",
          requiresEnemy: "thornwatch-foe-6",
          locked: "Rescue the lost watchers or defeat the Amber Watcher to open the hollow."
        }
      ]
    },
    briarHeart: {
      name: "Briarheart Hollow",
      short: "Briarheart Hollow",
      subtitle: "Ancient roots hide proof that the ranger hollow was never crown property.",
      biome: "forest",
      frontierEvent: "briarheart-graft",
      start: { x: 8, y: 10 },
      map: [
        "TTTTTTTTTTTTTTTT",
        "TGGGGGGPPGGGGGGT",
        "TGTTTTGPPGTTTTGT",
        "TGGGGGGPPGGGGGGT",
        "TGGTTTGGPGTTTGGT",
        "TGGGGGGGPGGGGGGT",
        "TGTGGGGPPPGGGTGT",
        "TGTGGGTTPTTGGGGT",
        "TGGGGGGGPGGGGGGT",
        "TGGTTTGGPGTTTGGT",
        "TGGGGGGGPGGGGGGT",
        "TTTTTTTTPTTTTTTT"
      ],
      npcs: [],
      nodes: [
        { id: "briarheart-graft", x: 2, y: 8, type: "encounter" },
        { id: "briarheart-witness", x: 12, y: 3, type: "encounter" },
        {
          id: "briarheart-stone",
          x: 5,
          y: 5,
          type: "lore",
          text: "Root inscription: Take only fallen branches. The living woods pay no timber tax."
        }
      ],
      chests: [
        {
          id: "briarHeart-cache",
          x: 13,
          y: 1,
          text: "A ranger’s hidden cache holds 48 gold and two potions.",
          reward: { gold: 48, potions: 2 }
        }
      ],
      enemies: [
        { id: "briarHeart-foe-1", type: "expBriarHound", x: 4, y: 8 },
        { id: "briarHeart-foe-2", type: "expBriarHound", x: 11, y: 8 },
        { id: "briarHeart-foe-3", type: "thornWolf", x: 6, y: 3 },
        { id: "briarHeart-foe-4", type: "expBriarHound", x: 9, y: 5 },
        { id: "briarHeart-foe-5", type: "expBriarheart", x: 8, y: 1 }
      ],
      decor: [
        { type: "flowers", x: 2, y: 8 },
        { type: "statue", x: 12, y: 3 },
        { type: "mushrooms", x: 5, y: 5 },
        { type: "lamp", x: 8, y: 3 }
      ],
      shrine: { x: 8, y: 8 },
      exits: [{ x: 8, y: 11, target: "thornwatch", targetPos: { x: 8, y: 1 }, label: "Thornwatch Outpost" }]
    },
    floodgalleries: {
      name: "Floodgate Galleries",
      short: "Floodgate Galleries",
      subtitle: "Canal passages, rising water, and missing relief supplies beneath Greymoor.",
      biome: "dungeon",
      frontierEvent: "floodgalleries-keeper",
      start: { x: 7, y: 10 },
      map: [
        "WWWWWWWPWWWWWWWW",
        "WDDDDDDDDDDDDDDW",
        "WDDWWDDDDDDWWDDW",
        "WDDWWDHHDHDWWDDW",
        "WDDDDDHHDDDDDDDW",
        "WHHHHHHHHHHHHHHW",
        "WDDWDDDHDDDWDDDW",
        "WDDWDDDDDDDWDDDW",
        "WDDDDDDDDDDDDDDW",
        "WDWWDDDDDDDDWWDW",
        "WDDDDDDPDDDDDDDW",
        "WWWWWWWPWWWWWWWW"
      ],
      npcs: [],
      nodes: [
        { id: "floodgalleries-keeper", x: 4, y: 6, type: "encounter" },
        { id: "floodgalleries-cargo", x: 13, y: 3, type: "encounter" },
        {
          id: "floodgalleries-tally",
          x: 11,
          y: 8,
          type: "lore",
          text: "Flood roster: Half the homes listed as empty are occupied. Send a boat to the east stair."
        }
      ],
      chests: [
        {
          id: "floodgalleries-cache",
          x: 13,
          y: 10,
          text: "A dry locker holds 54 gold, two potions, and a Crown Bomb.",
          reward: { gold: 54, potions: 2, bombs: 1 }
        }
      ],
      enemies: [
        { id: "floodgalleries-foe-1", type: "sewerRat", x: 4, y: 8 },
        { id: "floodgalleries-foe-2", type: "sludge", x: 10, y: 8 },
        { id: "floodgalleries-foe-3", type: "expFloodWarden", x: 7, y: 2 },
        { id: "floodgalleries-foe-4", type: "sewerRat", x: 5, y: 5 },
        { id: "floodgalleries-foe-5", type: "sludge", x: 11, y: 5 },
        { id: "floodgalleries-foe-6", type: "sewerRat", x: 9, y: 1 }
      ],
      decor: [
        { type: "grate", x: 4, y: 6 },
        { type: "cart", x: 13, y: 3 },
        { type: "barrel", x: 2, y: 4 },
        { type: "pipe", x: 8, y: 6 },
        { type: "brazier", x: 7, y: 2 }
      ],
      shrine: { x: 7, y: 7 },
      exits: [
        { x: 7, y: 11, target: "greymoor", targetPos: { x: 6, y: 1 }, label: "Greymoor City" },
        {
          x: 7,
          y: 0,
          target: "siltVault",
          targetPos: { x: 7, y: 10 },
          label: "Siltbound Treasury",
          requires: "floodgalleries-keeper",
          requiresEnemy: "floodgalleries-foe-3",
          locked: "Drain the relief gate or defeat the Floodgate Warden to enter the treasury."
        }
      ]
    },
    siltVault: {
      name: "Siltbound Treasury",
      short: "Siltbound Treasury",
      subtitle: "A drowned tax office where Greymoor’s dangerous debts were carved in clay.",
      biome: "dungeon",
      frontierEvent: "siltvault-ledger",
      start: { x: 7, y: 10 },
      map: [
        "WWWWWWWWWWWWWWWW",
        "WDDDDDDDDDDDDDDW",
        "WDDWWWWDDWWWWDDW",
        "WDWWDDDDDDDDWWDW",
        "WDDDDDDDDDDDDDDW",
        "WWHHHHHDDHHHHHWW",
        "WDDDDDDDDDDDDDDW",
        "WDDWWDDDDDDWWDDW",
        "WDDWWDDDDDDWWDDW",
        "WDDDDDDDDDDDDDDW",
        "WDDDDDDPDDDDDDDW",
        "WWWWWWWPWWWWWWWW"
      ],
      npcs: [],
      nodes: [
        { id: "siltvault-ledger", x: 12, y: 4, type: "encounter" },
        { id: "siltvault-sluice", x: 2, y: 5, type: "encounter" },
        {
          id: "siltvault-stamp",
          x: 5,
          y: 4,
          type: "lore",
          text: "Clay seal: Debt survives fire, water, and the name of the debtor."
        }
      ],
      chests: [
        {
          id: "siltVault-cache",
          x: 3,
          y: 1,
          text: "A sealed paybox contains 68 gold and three potions.",
          reward: { gold: 68, potions: 3 }
        }
      ],
      enemies: [
        { id: "siltVault-foe-1", type: "sewerRat", x: 5, y: 9 },
        { id: "siltVault-foe-2", type: "sludge", x: 10, y: 7 },
        { id: "siltVault-foe-3", type: "sludge", x: 8, y: 2 },
        { id: "siltVault-foe-4", type: "sewerRat", x: 12, y: 6 },
        { id: "siltVault-foe-5", type: "expSiltMimic", x: 7, y: 1 }
      ],
      decor: [
        { type: "obelisk", x: 12, y: 4 },
        { type: "grate", x: 2, y: 5 },
        { type: "barrel", x: 3, y: 9 },
        { type: "lamp", x: 7, y: 1 }
      ],
      shrine: { x: 7, y: 6 },
      exits: [{ x: 7, y: 11, target: "floodgalleries", targetPos: { x: 7, y: 1 }, label: "Floodgate Galleries" }]
    },
    drownedAbbey: {
      name: "Drowned Abbey",
      short: "Drowned Abbey",
      subtitle: "Cross the reeds and discover why a sunken bell still answers the living.",
      biome: "marsh",
      frontierEvent: "abbey-choir",
      start: { x: 8, y: 1 },
      map: [
        "WWWWWWWWPWWWWWWW",
        "WGGGGGGHPHGGGGGW",
        "WGGWWGGHPHGGWWGW",
        "WGGWWGGHPHGGWWGW",
        "WGGGGGGHPHGGGGGW",
        "WHHHHHHHHHHHHHHW",
        "WGGGGWGGGGWGGGGW",
        "WGGGWWGGGGWWGGGW",
        "WGGGHHHHHHHHGGGW",
        "WGGGGGGBBGGGGGGW",
        "WGGGGGGPPGGGGGGW",
        "WWWWWWWWWWWWWWWW"
      ],
      npcs: [],
      nodes: [
        { id: "abbey-choir", x: 4, y: 5, type: "encounter" },
        { id: "abbey-reliquary", x: 10, y: 8, type: "encounter" },
        {
          id: "abbey-stone",
          x: 12,
          y: 6,
          type: "lore",
          text: "Bell register: Sing the reply while the river rises. The last word belongs to the people waiting for you."
        }
      ],
      chests: [
        {
          id: "drownedAbbey-cache",
          x: 13,
          y: 10,
          text: "The abbey drybox holds 93 gold, two potions, and two Crown Bombs.",
          reward: { gold: 93, potions: 2, bombs: 2 }
        }
      ],
      enemies: [
        { id: "drownedAbbey-foe-1", type: "bogWisp", x: 4, y: 4 },
        { id: "drownedAbbey-foe-2", type: "mireToad", x: 12, y: 4 },
        { id: "drownedAbbey-foe-3", type: "bogWisp", x: 3, y: 7 },
        { id: "drownedAbbey-foe-4", type: "mireToad", x: 12, y: 7 },
        { id: "drownedAbbey-foe-5", type: "bogWisp", x: 10, y: 9 },
        { id: "drownedAbbey-foe-6", type: "expAbbeyCantor", x: 8, y: 10 }
      ],
      decor: [
        { type: "bell", x: 4, y: 5 },
        { type: "statue", x: 8, y: 7 },
        { type: "brazier", x: 12, y: 6 },
        { type: "bridge", x: 8, y: 5 },
        { type: "dock", x: 10, y: 8 }
      ],
      shrine: { x: 8, y: 6 },
      exits: [{ x: 8, y: 0, target: "stormfen", targetPos: { x: 8, y: 10 }, label: "Stormfen Marsh" }]
    },
    emberquarry: {
      name: "Ember Quarry",
      short: "Ember Quarry",
      subtitle: "An abandoned lift and a relief hearth keep Ironridge’s old work crews stranded.",
      biome: "mine",
      frontierEvent: "quarry-gantry",
      start: { x: 7, y: 10 },
      map: [
        "WWWWWWWPWWWWWWWW",
        "WDDDDDDPDDDDDDDW",
        "WDDWWDDPDDWWDDDW",
        "WDDWWDDPDDWWDDDW",
        "WDDDDDDPDDDDDDDW",
        "WDHHDHHPHHDDDDDW",
        "WDDWWDDPDDWWDDDW",
        "WDDDDDDPDDDDDDDW",
        "WDDWWDDPDDWWDDDW",
        "WDDDDDDPDDDDDDDW",
        "WDDDDDDPDDDDDDDW",
        "WWWWWWWPWWWWWWWW"
      ],
      npcs: [],
      nodes: [
        { id: "quarry-gantry", x: 3, y: 5, type: "encounter" },
        { id: "quarry-hearth", x: 12, y: 7, type: "encounter" },
        {
          id: "quarry-charter",
          x: 10,
          y: 4,
          type: "lore",
          text: "Quarry charter: The first shift owns the tools. The last shift owns the right to ring the bell."
        }
      ],
      chests: [
        {
          id: "emberquarry-cache",
          x: 13,
          y: 2,
          text: "An unused payroll box contains 108 gold and three potions.",
          reward: { gold: 108, potions: 3 }
        }
      ],
      enemies: [
        { id: "emberquarry-foe-1", type: "caveBat", x: 5, y: 9 },
        { id: "emberquarry-foe-2", type: "oreGolem", x: 10, y: 9 },
        { id: "emberquarry-foe-3", type: "expCoalbound", x: 8, y: 7 },
        { id: "emberquarry-foe-4", type: "caveBat", x: 4, y: 4 },
        { id: "emberquarry-foe-5", type: "expCoalbound", x: 12, y: 4 },
        { id: "emberquarry-foe-6", type: "expKilnCustodian", x: 7, y: 2 }
      ],
      decor: [
        { type: "rail", x: 7, y: 9 },
        { type: "cart", x: 3, y: 5 },
        { type: "anvil", x: 12, y: 7 },
        { type: "brazier", x: 7, y: 1 }
      ],
      shrine: { x: 7, y: 6 },
      exits: [
        { x: 7, y: 11, target: "ironridge", targetPos: { x: 9, y: 1 }, label: "Ironridge City" },
        {
          x: 7,
          y: 0,
          target: "deepKiln",
          targetPos: { x: 7, y: 10 },
          label: "Deep Kiln",
          requires: "quarry-gantry",
          requiresEnemy: "emberquarry-foe-6",
          locked: "Rescue the stranded shift or defeat the Kiln Custodian to reach the lower furnace."
        }
      ]
    },
    deepKiln: {
      name: "Deep Kiln",
      short: "Deep Kiln",
      subtitle: "Follow a trail of old shift orders down to a furnace that still obeys them.",
      biome: "mine",
      frontierEvent: "deepkiln-contract",
      start: { x: 7, y: 10 },
      map: [
        "WWWWWWWWWWWWWWWW",
        "WDDDDDDDDDDDDDDW",
        "WDDWWDDDDDDWWDDW",
        "WDDWDDLLLLDDWDDW",
        "WDDDDDLDDLDDDDDW",
        "WDDDDDLDDLDDDDDW",
        "WDDDDDLDDLDDDDDW",
        "WDDDDDDDDDDDDDDW",
        "WDDWWDDDDDDWWDDW",
        "WDDDDDDDDDDDDDDW",
        "WDDDDDDPDDDDDDDW",
        "WWWWWWWPWWWWWWWW"
      ],
      npcs: [],
      nodes: [
        { id: "deepkiln-contract", x: 2, y: 7, type: "encounter" },
        { id: "deepkiln-ward", x: 13, y: 4, type: "encounter" },
        {
          id: "deepkiln-coal",
          x: 2,
          y: 2,
          type: "lore",
          text: "Charcoal tally: We kept the forge burning for a prince who never came. Then we kept it burning for each other."
        }
      ],
      chests: [
        {
          id: "deepKiln-cache",
          x: 13,
          y: 1,
          text: "A light iron coffer holds 124 gold, two potions, and two bombs.",
          reward: { gold: 124, potions: 2, bombs: 2 }
        }
      ],
      enemies: [
        { id: "deepKiln-foe-1", type: "expCoalbound", x: 4, y: 9 },
        { id: "deepKiln-foe-2", type: "oreGolem", x: 11, y: 9 },
        { id: "deepKiln-foe-3", type: "expCoalbound", x: 3, y: 4 },
        { id: "deepKiln-foe-4", type: "oreGolem", x: 10, y: 2 },
        { id: "deepKiln-foe-5", type: "expDeepKiln", x: 8, y: 1 }
      ],
      decor: [
        { type: "anvil", x: 2, y: 7 },
        { type: "crystal", x: 13, y: 4 },
        { type: "brazier", x: 8, y: 2 },
        { type: "rail", x: 7, y: 8 }
      ],
      shrine: { x: 7, y: 7 },
      exits: [{ x: 7, y: 11, target: "emberquarry", targetPos: { x: 7, y: 1 }, label: "Ember Quarry" }]
    },
    sandArchive: {
      name: "Sandscript Archive",
      short: "Sandscript Archive",
      subtitle: "Recover scorched testimonies in a public archive buried by the dunes.",
      biome: "desert",
      frontierEvent: "archive-witness",
      start: { x: 9, y: 1 },
      map: [
        "RRRRRRRRRPRRRRRR",
        "RSSSSSSSSPSSSSSR",
        "RSSRRSSSSPSSRRSR",
        "RSSRRSSSSPSSRRSR",
        "RSSSSSSSSPSSSSSR",
        "RSPPPPPPPPPPPPSR",
        "RSSSSSSSSPSSSSSR",
        "RSSRRSSSSPSSRRSR",
        "RSSSSSSSSPSSSSSR",
        "RSSRRSSSSPSSRRSR",
        "RSSSSSSSSPSSSSSR",
        "RRRRRRRRRPRRRRRR"
      ],
      npcs: [],
      nodes: [
        { id: "archive-witness", x: 3, y: 5, type: "encounter" },
        { id: "archive-mirror", x: 13, y: 6, type: "encounter" },
        {
          id: "archive-docket",
          x: 5,
          y: 8,
          type: "lore",
          text: "Docket of the Sun Court: A missing page is not evidence that a person never existed."
        }
      ],
      chests: [
        {
          id: "sandArchive-cache",
          x: 2,
          y: 10,
          text: "The registrar’s cabinet contains 144 gold, three potions, and two bombs.",
          reward: { gold: 144, potions: 3, bombs: 2 }
        }
      ],
      enemies: [
        { id: "sandArchive-foe-1", type: "duneScarab", x: 4, y: 4 },
        { id: "sandArchive-foe-2", type: "sandWraith", x: 12, y: 4 },
        { id: "sandArchive-foe-3", type: "expDustKeeper", x: 6, y: 6 },
        { id: "sandArchive-foe-4", type: "sandWraith", x: 11, y: 7 },
        { id: "sandArchive-foe-5", type: "expDustKeeper", x: 5, y: 9 },
        { id: "sandArchive-foe-6", type: "expSunSteward", x: 9, y: 9 }
      ],
      decor: [
        { type: "ruin", x: 3, y: 5 },
        { type: "obelisk", x: 13, y: 6 },
        { type: "statue", x: 9, y: 7 },
        { type: "bones", x: 6, y: 2 }
      ],
      shrine: { x: 9, y: 6 },
      exits: [
        { x: 9, y: 0, target: "sunspire", targetPos: { x: 11, y: 10 }, label: "Sunspire City" },
        {
          x: 9,
          y: 11,
          target: "nightStacks",
          targetPos: { x: 9, y: 1 },
          label: "Night Stacks",
          requires: "archive-witness",
          requiresEnemy: "sandArchive-foe-6",
          locked: "Secure the vanishing testimony or defeat the Sun Steward to enter the stacks."
        }
      ]
    },
    nightStacks: {
      name: "Night Stacks",
      short: "Night Stacks",
      subtitle: "Walk among erased names that move when the moon touches the shelves.",
      biome: "glass",
      frontierEvent: "nightstacks-apocrypha",
      start: { x: 9, y: 1 },
      map: [
        "MMMMMMMMMPMMMMMM",
        "MDDDDDDDDPDDDDDM",
        "MDDMMDDDDPDDMMDM",
        "MDDMMDDDDPDDMMDM",
        "MDDDDDDDDPDDDDDM",
        "MDMMMMDDDPDDDDDM",
        "MDDDDDDDDPDDMMDM",
        "MDDDDDMDDPDDDDDM",
        "MDDDDDMDDPDDMMDM",
        "MDDDDDDDDPDDDDDM",
        "MDDDDDDDDPDDDDDM",
        "MMMMMMMMMMMMMMMM"
      ],
      npcs: [],
      nodes: [
        { id: "nightstacks-apocrypha", x: 3, y: 4, type: "encounter" },
        { id: "nightstacks-repair", x: 13, y: 9, type: "encounter" },
        {
          id: "nightstacks-margin",
          x: 5,
          y: 7,
          type: "lore",
          text: "Margin note: Never let a witness appear only once in the record. A ruler can always destroy one book."
        }
      ],
      chests: [
        {
          id: "nightStacks-cache",
          x: 2,
          y: 9,
          text: "Behind a false shelf you find 170 gold, four potions, and two bombs.",
          reward: { gold: 170, potions: 4, bombs: 2 }
        }
      ],
      enemies: [
        { id: "nightStacks-foe-1", type: "expDustKeeper", x: 6, y: 4 },
        { id: "nightStacks-foe-2", type: "glassSentinel", x: 12, y: 4 },
        { id: "nightStacks-foe-3", type: "sandWraith", x: 4, y: 7 },
        { id: "nightStacks-foe-4", type: "expDustKeeper", x: 11, y: 8 },
        { id: "nightStacks-foe-5", type: "expArchivist", x: 9, y: 10 }
      ],
      decor: [
        { type: "obelisk", x: 3, y: 4 },
        { type: "mirrorDecor", x: 13, y: 9 },
        { type: "lamp", x: 6, y: 5 },
        { type: "crystal", x: 9, y: 9 }
      ],
      shrine: { x: 9, y: 6 },
      exits: [{ x: 9, y: 0, target: "sandArchive", targetPos: { x: 9, y: 10 }, label: "Sandscript Archive" }]
    },
    whitewatch: {
      name: "Whitewatch Pass",
      short: "Whitewatch Pass",
      subtitle: "Find a stranded winter watch and decide what its oath means after the Crown.",
      biome: "snow",
      frontierEvent: "whitewatch-tracks",
      start: { x: 1, y: 8 },
      map: [
        "MMMMMMMMMMMMMMMM",
        "MNNNNNNNNNNNNNNM",
        "MNNMMNNIINNMMNNM",
        "MNNMMNNIINNMMNNM",
        "MNNNNNNIINNNNNNM",
        "MNNNNNNIINNNNNNM",
        "MNNNNNIIIINNNNNM",
        "MNNMMNIIIINMMNNM",
        "PPPPPPPPPPPPPPPM",
        "MNNNNNNNNNNNNNNM",
        "MNNNNNNNNNNNNNNM",
        "MMMMMMMMMMMMMMMM"
      ],
      npcs: [],
      nodes: [
        { id: "whitewatch-tracks", x: 4, y: 8, type: "encounter" },
        { id: "whitewatch-oath", x: 11, y: 4, type: "encounter" },
        {
          id: "whitewatch-roster",
          x: 3,
          y: 4,
          type: "lore",
          text: "Watch roster: If you cannot hear the bell, you stand for whoever has not yet reached shelter."
        }
      ],
      chests: [
        {
          id: "whitewatch-cache",
          x: 13,
          y: 2,
          text: "The watch’s sealed chest holds 185 gold and four winter draughts.",
          reward: { gold: 185, potions: 4 }
        }
      ],
      enemies: [
        { id: "whitewatch-foe-1", type: "frostShade", x: 5, y: 9 },
        { id: "whitewatch-foe-2", type: "expGlacierWarden", x: 9, y: 8 },
        { id: "whitewatch-foe-3", type: "frostShade", x: 12, y: 9 },
        { id: "whitewatch-foe-4", type: "expGlacierWarden", x: 7, y: 4 },
        { id: "whitewatch-foe-5", type: "frostShade", x: 2, y: 4 },
        { id: "whitewatch-foe-6", type: "expWinterMatron", x: 8, y: 1 }
      ],
      decor: [
        { type: "sign", x: 4, y: 8 },
        { type: "brazier", x: 8, y: 8 },
        { type: "statue", x: 11, y: 4 },
        { type: "hotSpring", x: 13, y: 6 }
      ],
      shrine: { x: 8, y: 7 },
      exits: [{ x: 0, y: 8, target: "frosthollow", targetPos: { x: 14, y: 9 }, label: "Frosthollow Village" }]
    }
  },
  encounters: {
    "thornwatch-signal": {
      id: "thornwatch-signal",
      title: "The Unanswered Signal",
      text: "A ranger burns green branches in a signal basket. Two watchers have followed the wrong blazes into the briars.",
      approaches: [
        {
          id: "read",
          label: "Read the old trail marks",
          ability: "wis",
          dc: 11,
          detail: "A successful check earns 38 gold and 2 Renown. Failure costs time.",
          success: "The marks lead you to both watchers. They leave a ranger purse and promise to tell Elowen.",
          fail: "The blazes point to an empty camp. The watchers are still out there.",
          reward: { gold: 38, renown: 2 }
        },
        {
          id: "hired",
          label: "Hire a local guide",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Pay 12 gold to bring both watchers home safely. Gain 2 Renown.",
          success: "The guide follows a dry streambed. Both watchers reach the outpost before nightfall.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2 },
          cost: { gold: 12 }
        }
      ]
    },
    "thornwatch-cage": {
      id: "thornwatch-cage",
      title: "The Broken Snare",
      text: "A trapped hound has been carrying fragments of the missing watch banner in its mane. It growls every time you reach for the wire.",
      approaches: [
        {
          id: "release",
          label: "Cut the wire under tension",
          ability: "dex",
          dc: 12,
          detail: "Free the hound for a bottle of healing and 1 Inspiration. A slip can hurt you.",
          success: "The hound leaves the banner and runs. You find a remedy pouch where the snare was pegged.",
          fail: "The wire cuts your palm. The hound slips free without letting you near the banner.",
          reward: { potions: 1, inspiration: 1 },
          harm: 0.08
        },
        {
          id: "feed",
          label: "Feed it before approaching",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Spend 1 ration to free the hound. Gain 1 Renown.",
          success: "The hound eats from your palm and lets you loosen the wire. You tie the recovered cloth to the gate.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 1 },
          cost: { rations: 1 }
        }
      ]
    },
    "briarheart-graft": {
      id: "briarheart-graft",
      title: "The Heartwood Graft",
      text: "Pale sap is creeping into living timber. The rangers sealed it once by grafting a shoot from a healthy tree.",
      approaches: [
        {
          id: "graft",
          label: "Choose a living shoot",
          ability: "int",
          dc: 13,
          detail: "Save the heartwood for 2 potions and 2 Renown. A bad graft releases thorns.",
          success: "The graft takes. New leaves cover the old wound, where the rangers left their medicine.",
          fail: "The root rejects the shoot. Briars catch at your sleeves as you pull away.",
          reward: { potions: 2, renown: 2 },
          harm: 0.1
        },
        {
          id: "brace",
          label: "Brace the split with rope",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Secure the path and earn 1 Inspiration. The living tree will still need tending.",
          success: "The split stops widening. A ranger can return with tools before it opens again.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { inspiration: 1 }
        }
      ]
    },
    "briarheart-witness": {
      id: "briarheart-witness",
      title: "Proof in the Bark",
      text: "One tree holds the names of all the hunters who marked this hollow as protected land. An iron plaque above them calls it crown property.",
      approaches: [
        {
          id: "unseal",
          label: "Lift off the royal plaque",
          ability: "str",
          dc: 13,
          detail: "Recover the hidden purse and 1 Renown. The plaque is heavier than it looks.",
          success: "Behind the plaque are payment records proving the hunters kept this land. A courier pays for the copy.",
          fail: "The plaque drops against your boot. You can still make out a hunter’s name.",
          reward: { gold: 47, renown: 1 },
          harm: 0.08
        },
        {
          id: "copy",
          label: "Copy the hunters’ names",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Preserve the record and earn 2 Renown. Leave the royal purse in place.",
          success: "You write every name on the back of your map. Elowen can use it to argue for the hollow.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2 }
        }
      ]
    },
    "floodgalleries-keeper": {
      id: "floodgalleries-keeper",
      title: "The Locked Relief Gate",
      text: "The keeper chained the smaller gate shut to stop looters. Water has begun climbing the walls of occupied houses above.",
      approaches: [
        {
          id: "timing",
          label: "Turn the capstan between surges",
          ability: "str",
          dc: 13,
          detail: "Drain the occupied cellars for 62 gold and 2 Renown. A surge can hurt you.",
          success: "Water pours down the empty channel. The keeper pays you from the emergency purse.",
          fail: "The capstan spins back. You climb clear while the keeper sends for help.",
          reward: { gold: 62, renown: 2 },
          harm: 0.1
        },
        {
          id: "crew",
          label: "Pay the city winch crew",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Pay 24 gold for the crew. Gain 3 Renown without risking injury.",
          success: "The trained crew drains the houses, then writes your name into the rescue ledger.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 3 },
          cost: { gold: 24 }
        }
      ]
    },
    "floodgalleries-cargo": {
      id: "floodgalleries-cargo",
      title: "The Unmarked Crates",
      text: "Unmarked crates have floated into an old sluice. The wax seals identify either medicine for the infirmary or stolen goods; the labels are soaking off.",
      approaches: [
        {
          id: "read",
          label: "Read the warehouse seals",
          ability: "int",
          dc: 13,
          detail: "Identify the medicine for 3 potions and 1 Renown.",
          success: "You recover the medicine and return it to the infirmary. The apothecary shares three draughts.",
          fail: "The labels dissolve before you can match the marks. The crates have to be dried and inventoried.",
          reward: { potions: 3, renown: 1 }
        },
        {
          id: "report",
          label: "Turn every crate in to the city",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Gain 2 Renown by recording the find.",
          success: "You hand the warehouse clerk a complete inventory. Nothing disappears on the way upstairs.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2 }
        }
      ]
    },
    "siltvault-ledger": {
      id: "siltvault-ledger",
      title: "The Ledger of Debts",
      text: "A clay tablet lists what the Crown lent Greymoor during the last flood. Every family that paid it back is crossed out a second time.",
      approaches: [
        {
          id: "testify",
          label: "Match the entries to the seal",
          ability: "wis",
          dc: 14,
          detail: "Restore the record for 70 gold and 2 Renown.",
          success: "The witness stamp proves a second collection. The guild funds your copy and opens an inquiry.",
          fail: "Silt hides the witness stamp. It will take a conservator to recover it.",
          reward: { gold: 70, renown: 2 }
        },
        {
          id: "preserve",
          label: "Wrap the tablet for a conservator",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Earn 3 Renown for preserving the evidence.",
          success: "The tablet reaches the surface intact. The families finally have something to bring to a hearing.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 3 }
        }
      ]
    },
    "siltvault-sluice": {
      id: "siltvault-sluice",
      title: "The Silt Alcove",
      text: "A rescue locker has drifted behind the grate. Strong current tugs at the latch.",
      approaches: [
        {
          id: "reach",
          label: "Wade out for the rescue locker",
          ability: "con",
          dc: 14,
          detail: "Recover 2 potions and 2 bombs. Failure can cost health.",
          success: "You brace against the stone and pull the locker onto the ledge.",
          fail: "The current tugs the locker out of reach. You climb back with scraped knees.",
          reward: { potions: 2, bombs: 2 },
          harm: 0.12
        },
        {
          id: "salvage",
          label: "Salvage the line from dry ground",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Gain 1 Inspiration from keeping the party safe.",
          success: "You tie off the line and leave the locker where the city crew can reach it.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { inspiration: 1 }
        }
      ]
    },
    "abbey-choir": {
      id: "abbey-choir",
      title: "The Last Response",
      text: "A choir answers the bells one beat too late. The prayer book gives the name of a different singer on every page.",
      approaches: [
        {
          id: "listen",
          label: "Match the missing response",
          ability: "cha",
          dc: 14,
          detail: "End the refrain for 3 Renown and 2 potions. The choir may refuse to listen.",
          success: "The choir answers on time for the first time in a century. Its last member leaves two draughts beside the book.",
          fail: "The answer falters. The bell still rings for names that no longer answer.",
          reward: { renown: 3, potions: 2 }
        },
        {
          id: "witness",
          label: "Read all the names aloud",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Keep vigil and gain 2 Renown.",
          success: "The choir falls quiet long enough for each singer to hear their own name.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2 }
        }
      ]
    },
    "abbey-reliquary": {
      id: "abbey-reliquary",
      title: "The Floating Reliquary",
      text: "The last reliquary has come loose. Two reeds hold it above the flooded crypt.",
      approaches: [
        {
          id: "balance",
          label: "Reach it across the beam",
          ability: "dex",
          dc: 14,
          detail: "Rescue the relic for 82 gold. A fall can hurt you.",
          success: "You return the sealed relic to the monks. The abbey shares its salvage purse.",
          fail: "The beam gives way. The monks mark the spot for a boat to return.",
          reward: { gold: 82 },
          harm: 0.12
        },
        {
          id: "launch",
          label: "Loan supplies to the boat crew",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Spend 1 ration to recover the reliquary safely. Gain 2 Renown and 1 Inspiration.",
          success: "The crew recovers the reliquary for the abbey. Its owner’s name can finally be read.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2, inspiration: 1 },
          cost: { rations: 1 }
        }
      ]
    },
    "quarry-gantry": {
      id: "quarry-gantry",
      title: "The Stranded Shift",
      text: "Three stoneworkers wave from a gantry. The lifting cog has seized, and the lower platform is sinking.",
      approaches: [
        {
          id: "fix",
          label: "Free the lifting cog",
          ability: "int",
          dc: 14,
          detail: "Rescue the shift for 104 gold and 2 Renown. A jolt can hurt you.",
          success: "The cog catches. All three workers cross before the platform falls.",
          fail: "The cog sheds a tooth. The workers retreat to the upper landing.",
          reward: { gold: 104, renown: 2 },
          harm: 0.1
        },
        {
          id: "relay",
          label: "Pay for a second lift",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Pay 34 gold for the reserve lift. Gain 3 Renown.",
          success: "The guild hauls all three workers to a stable landing.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 3 },
          cost: { gold: 34 }
        }
      ]
    },
    "quarry-hearth": {
      id: "quarry-hearth",
      title: "The Ember Ration",
      text: "The relief hearth is still warm, but the heat is shared between the kitchen and a dwindling field infirmary.",
      approaches: [
        {
          id: "redistribute",
          label: "Balance heat between the rooms",
          ability: "wis",
          dc: 14,
          detail: "Aid both rooms for 3 potions and 2 rations. Failure wastes the remaining heat.",
          success: "Cold food starts steaming just as the infirmary finishes its last batch of medicine.",
          fail: "The kitchen goes cold as the infirmary takes the last of the heat.",
          reward: { potions: 3, rations: 2 }
        },
        {
          id: "clinics",
          label: "Give the heat to the infirmary",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Recover 2 potions. The kitchen waits for another shift.",
          success: "The infirmary boils its instruments and thanks you with two spare draughts.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { potions: 2 }
        }
      ]
    },
    "deepkiln-contract": {
      id: "deepkiln-contract",
      title: "The Charcoal Contract",
      text: "Shift orders demand that the last workers feed the kiln until they can no longer stand. The captain left a blank signature line.",
      approaches: [
        {
          id: "replace",
          label: "Argue an emergency release",
          ability: "cha",
          dc: 15,
          detail: "Win 125 gold and 3 Renown by releasing the workers.",
          success: "The clerk recognizes the empty line as a missing authorization. The guild releases the shift and pays the witness fee.",
          fail: "The clerk will not overrule the order without more witnesses.",
          reward: { gold: 125, renown: 3 }
        },
        {
          id: "evidence",
          label: "Seize the unsigned order for evidence",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Preserve a case for the workers and gain 2 Renown.",
          success: "A copy goes to the guild, and the original stays in your ledger.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2 }
        }
      ]
    },
    "deepkiln-ward": {
      id: "deepkiln-ward",
      title: "The Glass in the Slag",
      text: "A glass medallion pulses deep in an old load of slag. Thin metal prongs keep it suspended away from the stone.",
      approaches: [
        {
          id: "lift",
          label: "Lift the medallion by the prongs",
          ability: "dex",
          dc: 15,
          detail: "Recover the Wardstone Brooch and 1 Renown. A slip can hurt.",
          success: "The medallion comes free. In the cooler light you recognize a Wardstone Brooch.",
          fail: "A prong buckles. You withdraw as the medallion vanishes into the slag.",
          reward: { relic: "wardstone", renown: 1 },
          harm: 0.12
        },
        {
          id: "pack",
          label: "Mark it for the next salvage team",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Record its position and regain 1 Inspiration.",
          success: "With the marker in place a salvage worker can bring tools sized for the old fixture.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { inspiration: 1 }
        }
      ]
    },
    "archive-witness": {
      id: "archive-witness",
      title: "The Vanishing Testimony",
      text: "A witness speaks from a sun-damaged folio. With each sentence, one more line of the transcript turns white.",
      approaches: [
        {
          id: "read",
          label: "Read between the fading lines",
          ability: "int",
          dc: 15,
          detail: "Recover testimony for 144 gold and 2 Renown.",
          success: "You recover the final line and record who paid for the witness to disappear.",
          fail: "The last names fade. The witness continues moving their lips without sound.",
          reward: { gold: 144, renown: 2 }
        },
        {
          id: "shade",
          label: "Take the folio into the shade",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Preserve what remains and earn 2 Renown.",
          success: "The story ends mid-sentence. You carry it out before anything more is lost.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2 }
        }
      ]
    },
    "archive-mirror": {
      id: "archive-mirror",
      title: "The Borrowed Face",
      text: "The archive demands an identity before opening an observation alcove. It offers a clerk’s forgotten name.",
      approaches: [
        {
          id: "bluff",
          label: "Borrow the clerk’s name",
          ability: "cha",
          dc: 15,
          detail: "Unlock the alcove for 4 potions. It may recognize the lie.",
          success: "The alcove opens. You pass the abandoned clerk’s supplies to your companion.",
          fail: "The archive remembers the real clerk. The alcove seals itself.",
          reward: { potions: 4 }
        },
        {
          id: "decline",
          label: "Give the archive your own name",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Earn 1 Inspiration for walking in openly.",
          success: "The alcove stays closed. Your own name appears in the visitor ledger.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { inspiration: 1 }
        }
      ]
    },
    "nightstacks-apocrypha": {
      id: "nightstacks-apocrypha",
      title: "The Uncatalogued Book",
      text: "The margin says to read the pages in order of the shadows they cast. The first page casts no shadow at all.",
      approaches: [
        {
          id: "order",
          label: "Solve the shadow sequence",
          ability: "wis",
          dc: 16,
          detail: "Recover the Prismatic Sage Lens and 2 Renown. Misreading the sequence can hurt.",
          success: "The pages fold around a Prismatic Sage Lens. Its inscription names the city’s first librarians.",
          fail: "The book snaps closed and slaps your fingers.",
          reward: { relic: "sageLens", renown: 2 },
          harm: 0.12
        },
        {
          id: "wrap",
          label: "Bind the pages for transport",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Save the book for the librarians and gain 2 Renown.",
          success: "The librarians will need a year to work out what you found. At least they will have the book.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2 }
        }
      ]
    },
    "nightstacks-repair": {
      id: "nightstacks-repair",
      title: "The Ink That Remembers",
      text: "A cracked bottle holds the ink that can return a name to the public record. There is enough for one.",
      approaches: [
        {
          id: "copy",
          label: "Make a lasting copy for the city",
          ability: "int",
          dc: 16,
          detail: "Recover 165 gold and 2 Renown. Spilled ink cannot be replaced.",
          success: "You restore the erased name and produce a copy the city can freely circulate.",
          fail: "Ink runs between the pages. You can still make out the first letter.",
          reward: { gold: 165, renown: 2 }
        },
        {
          id: "restore",
          label: "Restore the orphan’s name",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Spend 1 ration to pay the scribe while they work. Gain 3 Renown.",
          success: "A name returns to the record. Someone can finally prove they belong to the city.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 3 },
          cost: { rations: 1 }
        }
      ]
    },
    "whitewatch-tracks": {
      id: "whitewatch-tracks",
      title: "The Broken Watch Line",
      text: "A snowdrift has swallowed the last watch markers. One route reaches the stranded watch quickly and the other shelters travelers from the wind.",
      approaches: [
        {
          id: "track",
          label: "Read the drift for fresh tracks",
          ability: "wis",
          dc: 16,
          detail: "Reach the whole watch for 180 gold and 3 Renown.",
          success: "You pick out the patrol marks and guide everyone around a cracked shelf of ice.",
          fail: "The wind fills the shallow prints. You mark the last reliable sign.",
          reward: { gold: 180, renown: 3 }
        },
        {
          id: "shelter",
          label: "Build a way station in the lee",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Spend 2 rations to stock it. Gain 3 Renown.",
          success: "The shelter gives the watch a place to regroup without crossing the damaged shelf.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 3 },
          cost: { rations: 2 }
        }
      ]
    },
    "whitewatch-oath": {
      id: "whitewatch-oath",
      title: "The Watchkeeper’s Oath",
      text: "The oathstone asks who should stand guard when the old crown no longer gives orders. The answer will outlive the watch.",
      approaches: [
        {
          id: "reform",
          label: "Compose a new oath",
          ability: "cha",
          dc: 16,
          detail: "Earn 4 Renown and 2 Inspiration if the oath takes hold.",
          success: "The stone accepts a watch sworn to the people who seek its shelter.",
          fail: "The words fade. The stone waits for a voice the watch recognizes.",
          reward: { renown: 4, inspiration: 2 }
        },
        {
          id: "end",
          label: "Lift the old oath from the stone",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Release the watch and gain 2 Renown.",
          success: "The old names disappear one by one. The current watch can choose whether to stand again.",
          fail: "This approach is certain if you can pay its cost.",
          reward: { renown: 2 }
        }
      ]
    },
    "conclave-witness": {
      id: "conclave-witness",
      title: "The First Witness",
      text: "Two witnesses give opposite accounts of the same rescue. The conclave accepts testimony only after the first contradiction is explained.",
      approaches: [
        {
          id: "notice",
          label: "Look for the point of agreement",
          ability: "wis",
          dc: 15,
          detail: "Pass a Wisdom check to reconcile the accounts.",
          success: "Both saw the same lantern, from opposite sides of the river. The accounts can be heard together.",
          fail: "The witnesses grow angry and ask to speak separately.",
          reward: {}
        },
        {
          id: "questions",
          label: "Question the witnesses separately",
          ability: "cha",
          dc: 16,
          detail: "Pass a Charisma check to draw out details without confrontation.",
          success: "One witness admits they arrived after the rescue. The other is free to finish.",
          fail: "The new statements contradict the old ones. The conclave records a contested testimony.",
          reward: {}
        },
        {
          id: "scribe",
          label: "Commission a certified transcript",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Spend 65 gold to pass this hearing without a roll.",
          success: "The official transcript places the witnesses on opposite banks. Their accounts are accepted.",
          fail: "This approach is certain if you can pay its cost.",
          reward: {},
          cost: { gold: 65 }
        }
      ]
    },
    "conclave-brazier": {
      id: "conclave-brazier",
      title: "The Common Table",
      text: "One supply cart reaches a valley with two stranded villages. The elders ask you to negotiate how to share it.",
      approaches: [
        {
          id: "divide",
          label: "Calculate the loads and travel times",
          ability: "int",
          dc: 16,
          detail: "Pass an Intelligence check to get supplies to both villages.",
          success: "The carefully balanced route reaches both villages before dark.",
          fail: "The second load will not survive overnight. One village still needs help.",
          reward: {}
        },
        {
          id: "carry",
          label: "Carry part of the cargo yourself",
          ability: "con",
          dc: 16,
          detail: "Pass a Constitution check to deliver the second load.",
          success: "You return with both acknowledgements before the council closes.",
          fail: "You need a rescue stop at the halfway shelter. The record stays open.",
          reward: {}
        },
        {
          id: "donate",
          label: "Donate from the party pack",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Spend 2 rations to pass this hearing without a roll.",
          success: "Both elders sign the receipt after you make up the shortfall.",
          fail: "This approach is certain if you can pay its cost.",
          reward: {},
          cost: { rations: 2 }
        }
      ]
    },
    "conclave-verdict": {
      id: "conclave-verdict",
      title: "The Fate of a Crown Seal",
      text: "A city offers to bury a recovered crown seal. Its neighbors fear the city will keep the power. The archivists want a decision they can defend in public.",
      approaches: [
        {
          id: "public",
          label: "Negotiate a public witness oath",
          ability: "cha",
          dc: 17,
          detail: "Pass a Charisma check to bind the cities to shared safeguards.",
          success: "All parties take the oath where their own people can hear it. The seal is buried in public.",
          fail: "The cities agree to meet again but will not sign the oath today.",
          reward: {}
        },
        {
          id: "ward",
          label: "Demonstrate an inert ward",
          ability: "int",
          dc: 17,
          detail: "Pass an Intelligence check to show the seal can be made harmless.",
          success: "The seal lies inert in full view. Inspectors from every city sign off.",
          fail: "The demonstration leaves one ember active. The hearing has to be adjourned.",
          reward: {}
        },
        {
          id: "escort",
          label: "Fund an independent delegation",
          ability: "cha",
          dc: 0,
          guaranteed: true,
          detail: "Spend 90 gold to commission a monitored transfer and pass without a roll.",
          success: "An independent delegation takes custody with written consent from each city.",
          fail: "This approach is certain if you can pay its cost.",
          reward: {},
          cost: { gold: 90 }
        }
      ]
    }
  },
  enemies: {
    expBriarHound: {
      name: "Briar Hound",
      hp: 45,
      attack: 9,
      exp: 23,
      gold: [11, 17],
      sprite: "wolf",
      intro: "Roots knot together around a pair of amber eyes."
    },
    expAmberWatcher: {
      name: "Amber Watcher",
      hp: 108,
      attack: 13,
      exp: 44,
      gold: [28, 41],
      sprite: "golem boss",
      boss: true,
      intro: "The old beacon tears free of the watchtower and turns its lamp on you."
    },
    expBriarheart: {
      name: "Briarheart Stag",
      hp: 122,
      attack: 13,
      exp: 58,
      gold: [33, 48],
      sprite: "beast boss",
      boss: true,
      intro: "The stag steps through the brambles, carrying a ranger crest between its antlers."
    },
    expFloodWarden: {
      name: "Floodgate Warden",
      hp: 134,
      attack: 15,
      exp: 65,
      gold: [38, 54],
      sprite: "guard boss",
      boss: true,
      intro: "The floodgate officer returns to duty in a body of silt and iron."
    },
    expSiltMimic: {
      name: "Silt Mimic",
      hp: 150,
      attack: 16,
      exp: 74,
      gold: [42, 60],
      sprite: "golem boss",
      boss: true,
      intro: "The lock blinks. The floor beneath the coffer begins to breathe."
    },
    expAbbeyCantor: {
      name: "Drowned Cantor",
      hp: 175,
      attack: 18,
      exp: 88,
      gold: [57, 74],
      sprite: "wraith boss",
      boss: true,
      intro: "A shadow rises from the choir stall, still turning the pages of a drowned hymnbook."
    },
    expKilnCustodian: {
      name: "Kiln Custodian",
      hp: 204,
      attack: 19,
      exp: 102,
      gold: [65, 84],
      sprite: "golem boss",
      boss: true,
      intro: "A forgotten work bell rings, and the kiln custodian bars the shaft."
    },
    expCoalbound: {
      name: "Coalbound Golem",
      hp: 99,
      attack: 15,
      exp: 52,
      gold: [24, 34],
      sprite: "golem",
      intro: "A moving seam of charcoal drags itself out of the slag."
    },
    expDeepKiln: {
      name: "The Deep Kiln",
      hp: 230,
      attack: 20,
      exp: 115,
      gold: [69, 94],
      sprite: "golem boss",
      boss: true,
      intro: "The old furnace lifts itself from its foundation."
    },
    expDustKeeper: {
      name: "Dust Keeper",
      hp: 105,
      attack: 17,
      exp: 58,
      gold: [27, 40],
      sprite: "mage",
      intro: "A robed sentinel unfolds from a sheet of sun-brittled paper."
    },
    expSunSteward: {
      name: "Sun Steward",
      hp: 242,
      attack: 22,
      exp: 133,
      gold: [82, 106],
      sprite: "mage boss",
      boss: true,
      intro: "A brass mask swings toward you. The steward’s cantrip wakes the archive."
    },
    expArchivist: {
      name: "The Unwritten Archivist",
      hp: 288,
      attack: 24,
      exp: 158,
      gold: [99, 127],
      sprite: "wraith boss",
      boss: true,
      intro: "The space between the records takes a form of its own."
    },
    expGlacierWarden: {
      name: "Glacier Warden",
      hp: 127,
      attack: 21,
      exp: 74,
      gold: [31, 47],
      sprite: "knight",
      intro: "A patrol helmet turns toward the sound of your steps."
    },
    expWinterMatron: {
      name: "Winter Matron",
      hp: 325,
      attack: 25,
      exp: 176,
      gold: [114, 146],
      sprite: "knight boss",
      boss: true,
      intro: "The matron steps out of the drifts with the old watch’s insignia buried in her shield."
    },
    expWatchCaptain: {
      name: "Last Watch Captain",
      hp: 350,
      attack: 27,
      exp: 190,
      gold: [125, 154],
      sprite: "knight boss",
      boss: true,
      intro: "An abandoned oath finds a new voice in the captain."
    },
    expAshAdjudicator: {
      name: "Ash Adjudicator",
      hp: 410,
      attack: 29,
      exp: 220,
      gold: [140, 185],
      sprite: "mage boss",
      boss: true,
      intro: "An ember settles on the empty judge’s bench and demands a reckoning."
    }
  },
  links: [
    {
      from: "whisperwood",
      exit: {
        x: 8,
        y: 0,
        target: "thornwatch",
        targetPos: { x: 8, y: 10 },
        minStage: 4,
        label: "Thornwatch Outpost",
        locked: "Elowen must reopen the side trails first."
      }
    },
    {
      from: "greymoor",
      exit: {
        x: 6,
        y: 0,
        target: "floodgalleries",
        targetPos: { x: 7, y: 10 },
        minStage: 7,
        label: "Floodgate Galleries",
        locked: "Greymoor’s rescue crew has not opened the galleries."
      }
    },
    {
      from: "stormfen",
      exit: {
        x: 8,
        y: 11,
        target: "drownedAbbey",
        targetPos: { x: 8, y: 1 },
        minStage: 11,
        label: "Drowned Abbey",
        locked: "Brother Ivo has not reopened the abbey path."
      }
    },
    {
      from: "ironridge",
      exit: {
        x: 9,
        y: 0,
        target: "emberquarry",
        targetPos: { x: 7, y: 10 },
        minStage: 15,
        label: "Ember Quarry",
        locked: "The Ironridge relief crew has not reached the quarry."
      }
    },
    {
      from: "sunspire",
      exit: {
        x: 11,
        y: 11,
        target: "sandArchive",
        targetPos: { x: 9, y: 1 },
        minStage: 19,
        label: "Sandscript Archive",
        locked: "Lyra has not marked a safe route to the buried archive."
      }
    },
    {
      from: "frosthollow",
      exit: {
        x: 15,
        y: 9,
        target: "whitewatch",
        targetPos: { x: 1, y: 8 },
        minStage: 27,
        label: "Whitewatch Pass",
        locked: "Freya has not reopened the winter watch trail."
      }
    }
  ],
  trials: [
    {
      id: "echoHunt",
      format: "hunt",
      name: "Echo Hunt",
      description: "Face one returning champion. Each victory rotates the arena’s opponent and challenges a different build.",
      rounds: ["expAshAdjudicator"],
      variantRounds: [["expAshAdjudicator"], ["expWinterMatron"], ["expArchivist"]],
      variantBiomes: ["citadel", "snow", "glass"],
      biome: "citadel",
      reward: { gold: 200, renown: 3, potions: 2 }
    },
    {
      id: "lanternGauntlet",
      format: "gauntlet",
      name: "Lantern Gauntlet",
      description: "Win three fights in a row. Health and mana carry forward. Two short-rest opportunities can save supplies for the final opponent.",
      rounds: ["expAmberWatcher", "expSiltMimic", "expWatchCaptain"],
      variantRounds: [
        ["expAmberWatcher", "expSiltMimic", "expWatchCaptain"],
        ["expCoalbound", "expDeepKiln", "expWinterMatron"],
        ["expGlacierWarden", "expSunSteward", "expAshAdjudicator"]
      ],
      variantBiomes: ["mine", "marsh", "citadel"],
      supply: 2,
      biome: "mine",
      reward: { gold: 300, renown: 4, potions: 3, bombs: 2 }
    },
    {
      id: "roadConclave",
      format: "riddle",
      name: "Conclave of the Roads",
      description: "Win two of three hearings. Choose an ability to test or spend supplies to settle a hearing with certainty.",
      rounds: [],
      check: "conclave-witness",
      checks: ["conclave-witness", "conclave-brazier", "conclave-verdict"],
      biome: "starCity",
      reward: { gold: 95, renown: 5, inspiration: 1 }
    }
  ]
};
