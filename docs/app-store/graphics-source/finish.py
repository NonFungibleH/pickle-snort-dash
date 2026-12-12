# Turns the raw exports into upload-ready files (no transparency) and builds the contact sheet.
from PIL import Image
import glob,sys
D=sys.argv[1]
for f in glob.glob(D+'/*.png'):
    if 'icon-512' in f or 'contact' in f: continue
    Image.open(f).convert('RGB').save(f,optimize=True)
I=Image.open(D+'/icon-1024.png');I.resize((512,512),Image.LANCZOS).convert('RGBA').save(D+'/icon-512.png')
w,g=250,14;B='#f2f2f5'
def row(p):
    L=[Image.open(f) for f in sorted(glob.glob(f'{D}/{p}-0*.png'))];h=int(L[0].height*w/L[0].width);o=Image.new('RGB',(8*(w+g)+g,h+2*g),B)
    for i,a in enumerate(L):o.paste(a.resize((w,h),Image.LANCZOS),(g+i*(w+g),g))
    return o
rs=[row(p) for p in('ios','ipad','play')];W=rs[0].width;top=Image.new('RGB',(W,430),B);x=g
for s in(400,180,120,60):top.paste(I.resize((s,s),Image.LANCZOS),(x,g));x+=s+g
top.paste(Image.open(D+'/play-feature.png').resize((819,400),Image.LANCZOS),(x,g))
o=Image.new('RGB',(W,430+sum(r.height for r in rs)),B);y=0
for r in[top]+rs:o.paste(r,(0,y));y+=r.height
o.save(D+'/contact-sheet.png')
