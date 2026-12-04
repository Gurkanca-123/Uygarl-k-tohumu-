# Gurkan referansından (docs/referans/cag-yapi-seti.png) bina sprite'ı keser: kenara bağlı koyu panel arka planı -> şeffaf,
# renk arındırma (hale yok), 3x LANCZOS. Çalıştırma (numpy+scipy+pillow gerekir): python tools/sprite/kes.py
# Çıktı m-<id>.png çalışma dizinine; public/sprites/<cag>/<id>.png olarak kopyalanır.
from PIL import Image
import numpy as np
from scipy import ndimage as nd
im=Image.open('/workspace/projects/uygarlik-tohumu/docs/referans/cag-yapi-seti.png').convert('RGB')
s=1672/819
K={'kulube':(186,294,4,71.5),'tas_ocagi':(378,482,4,71.5),'ocak_meydani':(722,793,14,71.5)}
ESIK={'ocak_meydani':(34,70)}
T0,T1=float(__import__('os').environ.get('T0',18)),float(__import__('os').environ.get('T1',42))
for n,(x0,x1,y0,y1) in K.items():
  c=np.asarray(im.crop((int(x0*s),int(y0*s),int(x1*s),int(y1*s)))).astype(np.float32)
  h,w,_=c.shape
  # arka plan: her satır için sol+sağ kenar 6 px ortalaması, sütun yönünde doğrusal karışım
  L=c[:,:6].mean(1); R=c[:,-6:].mean(1)
  t=np.linspace(0,1,w)[None,:,None]
  bg=L[:,None,:]*(1-t)+R[:,None,:]*t
  top=c[:4].mean((0,1))
  d=np.sqrt(((c-bg)**2).sum(2))
  t0,t1=ESIK.get(n,(T0,T1))
  a=np.clip((d-t0)/(t1-t0),0,1)
  # yalnız kenara bağlı arka planı sil: a<0.5 bölgelerinin kenara bağlı bileşenleri
  arka=a<0.5
  lab,_=nd.label(arka)
  kenar=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
  bagli=np.isin(lab,list(kenar))
  alpha=np.where(bagli,a,1.0)
  # en büyük ön plan bileşeni (+ ona yakın parçalar) dışındakileri at (etiket kırıntıları)
  on=alpha>0.5
  lab2,k=nd.label(on)
  if k>1:
    boy=nd.sum(on,lab2,range(1,k+1)); keep=np.isin(lab2,[i+1 for i,b in enumerate(boy) if b>=boy.max()*(0.999 if n=='ocak_meydani' else 0.02)])
    keep=nd.binary_dilation(keep,iterations=3)
    alpha=alpha*keep
  alpha=nd.gaussian_filter(alpha,0.6)
  # renk arındırma (koyu hale önleme)
  aa=np.clip(alpha,1e-3,1)[...,None]
  col=np.clip((c-(1-aa)*bg)/aa,0,255)
  col=np.where(alpha[...,None]>0.02,col,0)
  out=np.dstack([col,alpha*255]).astype(np.uint8)
  o=Image.fromarray(out,'RGBA'); bb=o.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); o=o.crop(bb)
  o=o.resize((o.width*3,o.height*3),Image.LANCZOS)
  o.save(f'm-{n}.png'); print(n,o.size)
  for ad,cc in [('acik',(120,170,80)),('koyu',(40,40,40))]:
    z=Image.new('RGBA',o.size,cc+(255,));z.alpha_composite(o);z.convert('RGB').save(f'pv-{n}-{ad}.jpg')
ims=[Image.open(f'pv-{n}-{a}.jpg') for n in K for a in ['acik','koyu']]
W=sum(i.width for i in ims[::2]);H=max(i.height for i in ims)*2
cv=Image.new('RGB',(W,H),'white');x=0
for k in range(3):
  cv.paste(ims[2*k],(x,0));cv.paste(ims[2*k+1],(x,H//2));x+=ims[2*k].width
cv.thumbnail((1600,1600));cv.save('/tmp/sprite-onizleme.jpg')
