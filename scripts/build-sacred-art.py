"""Build content/sacred-art.json and WebP files from eye-checked picks (S20).
Usage: python3 scripts/build-sacred-art.py <dir with art.json, cand.json, cand2.json and downloads>
Needs macOS sips and cwebp. PICKS is the curated list; DROP are lead images rejected by eye."""
import json,os,re,subprocess,sys
S=sys.argv[1]
A,C,D=(json.load(open(f'{S}/{n}.json')) for n in('art','cand','cand2'))
DROP=set('putana kali andhaka shishupala dushasana bharata-emperor nachiketa ravidas raktabija navadurga vahanas vasuki bakasura ghatotkacha abhimanyu dnyaneshwar bhrigu andal gayatri rama ajamila mandhata ambarisha satyavan shurpanakha gargi jambavati chitrangada vikarna ulupi apsaras satyavati'.split())
# slug: ordered picks; 'a' = the article's lead image
PICKS={
'brahma':[('c',1,'Brahma riding a goose, the hamsa, in a miniature painting'),('a',0,'Stone relief of Brahma with several faces'),('c',2,'Brahma on a hamsa against a red ground, Pahari painting'),('c',0,'Brahma and Saraswati on a hamsa, 1825')],
'vishnu':[('a',0,'Vishnu seated on a lotus, from a Gita Govinda manuscript'),('d',0,'Vishnu with two consorts riding Garuda, Raja Ravi Varma print'),('c',0,'Vishnu and Lakshmi seated on a lotus'),('c',2,'Vishnu enthroned on the serpent Shesha')],
'shiva':[('d',0,'Shiva as Nataraja, Lord of Dance, Chola bronze'),('a',0,'Seated Shiva statue in Bengaluru'),('c',0,'Shiva and Parvati on the bull Nandi, from a Hindu pantheon album'),('d',1,'Nataraja bronze from southern India')],
'saraswati':[('a',0,'Saraswati with a veena beside the water, Raja Ravi Varma'),('d',0,'Saraswati playing the veena with a peacock, Ravi Varma print'),('d',3,'Saraswati with a swan, 1895 print')],
'lakshmi':[('a',0,'Lakshmi standing on a lotus, Raja Ravi Varma, 1896'),('d',0,'Lakshmi bathed by elephants, Kalighat painting'),('d',1,'Gajalakshmi panel in the British Museum'),('d',3,'Gajalakshmi in a folk painting')],
'parvati':[('a',0,'Parvati with the child Ganesha on a lion'),('d',1,'Parvati, Chola bronze'),('c',3,'Standing Parvati, painting')],
'durga':[('a',0,'Durga, stone carving at the Durga temple, Aihole'),('d',1,'Durga on the buffalo, painting')],
'kali':[('c',2,'Kali, Kalighat painting from Kolkata, 19th century')],
'ganga':[('c',0,'Ganga Devi standing on a makara'),('a',0,'Wooden sculpture of the goddess Ganga'),('c',2,'The river goddess Ganga in a Maratha painting')],
'yamuna':[('a',0,'Yamuna, terracotta from Ahichchhatra'),('d',0,'Stone sculpture of the river goddess')],
'radha':[('d',0,'Radha, Kishangarh painting known as Bani Thani'),('a',0,'Radha adorned for worship in a temple'),('c',0,'Radha and Krishna in a boat, Kishangarh painting'),('d',3,'Radha and Krishna, attributed to Nihal Chand')],
'ushas':[('d@aditi',0,'Surya in his chariot, with the goddesses of dawn, old photograph of a cave relief')],
'bhumi':[('a',0,'Bhudevi, bronze sculpture'),('d',1,'Seated Bhudevi, Chola bronze')],
'annapurna':[('a',0,'Annapurna giving food to Shiva, print'),('d',1,'Annapurna and Shiva, Kalighat painting')],
'meenakshi':[('a',0,'Meenakshi holding a parrot, painting'),('c',0,'West tower of the Meenakshi temple, Madurai'),('c',4,'The temple tank at Madurai')],
'navadurga':[('d',3,'Nine forms of the goddess, shrine statues')],
'ganesha':[('a',0,'Ganesha on a lotus, Basohli miniature, about 1730'),('d',1,'Dancing Ganesha, Chennakeshava temple'),('c',0,'Ganesha painted on ceramic tiles')],
'kartikeya':[('c',4,'Murugan with his consorts on a peacock, Raja Ravi Varma'),('a',0,'Murugan statue at Batu Caves, Malaysia'),('d',1,'Kartikeya, 8th-century stone carving')],
'hanuman':[('d',2,'Hanuman carrying the mountain, print'),('a',0,'Hanuman statue at a Madhya Pradesh temple'),('c',4,'Hanuman carrying Rama, painting')],
'indra':[('c',1,'Indra on the elephant Airavata, painting'),('a',0,'Seated Indra, gilded bronze from Nepal')],
'agni':[('a',0,'Agni riding a ram, 18th-century miniature'),('c',0,'Agni, Poona painting')],
'varuna':[('c',0,'Varuna riding a makara, painting'),('a',0,'Varuna, Rajarani temple, Bhubaneswar')],
'surya':[('a',0,'Surya with attendants, stone stele'),('c',1,'Surya driving his chariot, painting'),('d',2,'Carved chariot wheel at the Konark Sun Temple')],
'yama':[('a',0,'Yama on a buffalo, painting'),('c',2,'Yama on a buffalo, early print')],
'kamadeva':[('d',0,'Kama drawing his bow on a parrot chariot, painting'),('a',0,'Kama, stone sculpture')],
'dhanvantari':[('a',0,'Dhanvantari, sculpture at Somanathapura'),('c',0,'The churning of the ocean, from which Dhanvantari rises, painting')],
'jagannath':[('c',2,'Jagannath, Subhadra and Balabhadra, pattachitra from Raghurajpur'),('a',0,'Jagannath adorned with flowers'),('c',0,'Jagannath triad, pattachitra')],
'vithoba':[('a',0,'Vithoba of Pandharpur, engraving'),('d',2,'Tower of the Pandharpur temple')],
'khandoba':[('a',0,'Khandoba on horseback, print'),('d',3,'Khanderao on a white horse, painting'),('d',2,'Khandoba and Mhalsa, British Museum painting'),('c',0,'Golden turmeric at the Khandoba temple')],
'bhairava':[('a',0,'Bhairava, stone sculpture'),('c',0,'Bhairava with a dog, drawing')],
'dattatreya':[('a',0,'Dattatreya with cow and dogs, Raja Ravi Varma'),('d',2,'Dattatreya temple in Bhaktapur, Nepal')],
'matsya':[('c',0,'Matsya avatar, painting of about 1850'),('a',0,'Matsya, Ravi Varma Press print')],
'kurma':[('a',0,'Kurma avatar, Raja Ravi Varma print'),('d',2,'Kurma, the tortoise avatar, bronze'),('d',3,'Kurma carved on a temple pillar')],
'varaha':[('a',0,'Varaha lifting the earth, Raja Ravi Varma print'),('c',3,'Standing Varaha, painting')],
'narasimha':[('a',0,'Yoga Narasimha, Chola bronze')],
'vamana':[('a',0,'Vamana and King Bali, print'),('d',0,'Trivikrama, 12th-century stone sculpture')],
'parashurama':[('a',0,'Parashurama with his axe, print'),('d',1,'Rama bowing to Parashurama, painting')],
'rama':[('d',1,'Rama with Sita, his brothers and Hanuman, Raja Ravi Varma print'),('c',2,'Rama, Sita and Lakshmana in exile, Pahari painting'),('c',3,'Rama returning to Ayodhya, painting'),('d',3,'Rama, Sita and Lakshmana crossing the river, Raja Ravi Varma')],
'krishna':[('a',0,'Krishna holding up Mount Govardhan, painting'),('c',1,'Krishna playing the flute, Pahari painting'),('c',3,'Krishna the flute player, folk painting')],
'balarama':[('a',0,'Balarama, mural'),('c',0,'Balarama with his consort, painting')],
'kalki':[('a',0,'Kalki on a white horse, Ravi Varma print'),('c',1,'Kalki with his horse, miniature'),('c',0,'Kalki worshipped beneath a tree, miniature')],
'garuda':[('a',0,'Garuda, gilded sculpture in Delhi'),('d@vahanas',0,'Garuda carrying the vessel of amrita, painting'),('d',1,'Vishnu on Garuda, Pala stone sculpture')],
'nandi':[('a',0,'Nandi in human form, painting'),('d',2,'Giant Nandi at Chamundi Hill, Mysuru')],
'shesha':[('a',0,'Shesha, the many-headed serpent, painting of about 1842'),('d',1,'Vishnu resting on Shesha, stone sculpture')],
'vasuki':[('d',0,'Vasuki as the rope in the churning of the ocean, painting'),('d',2,'The churning of the ocean, painting')],
'airavata':[('a',0,'Indra riding Airavata, painting'),('d',2,'Three-headed elephant at the south gate of Angkor Thom')],
'kamadhenu':[('d',1,'Kamadhenu and the parijata tree, painting'),('a',0,'Kamadhenu, South Indian sculpture'),('d',0,'Kamadhenu, the wish-granting cow, painting'),('d',3,'Kamadhenu and a sage, painting')],
'apsaras':[('c',0,'Dancing apsaras, Bayon temple relief, Angkor Thom'),('c',3,'Pair of apsaras at the Bayon, Angkor Thom')],
'navagraha':[('a',0,'The nine planetary deities, stone panel'),('d',2,'Mandala of Surya and the planets, Nepal')],
'saptamatrikas':[('d',0,'The seven mother goddesses, stone panel')],
'ashta-dikpalas':[('a',0,'Guardians of the directions at Khajuraho')],
'vahanas':[('c',2,'Temple dancer dressed as Garuda')],
'tulsi':[('a',0,'Tulsi, holy basil, in flower'),('d',2,'Tulsi plant in a painted pot')],
}
PICKS['vahanas']=[('c',0,'Goddess Parvati carried on a vahana in a temple procession')]
OUT='public/assets/photos/sacred';os.makedirs(OUT,exist_ok=True)
hum=lambda f:re.sub(r'\s+',' ',re.sub(r'\.(jpe?g|png|webp|tiff?)$','',f,flags=re.I).replace('_',' ')).strip()
def date(d):
    d=re.sub(r'date QS.*','',d or '').replace('Unknown date','').strip(' .')
    if re.match(r'(20\d\d|4501)-\d\d',d) or 'upload' in d or re.search(r'\b20[0-2]\d\b',d): return None
    m=re.match(r'(\d{4})-\d\d-\d\d',d)
    if 'http' in d or 'between 1948' in d: return None
    d=re.sub(r'(?i)(\d+(?:st|nd|rd|th))\s*C\((\w+)\)',r'\2 \1 century',d).replace(' Illustration','')
    return (m.group(1) if m else d)[:40] or None
