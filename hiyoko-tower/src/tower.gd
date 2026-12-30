extends Node3D

const LAST = 36
const STEP = TAU / 18
const PINK = "ff6898"
const CREAM = "fff4da"
const BROWN = "804135"
const MINT = "43d7bc"
const PALETTE = [PINK, "ffb440", MINT, "b28aff", "65c8fa"]
var rig = FileAccess.get_file_as_bytes("res://chick.bin")
var pads = []
var poles = []
var icing = []
var mats = {}
var parts = {}
var hero = CharacterBody3D.new()
var chick
var camera = Camera3D.new()
var shadow
var clock = 0.0
var stage = 0
var best = 0
var mode = "start"
var orbit = false
var orbit_btn
var drag_start = Vector2.ZERO
var dragging = false
var target_yaw = 0.0
var target_pitch = 0.47
var boom = 6.35
var yaw = 0.0
var pitch = 0.47
var auto = true
var jump = 0.0
var grace = 0.0
var force = Vector3.ZERO
var cooldown = 0.0
var ui = CanvasLayer.new()
var title
var info
var tip
var timer
var font
var touch = -1
var look = -1
var origin = Vector2.ZERO
var stick = Vector2.ZERO
var test = OS.get_cmdline_user_args().has("test")
var test_next = 0
var stand = Node3D.new()

func mat(color):
	if not mats.has(color):
		var m = StandardMaterial3D.new()
		m.albedo_color = Color(color)
		m.roughness = 0.64
		if color in ["db844a", "c49379", "ff9e73", "ff97a2", "c47952", "804135", "ffb067", "ffd4dc", "ffe9d5", "b92433", "6f442c", "9651a0"]:
			m.uv1_triplanar = true
			m.uv1_world_triplanar = true
			m.uv1_scale = Vector3.ONE * 0.42
			m.albedo_texture = load("res://Rough.jpg")
			m.albedo_color = Color(color).lightened(0.08)
			m.normal_enabled = true
			m.normal_texture = load("res://nor_gl.jpg")
			m.normal_scale = 0.23
		mats[color] = m
	return mats[color]

func mesh(parent, shape, pos, col):
	var v = MeshInstance3D.new()
	v.mesh = shape
	v.material_override = mat(col)
	parent.add_child(v)
	v.position = pos
	return v

func ball(parent, pos, size, col):
	var s = SphereMesh.new()
	s.radial_segments = 8 if size.length() < 0.68 else 16
	s.rings = 4 if size.length() < 0.68 else 9
	var v = mesh(parent, s, pos, col)
	v.scale = size
	return v

func cyl(parent, pos, r, h, col):
	var s = CylinderMesh.new()
	s.top_radius = r
	s.bottom_radius = r
	s.height = h
	s.radial_segments = 12 if r < 0.5 else 36
	return mesh(parent, s, pos, col)

func box(parent, pos, size, col):
	var s = BoxMesh.new()
	s.size = size
	return mesh(parent, s, pos, col)

func solid(parent, shape, pos):
	var v = CollisionShape3D.new()
	v.shape = shape
	parent.add_child(v)
	v.position = pos
	return v


func unpack(n, parent):
	var obj
	if n.has("ball"):
		obj = ball(parent, Vector3.ZERO, Vector3.ONE, n.color)
	elif n.has("count"):
		var arr = []
		arr.resize(Mesh.ARRAY_MAX)
		var k = int(n.count)
		var off = int(n.offset)
		for i in 2:
			var floats = rig.slice(off, off + k * 12).to_float32_array()
			off += k * 12
			var points = PackedVector3Array()
			for j in range(0, k * 3, 3):
				points.append(Vector3(floats[j], floats[j + 1], floats[j + 2]))
			arr[i] = points
		var m = mat(n.color).duplicate()
		m.cull_mode = BaseMaterial3D.CULL_DISABLED
		if n.has("fur"): m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		if n.has("fur"):
			var cols = PackedColorArray()
			for j in k:
				cols.append(Color8(rig[off], rig[off + 1], rig[off + 2]))
				off += 4
			arr[Mesh.ARRAY_COLOR] = cols
			m.albedo_color = Color("ffde91")
			m.vertex_color_use_as_albedo = true
		var a = ArrayMesh.new()
		a.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		obj = mesh(parent, a, Vector3.ZERO, n.color)
		obj.material_override = m
		if n.color == "fff3f1": shells.append(obj)
	else:
		obj = Node3D.new()
		parent.add_child(obj)
	if n.has("fur") or n.get("color", "") in ["ffe175", "ffe783", "ffdf65"]:
		var down = ShaderMaterial.new()
		down.shader = load("res://down.gdshader")
		down.set_shader_parameter("fuzz", 1.0 if n.has("fur") else 0.0)
		obj.material_override = down
	obj.position = Vector3(n.p[0], n.p[1], n.p[2])
	obj.quaternion = Quaternion(n.q[0], n.q[1], n.q[2], n.q[3]).normalized()
	obj.scale = Vector3(n.s[0], n.s[1], n.s[2])
	if n.tag != "part":
		parts[n.tag] = obj
		obj.set_meta("rest", obj.rotation)
	for child in n.children: unpack(child, obj)
	return obj

func at(i):
	return Vector3(cos(i * STEP) * radius_at(i), i * 0.95 + floor(i / 9.0) * 1.9, - sin(i * STEP) * radius_at(i))

func sign3(parent, txt, pos, size):
	var l = Label3D.new()
	l.text = txt
	l.font = font
	l.font_size = 64
	l.pixel_size = size / 64
	l.outline_size = 18
	l.outline_modulate = Color("492233")
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	parent.add_child(l)
	l.position = pos

func build():
	for i in LAST + 1:
		var body = AnimatableBody3D.new()
		body.sync_to_physics = false
		add_child(body)
		body.position = at(i)
		body.rotation.y = i * STEP
		pads.append(body)
		var r = 2.05 if i % 9 == 0 else 1.55
		var col = PALETTE[i % 5]
		var shape = CylinderShape3D.new()
		shape.radius = r
		shape.height = 0.64
		if i == 20:
			var roof = BoxShape3D.new()
			roof.size = Vector3(2.16, 1.13, 3.11)
			solid(body, roof, Vector3.DOWN * 0.56)
			var carriage = model("Carriage", body, Vector3.ZERO)
			carriage.rotation.y = PI / 2
		elif i in BEAMS:
			var plank = BoxShape3D.new()
			plank.size = Vector3(1.11, 0.64, 3.38)
			solid(body, plank, Vector3.DOWN * 0.32)
			if orbit:
				box(body, Vector3.DOWN * 0.32, plank.size, "435497")
				for d in [-1, 1]:
					box(body, Vector3(d * 0.48, 0, 0), Vector3(0.12, 0.04, 3.38), "87fafa")
			else: model("Wafer", body, Vector3.ZERO)
		else:
			if i in GEARS: shape.radius = 1.43
			solid(body, shape, Vector3.DOWN * 0.32)
			if orbit: moon_pad(body, shape.radius, i)
			elif i == LAST or i == 0: cake(body, r)
			elif i in GEARS:
				wheels.append(model("Biscuit", body, Vector3.ZERO))
			elif i % 9 == 8:
				cyl(body, Vector3.DOWN * 0.4, r, 0.74, "ffcc42")
				cyl(body, Vector3.DOWN * 0.07, r, 0.14, "b8592e")
				sign3(body, "↑↑", Vector3(0, 0.55, -0.84), 0.55)
			elif i in [11, 12, 21, 30, 31]:
				cyl(body, Vector3.DOWN * 0.4, r, 0.66, BROWN)
				cyl(body, Vector3.DOWN * 0.08, r, 0.16, "ab5744")
				for j in 6:
					ball(body, Vector3(cos(j) * 1.5, -0.27, sin(j) * 1.5), Vector3(0.24, 0.7, 0.24), "ab5744")
			else:
				macaroon(body, r, col)
				for j in 10:
					box(body, Vector3(cos(j * 2.4) * 1.12, 0, sin(j * 2.4) * 1.12), Vector3(0.25, 0.05, 0.085), PALETTE[(j + 2) % 5]).rotation.y = j
		if i < LAST and i % 9 != 8:
			for side in [-1, 1]:
				var arrow = box(body, Vector3(0.155 * side, 0.109, -0.75), Vector3(0.47, 0.04, 0.13), CREAM)
				arrow.rotation.y = - side * 0.65
		if i in [4, 13, 25, 32]:
			var pole = Node3D.new()
			body.add_child(pole)
			pole.position.y = 0.43
			poles.append(pole)
			for j in range(-8, 9):
				var stripe = cyl(pole, Vector3(j * 0.28, 0, 0), 0.14, 0.283, PINK if j % 2 else CREAM)
				stripe.rotation.z = PI / 2
			for d in [-1, 1]: ball(pole, Vector3(2.42 * d, 0, 0), Vector3.ONE * 0.52, PINK)
		if i % 9 == 0 and i < LAST:
			sign3(body, (["LUNA", "NOVA", "ORBIT", "COSMOS"] if orbit else TRACK_TITLES)[i / 9], Vector3(2.85, 3.28, 0), 0.315)
	for d in [-1, 1]:
		for j in 10: cyl(pads[LAST], Vector3(1.35 * d, j * 0.35 + 0.175, -0.55), 0.16, 0.35, PINK if j % 2 else CREAM)
	box(pads[LAST], Vector3(0, 3.48, -0.55), Vector3(3.55, 0.85, 0.4), PINK)
	sign3(pads[LAST], "GOAL", Vector3(0, 3.48, -0.31), 0.6)
	make_clockwork()
	station()
	if orbit: observatory()
	else: bakery()
	add_child(stand)
	stand.position = at(LAST) + Vector3.UP * 7
	if orbit: moon_pad(stand, 2.4, 0)
	else: cake(stand, 2.4)
	sign3(stand, "1", Vector3(0, -0.55, 2.52), 0.72)
	stand.hide()

