#!/bin/bash
# kl.sh TAG "STUFEN": Messung auf echten Karten, je Stufe zwei Prozesse (gerade/ungerade Karten), höchstens vier zugleich
cd "$(dirname "$0")"; T=$1; rm -f ende_$T.log r_${T}_*; export AGPORT=${AGPORT:-8124} NODE_PATH=$(npm root -g) POOL=${POOL:-14} CAL=${CAL:-g} PL=${PL:-0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15} EXP='[0,4,6.44,8.45,15.45,17.93,20.31,22.33,29.33,31.76,34.18,36.27]' EXW='[0,8,12.76,16.73,28.73,33.55,38.41,42.56,54.56,59.48,64.24,68.22]'
for s in $2; do for h in 0 1; do echo "$s $h"; done; done | xargs -P ${P:-4} -L 1 bash -c 'STAGES=$0 HALF=$1 OUT=r_'$T'_$0_$1.json node karte.js > r_'$T'_$0_$1.txt 2>&1'
grep -L 'ERR' r_${T}_*.txt; echo FERTIG > ende_$T.log
