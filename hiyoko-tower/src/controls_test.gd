extends SceneTree
func _initialize():
	call_deferred("run")
func run():
	var g = load("res://Main.tscn").instantiate()
	root.add_child(g)
	g.hub()
	g.hero.position = g.HUB + g.points[2]
	g.layout()
	assert(g.orbit_btn.visible)
	g.tap(g.orbit_btn.get_rect().get_center())
	assert(g.orbit and g.pads.size() == 37)
	g.layout()
	var finger = InputEventScreenTouch.new()
	finger.index = 2
	finger.pressed = true
	finger.position = g.jump_btn.get_rect().get_center()
	g._input(finger)
	assert(g.jump > 0 and g.look == -1)
	var drag = InputEventScreenDrag.new()
	drag.index = 2
	drag.position = Vector2(800,300)
	g._input(drag)
	assert(g.auto)
	finger.index = 1
	finger.position = root.get_visible_rect().size * Vector2(0.65,0.4)
	g._input(finger)
	drag.index = 1
	drag.position = finger.position + Vector2(3,0)
	g._input(drag)
	assert(g.auto)
	drag.position += Vector2(500,300)
	g._input(drag)
	assert(not g.auto)
	var before = g.yaw
	g.follow_view(1.0/60,g.hero.position)
	assert(abs(g.yaw-before)<0.044 and g.yaw != before)
	g.hub()
	g.enter_course(false)
	assert(not g.orbit and g.pads.size() == 37)
	print("PASS touch, camera and course switching")
	quit()