func bakery():
	for i in 48:
		var a = i * TAU / 48
		var p = Vector3(cos(a), 0, - sin(a))
		if i % 6 in [2, 3]:
			for j in range(-1, 5):
				var y = j * 10.4 - 1.57
				var slab = box(self, p * 17 + Vector3.UP * y, Vector3(0.54, 3.6, 2.29), "a3573a")
				slab.rotation.y = a
				for h in [1.8, 8.6]:
					box(self, p * 16.96 + Vector3.UP * (y + h), Vector3(0.65, 0.22, 2.34), gold).rotation.y = a
			ribbon(self, p * 16.92 - Vector3.UP * 3, p * 16.92 + Vector3.UP * 48, 0.075, cocoa)
		else:
			var wall = box(self, p * 17 + Vector3.UP * 21, Vector3(0.42, 54, 2.29), "ffdfba" if i % 2 else "efb590")
			wall.rotation.y = a
		if i % 2 == 0:
			ribbon(self, p * 16.79 - Vector3.UP * 3, p * 16.79 + Vector3.UP * 48, 0.075, biscuit)
	for j in 9:
		var y = j * 5.0 - 2
		cyl(self, Vector3.UP * y, 4.25, 5.0, "c47952")
		cyl(self, Vector3.UP * y, 4.32, 1.0, CREAM)
		cyl(self, Vector3.UP * (y + 2), 4.55, 0.9, PINK if j % 2 else "ffb067")
		for k in 12:
			ball(self, Vector3(4.3 * cos(k * PI / 6), y + 1.6, 4.3 * sin(k * PI / 6)), Vector3(1, 1.6, 1), CREAM)
	for i in 5:
		var p = Vector3(5 * cos(i * TAU / 5), 17, -5 * sin(i * TAU / 5))
		cyl(self, p, 0.67, 50, BROWN)
		for j in 10:
			icing.append(ball(self, p + Vector3.UP * j, Vector3(1.5, 2, 1.5), "a94e38"))
	cyl(self, Vector3.DOWN * 3.5, 18, 1, BROWN)

func label(size, y):
	var l = Label.new()
	ui.add_child(l)
	l.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE)
	l.position.y = y
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.add_theme_font_override("font", font)
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_outline_color", Color("773250"))
	l.add_theme_constant_override("outline_size", size / 4)
	return l

func _ready():
	font = load("res://jp.otf")
	if DisplayServer.is_touchscreen_available():
		get_viewport().msaa_3d = Viewport.MSAA_DISABLED
		get_viewport().scaling_3d_scale = minf(1.0, 1440.0 / maxf(1.0, DisplayServer.window_get_size().x))
	var env = Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky = Sky.new()
	var sky_mat = PanoramaSkyMaterial.new()
	sky_mat.panorama = load("res://sunset.hdr")
	sky.sky_material = sky_mat
	env.sky = sky
	env.sky_rotation = Vector3(0, 4.18, 0)
	env.background_energy_multiplier = 0.32
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.tonemap_exposure = 0.91
	env.ambient_light_sky_contribution = 0.0
	env.background_color = Color("8ce4ff")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("f0e5ff")
	env.ambient_light_energy = 0.36
	env.fog_enabled = true
	env.fog_light_color = Color("555693" if orbit else "ffe6df")
	env.fog_sky_affect = 0.05
	env.fog_density = 0.002
	camera.environment = env
	add_child(camera)
	camera.fov = 65
	var sun = DirectionalLight3D.new()
	add_child(sun)
	sun.rotation_degrees = Vector3(-24, -142, 0)
	sun.light_color = Color("ffca90")
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 38
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sun.shadow_bias = 0.044
	sun.shadow_opacity = 0.82
	sun.light_energy = 0.93
	add_child(world)
	build()
	for n in get_children():
		if n != world and n != camera and n != sun: n.reparent(world)
	prepare_stage()
	add_child(hero)
	var shape = CapsuleShape3D.new()
	shape.radius = 0.47
	shape.height = 1.62
	solid(hero, shape, Vector3.UP * 0.81)
	chick = unpack(JSON.parse_string(FileAccess.get_file_as_string("res://chick.json")), hero)
	shadow = cyl(self, Vector3.ZERO, 0.44, 0.018, "aa6062")
	add_child(ui)
	info = label(26, 14)
	timer = label(36, 54)
	title = label(60, 75)
	title.add_theme_color_override("font_color", Color("fff2bf"))
	title.add_theme_color_override("font_shadow_color", Color("562233"))
	title.add_theme_constant_override("shadow_offset_y", 7)
	title.add_theme_constant_override("shadow_outline_size", 13)
	tip = label(24, 605)
	title.text = "ひよこアスレ天国"
	info.text = "SWEETS    /    ORBIT"
	tip.text = "2 コース　・　全36段　・　制限時間 5分\nクリック / タップ / Enter で広場へ"
	hero.position = HUB + Vector3(0, 0.05, 6)
	make_plaza()
	for label3d in plaza.find_children("*", "Label3D", true, false): label3d.hide()
	world.hide()
	blob = contact()
	controls()
	get_window().focus_exited.connect(clear_input)
	if test: enter_course(OS.get_cmdline_user_args().has("orbit"))

func begin():
	clear_input()
	camera.environment.fog_light_color = Color("555693" if orbit else "ffe6df")
	world.show()
	plaza.hide()
	focus_y = 0
	tip.visible = true
	mode = "race"
	title.text = ""
	stand.hide()
	progress_on_spring = false
	quick = false
	clock = 0
	stage = 0
	best = 0
	auto = true
	pitch = 0.47
	hero.position = at(0) + Vector3.UP * 0.05
	hero.velocity = Vector3.ZERO
	force = Vector3.ZERO
	cooldown = 0
	jump = 0
	grace = 0
	yaw = 0
	target_yaw = yaw
	target_pitch = pitch
	station_view = 0
	boom = 6.35
	chick.rotation.y = PI
	stick = Vector2.ZERO
	touch = -1
	look = -1
	for p in pads:
		p.show()
		p.collision_layer = 1
		if p.has_meta("melt"): p.remove_meta("melt")

const HUB = Vector3(100, 0, 0)
var plaza = Node3D.new()
var world = Node3D.new()
var focus_y = 0.0
var points = [Vector3(6.55, 0, -1), Vector3(-7, 0, -2), Vector3(0, 0, -8)]
var near_id = -1
var notice = ""
var until = 0
var wardrobe = [0]
var worn = 0
var cap
var action
var back_btn
var jump_btn
var pad
var nub
var reset_btn
var touch_mode = false
var outfit_names = ["たまご", "いちご", "ソーダ", "ミント", "ぶどう", "レモン"]
var shells = []
var candy_colors = [CREAM, PINK, "6cbaff", MINT, "ad79ed", "ffc632"]

func outfit(i):
	worn = i
	for shell in shells:
		shell.material_override.albedo_color = Color("fff3f1" if not i else candy_colors[i])
	if cap: cap.queue_free()
	cap = Node3D.new()
	chick.add_child(cap)
	if i:
		ball(cap, Vector3(0, 1.92, 0), Vector3(1.12, 0.55, 1.06), candy_colors[i])
		ball(cap, Vector3(0, 2.22, 0), Vector3.ONE * 0.23, CREAM)
		ball(cap, Vector3(0, 1.86, 0.48), Vector3(0.96, 0.11, 0.75), candy_colors[i])
	var cfg = ConfigFile.new()
	cfg.set_value("dress", "items", wardrobe)
	cfg.set_value("dress", "wear", worn)
	cfg.save("user://plaza.cfg")

func floor_disc(pos, r, h, col):
	var b = StaticBody3D.new()
	plaza.add_child(b)
	b.position = pos - Vector3.UP * h / 2
	var shape = CylinderShape3D.new()
	shape.radius = r
	shape.height = h
	solid(b, shape, Vector3.ZERO)
	cyl(b, Vector3.ZERO, r, h, col)
	return b

