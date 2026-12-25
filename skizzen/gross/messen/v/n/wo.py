# wo.py TAG: je Stufe und Variante Niederlagen je Kampf: Auftakt | Abschnitt 1 ohne Elite, Elite 1 | A2, E2 | A3, Schluss
import json,glob,sys,collections,statistics as st
R=[r for t in sys.argv[1].split(',') for f in sorted(glob.glob(f'r_{t}_*.json')) for r in json.load(open(f))]
by=collections.defaultdict(list); [by[(r['N'],r['v'])].append(r) for r in R]
for k in sorted(by):
    L=by[k]; c=collections.Counter(); n=collections.Counter(); q=collections.defaultdict(list)
    for r in L:
        for i,x in enumerate(r['f']):
            z='auf' if i==0 else 'fin' if x[2]=='fin' else f'{x[2][:2]}{x[0]+1}'; c[z]+=x[8]-(1 if (r['done'] or i<len(r['f'])-1) else 0); n[z]+=1; q[z].append(x[3])
    print(f"{k[0]:2} {k[1]:6}: ok {100*st.mean(r['done'] for r in L):3.0f}% L {st.mean(r['L'] for r in L):4.2f} g {st.mean(r['g'] for r in L):4.2f} | "+' '.join(f"{z} {c[z]/len(L):.2f}(q{st.mean(q[z]):.2f})" for z in ('auf','fi1','el1','fi2','el2','fi3','fin') if z in n))
