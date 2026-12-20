from PIL import Image,ImageDraw,ImageFilter
import numpy as np,random
np.random.seed(9);random.seed(9)
W,H=1920,1280
y,x=np.mgrid[:H,:W].astype('f');x=x/W-.5;y=y/H
def noise(w,h):
 return np.array(Image.fromarray(np.random.normal(size=(h,w)).astype('f')).resize((W,H),Image.Resampling.BICUBIC))
def bell(v):return np.exp(-v*v)
def rgb(a,c):return a[:,:,None]*np.array(c,dtype='f')
f=sum(noise(5*2**j,4*2**j)/1.6**j for j in range(7))
d=x+.79*y-.433
rays=np.interp((d/(1+y)).ravel(),np.linspace(-1,1,1200),np.random.rand(1200)).reshape(y.shape)
L=(bell(d/.235)*.33+bell(d/.12)*.23+bell((d-.105)/.016)*.09+bell((d+.04)/.036)*.22+bell((d+.133)/.006)*.065+bell((d-.132)/.002)*.08)*(.88+.17*rays+.105*f)*bell(y/.73)
bg=rgb(L,[108,128,124])+rgb(bell(x/.265)*bell((y-.48)/.34)*(1+.12*f),[13,40,33])
for j in range(3):bg[:,:,j]+=bell((d+.15+j*.009)/.016)*36*bell((y-.21)/.19)
for i in range(2):
 a=noise(35,430)*.45+noise(15,140)+.17*noise(240,970)
 h=y-.755+.005*a
 r=np.sqrt((h*5)**2+x*x)
 wave=bell(np.sin(r*73+a*.65)/.26)
 g=bell(x/.24)*bell(h/.054)
 bg+=rgb(g*(wave*32+12)*np.maximum(0,1+a*.8),[.25,.84,.68])
 bg+=rgb(g*wave*(a>1.9)*37,[.9,1,.97])
bg+=rgb(bell(x/.14)*bell((y-.75)/.014),[37,144,100])
bg+=rgb(np.random.randn(H,W)*2.8,[1,1,1])
im=Image.fromarray(np.clip(bg,0,255).astype('uint8'))
draw=ImageDraw.Draw(im,'RGBA')
for _ in range(1800):
 X=random.randrange(W);Y=random.randrange(1010);R=random.random()**6*2.4
 draw.ellipse((X-R,Y-R,X+R,Y+R),(255,245,203,random.randrange(15,126)))
im.save('public/assets/light.webp',quality=90)
