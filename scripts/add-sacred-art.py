"""Add hand-picked S22 images for figures that had none. Usage: add-sacred-art.py <work dir>
<work>/picks.json: {slug: [{u, page, alt, artist, license, date?}]} with files <work>/hi/<slug>-<i>.img
and optional cut-outs <work>/cut/<slug>-<i>.png. ORDER and CUT below were decided by eye; alts were then corrected after the 2026-12-04 critic audit."""
import json,re,subprocess,sys
S=sys.argv[1];P=json.load(open(S+'/picks.json'));OUT='public/assets/photos/sacred'
ORDER={'sati':[1,0],'venkateswara':[0,1],'vasuki':[1,0,2],'gandharvas':[0,1],'ashta-dikpalas':[0,1,2],
       'vahanas':[1,3,2],'ayyappan':[0],'vithoba':[0]}
CUT={'gandharvas-0','gandharvas-1','ayyappan-0','vithoba-0','ashta-dikpalas-0'}
m=json.load(open('content/sacred-art.json'))
def run(*a): subprocess.run(a,check=True,capture_output=True)
def size(p):
    o=subprocess.run(['sips','-g','pixelWidth','-g','pixelHeight',p],capture_output=True,text=True).stdout
    return [int(x) for x in re.findall(r'pixel\w+: (\d+)',o)]
for s,order in ORDER.items():
    if s in m: continue
    L=[]
    for k,i in enumerate(order):
        v=P[s][i];n=f'{s}-{i}';name=f'{s}-{k}';png=f'{S}/t.png'
        run('sips','-s','format','png',f'{S}/hi/{n}.img','--out',png)
        w,h=size(png);f=min(1,1500/max(w,h));W,H=round(w*f),round(h*f)
        run('cwebp','-quiet','-q','80','-metadata','none','-resize',str(W),'0',png,'-o',f'{OUT}/{name}.webp')
        run('cwebp','-quiet','-q','80','-metadata','none','-resize',str(min(W,520)),'0',png,'-o',f'{OUT}/{name}-520.webp')
        e=dict(file=name,alt=v['alt'],artist=v['artist'],license=v['license'],sourcePage=v['page'],w=W,h=H)
        if v.get('date') and not v['artist'].startswith('The '): e['date']=v['date']
        if n in CUT:
            cw,ch=size(f'{S}/cut/{n}.png');c=min(1,1100/max(cw,ch))
            run('cwebp','-quiet','-q','84','-alpha_q','92','-metadata','none','-resize',str(round(cw*c)),'0',f'{S}/cut/{n}.png','-o',f'{OUT}/{name}-cut.webp')
            e['cut']=True
        L.append(e)
    m[s]=L
m=dict(sorted(m.items()))
json.dump(m,open('content/sacred-art.json','w'),indent=2,ensure_ascii=False)
print(len(m),'figures',sum(map(len,m.values())),'images')
