import bpy as b, math, os, numpy as np
from math import pi,sin,cos
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=18
s.cycles.max_bounces=18
s.cycles.transmission_bounces=16
s.cycles.glossy_bounces=14
s.cycles.use_denoising=True
s.render.resolution_x=s.render.resolution_y=680
s.render.film_transparent=True
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
b.ops.object.camera_add(location=(0,0,6))
s.camera=b.context.object
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=2.84
w=s.world=b.data.worlds.new('Studio')
w.use_nodes=True
nt=w.node_tree
env=nt.nodes.new('ShaderNodeTexEnvironment')
im=b.data.images.new('strips',width=1024,height=512,float_buffer=True)
y,x=np.mgrid[:512,:1024]
a=.04+np.maximum(0,np.cos(x*.032+y*.011))**8*2.8+((y<245)&(y>160))*.45
for u,v,h,k in [(260,310,65,140),(710,335,70,45),(480,310,14,130),(56,340,15,100),(550,130,100,14),(190,373,40,14),(820,180,20,80),(950,400,50,75)]:
 a[(abs(x-u)<h)&(abs(y-v)<k)]=12
im.pixels=np.stack((a,a,a,a*0+1),axis=2).astype('f').flatten()
env.image=im
nt.links.new(env.outputs[0],nt.nodes.get('Background').inputs[0])
for idx,(rgb,shape,rot) in enumerate([((.21,.87,1),1,-.45),((.078,.94,.53),2,.28),((1,.058,.17),0,-.28),((.12,.28,1),3,-.37)]):
 V=[];F=[]
 def ring(R,Z,N=16,offset=0):
  pts=[]
  for j in range(N):
   ang=(j+offset)*2*pi/N
   x,y=cos(ang),sin(ang)
   if shape==2:x,y=[(1,.72),(.72,1),(-.72,1),(-1,.72),(-1,-.72),(-.72,-1),(.72,-1),(1,-.72)][j]
   if shape==3:x,y=[math.copysign(abs(t)**.68,t) for t in (x,y)]
   pts.append(len(V));V.append((x*R*(.82 if shape==2 else 1),y*R*[1.25,1.17,1.09,1.14][shape],Z))
  return pts
 def join(a,d):
  for j in range(len(a)):F.append([a[j-1],d[j-1],d[j],a[j]])
 if shape==2:
  a=ring(.57,.31,8);F.append(a)
  for R,Z in [(.75,.225),(.91,.12),(1,.02),(1,-.02),(.87,-.19),(.63,-.42),(.36,-.60),(.035,-.78)]:
   d=ring(R,Z,8);join(a,d);a=d
  F.append(a[::-1])
 else:
  N=10
  a=ring(.55,.32,N);F.append(a)
  c=ring(.815,.205,N,.5)
  d=ring(1,.02,N*2);e=ring(1,-.018,N*2);join(d,e)
  g=ring(.735,-.257,N,.5)
  p=len(V);V.append((0,0,-.91))
  for j in range(N):
   k=j*2
   F.extend([[a[j-1],c[j-1],a[j]],[a[j],c[j-1],d[k],c[j]],[c[j-1],d[k-2],d[k-1]],[c[j-1],d[k-1],d[k]],[e[k-1],g[j-1],e[k]],[e[k-2],g[j-1],e[k-1]],[e[k],g[j-1],p,g[j]]])
 m=b.data.meshes.new('Facets');m.from_pydata(V,[],F);m.update()
 ob=b.data.objects.new('Cut',m);s.collection.objects.link(ob)
 ob.rotation_euler=(.21,.19,rot)
 mat=b.data.materials.new('Crystal');mat.use_nodes=True;nt=mat.node_tree
 glass=nt.nodes.new('ShaderNodeBsdfGlass');glass.inputs[0].default_value=(*rgb,1);glass.inputs['Roughness'].default_value=.009;glass.inputs['IOR'].default_value=1.69
 nt.links.new(glass.outputs[0],nt.nodes.get('Material Output').inputs[0]);ob.data.materials.append(mat)
 s.render.filepath=os.path.abspath('public/assets/gem%d.png'%idx)
 b.ops.render.render(write_still=True)
 b.data.objects.remove(ob,do_unlink=True)
