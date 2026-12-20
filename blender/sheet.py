import sys,glob
from PIL import Image
fs=sorted(glob.glob(sys.argv[1])); n=len(fs); s=int(sys.argv[3]) if len(sys.argv)>3 else 384
cols=min(n,4); rows=(n+cols-1)//cols
W=Image.new('RGB',(s*cols,s*rows),(18,17,16))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGBA').resize((s,s)); W.paste(im,(s*(i%cols),s*(i//cols)),im)
W.save(sys.argv[2])
