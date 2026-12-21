# Villages: layout plan

These are the layouts for every village in the game (the prologue site Hinata is not included). This is the plan the builders work from. No game file was changed to make it.

- **Data:** every village is in `plan/villages-layout.js` (`export const LAYOUTS`), keyed by village.
- **Images:** one top-down plan per village, `plan/<key>.png`.
- **Tool:** `plan/village-tool/` holds the planning toolkit and source files. Edit a file in `v/`, then run `./go.sh <name>` from that folder. It re-checks walkability and redraws the PNG. The output goes to `village-tool/out/`; copy it to `plan/` with `node export.mjs`.

References used:
- `ref3-street-TARGET`: the street, the raised houses, the lantern and noren.
- `ref4-village-layout` and `ref5-village-overview`:
  - Houses are packed wall to wall along winding lanes, and alleys run between them at many angles.
  - Each village has one small enclosed square with stalls, banners and a lamp post, not a ring of houses.
  - A torii or gate marks the entrance.
  - The edges have a watchtower on a rise, a stream with an arched bridge, fenced paddies, red maples and hedges.
- `ref6-alley-stairs` and `ref7-alley-lanterns`:
  - Narrow lanes climb by stone stairs between terraces held up by rough stone walls.
  - Lanterns hang along the lanes and on the houses. The houses have noren and lit lattice windows.
  - Lane dressing: barrels, cart wheels, produce crates under awnings, dried crops, benches and pots.
  - Some houses have chimney smoke. There is a tall banner pole and a red maple.

**Always night.** Every lit window, lantern and noren in this plan is there to be seen at night. There is no daytime variant.

## How to read the plans

Coordinates are local metres from the site centre given in `map.json`: x points east and z points south. A house's `face` is its door direction in degrees: the door points along (sin a, cos a), so 0 is south and 90 is east.

The PNG legend shows:
- Houses with their ridge line and door point. Two-storey houses have a thick outline, and burning houses have a red outline.
- The engawa as a brown band and the steps as a grey band.
- Streets in three widths.
- Terraces, with dashed outlines and their height.
- Retaining-wall faces as white lines.
- Stairs as red arrows pointing up.
- Props, anchors and named NPCs.
- The camera wedge at the main view: the player in the street, with the camera 12.5 m behind and 5.25 m up.
- Any unreachable ground in magenta. There is none in the final plans.

## The 15 villages at a glance

The bigger villages (34 m and 30 m site radius) have 21–25 houses. The hamlets (26 m) have 12–20.

| key | village | houses | 2F | elevation | character |
|---|---|---|---|---|---|
| aoba | Aoba Village | 25 | 7 | flat | post town on the east road: one long gated main street, an inn, a smithy, back lanes |
| yuzen | Yuzen Village | 25 | 8 | flat | dyers' crossroads: triangular square, blue dye channel, cloths across the lanes, a stream with an arched bridge |
| kurohama | Kurohama Village | 23 | 5 | bell platform only | black-sand net village: two parallel lanes down to the beach, Kanjō's bell on a stone platform |
| sazanami | Sazanami Harbor | 21 | 4 | flat (pier deck) | fishing harbour: a waterfront street, boathouses on piles facing the houses, the road straight down to the pier |
| kiyomi | Kiyomi Harbor | 25 | 11 | **yes**: 6.3 / 4.4 / 2.9 / 1.4 | merchant port on a bluff: tall upper town, one long stone stair down three walled terraces to the quay |
| karasawa | Karasawa | 20 | 6 | flat | lantern street (the reference): a broad street of staggered raised houses, a shrine closing the north end |
| nonaka | Nonaka | 13 | 3 | raised house plots 0.3–0.9 m | farm hamlet in the paddies: no street, one dike lane, houses on walled plots, the headman's hedged compound |
| sakaida | Sakaida | 16 | 4 | **yes**: 5.1 / 5.8 | gully village split by a dry stream bed: two walled banks joined by plank bridges, a watchtower |
| sugimori | Sugimori | 14 | 3 | **yes**: 5.2 / 4.4 / 3.6 | cedar-ringed temple hamlet: a torii avenue stepping down into the hollow, the temple hall over a pond |
| kiso | Kiso | 12 | 4 | **yes**: ledge 9.4 | cliff-foot mill hamlet: a waterfall pool, a mill stream and wheel, a rock-cut stair to a ledge shrine |
| hanada | Hanada | 17 | 9 | knoll 6.5 only | granary town in the blossom: a white-walled yard of five kura, packed houses opposite, a watchtower knoll |
| shiori | Shiori | 17 | 4 | **yes**: 6.4 / 4.4 / 2.4 / 0.8 | orchard village on the bluff: persimmon orchards, a zigzag stair down the cliff to a cove quay |
| isohama | Isohama | 17 | 5 | **yes**: 3.3 / 3.6 / 5.0 / 6.0 / 7.0 | hill fishing village: three house shelves, lantern stair alleys up to the lookout |
| shirane | Shirane | 17 | 3 | **yes**: 5.2 / 6.8 / 8.4 | snowbound stepped village: one broad stepped street north through three terraces to the mountain hall |
| okuyuki | Okuyuki | 18 | 4 | **yes**: 1.2 / 2.6 / 4.2 / 5.6 | lantern stair village on the lake: four terraces, a dog-leg lantern stair, the red torii to the Lamp Road |

Eight villages have real elevation and need terrain reshaping: Kiyomi, Sakaida, Sugimori, Kiso, Shiori, Isohama, Shirane and Okuyuki. Kurohama, Nonaka and Hanada each have one small raised platform or plot. Every village passes the walk check: everything is connected, every street meets its minimum width, every door is reachable, no house sits on a terrace edge, no prop sits in a house, and there are no dead pockets inside the core radius.

How the villages differ from each other:

| key | landmark | edge features |
|---|---|---|
| aoba | kido gates | paddies |
| yuzen | dye channel | stream and arched bridge |
| kurohama | bell platform | beach ground |
| sazanami | pier | — |
| kiyomi | stone stair | quay |
| karasawa | lantern street and shrine | paddies |
| nonaka | — | paddies, a dike, hedges |
| sakaida | — | dry gully, plank bridges, watchtower |
| sugimori | torii avenue | pond |
| kiso | waterfall and mill | — |
| hanada | storehouse yard | orchards, knoll tower |
| shiori | — | orchards, cliff zigzag |
| isohama | shelves and lookout | — |
| shirane | snow terraces, hall | — |
| okuyuki | lantern torii | lake quay |

Street plans, roofs and house mixes also differ from village to village.

---

## 1. Data format: `villages.js`

Add a new `feel/villages.js` with the layout table (copy `plan/villages-layout.js`) plus small accessors. Each village is one object:

```js
{ name, char, extent, core,
  streets:[{id,kind:'main'|'lane'|'alley'|'path',w,pts:[[x,z],...]}],   // ground paint + road mask; kind sets min width
  plazas:[{id,poly}],                                                     // paving / trodden earth patches
  terraces:[{id,h,poly}],  ramps:[{poly,from:[x,z,h],to:[x,z,h]}],        // terrain overlay (section 3)
  stairs:[{id,at:[x,z],dir,w,h0,h1,steps,run}],                           // foot point, climbing toward dir
  bridges:[{id,poly,h,arched?}],  water:[{id,poly}],  fields:[{kind,poly}],
  fences:[{kind?:'hedge',pts}],  solids:[{what,poly}],                    // lean-tos between tight houses, yard walls
  houses:[{id,type,x,z,face,w,d,floors,roof,street,door,floorY,eaveY,ridgeY,burn?,smoke?,role?}],
  props:[{kind,x,z,a,w?,d?,walk?,street?}],
  anchors:{entries,well,fire,poster,bell:{at,door,a},runner,arrive?,guards:[[kind,x,z,route?]],kneel,seats,work,npcs},
  restHouse, burnOrder, view, notes }
```

Accessors that the gameplay agents call:
- `layoutOf(name)`
- `lot(c,id)`: returns the house's world `{x,z,a,door,w,d,floorY,ridgeY,eaveY}`. It replaces `c.house`/`c.spot` for laid-out villages.
- `anchor(c,key)`: returns world xz.

Heights in the table are planning values. The builder recomputes `floorY` from the live ground as max of the ground under the walls, plus the type's base. `eaveY` and `ridgeY` follow from it.

## 2. House kit: `houses.js` plus `structures.js`

```js
house(b, {type, w, d, floors, roof, face, porch, steps, base, door, doorX, awning,
          lit, smoke, burnable, seed})   // returns {roofMesh, rect, door, eaveY, ridgeY, has}
```

The house types, with their defaults:

| type | engawa | steps | base | eave |
|---|---|---|---|---|
| minka | 0.9 | 1.0 | 0.6 | 2.6 |
| farm | 0 | 0.8 | 0.4 | 2.4 (thatch) |
| nagaya | 0.8 | 0.9 | 0.5 | 2.5 (several doors and noren) |
| nikai | 0.6 | 0.9 | 0.5 | 5.0 (two storey, balcony rail) |
| shop | 0 | 0.6 | 0.3 | 4.8 (1.4 m awning over a stall) |
| kura | 0 | 0.9 | 0.7 | 5.2 (white plaster, black skirt, small barred window) |
| inn | 1.0 | 1.1 | 0.6 | 5.4 |
| shrine | 0.8 | 1.6 | 1.1 | 2.4 (stone plinth) |
| hall | 1.2 | 1.8 | 1.1 | 3.6 |

The kit also covers `mill` (wheel side), `boathouse` (on piles, open water end), `smithy` (open front, chimney) and `gatehouse`.

Roofs:
- **Types:** `kirizuma`, `irimoya`, `yosemune`, `kayabuki` (thick thatch, rise 3.4), `stacked` (a pent roof between the floors plus the main roof) and `shed`.
- **Every tiled roof has** a ridge cap with end tiles (onigawara), curved eaves (lifted at the corners about 0.15 m) and fascia boards.
- **Overhang:** 0.75 m on the eave sides and 0.5 m on the gable ends.

Rules every house follows (from the brief):
- **Walls go up to the roof.** Wall height = eaveY − floorY. The gable triangles are filled, and under thatch the wall meets the underside of the thatch, so there is never a gap.
- **Raised floor:** posts on round stone footings under the whole floor, with skirting boards between the posts. Steps of two to five treads go to the engawa, and the engawa has a low rail on its open ends.
- **Openings:** lit lattice shoji windows (a glow mesh), a closed door with a noren over it, and a hanging lantern at the door on about 60% of houses.
- **Detail on every house:** a barrel, pots or a woodpile against one wall. Some houses carry `smoke:true` for a chimney stub with smoke particles.
- **Every house is different.** A seed picks the window count and position, lantern side, noren colour (indigo, red, undyed), wall tone, extra pent roofs, rain barrel or none, and a side lean-to. Two houses with the same type and size must never look identical.
- **No entering houses.** Doors are closed and the whole footprint is solid (`world.push`). The interior is never modelled.
- **Burning:** `burnable` houses (1-floor minka, farm and nagaya only) expose `eaveY` and `ridgeY`, so that `wilds.raid()` places its flame sheets on the real roof instead of at a fixed ridge y + 2.95.
- **Cutaway:** each roof (and the upper floor of 2F houses) stays its own mesh in `b.houses[{mesh,rect,has}]`, so `cam.js` can fade it when the player is behind or under it. The same applies to rock overhangs and cliff faces in Kiso and Shiori: tag those meshes `cutaway`.

Lean-tos (`solids` that say "board fence + lean-to between A and B"): where two houses stand less than 1.6 m apart, the gap is closed by a board fence with a small shed roof. This makes the houses read as wall to wall and leaves no slot to get stuck in.

## 3. Terrain overlay (map.js)

Add the overlay in `loadMap` once the layouts are loaded. For points inside a laid-out village:

1. **Ramp:** if the point is in a ramp polygon, the height is the linear blend from→to, projected on the ramp axis.
2. **Terrace:** otherwise, if the point is in one or more terrace polygons, the height is the **highest** of them.
3. **Wall block:** otherwise, if a terrace that is more than 0.35 m higher lies within 1 m of the point, the height is that terrace's height. This is the top of the retaining-wall block: every terrace edge with a step above 0.35 m gets a 2 m-thick dry-stone block centred on the polygon line. Its rough face stands on the lower side, 1 m outside the line, and a 0.6 m parapet plus `world.wall` runs along the top except at stair openings.
4. **Otherwise** the baked height applies.

`map.slope`, the road mask, `tools/check-walk` and the bake all read `map.height`, so they see the overlay with no extra work. Stairs are deck meshes laid over the wall block.

The stair standard:
- riser 0.18, tread 0.32, width at least 1.5 (the plans use 2–4 m)
- `steps = ceil(Δh/0.18)`, `run = steps × 0.32`
- the top step lands on the wall-face line, 1 m outside the upper terrace
- stone treads, with a lantern or stone lamp at the foot and the head of every stair that sits on a lane

Lessons from planning (the builders must follow these):
- **Terraces must touch.** Neighbouring terraces share an edge. A strip of natural ground left between them becomes a pocket.
- **Terraces cut into a slope** (Isohama, Kiso, Shirane) also need a retaining wall on the uphill side where natural ground is higher. The checker does not draw these walls.
- **A cliff-ledge terrace** (Kiso) must reach right to the stair top, or natural rock left in the 1 m strip blocks the way.
- **Where a bridge or deck meets a stair foot,** the deck must end at the foot. Otherwise the bridge height replaces the bottom step.
- **Fill amounts:** most terraces level the ground by ±0.5 m. Larger fills:
  - Okuyuki: up to 1.5 m at the west ends of T3 and T4
  - Shiori: cove quay on about 60 m² of shallow water
  - Kiyomi: quay and pier