func make_plaza():
	add_child(plaza)
	plaza.position = HUB
	floor_disc(Vector3.ZERO, 15, 1.2, "77dbaa")
	garden()
	for j in 3:
		var p = points[j]
		cyl(plaza, p + Vector3.UP * 0.035, 2.15, 0.055, [PINK, "a581ec", MINT][j])
		sign3(plaza, ["おためしガチャ", "着せ替え", "SWEETS / ORBIT"][j], p + Vector3.UP * [5.23, 6.05, 3.35][j], 0.52)
	var g = points[0]
	floor_disc(g + Vector3.UP * 1.45, 1.15, 1.45, "b92433")
	cyl(plaza, g + Vector3.UP * 1.46, 1.26, 0.24, CREAM)
	for j in 18:
		ball(plaza, g + Vector3(cos(j * 2.4) * 0.78, 1.8 + j * 0.085, sin(j * 2.4) * 0.78), Vector3.ONE * 0.78, PALETTE[j % 5])
	ball(plaza, g + Vector3.UP * 2.32, Vector3(1.95, 2.1, 1.95), CREAM)
	cyl(plaza, g + Vector3.UP * 3.5, 1.23, 0.35, "b92433")
	ball(plaza, g + Vector3.UP * 3.83, Vector3.ONE * 0.55, "ffcc44")
	ball(plaza, g + Vector3(0, 0.94, 1.14), Vector3(0.64, 0.64, 0.28), CREAM)
	box(plaza, g + Vector3(0, 0.38, 1.13), Vector3(0.79, 0.34, 0.1), BROWN)
	var shop = points[1]
	floor_disc(shop + Vector3.UP * 0.22, 1.6, 0.2, "956be0")
	box(plaza, shop + Vector3(0, 1.6, -0.8), Vector3(3.3, 3.1, 0.2), "b99afb")
	box(plaza, shop + Vector3(0, 1.55, -0.65), Vector3(1.52, 2.65, 0.1), "a9eeff")
	for j in 9:
		var p = shop + Vector3((j - 4) * 0.42, 3.25, 0)
		var col = CREAM if j % 2 else "bb86eb"
		box(plaza, p, Vector3(0.43, 0.34, 2.7), col)
		ball(plaza, p + Vector3.FORWARD * -1.35, Vector3(0.45, 0.63, 0.4), col)
	for d in [-1, 1]:
		cyl(plaza, shop + Vector3(d * 1.35, 1.65, 0), 0.32, 3, PINK)
		for j in 10: cyl(plaza, points[2] + Vector3(d * 1.95, 0.2 + j * 0.4, 0), 0.32, 0.41, PINK if j % 2 else CREAM)
		ball(plaza, points[2] + Vector3(d * 1.95, 4, 0), Vector3.ONE * 1.1, "ffc444")
	box(plaza, points[2] + Vector3.UP * 3.82, Vector3(4, 0.56, 0.55), PINK)
	for j in 4:
		var pos = Vector3(5.4 + j * 1.57, 0.83 + j * 0.86, 4.8 - j * 1.96)
		floor_disc(pos, 1.16, 0.56, PALETTE[j])
		var base_pad = plaza.get_child(-1)
		base_pad.get_child(1).hide()
		var grip = Node3D.new()
		base_pad.add_child(grip)
		grip.position.y = 0.28
		if j == 1: model("Biscuit", grip, Vector3.ZERO, 0.77)
		elif j == 3: model("Biscuit", grip, Vector3.ZERO, 0.77)
		else: macaroon(grip, 1.16, PALETTE[j])
		if j == 0: sign3(plaza, "練習", pos + Vector3.UP * 1.2, 0.4)
		if j == 3: sign3(plaza, "GOAL", pos + Vector3.UP, 0.45)
	for d in [-1, 1]:
		var house = model("Chalet", plaza, Vector3(d * 10.55, 0, -5.8), 1.39)
		house.rotation.y = - d * 0.73
		barrier(Vector3(d * 10.55, 2, -5.8), Vector3(4, 4, 3))
	palace()
	finish_art()
	boutique()
	surrounds()
	for jet in jets: jet[0].set_meta("moving", true)
	batch(plaza)
	var cfg = ConfigFile.new()
	if cfg.load("user://plaza.cfg") == OK:
		wardrobe = cfg.get_value("dress", "items", [0])
		outfit(cfg.get_value("dress", "wear", 0))

func hub():
	begin()
	mode = "hub"
	camera.environment.fog_light_color = Color("ffbb91")
	world.hide()
	plaza.show()
	for label3d in plaza.find_children("*", "Label3D", true, false): label3d.show()
	hero.position = HUB + Vector3(0, 0.15, 6)
	focus_y = hero.position.y
	pitch = 0.235
	target_pitch = pitch
	boom = 5.67
	auto = false
	timer.text = ""
	near_id = -1
	until = Time.get_ticks_msec()

func interact():
	if near_id == 2:
		enter_course(false)
		return
	if near_id < 0: return
	if near_id == 0:
		var pool = []
		for i in range(1, 6):
			if not wardrobe.has(i): pool.append(i)
		if pool.is_empty(): notice = "全種類そろったよ！"
		else:
			wardrobe.append(pool.pick_random())
			outfit(wardrobe.back())
			notice = outfit_names[worn] + " をゲット！"
	else:
		outfit(wardrobe[(wardrobe.find(worn) + 1) % wardrobe.size()])
		notice = outfit_names[worn] + " を装備"
	until = Time.get_ticks_msec() + 1800

func chip(txt, w, h, col):
	var l = Label.new()
	ui.add_child(l)
	l.text = txt
	l.size = Vector2(w, h)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.add_theme_font_override("font", font)
	l.add_theme_font_size_override("font_size", 25)
	var style = StyleBoxFlat.new()
	style.bg_color = Color(col)
	style.set_corner_radius_all(55)
	style.set_border_width_all(3)
	style.border_color = Color("ffffffbc")
	l.add_theme_stylebox_override("normal", style)
	return l

func controls():
	orbit_btn = chip("ORBIT   [2]", 300, 64, "4755bd")
	action = chip("", 330, 64, "df4779")
	back_btn = chip("広場へ", 132, 58, "803950db")
	reset_btn = chip("視点", 106, 58, "803950db")
	jump_btn = chip("ジャンプ", 144, 144, "e25782de")
	pad = chip("", 160, 160, "75496255")
	nub = chip("", 68, 68, "ffffffaa")
	touch_mode = DisplayServer.is_touchscreen_available()
	layout()

func layout():
	var size = get_viewport().get_visible_rect().size
	var active = mode in ["hub", "race"]
	back_btn.visible = mode == "race"
	back_btn.position = Vector2(22, 24)
	reset_btn.visible = active
	reset_btn.position = Vector2(size.x - 130, 24)
	orbit_btn.visible = false
	action.visible = mode == "hub" and near_id >= 0
	action.position = Vector2(size.x / 2 - 165, size.y - 178)
	jump_btn.position = size - Vector2(196, 194)
	pad.position = origin - Vector2(80, 80) if touch >= 0 else Vector2(48, size.y - 210)
	nub.position = pad.position + Vector2(46, 46) + stick * 52
	for n in [jump_btn, pad, nub]: n.visible = active and touch_mode
	tip.position.y = size.y - 100
	if mode == "hub":
		info.text = "ひよこ広場"
		near_id = -1
		for i in points.size():
			if (hero.position - HUB).distance_to(points[i]) < 3.25: near_id = i
		action.visible = near_id >= 0
		if near_id == 2:
			action.position.y -= 76
			orbit_btn.visible = true
			orbit_btn.position = Vector2(size.x / 2 - 150, size.y - 178)
		if hero.position.y > 3.2 and hero.is_on_floor():
			notice = "練習クリア！"
			until = Time.get_ticks_msec() + 1200
		if near_id >= 0: action.text = ["無料でガチャ", "次の衣装", "SWEETS"][near_id] + ("" if touch_mode else "  [E]")
		var msg = "正面の門からタワーへ　右に練習" if near_id < 0 else "ボタンで決定"
		tip.visible = Time.get_ticks_msec() < until or near_id >= 0 or hero.position.distance_to(HUB + Vector3(0, 0, 6)) < 1.5 and Time.get_ticks_msec() < until + 5500
		tip.text = (notice if Time.get_ticks_msec() < until else msg) + "\n" + ("左で移動　右で視点" if touch_mode else "WASD 移動　Space ジャンプ　ドラッグ 視点")

func tap(pos):
	if back_btn.visible and back_btn.get_rect().has_point(pos):
		hub()
		return true
	if orbit_btn.visible and orbit_btn.get_rect().has_point(pos):
		enter_course(true)
		return true
	if action.visible and action.get_rect().has_point(pos):
		interact()
		return true
	if reset_btn.visible and reset_btn.get_rect().has_point(pos):
		reset_camera()
		return true
	return false

func reset_camera():
	auto = mode == "race"
	target_yaw = round(yaw / TAU) * TAU
	target_pitch = 0.47 if auto else 0.235

func clear_input():
	touch = -1
	look = -1
	stick = Vector2.ZERO
	jump = 0
	mouse_look = false

var mouse_look = false
func _input(e):
	if e is InputEventMouse and e.device == InputEvent.DEVICE_ID_EMULATION: return
	if mode in ["start", "result"]:
		if (e is InputEventKey and e.pressed and not e.echo and e.keycode == KEY_ENTER) or (e is InputEventMouseButton and e.pressed) or (e is InputEventScreenTouch and e.pressed): hub()
		return
	if e is InputEventKey and e.pressed and not e.echo:
		if e.keycode == KEY_SPACE: jump = 0.16
		if e.keycode == KEY_C: reset_camera()
		if e.keycode == KEY_R and mode == "race": begin()
		if e.keycode == KEY_2 and mode == "hub" and near_id == 2: enter_course(true)
		if e.keycode == KEY_E and mode == "hub": interact()
		if e.keycode == KEY_ESCAPE: hub()
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		mouse_look = e.pressed and not tap(e.position)
	if e is InputEventMouseMotion and mouse_look and touch < 0 and look < 0: rotate_view(e.relative)
	if e is InputEventScreenTouch:
		touch_mode = true
		mouse_look = false
		if e.pressed:
			if tap(e.position): return
			var size = get_viewport().get_visible_rect().size
			if jump_btn.get_rect().grow(28).has_point(e.position) or (e.position.x > size.x * 0.78 and e.position.y > size.y * 0.65): jump = 0.18
			elif e.position.x < size.x * 0.47:
				if touch < 0:
					touch = e.index
					origin = e.position
			elif look < 0:
				look = e.index
				drag_start = e.position
				dragging = false
		else:
			if e.index == touch:
				touch = -1
				stick = Vector2.ZERO
			if e.index == look: look = -1
	if e is InputEventScreenDrag:
		if e.index == touch: stick = ((e.position - origin) / 75).limit_length()
		if e.index == look:
			if not dragging and e.position.distance_to(drag_start) < 7: return
			dragging = true
			rotate_view((e.position - drag_start).limit_length(48))
			drag_start = e.position

func rotate_view(d):
	if auto:
		target_yaw = yaw
		target_pitch = pitch
	auto = false
	target_yaw = yaw + clampf(target_yaw - yaw - d.x * 0.0028, -0.24, 0.24)
	target_pitch = clampf(target_pitch + d.y * 0.0019, 0.11, 1.05)

func follow_view(dt, pos):
	if auto:
		target_yaw = atan2(-pos.z, pos.x) + 0.18
	var turn = wrapf(target_yaw - yaw, -PI, PI)
	yaw += clampf(turn * (1.0 - exp(-dt * (6 if auto else 15))), -dt * 2.6, dt * 2.6)
	pitch += clampf((target_pitch - pitch) * (1.0 - exp(-dt * 13)), -dt * 1.6, dt * 1.6)

