import json,glob,sys,statistics as S,collections as C
T=C.defaultdict(list)
for f in glob.glob(f'r_{sys.argv[1]}_*.json'):
    for r in json.load(open(f)):
        i=0; t=r['t']
        for x in r['f']:
            for _ in range(x[8]): k=t[i]; i+=1; T[(x[0],x[2],k[2])].append(k[1])
        assert i==len(t)
for k in sorted(T): l=sorted(T[k]); print(k[0]+1,k[1],'Sieg  ' if k[2] else 'Verlust',len(l),'Median',S.median(l),'10%/90%',l[len(l)//10],l[int(len(l)*.9)],'über 60 s: %d %%'%(100*sum(x>60 for x in l)/len(l)))
