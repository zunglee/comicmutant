"""Build content/sacred-art.json and WebP files (S22): copyright-free only (public domain / CC0), sharp sources.
Usage: python3 scripts/build-sacred-art.py <work dir>   (plan.json, cut.json, hi/*.img, cut/*.png)
Needs macOS sips, cwebp and the cutout tool's output. DROP and CUT were decided by eye on contact sheets."""
import json,os,re,subprocess,sys,shutil
S=sys.argv[1];P=json.load(open(S+'/plan.json'));R=json.load(open(S+'/cut.json'))
DROP=set('narasimha-1 lakshmi-1 garuda-1 drupada-0 indrajit-0 kripa-0 ganesha-2 saraswati-3 madhu-and-kaitabha-0 pradyumna-1 radha-2 satyabhama-0'.split())
CUT=set('agni-0 agni-1 annapurna-0 annapurna-1 apsaras-0 ashtavakra-0 ayyappan-0 balarama-1 balarama-2 bhairava-0 bhairava-1 bhairava-2 bhumi-0 brahma-0 brahma-1 brahma-2 brahma-4 brihaspati-0 chandra-1 damayanti-0 dattatreya-0 durga-0 durga-2 gandharvas-0 ganesha-0 ganesha-1 ganga-0 garuda-0 garuda-2 garuda-3 hanuman-1 hanuman-2 hanuman-3 hiranyaksha-0 indra-0 indra-1 indra-2 jagannath-0 jatayu-0 kali-0 kali-1 kali-2 kalki-0 kamadeva-0 kamadhenu-1 kapila-0 kartikeya-0 kartikeya-1 kartikeya-2 khandoba-0 khandoba-1 krishna-3 kubera-0 kubera-1 kubera-2 kurma-0 lakshmi-0 lakshmi-4 lava-and-kusha-0 madri-0 matsya-0 matsya-1 meenakshi-0 meera-bai-0 namdev-0 nandi-0 narasimha-0 navadurga-0 navagraha-0 pandu-0 parvati-0 parvati-1 parvati-2 radha-0 rama-0 rama-2 ravana-1 rukmini-1 saraswati-0 saraswati-1 saraswati-2 shakuntala-0 shesha-1 shiva-0 shiva-1 shiva-2 shiva-3 shiva-4 sita-0 surya-0 surya-1 surya-2 tulsi-0 uttara-0 vali-1 varaha-0 varaha-1 varuna-0 vasudeva-0 vayu-0 vishnu-0 vishnu-1 vishnu-2 vishnu-3 vishvakarma-0 vishvamitra-0 yama-0 yama-1 yamuna-1 yashoda-0 angiras-0'.split())
LEAD={'shiva':'shiva-3','kali':'kali-0','hanuman':'hanuman-1','rama':'rama-0','krishna':'krishna-3','garuda':'garuda-0','brahma':'brahma-2','vishnu':'vishnu-0','yashoda':'yashoda-0','rukmini':'rukmini-1','indra':'indra-1','durga':'durga-2','surya':'surya-0'}
OUT='public/assets/photos/sacred';shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
def date(d):
    d=re.sub(r'date QS.*','',d or '').strip(' .')
    if 'http' in d or re.search(r'\b(20[0-2]\d|4501)\b',d) or 'upload' in d or 'according' in d or 'between 1948' in d or len(d)>40 or 'not mentioned' in d or 'Unknown' in d: return None
    m=re.match(r'(\d{4})-\d\d-\d\d',d);return (m.group(1) if m else re.sub(r'(?i)(\d+th)\s*C\((\w+)\)',r'\2 \1 century',d)) or None
def artist(v):
    if v['kind']=='m': return v['credit']
    a=re.sub(r'(Unknown ?(author|artist)|Anonymous)+','Unknown artist',v['author'],flags=re.I);a=re.sub(r'(Unknown artist)+','Unknown artist',a).strip()
    a=re.sub(r'\s*\(.*$','',a).replace('&amp;','&')
    return a[:80] if a and not a.startswith(('No machine','Own work','http','Unknown,')) else 'Unknown artist'
def run(*a): subprocess.run(a,check=True,capture_output=True)
man={};log=[]
for s,L in sorted(P.items()):
    it=[f'{s}-{i}' for i in range(len(L))]
    ok=[]
    for n in it:
        r=R.get(n,[])
        if len(r)<5: log.append((n,'no file'));continue
        if n in DROP: log.append((n,'by eye'));continue
        if int(r[2])<120: log.append((n,f'soft {r[2]}'));continue
        ok.append(n)
    ok.sort(key=lambda n:(n!=LEAD.get(s),n not in CUT,int(n.rsplit('-',1)[1])))
    for k,n in enumerate(ok[:5]):
        v=L[int(n.rsplit('-',1)[1])];name=f'{s}-{k}';png=f'{S}/t.png'
        run('sips','-s','format','png',f'{S}/hi/{n}.img','--out',png)
        o=subprocess.run(['sips','-g','pixelWidth','-g','pixelHeight',png],capture_output=True,text=True).stdout
        w,h=[int(x) for x in re.findall(r'pixel\w+: (\d+)',o)]
        f=min(1,1500/max(w,h));W,H=round(w*f),round(h*f)
        run('cwebp','-quiet','-q','80','-metadata','none','-resize',str(W),'0',png,'-o',f'{OUT}/{name}.webp')
        run('cwebp','-quiet','-q','80','-metadata','none','-resize',str(min(W,520)),'0',png,'-o',f'{OUT}/{name}-520.webp')
        e=dict(file=name,alt=v['cap'].strip(' ,')[:200],artist=artist(v),license='CC0' if v['kind']=='m' else v['license'],sourcePage=v['page'],w=W,h=H)
        if len(e['alt'])<8: e['alt']+=', traditional artwork'
        d=date(v.get('date'));
        if d and v['kind']!='m': e['date']=d
        if n in CUT:
            cw,ch=int(R[n][3]),int(R[n][4])
            run('cwebp','-quiet','-q','82','-alpha_q','90','-metadata','none','-resize',str(round(cw*min(1,1000/max(cw,ch)))),'0',f'{S}/cut/{n}.png','-o',f'{OUT}/{name}-cut.webp')
            e['cut']=True
        man.setdefault(s,[]).append(e)
json.dump(man,open('content/sacred-art.json','w'),indent=1,ensure_ascii=False)
print(len(man),'figures',sum(map(len,man.values())),'images',sum(1 for L in man.values() for e in L if e.get('cut')),'cut-outs',sum(1 for L in man.values() if L[0].get('cut')),'3D leads');print(log)