func animate(delta):
	clockwork(delta)
	pads[20].position = track_point(sin(clock * 1.29))
	for i in ([2, 9, 17, 26, 28, 35] if orbit else [3, 10, 28]):
		var p = pads[i]
		p.position = at(i) + Vector3.RIGHT.rotated(Vector3.UP, i * STEP) * sin(clock * 1.55 + i) * 1.08
	for p in poles:
		p.rotation.y = clock * 2.15
		var v = p.to_local(hero.position)
		if abs(v.x) > 0.56 and abs(v.x) < 2.65 and abs(v.z) < 0.52 and v.y < 0.15 and v.y > -1.7 and cooldown <= 0:
			force = Vector3(0, 0, - sign(v.x) * 12).rotated(Vector3.UP, p.global_rotation.y)
			hero.velocity.y = 4.3
			cooldown = 0.75
	for p in pads:
		if p.has_meta("melt"):
			var age = clock - p.get_meta("melt")
			p.visible = age < 1.3 and int(age * 10) % 2 == 0
			p.collision_layer = 1 if age < 1.3 else 0
			if age > 4:
				p.remove_meta("melt")
				p.show()
				p.collision_layer = 1
	for j in icing.size(): icing[j].position.y = fposmod(j * 4.6 - clock * 6, 46) - 3
	cooldown -= delta
	force = force.move_toward(Vector3.ZERO, delta * 30)

func finish(won):
	clear_input()
	mode = "result"
	info.text = ("ORBIT" if orbit else "SWEETS") + "     /     RESULT"
	timer.text = ""
	title.text = "1位　YOU　 %.2f 秒" % clock if won else "タイムアップ"
	tip.text = "最高到達　%d / 36 段\nクリック / タップ / Enter で広場へ" % best
	stand.visible = won
	if won: hero.position = stand.position
	if test:
		print("RESULT ", won, " ", clock, " shortcut ", quick)
		get_tree().quit(0 if won else 1)

func _physics_process(dt):
	var t = Time.get_ticks_msec() * 0.001
	for j in 2:
		parts["eye" + str(j)].scale.y = clampf(abs(fmod(t, 4.1) - 2.04) * 12, 0.055, 1)
	parts.head.rotation.z = sin(t * 2.15) * (0.09 if mode == "start" else 0.025)
	if mode == "hub":
		for jet in jets:
			var f = fposmod(t * 1.35 + jet[2], 1.0)
			jet[0].position = jet[3] + jet[1] * (0.5 + 1.02 * f) + Vector3.UP * (1.13 + 2.14 * f - 2.48 * f * f)
	layout()
	if mode not in ["race", "hub"]:
		chick.rotation.y = 0.19 * sin(t * 1.25)
		camera.position = hero.position + Vector3(0, 1.45, 4.11)
		blob.visible = mode == "start"
		blob.position = hero.position + Vector3.UP * 0.02
		camera.look_at(hero.position + Vector3.UP * 1.16)
		chick.position.y = 0.04 + abs(sin(t * 3)) * 0.11
		shadow.hide()
		return
	if mode == "race": clock += dt
	if clock >= 300:
		finish(false)
		return
	if mode == "race": animate(dt)
	var pos = hero.position
	follow_view(dt, pos)
	var move = Vector2(int(Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT)) - int(Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT)), int(Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN)) - int(Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP)))
	var dir = Vector3(move.x + stick.x, 0, move.y + stick.y).limit_length().rotated(Vector3.UP, yaw)
	if auto:
		dir = dir.rotated(Vector3.UP, atan2( - pos.z, pos.x) - yaw + 0.005)
	if test:
		if hero.is_on_floor() and hero.velocity.y <= 0 and stage < LAST and cooldown <= 0:
			var wait_lift = stage in LIFTS and pads[stage].position.y < at(stage).y + 0.3
			var wait_swing = stage + 1 in SWING and abs(sin((clock + 0.78) * (1.53 + (stage + 1) * 0.023) + stage + 1)) < 0.86
			var wait_car = (stage == 19 and sin((clock + 0.82) * 1.29) > -0.39) or (stage == 20 and sin(clock * 1.29) < 0.56)
			if wait_lift or wait_swing or wait_car:
				test_next = stage
			else:
				test_next = stage + 1
				jump = 0.15
		var target = pads[test_next].position
		if trial_short and test_next == 19: target = spring.position
		if stage == LAST: target = at(LAST) + Vector3.FORWARD * 1.1
		dir = ((target - pos) * Vector3(1, 0, 1) * 3).limit_length()
	if hero.is_on_floor() and hero.velocity.y <= 0: grace = 0.1
	else: grace -= dt
	hero.velocity.x = dir.x * 5.05 + force.x
	hero.velocity.z = dir.z * 5.05 + force.z
	hero.velocity.y -= 23 * dt
	if jump > 0 and grace > 0:
		hero.velocity.y = 10.1
		grace = 0
		jump = 0
	jump -= dt
	hero.move_and_slide()
	if hero.is_on_floor():
		for j in hero.get_slide_collision_count():
			var hit = hero.get_slide_collision(j)
			if hit.get_collider() == spring and hit.get_normal().y > 0.7:
				progress_on_spring = true
				hero.velocity.y = 17.6
				grace = 0
				if test: test_next = 21
				break
			var i = pads.find(hit.get_collider())
			if i < 0 or hit.get_normal().y < 0.7: continue
			if progress_on_spring and i >= 21: quick = true
			progress_on_spring = false
			stage = i
			if test and stage > best: print("STEP ", i, " ", clock)
			best = max(best, i)
			if i in [11, 12, 21, 30, 31] and not pads[i].has_meta("melt"): pads[i].set_meta("melt", clock)
			if i % 9 == 8:
				hero.velocity.y = 14.4
				grace = 0
				if test: test_next = i + 1
	if mode == "hub" and hero.position.y < -2.8:
		hub()
		return
	if hero.position.y < -2.8:
		hero.position = at(0) + Vector3.UP * 0.1
		hero.velocity = Vector3.ZERO
		stage = 0
		test_next = 0
		focus_y = hero.position.y
		yaw = 0
		target_pitch = 0.47
		progress_on_spring = false
		auto = true
	var gate = pads[LAST].to_local(hero.position)
	if stage == LAST and abs(gate.x) < 1.19 and gate.z < -0.55 and gate.z > -1.1 and gate.y >= -0.03 and gate.y < 2.2:
		finish(true)
		return
	if dir.length() > 0.1: chick.rotation.y = lerp_angle(chick.rotation.y, atan2(dir.x, dir.z), dt * 16)
	var run = sin(t * 16) * dir.length()
	chick.position.y = abs(run) * 0.07
	for j in 2:
		var foot = parts["foot" + str(j)]
		var wing = parts["wing" + str(j)]
		foot.rotation = foot.get_meta("rest") + Vector3(run * (1 - j * 2) * 0.65, 0, 0)
		wing.rotation = wing.get_meta("rest") + Vector3(0, 0, (1 - j * 2) * (run * 0.2 if hero.is_on_floor() else 0.85))
	var lift = hero.position.y - focus_y
	var follow_rate = 3.4 if abs(lift) < 2.4 else 5.5
	focus_y += clampf(lift * (1.0 - exp(-follow_rate * dt)), -12 * dt, 9 * dt)
	var focus = Vector3(hero.position.x, focus_y + 1.12, hero.position.z)
	station_view = move_toward(station_view, 0.21 if auto and mode == "race" and stage in [18, 19, 20] else 0.0, dt * 0.55)
	var view_pitch = pitch + station_view
	var back = Vector3(0, sin(view_pitch), cos(view_pitch)).rotated(Vector3.UP, yaw)
	var distance = 5.67 if mode == "hub" else 6.35
	while mode == "race" and distance > 2.2:
		var check = focus + back * distance
		if Vector2(check.x, check.z).length() < 16.3 and Vector2(check.x, check.z).length() > 5.2: break
		distance -= 0.25
	# Retract before crossing the tower wall, ease back out after the turn.
	boom = minf(distance + 0.22, move_toward(boom, distance, dt * 7.0))
	camera.position = focus + back * boom
	camera.look_at(focus + Vector3.FORWARD.rotated(Vector3.UP, yaw) * 1.45 + Vector3.UP * (1.22 if mode == "hub" else 0.47))
	var ray = PhysicsRayQueryParameters3D.create(hero.position + Vector3.UP * 0.2, hero.position + Vector3.DOWN * 30, 1, [hero.get_rid()])
	var ground = hero.get_world_3d().direct_space_state.intersect_ray(ray)
	blob.visible = not ground.is_empty() and mode == "hub"
	if blob.visible: blob.position = ground.position + Vector3.UP * 0.085
	shadow.visible = not ground.is_empty() and mode == "race"
	if shadow.visible: shadow.position = ground.position + Vector3.UP * 0.038
	if mode == "hub": return
	info.text = ("ORBIT" if orbit else "スイーツタワー") + "    %02d / 36    ・    BEST %02d" % [stage, best]
	var left = ceili(300 - clock)
	timer.text = "%d:%02d" % [left / 60, left % 60]
	var hint = advice()
	if orbit:
		hint = hint.replace("ドーナツ", "星").replace("チョコ", "ピンクの足場").replace("プリン", "黄色の足場").replace("ウエハース", "道").replace("キャンディ", "棒")
	tip.text = hint + "\n" + ("左ドラッグ 移動　右ドラッグ 視点　右下 ジャンプ" if touch_mode else "WASD 移動　Space ジャンプ　ドラッグ 視点　C 自動追尾　R 再挑戦")

const Pastry = preload("res://pastry.gd")
var dome = Pastry.dome()
var lace = Pastry.lace()
var cream = Pastry.cream()
var glaze = Pastry.glaze()
var berry = Pastry.berry()
var gold = "ffb439"
var rose = "ef355c"
var cocoa = "603142"
var biscuit = "db844a"
var gelato = "fff2da"

