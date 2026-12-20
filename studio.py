import bpy as b, math as m, random, os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=12
s.cycles.max_bounces=20
s.cycles.transmission_bounces=18
s.cycles.glossy_bounces=18
s.cycles.use_denoising=True
s.render.resolution_x=s.render.resolution_y=720
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Very High Contrast'
s.world=b.data.worlds.new('Charcoal')
s.world.color=(.065,)*3
b.ops.object.camera_add(location=(0,0,6))
s.camera=b.context.object
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=2.24
random.seed(9)
for i in range(57):
 a=random.uniform(0,m.tau); z=random.uniform(-.98,.98); r=m.sqrt(1-z*z)
 b.ops.mesh.primitive_plane_add(size=2,location=(4*r*m.cos(a),4*r*m.sin(a),z*4))
 o=b.context.object
 o.rotation_euler=(-o.location).to_track_quat('Z','Y').to_euler()
 o.scale=(random.uniform(.12,1.15),random.uniform(.4,1.9),1)
 o.visible_camera=False
 mat=b.data.materials.new('silk');mat.use_nodes=True
 nd=mat.node_tree
 light=nd.nodes.new('ShaderNodeEmission')
 light.inputs[1].default_value=random.choice([.6,2,6,14,35])
 nd.links.new(light.outputs[0],nd.nodes.get('Material Output').inputs[0])
 o.data.materials.append(mat)
for name,col,ratio,power,tilt in [('ruby',(.99,.008,.039),.8,.96,.24),('sapphire',(.008,.087,1),.89,.8,.32),('emerald',(.005,.94,.36),.76,.39,.23),('topaz',(1,.32,.04),.94,1,.31),('aqua',(.03,.82,1),.8,.72,.29),('spinel',(.88,.045,.23),.97,.88,.17)]:
 if os.path.exists('originals/'+name+'.png'):continue
 v=[];f=[]
 def ring(n,r,h,off=0):
  ids=[]
  for i in range(n):
   t=(i+off)*m.tau/n
   def curve(x):return m.copysign(abs(x)**power,x)
   ids.append(len(v));v.append((curve(m.cos(t))*ratio*r,curve(m.sin(t))*r,h))
  return ids
 if name=='emerald':
  rings=[ring(8,r,h,.5) for r,h in [(.6,.24),(.74,.186),(.88,.11),(1,.018),(1,-.015),(.83,-.18),(.59,-.34),(.32,-.5),(.06,-.61)]]
  f.append(rings[0])
  for a,c in zip(rings,rings[1:]):
   for i in range(8):f.append([a[i-1],c[i-1],c[i],a[i]])
  f.append(rings[-1][::-1])
 else:
  n=12
  a=ring(n,.52,.25);c=ring(n,.78,.17,.5);d=ring(n*2,1,.015);e=ring(n*2,1,-.014);g=ring(n,.76,-.235,.5);k=ring(n,.24,-.55);v.append((0,0,-.65))
  f.append(a)
  for i in range(2*n):f.append([d[i-1],e[i-1],e[i],d[i]])
  for i in range(n):
   j=2*i
   f.extend([[a[i-1],c[i-1],a[i]],[a[i],c[i-1],d[j],c[i]],[c[i-1],d[j-2],d[j-1]],[c[i-1],d[j-1],d[j]],[e[j-2],g[i-1],e[j-1]],[e[j-1],g[i-1],e[j]],[e[j],g[i-1],k[i],g[i]],[k[i-1],k[i],g[i-1]][::-1],[k[i],k[i-1],len(v)-1]])
 mesh=b.data.meshes.new(name);mesh.from_pydata(v,[],f)
 o=b.data.objects.new(name,mesh);s.collection.objects.link(o)
 o.rotation_euler=(tilt,-.145,.04)
 mat=b.data.materials.new(name);mat.use_nodes=True; nd=mat.node_tree
 glass=nd.nodes.new('ShaderNodeBsdfGlass');glass.inputs['IOR'].default_value=1.755;glass.inputs['Roughness'].default_value=.003
 absn=nd.nodes.new('ShaderNodeVolumeAbsorption')
 absn.inputs[0].default_value=(*col,1);absn.inputs[1].default_value=2.35
 out=nd.nodes.get('Material Output')
 nd.links.new(glass.outputs[0],out.inputs[0]);nd.links.new(absn.outputs[0],out.inputs[1]);o.data.materials.append(mat)
 s.render.filepath=os.path.abspath('originals/'+name+'.png')
 b.ops.render.render(write_still=True)
 b.data.objects.remove(o,do_unlink=True)
