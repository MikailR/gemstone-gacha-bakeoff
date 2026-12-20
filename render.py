import bpy as b, math as m,os,sys
s=b.context.scene
b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
s.render.engine='CYCLES'
s.cycles.samples=22
s.cycles.use_denoising=True
s.cycles.max_bounces=22
s.cycles.transmission_bounces=20
s.render.film_transparent=True
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
w=s.world.node_tree
env=w.nodes.new('ShaderNodeTexEnvironment')
env.image=b.data.images.load(os.path.abspath('studio.png'))
w.links.new(env.outputs[0],w.nodes['Background'].inputs[0])
w.nodes['Background'].inputs[1].default_value=3
b.ops.object.camera_add(location=(0,0,6))
s.camera=b.context.object
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=3.45
for i in map(int,sys.argv[sys.argv.index('--')+1:]):
 verts=[];faces=[]
 n=[32,24,16,8][i]
 rings=[(.01,-.94),(.45,-.59),(.77,-.29),(1,0),(1,.043),(.88,.21),(.61,.336)] if i!=3 else [(.03,-.92),(.31,-.75),(.59,-.52),(.81,-.29),(1,0),(1,.04),(.94,.145),(.83,.24),(.68,.303)]
 for j,(r,z) in enumerate(rings):
  for k in range(n):
   a=(k+(j%2)*.5)*m.tau/n
   x,y=r*m.cos(a),r*m.sin(a)*[1.02,1.34,1.17,1.3][i]
   if i==2:x,y=[m.copysign(abs(v)**.63,v)*r for v in (m.cos(a),m.sin(a))];y*=1.19
   if i==3:
    x,y=[(1,1.04),(.74,1.3),(-.74,1.3),(-1,1.04),(-1,-1.04),(-.74,-1.3),(.74,-1.3),(1,-1.04)][k]
    x*=r;y*=.28+r if y>0 else .28+r
    y=y/1.28
   verts.append((x,y,z))
   if j:
    u=(j-1)*n+k;v=(j-1)*n+(k+1)%n
    if i==3:faces.append((u,v,v+n,u+n))
    else:faces.extend([(u,v,u+n),(v,v+n,u+n)] if j%2 else [(u,v,v+n),(u,v+n,u+n)])
 faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
 mesh=b.data.meshes.new('cut');mesh.from_pydata(verts,[],faces)
 obj=b.data.objects.new('stone',mesh);s.collection.objects.link(obj)
 obj.rotation_euler=(.32,-.39,-.36 if i!=3 else -.48)
 bevel=obj.modifiers.new('edge','BEVEL');bevel.width=.006;bevel.segments=3
 mat=b.data.materials.new('mineral');mat.use_nodes=True;mesh.materials.append(mat)
 t=mat.node_tree;g=t.nodes.new('ShaderNodeBsdfGlass');g.inputs['Roughness'].default_value=.014;g.inputs['IOR'].default_value=1.64
 c=[(.08,.7,.98,1),(.09,.2,1,1),(1,.035,.09,1),(.025,1,.45,1)][i]
 g.inputs[0].default_value=tuple(.12+.88*v for v in c)
 vol=t.nodes.new('ShaderNodeVolumeAbsorption');vol.inputs[0].default_value=c;vol.inputs[1].default_value=.85
 out=t.nodes['Material Output'];t.links.new(g.outputs[0],out.inputs[0]);t.links.new(vol.outputs[0],out.inputs[1])
 s.render.resolution_x=s.render.resolution_y=900 if i==3 else 650
 s.render.filepath=os.path.abspath('public/assets/%s.png'%i)
 b.ops.render.render(write_still=True)
 b.data.objects.remove(obj,do_unlink=True)
