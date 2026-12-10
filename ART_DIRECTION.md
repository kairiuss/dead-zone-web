# DEAD ZONE — Art Direction & Environment Standard

## Visual target
Use the user-provided Project Zomboid reference as the quality benchmark: a richly layered, readable isometric survival world. This is a reference for density, material richness, environmental storytelling, and scene depth—not an instruction to copy its proprietary art.

## Non-negotiable visual principles
1. No repeated placeholder houses, identical roof silhouettes, or generic "abandoned building" labels.
2. No text labels floating over every structure. Location names belong in the HUD/minimap and appear contextually only when the player approaches a landmark.
3. Every street block must have a coherent footprint, road frontage, sidewalk, entrances, and navigable open space.
4. Buildings need readable facades: material variation, floor divisions, windows, doors, shutters, balconies, signs, awnings, roof equipment, damage, and occlusion.
5. Environmental storytelling should be authored in clusters: abandoned vehicles, trash, barricades, weeds, streetlights, utility poles, benches, dumpsters, broken glass, blood trails, and survivor traces.
6. Human and infected characters need multi-frame directional sprites, readable silhouettes, clothing variation, and attack/walk/idle states.
7. Lighting and shadows must ground all objects consistently; avoid flat shapes and random decoration.

## Art style
- Isometric 2:1 world projection, fixed camera angle.
- Semi-realistic hand-painted / detailed pixel-art hybrid, with textured surfaces and controlled palette.
- Muted Salvadoran tropical urban palette: faded stucco, painted concrete, brick, corrugated metal, oxidized steel, dusty asphalt, tropical vegetation, sun-bleached signage.
- Apocalyptic state should be layered over recognizable real-world architecture, not replace it with generic ruins.
- Target a stable mobile frame rate; use atlases, sprite batching, level-of-detail, and chunk streaming.

## San Salvador — first environment slice
Build a polished vertical slice around Plaza Gerardo Barrios and BINAES before expanding:
- Plaza Gerardo Barrios: paving pattern, benches, lamps, trees/planters, statue/plinth, debris, damaged public fixtures.
- BINAES: distinctive modern facade, glass, steel, facade lighting, entrance plaza and steps; preserve its recognizable silhouette.
- Cathedral / Palacio Nacional: distinct landmark silhouettes and facade material sets.
- Surrounding blocks: individual parcel footprints and frontage widths; no procedurally repeated identical houses.
- Streets: asphalt, curb, sidewalk slabs, crosswalks, lane markings, storm drains, manholes, street signs, poles, cables and intersections.
- Add alleys, storefronts, market frontage and service entrances as separate navigable spaces.

## Asset production pipeline
1. Create a consistent tile/sprite specification and palette.
2. Produce original, transparent PNG sprite sheets / atlases for:
   - ground tiles (asphalt, sidewalks, plaza paving, dirt, grass, rubble)
   - road markings and street furniture
   - building facade modules by material and architectural type
   - complete landmark buildings and roof modules
   - vegetation, debris, vehicles and barricades
   - player and infected directional animation sets
3. Import atlases into the game and render them with a camera/occlusion system.
4. Replace placeholder polygons incrementally; never leave placeholder geometry mixed into the final visible area.
5. Validate the same camera scale, lighting, and density on an iPhone-sized viewport.

## Acceptance criteria for each slice
- A screenshot at actual iPhone landscape resolution reads as a believable street scene at first glance.
- At least three visually distinct building types are visible; no copy-paste roof repetition.
- Road, curb, sidewalk, building frontage and entrances are immediately legible.
- Landmark identity is recognizable without giant floating labels.
- Props are placed intentionally and do not obscure navigation or player readability.
- Player and infected sprites have recognizable anatomy and consistent shadows.
- The minimap, world geometry, and collision/navigation data use the same coordinates.
- No claim of completion until the slice is tested in Safari on device.

## Technical migration
The current Canvas primitive renderer is suitable only for a prototype and cannot reach the target quality by adding more polygons. Move to an atlas/sprite-based renderer (or a 2D engine such as Godot) with:
- tilemap/chunk world rendering
- sprite atlases and animation states
- y-sorted depth/occlusion
- polygon collision and pathfinding
- persistent world coordinates and streamed chunks
- mobile memory/performance budgets

## Scope discipline
Do not expand the map radius until the first block is visually polished, navigable, and tested. The first deliverable is a vertical slice, not a larger low-detail map.
