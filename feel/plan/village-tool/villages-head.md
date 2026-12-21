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