def artist(v):
    a=re.sub(r'(Unknown ?(author|artist)|Anonymous)(Unknown ?(author|artist))?','Unknown artist',v['author'],flags=re.I).strip()
    if not a or a.startswith(('No machine','Own work','http','Unknown,')): a='Unknown artist'
    a=re.sub(r'This Photo was taken by ([^.]+)\..*',r'\1',a)
    return re.sub(r'\s*\(.*$','',a)[:80].strip(' ,;') or 'Unknown artist'
names={x['slug']:x['name'] for x in json.load(open('content/sacred/roster.json'))}
man={};used=set();skip=[]
for s in sorted(A):
    L=PICKS.get(s) or ([('a',0,None)] if A[s].get('url') and s not in DROP else [])
    for src,i,cap in L:
        k=s
        if '@' in src: src,k=src.split('@')
        if src=='a': v,p=A[k],f'{S}/art/{k}.img'
        elif src=='c': v,p=C.get(k,[])[i:i+1],f'{S}/cand/{k}-{i}.img'; v=v[0] if v else None
        else: v,p=D.get(k,[])[i:i+1],f'{S}/cand2/{k}-{i}.img'; v=v[0] if v else None
        if not v or not os.path.exists(p) or v['file'] in used: skip.append((s,src,i)); continue
        if not re.match(r'(Public|CC|FAL|GODL|No rest)',v['license']): skip.append((s,'licence',v['license'])); continue
        used.add(v['file']); n=len(man.get(s,[])); name=f'{s}-{n}'
        png=f'{S}/t.png'
        if subprocess.run(['sips','-s','format','png',p,'--out',png],capture_output=True).returncode: skip.append((s,'sips'));continue
        o=subprocess.run(['sips','-g','pixelWidth','-g','pixelHeight',png],capture_output=True,text=True).stdout
        w,h=[int(x) for x in re.findall(r'pixel\w+: (\d+)',o)]
        W=min(720,w);T=min(360,w)
        for ww,suf,q in((W,'',76),(T,'-360',74)):
            subprocess.run(['cwebp','-quiet','-q',str(q),'-metadata','none','-resize',str(ww),'0',png,'-o',f'{OUT}/{name}{suf}.webp'],check=True)
        t=cap or hum(v['file'])
        if not cap and names[s].split()[0].lower() not in t.lower(): t=f'{names[s]}: {t}'
        if len(t)<8: t=f'{t}, traditional artwork'
        e=dict(file=name,alt=t[:200],artist=artist(v),license=v['license'],sourcePage=v['page'],w=W,h=round(h*W/w))
        if date(v.get('date')): e['date']=date(v['date'])
        if v.get('licenseUrl'): e['licenseUrl']=v['licenseUrl'].replace('http://','https://')
        man.setdefault(s,[]).append(e)
json.dump(man,open('content/sacred-art.json','w'),indent=1,ensure_ascii=False)
print(len(man),'figures',sum(map(len,man.values())),'images; skipped',skip)
