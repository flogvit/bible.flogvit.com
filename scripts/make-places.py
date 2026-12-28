# Stedene fra OpenBible.info (CC BY 4.0), med norske navn funnet i våre egne vers
import json,os,re,collections,sys
from difflib import SequenceMatcher
# ancient.jsonl fra github.com/openbibleinfo/Bible-Geocoding-Data (mappa data/)
D=os.environ['OPENBIBLE']+'/'
# {"1-1-1": "I begynnelsen …"} for utgaven navnene skal hentes fra
OS=json.load(open(os.environ['VERSES'],encoding='utf-8'))
OSIS='Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split()
# OpenBible bruker engelsk nummerering, osnb følger hebraisk (Sal 3, Joel 3, 1 Krøn 6 …): regn om med KVN-kartet
_K=json.load(open(os.environ.get('KVN','kvn-package/mappings/osnb.ukvn.json'),encoding='utf-8')); _B=_K['bookNames']
def _r(t): m=re.match(r'^(.+?) (\d+)[:,](\d+)',t or ''); return (_B[m[1]],int(m[2]),int(m[3])) if m else None
OM={}
for m in _K['map']:
    if _r(m['kvnRef']) and _r(m.get('tkvnRef')): OM.setdefault(_r(m['kvnRef']),_r(m['tkvnRef']))
ord_=collections.defaultdict(set); smaa=set()
for k,t in OS.items():
    r=re.findall(r"[A-ZÆØÅ][\wæøåéôòäöü'’\-]+",t)
    for w in r: ord_[w.rstrip("'’")].add(k)
    for w in re.findall(r"\b[a-zæøå]{3,}\b",t): smaa.add(w)
def norm(s):
    s=s.lower()
    for a,b in (('sh','sj'),('ch','k'),('ph','f'),('th','t'),('ck','k'),('c','k'),('w','v'),('z','s'),('ou','u'),('ai','a'),('æ','e'),('ø','o'),('å','a'),('q','k'),('y','j'),("'",''),('-','')): s=s.replace(a,b)
    return s
def lik(a,b): return SequenceMatcher(None,norm(a),norm(b)).ratio()
IKKE=set('Gud Herren Jesus Kristus Da Og Men Jeg Han Hun Det De Den Dette For Så Når Vi Du Dere Israel Israels Moses David Paulus Peter Når Hvem Hva'.split())
def vers(p):
    ut=[]
    for v in p.get('verses') or []:
        m=re.match(r'^(\w+)\.(\d+)\.(\d+)$',v['osis'])
        if m and m[1] in OSIS: v=(OSIS.index(m[1])+1,int(m[2]),int(m[3])); ut.append(OM.get(v,v))
    return ut
def beste(p):
    c=[]
    for q in p.get('identifications') or []:
        for r in q.get('resolutions') or []:
            if r.get('lonlat'): c.append((q['score'].get('time_total',0),r.get('best_path_score',0),r))
    if not c: return None
    c.sort(key=lambda x:(-x[0],-x[1])); s,_,r=c[0]; lo,la=map(float,r['lonlat'].split(',')); return lo,la,s,r.get('type'),r.get('land_or_water')
S=[]
for l in open(D+'ancient.jsonl',encoding='utf-8'):
    p=json.loads(l); b=beste(p); V=vers(p)
    if not V: continue
    K=collections.Counter()
    nok=['%d-%d-%d'%v for v in V]; nset=set(nok)
    for k in nok:
        t=OS.get(k,'')
        for w in set(re.findall(r"[A-ZÆØÅ][\wæøåéôòäöü'’\-]+",t)): K[w.rstrip("'’")]+=1
    en=p['friendly_id'].split(' (')[0]; en=re.sub(r' \d+$','',en); kand=[]
    for w,n in K.items():
        if w in IKKE: continue
        n2=len(ord_[w]&nset); f=n2/len(nset); pr=n2/len(ord_[w]); 
        e=en.split()[-1] if len(en.split())>1 and lik(en.split()[-1],w)>lik(en.split()[0],w) else en.split()[0]
        s=max(lik(en,w),lik(e,w)*.96); kand.append((s*1.5+f*.8+pr*.5,w,round(s,2),round(f,2),round(pr,2)))
    kand.sort(reverse=True); nb=None
    if kand and (kand[0][2]>=.62 or (kand[0][3]>=.6 and kand[0][4]>=.6)): 
        nb=kand[0][1]
        if nb.endswith('s') and nb[:-1] in ord_ and not en.endswith('s') and len(ord_[nb[:-1]]&nset)>0: nb=nb[:-1]
    S.append(dict(id=p['id'],slug=p['url_slug'],en=p['friendly_id'],nb=nb,sik=kand[0][2:] if kand else None,lo=b and round(b[0],4),la=b and round(b[1],4),tillit=b and b[2],type=b and b[3],vann=b and b[4],vers=V))
