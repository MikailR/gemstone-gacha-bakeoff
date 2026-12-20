from PIL import Image
import numpy as np,glob
for path in glob.glob('originals/*.png'):
 a=np.asarray(Image.open(path))/255.
 rgb=a[:,:,:3]
 if 'ruby' in path:
  r,g,b=rgb.transpose(2,0,1)
  rgb=np.stack([r**1.65*.95,g**3.8*.86,np.maximum(b**2.55*.86,r**2*.185)],axis=-1)
 elif "aqua" in path:
  r,g,b=rgb.transpose(2,0,1)
  rgb=np.stack([r**2.5,g**1.05,b**1.65*.97],axis=-1)
 elif "emerald" in path:
  r,g,b=rgb.transpose(2,0,1)
  rgb=np.stack([r**2,g**2.2,b**1.38],axis=-1)
 else: rgb=rgb**1.85
 Image.fromarray((np.dstack((rgb,a[:,:,3]))*255).astype('uint8')).save(path[:-3].replace('originals','public/assets')+'webp',quality=95)