func sculpt(parent, geo, p, s, col):
	var v = mesh(parent, geo, p, col)
	v.scale = Vector3.ONE * s
	return v

func strawberry(parent, p, s):
	var v = sculpt(parent, berry, p, s, rose)
	for j in 3:
		for k in 6:
			var a = TAU * k / 6 + j * 0.45
			var r = [0.358, 0.325, 0.24][j]
			ball(v, Vector3(cos(a) * r, 0.18 + j * 0.18, sin(a) * r), Vector3(0.045, 0.071, 0.045), "ffd89d")
	for k in 5:
		var a = k * TAU / 5
		var leaf = ball(v, Vector3(0.23 * cos(a), 0.045, 0.23 * sin(a)), Vector3(0.55, 0.1, 0.23), "60af66")
		leaf.rotation.y = - a
	return v

func macaroon(node, r, col):
	var top = sculpt(node, dome, Vector3.ZERO, 1, col)
	top.scale = Vector3(r, 1.19, r)
	var base = sculpt(node, dome, Vector3.DOWN * 0.79, 1, col)
	base.scale = top.scale
	base.rotation.x = PI
	for y in [-0.27, -0.52]:
		sculpt(node, lace, Vector3.UP * y, 1, col).scale = Vector3(r, 1, r)
	var filling = cyl(node, Vector3.DOWN * 0.4, r * 0.974, 0.23, gelato)
	var tor = TorusMesh.new()
	tor.inner_radius = r * 0.86
	tor.outer_radius = r * 1.013
	tor.rings = 48
	tor.ring_segments = 10
	mesh(node, tor, Vector3.DOWN * 0.4, gelato)

func drip(node, p, r, col):
	var a = mesh(node, glaze, p, col)
	a.scale = Vector3(r, 1, r)

func cake(parent, r):
	cyl(parent, Vector3.DOWN * 0.59, r, 1.14, biscuit)
	for y in [-0.43, -0.81]:
		cyl(parent, Vector3.UP * y, r + 0.008, 0.19, gelato)
		cyl(parent, Vector3.UP * (y - 0.08), r + 0.015, 0.075, rose)
	drip(parent, Vector3.ZERO, r, gelato)
	for j in 24:
		var a = TAU * j / 24
		if abs(cos(a)) < 0.47: continue
		var p = Vector3(r * cos(a), 0, r * sin(a)) * 0.89
		if j % 4 == 0: strawberry(parent, p, 0.82)
		else: sculpt(parent, cream, p, 0.52, gelato).rotation.y = - a

func ribbon(node, a, b, r, col):
	var v = cyl(node, (a + b) / 2, r, a.distance_to(b), col)
	v.quaternion = Quaternion(Vector3.UP, (b - a).normalized())

func palace():
	var base = Vector3(0, 0, -13)
	for j in 3:
		var p = base + Vector3.UP * (j * 3.12)
		var r = 4.5 - j * 1.07
		cyl(plaza, p + Vector3.UP * 1.5, r, 3.1, [biscuit, "ff97a2", biscuit][j])
		drip(plaza, p + Vector3.UP * 3.1, r, gelato)
		for y in [0.24, 0.57, 2.48]:
			cyl(plaza, p + Vector3.UP * y, r + 0.048, 0.13, gelato)
		for k in 7:
			var a = (k - 3) * 0.49
			var u = Vector3(sin(a), 0, cos(a))
			var arch = Node3D.new()
			plaza.add_child(arch)
			arch.position = p + u * r + Vector3.UP * 1.38
			arch.rotation.y = a
			for n in 2:
				var w = 0.87 - 0.22 * n
				var col = gelato if not n else cocoa
				box(arch, Vector3(0, 0, n * 0.063), Vector3(w, 1, 0.12), col)
				ball(arch, Vector3(0, 0.5, n * 0.063), Vector3(w, w, 0.124), col)
			box(arch, Vector3(0, 0.21, 0.15), Vector3(0.07, 1.35, 0.07), gold)
			box(arch, Vector3(0, 0.26, 0.15), Vector3(0.67, 0.074, 0.07), gold)
			sculpt(plaza, cream, p + u * (r - 0.27) + Vector3.UP * 3.1, 0.83, gelato)
	strawberry(plaza, base + Vector3.UP * 9.3, 2.85)
	for d in [-1, 1]:
		var p = Vector3(d * 4.35, 0, -10.7)
		cyl(plaza, p + Vector3.UP * 2.9, 1.04, 5.8, "ff9e73")
		for y in [1, 2, 3, 4, 5]: cyl(plaza, p + Vector3.UP * y, 1.05, 0.13, gelato)
		drip(plaza, p + Vector3.UP * 5.82, 1.14, rose)
		sculpt(plaza, cream, p + Vector3.UP * 5.82, 2.42, gelato)
		ball(plaza, p + Vector3.UP * 7.65, Vector3.ONE * 0.67, rose)
		var prev = p + Vector3.UP * 6.6
		for k in range(1, 10):
			var q = prev + Vector3(d * 1.13, (k - 5) * 0.14, 0.65)
			ribbon(plaza, prev, q, 0.036, cocoa)
			var flag = BoxMesh.new()
			flag.size = Vector3(0.68, 0.76, 0.08)
			mesh(plaza, flag, (prev + q) * 0.5 - Vector3.UP * 0.41, PALETTE[k % 5]).rotation.y = - d * 0.52
			prev = q

	box(plaza, Vector3(0, 1.82, -8.43), Vector3(3.8, 3.7, 0.4), cocoa)
	for k in range(-5, 6):
		var a = k * PI / 10
		ball(plaza, Vector3(sin(a) * 1.91, 3.3 + cos(a) * 1.9, -7.98), Vector3.ONE * 0.75, gelato if k % 2 else PINK)
	for k in range(-4, 5):
		ball(plaza, Vector3(k * 0.43, 3.85, -7.65), Vector3.ONE * 0.19, "ffffa4")

	var shop = points[1]
	sculpt(plaza, cream, shop + Vector3.UP * 3.42, 2.16, gelato)
	strawberry(plaza, shop + Vector3.UP * 4.87, 1.07)
	for d in [-1, 1]:
		var loop = ball(plaza, shop + Vector3(d * 0.36, 3.48, 1.56), Vector3(0.88, 0.68, 0.39), rose)
		loop.rotation.z = d * 0.33
		for j in 5: ball(plaza, shop + Vector3(d * 0.91, 0.65 + 0.46 * j, -0.48), Vector3.ONE * 0.18, "fff2a5")
	ball(plaza, shop + Vector3(0, 3.48, 1.69), Vector3.ONE * 0.49, gold)
	var glass = ball(plaza, points[0] + Vector3.UP * 2.44, Vector3(2.94, 2.9, 2.94), CREAM)
	var m = StandardMaterial3D.new()
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(0.75, 0.95, 1, 0.18)
	m.roughness = 0.09
	glass.material_override = m
	for d in [-1, 1]:
		ball(plaza, points[0] + Vector3(d * 0.85, 3.1, 1), Vector3(0.18, 0.56, 0.1), "ffffff").rotation.z = d * 0.5
	for k in 38:
		var a = TAU * k / 38
		var v = Vector3(cos(a), 0, sin(a))
		var p = v * 10.2
		for j in 3:
			var leaf = ball(plaza, p + Vector3.UP * 0.29 + v * j * 0.47, Vector3(0.92, 1.03 + j * 0.27, 0.95), ["44b89a", "57cc85", "9fd64c"][j])
			leaf.rotation.z = cos(a + j) * 0.55
		for j in 5:
			var t = TAU * j / 5
			ball(plaza, p + Vector3(0.17 * cos(t), 0.94, 0.17 * sin(t)), Vector3(0.29, 0.22, 0.29), PINK if k % 2 else CREAM)
		ball(plaza, p + Vector3.UP * 1.02, Vector3.ONE * 0.25, gold)


