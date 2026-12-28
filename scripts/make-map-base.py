# Kartgrunnlaget: Natural Earth (fritt), klippet og forenklet. Rute: x = (lon-LO0)*COS*100, y = (LA0-lat)*100
import os,json,math
from shapely.geometry import shape,box,LineString,MultiLineString
from shapely.ops import unary_union
# geojson-filene fra github.com/nvkelso/natural-earth-vector
N=os.environ['NATURAL_EARTH']+'/'
LO0,LA0,COS=-10.0,47.0,math.cos(math.radians(33)); 
def xy(p,f=1): return round((p[0]-LO0)*COS*100*f),round((LA0-p[1])*100*f)
def sti(ring,f):
    ut=[];l=None
    for p in ring:
        q=xy(p,f)
        if q!=l: ut.append(q); l=q
    if len(ut)<4: return ''
    s='M%d %d'%ut[0]; a=ut[0]
    for q in ut[1:]: s+='l%d %d'%(q[0]-a[0],q[1]-a[1]); a=q
    return s.replace(' -','-')+'z'
def linje(L,f):
    ut=[];l=None
    for p in L:
        q=xy(p,f)
        if q!=l: ut.append(q); l=q
    if len(ut)<2: return ''
    s='M%d %d'%ut[0]; a=ut[0]
    for q in ut[1:]: s+='l%d %d'%(q[0]-a[0],q[1]-a[1]); a=q
    return s.replace(' -','-')
def les(n): return json.load(open(N+n+'.geojson',encoding='utf-8'))['features']
land=[shape(f['geometry']).buffer(0) for f in les('ne_10m_land')]; 
def polys(g): return [g] if g.geom_type=='Polygon' else [x for x in getattr(g,'geoms',[]) if x.geom_type=='Polygon']
sjoer=[(f['properties'].get('name') or '',shape(f['geometry']).buffer(0)) for f in les('ne_10m_lakes') if (f['properties'].get('name') or '') not in ('Lake Nasser','Buhayrat ath Tharthar','Lake Razazah','Kakhovka Reservoir','Lake Chad','Syvash') and 'Reservoir' not in str(f['properties'].get('featurecla'))]
elver=[(f['properties'].get('name') or f['properties'].get('name_en') or '',shape(f['geometry'])) for f in les('ne_10m_rivers_lake_centerlines')]
ut={}
for navn,bx,tol,minst,f in (('wide',(-16,8,64,55),.04,.03,1),('mid',(10,28,40,43.5),.011,.0035,4),('near',(33.4,29.0,37.2,34.6),.0035,.0002,10)):
    B=box(*bx); L=unary_union([g.intersection(B) for g in land if g.intersects(B)]).simplify(tol,preserve_topology=True)
    d=''.join(sti(p.exterior.coords,f)+''.join(sti(r.coords,f) for r in p.interiors if box(*r.bounds).area>minst) for p in polys(L) if p.area>minst)
    vann=''
    for n,g in sjoer:
        if g.intersects(B) and g.area>(.0 if navn=='near' else .004 if navn=='mid' else .03):
            q=g.intersection(B).simplify(tol/2,preserve_topology=True)
            for p in polys(q): vann+=sti(p.exterior.coords,f)
    elv=''; tatt=[]
    for n,g in elver:
        if not g.intersects(B): continue
        if navn!='near' and not any(x in n for x in ('Nile','Nil','Euphrates','Tigris','Jordan','Firat','Dicle','Murat')): continue
        if navn=='near' and 'Jordan' not in n and 'Yarmouk' not in n and 'Yarmuk' not in n: 
            tatt.append('('+n+')'); continue
        q=g.intersection(B).simplify(tol,preserve_topology=False)
        for l in ([q] if q.geom_type=='LineString' else getattr(q,'geoms',[])): elv+=linje(l.coords,f)
        tatt.append(n)
    ut[navn]=dict(scale=f,land=d,lakes=vann,rivers=elv); print(navn,'land',len(d),'sjø',len(vann),'elv',len(elv),sorted(set(tatt))[:14])
ut['origin']=[LO0,LA0,round(COS,5)]
json.dump(ut,open('map-base.json','w'),separators=(',',':')); print(len(json.dumps(ut))//1024,'kB')
