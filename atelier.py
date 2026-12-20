import numpy as np
from PIL import Image, ImageDraw, ImageFont,ImageFilter
from scipy.ndimage import gaussian_filter as blur
import subprocess,math
np.random.seed(25)
def grid(w,h):
 global X,Y,W,H
 W,H=w,h
 Y,X=np.mgrid[:H,:W].astype('f')
def noise(scale=1):
 f=np.random.normal(size=(H,W)).astype('f')
 if scale>1:f=blur(f,scale)
 return f/f.std()
def rgb(a,color):
 return a[:,:,None]*np.array(color,dtype='f')
def put(a):
 return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def exp(q):return np.exp(-q*q)
grid(2000,1200)
t=X+.65*Y+noise(23)*6+noise(4)*2
grain=noise()+noise(2)*.6+noise(7)*.4+noise(40)*.33
light=exp((t-1320)/494)*.74+exp((t-1210)/180)*.26+exp((t-2280)/185)*.39
stone=rgb((1+grain*.135)*light,[62,84,106])+rgb(noise()*2+1,[6,10,15])*.45
put(stone).save('public/assets/slate.webp',quality=87)
grid(1200,1720)
R=np.hypot(X-600,Y-860);A=np.arctan2(Y-860,X-600)
def canvas():
 global mask,d
 mask=Image.new('L',(W,H));d=ImageDraw.Draw(mask)
def arr():return np.asarray(mask).astype('f')/255
def title(y,txt,size,spacing,serif=False):
 p=subprocess.check_output(['fc-match','Cormorant Garamond' if serif else 'Manrope','-f','%{file}']).decode()
 f=ImageFont.truetype(p,size);f.set_variation_by_axes([560])
 x=(W-sum(f.getlength(c)+spacing for c in txt)+spacing)/2
 for c in txt:
  d.text((x,y),c,font=f,anchor='ls',fill=255);x+=f.getlength(c)+spacing
def border(n,width,level=255):
 d.rounded_rectangle((n,n,W-n,H-n),max(8,58-n),outline=level,width=width)
canvas();border(0,600);alpha=mask
t=X+Y*.62
grain=noise()*.45+noise(1.4)*.5+noise(3)*.23
face=rgb((.39+exp((t-644)/615)*.9+exp((t-1940)/334)*.45)*(1+grain*.21),[21,39,60])
metal=rgb(.65+.25*np.sin(t*.015)+.19*np.sin(t*.034)+.43*exp((t-840)/300)+noise()*.1,[248,202,129])
def emboss(data,m,g,depth=1):
 b=blur(m,1)
 delta=np.roll(b,2,axis=(0))-np.roll(b,-2,axis=0)
 return data*(1-m[:,:,None])+g*m[:,:,None]+rgb(delta*depth,[50,49,47])
canvas()
for n,w in [(2,12),(21,5),(54,3),(68,2),(81,1)]:border(n,w)
for i in range(4):
 for j in range(4):
  x=80+j*17;y=80+(3-j)*17
  d.line([(x,285),(x,y),(285,y)],255,3)
 mask=mask.transpose(Image.Transpose.FLIP_LEFT_RIGHT if i%2==0 else Image.Transpose.FLIP_TOP_BOTTOM);d=ImageDraw.Draw(mask)
title(326,'VALCÈRE',100,22,True);title(374,'GENÈVE',29,18)
title(1410,'G E N E V A   R E S E R V E',32,3)
title(1520,'SÉRIE   N°   01',30,8)
d.line((432,1456,768,1456),255,2)
face=emboss(face,arr(),metal)
canvas()
for j in range(60):
 a=np.linspace(0,2*math.pi,501)
 r=324+119*np.cos(a*4)
 d.line(list(zip(600+r*np.cos(a+j*math.pi/60),860+r*np.sin(a+j*math.pi/60))),255,2)
face=emboss(face,arr()*.54,metal*.78)
for n in [458,466,224,229]:
 face=emboss(face,(abs(R-n)<.97)*1.,metal*.75)
face*=1-(.72*exp((np.hypot(X-608,Y-882)-187)/27))[:,:,None]
M=rgb(.78+.13*np.cos(A*4)+.15*np.sin(A*7)+.2*exp((t-1080)/99)+.06*noise()+.08*noise(2),[248,200,129])
M+=rgb(.3*np.sin(R*2)*(R>180)+.32*np.cos(A*180)*(R>160)*(R<179),[170,160,129])
for k in [157,181,196]:
 M+=rgb((exp((R-k-3)/2)-exp((R-k)/2)),[125,106,82])
canvas()
def line(points,w):
 d.line([(600+x,860+y) for x,y in points],255,w,joint='curve')
line([(-119,-42),(-70,-94),(70,-94),(119,-42),(0,105),(-119,-42)],9)
line([(-119,-42),(119,-42)],8)
line([(-70,-94),(-51,-42),(0,100),(51,-42),(70,-94)],10)
line([(-51,-42),(0,-94),(51,-42)],7)
M=emboss(M,arr(),M*.21,2)
put(np.where((R<199)[:,:,None],M,face)).save('.local/face.png')
im=Image.open('.local/face.png');im.putalpha(alpha);im.save('public/assets/case.webp',quality=95)