- **Kiyomi uses `extent:88`.** Its quay and pier reach 87 m east of the site centre, so do not clip it to the 30 m site radius.

## 4. Walk limits used

- **Natural ground** counts as walkable where `slope < .66` (the game's rule).
- **Steps the player can take:** stepping between neighbouring 0.25 m cells is allowed up to Δh 0.16 on ground, and up to 0.45 on house steps and stairs.
- **Minimum clear widths:**

  | way | minimum clear width |
  |---|---|
  | main street | 4 m |
  | lane | 2.4 m |
  | alley or path | 1.5 m |

  The check measures the clear width across the street, with a 0.26 m tolerance.
- **Must be reachable** from the entries: every door point (steps + 0.6 m), the well, the fire, the bell door and the poster.
- **No dead pockets** larger than 1.5 m² inside `core` (34 m by default; Shirane uses 30 and Okuyuki 24, because cliff and shingle lie outside those).
- **"Ground under it varies" warnings:** a house on ground that drops more than 1.3 m gets a taller stone footing on its low side (kakezukuri style). This affects:
  - Aoba BS3, BS4 and WL1
  - Yuzen B7 and T3
  - Kurohama H6
  - Kiso S1 and S2
  - Shiori L0
  - the boathouses, which stand on piles

## 5. Camera

The camera is unchanged: 5.25 m up, 17° pitch, 12.5 m back, fov 50. The plans were made for it:
- **Main views:** every village has a main view (the white wedge in its PNG), set along its best street so the first look at the village is down a street with a landmark at the end.
- **Two-storey houses** sit mostly at street corners and village edges, so they frame the view instead of hiding the player in the middle of a lane.
- **Alleys** are short (10–15 m) and straight, so the player never goes out of sight for long. The roof cutaway covers the rest.
- **Stair lanes** run across the camera's usual heading wherever possible, so the player is seen side-on on a stair rather than hidden behind the wall block.

## 6. Gameplay integration

Everything that exists now keeps working. Changes, by file:

**land.js / places.js**
- `site()` checks `layoutOf(name)`. If there is a layout, it builds from it and does not call `c.house`, `c.spot` or the radial rings.
- `c.lot(id)` returns the lot's world data, for code that names a specific house, for example:
  - Tetsu's smithy (Aoba S5)
  - Hana's dye house (Yuzen N3)
  - Rin's shop (Sazanami F4)
  - the merchant's shop (Kiyomi U3)
  - Bunta's net shed (Kiyomi Q1)
- **Named NPCs** take their positions from `anchors.npcs`. An entry with `ref:'N3 front'` resolves to a point 1.2 m in front of that house's door.
- **Rest (Sleep here):**
  - The use point moves from the house centre to `door` of `restHouse`, because houses are closed.
  - `home()` and `door()` read the lot.
  - Aoba keeps "the house by the edge of the village": SW3, at the west end.
- **Aoba wake spot** (−9, 7) stays open. It is on the main street beside the well square.
- **Ports:** the ferry and `land.landing` use `anchors.arrive`, because `landing()` ignores solids:

  | port | arrive |
  |---|---|
  | Sazanami | [−43, 0], on the pier deck |
  | Kiyomi | [84, 0] |

  The quays at Shiori and Okuyuki are walkable landings only, with no ferry. `harbor()` stops placing its own pier where a layout has `bridges` with id `pier`.
- **Old saves** with `state.pos` inside a new house or wall block are pushed out to the nearest reachable street cell on load.

**wilds.js / hamlet.js**
- If a layout exists, `hamlet` skips its random houses, the extra radial houses, its fire `put(...)` and its prop scatter. It places the layout's props through the same kinds instead: `wood`, `straw`, `rack`, `barrels`, `laundry`, `cart`, `fence` and `jars` map to `woodpile`, `straw`, `rack`, `barrels`, `laundry`, `cart`, `fences` and `pots`.
- It still records `c.homes` from the layout houses (`{x,z,a,door,w,d,o}`).
- `land.hold(c,name,list,houses)`:
  - The guard list comes from `anchors.guards`. The **first guard is the officer**, and the letter (`drop:order:<sin>`) falls where he falls.
  - Kneeling villagers stand at `anchors.kneel`, each with an executioner beside them.
  - The kinds are the same as today's `holders` and the `places.js` hold lists. Only the positions changed.
- `raid()` burns `burnOrder` (1–3 houses, in order) and uses each house's `eaveY` and `ridgeY` for its flame sheets.
- The GATES villages (Karasawa, Yuzen, Sugimori, Hanada, Isohama, Okuyuki, Sazanami) are unchanged in logic.

**routines.js**
- The nav grid is built after the village (as now), so it sees the overlay and the solids.
- The well comes from `anchors.well`, not the village centre (`ring(X,Z…)` goes away).
- Doors come from `c.homes`, and villagers fade in and out at the door points.
- Work spots come from the props (as now) plus `anchors.work`. Sit spots come from `anchors.seats`.

**hunted.js**
- The poster post goes at `anchors.poster` (it replaces `c.spot(1,1,a,8.5)`).
- The bell goes at `anchors.bell.at`, rung from `bell.door` (it replaces `c.spot(3.4,2.4,…)`).
- The runner starts at `anchors.runner` and runs to the bell door.

**detail.js**
- `village()` skips its per-house noren, buckets, pebbles and "two own things" for kit houses, because the kit already does them. It keeps the ground dressing only on open ground.

**Sins**
- No change here. The bosses being taller is handled in sins.js and is not part of this plan.

## 7. Performance budget (target 90+ fps)

The estimates per village:

| item | budget |
|---|---|
| houses | ≤ 25 (largest: Aoba, Yuzen, Kiyomi) |
| props | ≤ 65 (largest: Yuzen, 63) |
| triangles | about 2.5–3.5k per house with full detail, so ≤ 90k for houses plus about 15k for props and terrain walls: **≤ 110k per village**, with one village in view at a time |
| draw calls | 1 merged solid + 1 glow (windows, lanterns) + 1 ember/flame + **one roof mesh per house** (needed for cutaway) + instanced props (one InstancedMesh per prop kind: lantern, barrel, maple, …): about 25 + 15 + 3 = **≤ 45 per village** |

How to stay within it:
- **Geometry cache:** cache each house template by (type, w, d, floors, roof). The per-house seed varies only cheap parts (window placement, noren colour, lantern) inside the merge.
- **Merging:** walls, posts, steps and the engawa of every house merge into the village solid mesh. Wall blocks, stairs and parapets merge too.
- **Instancing:** props, stone lanterns, fence posts, field bunds and maples are instanced.
- **LOD past about 40 m from the player:**
  - The roof mesh swaps to a 12-triangle low roof.
  - The merged detail (posts, rails, lattice) gives way to a low "box + roof" merge per village, built once.
  - Glow windows stay (they are cheap and they read at night).
  - Props beyond 40 m are hidden.
- **Staged build:** build one street row per frame, about 4–6 houses per frame. A village appears within about 6 frames, with no hitch at 90 fps.
- **Smoke:** one shared particle system per village (≤ 6 emitters).
- **Lights:** no dynamic lights per lantern. The glow is emissive, and one warm hemisphere fill is placed at the square.

## 8. Build split (4 builder agents, no shared files)

| agent | owns (edits only these) | delivers |
|---|---|---|
| **A: house kit** | `structures.js`, new `houses.js` | `house(b,spec)` with every type, roof, raised floor, engawa with rail, steps, lit lattice, noren, lantern, smoke, lean-to and seed variation; LOD swap; geometry cache; `eaveY`/`ridgeY`/`door` returned; cutaway meshes kept separate. Test scene: one of every type in a row. |
| **B: data and terrain** | new `villages.js`, `map.js` (overlay), `tools/check-walk.mjs`, the bake script | `villages.js` (copied from `plan/villages-layout.js`) plus accessors; the terrain overlay (terraces, ramps, wall block, parapet walls); stair, bridge, wall-block and field meshes as a `terrain-kit` export the builders call; check-walk runs over every layout. |
| **C1: named villages** | `places.js`, `land.js`, `hunted.js` | Aoba, Yuzen, Kurohama, Sazanami, Kiyomi and Karasawa's street from the layouts: named NPCs, rest at doors, ferry `arrive`, poster and bell anchors, the old-save push-out, `site()` reading the layout, staged build. |
| **C2: wild villages and life** | `wilds.js`, `hamlet.js`, `routines.js`, `detail.js` | The 9 wild villages (Nonaka, Sakaida, Sugimori, Kiso, Hanada, Shiori, Isohama, Shirane, Okuyuki) from the layouts: holders from `anchors.guards`, `burnOrder` with real roof heights, `hamlet` skipping its random houses, routines using the layout well, doors, seats and work spots, detail skipping kit houses, props through instancing. |

Order:
1. **A and B start together.** They share nothing.
2. **C1 and C2 start** once A's `house()` signature and B's `villages.js` exist. Freeze the interfaces in sections 1 and 2 first.
3. **QA pass:**
   - Run `check-walk` on every village.
   - Take a screenshot from each village's main view at night.
   - Fly over each village at camera height to confirm that the walls reach the roofs, there are no gaps under eaves, and the cutaway works on every roof and rock overhang.

---

## Village by village

Each section gives the character, the streets, the elevation, the street table (min clear is the measured clear width), the terraces and stairs, the house table, the dressing per street and alley, the anchors and the walk check. `floorY` is the planned floor height.

### Aoba Village  (`plan/aoba.png`)

**Character.** Post town on the east road: one long main street with a wooden gate at each end, an inn and a smithy on it, deep narrow lots and back lanes behind.

**Streets.** The main street is the east road itself (7 m, earth with worn slabs), entering from the south-west, bending east at the well square and running out east. A gate (kido: two posts, a small tiled roof, posts outside the clear width) stands across it at each end. North and south back lanes (3 m) run parallel behind each row and meet the main street beyond the gates; the watch-post path leaves the north lane to the north-east. Five alleys (2.2–2.4 m) cut through between gable ends.

**Landmark.** The inn N3 (two storeys, stacked roof, red lanterns) is the tallest thing on the street; the well square sits at the bend, west of the inn, where the player wakes (−9, 7).

| street | kind | width | length | min clear |
|---|---|---|---|---|
| main | main | 7 | 77.9 | 5.91 |
| nl | lane | 3 | 67.4 | 4.5 |
| sl | lane | 3 | 52.2 | 2.41 |
| wl | lane | 2.6 | 37.8 | 5.41 |
| watch | path | 2 | 21.3 | 5.24 |
| a1 | alley | 2.4 | 12.2 | 1.71 |
| a2 | alley | 2.4 | 14.5 | 1.5 |
| a3 | alley | 2.4 | 13 | 1.71 |
| a4 | alley | 2.4 | 12 | 1.5 |

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| SW1 | minka | -21.7 | 25.2 | 84 | 7×5 | 1 | irimoya | main | 4.86 |  |
| SW2 | farm | -19 | 13.5 | 64 | 8×6 | 1 | kayabuki | main | 3.86 |  |
| SW3 | minka | -14 | 2.9 | 58 | 6×4.5 | 1 | irimoya | main | 4.01 | rest (Sleep here at the door); “the house by the edge of the village” — Tetsu lends it (Sleep here) |
| SE1 | minka | -4.8 | 28.2 | -102 | 6.5×5 | 1 | irimoya | main | 4.07 |  |
| SE2 | nagaya | -3.1 | 18.1 | -110 | 10×4.5 | 1 | irimoya | main | 4 | row house, three doors |
| N1 | minka | 4.3 | -8.9 | 4 | 7×5.5 | 1 | irimoya | main | 4.01 |  |
| N2 | shop | 14.6 | -7.7 | -5 | 6.5×6 | 2 | stacked | main | 3.75 | tea and rice shop, awning |
| N3 | inn | 25 | -9.6 | -5 | 11×8 | 2 | stacked | main | 4.16 | the inn: two storeys, big red lanterns, bench out front |
| N4 | kura | 35.4 | -5.9 | -9 | 4.5×5.5 | 2 | stacked | main | 4.79 |  |
| S1 | shop | 6.2 | 7.3 | -176 | 6.5×6 | 2 | stacked | main | 3.72 | general store |
| S2 | minka | 15.2 | 8.7 | 175 | 6.5×5 | 1 | irimoya | main | 4.06 |  |
| S3 | nikai | 23.1 | 8.9 | 175 | 6.5×6 | 2 | stacked | main | 4.07 |  |
| S5 | smithy | 32.2 | 9.2 | 171 | 8×6 | 1 | irimoya | main | 4.19 | Tetsu’s smithy: open front, forge chimney, anvil and rack outside |
| BN1 | farm | -11.2 | -16.1 | 45 | 8×6 | 1 | kayabuki | nl | 3.8 |  |
| BN2 | minka | -1.4 | -20.7 | 16 | 6.5×5 | 1 | irimoya | nl | 4.01 |  |
| BN3 | kura | 8 | -21.5 | 4 | 4.5×5.5 | 2 | stacked | nl | 4.12 |  |
| BN4 | minka | 14.6 | -23.1 | 7 | 7×5 | 1 | irimoya | nl | 4.02 |  |
| BN5 | nikai | 24.9 | -22.8 | -2 | 7×6 | 2 | stacked | nl | 4.42 |  |
| BS1 | minka | 4.1 | 21.5 | 164 | 6.5×5 | 1 | irimoya | sl | 4.07 |  |
| BS2 | farm | 14 | 22.4 | 178 | 8×6 | 1 | kayabuki | sl | 3.89 |  |
| BS3 | minka | 24.6 | 23 | -176 | 6.5×5 | 1 | irimoya | sl | 5.56 |  |
| BS4 | nagaya | 33.2 | 21.7 | -176 | 8×4.5 | 1 | irimoya | sl | 7.07 | row house, three doors |
| WL1 | farm | -32.3 | 21 | 87 | 8×6 | 1 | kayabuki | wl | 5.25 |  |
| WL2 | minka | -30.3 | 9.3 | 68 | 6.5×5 | 1 | irimoya | wl | 4.17 |  |
| WL3 | minka | -26.4 | 1.1 | 57 | 6×4.5 | 1 | irimoya | wl | 4.01 |  |

**Dressing (per street/alley).** *open ground*: pole×4, gate×2, noticeboard, hokora, trough, maple×3, tree · *main*: lantern×5, bench, barrels, anvil, rack · *a1*: laundry, plant, woodpile · *a2*: pots, lantern, bucket · *a3*: barrel, laundry, plant · *a4*: woodpile, lantern · *nl*: straw, cart, woodpile · *sl*: rack, straw, laundry

Edges: paddy, paddy

**Anchors.** entries [[-14,31],[41.5,3.2],[-26,27],[37.5,-36.5]]; well [-9,-1.5]; fire [-4,-4.5]; poster [-11.6,20.8]; bell [31,-24] rung from [34,-23.5]; runner [20,-4.5]; burn order none (Aoba is not in HELD, so it is never raided; its hold is the opening fight); rest house SW3.
Held: officer (letter drops here) Duelist [24,-1.6] patrol, Recruit [26,0.4] patrol, Recruit [28,2.2] patrol; kneeling []. Named: Tetsu the smith [31.5,5.4]; Old Sato [18.2,-4.6]; a charcoal burner [-7,-3]; Mio [-3,0].

**Walk check.** pass — 25 houses (7 two-storey), 42 props; warnings: house BS3: ground under it varies 1.46 m; house BS4: ground under it varies 2.98 m; house WL1: ground under it varies 1.42 m.

### Yuzen Village  (`plan/yuzen.png`)

**Character.** Dyers’ crossroads: three roads meet at a small triangular square; a stone channel of blue water runs along the main street and long dyed cloths hang across the lanes.

**Streets.** The east–west road is the main street (7 m). At the square it is met by two roads running south and south-west; the wedge between them is built up back to back with its own 2.6 m lane up the middle. A north back lane (3 m) carries the dye racks and joins the main street at both ends; three alleys reach it between gable ends. The dye square (about 11 × 10 m) is the triangle where the three roads meet, not a ring. The wedge between the two south roads is left open as the drying yard: long blue cloths on poles, vats, one tree.

**Landmark.** Hana’s dye house N3: an open-fronted workshop with a row of indigo vats, cloth on tall racks, and the blue stone channel running past its door down the main street.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| main | main | 7 | 83.1 | 6 |
| sw | main | 6 | 29.9 | 7.5 |
| s | main | 6 | 25.4 | 4 |
| nl | lane | 3 | 90.5 | 3.5 |
| sl | lane | 3 | 49 | 3.33 |
| xl | lane | 2.6 | 19.9 | 3 |
| a1 | alley | 2.6 | 11 | 1.41 |
| a2 | alley | 2.4 | 10.5 | 1.5 |
| a3 | alley | 2.4 | 10 | 1.5 |

Bridges/decks: arched bridge h 4.55 (arched)

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| N1 | minka | -23.3 | -6.2 | 7 | 7×5 | 1 | irimoya | main | 4.98 | rest (Sleep here at the door) |
| N2 | nagaya | -12.4 | -6.6 | 5 | 10×4.5 | 1 | irimoya | main | 4.88 | **burns**; row house of dye workers |
| N3 | nagaya | -1.6 | -9.4 | 10 | 9×5.5 | 1 | irimoya | main | 4.88 | Hana’s dye house: open front, indigo vats outside, cloth racks |
| N4 | shop | 9.7 | -9.3 | 10 | 7×6 | 2 | stacked | main | 4.68 | Ichiro’s shop: awning, stall |
| N5 | nikai | 18.1 | -12 | 13 | 7×6 | 2 | stacked | main | 4.9 |  |
| N6 | minka | 27.6 | -14.6 | 10 | 7.5×5 | 1 | irimoya | main | 5.01 |  |
| S1 | minka | -30.1 | 11.6 | -179 | 7×5 | 1 | irimoya | main | 5.16 | **burns** |
| S2 | farm | -19.6 | 10.7 | -175 | 8×6 | 1 | kayabuki | main | 4.92 |  |
| S4 | nikai | 10.2 | 6.7 | -170 | 7×6 | 2 | stacked | main | 4.9 |  |
| S5 | kura | 18.5 | 4.8 | -167 | 4.5×6 | 2 | stacked | main | 5.1 |  |
| S6 | minka | 25.6 | 3.9 | -167 | 7×5 | 1 | irimoya | main | 5.01 | **burns** |
| S7 | minka | 35 | 2.1 | -170 | 6.5×5 | 1 | irimoya | main | 5.26 |  |
| Y1 | minka | -25.7 | 21.2 | 48 | 6.5×5 | 1 | irimoya | sw | 6.41 |  |
| Z1 | shop | 5.8 | 22.4 | -92 | 6.5×5.5 | 2 | stacked | s | 4.97 | thread and dye-cake shop |
| Z2 | kura | 5.7 | 30.9 | -95 | 4.5×5.5 | 2 | stacked | s | 5.87 |  |
| B1 | farm | -24.1 | -16.8 | 11 | 8×6 | 1 | kayabuki | nl | 4.78 | smoke |
| B2 | minka | -15 | -18.7 | 11 | 6.5×5 | 1 | irimoya | nl | 4.97 |  |
| B3 | nikai | -5.7 | -20 | 9 | 7×6 | 2 | stacked | nl | 4.89 |  |
| B4 | kura | 1.5 | -20.3 | 9 | 4.5×5.5 | 2 | stacked | nl | 5.09 |  |
| B5 | minka | 9.3 | -22.7 | 11 | 7×5 | 1 | irimoya | nl | 5.04 | smoke |
| B6 | nagaya | 18.7 | -23.7 | 11 | 9×4.5 | 1 | irimoya | nl | 4.92 | dyers’ row house |
| B7 | minka | 30.4 | -25.6 | -9 | 6.5×5 | 1 | irimoya | nl | 6.47 |  |
| T1 | minka | 20.8 | 18.7 | -166 | 6.5×5 | 1 | irimoya | sl | 5.07 |  |
| T2 | farm | 29.7 | 16.3 | -166 | 8×6 | 1 | kayabuki | sl | 5.22 |  |
| T3 | minka | 39.8 | 12.5 | -153 | 6.5×5 | 1 | irimoya | sl | 7.31 | smoke |

**Dressing (per street/alley).** *main*: drain×17, vats, cloth, barrels, stall, lantern×5 · *a1*: cloth×2, pots · *a2*: cloth, barrel, plant · *a3*: woodpile, laundry · *nl*: rack×3, vats, lantern×2, drycrops, bench · *open ground*: cloth×3, vats, tree, maple×2, hokora, bannerpole, stall, lamppost · *sw*: straw · *sl*: woodpile, drycrops, wheel, lantern×2 · *s*: barrels

**Anchors.** entries [[-39,3.4],[41,-8.8],[-23.5,32],[-2,35],[43,-5]]; well [-1.5,7.5]; fire [2.5,8.5]; poster [-18,-1.2]; bell [-36.4,-7] rung from [-33.6,-6.6]; runner [22,0.2]; burn order ["N2","S1","S6"]; rest house N1.
Held: officer (letter drops here) Captain [-1,4.5] patrol, Spearman [-5.5,4.5], Recruit [6,3.5] patrol; kneeling [[1.8,5],[-4.5,6.6]]. Named: Hana the dyer N3 front; Ichiro N4 stall; a weaver [-5.4,8.6]; a farmer [10,-1.4].

**Walk check.** pass — 25 houses (8 two-storey), 63 props; warnings: street xl: 4 samples steeper than .36 off stairs; house B7: ground under it varies 1.48 m; house T3: ground under it varies 2.18 m.

### Kurohama Village  (`plan/kurohama.png`)

**Character.** Black-sand net village: two parallel lanes run from the coast road down to the beach ground, a narrow back-to-back block of fishers’ houses between them, and Kanjō’s bell on a raised stone platform at the head.

**Streets.** The coast road (6 m) is the head street, running west–east. Two lanes (3.2 m) leave it 18 m apart and run south, parallel, down to the net ground on the black sand. Between them is a single back-to-back block of small fishers’ houses, crossed once by a 2 m alley. A trail climbs north-east from the head street to the cliffs.

**Landmark.** Kanjō’s bell: a dark bronze bell in a timber frame on a 1.5 m stone platform north of the head street, reached by a single stair. Seen from the beach the whole village points up at it.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| head | main | 6 | 84.1 | 6 |
| wl | lane | 3.2 | 33.2 | 4.5 |
| el | lane | 3.2 | 33.3 | 3.5 |
| owl | lane | 2.6 | 37.4 | 4.5 |
| oel | lane | 2.6 | 39.7 | 4 |
| trail | path | 2 | 31 | 12.41 |
| a1 | alley | 2 | 18.3 | 2 |

| terrace | height | polygon |
|---|---|---|
| bell platform | 5.3 | [[-5,-17],[5,-17],[5,-10.5],[-5,-10.5]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| bell stair | 0,-6.62 | 180 | 2.6 | 9 | 2.88 | 3.8 → 5.3 |

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| H1 | minka | -35.1 | -10.7 | 7 | 7×5 | 1 | irimoya | head | 4.9 |  |
| H2 | nagaya | -24 | -10.8 | 2 | 10×4.5 | 1 | irimoya | head | 4.47 | **burns**; net-makers’ row house |
| H5 | minka | -13.5 | -11.3 | -1 | 6×4.5 | 1 | irimoya | head | 4.44 | smoke |
| H3 | nikai | 22 | -10.5 | -4 | 7×6 | 2 | stacked | head | 4.39 | fish-oil merchant, two storeys |
| H4 | minka | 31.4 | -10.1 | -4 | 7×5 | 1 | irimoya | head | 4.74 |  |
| H6 | minka | 39.9 | -9.5 | -8 | 6×4.5 | 1 | irimoya | head | 6.06 | smoke |
| O1 | farm | -31.1 | 8 | 90 | 8×6 | 1 | kayabuki | owl | 4.24 | smoke |
| O2 | minka | -31 | 18.1 | 98 | 6.5×5 | 1 | irimoya | owl | 4.56 |  |
| O3 | minka | -29.7 | 26.9 | 102 | 6.5×5 | 1 | irimoya | owl | 4.96 |  |
| P1 | nikai | 33.8 | 6.5 | -86 | 7×6 | 2 | stacked | oel | 4.7 |  |
| P2 | minka | 34.4 | 15.9 | -92 | 6.5×5 | 1 | irimoya | oel | 4.45 |  |
| P3 | kura | 33.2 | 23.8 | -92 | 4.5×5.5 | 2 | stacked | oel | 4.29 |  |
| M1 | minka | -3.2 | 10.8 | -92 | 6×4.5 | 1 | irimoya | wl | 4.43 |  |
| M3 | minka | -2.6 | 19.2 | -85 | 6.5×4.5 | 1 | irimoya | wl | 4.44 | **burns** |
| M2 | nagaya | 4.9 | 20.3 | 97 | 7×4.5 | 1 | irimoya | el | 4.33 |  |
| M4 | minka | 6 | 29 | 99 | 5.5×4.5 | 1 | irimoya | el | 4.43 |  |
| W1 | minka | -16.2 | 9.5 | 91 | 6.5×5 | 1 | irimoya | wl | 4.44 |  |
| W2 | minka | -15.5 | 19.4 | 95 | 7×5 | 1 | irimoya | wl | 4.48 | **burns** |
| W3 | kura | -13.8 | 27.9 | 99 | 4.5×5.5 | 2 | stacked | wl | 4.78 | salt and net store |
| E1 | nikai | 16.4 | 9.4 | -85 | 7×6 | 2 | stacked | el | 4.36 |  |
| E2 | minka | 17.7 | 18.7 | -86 | 7×5 | 1 | irimoya | el | 4.43 | rest (Sleep here at the door); the fisher’s house |
| E3 | farm | 18.4 | 28 | -77 | 7.5×5.5 | 1 | kayabuki | el | 4.22 |  |
| B1 | boathouse | -9.5 | 38.8 | 90 | 6×9 | 1 | irimoya | — | 5.15 | open-ended boat shed on the beach ground, faces the lanes |

**Dressing (per street/alley).** *open ground*: boat×3, netrack×2, fishrack, stonelamp×2, maple, bannerpole · *wl*: netrack, pots, barrel, lantern×2 · *el*: fishrack, pots, lantern×2, bucket · *head*: lantern×2, barrels, cart · *a1*: laundry, bucket, plant · *owl*: netrack, lantern · *oel*: wheel, drycrops, lantern

**Anchors.** entries [[-41,-2],[41,-1],[26.5,-30.5],[2,41]]; well [0.5,3]; fire [2,37.5]; poster [-22,0.8]; bell [0,-14] rung from [0,-11.8]; runner [10.5,17]; burn order ["H2","W2","M3"]; rest house E2.
Held: officer (letter drops here) Captain [-9.5,2] patrol, Duelist [-14,-1], Spearman [-6,-4.5] patrol, Knife Thrower [-18,-4]; kneeling [[-3,2.6],[4,4.2]]. Named: Kanjō the bell keeper [2.6,-13.6]; a fisher [8.5,36.6]; a fisher’s wife [-7.5,10].

**Walk check.** pass — 23 houses (5 two-storey), 35 props; warnings: house H6: ground under it varies 1.40 m.

### Sazanami Harbor  (`plan/sazanami.png`)

**Character.** Fishing harbour strung along the shore: one waterfront street with boathouses on piles over the water on one side and houses facing them on the other, the east road running straight down to the pier.

**Streets.** The waterfront street (5 m) runs north–south along the shore. On the water side stand four boathouses and net sheds on piles; on the land side a row of houses faces them across the street. A back lane (3.2 m) runs parallel 16 m inland with its own houses, tied to the waterfront by three alleys and a cross lane at each end. The east road (6 m) comes straight down to the pier head; the fish market is a small yard beside it, between the two rows.

**Landmark.** The pier: a long plank pier out over the water at the foot of the east road, boats tied either side, the ferryman at its head. From the road you see the water at the end of the street.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| front | main | 5 | 63.2 | 3.83 |
| back | lane | 3.2 | 62.4 | 5 |
| road | main | 6 | 71.1 | 5.5 |
| ul | lane | 2.6 | 53 | 5.45 |
| nlink | lane | 2.6 | 14 | 3.91 |
| slink | lane | 2.6 | 15 | 11.5 |
| a1 | alley | 2.2 | 14 | 1.5 |
| a2 | alley | 2.2 | 14 | 3 |

Bridges/decks: pier h 2.9

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| BH1 | boathouse | -33.4 | -22.5 | 97 | 6×8.5 | 1 | irimoya | — | 0.93 | boathouse on piles, water end open |
| BH2 | boathouse | -34.5 | -11.5 | 93 | 6.5×9 | 1 | irimoya | — | 3.04 | boathouse on piles |
| BH3 | boathouse | -34.6 | 10.5 | 87 | 6×8.5 | 1 | irimoya | — | 3.12 | net shed on piles |
| BH4 | boathouse | -32.5 | 21 | 78 | 5.5×7 | 1 | irimoya | — | 2.95 | boathouse, half on the sand |
| F1 | minka | -17.2 | -17.8 | -108 | 6.5×5 | 1 | irimoya | front | 3.52 |  |
| F2 | nikai | -19 | -9.1 | -94 | 7×6 | 2 | stacked | front | 3.44 | rest (Sleep here at the door); rope store, sleeping room above (Sleep above the rope store) |
| F4 | shop | -19.6 | 14.7 | -79 | 7×5.5 | 2 | stacked | front | 3.31 | Rin’s shop: salt, rope, bandages |
| F5 | nagaya | -16.8 | 25.3 | -76 | 8.5×4.5 | 1 | irimoya | front | 3.8 | **burns**; fishers’ row house |
| K1 | minka | -2.4 | -20.4 | -95 | 6.5×5 | 1 | irimoya | back | 3.55 |  |
| K2 | kura | -4.2 | -12.7 | -92 | 4.5×5.5 | 2 | stacked | back | 3.68 |  |
| K3 | farm | -1.5 | 23.3 | -83 | 7.5×5.5 | 1 | kayabuki | back | 3.42 |  |
| K4 | minka | 0.7 | 34.4 | -82 | 6.5×5 | 1 | irimoya | back | 4.19 |  |
| N1 | minka | 5.9 | -7.6 | -6 | 7×5 | 1 | irimoya | road | 3.66 |  |
| N2 | nikai | 15.6 | -7 | -3 | 7×6 | 2 | stacked | road | 3.83 |  |
| S1 | minka | 6.1 | 9 | -179 | 7×5 | 1 | irimoya | road | 3.63 | **burns** |
| S2 | farm | 16.6 | 9.1 | 177 | 8×6 | 1 | kayabuki | road | 3.73 | smoke |
| S3 | minka | 26.1 | 9.9 | 173 | 6.5×5 | 1 | irimoya | road | 4.36 |  |
| U1 | minka | 15.6 | -16.8 | 109 | 6.5×5 | 1 | irimoya | ul | 3.66 | smoke |
| U3 | nagaya | 7 | -22.6 | -171 | 7.5×4.5 | 1 | irimoya | ul | 3.5 | net-menders’ row house |
| U5 | farm | 13.2 | -34.2 | -27 | 7.5×5.5 | 1 | kayabuki | ul | 3.36 |  |
| U6 | minka | 30 | -8.7 | -85 | 6×4.5 | 1 | irimoya | ul | 5.3 |  |

**Dressing (per street/alley).** *open ground*: boat×2, netrack, fishrack, stall, sake, lantern, maple, bannerpole, tower · *front*: crates, lantern×3, pots, bench · *a1*: laundry, bucket · *back*: woodpile, straw, lantern · *road*: lantern×2, cart · *ul*: lantern, drycrops

**Anchors.** entries [[41,2.5],[-15.5,-26],[-13,36]]; well [-15,6.5]; fire [-20.5,5]; poster [2,-3.7]; bell [-31.5,-5] rung from [-30.5,-2.4]; runner [6,4]; ferry arrive [-43,0]; burn order ["F5","S1"]; rest house F2.
Held: officer (letter drops here) Captain [12,3.4] patrol, Recruit [14,-1.4], Recruit [10,4.2] patrol, Spearman [16,1.8]; kneeling [[-17.5,3.8],[-12.9,8.8]]. Named: the ferryman [-37,0]; Umi the shell collector [-31,-1.5]; Rin F4 counter; an old sailor [-25,-6.3].

**Walk check.** pass — 21 houses (4 two-storey), 29 props; warnings: street front: 1 samples steeper than .36 off stairs; street nlink: 7 samples steeper than .36 off stairs; house BH1: ground under it varies 3.55 m; house BH2: ground under it varies 4.14 m; house BH3: ground under it varies 3.01 m; house BH4: ground under it varies 1.31 m; house U5: ground under it varies 1.92 m.

### Kiyomi Harbor  (`plan/kiyomi.png`)

**Character.** Merchant port on a bluff: a tight upper town of tall merchant houses and storehouses on the plateau, and one long stone stair stepping down three walled terraces to the quay and the ferry.

**Streets.** The upper town sits on the flat bluff top. Its main street (6 m) comes in from the north-west road and runs east to the edge of the bluff; the south-west road joins it beside a small market square of stalls. A north and a south back lane (3 m) run behind the street rows with three alleys between gable ends. At the bluff edge the main street becomes the long stair: one straight axis of three stone flights with walled terraces between them, down to the quay street (5 m) and the pier.

**Landmark.** The long stone stair seen from the quay: three flights and three retaining walls climbing to the upper town, lanterns at each landing, the lookout tower with the bell at the bluff edge above.

**Elevation.** Four terraces. upper town 6.3 m (the existing plateau, x 0–33; reshaping only trims the east lip so the edge is a straight wall at x 34); middle terrace 4.4 m (x 34–51, cut at the north, filled at the south); warehouse terrace 2.9 m (x 52–62); quay 1.4 m (x 63–75, built up from 0.2–2 m natural ground, stone quay edge on the water). Retaining walls: 1.9 m at x 34, 1.5 m at x 52, 1.5 m at x 63, plus the north and south ends of each lower terrace (natural ground falls away outside). Stairs: three straight flights on z = 0, 3 m wide, riser .18, tread .32: 11 steps (3.5 m run), 9 steps (2.9 m), 9 steps (2.9 m). Parapet on every terrace top except at the stair heads. The pier is a 1.4 m plank deck from the quay to x 87.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| main | main | 6 | 76.1 | 5 |
| sw | main | 5 | 41 | 7.33 |
| nl | lane | 3 | 69.7 | 4.03 |
| sl | lane | 3 | 48.5 | 5 |
| axis | lane | 3 | 17.2 | 3.5 |
| midst | lane | 3 | 34 | 4 |
| axis2 | lane | 3 | 11.1 | 3.5 |
| quay | main | 5 | 36 | 4 |
| a1 | alley | 2.2 | 20.5 | 2.5 |
| a2 | alley | 2.2 | 21.5 | 2 |
| a3 | alley | 2.4 | 13.8 | 1.5 |

| terrace | height | polygon |
|---|---|---|
| upper town | 6.3 | [[-20,-33],[33,-33],[33,27],[0,27],[-2,-9]] |
| middle terrace | 4.4 | [[34,-18],[51,-18],[51,22],[34,22]] |
| warehouse terrace | 2.9 | [[52,-18],[62,-18],[62,22],[52,22]] |
| quay | 1.4 | [[63,-18],[75,-18],[75,22],[63,22]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| stair 1 (upper town) | 37.52,0 | 270 | 3 | 11 | 3.52 | 4.4 → 6.3 |
| stair 2 (middle terrace) | 54.88,0 | 270 | 3 | 9 | 2.88 | 2.9 → 4.4 |
| stair 3 (warehouse terrace) | 65.88,0 | 270 | 3 | 9 | 2.88 | 1.4 → 2.9 |

Bridges/decks: pier h 1.4

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| U1 | minka | -10 | -14 | -4 | 7×5 | 1 | irimoya | main | 6.9 | smoke |
| U2 | nikai | -1.8 | -13.1 | -4 | 7×6 | 2 | stacked | main | 6.8 | lacquer merchant |
| U3 | shop | 7.6 | -11.5 | -4 | 7×6 | 2 | stacked | main | 6.6 | the merchant’s shop: awning, produce crates |
| U4 | nikai | 15.9 | -12 | -4 | 7×6 | 2 | stacked | main | 6.8 |  |
| U5 | inn | 26.4 | -12.5 | -4 | 9×7 | 2 | stacked | main | 6.9 | sailors’ inn, red lanterns |
| W1 | farm | -29.2 | 17.6 | 53 | 8×6 | 1 | kayabuki | sw | 6.74 | smoke |
| W2 | minka | -23.8 | 9.9 | 56 | 6.5×5 | 1 | irimoya | sw | 6.91 |  |
| D1 | minka | -33 | -7.6 | 127 | 7×5 | 1 | irimoya | main | 7.47 | **burns** |
| D2 | nagaya | -21.3 | -1.2 | 153 | 9×4.5 | 1 | irimoya | main | 6.81 | **burns**; dock workers’ row house |
| D3 | shop | 19 | 2.8 | 176 | 7×5.5 | 2 | stacked | main | 6.6 | salt and rope |
| D4 | nikai | 28.5 | 4.6 | 176 | 7×6 | 2 | stacked | main | 6.8 | smoke |
| N1 | farm | -13.2 | -22.1 | -180 | 7.5×5.5 | 1 | kayabuki | nl | 6.7 | smoke |
| N2 | minka | -4 | -21.3 | -180 | 7×5 | 1 | irimoya | nl | 6.9 | **burns** |
| N3 | kura | 6.5 | -22.4 | -180 | 4.5×5.5 | 2 | stacked | nl | 7 |  |
| N4 | minka | 13.2 | -21.3 | 177 | 7×5 | 1 | irimoya | nl | 6.9 |  |
| S1 | minka | -9 | 16.9 | 154 | 6.5×5 | 1 | irimoya | sl | 6.92 |  |
| S2 | farm | 1.1 | 19.4 | 176 | 8×6 | 1 | kayabuki | sl | 6.73 |  |
| S3 | minka | 11 | 20.4 | 179 | 7×5 | 1 | irimoya | sl | 6.9 | smoke |
| S4 | kura | 19.2 | 19.2 | -171 | 4.5×5.5 | 2 | stacked | sl | 7 |  |
| M1 | minka | 48 | -8 | -90 | 7×5 | 1 | irimoya | — | 5 | harbour master |
| M2 | nikai | 48 | 8.5 | -90 | 7×5 | 2 | stacked | — | 4.9 |  |
| K1 | kura | 57 | -6.2 | 0 | 7×5 | 2 | stacked | — | 3.6 | tax storehouse |
| K2 | kura | 57 | 6.2 | 180 | 7×5 | 2 | stacked | — | 3.6 |  |
| Q1 | boathouse | 65.8 | -9 | 90 | 6×3.6 | 1 | irimoya | — | 1.6 | rest (Sleep here at the door); the net shed (Sleep in the net shed), Bunta mends nets outside |
| Q2 | boathouse | 65.8 | 10 | 90 | 7×3.6 | 1 | irimoya | — | 1.6 |  |

**Dressing (per street/alley).** *open ground*: stall×2, produce, bannerpole, lamppost×2, lantern×6, maple×5, bench, crates×2, cart, barrels, boat×2, tower, torii, banner×2 · *main*: lantern×5, barrels, wheel, produce, pots · *nl*: drycrops, woodpile, barrel, lantern · *sl*: pots, woodpile, lantern, drycrops · *a1*: laundry · *a2*: pots · *a3*: barrel · *midst*: barrels, crates

**Anchors.** entries [[-35,-23.5],[-29.5,29.5]]; well [8,-0.2]; fire [3.2,2.6]; poster [-8,-2]; bell [25,21.5] rung from [25,18.8]; runner [-2,-1.5]; ferry arrive [84,0]; burn order ["D1","N2","D2"]; rest house Q1.
Held: officer (letter drops here) Captain [11,0.6], Recruit [9,2.5] patrol, Duelist [11,3.6] patrol, Heavy [13,2.2]; kneeling [[5,1.2],[10.5,1.6]]. Named: the ferryman [76,0]; Bunta the net mender [68,-5]; a merchant U3 counter; a dock worker [68.5,3].

**Walk check.** pass — 25 houses (11 two-storey), 53 props; warnings: street axis: 2 samples steeper than .36 off stairs; street axis2: 2 samples steeper than .36 off stairs.

### Karasawa  (`plan/karasawa.png`)

**Character.** Lantern street village: one broad earthen street between two staggered rows of raised houses, back lanes behind each row, a small shrine closing the north end.

**Streets.** Main street runs south → north, 6 m wide, from the south road to the shrine forecourt; it bends gently twice so the far end is never seen in one straight line. Two back lanes (3 m) run behind each row and reach the north road. Four alleys (2–2.2 m) cut between gable ends from the main street to the back lanes. The square is a 9 × 10 m widening on the east side only.

**Landmark.** Shrine S1 on a 1.1 m stone plinth closing the north end, two stone lanterns, cedars behind, torii at the forecourt mouth. The street view from the south entrance ends on it (camera wedge).

| street | kind | width | length | min clear |
|---|---|---|---|---|
| main | main | 6 | 48.6 | 4.41 |
| wl | lane | 3 | 63.2 | 4.71 |
| el | lane | 3 | 71.5 | 4.62 |
| sh | lane | 2.4 | 10.6 | 6 |
| a1 | alley | 2.2 | 12.8 | 2.5 |
| a2 | alley | 2.4 | 13.3 | 1.5 |
| a3 | alley | 2.4 | 13 | 2 |
| a4 | alley | 2.4 | 13 | 1.41 |

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| W1 | minka | -11.2 | 32.8 | 92 | 8.5×5.5 | 1 | irimoya | main | 5.49 | reference house: engawa, lit lattice, lantern, steps |
| W2 | nikai | -10.4 | 21.3 | 82 | 7.5×6 | 2 | stacked | main | 5 | two-storey, upper balcony, noren |
| W3 | minka | -10.6 | 12 | 79 | 8×5.5 | 1 | irimoya | main | 4.48 | **burns** |
| W4 | minka | -7.7 | 1.5 | 81 | 8×5 | 1 | irimoya | main | 4.43 | **burns** |
| W5 | minka | -6.1 | -7.1 | 80 | 5.5×4.5 | 1 | irimoya | main | 4.44 |  |
| E1 | shop | 3.9 | 33 | -90 | 8×6 | 2 | stacked | main | 5.25 | sake shop: awning, barrels stacked out front (ref right) |
| E2 | minka | 6 | 22.4 | -100 | 8.5×5.5 | 1 | irimoya | main | 5.26 | **burns** |
| E3 | nikai | 8 | 4.2 | -99 | 7.5×6 | 2 | stacked | main | 4.32 |  |
| E4 | kura | 9.1 | -3.7 | -104 | 4.5×6 | 2 | stacked | main | 4.59 |  |
| E5 | minka | 12.6 | -12.5 | -90 | 5×4.5 | 1 | irimoya | — | 4.55 | faces the forecourt |
| S1 | shrine | 3 | -19.5 | 0 | 4.5×4.5 | 1 | irimoya | — | 4.97 | shrine on a stone plinth; torii at the forecourt mouth |
| BW1 | farm | -23 | 36.1 | 112 | 8×6 | 1 | kayabuki | wl | 5.45 | smoke |
| BW2 | minka | -25 | 24.4 | 88 | 6.5×5 | 1 | irimoya | wl | 5.37 |  |
| BW3 | minka | -24.7 | 16 | 88 | 6×4.5 | 1 | irimoya | wl | 4.98 |  |
| BW5 | nikai | -23 | 7.1 | 82 | 6.5×5.5 | 2 | stacked | wl | 4.77 |  |
| BW4 | kura | -21.4 | -0.6 | 75 | 4.5×5.5 | 2 | stacked | wl | 4.8 |  |
| BE1 | minka | 16.7 | 37.8 | -112 | 6.5×5 | 1 | irimoya | el | 5.35 |  |
| BE2 | nagaya | 19 | 26.3 | -99 | 10×4.5 | 1 | irimoya | el | 5.12 |  |
| BE3 | farm | 20.9 | 15.1 | -97 | 8×6 | 1 | kayabuki | el | 4.56 | smoke |
| BE4 | minka | 22.1 | 6.1 | -103 | 6×4.5 | 1 | irimoya | el | 4.34 |  |

**Dressing (per street/alley).** *main*: lantern×4, barrels×2 · *open ground*: noticeboard, maple, bannerpole, stall, bench, laundry×3, stonelamp×2, tree×3 · *a1*: plant, drain · *a2*: woodpile, lantern, bucket · *a3*: pots, lantern · *a4*: plant, lantern · *wl*: woodpile, straw, rack · *el*: cart, woodpile, barrels

Edges: paddy, paddy

**Anchors.** entries [[-3,37],[-13,-21],[13,-28.5],[5,39.5]]; well [8.5,10]; fire [6,14]; poster [1.2,27]; bell [4.6,-13] rung from [4.6,-10.4]; runner [10,15.5]; burn order ["W3","E2","W4"]; rest house undefined.
Held: officer (letter drops here) Recruit [4.8,11.2], Recruit [-1,26] patrol; kneeling [[3.6,10],[8.6,16]].

**Walk check.** pass — 20 houses (6 two-storey), 37 props; warnings: none.

### Nonaka  (`plan/nonaka.png`)

**Character.** Farm hamlet among the paddies: one raised dike lane from the west road, the houses gathered in fours and twos on walled house plots above the flooded fields, the headman’s compound behind a hedge at the north end, a jizo at the dike crossing.

**Streets.** There is no street. A raised earth dike (3 m) runs from the west road across the paddies to the east fields; a short lane leaves it north to the headman’s gate and another south. Everything else is flooded paddy behind low fences. The well and fire sit where the lanes cross the dike.

**Landmark.** The headman’s compound: a big thatched farmhouse and rice store on the highest plot, ringed by a clipped hedge with one gate stair. The jizo with its stone lamp at the west crossing is the first thing seen from the road.

**Elevation.** Five walled house plots (P1 4.0, P2 4.4, P3 4.4, P4 4.1, P5 4.4) stand 0.3–0.9 m above the fields. Each is a flat terrace with a dry-stone face 1 m outside the plot line and one short stair (2–5 steps, 2–2.4 m wide) up from the lane. Reshape: raise each plot polygon to its height, nothing cut.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| dike | lane | 3 | 79.6 | 4.24 |
| nl | lane | 2.6 | 17.6 | 6.33 |
| sl | lane | 2.6 | 21.7 | 4.5 |

| terrace | height | polygon |
|---|---|---|
| P1 west plot | 4 | [[-30,-16],[-11,-16],[-11,-5.5],[-30,-5.5]] |
| P2 headman | 4.4 | [[-12,-34],[10,-34],[10,-20.2],[-12,-20.2]] |
| P3 south-east plot | 4.4 | [[12,10],[30,10],[30,24],[12,24]] |
| P4 south plot | 4.1 | [[-16,7],[2,7],[2,20],[-16,20]] |
| P5 north-east plot | 4.4 | [[12,-18],[30,-18],[30,-3.5],[12,-3.5]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| to P1 | -20,-3.22 | 180 | 2 | 4 | 1.28 | 3.45 → 4 |
| to P2 gate | -1,-17.6 | 180 | 2.4 | 5 | 1.6 | 3.6 → 4.4 |
| to P3 | 20,8.36 | 0 | 2 | 2 | 0.64 | 4.05 → 4.4 |
| to P4 | -6,5.36 | 0 | 2 | 2 | 0.64 | 3.75 → 4.1 |
| to P5 | 20,-1.54 | 180 | 2 | 3 | 0.96 | 4 → 4.4 |

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| N1 | minka | -25.5 | -11.5 | 0 | 6.5×5 | 1 | irimoya | — | 4.6 | faces the dike |
| N2 | farm | -15 | -12 | 0 | 7×5.5 | 1 | kayabuki | — | 4.4 | **burns**; smoke |
| HQ | farm | -3 | -28.5 | 0 | 11×7 | 1 | kayabuki | — | 4.8 | smoke; the headman’s house: big thatched farmhouse, its own hedge and gate |
| K1 | kura | 7.3 | -28 | -90 | 4.5×5.5 | 2 | stacked | — | 5.1 | headman’s rice store |
| E1 | minka | 16 | 15 | 180 | 6.5×5 | 1 | irimoya | — | 5 |  |
| E2 | farm | 25 | 15 | 180 | 7×5 | 1 | kayabuki | — | 4.8 | **burns** |
| E3 | kura | 20.5 | 21.3 | 180 | 4.5×3.5 | 2 | stacked | — | 5.1 |  |
| S1 | minka | -11.5 | 12.5 | 180 | 6×5 | 1 | irimoya | — | 4.7 | **burns** |
| S2 | minka | -3.5 | 12.5 | 180 | 6.5×5 | 1 | irimoya | — | 4.7 | smoke |
| F1 | minka | 16 | -9.5 | 0 | 6.5×5 | 1 | irimoya | — | 5 |  |
| F2 | nagaya | 25 | -9.5 | 0 | 8×4.5 | 1 | irimoya | — | 4.9 | farmhands’ row house |
| F3 | kura | 20.5 | -15.5 | 0 | 4.5×3.5 | 2 | stacked | — | 5.1 |  |
| W1 | minka | -24 | 5.5 | 180 | 6×4.5 | 1 | irimoya | — | 4.15 | rest (Sleep here at the door); field house on natural ground by the dike |

**Dressing (per street/alley).** *open ground*: jizo, stonelamp, maple, tree, straw, rack, cart, drycrops, woodpile, wheel, produce, bench, bannerpole, tower · *dike*: lantern×3 · *sl*: lantern · *nl*: lantern

Edges: paddy, paddy, paddy, paddy, paddy, paddy, paddy

**Anchors.** entries [[-40,-2],[37,4],[3,24.5]]; well [-1.2,4]; fire [8.5,7.6]; poster [-33,-4.1]; bell [6.6,-22.4] rung from [3.8,-22.4]; runner [28,6.6]; burn order ["N2","E2","S1"]; rest house W1.
Held: officer (letter drops here) Duelist [0,2], Recruit [-10,0.4] patrol, Recruit [-3,-8] patrol; kneeling [[-3,2.4],[3.6,1.2]].

**Walk check.** pass — 13 houses (3 two-storey), 22 props; warnings: none.

### Sakaida  (`plan/sakaida.png`)

**Character.** Gully village split by a dry stream bed: a low west bank and a higher east bank, each a walled terrace with its own lane, joined by two plank bridges, a watchtower on the rise above.

**Streets.** The road passes south of the village; the main street (5 m) climbs north from it into the mouth of the gully and ends in a small square where the stream bed widens. From there the west lane (3 m) runs north along the low west bank and a lane runs east past the ford to the stair up the east bank. Two plank bridges (2.4 m) cross the dry bed between the two terrace lanes.

**Landmark.** The watchtower on the south-west rise above the square, with a war banner on a tall pole beside it, and the dry stream bed of white stones running through the middle of the village under the two bridges.

**Elevation.** Two terraces. West bank 5.1 m (x −20…6, z −28…4: fill up to 1 m in the north, trims the south); east bank 5.8 m (x 15…34, z −24…8: cut 0.5 m in the east, fill up to 1.4 m by the gully). Retaining walls of rough stone on the gully side of both banks (0.7 m west, 1.4 m east), on the north ends, and along the south edge of the east bank (up to 1.2 m). The dry bed (4.3 m) between them is left natural and blocked with boulders. Two plank bridges, 2.4 m wide, 9 m long, rising 0.7 m west to east. East bank stair: 4 steps, 2.4 m wide, riser .18, tread .32, from the ford lane up to the east lane. No reshaping south of the terraces.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| main | main | 5 | 28.2 | 4.74 |
| wl | lane | 3 | 33.3 | 3.41 |
| el | lane | 3 | 27.6 | 4.5 |
| sel | lane | 3 | 37 | 4 |
| br1 | lane | 2.4 | 28.5 | 2.5 |
| br2 | lane | 2.4 | 28.6 | 2.5 |
| tp | path | 2 | 19.5 | 3.71 |

| terrace | height | polygon |
|---|---|---|
| west bank | 5.1 | [[-20,-28],[6,-28],[6,4],[-20,4]] |
| east bank | 5.8 | [[15,-24],[34,-24],[34,8],[15,8]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| east bank stair | 23,10.92 | 180 | 2.4 | 6 | 1.92 | 4.8 → 5.8 |

Ramps: bridge 1 [6,-16,5.1]→[15,-16,5.8]; bridge 2 [6,-2,5.1]→[15,-2,5.8]

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| WA1 | farm | -10.6 | 0.4 | 105 | 8×6 | 1 | kayabuki | wl | 5.68 | smoke |
| WA2 | minka | -11.9 | -9.8 | 92 | 6.5×5 | 1 | irimoya | wl | 5.7 | **burns** |
| WA3 | minka | -11.5 | -20 | 79 | 7×5 | 1 | irimoya | wl | 5.7 |  |
| WB2 | nagaya | 0.9 | -9 | -90 | 8×4.5 | 1 | irimoya | — | 5.6 | **burns**; soldiers billeted here |
| WB3 | minka | 0.9 | -21.8 | -90 | 6×4.5 | 1 | irimoya | — | 5.7 |  |
| EA1 | nikai | 30.6 | -15.8 | -88 | 7×6 | 2 | stacked | el | 6.3 | headman’s house, two storeys |
| EA2 | minka | 31.1 | -6.6 | -96 | 7×5 | 1 | irimoya | el | 6.4 | smoke; rest (Sleep here at the door) |
| EA3 | farm | 29.7 | 3.2 | -99 | 8×6 | 1 | kayabuki | el | 6.2 |  |
| ER1 | minka | 18.4 | -20.6 | 90 | 5×4.5 | 1 | irimoya | — | 6.4 |  |
| ER2 | kura | 18.6 | -9 | 90 | 6×4.5 | 2 | stacked | — | 6.5 |  |
| ER3 | minka | 18.4 | 3.2 | 90 | 6×4.5 | 1 | irimoya | — | 6.4 | **burns** |
| M1 | minka | -6.4 | 27.4 | 99 | 7×5 | 1 | irimoya | main | 6.79 |  |
| M2 | smithy | -4.8 | 16.9 | 87 | 7×5.5 | 1 | irimoya | main | 6.08 | smoke; armourer, soot-black, forge smoke |
| M3 | shop | 7.3 | 25.1 | -84 | 6.5×5.5 | 2 | stacked | main | 6.18 | awning stall: crates of produce, dried crops |
| S1 | minka | 29.2 | 19.3 | 174 | 6.5×5 | 1 | irimoya | sel | 7.03 |  |
| S2 | kura | 36.4 | 19 | 173 | 4.5×5 | 2 | stacked | sel | 7.52 |  |

**Dressing (per street/alley).** *open ground*: tower, bannerpole, maple×3, banner×2, stall, produce, bench, lamppost, lantern×4 · *wl*: drycrops, barrels, wheel, lantern×2, pots · *el*: woodpile, lantern, drycrops, barrel · *sel*: crates, lantern · *main*: rack, dummy

Edges: dry stream bed, dry stream bed, dry stream bed

**Anchors.** entries [[2,32.5],[39.5,14],[-4,-26.5]]; well [4.6,7]; fire [-3.2,11.4]; poster [3.6,24]; bell [-25,10.5] rung from [-22.5,10.5]; runner [26.4,-9]; burn order ["WB2","WA2","ER3"]; rest house EA2.
Held: officer (letter drops here) Captain [1.5,7.5], Spearman [-4,4] patrol, Recruit [20,-16] patrol, Recruit [-7,-1]; kneeling [[-1,7],[2.6,6.2]].

**Walk check.** pass — 16 houses (4 two-storey), 32 props; warnings: none.

### Sugimori  (`plan/sugimori.png`)

**Character.** Cedar-ringed temple hamlet: a torii avenue steps down from the east road into a hollow, where the temple hall stands over a dark pond; the houses string along a lane on the hollow’s southern lip.

**Streets.** The east road (5 m) runs along the rim. The torii avenue (4 m) leaves it through a torii and steps down twice into the hollow to the temple court. The hamlet’s lane (4.5 m) follows the southern lip of the hollow from the road westward, with a ramp down to the temple court, a lane climbing north-west into the cedars and a lane south to the paddies.

**Landmark.** The temple hall on the hollow floor, its pond and bell frame, seen from the torii at the top of the avenue with cedars closing in all round.

**Elevation.** Three levels. Torii landing 5.2 m (x 26–34 at the road, natural); avenue 4.4 m (x 17–25, cut up to 0.4 m); temple floor 3.6 m (x −4…16, z −31…−5, cut/fill ≤0.5 m). Retaining walls: 0.8 m below the torii landing, 0.8 m below the avenue, and up to 0.8 m around the north and west of the temple floor. Stairs: torii stair 4 m wide, 5 steps; temple stair 4 m wide, 5 steps (riser .18, tread .32). South ramp 6.5 m wide from the temple court up 0.5 m to the lip lane. The pond is real water inside the court.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| road | main | 5 | 64.4 | 9.83 |
| sando | main | 4 | 23.2 | 4 |
| vl | main | 4.5 | 63.9 | 3.91 |
| wl | lane | 3 | 36.4 | 4.91 |
| sl | alley | 2.4 | 20.7 | 3 |

| terrace | height | polygon |
|---|---|---|
| torii landing | 5.2 | [[26,-14],[34,-14],[34,-6],[26,-6]] |
| avenue | 4.4 | [[17,-14],[25,-14],[25,-6],[17,-6]] |
| temple floor | 3.6 | [[-4,-31],[16,-31],[16,-5],[-4,-5]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| torii stair | 24.4,-10 | 90 | 4 | 5 | 1.6 | 4.4 → 5.2 |
| temple stair | 14.4,-10 | 90 | 4 | 5 | 1.6 | 3.6 → 4.4 |

Ramps: south ramp [7,-5,3.6]→[7,0,4.1]

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| T1 | hall | 8.5 | -25 | 0 | 10×7 | 1 | irimoya | — | 4.7 | temple hall: raised floor, deep eaves, lit inside |
| T2 | kura | -1 | -10 | 90 | 4.5×5 | 2 | stacked | — | 4.3 | temple storehouse |
| V1 | minka | 20.6 | 10.1 | 172 | 7×5 | 1 | irimoya | vl | 5.57 | smoke; rest (Sleep here at the door) |
| V2 | nagaya | 9.9 | 8.5 | 175 | 8.5×4.5 | 1 | irimoya | vl | 4.84 | **burns** |
| V3 | shop | 0 | 8 | -176 | 6.5×5.5 | 2 | stacked | vl | 4.75 | incense and candles |
| V4 | minka | -8.3 | 10.2 | -178 | 7×5 | 1 | irimoya | vl | 5.32 | **burns** |
| V5 | farm | -18.2 | 10.9 | -174 | 8×6 | 1 | kayabuki | vl | 5.28 | smoke |
| V6 | minka | -9.7 | -8.4 | -81 | 6×4.5 | 1 | irimoya | — | 5.3 |  |
| V7 | kura | -9.4 | -16.6 | -98 | 4.5×5 | 2 | stacked | — | 5.15 |  |
| W1 | minka | -21.6 | -2 | 103 | 6.5×5 | 1 | irimoya | wl | 5.74 |  |
| W2 | farm | -21.7 | -13.1 | 71 | 8×6 | 1 | kayabuki | wl | 5.59 | **burns** |
| W3 | minka | -19.2 | -22.2 | 74 | 6×4.5 | 1 | irimoya | wl | 5.42 |  |
| S1 | minka | 21.4 | 17.8 | -100 | 6.5×5 | 1 | irimoya | — | 5.61 |  |
| S2 | farm | 19.6 | 27 | -108 | 7.5×5.5 | 1 | kayabuki | — | 6.2 |  |

**Dressing (per street/alley).** *open ground*: torii×2, banner×2, stonelamp×8, bell, maple×2, bench, tree×14 · *vl*: lantern×4, barrels, drycrops, wheel, pots · *wl*: woodpile, lantern, drycrops · *sl*: straw, bucket

Edges: paddy, paddy; water: pond

**Anchors.** entries [[26.5,-33],[31,29.5],[-31.5,8],[-6.5,-29.5]]; well [-8.5,-1.5]; fire [5,-8]; poster [25,1.2]; bell [-1,-17.5] rung from [1.3,-17.5]; runner [-10,4.5]; burn order ["V2","W2","V4"]; rest house V1.
Held: officer (letter drops here) Captain [4,-1] patrol, Knife Thrower [11,-7], Duelist [-9,1] patrol, Recruit [8,3]; kneeling [[2,-11],[6,-8]].

**Walk check.** pass — 14 houses (3 two-storey), 46 props; warnings: street sando: 2 samples steeper than .36 off stairs.

### Kiso  (`plan/kiso.png`)

**Character.** Cliff-foot mill hamlet: a waterfall drops off the north cliff into a pool, its stream runs along the cliff foot past the mill wheel, and a stair cut into the rock climbs to a small shrine on a ledge above the roofs.

**Streets.** One lane (4 m) enters from the open west, runs along the valley floor at the foot of the north cliff, opens into the mill square below the falls and turns south down the valley. A 2.4 m path crosses the mill stream on a footbridge to the cliff stair; a west lane climbs toward the side valley.

**Landmark.** The waterfall on the north cliff and the mill wheel turning below it; above the roofs, the lantern-lit ledge shrine at the top of the rock stair.

**Elevation.** Shrine ledge 9.4 m cut into the north cliff (x −18…−8, z −21…−17.5; cuts 2–7 m of rock, the back stays raw cliff). Its front is a 2.6 m rough stone wall over the valley floor. Cliff stair: 15 steps, 2.2 m wide, riser .18 (last step .14), tread .32, 4.8 m run, rock both sides, lanterns at the foot. The valley floor stays natural (5.3–7.2 m, gentle). The mill stream and falls pool are water; two plank footbridges cross the stream at its natural height (6.8 and 6.4 m).

| street | kind | width | length | min clear |
|---|---|---|---|---|
| ml | main | 4 | 76.9 | 3.83 |
| sp | path | 2.4 | 8.3 | 3.5 |

| terrace | height | polygon |
|---|---|---|
| shrine ledge | 9.4 | [[-17.5,-21],[-7.5,-21],[-7.5,-15.6],[-17.5,-15.6]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| cliff stair | -12.4,-10.8 | 180 | 2.2 | 15 | 4.8 | 6.8 → 9.4 |

Bridges/decks: shrine footbridge h 6.8; mill footbridge h 6.4

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| MILL | mill | -3 | -4.6 | 0 | 7.5×4.6 | 1 | irimoya | — | 6.98 | smoke; the mill: wheel on the stream behind, chute from the pool |
| RICE | kura | 5 | -4.6 | 0 | 4.2×4.4 | 2 | stacked | — | 7 | rice store beside the falls pool |
| N1 | minka | -32.9 | -3.4 | 7 | 6×4.4 | 1 | irimoya | ml | 6.85 | smoke |
| N2 | nagaya | -24.2 | -4.3 | 3 | 8×4.4 | 1 | irimoya | ml | 6.85 | **burns** |
| N3 | kura | -17.1 | -3.9 | 3 | 4.3×4.4 | 2 | stacked | ml | 7.14 | rest (Sleep here at the door) |
| S1 | farm | -34.2 | 10.1 | -176 | 8×6 | 1 | kayabuki | ml | 7.4 | smoke |
| S2 | minka | -24.8 | 9.4 | -173 | 6.5×5 | 1 | irimoya | ml | 7.31 | **burns** |
| S3 | minka | -16.4 | 8.8 | -174 | 6.5×5 | 1 | irimoya | ml | 6.43 |  |
| S4 | nikai | -7.7 | 8.1 | -177 | 6.5×6 | 2 | stacked | ml | 6.62 | the miller’s house, two storeys |
| C1 | minka | -2.3 | 19 | 75 | 6.5×5 | 1 | irimoya | ml | 7.85 | **burns** |
| C3 | minka | 11.5 | 20.5 | -101 | 6×4.5 | 1 | irimoya | ml | 8.2 |  |
| C4 | kura | 9.6 | 27.2 | -95 | 4.5×5 | 2 | stacked | ml | 8.46 |  |

**Dressing (per street/alley).** *open ground*: wheel, drycrops, barrels, woodpile, hokora, stonelamp×2, maple×2, lantern×2, stall, produce, bench, bannerpole, tree×2 · *ml*: lantern×6, pots, drycrops, wheel, crates

Edges: paddy; water: falls pool, mill stream

**Anchors.** entries [[-39.5,4],[3,35.5]]; well [-1,7.5]; fire [-1.6,9.6]; poster [-20,4.6]; bell [-12.2,-19.7] rung from [-13,-17.6]; runner [-6,4.2]; burn order ["N2","S2","C1"]; rest house N3.
Held: officer (letter drops here) Captain [3,6], Knife Thrower [-10,2.6], Duelist [4,1.5] patrol; kneeling [[1,5.2],[-2.4,4.4]].

**Walk check.** pass — 12 houses (4 two-storey), 30 props; warnings: house S1: ground under it varies 1.59 m; house S2: ground under it varies 1.38 m.

### Hanada  (`plan/hanada.png`)

**Character.** Granary town in the blossom: a white-walled yard of five storehouses with one guarded gate beside the main street, the houses packed tight on the other side, blossom orchards all round and a watchtower on the knoll at the street’s end.

**Streets.** The main street (5 m) leaves the diagonal road and bends south to the foot of the knoll. On its east side a whitewashed wall encloses the storehouse yard; a short gate lane (2.6 m) leads to its single gate. The west side is packed wall to wall, broken once by a small square with the well, and a back lane (3 m) behind it is reached by two alleys.

**Landmark.** The storehouse yard with five tall kura and the tax-seal gate, and the watchtower on the knoll at the end of the street, seen over the blossom.

**Elevation.** One small terrace: the knoll top (6.5) flattened, a dry-stone face 1 m outside it, one stair (12 steps, 2.4 m) from the end of the main street. The rest is natural ground (4.3–4.9).

| street | kind | width | length | min clear |
|---|---|---|---|---|
| main | main | 5 | 48.6 | 4.12 |
| gate | lane | 2.6 | 8 | 4.24 |
| wl | lane | 3 | 40.5 | 5 |
| sq | lane | 2.6 | 5.4 | 5.53 |
| a2 | alley | 2.2 | 13.5 | 1.5 |

| terrace | height | polygon |
|---|---|---|
| knoll | 6.5 | [[-0.5,28.5],[8.5,28.5],[8.5,37],[-0.5,37]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| knoll stair | 3,23.66 | 0 | 2.4 | 12 | 3.84 | 4.5 → 6.5 |

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| L1 | minka | 0.3 | -22.1 | -55 | 6.5×5 | 1 | irimoya | main | 5.28 | smoke |
| L2 | shop | 3.9 | -11 | -81 | 6.5×4.5 | 2 | stacked | main | 5.2 | rice dealer: awning over sacks |
| L3 | minka | 7.6 | 1.6 | -81 | 6.5×4.5 | 1 | irimoya | main | 5.41 | **burns** |
| L4 | nikai | 8.7 | 10.5 | -81 | 6.5×5 | 2 | stacked | main | 5.08 |  |
| L5 | minka | 10 | 18.6 | -85 | 6×4.5 | 1 | irimoya | main | 5.22 |  |
| R1 | farm | -12.6 | -14 | 125 | 8×6 | 1 | kayabuki | main | 5.3 | smoke |
| R3 | nikai | -5.9 | 8 | 99 | 6.5×5.5 | 2 | stacked | main | 5.17 |  |
| R4 | minka | -5.3 | 16.8 | 95 | 6.5×5 | 1 | irimoya | main | 5.13 | **burns** |
| X1 | minka | -25.4 | -9.8 | 105 | 6.5×5 | 1 | irimoya | wl | 5.31 | rest (Sleep here at the door) |
| X2 | farm | -22.5 | -0.3 | 108 | 8×6 | 1 | kayabuki | wl | 5.22 | **burns** |
| X3 | minka | -21.1 | 9.5 | 97 | 6.5×5 | 1 | irimoya | wl | 5.45 | smoke |
| X4 | kura | -18.9 | 16.6 | 101 | 4.5×5.5 | 2 | stacked | wl | 5.26 |  |
| K1 | kura | 13.2 | -12 | 0 | 5×4.5 | 2 | stacked | — | 5.51 | storehouse, faces the yard |
| K2 | kura | 20 | -12 | 0 | 5×4.5 | 2 | stacked | — | 5.45 |  |
| K3 | kura | 27 | -5 | -90 | 5×4.5 | 2 | stacked | — | 5.45 |  |
| K4 | kura | 20 | 2.4 | 180 | 5×4.5 | 2 | stacked | — | 5.36 |  |
| K5 | kura | 13.2 | 2.4 | 180 | 5×4.5 | 2 | stacked | — | 5.42 | storehouse with the tax seal on its door |

**Dressing (per street/alley).** *open ground*: gate, lantern×2, stall, produce, bench, tower, maple×7, bannerpole · *main*: lantern×4, drycrops, wheel · *a2*: lantern · *wl*: straw, cart, lantern, drycrops

Edges: orchard, orchard, orchard

**Anchors.** entries [[-36,0.2],[3.9,-34.2],[-9,-22]]; well [-6.6,-1.6]; fire [-6.8,1.8]; poster [-6,-23.6]; bell [6.4,31.4] rung from [3.4,31.4]; runner [17,7.2]; burn order ["L3","R4","X2"]; rest house X1.
Held: officer (letter drops here) Captain [1.8,-6.4], Heavy [5,-4.7], Recruit [-0.4,2] patrol, Recruit [-3,-14] patrol; kneeling [[-4.2,-2.6],[-4.4,2.4]].

**Walk check.** pass — 17 houses (9 two-storey), 29 props; warnings: none.

### Shiori  (`plan/shiori.png`)

**Character.** Orchard village on the bluff: one curving street through persimmon and plum orchards, strings of drying fruit under every eave, and a zigzag stone stair dropping down the cliff face to a little cove quay.

**Streets.** One main street (5 m) curves up from the south-east road across the plateau and out west, past a small yard where it meets the cliff lane. A south lane (2.6 m) runs behind the south row; the cliff lane (3 m) runs north from the yard to the bluff walk along the edge, and from there the zigzag stair drops to the quay.

**Landmark.** The cliff stair: three flights of stone steps on alternating sides, each landing a shelf behind a rough stone wall with a lantern, down to a stone quay and a plank jetty in the cove. A watchtower stands on the rise to the south-west.

**Elevation.** Terraces: bluff top 6.3 (matches ground ±.4, no walls inland), first landing 4.4, second landing 2.4, cove quay 0.8. Walls: 1.9 m, 2.0 m and 1.6 m faces along the north edge of each higher terrace (2 m block, top walkable, parapet). Stairs: s1 11 steps (6.3↔4.4), s2 12 steps, s3 9 steps; all 2.2 m wide, riser .18, tread .32. Reshape: cut and fill the cliff slope into three level shelves; the quay is fill over the shallow shore (it replaces about 60 m² of water); the jetty is a plank deck on piles at 0.8.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| main | main | 5 | 74.6 | 4.03 |
| cliff | lane | 3 | 13.6 | 3.5 |
| bluff | path | 2.2 | 17.7 | 4 |
| ep | lane | 2.6 | 32.7 | 3.54 |
| sl | lane | 2.6 | 53.1 | 3.5 |
| zig | path | 2.2 | 7.5 | 5.5 |
| zag | path | 2.2 | 9 | 5.5 |
| a1 | alley | 2 | 14.6 | 1.5 |

| terrace | height | polygon |
|---|---|---|
| bluff top | 6.4 | [[-16,-12],[12,-12],[12,-7.5],[-16,-7.5]] |
| first landing | 4.4 | [[-3,-18],[14,-18],[14,-12],[-3,-12]] |
| second landing | 2.4 | [[-3,-24],[14,-24],[14,-18],[-3,-18]] |
| cove quay | 0.8 | [[-4,-30],[12,-30],[12,-24],[-4,-24]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| s1 | 2.5,-16.84 | 0 | 2.2 | 12 | 3.84 | 4.4 → 6.4 |
| s2 | 10,-22.84 | 0 | 2.2 | 12 | 3.84 | 2.4 → 4.4 |
| s3 | 2,-27.88 | 0 | 2.2 | 9 | 2.88 | 0.8 → 2.4 |

Bridges/decks: jetty h 0.8

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| N1 | minka | 27.5 | 14.4 | -36 | 6.5×5 | 1 | irimoya | main | 7.36 | smoke |
| N2 | nikai | 20.6 | 9.8 | -39 | 7×5 | 2 | stacked | main | 7.38 | fruit merchant, persimmon strings across the upper balcony |
| N4 | farm | -4.1 | -4.4 | -9 | 8×6 | 1 | kayabuki | main | 6.84 | **burns**; smoke |
| N5 | minka | -15 | -4.9 | 8 | 6.5×5 | 1 | irimoya | main | 7.57 | rest (Sleep here at the door) |
| N6 | kura | -22.7 | -3 | 8 | 4.5×5.5 | 2 | stacked | main | 7.94 | fruit store |
| N7 | minka | -30.4 | -2 | 22 | 6.5×5 | 1 | irimoya | main | 8.08 |  |
| S1 | shop | 19.7 | 25.6 | 141 | 6.5×5.5 | 2 | stacked | main | 6.9 | awning stall of fruit and pickles |
| S2 | minka | 12.5 | 21.9 | 138 | 6.5×5 | 1 | irimoya | main | 7.34 | **burns** |
| S3 | nagaya | -10.7 | 9.1 | -172 | 9×4.5 | 1 | irimoya | main | 6.71 | pickers’ row house |
| S4 | minka | -20.7 | 11.3 | -169 | 6.5×5 | 1 | irimoya | main | 6.87 | smoke |
| L0 | farm | -27.6 | 24.7 | 177 | 7.5×5.5 | 1 | kayabuki | sl | 8.1 |  |
| L1 | minka | -18.9 | 25.8 | 177 | 6.5×5 | 1 | irimoya | sl | 7.88 |  |
| L2 | farm | -9.7 | 25.2 | -178 | 7.5×5.5 | 1 | kayabuki | sl | 7.56 | **burns** |
| L3 | minka | -0.6 | 25.3 | -174 | 6×4.5 | 1 | irimoya | sl | 7.74 |  |
| E1 | minka | 7.1 | -2.9 | 151 | 6.5×5 | 1 | irimoya | ep | 7.37 | smoke |
| E2 | nikai | 17.2 | -0.6 | 169 | 7×4.5 | 2 | stacked | ep | 7.23 | headman’s house on the bluff, two storeys, balcony over the cove |
| E4 | farm | 27.3 | 0.6 | 178 | 7×5.5 | 1 | kayabuki | ep | 6.75 | **burns** |

**Dressing (per street/alley).** *main*: drycrops×7, lantern×5 · *open ground*: produce×2, wheel, bench, pots, lantern×3, maple×4, stonelamp, boat×2, tower, bannerpole · *sl*: barrels, lantern, woodpile · *a1*: laundry, pots

Edges: persimmon orchard, plum orchard, persimmon orchard

**Anchors.** entries [[29.5,25.5],[-35.5,8],[5,-39.5],[33.5,-5]]; well [0,8.2]; fire [-3,6.6]; poster [14.5,10]; bell [9,-27.6] rung from [6.4,-27.6]; runner [-22,19.2]; burn order ["N4","S2","L2"]; rest house N5.
Held: officer (letter drops here) Captain [-2,4.6] patrol, Heavy [8,8], Duelist [-9,-9.6] patrol, Spearman [2,-4] patrol; kneeling [[1.6,10.2],[-3.5,9.6]].

**Walk check.** pass — 17 houses (4 two-storey), 37 props; warnings: house L0: ground under it varies 1.71 m.

### Isohama  (`plan/isohama.png`)

**Character.** Hill fishing village stacked on a headland: three level stone shelves held by rough retaining walls, each with one lane of south-facing houses, joined by narrow stone stairs that zigzag up to a lookout with a watchtower over two seas.

**Streets.** The coast road (5 m) runs along the foot of the headland. Above it three level shelves step up the slope, each with one lane and one row of houses facing south over the road and the sea: the road shelf (houses open onto the road), the middle shelf lane (2.4 m) and the upper shelf lane (2.2 m). Two stair alleys climb from the road to the middle shelf, one more to the upper shelf, and a short flight east to the lookout.

**Landmark.** The lookout on the crown of the headland: watchtower, a tall banner pole, a small shrine to the drowned and the village bell, all seen from the road down below. Every flight of steps has a lantern at its top and foot, so at night the climbing line of lights is the village’s silhouette.

**Elevation.** Shelves: T0 shore shelf 3.3 (fill on the seaward side of the road for the two sheds, low wall to the south), T1 road shelf 3.6, T2 middle shelf 5.0, T3 upper shelf 6.0, T4 lookout 7.0. Rough stone retaining walls: 1.4 m between T1 and T2 (along z 13.5–14.5), 1.0 m between T2 and T3 (z 1–2), 1.0 m to the lookout (x 15–16). Stairs: s1 and s1w 8 steps each (3.6→5.0), s2 6 steps, s3 6 steps; 2 m wide, riser .18, tread .32, a lantern post at each end. Reshape: cut the slope into the four flat shelves (cut up to 1.0 m at the back of each shelf, fill up to .6 m at the front); where a shelf is cut into higher natural ground at its ends, face the cut with the same rough wall. The road stays on natural ground.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| road | main | 5 | 84.7 | 4.41 |
| l2 | lane | 2.4 | 50 | 3 |
| l3 | lane | 2.2 | 28.5 | 2.5 |
| c1 | alley | 2 | 9.3 | 2.5 |
| cw | alley | 2 | 9.3 | 2.5 |
| c2 | alley | 2 | 9.5 | 3.12 |

| terrace | height | polygon |
|---|---|---|
| T0 shore shelf | 3.3 | [[-22,27.6],[-5,27.6],[-5,35],[-22,35]] |
| T1 road shelf | 3.6 | [[-27,14.5],[15,14.5],[15,21.5],[-27,21.5]] |
| T2 middle shelf | 5 | [[-26,2],[26,2],[26,13.5],[-26,13.5]] |
| T3 upper shelf | 6 | [[-16,-9],[16,-9],[16,1],[-16,1]] |
| T4 lookout | 7 | [[16,-10],[32,-10],[32,1.5],[16,1.5]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| s1 | -1.5,17.06 | 180 | 2 | 8 | 2.56 | 3.6 → 5 |
| s1w | -11.1,17.06 | 180 | 2 | 8 | 2.56 | 3.6 → 5 |
| s2 | -0.5,3.92 | 180 | 2 | 6 | 1.92 | 5 → 6 |
| s3 | 13.08,-0.3 | 90 | 2 | 6 | 1.92 | 6 → 7 |

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| A1 | minka | -23.8 | 17 | 2 | 6×4.5 | 1 | irimoya | — | 4.2 | **burns**; smoke |
| A2 | nagaya | -16.3 | 17.3 | -2 | 6×4.5 | 1 | irimoya | — | 4.1 | net-menders’ row |
| A3 | minka | -6 | 16.9 | 3 | 6×4.5 | 1 | irimoya | — | 5.02 | rest (Sleep here at the door); spare room for the traveller (Sleep here) |
| A4 | shop | 3.5 | 18 | 0 | 6×4.5 | 2 | stacked | — | 3.9 | fish and salt stall, awning over the road, crates of dried fish |
| A5 | nikai | 11 | 17.8 | -5 | 6×4.5 | 2 | stacked | — | 4.1 | smoke |
| B1 | farm | -22 | 5.2 | -2 | 6.5×5 | 1 | kayabuki | — | 5.4 |  |
| B2 | minka | -13.4 | 5.8 | 2 | 6.5×5 | 1 | irimoya | — | 5.6 | **burns** |
| B3 | nikai | -5.4 | 5 | 0 | 6.5×5 | 2 | stacked | — | 5.5 | smoke |
| B4 | minka | 5 | 6 | -3 | 6.5×5 | 1 | irimoya | — | 5.6 |  |
| B5 | kura | 12.8 | 5.3 | 5 | 5×5 | 2 | stacked | — | 5.7 | salt store |
| C1 | minka | -12.2 | -6 | 3 | 6.5×4.5 | 1 | irimoya | — | 6.6 | smoke |
| C2 | minka | -4.6 | -5.5 | -2 | 5.5×4.5 | 1 | irimoya | — | 6.6 | **burns** |
| C3 | nikai | 2.6 | -6.1 | 0 | 5.5×4.5 | 2 | stacked | — | 6.5 | net loft, drying nets from the balcony |
| C4 | minka | 9.6 | -5.6 | -5 | 5.5×4.5 | 1 | irimoya | — | 6.6 |  |
| S1 | boathouse | -17.5 | 31.2 | 180 | 6×6 | 1 | irimoya | — | 3.5 | net shed |
| S2 | minka | -9 | 31.8 | 180 | 6×5 | 1 | irimoya | — | 3.9 |  |
| D1 | shrine | 27.5 | -4.5 | -90 | 4×4 | 1 | irimoya | — | 8.1 | shrine to the drowned, faces the stair |

**Dressing (per street/alley).** *open ground*: tower, bannerpole, maple×3, stonelamp, bench, lantern×7 · *road*: barrel, produce, bench, lantern×4, netrack · *l2*: fishrack, pots, drycrops, lantern×2 · *l3*: pots, drycrops, lantern, bench

**Anchors.** entries [[-41,26],[41,17.3]]; well [21.5,6.2]; fire [18.6,9.2]; poster [-25,22.6]; bell [27.5,0] rung from [25,0]; runner [-20,25.2]; burn order ["A1","B2","C2"]; rest house A3.
Held: officer (letter drops here) Captain [2,11.5] patrol, Spearman [-8,23] patrol, Duelist [8,-0.3], Knife Thrower [-11,-0.3]; kneeling [[19.4,5.4],[23.6,9.2]].

**Walk check.** pass — 17 houses (5 two-storey), 34 props; warnings: street c1: 2 samples steeper than .36 off stairs; street cw: 1 samples steeper than .36 off stairs; street c2: 1 samples steeper than .36 off stairs.

### Shirane  (`plan/shirane.png`)

**Character.** Snowbound stepped village: one broad stone-stepped street climbs straight up the slope through three walled terraces to the mountain hall at the top, heavy thatched houses on both sides, firewood stacked to the eaves against the cold.

**Streets.** One stepped main street (4 m) runs straight up the slope from the south road to the mountain hall; each terrace wall is crossed by a full-width flight. On the two lower terraces a cross lane (2.4 m) runs east–west across the street, lined with houses on its uphill and downhill sides, and leaves the village at its east end onto open slope.

**Landmark.** The mountain hall at the top of the street, its deep-eaved roof seen from the whole village; the stone lanterns pair off up the steps toward it. A watchtower stands at the west corner of the upper terrace against the ridge.

**Elevation.** Terraces: L lower 5.2, M middle 6.8, U upper 8.4. Retaining walls 1.6 m (L→M along z 6–7, M→U along z -8 to -7), rough stone, walkable 1 m tops with a parapet. Stairs: sL and sM, 9 steps each, 4 m wide (full street width), riser .18, tread .32, stone lanterns at foot and head. Reshape: cut-and-fill each terrace flat (L: fill up to .4 at the south, cut .8 at the north; M: cut up to .9 at the north-east; U: cut up to 1.6 at the north, the back faced with the same wall). The west ridge (x < -20) stays natural and steep: snow fences close the west ends.

| street | kind | width | length | min clear |
|---|---|---|---|---|
| climb | main | 4 | 36 | 4 |
| ll | lane | 2.4 | 45.5 | 3 |
| ml | lane | 2.4 | 45.5 | 2.5 |

| terrace | height | polygon |
|---|---|---|
| L lower | 5.2 | [[-18,6],[30,6],[30,22],[-18,22]] |
| M middle | 6.8 | [[-18,-8],[30,-8],[30,6],[-18,6]] |
| U upper | 8.4 | [[-16,-21],[26,-21],[26,-8],[-16,-8]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| sL | 4,9.88 | 180 | 4 | 9 | 2.88 | 5.2 → 6.8 |
| sM | 4,-4.12 | 180 | 4 | 9 | 2.88 | 6.8 → 8.4 |

Ramps: street foot [4,20.5,5.2]→[4,25.5,4.8]

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| LW1 | minka | -2.7 | 19.1 | 93 | 5.5×5 | 1 | irimoya | — | 5.8 | smoke |
| LW2 | nikai | -2.3 | 9.9 | 90 | 5.5×5 | 2 | stacked | — | 5.7 | rest (Sleep here at the door); inn for the pass, two storeys, red lantern |
| LE1 | farm | 9.85 | 19 | -90 | 5.5×5.5 | 1 | kayabuki | — | 5.6 | smoke; big thatched farmhouse, stable under the same roof |
| LN1 | minka | -11 | 9.4 | 0 | 6×4.5 | 1 | irimoya | — | 5.8 | **burns** |
| LS1 | farm | -11 | 20 | 180 | 6.5×4 | 1 | kayabuki | — | 5.6 |  |
| LN2 | minka | 17 | 9.4 | 3 | 6×4.5 | 1 | irimoya | — | 5.8 | smoke |
| LN3 | kura | 24.3 | 9.4 | 0 | 4.5×4.5 | 2 | stacked | — | 5.9 | rice store |
| LS2 | minka | 18 | 20 | 182 | 6×4 | 1 | irimoya | — | 5.82 | **burns** |
| LS3 | nagaya | 25.8 | 20 | 180 | 6.5×4 | 1 | irimoya | — | 6.41 | woodcutters’ row |
| MW1 | nikai | -2.3 | 0.3 | 90 | 7×5 | 2 | stacked | — | 7.3 | smoke |
| ME1 | minka | 10.7 | 0.3 | -93 | 7×5 | 1 | irimoya | — | 7.4 |  |
| MS1 | minka | -10.5 | 0.2 | 180 | 6×5 | 1 | irimoya | — | 7.4 | **burns** |
| MS3 | farm | 19 | 0.3 | 178 | 6.5×5 | 1 | kayabuki | — | 7.2 |  |
| MS4 | minka | 26.8 | 0.4 | 183 | 5×4.5 | 1 | irimoya | — | 7.4 |  |
| U1 | hall | 4 | -16.5 | 0 | 9×5 | 1 | irimoya | — | 9.5 | mountain hall, deep eaves, bell beside it, head of the stepped street |
| UW | farm | -8 | -16 | 2 | 7×5 | 1 | kayabuki | — | 8.8 | smoke |
| UE | minka | 17 | -16 | -3 | 6.5×5 | 1 | irimoya | — | 9 |  |

**Dressing (per street/alley).** *climb*: woodpile×4 · *open ground*: stonelamp×8, bench, pots, tower, bannerpole · *ll*: woodpile, drycrops, lantern×2, wheel · *ml*: woodpile, drycrops, lantern×2, cart

**Anchors.** entries [[4,25.5],[29.4,14],[29.4,-5.5]]; well [9.6,10.4]; fire [12.5,-9.5]; poster [2.4,24]; bell [-6,-9.6] rung from [-3.4,-9.6]; runner [20,14.8]; burn order ["LN1","LS2","MS1"]; rest house LW2.
Held: officer (letter drops here) Captain [4,12] patrol, Knife Thrower [10,14.8] patrol, Spearman [-9,-5.5] patrol, Duelist [4,-10]; kneeling [[7.6,11.6],[12,7.8]].

**Walk check.** pass — 17 houses (3 two-storey), 29 props; warnings: street climb: 2 samples steeper than .36 off stairs.

### Okuyuki  (`plan/okuyuki.png`)

**Character.** Lantern stair village on the lakeshore: four long terraces step up from a quay of boathouses, every house turned to the lake, and one lantern-lit stair winds up through them in three dog-legs to a red lantern gate on the top terrace where the Lamp Road begins.

**Streets.** Four long lanes run east–west along the terraces, one per level, every house turned north to the lake. The lantern stair links them in three short flights, each one block further east, so the lit path zigzags up the hill: quay → lower lane at the west, lower → middle in the middle of the village, middle → upper toward the east. The top lane runs out east through the lantern gate onto the Lamp Road; the quay runs out west along the shore toward Snowfield.

**Landmark.** The lantern stair and the red lantern gate at the top. Lamp posts stand at the foot and head of every flight, paper lanterns under every eave along the way; from the ice the village is a zigzag line of light ending in a red gate.

**Elevation.** Terraces: T1 quay 1.2, T2 lower 2.6, T3 middle 4.2, T4 upper 5.6. Retaining walls of rough stone: 1.4 m (T1/T2 along z -17 to -16), 1.6 m (T2/T3, z -6 to -5), 1.4 m (T3/T4, z 5 to 6); 1 m walkable tops with a parapet except at the stair heads. Stairs: s1 8 steps, s2 9 steps, s3 8 steps, 2 m wide, riser .18, tread .32. Reshape: cut-and-fill into four level bands (the west ends of T3 and T4 are fill up to 1.5 m, faced with the same wall; the east ends cut up to 1.5 m into the slope); a short ramp brings the quay down to the shore at the west. East of x 26 and south of z 15 the ground stays natural (steep above z 16).

| street | kind | width | length | min clear |
|---|---|---|---|---|
| quay | lane | 3 | 59 | 3 |
| l2 | lane | 2.4 | 56 | 3.5 |
| l3 | lane | 2.4 | 46 | 2.5 |
| l4 | lane | 2.4 | 35 | 2.5 |
| st1 | alley | 2 | 5.5 | 2 |
| st2 | alley | 2 | 8.6 | 2 |
| st3 | alley | 2 | 8.2 | 2 |

| terrace | height | polygon |
|---|---|---|
| T1 quay | 1.2 | [[-30,-22.5],[26,-22.5],[26,-16],[-30,-16]] |
| T2 lower | 2.6 | [[-30,-16],[26,-16],[26,-5],[-30,-5]] |
| T3 middle | 4.2 | [[-20,-5],[26,-5],[26,6],[-20,6]] |
| T4 upper | 5.6 | [[-6,6],[26,6],[26,15.2],[-6,15.2]] |

| stair | foot | dir° | width | steps | run | from → to |
|---|---|---|---|---|---|---|
| s1 | -10,-19.56 | 0 | 2 | 8 | 2.56 | 1.2 → 2.6 |
| s2 | 4,-8.88 | 0 | 2 | 9 | 2.88 | 2.6 → 4.2 |
| s3 | 16,2.44 | 0 | 2 | 8 | 2.56 | 4.2 → 5.6 |

Ramps: west shore [-30,-19.5,1.2]→[-36,-19.5,0.6]; middle lane east [26,-2.8,4.2]→[31,-2.8,4.8]; Lamp Road foot [26,7.8,5.6]→[29.5,7.8,5.55]

| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| BH1 | boathouse | -22 | -25.5 | 0 | 6×6 | 1 | irimoya | — | 1.4 | boathouse on piles, ice sledges inside |
| BH2 | boathouse | -2 | -25.8 | 4 | 6.5×6.5 | 1 | irimoya | — | 1.4 | boathouse on piles |
| BH3 | boathouse | 15 | -25.6 | -3 | 6×6 | 1 | irimoya | — | 1.61 | net shed on piles |
| A1 | minka | -24 | -8.3 | 182 | 6.5×4.5 | 1 | irimoya | — | 3.2 | smoke |
| A2 | minka | -16.3 | -8.4 | 177 | 5.5×4.5 | 1 | irimoya | — | 3.2 | **burns** |
| A3 | nagaya | -8.7 | -8.3 | 180 | 6.5×4.5 | 1 | irimoya | — | 3.1 | ice-fishers’ row |
| A4 | minka | -1 | -8.5 | 183 | 5.5×4.5 | 1 | irimoya | — | 3.2 | smoke |
| A5 | nikai | 10 | -8.3 | 180 | 6.5×4.5 | 2 | stacked | — | 3.1 | lamp-oil seller, paper lanterns hung across the upper floor |
| A6 | minka | 17.6 | -8.4 | 178 | 6×4.5 | 1 | irimoya | — | 3.2 | **burns** |
| A7 | kura | 23.5 | -8.3 | 180 | 4×4.5 | 2 | stacked | — | 3.3 | oil store |
| B1 | farm | -16.8 | 2.6 | 180 | 6×4.5 | 1 | kayabuki | — | 4.6 | smoke |
| B2 | minka | -9 | 2.6 | 180 | 6×4.5 | 1 | irimoya | — | 4.8 |  |
| B3 | minka | -1 | 2.5 | 180 | 6×4.5 | 1 | irimoya | — | 4.8 | **burns** |
| B4 | nikai | 7 | 2.6 | 178 | 6.5×4.5 | 2 | stacked | — | 4.7 | smoke |
| B5 | minka | 21.6 | 2.6 | 183 | 6×4.5 | 1 | irimoya | — | 4.8 | lantern maker |
| C1 | minka | -2.6 | 13 | 182 | 6×4 | 1 | irimoya | — | 6.2 | smoke |
| C2 | nikai | 5.5 | 13 | 180 | 6.5×4 | 2 | stacked | — | 6.1 | rest (Sleep here at the door); inn at the head of the Lamp Road (Sleep here) |
| C3 | minka | 13.4 | 13 | 177 | 5.5×4 | 1 | irimoya | — | 6.2 |  |

**Dressing (per street/alley).** *open ground*: lamppost×9, torii, lantern×2, bannerpole, maple, tower · *quay*: boat, netrack, barrels, bench, lantern×3 · *l2*: woodpile, drycrops, pots, lantern×4 · *l3*: barrel, lantern×3 · *l4*: woodpile, lantern×3

**Anchors.** entries [[-35.5,-19.5],[28.5,7.8],[30.5,-2.8]]; well [20.2,12.4]; fire [24.2,12.6]; poster [24.4,5.2]; bell [-18,-2.8] rung from [-15.6,-2.8]; runner [-20,-13.8]; burn order ["A2","B3","A6"]; rest house C2.
Held: officer (letter drops here) Captain [3,7.8] patrol, Heavy [-7,-2.8], Knife Thrower [11,-2.8], Spearman [-9,-13.8] patrol; kneeling [[19,10.2],[23,10.4]].

**Walk check.** pass — 18 houses (4 two-storey), 40 props; warnings: street quay: 1 samples steeper than .36 off stairs; street l2: 1 samples steeper than .36 off stairs; street st1: 1 samples steeper than .36 off stairs; street st2: 1 samples steeper than .36 off stairs; street st3: 1 samples steeper than .36 off stairs; house BH1: ground under it varies 3.16 m; house BH2: ground under it varies 2.05 m.
