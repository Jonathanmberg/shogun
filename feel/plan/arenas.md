# Boss arenas — the seven Sins and the First Shogun's court

Plan only. Builders implement it. Each Sin gets a designed **place**, not a ring: a memorable set piece with an open, flat floor about 20 m across at its heart (the duel ring is r 9).

**Images:** `feel/plan/arena-<sin>.png`, eight top-down plans. They are drawn on the real baked terrain: 1 m contours, roads, water and map no-entry cells. North is up. Each image shows the red duel ring (r 9), the 10.5 m clear margin, BOSS / YOU at the standoff, the camera, and the boss's idle spot. Every numbered piece is listed in the legend.
**Regenerate the images:** `cd feel/plan/arena-tool && node terrain.mjs && ../../node_modules/.bin/electron gen.cjs $PWD/..`. The layouts live in `arena-tool/spec.js`, so update that file when a builder moves something.

All coordinates below are **metres relative to the ring centre (RC)**. x points east, z points south, so −z is north. The heights were measured from `map.bin`.

---

## 0. Rules for every arena

| Rule | Value |
|---|---|
| Duel ring | r 9 around RC (`e.arena`). Nothing solid, no water, no decks with edges, and no props inside **r 10.5**. Flat decals such as coins, leaves, scorch marks, raked lines and footprints are allowed. |
| Floor | About 20 × 20 m of one material, level within 0.3 m. Where the ground isn't level (Lust), build a **deck terrace** like the Temple Court: `box` down to the ground plus `deck`. |
| Standoff | `face` = the direction from the player to the boss. The boss stands at RC + 2.25·dir and the player at RC − 2.25·dir. The camera sits 12.5 m behind the player, so the **backdrop goes on the boss's side, 11–24 m from RC**. Fog starts about 22 m from the camera (about RC 8 m beyond the boss) and goes black at about 48 m, so anything further than 26 m from RC is a silhouette at best. Sky pieces must use `fog:false`. |
| Top of frame | The camera is pitched 17° down with a 50° fov, so only about 8° of sky shows. A backdrop "reads tall" at 4–7 m (torii, gatehouse, pillars, banners). A canopy over the floor must sit **≥ 5.5 m** high. |
| Steps | Use the Temple Court's step size, which is proven walkable: rise ≤ 0.2 m, tread ≥ 0.4 m. Give each step a `box` + `deck`. Use ramps or steps only, never ledges taller than 0.2 m. |
| No-entry | Cliffs and water use `b.wall` / `b.round` solids (kerb stones you can see). Don't rely on map no-entry alone. |
| Vegetation | Push a world clearing with r = `clear` (see the table) so grass and trees stay off the floor. `keepClear` already runs on enter (hamlet.js `onEnter`). |
| Light | Only **2 PointLights** exist: the 2 `b.lamp`s nearest the player. Everything else is `glow` geometry plus a new **ground light-pool decal** (an additive glyph circle under each lamp). Allow 4–8 `b.lamp`s per arena. |
| Look | Everything goes through `solidMaterial` / `glow` (glyph shader). Never make a surface pure black: it reads as a hole (see the boat note in structures.js). Use dark brown or grey instead. |

### Three states for every arena (this replaces the "boss is always standing there" behaviour)

| State | When | What is built |
|---|---|---|
| **closed** | `!unlocked(sin)` | The whole place, with lamps out or few, banners furled, the gate barred. There are **signs of him** (his seat, cup, hat, fresh tracks) but no boss and none of his men. **Don't call `bring()`.** A `use` on his sign plays `LOCKED[sin]` plus the existing toast. `hud.sin` / glance don't fire. |
| **present** | unlocked, not dead | Banners raised, braziers and lanterns lit, his men and props, and the boss at his `idle` spot. The rest stays as today (`seen`, glance, "Face X"). |
| **fallen** | `state.flags['sin:'+sin]` | The present set minus the boss and his men. His braziers burn low, one banner is cut down, and his sword lies at the drop point. |

When a Sin unlocks while you're nearby, missions.js (`opened:` branch) must call `land.refresh('sin:'+sin)` so the boss appears.

---

## 1. GREED: Genzō, the Toll Keeper. "The Counting Yard"  · `arena-greed.png`
RC (871, 538), ground 4.80, flat field (ring varies by 0.2 m). Toll Creek runs N–S about 13–19 m east of RC, with no-entry banks. The road comes from the SW and crosses the existing bridge at about (+14, +12). **face N.** **clear** r 18.

**Concept:** a fortified toll station that takes everything. A palisaded yard full of hoarded coin, with the storehouse doors thrown open so you can see the glow inside.

