# DEAD ZONE — Godot 4 migration

Open this folder (the one containing `project.godot`) in Godot 4.3 or newer, then run the main scene.

## Current status
- Project skeleton, main scene, player scene and scripts created.
- Centralized isometric projection helper.
- CharacterBody2D controller with keyboard and basic left-side touch-drag input.
- Camera2D follows the player.
- Ground, road cross and survivor silhouette are debug blockout only—not final art.
- No iOS/web export, authored art atlases, collision map or device test has been completed.

## Planned architecture
- `scenes/`: world, player, buildings, infected and interactables.
- `scripts/`: movement, projection, interaction and survival systems.
- `assets/`: original environment atlases, character animations and audio.
- Geometry, collision and navigation will share world coordinates.
- First polished playable slice: Plaza Gerardo Barrios / BINAES.

## Platform notes
Native iOS export requires Godot export templates and an Xcode/macOS signing workflow. Web export can be tested separately, but Safari performance and input must be validated on a real iPhone before support is claimed.
