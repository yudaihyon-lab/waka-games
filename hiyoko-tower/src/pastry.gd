extends RefCounted



static func spin(profile, flute = 0, twist = 0.0, drip = 0.0, grain = 0.0, sides = 64):
	var st = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for j in profile.size():
		var ring = profile[j]
		var f = float(j) / (profile.size() - 1)
		for k in sides:
			var a = k * TAU / sides
			var r = ring[0] * (1.0 + ring[2] * cos(flute * a + f * twist) + grain * (sin(a * 21 + j) + cos(a * 29 - j)))
			var y = ring[1] - drip * pow(1.0 - f, 3) * (0.54 + 0.4 * cos(12 * a) + 0.17 * sin(7 * a))
			var bend = 0.14 * pow(f, 5) if twist else 0.0
			st.set_uv(Vector2(float(k) / sides, f))
			st.add_vertex(Vector3(r * cos(a) + bend, y, r * sin(a)))
			if j > 0:
				var u = (j - 1) * sides + k
				var v = (j - 1) * sides + (k + 1) % sides
				for idx in [u, v, u + sides, v, v + sides, u + sides]: st.add_index(idx)
	st.generate_normals()
	return st.commit()

static func dome():
	return spin([[0, -0.23, 0], [0.9, -0.23, 0], [0.99, -0.19, 0], [1, -0.13, 0], [0.985, -0.08, 0], [0.95, -0.047, 0], [0.87, -0.019, 0], [0.67, 0, 0], [0, 0.012, 0]], 0, 0, 0, 0.002)
static func lace():
	return spin([[0, -0.06, 0], [0.94, -0.065, 0], [1, -0.045, 0], [0.98, 0, 0], [1, 0.028, 0], [0.96, 0.064, 0], [0, 0.07, 0]], 0, 0, 0, 0.016)
static func glaze():
	return spin([[0.96, -0.14, 0], [1.006, -0.18, 0], [1.029, -0.12, 0], [1.03, -0.069, 0], [1.018, -0.023, 0], [0.99, 0, 0], [0, 0, 0]], 0, 0, 0.39, 0, 120)
static func cream():
	return spin([[0, 0, 0], [0.36, 0, 0.17], [0.45, 0.09, 0.22], [0.44, 0.23, 0.23], [0.36, 0.39, 0.22], [0.25, 0.5, 0.22], [0.13, 0.6, 0.2], [0.055, 0.7, 0.18], [0, 0.8, 0]], 7, 6.5)
static func berry():
	return spin([[0, 0, 0], [0.24, 0, 0], [0.34, 0.1, 0], [0.36, 0.22, 0], [0.31, 0.4, 0], [0.23, 0.56, 0], [0.13, 0.68, 0], [0, 0.72, 0]])
static func hat():
	return spin([[0, 0, 0], [0.53, 0, 0], [0.63, 0.03, 0.04], [0.68, 0.16, 0.07], [0.56, 0.3, 0.06], [0.28, 0.4, 0.04], [0, 0.43, 0]], 8)