**Layout:**
- **Approach:** you come along the road from Karasawa (west/SW). The road ends at the **toll gate** in the south palisade at (0, +10.5). Genzō's counting table, the booth and the dead man are outside the gate on the road at (+4, +13.6), which is his **idle** spot. "Face Genzō" fades you into the yard.
- **Fight floor:** a tamped-earth yard 20 × 18 with coin glints (flat glow decals, about 60).
- **Backdrop (N):** the **kura** storehouse at (0, −19.5), 9 × 6 m with walls 4 m high. It stands on a 1.0 m stone plinth (10.5 × 7.5) with 4 steps down to z −13.5. Its iron double doors are open on a coin heap that glows inside. Two hanging lanterns flank the doors. Lacquer chests are stacked at (±6.8, −13.4), seven in all; the east stack has one open with glowing coins spilling out. A tenbin balance scale stands at (+4.6, −11.3).
- **West:** a watchtower (6 m) at (−11.5, −19.5) and a **debt board** at (−9.5, −12) with dozens of paper slips. Seized carts loaded with rice bags at (−11.8, −7) and (−11.8, +1), jars at (−12, +6.6).
- **East:** the palisade on the creek bank at x +10.5. The bridge and queue are existing.
- **Palisade:** x −14 to +10.5, z −24 to +10.5, height 2.9, gap at the gate.

| Piece | Size | Builder |
|---|---|---|
| Toll gate (yakuimon) | 2 posts Ø0.4 × 3.8, roof 7 × 2.6, red bar 4.7 | **new `tollGate(open)`** (props). The bar uses the existing up/down logic in `tollBridge`. |
| Kura | 9 × 6 × 4 on a 1 m plinth, hip roof | **new `kura(w,d,{open})`**: plaster box, black lower band, iron-stud strips, `roof()` |
| Steps | 4 × (0.25 rise, 0.5 tread), 4 m wide | **new `stair`** |
| Chests | 0.9 × 0.55 × 0.6 each, red lacquer + iron bands, open lid + coin cones | **new `chest(open)`** |
| Tenbin scale | frame 1.7 × 1.6 | **new `scale()`** |
| Debt board | `board()` ×1 plus 30 slip quads | existing + strips |
| Watchtower, carts, bags, jars, palisade, shed | — | existing `tower`, `cart`, `bags`, `jars`, `palisade`, `shed` |

