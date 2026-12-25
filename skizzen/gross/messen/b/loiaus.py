import json,sys,collections as C,statistics as S
D=json.load(open('defs.json')); V=C.defaultdict(list)
for f in sys.argv[1:]:
    for l in open(f):
        if l.startswith('{'):
            r=json.loads(l)
            m=S.mean(x[1] for x in r['loi']); me=S.mean(x[2] for x in r['loi'])
            for i,a,e,w in r['loi']: V[i].append((a,e,w))
rows=[]
for i,L in V.items():
    a=[x[0] for x in L]; e=[x[1] for x in L]; rows.append((S.mean(a),S.stdev(a)/len(a)**.5 if len(a)>1 else 9,S.mean(e),S.mean(x[2] for x in L),i,D[i].get('n'),len(L)))
rows.sort()
for g in rows: print('%-16s Felder %s  echt %+.3f ±%.3f  geschätzt %+.3f  weicht %.1f  (%d) %s'%(g[4],g[5],*g[:4],g[6],json.dumps(D[g[4]].get('a'))[:60]))
for n in (1,2,3,4,5):
    q=[g for g in rows if g[5]==n]
    if q: print(n,'Felder: echt %+.3f geschätzt %+.3f'%(S.mean(g[0] for g in q),S.mean(g[2] for g in q)),len(q))
