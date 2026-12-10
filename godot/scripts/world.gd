extends Node2D
## First Godot vertical-slice scene. Floor art is temporary blockout.

const TILE_W := 96.0
const TILE_H := 48.0
const WORLD_RADIUS := 18
const PLAYER_SCENE := preload("res://scenes/player.tscn")

var player: CharacterBody2D

func _ready() -> void:
	RenderingServer.set_default_clear_color(Color("#27352e"))
	player = PLAYER_SCENE.instantiate()
	add_child(player)
	player.position = Vector2.ZERO
	queue_redraw()

func world_to_screen(world: Vector2) -> Vector2:
	return Vector2((world.x - world.y) * TILE_W * 0.5, (world.x + world.y) * TILE_H * 0.5)

func _draw() -> void:
	for x in range(-WORLD_RADIUS, WORLD_RADIUS):
		for y in range(-WORLD_RADIUS, WORLD_RADIUS):
			var center := world_to_screen(Vector2(x, y))
			var points := PackedVector2Array([
				center + Vector2(0, -TILE_H * 0.5),
				center + Vector2(TILE_W * 0.5, 0),
				center + Vector2(0, TILE_H * 0.5),
				center + Vector2(-TILE_W * 0.5, 0)
			])
			var color := Color("#59604f") if (x + y) % 2 == 0 else Color("#515949")
			draw_colored_polygon(points, color)
			draw_polyline(PackedVector2Array([points[0], points[1], points[2], points[3], points[0]]), Color("#737967"), 1.0)
	_draw_road(Vector2(-7, -1), Vector2(7, 1), Color("#414542"))
	_draw_road(Vector2(-1, -7), Vector2(1, 7), Color("#414542"))

func _draw_road(start: Vector2, finish: Vector2, color: Color) -> void:
	var a := world_to_screen(start)
	var b := world_to_screen(finish)
	draw_line(a, b, color, 42.0, true)
	draw_line(a, b, Color("#b39c52"), 2.0, true)
