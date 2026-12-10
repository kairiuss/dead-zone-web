extends CharacterBody2D
## Isometric player controller. Visual art will be supplied by an animated Sprite2D atlas.

@export var move_speed := 230.0
var touch_vector := Vector2.ZERO
var _touch_origin := Vector2.ZERO
var _touch_active := false

func _physics_process(_delta: float) -> void:
	var input_vector := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	var screen_direction := Vector2(input_vector.x - input_vector.y, (input_vector.x + input_vector.y) * 0.5)
	if touch_vector.length() > 0.08:
		screen_direction = touch_vector
	velocity = screen_direction.normalized() * move_speed
	move_and_slide()
	queue_redraw()

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed and event.position.x < get_viewport_rect().size.x * 0.45:
			_touch_active = true
			_touch_origin = event.position
		elif not event.pressed:
			_touch_active = false
			touch_vector = Vector2.ZERO
	elif event is InputEventScreenDrag and _touch_active:
		var delta := event.position - _touch_origin
		touch_vector = (delta / 90.0).limit_length(1.0)

func _draw() -> void:
	# Debug silhouette only. Replace with 8-direction sprite animation before art acceptance.
	draw_circle(Vector2(0, 15), 10.0, Color("#111813"))
	draw_circle(Vector2.ZERO, 10.0, Color("#d2b28a"))
	draw_colored_polygon(PackedVector2Array([Vector2(-11, 12), Vector2(-9, 1), Vector2(-6, -5), Vector2(6, -5), Vector2(10, 2), Vector2(11, 12)]), Color("#596f55"))
	draw_line(Vector2(-7, 5), Vector2(-15, 17), Color("#b7a17d"), 4.0)
	draw_line(Vector2(7, 5), Vector2(14, 16), Color("#b7a17d"), 4.0)
