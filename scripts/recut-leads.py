"""Re-cut every 3D lead tightly from its full-resolution original. Usage: recut-leads.py <work dir>"""
import json,os,re,subprocess,sys
S=sys.argv[1];P=json.load(open(S+'/plan.json'));m=json.load(open('content/sacred-art.json'));small=[]
for s,L in m.items():
    a=L[0]
    if not a.get('cut'): continue
    i=next(i for i,v in enumerate(P[s]) if v['page']==a['sourcePage'])
    png=f'{S}/lc.png';r=subprocess.run([S+'/cutout',f'{S}/hi/{s}-{i}.img',png,'2400'],capture_output=True,text=True).stdout.split()
    o=subprocess.run(['sips','-g','pixelWidth','-g','pixelHeight',png],capture_output=True,text=True).stdout
    w,h=[int(x) for x in re.findall(r'pixel\w+: (\d+)',o)];k=min(1,1100/max(w,h))
    subprocess.run(['cwebp','-quiet','-q','84','-alpha_q','92','-metadata','none','-resize',str(round(w*k)),'0',png,'-o',f"public/assets/photos/sacred/{a['file']}-cut.webp"],check=True)
    if max(w,h)<700: small.append((s,w,h))
print('small subjects',small)
