import bpy,json,math
bpy.ops.wm.read_factory_settings(use_empty=True)
out={}
def part(name,x,y,z,w,h,d,r,color,tilt=0):
    bpy.ops.mesh.primitive_cube_add(location=(x,-z,y))
    o=bpy.context.object
    o.name=name
    o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.x=tilt
    b=o.modifiers.new('Rounded edges','BEVEL')
    b.width=r
    b.segments=4
    m=bpy.data.materials.get(color) or bpy.data.materials.new(color)
    m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
    o.data.materials.append(m)
def export(name):
    col=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    batches=out[name]={}
    for o in list(bpy.context.scene.collection.objects):
        mesh=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        mesh.calc_loop_triangles()
        verts,idx=batches.setdefault(o.data.materials[0].name,[[],[]])
        base=len(verts)//3
        for v in mesh.vertices:
            x,y,z=o.matrix_world@v.co
            verts.extend(round(n,4) for n in (x,z,-y))
        for f in mesh.loop_triangles:
            idx.extend(base+i for i in f.vertices)
        col.objects.link(o)
        bpy.context.scene.collection.objects.unlink(o)
metal='88949c'
dark='253041'
for s in (-1,1):
    part('Pedestal',s*.62,.215,0,.12,.43,.48,.035,metal)
    part('Foot',s*.62,.04,0,.23,.08,.63,.03,dark)
part('Frame',0,.37,0,2.24,.09,.24,.03,dark)
for i in range(4):
    x=(i-1.5)*.57
    part('Seat',x,.47,0,.55,.14,.57,.065,'396080')
    part('Back',x,.78,-.26,.55,.64,.11,.052,'416989',-.16)
for i in range(5):
    x=(i-2)*.57
    part('Arm',x,.68,0,.053,.06,.47,.026,metal)
    part('Support',x,.54,.17,.05,.28,.05,.02,metal)
export('bench')
part('Cab',0,1.32,0,2.94,3.24,1,.22,'bfc8cd')
part('Glass surround',0,1.83,.43,2.88,2.1,.23,.11,'111922')
for s in (-1,1):
    part('Windshield',s*.647,1.86,.544,1.26,1.17,.035,.017,'304756')
    part('Lamp',s*1.06,2.62,.56,.38,.14,.03,.014,'fff4cf')
    part('Tail',s*1.19,1.04,.56,.23,.08,.03,.01,'e83423')
    part('Wiper',s*.68,1.42,.574,.84,.035,.02,.008,'101721')
part('Band',0,.63,.48,2.88,.42,.16,.079,'ff580a')
part('Skirt',0,-.21,.27,2.66,.64,.52,.14,metal)
part('Coupler',0,-.24,.6,.46,.28,.48,.05,dark)
export('cab')
for o in bpy.data.collections['bench'].objects:o.location.x+=4
bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath('//station.blend') if bpy.data.filepath else __import__('os').path.abspath('studio/station.blend'),compress=True)
json.dump(out,open('models.json','w'),separators=(',',':'))