var jets = []
var lights = []
func finish_art():
	var floor_mesh = plaza.get_child(0).get_child(1)
	var ground = ShaderMaterial.new()
	ground.shader = load("res://plaza.gdshader")
	ground.set_shader_parameter("stone", load("res://Diffuse.jpg"))
	ground.set_shader_parameter("normal_map", load("res://nor_gl.jpg"))
	ground.set_shader_parameter("worn", load("res://Rough.jpg"))
	floor_mesh.material_override = ground
	var bronze = mat("ae693a")
	bronze.metallic = 0.68
	bronze.roughness = 0.35
	mat(gold).metallic = 0.63
	mat(gold).roughness = 0.25
	mat(rose).roughness = 0.25
	mat("fff2a5").emission_enabled = true
	mat("fff2a5").emission = Color("ffb657")
	mat("fff2a5").emission_energy_multiplier = 2.2
	for i in 28:
		var a = i * TAU / 28
		star(plaza, Vector3(cos(a) * 4.8, 0.025, sin(a) * 4.8), 0.185, false)
	for d in [-1, 1]:
		for j in 5:
			var p = Vector3(d * (8.9 + sin(j) * 1.8), 0, -7 + j * 3.7)
			lantern(p)
	for j in 32:
		var a = TAU * j / 32
		var u = Vector3(cos(a), 0, sin(a))
		cyl(plaza, u * 14 + Vector3.UP * 0.64, 0.17, 1.28, "c99166")
		ball(plaza, u * 14 + Vector3.UP * 1.34, Vector3.ONE * 0.49, gold)
		var v = Vector3(cos(a + TAU / 32), 0, sin(a + TAU / 32))
		ribbon(plaza, u * 14 + Vector3.UP, v * 14 + Vector3.UP, 0.082, cocoa)
	var g = points[0]
	for y in [0.08, 0.32, 1.37, 1.64, 3.35, 3.71]:
		cyl(plaza, g + Vector3.UP * y, 1.25 if y < 3.6 else 0.89, 0.085, gold)
	sculpt(plaza, dome, g + Vector3.UP * 3.97, 1.29, rose).scale.y = 2.05
	star(plaza, g + Vector3.UP * 4.36, 0.41, true)
	ribbon(plaza, g + Vector3(0, 0.96, 1.15), g + Vector3(0.58, 0.96, 1.56), 0.095, gold)
	ball(plaza, g + Vector3(0.58, 0.96, 1.56), Vector3.ONE * 0.29, gold)
	var shop = points[1]
	for j in 3:
		var p = shop + Vector3(-0.58 + j * 0.62, 0.48 + j * 0.22, 0.59)
		cyl(plaza, p, 0.29, 0.59 + j * 0.44, "e8ae79")
		p.y += 0.34 + j * 0.22
		cyl(plaza, p, 0.42, 0.09, gold)
		sculpt(plaza, Pastry.hat(), p, 0.51, [PINK, MINT, "925699"][j])
		ball(plaza, p + Vector3.UP * 0.24, Vector3.ONE * 0.13, gelato)
	for d in [-1, 1]:
		for j in 3:
			var p = shop + Vector3(d * 1.6, 1.6, -0.84 + j * 0.67)
			ball(plaza, p, Vector3(0.49, 3.54, 0.89), "9651a0" if j % 2 else "683e86")
	for k in 4:
		var p = Vector3(-1.6 + k * 1.06, 0.15, -7.78)
		cyl(plaza, p, 0.125, 0.22, gold)
	for k in 11:
		var a = k * 0.52
		var q = Vector3(0, 3.7 + k * 0.48, -13) + Vector3(5.28 * cos(a), 0, 5.28 * sin(a))
		if q.z < -8.1 or q.y > 5:
			var n = Node3D.new()
			plaza.add_child(n)
			n.position = q
			n.scale = Vector3.ONE * 0.67
			macaroon(n, 1.4, PALETTE[k % 5])
	fountain(Vector3(-3.46, 0, 1.55))

func star(parent, p, r, upright):
	var st = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for k in 10:
		st.add_vertex(Vector3.UP * 0.25)
		for i in [k, k + 1]:
			var a = i * TAU / 10
			var rad = 0.48 if i % 2 else 1.0
			st.add_vertex(Vector3(sin(a), 0, - cos(a)) * rad)
	st.generate_normals()
	var v = sculpt(parent, st.commit(), p, r, gold)
	if upright: v.rotation.x = PI / 2

func lantern(p):
	cyl(plaza, p + Vector3.UP * 1.6, 0.076, 3.2, cocoa)
	for y in [0.14, 0.39, 2.89, 3.74]:
		cyl(plaza, p + Vector3.UP * y, 0.24, 0.12, gold)
	box(plaza, p + Vector3.UP * 3.33, Vector3(0.38, 0.68, 0.38), "fff2a5")
	for x in [-0.2, 0.2]:
		for z in [-0.2, 0.2]:
			cyl(plaza, p + Vector3(x, 3.33, z), 0.026, 0.76, cocoa)
	var roof = CylinderMesh.new()
	roof.top_radius = 0.05
	roof.bottom_radius = 0.46
	roof.height = 0.35
	roof.radial_segments = 4
	mesh(plaza, roof, p + Vector3.UP * 3.92, cocoa)
	ball(plaza, p + Vector3.UP * 4.14, Vector3.ONE * 0.17, gold)

func fountain(center):
	var stone = "c49379"
	floor_disc(center + Vector3.UP * 0.7, 1.69, 0.69, stone)
	for y in [0.07, 0.17, 0.62, 0.72]:
		cyl(plaza, center + Vector3.UP * y, 1.77, 0.074, gold if y < 0.1 or y == 0.62 else "f4c79c")
	var water = mat("43bdd4")
	water.roughness = 0.09
	water.metallic = 0.34
	cyl(plaza, center + Vector3.UP * 0.77, 1.57, 0.053, "43bdd4")
	var color = "ae693a"
	cyl(plaza, center + Vector3.UP * 0.96, 0.6, 0.31, color)
	ball(plaza, center + Vector3.UP * 1.4, Vector3(1.06, 1.16, 1.06), color)
	var chef = Node3D.new()
	plaza.add_child(chef)
	chef.position = center + Vector3.UP * 1.87
	chef.rotation.y = 0.49
	ball(chef, Vector3.UP * 0.46, Vector3(1.03, 1.04, 0.99), color)
	ball(chef, Vector3.UP * 1.15, Vector3(1.19, 1.12, 1.16), color)
	ball(chef, Vector3(0, 1.08, 0.56), Vector3(0.31, 0.16, 0.32), gold)
	for d in [-1, 1]:
		ball(chef, Vector3(d * 0.24, 1.19, 0.524), Vector3(0.115, 0.16, 0.092), cocoa)
		ball(chef, Vector3(d * 0.56, 0.78, 0), Vector3(0.71, 0.32, 0.39), color).rotation.z = d * 0.76
		ball(chef, Vector3(d * 0.25, 0.1, 0.23), Vector3(0.36, 0.21, 0.49), gold)
	cyl(chef, Vector3.UP * 1.64, 0.4, 0.34, gold)
	for j in 6:
		ball(chef, Vector3(0.27 * cos(j), 1.88, 0.27 * sin(j)), Vector3.ONE * 0.54, color)
	cyl(chef, Vector3.UP * 0.88, 0.486, 0.15, gold)
	for j in 8:
		var u = Vector3(cos(j * PI / 4), 0, sin(j * PI / 4))
		var prev = center + u * 0.5 + Vector3.UP * 1.13
		for k in range(1, 11):
			var f = k / 10.0
			var q = center + u * (0.5 + 0.95 * f) + Vector3.UP * (1.13 + 2.14 * f - 2.48 * f * f)
			ribbon(plaza, prev, q, 0.018, "a0ecff")
			prev = q
		for k in 3:
			jets.append([ball(plaza, prev, Vector3.ONE * 0.073, "f6ffff"), u, j * 0.145 + k * 0.333, center])
	mat("a0ecff").roughness = 0.1
	mat("a0ecff").emission_enabled = true
	mat("a0ecff").emission = Color("498292")


func batch(root):
	var groups = {}
	for node in root.find_children("*", "MeshInstance3D", true, false):
		if not node.visible or node.has_meta("moving"): continue
		var material = node.material_override
		if material is StandardMaterial3D and material.transparency == 0:
			if not groups.has(material): groups[material] = []
			groups[material].append(node)
	for material in groups:
		if groups[material].size() < 2: continue
		var st = SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		for node in groups[material]:
			st.append_from(node.mesh, 0, root.global_transform.affine_inverse() * node.global_transform)
			node.hide()
			node.mesh = null
		var v = MeshInstance3D.new()
		root.add_child(v)
		v.mesh = st.commit()
		if material in [mat("fff2a5"), mat("f6ffff"), mat("a0ecff"), mat("ffd89d"), mat("60af66"), mat("ffbf6a"), mat("679539"), mat("35764a")]:
			v.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		v.material_override = material

func glow(p, energy, radius):
	var light = OmniLight3D.new()
	plaza.add_child(light)
	light.position = p
	light.light_color = Color("ffb55e")
	light.light_energy = energy
	light.omni_range = radius
	light.omni_attenuation = 0.9

func boutique():
	var g = points[1]
	for j in range(-1, 2):
		var p = g + Vector3(j * 1.15, 2.94, 1.06)
		ball(plaza, p, Vector3.ONE * 0.17, "fff2a5")
		cyl(plaza, p + Vector3.UP * 0.12, 0.13, 0.1, gold)
	glow(g + Vector3(0, 2.4, 1.7), 1.7, 4.2)
	glow(points[0] + Vector3(0, 2.31, 1.73), 0.91, 3.7)
	glow(Vector3(0, 1.83, -6.5), 1.41, 5)
	glow(Vector3(-3.4, 3.64, 2.77), 1.7, 3.8)
	var door = Vector3(0, 0, -8.03)
	for k in 5:
		box(plaza, door + Vector3(0, 0.28 + k * 0.48, -0.1), Vector3(2.52, 0.46, 0.13), "713b28" if k % 2 else "7e4027")
	for j in [-1, 1]:
		ball(plaza, door + Vector3(j * 0.25, 1.31, 0), Vector3.ONE * 0.21, gold)
	box(plaza, door + Vector3(0, 1.26, -0.02), Vector3(0.04, 2.5, 0.08), gold)
	for d in [-1, 1]:
		for j in 2:
			var p = door + Vector3(d * (1.71 - j * 0.34), 0.0, - j * 0.076)
			box(plaza, p + Vector3.UP * 1.56, Vector3(0.15, 3.12, 0.26), gold)
			for k in 7:
				ball(plaza, p + Vector3.UP * (k * 0.4 + 0.17) + Vector3.BACK * 0.15, Vector3.ONE * 0.094, "fff2a5")
		for j in 3:
			var p = door + Vector3(d * (2.62 + j * 0.46), 0.26, - j * 0.75)
			cyl(plaza, p, 0.44, 0.52, biscuit)
			sculpt(plaza, cream, p + Vector3.UP * 0.26, 0.85, gelato)
			strawberry(plaza, p + Vector3.UP * 0.8, 0.65)
	for k in 5:
		box(plaza, door + Vector3(0, 0.063, 0.24 + k * 0.16), Vector3(3.3 + k * 0.15, 0.09 - k * 0.013, 0.18), gelato)
	box(plaza, door + Vector3(0, 0.11, 0.54), Vector3(1.95, 0.03, 1.12), rose)
	star(plaza, door + Vector3(0, 4.41, 0.43), 0.65, true)
	for j in 6:
		var pos = Vector3(-4.48 + j * 1.85, 0, 10)
		for k in 4:
			box(plaza, pos + Vector3(0, 0.51, 0.16 * k), Vector3(1.83, 0.14, 0.14), biscuit)
			box(plaza, pos + Vector3(0, 0.77 + k * 0.16, 0.56), Vector3(1.83, 0.14, 0.14), biscuit)
		for d in [-1, 1]:
			box(plaza, pos + Vector3(d * 0.72, 0.3, 0.2), Vector3(0.11, 0.55, 0.55), cocoa)

