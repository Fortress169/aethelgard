# kal.sh TAG TABELLE|- "STUFEN" REP "FAKTOREN" PLAN – Tabelle × Faktor, gegen den neuen Stand gemessen
cd "$(dirname "$0")"; export POL="$(cat pol.json)" CAL=${CAL:-g} REP=$4 PLAN=$6 PROF=${PROF:-'[0.1,0.4,0.9,1.15,1.25]'}
[ "$2" != - ] && export TAB="$(cat $2)"
export VARS="[$(for f in $5; do echo -n "{\"name\":\"m$f\",\"TM\":$f},"; done | sed 's/,$//')]"
bash ./kl.sh $1 "$3"; python3 wo.py $1 | cut -c1-260
