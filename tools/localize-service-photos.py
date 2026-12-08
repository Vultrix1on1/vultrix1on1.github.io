import io,json,re,hashlib,time
from pathlib import Path
from urllib.request import Request,urlopen
from PIL import Image,ImageOps
root=Path(__file__).resolve().parent.parent
manifest=json.loads((root/'tools/service-photo-manifest.json').read_text())
target=root/'assets/service-photos'; target.mkdir(parents=True,exist_ok=True)
seen={}; failed=[]
for item in manifest:
    ident=str(item['id']); dst=target/(ident+'.webp')
    url=f'https://images.pexels.com/photos/{ident}/pexels-photo-{ident}.jpeg?auto=compress&cs=tinysrgb&w=1800'
    try:
        for attempt in range(3):
            try:
                with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0','Referer':'https://www.pexels.com/'}),timeout=25) as response:
                    data=response.read(12*1024*1024)
                break
            except Exception:
                if attempt==2: raise
                time.sleep(2**attempt)
        with Image.open(io.BytesIO(data)) as im:
            im=ImageOps.exif_transpose(im).convert('RGB')
            if min(im.size)<300: raise ValueError('image too small')
            im.thumbnail((1800,1800))
            digest=hashlib.sha256(im.tobytes()).hexdigest()
            if digest in seen: raise ValueError('duplicate image of '+seen[digest])
            seen[digest]=ident
            im.save(dst,'WEBP',quality=82,method=6)
        print('OK',ident,dst.stat().st_size)
    except Exception as exc:
        print('FAILED',ident,str(exc));failed.append(ident)
if failed: raise SystemExit('No publication: failed assets '+','.join(failed))
for page in (root/'services').glob('*/index.html'):
    html=page.read_text()
    for item in manifest:
        ident=str(item['id'])
        pattern=r'https://images\.pexels\.com/photos/'+ident+r'/pexels-photo-'+ident+r'\.jpeg\?auto=compress(?:&amp;|&)cs=tinysrgb(?:&amp;|&)w=\d+'
        html=re.sub(pattern,lambda m: ('https://vultrixglobal.com' if 'og:image" content="' in html[max(0,m.start()-35):m.start()] else '')+'/assets/service-photos/'+ident+'.webp',html)
    page.write_text(html)
print('Published local WebP references for',len(manifest),'photos')
