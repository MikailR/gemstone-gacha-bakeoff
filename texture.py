from PIL import Image
import numpy as np
rng=np.random.default_rng(1)
y,x=np.mgrid[0:1152,0:2400];x=x/2400;y=y/1152
def fold(a,w):
 return np.exp(-(a/w)**2)
t=y*.74+x*1.21-.22*np.sin(x*4+y*1.7)+.035*np.cos(x*8-y*3)
v=np.zeros_like(t)
for c,w,b in [(1.08,.145,.88),(1.26,.07,.27),(1.52,.15,.72),(1.81,.055,.58),(1.96,.085,1),(2.17,.066,.53),(2.32,.1,1)]:
 a=t-c
 v+=b*(fold(a,w)+.36*fold(a+.05,w*.47)-.48*fold(a-w,w*.76))
v=np.maximum(v,0)*(.78+.18*np.sin(x*17+y*4))
v+=.34*fold(x-.68,.27)*fold(y-.5,.5)
v*=np.clip((x-.25)*2,0,1)
v=v*(1+rng.normal(0,.052,v.shape))
rgb=np.stack([17+101*v,11+16*v+9*v*v,13+29*v],axis=-1)+rng.normal(0,1.6,(*x.shape,1))
Image.fromarray(rgb.clip(0,255).astype('uint8')).save('public/assets/silk.webp',quality=89)
a=rng.normal(125,44,(560,420))
Image.fromarray(a.clip(0,255).astype('uint8')).save('public/assets/grain.webp',quality=90)
