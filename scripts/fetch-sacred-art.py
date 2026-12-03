"""Fetch one freely licensed artwork per Hindu figure from Wikimedia Commons.
Usage: python3 scripts/fetch-sacred-art.py   -> candidates JSON on stdout (no image bytes).
Reads the lead images of each profile's Wikipedia article plus every other free image on the page."""
import json,glob,urllib.request,urllib.parse,time,re,sys
UA={'User-Agent':'sacred-art-fetch/1.0 (generic client)'}
def api(host,**q):
    q.update(format='json',formatversion=2)
    u=f'https://{host}/w/api.php?'+urllib.parse.urlencode(q)
    for i in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40))
        except Exception as e: time.sleep(3*(i+1)); err=e
    raise err
strip=lambda s: re.sub(r'\s+',' ',re.sub('<[^>]+>','',s or '')).strip()
out={}; by={}
for p in sorted(glob.glob('content/sacred/hindu/*.json')):
    d=json.load(open(p)); t=urllib.parse.unquote(d['sources']['wikipedia'].split('/wiki/')[-1].split('#')[0]).replace('_',' ')
    by.setdefault(t,[]).append(d['slug'])
ts=list(by)
for i in range(0,len(ts),40):
    r=api('en.wikipedia.org',action='query',redirects=1,prop='pageimages',piprop='name',pilicense='free',titles='|'.join(ts[i:i+40]))['query']
    mp={}
    for k in ('normalized','redirects'):
        for x in r.get(k,[]): mp[x['from']]=x['to']
    pg={x['title']:x for x in r['pages']}
    for t in ts[i:i+40]:
        n=t
        for _ in range(3): n=mp.get(n,n)
        f=pg.get(n,{}).get('pageimage')
        for s in by[t]: out[s]={'title':n,'file':f}
    time.sleep(1)
fs=sorted({v['file'] for v in out.values() if v['file']}); info={}
for i in range(0,len(fs),40):
    r=api('commons.wikimedia.org',action='query',prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=960,titles='|'.join('File:'+f for f in fs[i:i+40]))['query']
    for x in r['pages']:
        if 'imageinfo' not in x: continue
        ii=x['imageinfo'][0]; m=ii['extmetadata']; g=lambda k: strip(m.get(k,{}).get('value'))
        info[x['title'][5:].replace(' ','_')]=dict(url=ii['thumburl'],page=ii['descriptionurl'],w=ii['width'],h=ii['height'],license=g('LicenseShortName'),licenseUrl=g('LicenseUrl'),author=g('Artist')[:120],desc=g('ImageDescription')[:300],date=g('DateTimeOriginal')[:60])
    time.sleep(1)
for s,v in out.items(): v.update(info.get((v['file'] or '').replace(' ','_'),{}))
json.dump(out,sys.stdout,indent=1,ensure_ascii=False)