json.dump(S,open('steder.json','w',encoding='utf-8'),ensure_ascii=False)
print(len(S),'steder;',sum(1 for s in S if s['nb']),'med norsk navn;',sum(1 for s in S if s['lo'] is not None),'med plass på kartet;',sum(1 for s in S if s['nb'] and s['lo'] is not None),'begge')
S.sort(key=lambda s:-len(s['vers']))
print(' · '.join('%s=%s'%(s['en'],s['nb']) for s in S[:230]))
FIX={'Great Sea':'Storhavet','Red Sea 1':'Sivsjøen','Ethiopia':None,'Aram-naharaim':'Aram-Naharajim','Alemeth':'Alemet','Allon':None,'City of Destruction':None,'City of Palms 2':'Palmebyen','City of Salt':'Saltbyen','Dumah 1':'Duma','Mount Halak':'Halak-fjellet','Thebes':'Teben','Kedesh-naphtali':'Kedesj','Moreh 1':'More','Valley of Hinnom':'Hinnom-dalen','Moab 2':'Moab','Syria 1':'Syria','Fair Havens':'Gode Havner','Upper Pool':'Øvre dam','River 3':None,'Kidron':'Kedron','Shephelah':'Lavlandet','Holy Place 1':None,'Holy Place 2':None,'Most Holy Place 2':None,'East':None,'North':None,'South 3':None,'West':None,'Beyond the River':None,'Mount Sinai':'Sinai','Havvoth-jair':"Havvot-Ja'ir",'Tarshish 2':'Tarsis','Tower of the Hundred':'Hundretårnet','Babylonia':'Babylonia'}
# navn som var fanget i genitiv, eller som er en stedsbeskrivelse i teksten
RETT={'Ham':'Ham','Mount Esau':'Esaus fjell','Mount Ephraim':'Efraims fjell','Senaah':"Sena'a",'Solomon’s Portico':'Salomos søylegang','Nimrim':'Nimrims vann','Uzza':'Ussas hage','Valley of Hamon-gog':'Hamon-Gogs dal','Abiezer':'Abieser','Aven':'Aven','Chisloth-tabor':'Kislot-Tabor','Cushan':'Kusjan','Elishah':'Elisja','Gibbar':'Gibbar','Hadrach':'Hadrak','Merathaim':'Merataim','Nebo 3':'Nebo','Sea of Egypt':'Egypts hav','Sea of Jazer':'Jasers hav','Shiloah':'Siloah','Three Taverns':'Tres Tabernae','Valley of Aijalon':'Ajjalons dal','Valley of Jehoshaphat':'Josjafats dal','Valley of Decision':'Avgjørelsens dal','Nimrod':'Nimrods land','Mount Zion':'Sion','Mount Halak':'Det nakne fjellet','Valley of Hinnom':'Hinnoms dal','Philistia':'Filisterland','Syria 1':'Aram','Thebes':'No-Amon','City of Salt':'Ir-Hammelah','Dumah 1':'Ruma','Jordan Valley':'Jordan-sletten'}
# samme sted skrives på flere måter i teksten: kartet bruker den som står i kapittelet
OGSAA={'Joppa':['Jafo','Jaffa'],'Babylon':['Babel'],'Tyrus':['Tyros'],'Midian':['Midjan'],'Saltsjøen':['Salthavet'],'Kadesj-Barnea':['Kadesj'],"Be'er-Sjeba":['Beer-Sjeba'],'Mahanaim':['Mahanajim',"Mahana'im"],'Mahanajim':['Mahanaim',"Mahana'im"],'Filisterland':['Filistia'],'Grekenland':['Hellas'],'Mesopotamia':['Aram-Naharajim'],'No-Amon':['No'],'Heliopolis':['On'],'Asjkelon':['Asjkalon'],"Be'erot":['Beerot'],'Seir':["Se'ir"],'Jisreel':["Jisre'el"],'Harran':['Karan','Haran'],'Jahas':['Jahsa'],'Gaza':['Gasa'],'Cæsarea':['Caesarea'],'Susan':['Susa'],'Keila':["Ke'ila"],'Esjtaol':["Esjta'ol"],'Kir-Hareset':['Kir-Heres'],'Bet-Sjean':['Bet-Sjan'],"Edre'i":['Edrei'],'Kerijot':['Kerijjot'],'Timnat-Heres':['Timnat-Serah'],'Sjaalbim':["Sja'albim","Sja'alabbin"],'Efes-Dammim':['Pas-Dammim'],'Akrabbim-skaret':['Skorpionpasset','Skorpionkleiva'],'Galileasjøen':['Kinneret-sjøen','Kinneretsjøen','Genesaretsjøen'],'Davidsbyen':['Davids by'],"Havvot-Ja'ir":["Ja'irs teltbyer"],'Saron':['Sjaron'],'Assyria':['Assur'],'Sivsjøen':['Rødehavet'],'Hinnoms dal':['Hinnom-dalen','Ben-Hinnoms dal']}
AAPNE={}
for s in S:
    if s['en'] in RETT: s['nb']=RETT[s['en']]
    elif s['en']=='Sharon 1': s['nb']='Saron'
    elif s['en'] in FIX: s['nb']=FIX[s['en']]
    elif s['sik'] and s['nb'] and s['sik'][0]<.34 and not re.search('Gate|Valley|Tower|Mount|Oak|Spring|Pool|Field|Wilderness|Brook|River',s['en']): s['nb']=None
ut=[]
for s in S:
    if not s['nb'] or s['lo'] is None: continue
    ut.append([s['id'],s['nb'],re.sub(r' \d+$','',s['en']),s['lo'],s['la'],0 if s['tillit']<500 else 1,{'settlement':'t','region':'r','people group':'r','island':'r','body of water':'w','river':'w','wadi':'w'}.get(s['type'],'n' if s['type'] else 't'),[list(v) for v in s['vers']]]+([OGSAA[s['nb']]] if s['nb'] in OGSAA else []))
json.dump(ut,open('places.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':')); print(len(ut),'steder i places.json')
