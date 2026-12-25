# plan8.py "TAG:TABELLE:PROF;TAG:TABELLE:PROF" NEU.json – Verlust je Versuch aus Gegner ÷ Kraft, je Stufe eigener Zuschlag; dann die Tabelle, die das Ziel trifft
import json,glob,sys,math,random,collections as C,statistics as S
KAP=float(sys.argv[3]) if len(sys.argv)>3 else 0
D=[]; Q=C.defaultdict(list); OBS=C.defaultdict(list); CNT=C.defaultdict(list); GN=C.defaultdict(list)
for part in sys.argv[1].split(';'):
    tg,tf,pf=part.split(':'); T0={int(k):v for k,v in json.load(open(tf)).items()}; P=json.loads(pf)
    for f in glob.glob(f'r_{tg}_*.json'):
        for r in json.load(open(f)):
            m=float(r['v'][1:]); n=r['N']; T=T0[n]; ct=C.Counter()
            for x in r['f']:
                e=x[2]!='fight'; s=0 if x[1]==0 else 1+x[0]*2+(1 if e else 0); tn=T[s]*m**P[s]
                D.append((n,s,math.log(tn/x[3])+(KAP*math.log(tn) if tg>='a4' else 0),x[8]-x[7],x[7])); Q[(n,s)].append(x[3]); ct[s]+=1
            OBS[(tg,n,m)].append(r['done']); 
            if r['done']: CNT[n].append(ct); GN[n].append(r['g'])
a=[0.]*7; c=C.defaultdict(float); b=2.
Ns=sorted({d[0] for d in D})
for it in range(1500):
    ga=[0]*7;ha=[.05]*7;gc=C.defaultdict(float);hc=C.defaultdict(lambda:12.);gb=0;hb=1e-6
    for n,s,x,l,w in D:
        N=l+w; p=1/(1+math.exp(-(a[s]+c[n]+b*x))); d=l-N*p; h=N*p*(1-p); ga[s]+=d;ha[s]+=h;gc[n]+=d;hc[n]+=h;gb+=d*x;hb+=h*x*x
    for s in range(7): a[s]+=.4*max(-.5,min(.5,ga[s]/ha[s]))
    for n in Ns: c[n]+=.4*max(-.5,min(.5,(gc[n]-12*c[n])/hc[n]))
    b+=.3*max(-.3,min(.3,gb/hb))
    m=S.mean(c[n] for n in Ns)
print('Steigung %.2f'%b,'je Kampf',[round(v,2) for v in a],'je Stufe',{n:round(c[n],2) for n in Ns})
sg=lambda z:1/(1+math.exp(-z))
LL=sum(l*math.log(sg(a[s]+c[n]+b*x))+w*math.log(1-sg(a[s]+c[n]+b*x)) for n,s,x,l,w in D); print('LL %.2f'%LL)
if len(sys.argv)>4: sys.exit()
FO={n:[S.mean(k[s] for k in CNT[n]) if CNT[n] else [1,.8,1,1,1,1,1][s] for s in range(7)] for n in Ns}
qm={}
for s in range(7):
    al=math.exp(S.mean(math.log(S.median(Q[(n,s)])) for n in Ns if Q[(n,s)]))
    for n in Ns: l=Q[(n,s)]; k=len(l); qm[(n,s)]=math.exp(((math.log(S.median(l))*k if l else 0)+math.log(al)*15)/(k+15))
def erfolg(n,tn,G,R=4000,sd=.35,k4=True):
    if k4: tn=[t**(1+KAP) for t in tn]
    rnd=random.Random(5); ok=0; g=G
    for _ in range(R):
        z=rnd.gauss(0,sd); h=3; dead=False; extra=[rnd.random()<g/3 for _ in range(3)]
        for s in range(7):
            k=int(FO[n][s])+(rnd.random()<FO[n][s]%1)
            if s in(2,4,6) and extra[(s-2)//2]: h+=1
            for _ in range(k):
                p=sg(a[s]+c[n]+b*math.log(tn[s]/qm[(n,s)])-b*z)
                while rnd.random()<p:
                    h-=1
                    if h<=0: dead=True; break
                if dead: break
            if dead: break
        ok+=not dead
    return ok/R
# Herzen dazu so anpassen, dass das Modell die gemessenen Erfolge trifft
best=None
PT={}
for part in sys.argv[1].split(';'):
    tg,tf,pf=part.split(':'); PT[tg]=({int(k):v for k,v in json.load(open(tf)).items()},json.loads(pf))
for G in (0,.4,.8,1.2,1.6,2,2.4):
    for sd in (.2,.4,.6):
        e=0;t=0
        for (tg,n,m),o in OBS.items():
            T,P=PT[tg]; v=erfolg(n,[T[n][s]*m**P[s] for s in range(7)],G,300,sd,tg>='a4'); e+=len(o)*(v-S.mean(o))**2; t+=len(o)*(v-S.mean(o))
        if best is None or e<best[0]: best=(e,G,sd,t/sum(len(o) for o in OBS.values()))
print('Herzen dazu',best)
_,G,sd,_=best
for k in sorted(OBS,key=lambda k:(k[1],k[0],k[2])): T,P=PT[k[0]]; print(k,'gemessen %.2f (%d)'%(S.mean(OBS[k]),len(OBS[k])),'Modell %.2f'%erfolg(k[1],[T[k[1]][s]*k[2]**P[s] for s in range(7)],G,2000,sd,k[0]>='a4'))
ZF={3:.38,4:.31,10:.2}; Z=[.1,.26,.36,.36,.44,.42,.5]; alt=json.load(open('alt5.json')); out={}
for n in Ns:
    lo,hi=-2,3
    for _ in range(14):
        lam=(lo+hi)/2; tn=[(qm[(n,s)]*math.exp((math.log(Z[s]/(1-Z[s]))+(lam if s else 0)-a[s]-c[n])/b))**(1/(1+KAP)) for s in range(7)]; tn[0]=max(alt[str(n)][0]*.92,min(tn[0],alt[str(n)][0]*1.08))
        for s in range(1,7): tn[s]=max(tn[s],tn[s-1]*(.95 if s in(3,5) else 1.05))
        v=erfolg(n,tn,G,3000,sd)
        if v>ZF.get(n,.26): lo=lam
        else: hi=lam
    out[n]=[round(x,2) for x in tn]; print(n,out[n],'Verlust je Versuch',[round(sg(a[s]+c[n]+b*math.log(tn[s]**(1+KAP)/qm[(n,s)])),2) for s in range(7)],'q',[round(qm[(n,s)],2) for s in range(7)],'Erfolg %.2f'%v)
json.dump(out,open(sys.argv[2],'w'))