func garden():
	var st = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rng = RandomNumberGenerator.new()
	rng.seed = 22187
	var leaf_colors = ["365821", "889633", "748436", "b8ac37", "45612b"]
	for k in 23:
		var a = k * TAU / 23
		var p = Vector3(cos(a), 0, sin(a)) * 13.46
		if p.z < -6.8: continue
		var top = p + Vector3(rng.randf_range(-1, 1), rng.randf_range(3.6, 6.7), 0)
		ribbon(plaza, p, top, 0.23, "6f442c")
		for j in 7:
			var b = j * 2.4
			var v = top + Vector3(cos(b) * 2.02, rng.randf_range(0.6, 2.4), sin(b) * 2.04)
			ribbon(plaza, top - Vector3.UP, v, 0.105, "734328")
			for m in 73:
				var u = Vector3(rng.randfn(), rng.randfn(), rng.randfn()).normalized()
				var origin = v + u * rng.randf_range(0.47, 1.77)
				var forward = u * 0.55 + Vector3.UP * rng.randf_range(-0.26, 0.14)
				var side = forward.cross(Vector3.UP).normalized() * 0.22
				var col = Color(leaf_colors[rng.randi_range(0, 4)]).darkened(0.18 - 0.15 * u.y)
				for pt in [origin, origin + forward * 0.44 + side, origin + forward, origin, origin + forward, origin + forward * 0.49 - side]:
					st.set_normal((Vector3.UP + u * 0.74).normalized())
					st.set_color(col)
					st.add_vertex(pt)
	var foliage = mesh(plaza, st.commit(), Vector3.ZERO, CREAM)
	var m = StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	foliage.material_override = m
	for j in 12:
		var p = Vector3(3.46 * cos(j * PI / 6) - 3.46, 0, 1.55 + sin(j * PI / 6) * 3.46)
		p = (p - Vector3(-3.46, 0, 1.55)) * 0.54 + Vector3(-3.46, 0, 1.55)
		for k in 4:
			var v = p + Vector3(rng.randf_range(-0.27, 0.27), 0.16, rng.randf_range(-0.2, 0.2))
			var l = ball(plaza, v, Vector3(0.19, rng.randf_range(0.44, 0.83), 0.24), "679539" if k % 2 else "35764a")
			l.rotation.z = k * 0.49 - 0.85
			if not k:
				var q = v + Vector3.UP * 0.29
				for h in 5:
					ball(plaza, q + Vector3(0.094 * cos(h * 1.257), 0.094 * sin(h * 1.257), 0), Vector3.ONE * 0.148, gelato)
				ball(plaza, q + Vector3.BACK * 0.053, Vector3.ONE * 0.136, gold)

func contact():
	var sh = Shader.new()
	sh.code = "shader_type spatial;\n render_mode unshaded,blend_mix,depth_draw_never,cull_disabled;\n void fragment(){\n  float d=distance(UV,vec2(.5))*2.;\n  ALBEDO=vec3(.1,.027,.013);\n  ALPHA=.64*(1.-smoothstep(.1,1.,d));\n }"






	var m = ShaderMaterial.new()
	m.shader = sh
	var quad = PlaneMesh.new()
	quad.size = Vector2(1.7, 1.3)
	var v = mesh(self, quad, Vector3.ZERO, CREAM)
	v.material_override = m
	v.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return v

var blob

func barrier(p, size):
	var b = StaticBody3D.new()
	plaza.add_child(b)
	b.position = p
	var shape = BoxShape3D.new()
	shape.size = size
	solid(b, shape, Vector3.ZERO)

func surrounds():
	barrier(Vector3(0, 3, -11.5), Vector3(9, 6, 6.92))
	barrier(points[1] + Vector3(0, 1.6, -0.91), Vector3(3.7, 3.2, 0.38))
	barrier(points[0] + Vector3(0, 2, 0), Vector3(1.94, 4, 1.94))
	for d in [-1, 1]:
		barrier(points[1] + Vector3(d * 1.59, 1.62, 0), Vector3(0.5, 3.23, 2.2))
	for i in 24:
		var a = TAU * i / 24
		var u = Vector3(cos(a), 0, sin(a))
		var pos = u * (20 + 2 * sin(i * 2.4))
		for j in 4:
			var off = Vector3(sin(i * 5 + j) * 1.2, 0, cos(i * 3 + j) * 1.2)
			var h = 2.8 + sin(i * 2 + j * 3) * 1.2
			var col = ["496442", "768040", "6f8236", "3b634b"][(i + j) % 4]
			ball(plaza, pos + off + Vector3.UP * (h * 0.15), Vector3(3.8, h, 3.8), col)
	for k in 16:
		var a = k * TAU / 16
		var u = Vector3(cos(a), 0, sin(a))
		var p = u * 1.72 + Vector3(-3.46, 0.37, 1.55)
		var deco = box(plaza, p, Vector3(0.078, 0.39, 0.04), gold)
		deco.rotation.y = - a
	for d in [-1, 1]:
		var pos = Vector3(4.39 * d, 0, -10.7)
		for j in 4:
			var t = j * 0.73 - 1
			var w = Vector3(sin(t), 0, cos(t))
			var frame = ball(plaza, pos + w * 1.035 + Vector3.UP * 3.48, Vector3(0.52, 1.21, 0.12), cocoa)
			frame.rotation.y = t
			var pane = ball(plaza, pos + w * 1.095 + Vector3.UP * 3.48, Vector3(0.35, 1, 0.065), "fff2a5")
			pane.rotation.y = t
		for k in 4:
			var p = points[0] + Vector3(0.96 * d, 0.61 + k * 0.19, 0.83)
			ball(plaza, p, Vector3.ONE * 0.095, gold)
	var glow_mat = mat("ffbf6a")
	glow_mat.emission_enabled = true
	glow_mat.emission = Color("fa914a")
	for j in range(0, 7):
		var a = (j - 3) * 0.49
		var window = box(plaza, Vector3(3.49 * sin(a), 4.7, 3.49 * cos(a) - 13), Vector3(0.52, 0.98, 0.08), "ffbf6a")
		window.rotation.y = a



const TRACK = [11, 11, 10, 10.6, 11.8, 12.55, 11, 9.35, 9.8,
	11, 11, 12.7, 12, 10.45, 9, 9.35, 10.5, 11,
	11, 12.85, 12.35, 10.55, 9, 8.75, 10.3, 11.45, 11,
	11, 11.8, 12.5, 10.5, 9, 9.5, 10.7, 11, 11, 11]
const GEARS = [1, 5, 9, 13, 16, 18, 22, 25, 27, 29, 32, 34]
const BEAMS = [6, 14, 23, 33]
const SWING = [5, 16, 22, 29, 34]
const LIFTS = [7, 15, 24]
const TRACK_TITLES = ["歯車の焼き菓子工房", "とろけるチョコの小道", "星のバネと空中列車", "時計塔の最後の試練"]
var station_view = 0.0
var wheels = []
var hoops = []
var blades = []
var spring
var quick = false
var trial_short = OS.get_cmdline_user_args().has("shortcut")
var progress_on_spring = false
var recipe = {
	"Carriage": preload("res://models/Carriage.glb"),
	"Biscuit": preload("res://models/Biscuit.glb"),
	"Chalet": preload("res://models/Chalet.glb"),
	"Wafer": preload("res://models/Wafer.glb"),
	"Spring": preload("res://models/Spring.glb"),
	"Donut": preload("res://models/Donut.glb")
}

func model(kind, root, p, s = 1.0):
	var scene = recipe[kind].instantiate()
	root.add_child(scene)
	scene.position = p
	scene.scale = Vector3.ONE * s
	return scene