**Light:** 2 lamps at the kura door, braziers at the gate (±3.9, +12.4), 3 pole lamps on the palisade, plus the coin glow inside the kura. The warm light is gold-tinted (#ffcf8a).
**closed:** gate barred and dark, kura doors shut, the table empty except his hat and an abacus, the dead man still there, no queue and no toll men. A paper notice on the gate reads "Toll doubled." The sign is his hat on the table.
**present:** gate lamps and braziers lit, kura open and glowing, 2 toll men, the queue of 4 on the bridge (existing).
**Perf:** about 160 parts, 7 lamps (+ glow), one coin-glint decal mesh merged into glow.

## 2. WRATH: Isamu, the Broken Gate. "The Gate That Held" · `arena-wrath.png`
RC (1225, 935.5), ground 6.22, flat (0.13 m). The road comes in from the north on x ≈ 0–2. The ground rises gently to the west, and a sea cliff lies SE about 20 m out. **face N.** **clear** r 18.

**Concept:** a frontier fortress gate that was told to hold. The gatehouse is half burnt and collapsed, its doors burst outward. Inside is the yard where 31 men died and were buried by one man.

**Layout:**
- **Approach:** you come down the north road through the broken gate into the yard, so the camera looks **south** at the graves, tents and name board. During the standoff the camera looks **north** at the gate Isamu walks through. Both views are designed.
- **Fight floor:** trampled earth 20 × 20 with broken arrows and scorch decals.
- **Backdrop (N, z −12.5):** a **yaguramon** gatehouse 8.6 × 3.4 on posts Ø0.8 × 5.5 m, with an upper storey 9 × 4 whose west half has collapsed (tilted box, fallen beams). One door leaf lies thrown outward on the road (a flat walkable deck); the other hangs askew. Arrows are stuck in the posts and doors. A **broken rampart** (2.8 m, broken .45) runs from x ±4.4 to ±19. Stone steps up to the wall walk sit at (−11, −10.2).
- **Inside the gate:** braziers at (±5.2, −10.4), the taiko at (−7, −10.6), and the **name board** (use) at (+6.8, −10.2). It moves from (4.6, −7.6), which is inside the ring margin.
- **Graves:** 31 wooden sotoba posts in two blocks: 16 west at x −13 to −17.6, 15 east at x +13 to +17.4, z −7 to +9. Six of them carry a helmet.
- **South:** two open hospital tents at (−8, +15) and (+7, +15.5), bedrolls and stretchers, and the existing shed, jars and cart. A burnt watch post stands on the sea cliff at (+17, +8), with a solid kerb along the cliff edge.

| Piece | Size | Builder |
|---|---|---|
| Gatehouse | as above, `ruin` param | **new `gatehouse(w,{ruin,burnt})`** |
| Rampart | existing `rampart(...,2.8,.45)` | existing |
| Grave posts | 0.12 × 1.3, a 0.35 helmet dome on 6 | **new `sotoba(h,helmet)`** |
| Tents, bedrolls, braziers | — | existing detail.js `tent`, `bedrolls`, `brazier` |
| Arrows in wood | bundles of thin boxes | **new `arrowsIn(n)`** |

**Light:** cold except two braziers and **embers drifting off the burnt gatehouse** (`fx.burst`, orange #ffa336, 6/s, within 40 m).
**closed:** you can read the board (lore), but nobody comes. Braziers cold.
**present:** reading the names lights the braziers, and the gatehouse lanterns light one by one as he walks in (existing walk-in script: he spawns at (1, −32) and walks to the gate).
**fallen:** a 32nd post stands with his helmet on it.

## 3. ENVY: Ren, the Second Shadow. "The Twin Shrine" · `arena-envy.png`
RC (1480, 344), ground 8.18. The hollow is flat (0.30 m), but the **west slope rises +5 m by x −26 and +18 m by x −36**, and the south slope +20 m by z +36. The road arrives from the east (z 0 to +3). **face W.** **clear** r 16.

**Concept:** a sacred cedar ring in a hollow. A stone stair climbs the west slope to **two identical shrines side by side**: the original and Ren's copy. Everything comes in near-pairs, and the second of each is subtly wrong.

**Layout:**
- **Approach:** walking west along the road, you pass under a rope with shide strung between two cedars at x +13. The view opens on the stair and the paired shrines above.
- **Fight floor:** moss and cedar needles, 20 × 20, inside a ring of great cedars (r 13.5, 8 trees, with the road gap in the east). They upgrade the existing posts.
- **Backdrop (W):** the red original torii at (−13.4, 0), and behind it a bare-wood copy at (−15.6, 0) set 4° askew. Each is 4.2 m tall and 4 m wide. A komainu pair sits at (−13, ±3.4); the south one is an unfinished rough block. A lantern pair stands at (−12.6, ±5.6). The **stone stair** runs from x −14 to −26 (12 m, about 28 steps, 4 m wide, two landings) and follows the real slope. The **shrine terrace** sits at +5.2 (x −26 to −32). On it are the **shrine** (3.2 × 3.4, dark roof, a bronze mirror as a glow disc) at z −3.8 and the **copy shrine** (unpainted, roof slightly off) at z +3.8, with lanterns at (−26.2, ±6.6).
- **Twin cedar (shinboku)** at (−10.3, −8.7), 1.3 m trunk, with a thick shimenawa rope and shide. Ren's **idle** spot is beside it at (−8.8, −7.6), arms folded.
- His stump moves from (0, −10.5) to (−3, −12.4).

| Piece | Size | Builder |
|---|---|---|
| Great cedar | trunk Ø1.5, 14 m, root flare, sparse high crown ≥ 6 m | **new `cedar(h)`**. The pine from nature.js isn't exported, so build it in props. |
| Shimenawa | torus rope r 1.4 + 5 shide | **new `shimenawa(r)`** |
| Torii ×2 | 4 × 4.2 | existing `torii` (copy uses `#7a6a52`, rotated .07) |
| Komainu | 0.9 × 0.5 × 1.1 | **new `komainu(finished)`** |
| Stair | 28 × (0.18 / 0.43), 4 m | **new `stair`**, ground-following |
| Shrine | 3.2 × 3.4 × 2.4 + roof | **new `shrine(w,d,{paint})`** (hokora scaled up, with doors) |

**Light:** 4 stone lamps plus the green mirror glow (#74f5b4). Pale green motes drift between the cedars at 3/s.
**closed:** lanterns out, mirror dark. A second set of footprints follows yours (decals that spawn behind the player, Ren's "walking in step"), and nobody is there.
**present:** lanterns and mirror lit, Ren by the twin cedar.

## 4. GLUTTONY: Daigo, the Siege Ox. "The Long Banquet" · `arena-gluttony.png`
RC (1556, 551), ground 3.96, dead flat (0.03 m) red orchard. The road runs diagonally about 18 m to the NW/W. **face N.** **clear** r 20.

**Concept:** a harvest-festival stage he has turned into his feasting hall. The floor is the stage. Rice taxed from nine villages is stacked into walls around it, and the food rots on the tables.

**Layout:**
- **Approach:** an orchard path from the road (−23, +7) through a red **festival arch** at (−7, +18) to the stage's south steps.
- **Fight floor:** the **stage deck**, 22 × 20 planks at h 0.6 (x ±11, z ±10), so the whole ring sits on the boards. South steps are 8 m wide with 2 steps; the side steps at (±11.9, +3) are 4 m wide. The existing 4 posts at (±7.5, ±6) are inside the ring and **must move** to the corners (±11, ±10).
- **Backdrop (N):** the **dais** 14 × 6 at h 1.4 (z −10.6 to −16.6), with 2 steps up and a roof 15 × 7 at 4.4 m. On it: a long low table (8 × 1.2) heaped with bowls, fish, rice mounds and sake jars, his cushion, a tower of stacked bowls, and a gold byobu screen behind. Daigo's **idle** spot is at the table, at (0, −14).
- **Flanks:** walls of **tax rice bales** 3 high: west (−15.5, −3) at 3 × 14, east (+15.5, −7) at 3 × 10, with 9 village name plates. A giant **iron cauldron** on a fire at (+15, +6). A **yagura drum tower** (3 m, red/white curtain) at (−15.5, +9.5). Grain carts at (±16, −16).
- **Lantern strings** (chochin, red/white, about 28) run along the stage's side edges and the dais front at 4.8–5.2 m. They **never cross over the floor**, because the camera looks through there.

| Piece | Size | Builder |
|---|---|---|
| Stage | 22 × 20 × 0.6 | existing `platform(22,20,.6)` + new steps |
| Dais | 14 × 6 × 1.4 + roof | `platform` + `roof()` on 4 posts |
| Rice bales | Ø0.5 × 0.8, about 90 | existing `bags()` in rows, or **new `bales(w,rows)`** |
| Cauldron | Ø2.4 × 1.2 on 3 legs, fire under | **new `cauldron(lit)`** |
| Yagura | 3 × 3 × 3, drum + curtain + ladder | **new `yagura()`** |
| Food table | 8 × 1.2 + 30 small items | **new `feast(w)`** |
| Lantern string | catenary of glow spheres | **new `lanternString(a,b,y,n,colors)`** |
| Festival arch | 5 m, red | `torii(4,4.2,'#b3262e')` + banner |

**Light:** a lot of warm light: about 28 lantern glows, the cauldron fire (lamp), and 2 lamps on the dais.
**closed:** lanterns dark, tables bare with only flies (particles), cauldron cold. A single bowl and chopsticks sit at his empty place. Rice bales present.
**present:** everything lit and steaming, 4 thin villagers kneeling at the south steps serving (existing `person` + `seat`), Daigo eating on the dais.

## 5. SLOTH: Sōen, the Still Water. "The Drowned Gate" · `arena-sloth.png`
RC (746, 1181.25), ground 1.01, flat (0.37 m). Sea to the north from about z −10 (deeper beyond −14). The strand road comes from the east (z −4 to 0). The ground rises +2 to +3 to the south (a low bluff). **face N.** **clear** r 16.

**Concept:** a fishermen's shrine whose great sea-torii now stands in the water. He sits on his rock at the tide line and hasn't moved in so long the crabs walk over him.

**Layout:**
- **Approach:** along the strand from the east, past two strand lamps at (+14, −1.6 / +2.2) and a marker stone.
- **Fight floor:** wet black sand with a flat rock shelf, 20 × 20.
- **Backdrop (N):** the **sea torii** (ryōbu style, 4 braced legs, 7 m wide, 6.5 m tall, faded vermilion, barnacled feet) **in the water** at (0, −21). His **rock seat** (1.3 m) is at (0, −11.8), which is his **idle** spot: seated, with a fishing rod, sandals and crabs. Tide-pool rock clusters with still pool decals sit at (−8, −12.5), (+7, −13), (−15, −8), (+14.5, −9.5) and (−4, −14.5). There is foam glyph along the waterline.
- **Sides:** a driftwood lean-to at (−11.5, −9.5), a rotting boat at (+13.5, −5.5), net racks at (+15, +4), and a cairn at (−14, +5).
- **South (behind the player):** a rope on 7 posts with 6 knots at z +12.5 (the existing row moves out of the ring), and stone steps up the bluff (+2.5 m) to a hokora and an unnamed grave at (0, +19.6).

| Piece | Size | Builder |
|---|---|---|
| Sea torii | 7 × 6.5, 4 legs + braces | **new `toriiGrand(w,h,{color,braced:true})`**, shared with Pride |
| Rock seat / tide rocks | crag geometry like the Moonwell `crag()` | **new `crag(r,k)`** in props (copy from stories.js) |
| Tide pools | discs r 0.6–1.2 | **new `pool(r)`**: still dark glyph water, no flow |
| Lean-to | `shed(3.4,2.6,1.9,'#7a6a52')` + driftwood | existing |
| Boat | `boat(4.5)` tilted, missing planks | existing |
| Net racks | `fishRack(3)` | existing (detail.js) |
| Crabs | 0.15 boxes ×8, 2 moving (tick) | tiny inline |

**Light:** dim. Two strand lamps, a faint glow on the torii's base where the water meets it, and **violet wisps** (#9a62d8) drifting over the tide pools at 2/s.
**closed:** rock seat empty, the rod propped up, his sandals on the rock, crabs.
**present:** he sits there, the wisps are thicker, and the torii's foot glows.

## 6. LUST: Ayame, the Lantern Dancer. "The Cold Summit" · `arena-lust.png` (ref9-snow-arena-cliff)
**RC moves to (632, 51)** (ARENA dx −2, dz +3). The old RC (634, 48) had 2.6 m of relief inside the ring. The ground is 40.15. The summit is flat to 0.1 m over x −9 to +14, z −12 to +6. A **sheer cliff** drops 10 m at x ≈ −11 to −13. To the south the ground falls 1–3 m beyond z +8. The climbing road arrives from the north at about (+3, −12), where a road cut dips 1–2.6 m. **face S.** **clear** r 16.

**Concept:** stark, empty and cold, which keeps it distinct from Pride's lush red shrine. It's a windswept plateau ending at a cliff, with a weathered **grey torii on a low stone platform** at the far end. Two red crest banners are the only colour and two lanterns the only warm light. She stands with her back to you, brushing snow from one lantern.

**Layout:**
- **Approach / entrance:** the road's last stretch becomes 5 stone steps up onto the terrace at (+3, −12). You walk south across the summit, and the view is the reference: the torii ahead, the cliff to your right (west), and the pine to your left.
- **Fight floor:** a **stone terrace under wind-packed snow**, 21 × 21. It's a level `deck` at ground height + 0.05, with a stone footing where the road cut dips. Footprint decals in the snow.
- **Backdrop (S):** the **torii platform** at (0, +13.4), 11 × 4.6, top 0.9 m above the floor. Because the ground falls away there, its retaining wall is 1–3.5 m tall seen from outside, and 3 steps up sit at (0, +10.7). The **grey torii** (4.6 × 5.0, `#55524c`, not red) stands at (0, +14). **Nobori poles** (6.5 m) with **red crest banners** stand at (±4.4, +12.2), and **two lit stone lanterns** at (±6.6, +10.4). Ayame's **idle** spot is at (+5.4, +9.6), facing the east lantern with her back to the player. Beyond the platform: **mist/cloud** below the edge and a **mountain silhouette** to the south (sky.js).
- **West:** the **cliff kerb**, a broken stone wall 0.6 m high from (−10.8, −14) to (−9, +12). It is solid and is the no-entry line (the ring stays 1.5 m inside it). Mist rises below it.
- **East / scatter:** broken square blocks at (11, −3), (9.5, −9.5), (12.5, 5), (−8.5, 10) and (11.5, −7). Stumps at (13, −8.5) and (−9, −11). A **gnarled wind-bent pine** at (+12.5, +9.5) leans west over the platform corner, its crown above 5.5 m. Rocks at the entry (−4 / +8, −14). Four snow-capped yukimi lanterns, unlit, along the north edge at x −6, −2, 2, 6 (z −11.6).
- **Weather:** steady, heavier snow inside 40 m and a horizontal wind gust every 4–7 s (snow streak particles), on top of the region's flakes.
- The existing 7 stone lamps at R 10 are **removed** (they're inside the margin and break the stark look).

| Piece | Size | Builder |
|---|---|---|
| Terrace | 21 × 21, footing to ground | **new `terrace(w,d,{top:'snow'})`** |
| Torii platform | 11 × 4.6 × 0.9 + retaining wall + 3 steps | `terrace` + `stair` |
| Grey torii | 4.6 × 5.0, nuki + kasagi with upturned ends | **new `toriiGrand(4.6,5,{color:'#55524c'})`** |
| Nobori | pole 6.5, cloth 0.8 × 2.6, crest ring | **new `nobori(h,color,{furled})`** |
| Broken blocks | 0.8–1.2 cubes, chipped (2–3 boxes each) | **new `blocks()`** |
| Wind-bent pine | trunk 0.35, lean 25°, 3 flat cloud-pads | **new `gnarledPine()`** |
| Cliff kerb | wall segments + `b.wall` solids | `rampart(...,0.6,.6)` or boxes |
| Mist | additive glyph quads below the edge, fog:false, slow drift | **new `mist(w,d)`** |

**Light:** only 2 `b.lamp`s plus their light pools. Everything else is grey and white; the red banners are the only colour.
**closed:** banners **furled** and tied to the poles (no red), lanterns cold, untouched snow. One set of footprints leads to the cliff edge and stops.
**present:** banners unfurled and snapping in the wind, lanterns lit, Ayame at the east lantern.
**Ref check:** the cliff is on the right as you face the torii, the pine frames the left, and the mountain is behind. ✔

## 7. PRIDE: Masanori, the First Sword. "Moon-Viewing Shrine" · `arena-pride.png` (ref8)
RC (148, 791) on Tsukimi Islands, ground 4.12, perfectly flat (0.02 m). The island is about 180 m across with the sea about 65 m N and S. It rises +2 to +3 m east of x +20. No road (boat). **face N.** **clear** r 20.

**Concept:** a ruined mountain shrine for moon-viewing. A still black pond holds the lanterns and the red moon. A torii stands above wide stone steps, with broken stone pillars and an arch around it, tall crest banners, and red maples. He bows first.

**Layout:**
- **Landing / approach:** the Tsukimi landing currently drops you 5 m from the site, **inside the ring**. Override it to **(0, +24)**, facing north, with a beached boat at (−3, +26). From there a **stepping-stone path** (2.6 m wide) runs north to the floor, past a lantern at (−5, +14) and (+5, +17), mossy rocks at (−9, +14) and (+10, +14.5), and the **fallen banner pole** leaning on a rock from (11, 14.5) to (16.5, 7).
- **Fight floor:** weathered **stone flags** 20 × 20 with grass in the joints and fallen maple leaves (red decals).
- **Backdrop (N), in depth order:**
  1. The **black pond**, x −13 to +13, z −10.8 to −16.4, two lobes split by a 3 m stone **causeway** (decks). It has a solid stone kerb, and reflection streaks under each lantern and under the moon.
  2. **6 steps** (0.27 rise, 4.2 m wide) up to the **shrine terrace** at +1.6 m, 24 × 9 (z −19 to −28), with a retaining wall front.
  3. The **torii** (0, −22.5), 5.2 × 5.4, dark vermilion `#8f1f27`, weathered, with a wide kasagi.
  4. **Nobori** at (±7.5, −21.5), 7 m, with a red crest banner.
  5. Stone lanterns at (±4, −20.6) on the terrace and (±11, −11.2) at the pond corners.
  6. A **ruined hall** behind: a plinth 10 × 3 and 4 pillar stumps (z −24.5 to −27.5).
  7. The fog-free **mountain backdrop** and the **red moon** (§9).
- **West:** a **broken stone arch** at x −15, pillars at z −7 and −2.5 with a 4.5 m lintel (one end cracked and sagging), a pillar stump at (−13.5, +4), a tall pillar (5 m) at (−17, −14), and his 5 graves moved to x −18.5. The **great gnarled maple** trunk (Ø1.8) at (−15, +9) arches its canopy over the front-left at **≥ 5.5 m**: the reference's left frame.
- **East:** a tall pillar at (+16, −13) and a broken pillar at (+15.5, +3). The **prayer plaques** (places.js `hunts.plaque`, posts at (9 to 13.8, −8 to −3.2)) stay where they are; the layout leaves that strip free. Smaller maples at (17, −20), (−13, −27), (14, −27) and (18, 7).
- Masanori's **idle** spot is at (0, −9.8), at the near end of the causeway, facing south. He bows when seen (existing behaviour).

| Piece | Size | Builder |
|---|---|---|
| Stone flags | 20 × 20 of 0.9–1.4 m slabs, 0.05 thick, jittered tones | **new `flags(w,d)`** |
| Pond | 2 lobes ≈ 11.4 × 5.6, kerb stones | **new `pond(w,d)`**: glyph water mesh (like the Red Thread pool, no flow) + additive reflection strips + kerb + `wall` solids |
| Causeway / steps | decks | **new `stair`** |
| Terrace | 24 × 9 × 1.6 | **new `terrace`** |
| Torii | 5.2 × 5.4 | **new `toriiGrand`** |
| Stone lantern | existing `stoneLamp` (3 shapes via detail.js) | existing |
| Nobori ×2, fallen ×1 | 7 m | **new `nobori(h,color,{furled,fallen})`** |
| Pillars / arch | 1 × 1 square sections, 4.5–5 m, broken tops | **new `pillar(h,{broken})`, `arch(w,h,{broken})`** |
| Great maple | trunk Ø1.8 with 3 gnarled limbs (tubes), crown 12 m, red leaf clusters `#b8322c` | **new `maple(scale,{gnarled})`**, using the leaf-cluster approach from nature.js, built inside props |
| Leaves on ground | about 300 small red quads, merged | **new `leafLitter(r,n)`** |

**Light:** 6 stone lamps (the 2 nearest become PointLights) plus light pools, and their **red/orange reflections in the pond**. The moon tints the scene a faint red only here: `world.moon.color` lerps toward `#d88a7a` by up to 30% within 120 m.
**closed:** lanterns unlit except the two on the terrace, banners furled. On the top step there's a single sake cup and a folded white cloth, and his empty sword stand. The moon is always there.
**present:** all lanterns lit and banners raised. He is **alone**: his orders say "alone", so no men.
**fallen:** one nobori cut down and lying across the terrace steps edge (outside the ring).

## 8. THE FIRST SHOGUN: Temple Court. "Court of Seven Lights" · `arena-shogun.png`
The court exists (finale.js, `land.add('Temple Court', s.x, s.y−18)`): a 30 × 32 stone court at +1.4, 7 seal-steps, ramparts and a gate, a north dais, cloth screens and 6 stone lamps. Its RC is (1788, 150) and the duel is at the court centre, r 9. **These are additions only.** Don't move anything finale.js scripts against: the spawns at z −8.6 / −8.9, the bounds at x ±12.6, z −9 to 13.4, the `hole` plane, and the seal steps.

**Concept:** the forecourt of the keep. Raked white gravel, seven armour stands that wait for seven commanders, and a throne nobody has sat in for 300 years.

**Additions:**
- **Fight floor:** raked white gravel ripples, concentric lines drawn as flat glyph decals over the existing pavers inside r 10.
- **Seven empty armour stands** at x −12.4 (z −9, −3, 3, 9) and x +12.4 (z −6, 0, 6), one per Sin. Each lights up in its Sin's land colour (territories.js `lands[].color`) once that Sin is dead. They sit inside the existing x ±12.6 clamp, so add `round` solids and check they clear the finale's `pen()`.
- **Dais** (existing 10 × 4.4 at z −12): a throne seat, a lacquer canopy on 4 posts at 4.5 m, and a jinmaku curtain (white, black crest) around the back.
- **Bronze braziers** (h 2) at (±6.2, −10), burning white flame (glow + lamp).
- **White nobori** at (±13, −15) and **black pines** (wind-trained) in the north corners (±12, −13.5).
- The keep (places.js, 26 m north) gets 3 lit windows as glow boxes so it reads through the fog.

**closed:** already handled (the gate opens at 7 Sins). **present:** braziers lit when `templeOpen`. **Perf:** about 70 extra parts.

---

## 9. Sky: the red moon and backdrops (new `sky.js`)
- **Red moon (Pride only):** a disc of r 6.5 at **140 m from the camera** (inside far = 160), azimuth **N 20° E**, elevation 4.5°. It's re-placed relative to the camera every frame so it never gets nearer. `MeshBasicMaterial({fog:false, depthWrite:false})` through the glyph shader (`#d8402e`, darker crater blotches via a noise term), plus an additive halo ring r 9 at 25% and 2–3 thin cloud bands drifting across it. **Visible only when `landAt(player)` is `'west'` (The Far West) or within 220 m of Pride's RC.** It fades over 2 s. Its reflection in the pond is a vertical additive streak placed on the pond surface on the camera→moon line.
- **Mountain backdrops:** 2–3 layered silhouette strips (jagged-ridge `ShapeGeometry`, `fog:false`) at 100–150 m. They're dark grey glyphs with a lighter ridge rim so they read against the black sky. Used **per arena, only within 70 m of its RC**: Pride (north) and Lust (south, one big peak like ref9). They're placed in world space beyond the backdrop direction (not camera-locked) and hidden behind the player.
- **Mist (Lust):** additive glyph quads below the cliff and platform edges, slow drift. They also hide the fact that the "cliff" is only 10 m deep.
- Nothing else in the sky. The game stays night.

## 10. Walkability and duel-ring checklist (per arena, before merge)
1. Use `tools/check-walk.mjs`, or walk the loop: approach, entrance, floor, back out the other way. No ledge taller than 0.2 m, and every deck is reachable.
2. Sample `world.push` on a 0.5 m grid inside r 10.5 of RC. **There must be no solids at all** (including tree solids, which `keepClear` should already handle).
3. Run the standoff (`stage()`): both fighters stand on the floor, 4.5 m apart, with the backdrop centred behind the boss in the screenshot.
4. Specials: `ring` (3.6), `quake`, `rain`, and `leap` reach 3.1 m and fit inside r 9. Check Gluttony's leaps don't land off the stage edge (stage half-size 10–11 > ring 9 ✔).
5. Water: pond, tide pools and the sea are outside r 10.5, with kerb solids on the pond. Lust's cliff kerb is solid.
6. Screenshots from the real camera (5.25 up, 17° pitch, 12.5 back) in all three states, for the QA loop.

## 11. Performance budget
Each place's Builder already **merges everything into 2 meshes** (solid + glow), so the cost is triangles, not draw calls. Instancing isn't needed for static props. Use `InstancedMesh` only for something animated (none planned).

| Arena | Parts (≈) | Tris (≈) | Extra meshes | b.lamps | Emitters |
|---|---|---|---|---|---|
| Greed | 160 | 35k | coin decals (in glow) | 7 | — |
| Wrath | 190 (31 posts) | 30k | — | 4 | embers 6/s |
| Envy | 150 | 55k (cedars) | — | 6 | motes 3/s |
| Gluttony | 260 (bales, food) | 60k | — | 6 + 28 glow lanterns | steam 4/s |
| Sloth | 120 | 30k | tide pools (1 merged water mesh) | 3 | wisps 2/s |
| Lust | 110 | 25k | mist (1), mountain (1) | 2 | snow + gusts |
| Pride | 230 (leaves merged) | 70k | pond (1), reflections (1), moon (2), mountains (1) | 6 | falling maple leaves 3/s |
| Court | +70 | +15k | gravel decal (1) | +2 | — |

Hard caps: ≤ 80k tris per arena, ≤ 6 non-merged meshes, ≤ 2 emitters at ≤ 10/s, and no per-frame allocation in ticks. Emitters run only within 40 m (the pattern used by Red Thread Falls' mist).

---

## 12. File structure

```
feel/arenas/index.js    ARENAS table + the hookup helpers (owned by Agent A)
feel/arenas/props.js    Object.assign(Builder.prototype, {...}): the shared set-piece props (Agent A)
feel/arenas/greed.js  wrath.js  gluttony.js     (Agent B)
feel/arenas/envy.js   sloth.js  court.js        (Agent C)
feel/arenas/pride.js  lust.js                   (Agent A)
feel/sky.js             red moon, mountain backdrops, mist (Agent A)
```

`ARENAS[sin] = {dx, dz, face:'N'|'S'|'W', idle:[x,z,yawToward], clear, build(c, k)}`, where `k = {at(x,z,a,y), state:'closed'|'present'|'fallen', live:()=>bool}`. `k.at` places relative to RC. `index.js` exports `ARENAS` and `standoff(A)`, which returns the boss and player positions and yaws from `face` (yaw toward direction (dx,dz) = `atan2(dx,dz)`; north gives π, matching today's `P.at(...,PI)`).

New props in `props.js` (signatures fixed now so B and C can call them on day one; A ships simple versions first, then the detailed ones):
`stair(w,n,rise,tread,color)`, `terrace(w,d,h,{top})`, `flags(w,d)`, `pond(w,d,{lobes})`, `pool(r)`, `toriiGrand(w,h,{color,braced})`, `nobori(h,color,{furled,fallen,crest})`, `lanternString(ax,az,bx,bz,y,n,colors)`, `lightPool(r,color)`, `pillar(h,{broken})`, `arch(w,h,{broken})`, `blocks(n,spread)`, `maple(s,{gnarled})`, `gnarledPine()`, `cedar(h)`, `shimenawa(r)`, `komainu(finished)`, `shrine(w,d,{paint})`, `chest(open)`, `crag(r,k)`, `leafLitter(r,n)`, `mist(w,d)`.
Arena-specific props stay inside their own arena file (`kura`, `tollGate`, `scale` / `gatehouse`, `sotoba`, `arrowsIn` / `bales`, `cauldron`, `yagura`, `feast`).

**Code changes outside `arenas/`. Agent A only, small:**
- `stories.js`:
  - Replace `ARENA` and the `extra` table with `ARENAS`.
  - Spawn only when `unlocked()`, and spawn at `idle`.
  - `stage()` uses `standoff()`.
  - Push the clearing with `A.clear`.
  - Delete the old Lust lamps, the Pride graves and torii, and the parts of `tollBridge` that are replaced: booth, rope, coin table position. The bridge, creek stones, bars and queue are kept.
- `missions.js`: `land.refresh('sin:'+sin)` in the `opened:` branch.
- `land.js`: `landing(s)` honours an override table (`land.landAt['Tsukimi Islands']=[148,815]`).
- `finale.js`: one line, `courtDress(c)` from `arenas/court.js` (Agent C writes it; A adds the call, or C adds it if A agrees).

## 13. Splitting the work: 3 builder agents, no overlaps
- **Nobody touches** `structures.js`, `detail.js`, `nature.js`, `hamlet.js`, `places.js`. The village and house builders own those right now. Copy helpers you need (crag, leaf clusters) into `arenas/props.js` instead of exporting them.
- **Agent A: core, Pride, Lust.** First commit: `index.js`, `props.js` with every signature above (simple box versions are fine), and the hookup in `stories.js`/`missions.js`/`land.js`. Then it announces the API. After that: `sky.js`, the detailed shared props, `pride.js`, `lust.js`. These two share the most props (toriiGrand, nobori, stair, terrace, pillars, gnarled trees, mountains).
- **Agent B: Greed, Wrath, Gluttony** (`greed.js`, `wrath.js`, `gluttony.js`). These are mostly built structures with their own props, so they need only `stair`, `chest`, `lanternString`, `lightPool` and `nobori` from props.
- **Agent C: Envy, Sloth, Court** (`envy.js`, `sloth.js`, `court.js`). It needs `stair`, `toriiGrand(braced)`, `cedar`, `shimenawa`, `komainu`, `shrine`, `crag`, `pool`.
- If B or C needs a shared prop to change, they ask A rather than editing `props.js`. If a quick fix is unavoidable, they add a new method instead of changing an existing one.
- Every agent does the §10 checklist and QA screenshots in all three states for each of its arenas before handing back. Update `arena-tool/spec.js` if positions move, and regenerate the PNGs.