func make_clockwork():
	spring = StaticBody3D.new()
	add_child(spring)
	spring.position = Vector3.RIGHT.rotated(Vector3.UP, 19.07 * STEP) * 8.14 + Vector3.UP * (at(18).y + 0.85)
	var shape = CylinderShape3D.new()
	shape.radius = 1.09
	shape.height = 0.29
	solid(spring, shape, Vector3.DOWN * 0.145)
	model("Spring", spring, Vector3.ZERO)
	sign3(spring, "★ 近道", Vector3(-0.45, 1.47, 0), 0.41)
	for i in SWING:
		var pivot = Node3D.new()
		pads[i].add_child(pivot)
		pivot.position = Vector3(0, 4.71, 0)
		hoops.append([i, pivot])
		if orbit:
			var core = ball(pivot, Vector3.DOWN * 3.82, Vector3.ONE * 1.52, "ff8666")
			var halo = TorusMesh.new()
			halo.inner_radius = 0.58
			halo.outer_radius = 0.78
			mesh(core, halo, Vector3.ZERO, gold).rotation.z = 0.42
		else:
			var ring = model("Donut", pivot, Vector3.DOWN * 3.82)
			ring.rotation.x = PI / 2
		for d in [-1, 1]:
			ribbon(pivot, Vector3(d * 0.24, 0, 0), Vector3(0.36 * d, -3.1, 0), 0.047, gold)
		ball(pads[i], Vector3.UP * 4.71, Vector3.ONE * 0.54, gold)
		ribbon(pads[i], Vector3.UP * 4.71, Vector3(16.88 - radius_at(i), 4.71, 0), 0.122, cocoa)
	for i in LIFTS:
		for d in [-1, 1]:
			var p = at(i) + Vector3.RIGHT.rotated(Vector3.UP, i * STEP) * 1.64 * d
			ribbon(self, p + Vector3.UP * 2.1, p - Vector3.UP * 2.1, 0.049, gold)
			ball(self, p + Vector3.UP * 2.1, Vector3.ONE * 0.29, rose)
		sign3(pads[i], "↑", Vector3.UP * 0.5, 0.51)
	if orbit: return
	for j in 12:
		var a = j * TAU / 12
		var v = Vector3.RIGHT.rotated(Vector3.UP, a)
		var p = v * 15.42 + Vector3.UP * (at(roundi(j * 1.5)).y - 1.12)
		for offset in [0, 1]:
			if (j + offset) % 2 == 1: continue
			var q = p + Vector3.UP * 20.9 * offset
			var n = model("Chalet", self, q, 0.84)
			n.rotation.y = a - PI / 2
			var tray = cyl(self, q - Vector3.UP * 0.22, 1.87, 0.38, biscuit)
			cyl(tray, Vector3.DOWN * 0.19, 1.89, 0.12, gelato)
			var spindle = Node3D.new()
			add_child(spindle)
			spindle.position = q - v * 1.1 + Vector3.UP * 2.55
			spindle.rotation.y = a - PI / 2
			var sail = Node3D.new()
			spindle.add_child(sail)
			blades.append(sail)
			for k in 4:
				var arm = Node3D.new()
				sail.add_child(arm)
				arm.rotation.z = PI * 0.5 * k
				box(arm, Vector3(0, 0.61, 0), Vector3(0.074, 1.24, 0.074), cocoa)
				box(arm, Vector3(0.119, 0.88, 0), Vector3(0.249, 0.73, 0.067), gelato if k % 2 else PINK)
			ball(sail, Vector3.ZERO, Vector3.ONE * 0.33, gold)
	for j in 5:
		var y = j * 10.4 - 2.44
		var ring = TorusMesh.new()
		ring.inner_radius = 16.38
		ring.outer_radius = 16.71
		ring.rings = 80
		ring.ring_segments = 6
		mesh(self, ring, Vector3.UP * y, gold)
		for k in 36:
			var p = Vector3.RIGHT.rotated(Vector3.UP, k * TAU / 36) * 16.41 + Vector3.UP * (y - 0.15)
			ball(self, p, Vector3.ONE * 0.32, "fff2a5")

func clockwork(dt):
	for i in LIFTS:
		pads[i].position = at(i) + Vector3.UP * 0.97 * sin(1.62 * clock + i + (2.25 if i == 24 else 0.0))
	for wheel in wheels:
		wheel.rotation.y = clock * 0.85
	for node in blades:
		node.rotation.z = clock * 0.84
	for pair in hoops:
		var i = pair[0]
		var pivot = pair[1]
		var speed = 1.53 + i * 0.023
		var phase = clock * speed + i
		pivot.rotation.z = 0.87 * sin(phase)
		var center = pivot.to_global(Vector3.DOWN * 3.82)
		var delta = pads[i].global_transform.basis.inverse() * (hero.position + Vector3.UP * 0.84 - center)
		if abs(delta.z) < 0.66 and Vector2(delta.x, delta.y).length() < 1.3 and abs(delta.y) < 1.51 and cooldown <= 0:
			force = Vector3.RIGHT.rotated(Vector3.UP, i * STEP) * sign(cos(phase)) * 12.8
			hero.velocity.y = 4.4
			cooldown = 0.82
	if hero.is_on_floor() and stage in GEARS and hero.velocity.y <= 0:
		var p = hero.position - pads[stage].position
		hero.position += p.rotated(Vector3.UP, dt * 0.85) - p

func advice():
	if stage == LAST: return "門の中央をくぐろう"
	if progress_on_spring: return "星の大ジャンプ！ チョコへ向かおう"
	if stage == 19: return "列車が駅に近づいたら屋根に乗ろう"
	if stage == 20: return "次の足場まで乗ってからジャンプ！"
	if stage == 18: return "左の星は近道　右は通常ルート"
	if stage + 1 in SWING: return "ドーナツが横に振れたら着地！"
	if stage + 1 in BEAMS: return "細いウエハースの中心を狙おう"
	if stage + 1 in LIFTS: return "昇降台が下がるのを待とう"
	if stage in LIFTS: return "高い位置から次の足場へ"
	if stage % 9 in [7, 8]: return "プリンで自動ジャンプ！"
	if stage in [10, 11, 12, 20, 21, 29, 30, 31]: return "チョコは踏むと溶けるよ"
	if stage + 1 in [4, 13, 25, 32]: return "回転キャンディを跳び越えよう"
	if stage in GEARS: return "歯車と一緒に回るよ"
	return "足元の影を見て着地しよう"

func track_point(t):
	var u = Vector3.RIGHT.rotated(Vector3.UP, STEP * 20)
	return at(20) + u * (0.56 + 0.19 * t) + Vector3.FORWARD.rotated(Vector3.UP, STEP * 20) * t * 2.02 + Vector3.UP * 0.54 * t

func station():
	for d in [-1, 1]:
		var off = Vector3.RIGHT.rotated(Vector3.UP, STEP * 20) * d * 1.02 - Vector3.UP * 1.55
		ribbon(self, track_point(-1.36) + off, track_point(1.36) + off, 0.08, gold)
	for k in range(-4, 5):
		var tie = box(self, track_point(k * 0.31) - Vector3.UP * 1.69, Vector3(2.84, 0.18, 0.24), cocoa)
		tie.rotation.y = 20 * STEP
	sign3(pads[19], "駅", Vector3(0.8, 1.25, 0), 0.42)

func prepare_stage():

	var trim = Node3D.new()
	world.add_child(trim)
	for n in world.get_children():
		if n is MeshInstance3D and n not in icing: n.reparent(trim)
	batch(trim)
	for p in poles: batch(p)
	for b in blades: batch(b)
	for i in range(1, LAST):
		if i not in SWING and i not in [4, 13, 25, 32]: batch(pads[i])
	for v in world.find_children("*", "MeshInstance3D", true, false):
		if v.get_parent() != trim: v.visibility_range_end = 26.0

func enter_course(space):
	if space != orbit:
		# Keep the plaza, player and outfits. Only one course owns physics bodies.
		world.free()
		for group in [pads, poles, icing, hoops, wheels, blades]:
			group.clear()
		world = Node3D.new()
		stand = Node3D.new()
		orbit = space
		add_child(world)
		var existing = get_children()
		build()
		for node in get_children():
			if node not in existing: node.reparent(world)
		prepare_stage()
	begin()

func radius_at(i):
	if not orbit or i in [0, 18, 19, 20, 21, LAST]: return TRACK[i]
	return 10.65 + 1.42 * sin(i * 0.81)

func moon_pad(body, r, i):
	var light = ["78eeff", "bca4ff", "70ecc4"][i % 3]
	if i in [11, 12, 21, 30, 31]: light = "ff74ab"
	if i % 9 == 8: light = "ffcc42"
	var rotor = Node3D.new()
	body.add_child(rotor)
	if i in GEARS: wheels.append(rotor)
	cyl(rotor, Vector3.DOWN * 0.36, r * 0.93, 0.56, "353969")
	cyl(rotor, Vector3.DOWN * 0.24, r, 0.1, gold)
	cyl(rotor, Vector3.DOWN * 0.08, r, 0.16, light)
	cyl(rotor, Vector3.DOWN * 0.021, r * 0.87, 0.05, "484f99")
	star(rotor, Vector3.UP * 0.01, r * 0.42, false)
	for k in 12:
		var a = k * TAU / 12
		var axis = Vector3.RIGHT.rotated(Vector3.UP, a)
		box(rotor, axis * r * 0.75 + Vector3.UP * 0.014, Vector3(0.19, 0.025, 0.06), light).rotation.y = a
		ball(rotor, axis * r * 0.94 + Vector3.DOWN * 0.4, Vector3.ONE * 0.16, light)
	if i % 9 == 8: sign3(body, "↑↑", Vector3(0, 0.55, -0.84), 0.55)

func observatory():
	var rng = RandomNumberGenerator.new()
	rng.seed = 3642
	for k in 48:
		var a = TAU * k / 48
		var axis = Vector3.RIGHT.rotated(Vector3.UP, a)
		box(self, axis * 17.4 + Vector3.UP * 21, Vector3(0.35, 58, 2.36), "222451" if k % 2 else "292d61").rotation.y = a
		if k % 4 == 0:
			cyl(self, axis * 17 + Vector3.UP * 21, 0.13, 58, gold)
		for j in 9:
			var p = axis * 16.95 + Vector3.UP * (j * 6 + rng.randf_range(-4, 1))
			var size = rng.randf_range(0.05, 0.21)
			ball(self, p, Vector3.ONE * size, CREAM if j % 2 else "90dfff")
	for k in 10:
		var center = Vector3.UP * (k * 5 - 2)
		var col = ["8575db", "ff986f", "58caca", "dc77ba"][k % 4]
		ball(self, center, Vector3.ONE * 4.2, col)
		for j in 2:
			var ring = TorusMesh.new()
			ring.inner_radius = 2.42 + j * 0.62
			ring.outer_radius = ring.inner_radius + (0.28 if j == 0 else 0.09)
			ring.rings = 48
			ring.ring_segments = 8
			mesh(self, ring, center, gold if j else CREAM).rotation = Vector3(0.32, k, 0.45)
		for j in 6:
			var a = j * TAU / 6 + k
			var axis = Vector3.RIGHT.rotated(Vector3.UP, a)
			var point = center + axis * 16.2 + Vector3.UP * sin(a * 3)
			ball(self, point, Vector3.ONE * 0.48, gold)
			var next = center + axis.rotated(Vector3.UP, TAU / 6) * 16.2 - Vector3.UP * sin(a * 3)
			ribbon(self, point, next, 0.042, "8eaaff")
			ball(self, center + axis * 4.1, Vector3.ONE * 0.39, CREAM)
	cyl(self, Vector3.DOWN * 3.5, 18, 1, "23204e")
